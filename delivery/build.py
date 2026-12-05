#!/usr/bin/env python3
"""Build one lane's preview site into a folder. Never commits, pushes or deploys.

Steps, all on an ordinary Linux machine (no Mac needed):
  1. check out the lane's exact commit in a scratch folder;
  2. run that commit's own packager (tools/package-device-preview.py), so the
     preview is produced by the same reviewed tool the lane already uses;
  3. add each overlay's listed files on top. An overlay may only ADD files; it
     can never replace a packaged file;
  4. add hosting headers and a receipt that says exactly what is inside;
  5. refuse to finish if the result would not fit the host's limits.

Usage:
  python3 delivery/build.py --plan-entry "$(python3 delivery/plan.py ... | one lane)" --out _site
  python3 delivery/build.py --lane mind-body --out _site        # resolves the plan itself
"""
import argparse
import datetime
import hashlib
import html
import io
import json
import os
import shutil
import subprocess
import sys
import tarfile
import tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import daily          # noqa: E402  (same folder)
ROOT = HERE.parent
NOT_THE_APP = ("evidence/", "tests/", "tools/", "docs/", "research/", "content-intake/", ".github/", "delivery/")

HEADERS = """# Added by delivery/build.py. Previews are for family testing, not for search engines.
/*
  X-Robots-Tag: noindex, nofollow
  X-Content-Type-Options: nosniff
"""

ADDITIONS_PAGE = """<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow"><title>{title} · what is in this preview</title>
<style>
:root{{color-scheme:dark}}body{{margin:0;background:#111a2a;color:#e9e4d6;font:17px/1.55 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}}
main{{max-width:34rem;margin:0 auto;padding:2.5rem 1.25rem 4rem}}h1{{font:400 2rem/1.15 Georgia,serif;margin:.2rem 0 1rem}}
.eyebrow{{letter-spacing:.18em;text-transform:uppercase;font-size:.75rem;color:#e3c382}}p{{color:#b9c0cc}}
a.card{{display:block;border:1px solid #33415a;border-radius:18px;padding:1.1rem 1.2rem;margin:.9rem 0;color:#f3ead3;text-decoration:none;background:#182338}}
a.card b{{display:block;font:400 1.3rem/1.25 Georgia,serif}}a.card span{{color:#9fb0c6;font-size:.9rem}}
small{{display:block;margin-top:2rem;color:#8c98aa}}code{{color:#cdd6e4}}
</style></head><body><main>
<p class="eyebrow">Test preview</p><h1>{title}</h1>
<p>This link always shows the newest work on this lane. Built {built} from <code>{branch}</code>.</p>
<a class="card" href="{entry}"><b>Open the library</b><span>The lane as its own packager built it. Works offline once loaded.</span></a>
{cards}
<small>The cards marked “added on top” are newer pieces that are not merged into the lane yet. They were placed
beside it so they can be seen on a phone. They need a connection and are not part of the offline copy.</small>
</main></body></html>
"""


def run(*command, cwd=None):
    done = subprocess.run(command, cwd=cwd, capture_output=True, text=True)
    if done.returncode:
        sys.stderr.write(done.stdout[-3000:] + done.stderr[-3000:])
        raise SystemExit("Command failed: " + " ".join(map(str, command[:4])))
    return done.stdout


def sha256(path):
    digest = hashlib.sha256()
    with open(path, "rb") as handle:
        for block in iter(lambda: handle.read(1 << 20), b""):
            digest.update(block)
    return digest.hexdigest()


def ensure_commit(sha):
    if subprocess.run(["git", "-C", str(ROOT), "cat-file", "-e", sha + "^{commit}"], capture_output=True).returncode:
        run("git", "-C", str(ROOT), "fetch", "--quiet", "--depth=1", "origin", sha)


def package_lane(source, out):
    packager = source / "tools/package-device-preview.py"
    if packager.exists():
        report = run(sys.executable, "-B", str(packager), "--source", str(source), "--output", str(out),
                     "--guide", str(source / "tools/preview/guide.template"), "--local-preview", "--allow-uncommitted",
                     cwd=source)
        start = report.rfind("\n{")
        summary = json.loads(report[start if start >= 0 else 0:])
        summary.pop("output", None)  # a build-machine path, of no use to a reader
        return "lane packager", summary
    # A branch from before the packager existed: publish the application files as they are.
    names = [name for name in run("git", "-C", str(source), "ls-files").splitlines() if not name.startswith(NOT_THE_APP)]
    for name in names:
        target = out / name
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(source / name, target)
    return "application files as committed", {"packagedFiles": len(names)}


def add_overlay(overlay, out):
    """Copy the overlay's listed paths from its commit. Additions only."""
    ensure_commit(overlay["sha"])
    archive = subprocess.run(["git", "-C", str(ROOT), "archive", "--format=tar", overlay["sha"], "--", *overlay["paths"]],
                             capture_output=True)
    if archive.returncode:
        raise SystemExit("Overlay '%s' has no such paths: %s" % (overlay["title"], archive.stderr.decode()[:300]))
    added = []
    with tarfile.open(fileobj=io.BytesIO(archive.stdout)) as tar:
        for member in tar.getmembers():
            if not member.isfile():
                continue
            target = (out / member.name).resolve()
            if not str(target).startswith(str(out.resolve()) + "/"):
                raise SystemExit("Overlay path escapes the site folder: " + member.name)
            data = tar.extractfile(member).read()
            if target.exists():
                if target.read_bytes() != data:
                    raise SystemExit("Overlay '%s' would replace a packaged file (%s). Overlays may only add files; "
                                     "merge the work into the lane instead." % (overlay["title"], member.name))
                continue
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes(data)
            added.append(member.name)
    if overlay["open"] not in added and not (out / overlay["open"]).exists():
        raise SystemExit("Overlay '%s' does not contain its opening page %s" % (overlay["title"], overlay["open"]))
    return added


def main():
    parser = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    parser.add_argument("--lane", help="lane alias; the plan is resolved from delivery/lanes.json")
    parser.add_argument("--plan-entry", help="one lane entry as JSON, exactly as delivery/plan.py printed it")
    parser.add_argument("--out", required=True, help="empty folder to build the site into")
    parser.add_argument("--archive", help="folder holding the verified Daily Hukamnama archive (see daily.py fetch)")
    args = parser.parse_args()
    if args.plan_entry:
        entry = json.loads(args.plan_entry)
    else:
        planned = json.loads(run(sys.executable, "-B", str(HERE / "plan.py"), "--event", "manual", "--force",
                                 "--lane", args.lane or "", cwd=ROOT))
        entry = next((lane for lane in planned["lanes"] if lane["alias"] == args.lane), None)
        if not entry:
            raise SystemExit("No such lane: %s. Notes: %s" % (args.lane, planned["notes"]))
    out = Path(args.out).resolve()
    if out.exists() and any(out.iterdir()):
        raise SystemExit("The output folder must be empty: %s" % out)
    out.mkdir(parents=True, exist_ok=True)

    archive_identity, archived_readings = {"archiveHead": None, "archiveKey": None}, {}
    if args.archive and entry.get("daily"):
        archive_identity, archived_readings = daily.verified_archive_snapshot(args.archive)

    ensure_commit(entry["sha"])
    with tempfile.TemporaryDirectory(prefix="glp-lane-") as scratch:
        source = Path(scratch) / "src"
        run("git", "-C", str(ROOT), "worktree", "add", "--detach", "--quiet", str(source), entry["sha"])
        try:
            # Every archived Daily Hukamnama, not a rolling window: a published day never drops out of a build.
            if args.archive and entry.get("daily"):
                daily.install(args.archive, source)
            mode, packager_report = package_lane(source, out)
        finally:
            run("git", "-C", str(ROOT), "worktree", "remove", "--force", str(source))

    overlays = []
    for overlay in entry.get("overlays", []):
        added = add_overlay(overlay, out)
        overlays.append({"title": overlay["title"], "branch": overlay["ref"], "sha": overlay["sha"],
                         "open": overlay["open"], "filesAdded": len(added)})

    built = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%d %H:%M UTC")
    entry_page = entry["smoke"]["entry"]
    if overlays:
        cards = "\n".join(
            '<a class="card" href="%s"><b>%s</b><span>Added on top · from <code>%s</code></span></a>'
            % (html.escape(o["open"]), html.escape(o["title"]), html.escape(o["branch"])) for o in overlays)
        (out / "preview-additions.html").write_text(ADDITIONS_PAGE.format(
            title=html.escape(entry["title"]), built=built, branch=html.escape(entry["branch"]),
            entry=html.escape(entry_page), cards=cards), encoding="utf-8")
    (out / "_headers").write_text(HEADERS, encoding="utf-8")

    # What this build serves of the Daily Hukamnama, written down so the next deploy can prove nothing was lost.
    readings = daily.site_index(out) if (out / "hukamnama").is_dir() else {}
    missing = sorted(date for date, record in archived_readings.items() if readings.get(date) != record)
    if missing:
        raise daily.ArchiveProblem("Packaging lost or changed verified archived readings: " + ", ".join(missing))
    (out / daily.INDEX_FILE).write_text(json.dumps(readings, indent=1, sort_keys=True) + "\n", encoding="utf-8")
    today = daily.amritsar_today().isoformat()
    daily_report = {"readings": len(readings), "latest": max(readings) if readings else None,
                    "today": today, "todayAvailable": today in readings, "fromArchive": bool(args.archive and entry.get("daily"))}
    files = sorted(path for path in out.rglob("*") if path.is_file())
    largest = max(files, key=lambda path: path.stat().st_size)
    total = sum(path.stat().st_size for path in files)
    receipt = {
        "what": "Gurbani Learning Library preview. Built by delivery/build.py; not a reviewed release.",
        "lane": entry["alias"], "title": entry["title"], "branch": entry["branch"], "commit": entry["sha"],
        "key": entry["key"], "built": built, "howBuilt": mode, "packager": packager_report,
        "overlays": overlays, "openFirst": "preview-additions.html" if overlays else entry_page,
        "dailyHukamnama": daily_report, **archive_identity,
        "youtube": {"youtubeProviderKeyConfigured": False},   # the deploy job switches this on; a build never holds the key
        "files": len(files) + 1, "bytes": total,
        "largestFile": {"path": str(largest.relative_to(out)), "bytes": largest.stat().st_size},
        "notInThisPreview": entry.get("alsoAhead", []),
    }
    limits = entry["limits"]
    problems = []
    if receipt["files"] > limits["maxFiles"]:
        problems.append("%d files; the host allows %d" % (receipt["files"], limits["maxFiles"]))
    if largest.stat().st_size > limits["maxFileBytes"]:
        problems.append("%s is %d bytes; the host allows %d per file"
                        % (largest.relative_to(out), largest.stat().st_size, limits["maxFileBytes"]))
    receipt["fitsHost"] = not problems
    (out / "delivery-receipt.json").write_text(json.dumps(receipt, indent=1) + "\n", encoding="utf-8")
    print(json.dumps(receipt, indent=1))
    if problems:
        raise SystemExit("This preview does not fit the host: " + "; ".join(problems))


if __name__ == "__main__":
    main()
