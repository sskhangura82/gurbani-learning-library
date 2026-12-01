#!/usr/bin/env python3
"""The Daily Hukamnama archive: sign new days, keep every published day, install them into a build.

Three separate uses, run by three separate jobs:

  sign      (trusted job, the only one holding the signing key)
            For each of the last few Amritsar dates that the archive lacks, run the importer and the
            signer FROM THE PINNED, REVIEWED COMMIT (never from a moving lane branch), verify the
            result, and add it to the archive. The archive is a branch of this repository. It is
            append-only: a published day is never changed or removed.
  install   (build job, no secrets)
            Verify every archived day against the pinned public key, then copy ALL of them into the
            lane before it is packaged. Not a rolling window: nothing ever falls out.
  continuity (deploy job)
            Refuse to deploy if any day the live preview serves is missing or different in the new
            build. The previous preview then stays live.

The pinned tools do all the judging. A refusal by the importer is a normal outcome, recorded by its
code. Nothing here compares, edits, repairs or normalises scripture text. The key is never printed,
never written anywhere but a 0600 temporary file, and never given to the importer.
"""
import argparse
import base64
import datetime as dt
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import urllib.error
import urllib.request
from pathlib import Path
from zoneinfo import ZoneInfo

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
AMRITSAR = ZoneInfo("Asia/Kolkata")
DATE = re.compile(r"^\d{4}-\d{2}-\d{2}$")
SOURCE_PATH = re.compile(r"^\./sources/([a-f0-9]{64}(?:\.mark-spacing)?\.json)$")
KEY_ENV = "GLP_DAILY_TEST_SIGNING_KEY_PEM"
STATUS_FILE = "status.json"                      # in the archive branch: the last outcome for each date tried
INDEX_FILE = "hukamnama-archive-index.json"      # at the root of a built preview: what it serves
AVAILABLE = ("ARCHIVED", "ADMITTED")
# Importer refusals that mean "the official page is not there yet"; everything else is about the text or the witness.
NOT_YET = {"SOURCE_UNAVAILABLE", "OFFICIAL_UNAVAILABLE", "OFFICIAL_DATE_MISMATCH", "SOURCE_HTTP"}
RETRY_REFUSED_AFTER_HOURS = 6


class ArchiveProblem(Exception):
    """The archive cannot be trusted or recovered. Callers stop; nothing is deployed."""


def sha256(data):
    return hashlib.sha256(data).hexdigest()


def amritsar_today(now=None):
    return (now or dt.datetime.now(dt.timezone.utc)).astimezone(AMRITSAR).date()


def window(days, now=None):
    today = amritsar_today(now)
    return [(today - dt.timedelta(days=back)).isoformat() for back in range(days - 1, -1, -1)]


def payload_of(envelope_bytes):
    """The signed payload, read to find the source it names. verify_daily.mjs checks the signature."""
    envelope = json.loads(envelope_bytes)
    if envelope.get("schema") != "glp.hukamnama.envelope.v1":
        raise ValueError("not a daily envelope")
    return json.loads(base64.b64decode(envelope["payload"], validate=True))


def records(folder):
    """{date: (event path, source path)} for a folder laid out as events/ and sources/. Structure only."""
    found = {}
    events = Path(folder) / "events"
    for event in sorted(events.glob("*.json")) if events.is_dir() else []:
        date = event.stem
        try:
            payload = payload_of(event.read_bytes())
            named = SOURCE_PATH.match(payload["source"]["path"])
            if not DATE.match(date) or payload.get("date") != date or not named:
                raise ValueError("date or source path")
        except (ValueError, KeyError, TypeError) as problem:
            raise ArchiveProblem("%s is not a readable daily record (%s)." % (event.name, problem))
        source = Path(folder) / "sources" / named.group(1)
        if not source.is_file() or sha256(source.read_bytes()) != payload["source"]["sha256"]:
            raise ArchiveProblem("The source for %s is missing or differs from its signed record." % date)
        found[date] = (event, source)
    return found


def verify(archive, tools):
    """Check every archived signature against the public key pinned at the reviewed commit."""
    if not records(archive):
        return []
    done = subprocess.run(["node", str(HERE / "verify_daily.mjs"), "--archive", str(archive),
                           "--key-module", str(Path(tools) / "hukamnama/publication-key.mjs")],
                          capture_output=True, text=True, timeout=120)
    if done.returncode:
        raise ArchiveProblem("The archive did not verify: " + (done.stdout.strip() or done.stderr.strip())[-400:])
    return json.loads(done.stdout)["dates"]


# ----------------------------------------------------------------------------- sign (trusted job)

def child_env():
    """The environment handed to the importer and the signer: never the key itself."""
    return {name: value for name, value in os.environ.items() if name != KEY_ENV}


def run_importer(tools, date, stage):
    done = subprocess.run(["python3", "-B", str(Path(tools) / "tools/ingest-hukamnama.py"), "--date", date, "--out", str(stage)],
                          cwd=tools, capture_output=True, text=True, timeout=360, env=child_env())
    if done.returncode == 0:
        return None
    try:
        return json.loads(done.stderr.strip().splitlines()[-1]).get("code") or "IMPORTER_FAILED"
    except (ValueError, IndexError):
        return "IMPORTER_FAILED"


def run_signer(tools, stage, sealed, key_file):
    done = subprocess.run(["node", str(Path(tools) / "tools/sign-hukamnama.mjs"), "--input", str(stage), "--output", str(sealed),
                           "--key", str(key_file), "--development-candidate"],
                          cwd=tools, capture_output=True, text=True, timeout=120, env=child_env())
    # The signer's message is shown; it describes a check, never key material.
    return None if done.returncode == 0 else (done.stderr.strip().splitlines() or ["signer failed"])[-1][:200]


def import_and_sign(date, tools, archive, key_file, importer=run_importer, signer=run_signer):
    with tempfile.TemporaryDirectory(prefix="glp-daily-") as scratch:
        stage, sealed = Path(scratch) / "stage", Path(scratch) / "sealed"
        code = importer(tools, date, stage)
        if code:
            return {"status": "NOT_PUBLISHED_YET" if code in NOT_YET else "REFUSED", "code": code}
        problem = signer(tools, stage, sealed, key_file)
        if problem:
            return {"status": "SIGNING_REFUSED", "detail": problem}
        try:
            fresh = records(sealed)
        except ArchiveProblem as refusal:
            return {"status": "SIGNING_REFUSED", "detail": str(refusal)[:200]}
        if list(fresh) != [date]:
            return {"status": "SIGNING_REFUSED", "detail": "sealed output is not exactly this date's event and source"}
        event, source = fresh[date]
        target = Path(archive) / "sources" / source.name
        if target.exists() and target.read_bytes() != source.read_bytes():
            return {"status": "REFUSED", "code": "SOURCE_FILE_CONFLICT"}
        (Path(archive) / "events").mkdir(parents=True, exist_ok=True)
        (Path(archive) / "sources").mkdir(parents=True, exist_ok=True)
        shutil.copyfile(source, target)
        shutil.copyfile(event, Path(archive) / "events" / event.name)
        return {"status": "ADMITTED", "comparison": payload_of(event.read_bytes()).get("verification")}


def seed(archive, published):
    """Take in the days the reviewed commit already publishes, byte for byte, so they are never signed a second time."""
    taken = []
    for date, (event, source) in records(published).items():
        for item, target in ((event, Path(archive) / "events" / event.name), (source, Path(archive) / "sources" / source.name)):
            if target.exists():
                if target.read_bytes() != item.read_bytes():
                    raise ArchiveProblem("The archive's %s differs from the record the reviewed commit publishes." % target.name)
                continue
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(item, target)
            taken.append(date)
    return sorted(set(taken))


def sign_new(archive, tools, key_pem, days=7, now=None, importer=run_importer, signer=run_signer):
    """Add the window's missing days to the archive. Existing days are never touched. Returns the status record."""
    archive = Path(archive)
    now = now or dt.datetime.now(dt.timezone.utc)
    have = records(archive)
    status_path = archive / STATUS_FILE
    earlier = json.loads(status_path.read_text()) if status_path.is_file() else {}
    outcome = dict(earlier.get("days") or {})
    for date, (event, _) in have.items():
        outcome[date] = {"status": "ARCHIVED", "comparison": payload_of(event.read_bytes()).get("verification")}
    key_file, added = None, []
    try:
        for date in window(days, now):
            if date in have:
                continue
            if not key_pem:
                outcome[date] = {"status": "NO_SIGNING_KEY"}
                continue
            if key_file is None:
                handle, name = tempfile.mkstemp(prefix="glp-daily-key-", suffix=".pem")
                os.fchmod(handle, 0o600)
                with os.fdopen(handle, "w") as stream:
                    stream.write(key_pem if key_pem.endswith("\n") else key_pem + "\n")
                key_file = Path(name)
            outcome[date] = import_and_sign(date, tools, archive, key_file, importer, signer)
            if outcome[date]["status"] == "ADMITTED":
                added.append(date)
    finally:
        if key_file is not None:
            key_file.unlink(missing_ok=True)
    available = sorted(date for date, day in outcome.items() if day["status"] in AVAILABLE)
    record = {"schema": "glp.delivery.daily-hukamnama.v2", "today": amritsar_today(now).isoformat(),
              "attemptedAtUtc": now.strftime("%Y-%m-%dT%H:%M:%SZ"), "signingKeySupplied": bool(key_pem),
              "latest": available[-1] if available else None, "todayAvailable": amritsar_today(now).isoformat() in available,
              "days": dict(sorted(outcome.items()))}
    status_path.write_text(json.dumps(record, indent=1) + "\n", encoding="utf-8")
    return record, added


def due(status, now=None):
    """Should the clock try for today's reading? `status` is the archive's last record, or None."""
    now = now or dt.datetime.now(dt.timezone.utc)
    today = amritsar_today(now).isoformat()
    if not status or status.get("today") != today:
        return True, "first look at %s" % today
    day = (status.get("days") or {}).get(today, {})
    if day.get("status") in AVAILABLE:
        return False, "today's reading is already archived"
    if day.get("status") == "NO_SIGNING_KEY":
        return False, "no signing key is saved, so there is nothing to try"
    if day.get("status") in ("REFUSED", "SIGNING_REFUSED"):
        try:
            last = dt.datetime.strptime(status["attemptedAtUtc"], "%Y-%m-%dT%H:%M:%SZ").replace(tzinfo=dt.timezone.utc)
        except (KeyError, ValueError):
            return True, "last attempt time unknown"
        if now - last < dt.timedelta(hours=RETRY_REFUSED_AFTER_HOURS):
            return False, "today was refused (%s); next try after %d hours" % (day.get("code") or day.get("detail"), RETRY_REFUSED_AFTER_HOURS)
        return True, "retrying a refused day"
    return True, "today's reading is not out yet"


# ----------------------------------------------------------------------------- the archive branch

def git(*args, cwd=ROOT, check=True):
    done = subprocess.run(["git", "-C", str(cwd), *args], capture_output=True, text=True)
    if check and done.returncode:
        raise ArchiveProblem("git %s failed: %s" % (" ".join(args[:3]), done.stderr.strip()[-300:]))
    return done


def remote_head(remote, branch):
    """The archive branch's commit, None if the branch does not exist yet. Any other failure stops the run."""
    listed = git("ls-remote", "--heads", remote, "refs/heads/" + branch).stdout.strip()
    return listed.split()[0] if listed else None


def open_archive(folder, remote, branch, writable=False):
    """Check the archive branch out into `folder`. Returns its commit, or None if the branch does not exist yet
    (then the folder is empty; with writable=True it is a fresh history that holds only the archive)."""
    folder = Path(folder)
    head = remote_head(remote, branch)
    if head is None:
        if writable:
            git("branch", "-D", "glp-daily-archive-first-commit", check=False)   # left by an earlier local run, never by CI
            git("worktree", "add", "--quiet", "--orphan", "-b", "glp-daily-archive-first-commit", str(folder))
        else:
            folder.mkdir(parents=True, exist_ok=True)
        return None
    if git("cat-file", "-e", head + "^{commit}", check=False).returncode:
        git("fetch", "--quiet", "--no-tags", "--depth=1", remote, head)
    git("worktree", "add", "--detach", "--quiet", str(folder), head)
    return head


def changes_only_add(folder, head):
    """Append-only: against the previous archive commit, nothing but the status file may change or disappear."""
    if head is None:
        return
    changed = git("status", "--porcelain", "--untracked-files=all", cwd=folder).stdout.splitlines()
    for line in changed:
        state, name = line[:2], line[3:]
        if name != STATUS_FILE and state.strip() != "??":
            raise ArchiveProblem("An archived file would be changed or removed: %s" % name)


def push_archive(folder, remote, branch, head, message):
    folder = Path(folder)
    changes_only_add(folder, head)
    git("add", "--all", cwd=folder)
    if not git("status", "--porcelain", cwd=folder).stdout.strip():
        return head
    git("-c", "user.name=glp-daily-archive", "-c", "user.email=noreply@github.com", "commit", "--quiet", "-m", message, cwd=folder)
    git("push", "--quiet", remote, "HEAD:refs/heads/" + branch, cwd=folder)   # never forced: a race simply fails and is retried
    return git("rev-parse", "HEAD", cwd=folder).stdout.strip()


def pinned_tools(folder, commit):
    """The reviewed importer, signer and public key, exactly as they are at the pinned commit."""
    if git("cat-file", "-e", commit + "^{commit}", check=False).returncode:
        git("fetch", "--quiet", "--no-tags", "--depth=1", "origin", commit)
    git("worktree", "add", "--detach", "--quiet", str(folder), commit)
    return Path(folder)


# ----------------------------------------------------------------------------- install (build job)

def install(archive, source):
    """Copy every archived day into the lane. A day the lane already has must be byte-identical."""
    app = Path(source) / "hukamnama"
    installed = []
    for date, (event, origin) in records(archive).items():
        for item, target in ((event, app / "events" / event.name), (origin, app / "sources" / origin.name)):
            if target.exists():
                if target.read_bytes() != item.read_bytes():
                    raise ArchiveProblem("The lane's own %s differs from the archived record." % target.name)
                continue
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(item, target)
        installed.append(date)
    return installed


def site_index(site):
    """What a built preview serves: {date: {event, source, sourceSha256}}. Written beside the receipt."""
    listed = {}
    for date, (event, source) in records(Path(site) / "hukamnama").items():
        listed[date] = {"eventSha256": sha256(event.read_bytes()), "source": "sources/" + source.name,
                        "sourceSha256": sha256(source.read_bytes())}
    return listed


# ----------------------------------------------------------------------------- continuity (deploy job)

def fetch_json(url):
    """(document, None), (None, 'absent') for a 404, or (None, reason) when it could not be read at all."""
    request = urllib.request.Request(url, headers={"User-Agent": "glp-delivery/2", "Cache-Control": "no-cache"})
    try:
        with urllib.request.urlopen(request, timeout=20) as response:
            return json.load(response), None
    except urllib.error.HTTPError as problem:
        return None, "absent" if problem.code == 404 else "HTTP %d" % problem.code
    except (urllib.error.URLError, TimeoutError, OSError, ValueError) as problem:
        return None, type(problem).__name__


def continuity(site, live_index):
    """Days the live preview serves that the new build lacks or changes. Empty means safe to deploy."""
    mine = site_index(site)
    return sorted(date for date, entry in (live_index or {}).items() if mine.get(date) != entry)


# ----------------------------------------------------------------------------- command line

def main():
    parser = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    commands = parser.add_subparsers(dest="command", required=True)
    sign = commands.add_parser("sign", help="trusted job: add missing days to the archive branch and push it")
    sign.add_argument("--remote", default="origin")
    sign.add_argument("--no-push", action="store_true")
    fetch = commands.add_parser("fetch", help="build job: check the archive branch out and verify it")
    fetch.add_argument("--out", required=True)
    fetch.add_argument("--remote", default="origin")
    check = commands.add_parser("continuity", help="deploy job: compare a built site with the live preview")
    check.add_argument("--site", required=True)
    check.add_argument("--live", required=True, help="address of the live preview, ending in /")
    check.add_argument("--first-delivery", action="store_true",
                       help="a person has confirmed this lane was never delivered, so an unreadable live address is expected")
    args = parser.parse_args()
    config = json.loads((HERE / "lanes.json").read_text())["daily"]

    try:
        if args.command == "continuity":
            live, why = fetch_json(args.live + INDEX_FILE)
            if live is None and why != "absent":
                if not args.first_delivery:
                    raise ArchiveProblem("The live preview's list of readings could not be read (%s). Not deploying; the previous preview stays live. "
                                         "If this lane has never been delivered, run the workflow by hand with 'first delivery' ticked." % why)
                live = {}   # confirmed by a person: nothing has been delivered yet, so nothing can be lost
            missing = continuity(args.site, live)
            if missing:
                raise ArchiveProblem("The new build lacks or changes readings the live preview serves: %s. Not deploying; the previous preview stays live." % ", ".join(missing))
            print(json.dumps({"status": "PASS", "liveReadings": len(live or {}), "newBuildReadings": len(site_index(args.site))}))
            return 0

        with tempfile.TemporaryDirectory(prefix="glp-daily-tools-") as scratch:
            tools = pinned_tools(Path(scratch) / "tools", config["toolsCommit"])
            try:
                if args.command == "fetch":
                    head = open_archive(args.out, args.remote, config["archiveBranch"])
                    dates = verify(args.out, tools)
                    print(json.dumps({"status": "PASS", "archiveHead": head, "readings": len(dates), "latest": dates[-1] if dates else None}))
                    return 0
                archive = Path(scratch) / "archive"
                head = open_archive(archive, args.remote, config["archiveBranch"], writable=True)
                verify(archive, tools)                                   # never build on an archive that does not verify
                seeded = seed(archive, tools / "hukamnama")              # days the reviewed commit already publishes
                record, added = sign_new(archive, tools, os.environ.get(KEY_ENV) or None, days=int(config.get("days", 7)))
                verify(archive, tools)                                   # and never push one either
                new_head = head
                if not args.no_push:
                    new_head = push_archive(archive, args.remote, config["archiveBranch"], head,
                                            "Daily Hukamnama archive: " + (", ".join(seeded + added) if seeded or added else "status for " + record["today"]))
                print(json.dumps({"status": "PASS", "added": seeded + added, "archiveHead": new_head, "today": record["today"],
                                  "todayAvailable": record["todayAvailable"], "days": {d: record["days"][d] for d in window(int(config.get("days", 7)))}}))
                return 0
            finally:
                git("worktree", "remove", "--force", str(tools), check=False)
                if args.command == "sign":
                    git("worktree", "remove", "--force", str(Path(scratch) / "archive"), check=False)
    except ArchiveProblem as problem:
        print(json.dumps({"status": "STOPPED", "reason": str(problem)}))
        return 1


if __name__ == "__main__":
    sys.exit(main())
