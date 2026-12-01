#!/usr/bin/env python3
"""Bring the last few days of Daily Hukamnama into a lane before it is packaged.

The lane's own tools do all the judging. This file only decides, for each of the
last few Amritsar dates, where that day's record comes from:

  1. the lane already has it                    -> leave it alone;
  2. the live preview already serves it         -> carry the exact bytes forward,
                                                   so a published record never changes;
  3. neither, and a signing key was supplied    -> run the lane's importer, then the
                                                   lane's signer, and install the result;
  4. neither, and no key                        -> say so and move on.

A refusal by the importer is a normal outcome, recorded by its code. Nothing here
compares, edits, repairs or normalises scripture text, and the key is never printed.
"""
import base64
import datetime as dt
import hashlib
import json
import os
import re
import shutil
import subprocess
import tempfile
import urllib.error
import urllib.request
from pathlib import Path
from zoneinfo import ZoneInfo

AMRITSAR = ZoneInfo("Asia/Kolkata")
DATE = re.compile(r"^\d{4}-\d{2}-\d{2}$")
SOURCE_PATH = re.compile(r"^\./sources/[a-f0-9]{64}(?:\.mark-spacing)?\.json$")
STATUS_FILE = "hukamnama-daily-status.json"
# Importer refusals that mean "the official page is not there yet"; everything else is about the text or the witness.
NOT_YET = {"SOURCE_UNAVAILABLE", "OFFICIAL_UNAVAILABLE", "OFFICIAL_DATE_MISMATCH", "SOURCE_HTTP"}
RETRY_REFUSED_AFTER_HOURS = 6
MAX_EVENT, MAX_SOURCE = 256 * 1024, 2 * 1024 * 1024


def amritsar_today(now=None):
    return (now or dt.datetime.now(dt.timezone.utc)).astimezone(AMRITSAR).date()


def window(days, now=None):
    today = amritsar_today(now)
    return [(today - dt.timedelta(days=back)).isoformat() for back in range(days - 1, -1, -1)]


def fetch_live(url, limit):
    """Bytes of an exact address on the live preview, or None when it is not there."""
    request = urllib.request.Request(url, headers={"User-Agent": "glp-delivery/1", "Cache-Control": "no-cache"})
    try:
        with urllib.request.urlopen(request, timeout=20) as response:
            if response.status != 200 or response.geturl() != url:
                return None
            data = response.read(limit + 1)
            return data if len(data) <= limit else None
    except (urllib.error.URLError, TimeoutError, OSError):
        return None


def payload_of(envelope_bytes):
    """The signed payload, read only to find the source file it names. The reader does the verifying."""
    envelope = json.loads(envelope_bytes)
    if envelope.get("schema") != "glp.hukamnama.envelope.v1":
        raise ValueError("not a daily envelope")
    return json.loads(base64.b64decode(envelope["payload"], validate=True))


def carry_forward(date, live, app, fetch=fetch_live):
    """Copy a day the live preview already serves, byte for byte, with the source it names."""
    event = fetch(live + "hukamnama/events/" + date + ".json", MAX_EVENT)
    if event is None:
        return None
    try:
        payload = payload_of(event)
        path, wanted = payload["source"]["path"], payload["source"]["sha256"]
        if payload.get("date") != date or not SOURCE_PATH.match(path):
            return {"status": "LIVE_RECORD_UNUSABLE", "detail": "date or source path"}
    except (ValueError, KeyError, TypeError):
        return {"status": "LIVE_RECORD_UNUSABLE", "detail": "unreadable envelope"}
    source = fetch(live + "hukamnama/" + path[2:], MAX_SOURCE)
    if source is None or hashlib.sha256(source).hexdigest() != wanted:
        return {"status": "LIVE_RECORD_UNUSABLE", "detail": "source bytes differ from the signed record"}
    (app / "events").mkdir(parents=True, exist_ok=True)
    (app / "sources").mkdir(parents=True, exist_ok=True)
    (app / "events" / (date + ".json")).write_bytes(event)
    (app / path[2:]).write_bytes(source)
    return {"status": "CARRIED_FORWARD", "comparison": payload.get("verification")}


def run_importer(source, date, stage):
    done = subprocess.run(["python3", "-B", str(source / "tools/ingest-hukamnama.py"), "--date", date, "--out", str(stage)],
                          cwd=source, capture_output=True, text=True, timeout=360)
    if done.returncode == 0:
        return None
    try:
        return json.loads(done.stderr.strip().splitlines()[-1]).get("code") or "IMPORTER_FAILED"
    except (ValueError, IndexError):
        return "IMPORTER_FAILED"


def run_signer(source, stage, sealed, key_file):
    done = subprocess.run(["node", str(source / "tools/sign-hukamnama.mjs"), "--input", str(stage), "--output", str(sealed),
                           "--key", str(key_file), "--development-candidate"], cwd=source, capture_output=True, text=True, timeout=120)
    # The signer's message is shown; it describes a check, never key material.
    return None if done.returncode == 0 else (done.stderr.strip().splitlines() or ["signer failed"])[-1][:200]


def import_and_sign(date, source, app, key_file, importer=run_importer, signer=run_signer):
    with tempfile.TemporaryDirectory(prefix="glp-daily-") as scratch:
        stage, sealed = Path(scratch) / "stage", Path(scratch) / "sealed"
        code = importer(source, date, stage)
        if code:
            return {"status": "NOT_PUBLISHED_YET" if code in NOT_YET else "REFUSED", "code": code}
        problem = signer(source, stage, sealed, key_file)
        if problem:
            return {"status": "SIGNING_REFUSED", "detail": problem}
        event = sealed / "events" / (date + ".json")
        sources = sorted((sealed / "sources").glob("*.json"))
        if not event.is_file() or len(sources) != 1:
            return {"status": "SIGNING_REFUSED", "detail": "sealed output is not one event and one source"}
        payload = payload_of(event.read_bytes())
        if payload["source"]["path"] != "./sources/" + sources[0].name or not SOURCE_PATH.match(payload["source"]["path"]):
            return {"status": "SIGNING_REFUSED", "detail": "sealed source name differs from the signed record"}
        (app / "events").mkdir(parents=True, exist_ok=True)
        (app / "sources").mkdir(parents=True, exist_ok=True)
        target = app / "sources" / sources[0].name
        if target.exists() and target.read_bytes() != sources[0].read_bytes():
            return {"status": "REFUSED", "code": "SOURCE_FILE_CONFLICT"}
        shutil.copyfile(event, app / "events" / event.name)
        shutil.copyfile(sources[0], target)
        return {"status": "ADMITTED", "comparison": payload.get("verification")}


def prepare(source, live=None, key_pem=None, days=7, now=None, fetch=fetch_live, importer=run_importer, signer=run_signer):
    """Fill the lane's hukamnama folder for the window. Returns the status record."""
    app = source / "hukamnama"
    now = now or dt.datetime.now(dt.timezone.utc)
    record = {"schema": "glp.delivery.daily-hukamnama.v1", "today": amritsar_today(now).isoformat(),
              "attemptedAtUtc": now.strftime("%Y-%m-%dT%H:%M:%SZ"), "signingKeySupplied": bool(key_pem), "days": {}}
    key_file = None
    try:
        for date in window(days, now):
            if (app / "events" / (date + ".json")).is_file():
                record["days"][date] = {"status": "IN_LANE"}
                continue
            carried = carry_forward(date, live, app, fetch) if live else None
            if carried and carried["status"] == "CARRIED_FORWARD":
                record["days"][date] = carried
                continue
            if not key_pem:
                record["days"][date] = {"status": "NO_SIGNING_KEY"}
                continue
            if key_file is None:
                handle, name = tempfile.mkstemp(prefix="glp-daily-key-", suffix=".pem")
                os.fchmod(handle, 0o600)
                with os.fdopen(handle, "w") as stream:
                    stream.write(key_pem if key_pem.endswith("\n") else key_pem + "\n")
                key_file = Path(name)
            record["days"][date] = import_and_sign(date, source, app, key_file, importer, signer)
    finally:
        if key_file is not None:
            key_file.unlink(missing_ok=True)
    have = [date for date, day in record["days"].items() if day["status"] in ("IN_LANE", "CARRIED_FORWARD", "ADMITTED")]
    record["latest"] = max(have) if have else None
    record["todayAvailable"] = record["today"] in have
    return record


def due(status, now=None):
    """Should the clock start a build for today's reading? `status` is the live site's last record, or None."""
    now = now or dt.datetime.now(dt.timezone.utc)
    today = amritsar_today(now).isoformat()
    if not status or status.get("today") != today:
        return True, "first look at %s" % today
    day = (status.get("days") or {}).get(today, {})
    if day.get("status") in ("IN_LANE", "CARRIED_FORWARD", "ADMITTED"):
        return False, "today's reading is already live"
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
