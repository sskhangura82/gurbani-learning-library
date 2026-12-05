#!/usr/bin/env python3
"""Decide which previews need building. Never builds, deploys or changes a branch. Holds no secret.

For every lane in delivery/lanes.json this works out
  * which branch tip the lane is at right now (the named branch, or a newer
    branch stacked on top of it that matches the lane's "follow" patterns);
  * a fingerprint ("key") of everything that goes into the preview;
  * whether that exact fingerprint is already live.

It prints the plan as JSON and, inside GitHub Actions, hands it to the build
jobs. Run locally with:  python3 delivery/plan.py --event manual --no-fetch
"""
import argparse
import fnmatch
import hashlib
import json
import os
import subprocess
import sys
import urllib.error
import urllib.request
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import daily  # noqa: E402  (same folder)
ROOT = HERE.parent
TOOLING = ["delivery/lanes.json", "delivery/build.py", "delivery/plan.py", "delivery/smoke.mjs", "delivery/daily.py",
           "delivery/verify_daily.mjs", "delivery/youtube_key.py", "delivery/worker.mjs", "delivery/wrangler.jsonc",
           ".github/workflows/deliver-previews.yml"]


def git(*args, check=True):
    done = subprocess.run(["git", "-C", str(ROOT), *args], capture_output=True, text=True)
    if check and done.returncode:
        raise SystemExit("git " + " ".join(args) + " failed: " + done.stderr.strip()[:400])
    return done.stdout.strip() if done.returncode == 0 else None


def remote_heads(remote):
    heads = {}
    for line in git("ls-remote", "--heads", remote).splitlines():
        sha, ref = line.split("\t")
        heads[ref.removeprefix("refs/heads/")] = sha
    return heads


def tooling_digest():
    digest = hashlib.sha256()
    for name in TOOLING:
        path = ROOT / name
        digest.update(name.encode() + b"\0" + (path.read_bytes() if path.exists() else b"") + b"\0")
    return digest.hexdigest()


def resolve_lane(lane, heads, remote, fetch):
    """Return the branch this lane is at, following newer stacked branches."""
    anchor = lane["ref"]
    if anchor not in heads:
        return None, [], "The lane's branch '%s' no longer exists. Update delivery/lanes.json." % anchor
    patterns = lane.get("follow") or []
    candidates = sorted(name for name in heads
                        if name != anchor and any(fnmatch.fnmatch(name, pattern) for pattern in patterns))
    if not candidates:
        return anchor, [], None
    if fetch:
        # Commit history only (no files): enough to ask "is this branch built on top of that one?"
        specs = ["+refs/heads/%s:refs/remotes/%s/%s" % (name, remote, name) for name in [anchor, *candidates]]
        git("fetch", "--quiet", "--filter=tree:0", remote, *specs)
    ahead = []
    for name in candidates:
        built_on_anchor = subprocess.run(
            ["git", "-C", str(ROOT), "merge-base", "--is-ancestor", heads[anchor], heads[name]],
            capture_output=True).returncode == 0
        if built_on_anchor and heads[name] != heads[anchor]:
            ahead.append((int(git("log", "-1", "--format=%ct", heads[name])), name))
    if not ahead:
        return anchor, [], None
    ahead.sort(reverse=True)
    chosen = ahead[0][1]
    return chosen, [name for _, name in ahead[1:]], None


def live_receipt(worker, subdomain):
    document, _ = daily.fetch_json("https://%s.%s.workers.dev/delivery-receipt.json" % (worker, subdomain))
    return document if isinstance(document, dict) else {}


def archive_state(config, remote):
    """(head commit, key of its records, last status) of the Daily Hukamnama archive branch. All None before it exists."""
    wanted = config.get("daily")
    if not wanted:
        return None, None, None
    head = daily.remote_head(remote, wanted["archiveBranch"])
    if head is None:
        return None, None, None
    if git("cat-file", "-e", head + "^{commit}", check=False) is None:
        git("fetch", "--quiet", "--no-tags", "--depth=1", remote, head)
    return head, archive_key(head), json.loads(git("show", head + ":" + daily.STATUS_FILE, check=False) or "null")


def archive_key(commit):
    """Changes only when a reading is added: a fingerprint of the archived event and source files, not of the status note."""
    listing = git("ls-tree", "-r", commit, "--", "events", "sources") or ""
    return hashlib.sha256(listing.encode()).hexdigest()[:20] if listing else None


def select(candidates, new_archive_key):
    """After the signing job: build what was already due, plus every delivered daily lane if a reading was added."""
    chosen = []
    for lane in candidates:
        added = lane.get("daily") and lane.get("deploy") and new_archive_key != lane.get("archiveKey")
        if lane.get("stale") or added:
            chosen.append({**lane, "archiveKey": new_archive_key if lane.get("daily") else lane.get("archiveKey")})
    return chosen


def emit(values):
    output = os.environ.get("GITHUB_OUTPUT")
    if output:
        with open(output, "a") as handle:
            for name, value in values.items():
                handle.write("%s=%s\n" % (name, value if isinstance(value, str) else json.dumps(value, separators=(",", ":"))))


def main():
    parser = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    parser.add_argument("--event", default=os.environ.get("GITHUB_EVENT_NAME", "manual"),
                        help="schedule, workflow_dispatch, pull_request or manual")
    parser.add_argument("--lane", default=os.environ.get("INPUT_LANE", ""), help="only this lane alias")
    parser.add_argument("--force", action="store_true", default=os.environ.get("INPUT_FORCE", "") == "true")
    parser.add_argument("--remote", default="origin")
    parser.add_argument("--no-fetch", action="store_true", help="use branch history already in this clone")
    parser.add_argument("--select", action="store_true",
                        help="after signing: read CANDIDATES and NEW_ARCHIVE_COMMIT from the environment and print the final build list")
    args = parser.parse_args()

    if args.select:
        commit = os.environ.get("NEW_ARCHIVE_COMMIT") or None
        chosen = select(json.loads(os.environ.get("CANDIDATES") or "[]"), archive_key(commit) if commit else None)
        emit({"lanes": chosen})
        print(json.dumps({"lanes": chosen}, indent=1))
        return 0

    config = json.loads((HERE / "lanes.json").read_text())
    heads = remote_heads(args.remote)
    # Where the previews are delivered is not a secret: a repository variable, so planning needs no token.
    subdomain = os.environ.get("GLP_WORKERS_SUBDOMAIN", "").strip().lower().removesuffix(".workers.dev")
    notes = []
    if subdomain and not all(part.isalnum() for part in subdomain.split("-")):
        notes.append("GLP_WORKERS_SUBDOMAIN does not look like a workers.dev subdomain; treating delivery as not connected.")
        subdomain = ""
    connected = bool(subdomain)
    pull_request = args.event == "pull_request"
    archive_head, archive_fingerprint, archive_status = archive_state(config, args.remote)
    daily_due, daily_why = daily.due(archive_status) if config.get("daily") and not pull_request else (False, None)
    tooling = tooling_digest()
    candidates = []
    for lane in config["lanes"]:
        if args.lane and lane["alias"] != args.lane:
            continue
        branch, also_ahead, problem = resolve_lane(lane, heads, args.remote, not args.no_fetch)
        if problem:
            notes.append("%s: %s" % (lane["alias"], problem))
            continue
        overlays = []
        for overlay in lane.get("overlays", []):
            if overlay["ref"] not in heads:
                notes.append("%s: overlay branch '%s' is missing and was left out." % (lane["alias"], overlay["ref"]))
                continue
            overlays.append({**overlay, "sha": heads[overlay["ref"]]})
        key = hashlib.sha256(json.dumps(
            {"sha": heads[branch], "overlays": [[o["ref"], o["sha"], o["paths"]] for o in overlays], "tooling": tooling},
            sort_keys=True).encode()).hexdigest()[:20]
        takes_daily = bool(lane.get("daily") and config.get("daily"))
        entry = {"alias": lane["alias"], "worker": lane["worker"], "title": lane["title"], "branch": branch,
                 "sha": heads[branch], "overlays": overlays, "key": key, "smoke": lane["smoke"],
                 "alsoAhead": also_ahead, "limits": config["limits"], "daily": takes_daily,
                 "archiveKey": archive_fingerprint if takes_daily else None,
                 "url": "https://%s.%s.workers.dev/" % (lane["worker"], subdomain) if subdomain else None,
                 "deploy": connected and not pull_request}   # a proposed change is built and tested, never delivered
        if branch != lane["ref"]:
            notes.append("%s: following '%s', stacked on '%s'." % (lane["alias"], branch, lane["ref"]))
        if also_ahead:
            notes.append("%s: other branches are also ahead and are NOT in this preview: %s"
                         % (lane["alias"], ", ".join(also_ahead)))
        live = live_receipt(lane["worker"], subdomain) if connected else {}
        already_live = connected and live.get("key") == key and live.get("archiveKey") == entry["archiveKey"]
        if pull_request:
            entry["stale"] = True
        elif args.event == "schedule":
            entry["stale"] = connected and not already_live   # nothing to do on the clock without an address or a change
        else:                                                  # a person pressed the button (or a local run)
            entry["stale"] = args.force or not already_live
            if not entry["stale"]:
                notes.append("%s: this exact state is already live at %s" % (lane["alias"], entry["url"]))
        candidates.append(entry)
    plan = [entry for entry in candidates if entry["stale"]]
    if not connected and args.event == "schedule":
        notes.append("No workers.dev subdomain is saved yet, so scheduled runs deliver nothing. See delivery/README.md.")
    if daily_due:
        notes.append("Daily Hukamnama: the signing job will try for today's reading (%s)." % daily_why)
    result = {"connected": connected, "lanes": plan, "candidates": candidates, "notes": notes,
              "daily": bool(config.get("daily")) and not pull_request, "dailyDue": daily_due, "archiveCommit": archive_head}
    emit({"lanes": plan, "candidates": candidates, "connected": str(connected).lower(),
          "daily": str(result["daily"]).lower(), "daily_due": str(daily_due).lower()})
    summary = os.environ.get("GITHUB_STEP_SUMMARY")
    if summary:
        with open(summary, "a") as handle:
            handle.write("### Preview plan\n\n")
            for entry in plan:
                handle.write("- **%s** from `%s` (`%s`): %s\n" % (
                    entry["title"], entry["branch"], entry["sha"][:8],
                    "build, test and deliver" if entry["deploy"] else "build and test only"))
            if not plan:
                handle.write("- No lane needs building for a code change.\n")
            for note in notes:
                handle.write("- Note: %s\n" % note)
    print(json.dumps(result, indent=1))


if __name__ == "__main__":
    sys.exit(main())
