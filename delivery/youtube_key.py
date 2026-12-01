#!/usr/bin/env python3
"""Switch on Listen Along's YouTube check in a packaged preview.

The app ships with an empty key on purpose, which keeps the player off. A YouTube
Data API key for a web page is public by design: it is restricted, in Google's
console, to this site's addresses and to that one API. This step puts the key into
the one empty slot of the packaged companion bundle and then re-seals everything
that names that file, so the page still refuses any bundle it did not expect:

  bundle bytes  ->  the page's integrity pin  ->  the offline list's hashes  ->  a fresh cache version.

It refuses if the slot is not exactly one empty slot. The key is never printed.
"""
import base64
import hashlib
import json
import re
from pathlib import Path

BUNDLE = "collections/source-reader/read-along.bundle.mjs"
PAGE = "listen/index.html"
EMPTY_SLOT = 'var YOUTUBE_DATA_API_KEY = "";'
KEY_SHAPE = re.compile(r"^AIza[0-9A-Za-z_-]{35}$")
VERSION = re.compile(r'^const VERSION="([^"\n]+)";$', re.M)
EXPECTED = re.compile(r"^const EXPECTED=(\{[^\n]+\});$", re.M)


class KeyRefusal(Exception):
    pass


def sha256(data):
    return hashlib.sha256(data).hexdigest()


def sri(data):
    return "sha384-" + base64.b64encode(hashlib.sha384(data).digest()).decode()


def apply(site, key):
    """Returns a short record. Raises KeyRefusal, leaving the site untouched, when anything is not as expected."""
    site = Path(site)
    key = (key or "").strip()
    if not KEY_SHAPE.match(key):
        raise KeyRefusal("The saved value does not look like a Google API key (39 characters beginning AIza).")
    bundle_path, page_path, worker_path = site / BUNDLE, site / PAGE, site / "sw.js"
    for path in (bundle_path, page_path, worker_path):
        if not path.is_file():
            raise KeyRefusal("This preview has no %s, so there is nothing to switch on." % path.relative_to(site))
    bundle, page, worker = bundle_path.read_bytes(), page_path.read_text("utf-8"), worker_path.read_text("utf-8")
    text = bundle.decode("utf-8")
    if text.count(EMPTY_SLOT) != 1:
        raise KeyRefusal("The companion bundle does not have exactly one empty key slot.")
    new_bundle = text.replace(EMPTY_SLOT, 'var YOUTUBE_DATA_API_KEY = %s;' % json.dumps(key)).encode("utf-8")
    old_pin, new_pin = sri(bundle), sri(new_bundle)
    if page.count(old_pin) != 1:
        raise KeyRefusal("The Listen page does not pin the packaged bundle exactly once.")
    new_page = page.replace(old_pin, new_pin).encode("utf-8")
    version, manifest = VERSION.search(worker), EXPECTED.search(worker)
    if not version or not manifest or len(VERSION.findall(worker)) != 1 or len(EXPECTED.findall(worker)) != 1:
        raise KeyRefusal("The offline worker does not have one version and one file list.")
    assets = json.loads(manifest.group(1))
    changed = {"./" + BUNDLE: new_bundle, "./" + PAGE: new_page, "./listen/": new_page}
    for name, data in changed.items():
        if name not in assets:
            raise KeyRefusal("The offline list does not name %s." % name)
        if assets[name] != sha256(bundle if name == "./" + BUNDLE else page.encode("utf-8")):
            raise KeyRefusal("The offline list does not match the packaged %s." % name)
        assets[name] = sha256(data)
    record = {"youtubeProviderKeyConfigured": True, "bundleSha256": sha256(new_bundle)}
    # The preview's own build note says whether the key is in; keep it truthful, and re-seal it if it is listed.
    note_path = site / "qa-build.json"
    new_note = None
    if note_path.is_file():
        note = json.loads(note_path.read_text("utf-8"))
        if "youtubeProviderKeyConfigured" in note:
            note["youtubeProviderKeyConfigured"] = True
            new_note = (json.dumps(note, indent=2, ensure_ascii=False) + "\n").encode("utf-8")
            if "./qa-build.json" in assets:
                assets["./qa-build.json"] = sha256(new_note)
    fresh = version.group(1) + "+yt." + sha256(new_bundle)[:8]
    new_worker = worker.replace(version.group(0), 'const VERSION="%s";' % fresh)
    new_worker = new_worker.replace(manifest.group(0), "const EXPECTED=%s;" % json.dumps(assets, separators=(",", ":")))
    # Everything checked; now write.
    bundle_path.write_bytes(new_bundle)
    page_path.write_bytes(new_page)
    worker_path.write_text(new_worker, "utf-8")
    if new_note is not None:
        note_path.write_bytes(new_note)
    record["offlineVersion"] = fresh
    return record


def main():
    """Deploy job only: python3 delivery/youtube_key.py --site DIR, with GLP_YOUTUBE_DATA_API_KEY in the environment."""
    import argparse
    import os
    import sys
    parser = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    parser.add_argument("--site", required=True)
    args = parser.parse_args()
    key = os.environ.get("GLP_YOUTUBE_DATA_API_KEY", "")
    receipt_path = Path(args.site) / "delivery-receipt.json"
    if not key:
        print(json.dumps({"youtubeProviderKeyConfigured": False, "notApplied": "no key is saved"}))
        return 0
    try:
        record = apply(args.site, key)
    except KeyRefusal as refusal:
        record = {"youtubeProviderKeyConfigured": False, "notApplied": str(refusal)}
    if receipt_path.is_file():
        receipt = json.loads(receipt_path.read_text("utf-8"))
        receipt["youtube"] = record
        receipt_path.write_text(json.dumps(receipt, indent=1) + "\n", encoding="utf-8")
    print(json.dumps(record))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
