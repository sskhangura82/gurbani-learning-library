"""Local checks of delivery/daily.py and delivery/youtube_key.py. No network, no real key."""
import base64, datetime as dt, hashlib, json, pathlib, sys, tempfile
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import daily, youtube_key

NOW = dt.datetime(2026, 11, 30, 23, 45, tzinfo=dt.timezone.utc)   # 05:15 on 1 December in Amritsar
assert daily.amritsar_today(NOW).isoformat() == "2026-12-01"
assert daily.window(3, NOW) == ["2026-11-29", "2026-11-30", "2026-12-01"]
sha = lambda b: hashlib.sha256(b).hexdigest()

def envelope(date, source_bytes, name=None, verification="COMPLETE_ORDERED_TEXT_EQUALITY"):
    text = "a" * 64 if name is None else name
    payload = {"date": date, "verification": verification, "source": {"path": "./sources/%s.json" % text, "sha256": sha(source_bytes)}}
    return json.dumps({"schema": "glp.hukamnama.envelope.v1", "keyId": "k", "signature": "",
                       "payload": base64.b64encode(json.dumps(payload).encode()).decode()}).encode()

with tempfile.TemporaryDirectory() as scratch:
    source = pathlib.Path(scratch) / "src"; app = source / "hukamnama"; (app / "events").mkdir(parents=True); (app / "sources").mkdir()
    (app / "events" / "2026-11-27.json").write_text("{}")                      # already in the lane
    src_bytes = b'{"pinned":"text"}'
    live = {"https://live/hukamnama/events/2026-11-28.json": envelope("2026-11-28", src_bytes),
            "https://live/hukamnama/sources/%s.json" % ("a" * 64): src_bytes,
            "https://live/hukamnama/events/2026-11-29.json": envelope("2026-11-29", b"other bytes than served", "b" * 64),
            "https://live/hukamnama/sources/%s.json" % ("b" * 64): b"tampered",
            "https://live/hukamnama/events/2026-11-30.json": envelope("2026-11-25", src_bytes)}   # wrong date inside
    calls = []
    fetch = lambda url, limit: live.get(url)
    def importer(src, date, stage):
        calls.append(date)
        if date == "2026-11-29": return "FULL_TEXT_MISMATCH"
        if date == "2026-11-30": return "WORD_DIVISION_DIFFERS"
        if date == "2026-12-01": return "OFFICIAL_UNAVAILABLE"
        stage.mkdir(); return None
    def signer(src, stage, sealed, key_file):
        assert key_file.exists() and oct(key_file.stat().st_mode & 0o777) == "0o600" and key_file.read_text().startswith("SYNTHETIC")
        (sealed / "events").mkdir(parents=True); (sealed / "sources").mkdir()
        date = "2026-11-26"; body = b'{"pinned":"day 26"}'; name = "c" * 64 + ".mark-spacing"
        (sealed / "events" / (date + ".json")).write_bytes(envelope(date, body, name, "COMPLETE_ORDERED_LETTERS_EQUAL_MARK_SPACING_DIFFERS"))
        (sealed / "sources" / (name + ".json")).write_bytes(body); return None
    record = daily.prepare(source, live="https://live/", key_pem="SYNTHETIC NOT A KEY", days=7, now=NOW, fetch=fetch, importer=importer, signer=signer)
    days = record["days"]
    assert list(days) == ["2026-11-25", "2026-11-26", "2026-11-27", "2026-11-28", "2026-11-29", "2026-11-30", "2026-12-01"], list(days)
    assert days["2026-11-27"] == {"status": "IN_LANE"}
    assert days["2026-11-28"]["status"] == "CARRIED_FORWARD" and (app / "events/2026-11-28.json").read_bytes() == live["https://live/hukamnama/events/2026-11-28.json"]
    assert (app / "sources" / ("a" * 64 + ".json")).read_bytes() == src_bytes
    assert days["2026-11-29"] == {"status": "REFUSED", "code": "FULL_TEXT_MISMATCH"}, days["2026-11-29"]   # tampered live source is not carried; importer decides
    assert not (app / "events/2026-11-29.json").exists() and not (app / "sources" / ("b" * 64 + ".json")).exists()
    assert days["2026-11-30"] == {"status": "REFUSED", "code": "WORD_DIVISION_DIFFERS"}
    assert days["2026-12-01"] == {"status": "NOT_PUBLISHED_YET", "code": "OFFICIAL_UNAVAILABLE"}
    assert days["2026-11-26"] == {"status": "ADMITTED", "comparison": "COMPLETE_ORDERED_LETTERS_EQUAL_MARK_SPACING_DIFFERS"}, days["2026-11-26"]
    assert (app / "sources" / ("c" * 64 + ".mark-spacing.json")).exists()
    assert record["latest"] == "2026-11-28" and record["todayAvailable"] is False and record["signingKeySupplied"] is True
    assert "SYNTHETIC" not in json.dumps(record)
    assert not list(pathlib.Path(tempfile.gettempdir()).glob("glp-daily-key-*")), "the key file is removed"
    # without a key nothing is imported
    calls.clear(); (app / "events/2026-11-26.json").unlink()
    again = daily.prepare(source, live=None, key_pem=None, days=7, now=NOW, fetch=fetch, importer=importer, signer=signer)
    assert calls == [] and again["days"]["2026-11-26"] == {"status": "NO_SIGNING_KEY"} and again["days"]["2026-11-28"] == {"status": "IN_LANE"}

# the clock: when is a build due?
status = lambda day, at="2026-11-30T23:00:00Z": {"today": "2026-12-01", "attemptedAtUtc": at, "days": {"2026-12-01": day}}
assert daily.due(None, NOW)[0] and daily.due({"today": "2026-11-30"}, NOW)[0]
assert not daily.due(status({"status": "ADMITTED"}), NOW)[0]
assert daily.due(status({"status": "NOT_PUBLISHED_YET", "code": "OFFICIAL_UNAVAILABLE"}), NOW)[0]
assert not daily.due(status({"status": "REFUSED", "code": "FULL_TEXT_MISMATCH"}), NOW)[0]
assert daily.due(status({"status": "REFUSED", "code": "FULL_TEXT_MISMATCH"}, "2026-11-30T17:00:00Z"), NOW)[0]
assert not daily.due(status({"status": "NO_SIGNING_KEY"}), NOW)[0]
print("daily: all checks passed")

# YouTube key: one slot, every seal that names the bundle is renewed, refusals leave the site untouched
KEY = "AIza" + "x" * 35
with tempfile.TemporaryDirectory() as scratch:
    site = pathlib.Path(scratch); (site / "collections/source-reader").mkdir(parents=True); (site / "listen").mkdir()
    bundle = b'// bundle\nvar YOUTUBE_DATA_API_KEY = "";\nexport {};\n'
    page = ('<script type="module" src="x" integrity="%s"></script>' % youtube_key.sri(bundle)).encode()
    note = json.dumps({"youtubeProviderKeyConfigured": False, "other": 1}).encode()
    assets = {"./collections/source-reader/read-along.bundle.mjs": sha(bundle), "./listen/": sha(page), "./listen/index.html": sha(page), "./index.html": "0" * 64}
    worker = 'const VERSION="0.39-test";\nconst EXPECTED=%s;\nself.addEventListener("fetch",()=>{});\n' % json.dumps(assets, separators=(",", ":"))
    write = lambda: [(site / "collections/source-reader/read-along.bundle.mjs").write_bytes(bundle), (site / "listen/index.html").write_bytes(page),
                     (site / "sw.js").write_text(worker), (site / "qa-build.json").write_bytes(note)]
    snapshot = lambda: {str(p.relative_to(site)): p.read_bytes() for p in site.rglob("*") if p.is_file()}
    write(); before = snapshot()
    for bad in ("", "not-a-key", "AIza" + "x" * 34, KEY + "\nextra"):
        try: youtube_key.apply(site, bad); raise AssertionError("accepted " + repr(bad))
        except youtube_key.KeyRefusal: pass
    assert snapshot() == before
    (site / "collections/source-reader/read-along.bundle.mjs").write_bytes(bundle + b'var YOUTUBE_DATA_API_KEY = "";\n')
    try: youtube_key.apply(site, KEY); raise AssertionError("two slots accepted")
    except youtube_key.KeyRefusal: pass
    write(); (site / "sw.js").write_text(worker.replace(sha(page), "1" * 64))
    try: youtube_key.apply(site, KEY); raise AssertionError("stale offline list accepted")
    except youtube_key.KeyRefusal: pass
    write()
    record = youtube_key.apply(site, KEY)
    new_bundle = (site / "collections/source-reader/read-along.bundle.mjs").read_bytes(); new_page = (site / "listen/index.html").read_bytes()
    assert new_bundle.count(KEY.encode()) == 1 and b'KEY = "";' not in new_bundle
    assert youtube_key.sri(new_bundle).encode() in new_page and youtube_key.sri(bundle).encode() not in new_page
    new_worker = (site / "sw.js").read_text(); new_assets = json.loads(youtube_key.EXPECTED.search(new_worker).group(1))
    assert new_assets == {"./collections/source-reader/read-along.bundle.mjs": sha(new_bundle), "./listen/": sha(new_page), "./listen/index.html": sha(new_page), "./index.html": "0" * 64}
    assert youtube_key.VERSION.search(new_worker).group(1) == "0.39-test+yt." + sha(new_bundle)[:8]
    assert new_worker.endswith('self.addEventListener("fetch",()=>{});\n')
    assert json.loads((site / "qa-build.json").read_text())["youtubeProviderKeyConfigured"] is True
    assert KEY not in json.dumps(record) and record["youtubeProviderKeyConfigured"] is True
print("youtube key: all checks passed")
