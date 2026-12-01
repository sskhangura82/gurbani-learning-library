#!/usr/bin/env python3
"""Decide which previews need building. Never builds, deploys or changes a branch.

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
TOOLING = ["delivery/lanes.json", "delivery/build.py", "delivery/plan.py", "delivery/smoke.mjs",
           "delivery/worker.mjs", "delivery/wrangler.jsonc", ".github/workflows/deliver-previews.yml"]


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


def workers_subdomain(account, token):
    request = urllib.request.Request(
        "https://api.cloudflare.com/client/v4/accounts/%s/workers/subdomain" % account,
        headers={"Authorization": "Bearer " + token})
    with urllib.request.urlopen(request, timeout=20) as response:
        return json.load(response)["result"]["subdomain"]


def live_json(url):
    try:
        with urllib.request.urlopen(url, timeout=20) as response:
            return json.load(response) if response.status == 200 else None
    except (urllib.error.URLError, ValueError, TimeoutError):
        return None


def daily_plan(lane, subdomain):
    """Where a lane's Daily Hukamnama comes from, and whether today's still needs fetching."""
    wanted = lane.get("daily")
    if not wanted:
        return None, False, None
    own = "https://%s.%s.workers.dev/" % (lane["worker"], subdomain) if subdomain else None
    carry = wanted.get("carryFrom")
    live = "https://%s.%s.workers.dev/" % (carry, subdomain) if carry and subdomain else own
    entry = {"days": wanted.get("days", 7), "import": not carry, "live": live}
    if not own:
        return entry, False, None
    status = live_json(own + daily.STATUS_FILE)
    if carry:   # this lane never imports; it is due when the importing lane has today's reading and this one does not
        today = daily.amritsar_today().isoformat()
        has = status and status.get("today") == today and status.get("todayAvailable")
        ready = live_json(live + daily.STATUS_FILE) or {}
        due = bool(not has and ready.get("today") == today and ready.get("todayAvailable"))
        return entry, due, "today's reading is ready to carry over" if due else None
    due, why = daily.due(status)
    return entry, due, why


def live_key(worker, subdomain):
    url = "https://%s.%s.workers.dev/delivery-receipt.json" % (worker, subdomain)
    try:
        with urllib.request.urlopen(url, timeout=20) as response:
            return json.load(response).get("key")
    except (urllib.error.URLError, ValueError, TimeoutError):
        return None


def main():
    parser = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    parser.add_argument("--event", default=os.environ.get("GITHUB_EVENT_NAME", "manual"),
                        help="schedule, workflow_dispatch, pull_request or manual")
    parser.add_argument("--lane", default=os.environ.get("INPUT_LANE", ""), help="only this lane alias")
    parser.add_argument("--force", action="store_true", default=os.environ.get("INPUT_FORCE", "") == "true")
    parser.add_argument("--remote", default="origin")
    parser.add_argument("--no-fetch", action="store_true", help="use branch history already in this clone")
    args = parser.parse_args()

    config = json.loads((HERE / "lanes.json").read_text())
    heads = remote_heads(args.remote)
    token, account = os.environ.get("CLOUDFLARE_API_TOKEN", ""), os.environ.get("CLOUDFLARE_ACCOUNT_ID", "")
    connected = bool(token and account)
    subdomain, notes = None, []
    if connected:
        try:
            subdomain = workers_subdomain(account, token)
        except Exception as error:  # a wrong or expired token must be visible, not fatal to a build-only run
            connected = False
            notes.append("Cloudflare did not accept the saved token (%s). Building without delivering." % type(error).__name__)
    tooling = tooling_digest()
    plan = []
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
        entry = {"alias": lane["alias"], "worker": lane["worker"], "title": lane["title"], "branch": branch,
                 "sha": heads[branch], "overlays": overlays, "key": key, "smoke": lane["smoke"],
                 "alsoAhead": also_ahead, "limits": config["limits"]}
        entry["daily"], daily_due, daily_why = daily_plan(lane, subdomain)
        if branch != lane["ref"]:
            notes.append("%s: following '%s', stacked on '%s'." % (lane["alias"], branch, lane["ref"]))
        if also_ahead:
            notes.append("%s: other branches are also ahead and are NOT in this preview: %s"
                         % (lane["alias"], ", ".join(also_ahead)))
        already_live = connected and live_key(lane["worker"], subdomain) == key
        entry["url"] = "https://%s.%s.workers.dev/" % (lane["worker"], subdomain) if subdomain else None
        if args.event == "pull_request":
            entry["deploy"] = False            # a proposed change is built and tested, never delivered
        elif args.event == "schedule":
            if not connected or (already_live and not daily_due):  # nothing to do without an account, a change or a new day
                continue
            if already_live:
                notes.append("%s: no code change; building for the Daily Hukamnama (%s)." % (lane["alias"], daily_why))
            entry["deploy"] = True
        else:                                  # a person pressed the button (or a local run)
            if already_live and not args.force:
                notes.append("%s: this exact state is already live at %s" % (lane["alias"], entry["url"]))
                continue
            entry["deploy"] = connected
        plan.append(entry)
    if not connected and args.event == "schedule":
        notes.append("Cloudflare is not connected yet, so scheduled runs do nothing. See delivery/README.md.")
    result = {"connected": connected, "lanes": plan, "notes": notes}
    output = os.environ.get("GITHUB_OUTPUT")
    if output:
        with open(output, "a") as handle:
            handle.write("lanes=%s\nconnected=%s\n" % (json.dumps(plan, separators=(",", ":")), str(connected).lower()))
    summary = os.environ.get("GITHUB_STEP_SUMMARY")
    if summary:
        with open(summary, "a") as handle:
            handle.write("### Preview plan\n\n")
            for entry in plan:
                handle.write("- **%s** from `%s` (`%s`): %s\n" % (
                    entry["title"], entry["branch"], entry["sha"][:8],
                    "build, test and deliver" if entry["deploy"] else "build and test only"))
            if not plan:
                handle.write("- Nothing to build.\n")
            for note in notes:
                handle.write("- Note: %s\n" % note)
    print(json.dumps(result, indent=1))


if __name__ == "__main__":
    sys.exit(main())
