"""Checks of the delivery steps themselves. No network, no real key, stand-in records only."""
import base64, datetime as dt, hashlib, json, os, pathlib, subprocess, sys, tempfile
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import daily, plan, youtube_key

NOW = dt.datetime(2026, 11, 30, 23, 45, tzinfo=dt.timezone.utc)   # 05:15 on 1 December in Amritsar
assert daily.amritsar_today(NOW).isoformat() == "2026-12-01"
assert daily.window(3, NOW) == ["2026-11-29", "2026-11-30", "2026-12-01"]
sha = lambda data: hashlib.sha256(data).hexdigest()
MARK = "COMPLETE_ORDERED_LETTERS_EQUAL_MARK_SPACING_DIFFERS"

def envelope(date, source_bytes, name, verification="COMPLETE_ORDERED_TEXT_EQUALITY"):
    payload = {"date": date, "verification": verification, "source": {"path": "./sources/%s.json" % name, "sha256": sha(source_bytes)}}
    return json.dumps({"schema": "glp.hukamnama.envelope.v1", "keyId": "k", "signature": "",
                       "payload": base64.b64encode(json.dumps(payload).encode()).decode()}).encode()

def put(folder, date, name, body=None, verification="COMPLETE_ORDERED_TEXT_EQUALITY"):
    body = body or ('{"pinned":"%s"}' % date).encode()
    (folder / "events").mkdir(parents=True, exist_ok=True); (folder / "sources").mkdir(parents=True, exist_ok=True)
    (folder / "events" / (date + ".json")).write_bytes(envelope(date, body, name, verification))
    (folder / "sources" / (name + ".json")).write_bytes(body)

def refuses(action, text=""):
    try: action()
    except daily.ArchiveProblem as problem: assert text in str(problem), str(problem); return
    raise AssertionError("was not refused")

# ---- the archive: structure, signing only what is missing, never touching what is there
with tempfile.TemporaryDirectory() as scratch:
    archive = pathlib.Path(scratch) / "archive"; archive.mkdir()
    put(archive, "2026-11-20", "a" * 64)                       # an old day, far outside the window
    put(archive, "2026-11-27", "b" * 64)
    kept = {p.name: p.read_bytes() for p in archive.rglob("*.json")}
    calls, seen_env = [], []
    def importer(tools, date, stage):
        calls.append(date)
        return {"2026-11-29": "FULL_TEXT_MISMATCH", "2026-11-30": "WORD_DIVISION_DIFFERS", "2026-12-01": "OFFICIAL_UNAVAILABLE",
                "2026-11-28": "HEADING_MARK_DIFFERS"}.get(date) or stage.mkdir()
    def signer(tools, stage, sealed, key_file):
        assert key_file.exists() and oct(key_file.stat().st_mode & 0o777) == "0o600" and key_file.read_text().startswith("SYNTHETIC")
        date = calls[-1]
        if date == "2026-11-25": return "Private key does not match the pinned public key."
        put(sealed, date, "c" * 64 + ".mark-spacing", verification=MARK)
    record, added = daily.sign_new(archive, "/nonexistent-tools", "SYNTHETIC NOT A KEY", days=7, now=NOW, importer=importer, signer=signer)
    days = record["days"]
    assert added == ["2026-11-26"], added
    assert days["2026-11-20"] == {"status": "ARCHIVED", "comparison": "COMPLETE_ORDERED_TEXT_EQUALITY"}, "a day outside the window is kept and listed"
    assert days["2026-11-27"]["status"] == "ARCHIVED" and "2026-11-27" not in calls, "an archived day is never fetched or signed again"
    assert days["2026-11-25"] == {"status": "SIGNING_REFUSED", "detail": "Private key does not match the pinned public key."}
    assert days["2026-11-26"] == {"status": "ADMITTED", "comparison": MARK}
    assert days["2026-11-28"] == {"status": "REFUSED", "code": "HEADING_MARK_DIFFERS"}
    assert days["2026-11-29"] == {"status": "REFUSED", "code": "FULL_TEXT_MISMATCH"}
    assert days["2026-12-01"] == {"status": "NOT_PUBLISHED_YET", "code": "OFFICIAL_UNAVAILABLE"}
    assert record["latest"] == "2026-11-27" and record["todayAvailable"] is False and record["signingKeySupplied"] is True
    for name, data in kept.items():
        assert next(archive.rglob(name)).read_bytes() == data, name + " unchanged"
    assert sorted(daily.records(archive)) == ["2026-11-20", "2026-11-26", "2026-11-27"]
    assert "SYNTHETIC" not in json.dumps(record) and "SYNTHETIC" not in (archive / daily.STATUS_FILE).read_text()
    assert not list(pathlib.Path(tempfile.gettempdir()).glob("glp-daily-key-*")), "the key file is removed"
    # the importer and the signer are never handed the key in their environment
    os.environ[daily.KEY_ENV] = "SYNTHETIC NOT A KEY"
    assert daily.KEY_ENV not in daily.child_env() and "PATH" in daily.child_env()
    del os.environ[daily.KEY_ENV]
    # no key: nothing is imported, and what is archived stays available
    calls.clear()
    again, added = daily.sign_new(archive, "/nonexistent-tools", None, days=7, now=NOW, importer=importer, signer=signer)
    assert calls == [] and added == [] and again["days"]["2026-11-28"] == {"status": "NO_SIGNING_KEY"} and again["days"]["2026-11-26"]["status"] == "ARCHIVED"
    # a sealed source that would overwrite a different archived source is refused, and nothing is replaced
    def clash(tools, stage, sealed, key_file): put(sealed, calls[-1], "b" * 64, body=b"different bytes")
    third, added = daily.sign_new(archive, "/nonexistent-tools", "SYNTHETIC NOT A KEY", days=7, now=NOW,
                                  importer=lambda tools, date, stage: calls.append(date) or (None if date == "2026-11-25" else "OFFICIAL_UNAVAILABLE"), signer=clash)
    assert third["days"]["2026-11-25"] == {"status": "REFUSED", "code": "SOURCE_FILE_CONFLICT"} and added == []
    assert (archive / "sources" / ("b" * 64 + ".json")).read_bytes() == kept["b" * 64 + ".json"]

    # ---- days the reviewed commit already publishes are taken in byte for byte, once, and never signed again
    published = pathlib.Path(scratch) / "published"; put(published, "2026-11-27", "b" * 64); put(published, "2026-11-19", "e" * 64)
    assert daily.seed(archive, published) == ["2026-11-19"] and daily.seed(archive, published) == []
    assert (archive / "events/2026-11-19.json").read_bytes() == (published / "events/2026-11-19.json").read_bytes()
    put(published, "2026-11-20", "a" * 64, body=b"a different record for an archived day")
    refuses(lambda: daily.seed(archive, published), "differs from the record the reviewed commit publishes")
    (archive / "events/2026-11-19.json").unlink(); (archive / "sources" / ("e" * 64 + ".json")).unlink()

    # ---- install into a lane: every archived day, and a conflicting lane copy stops the build
    lane = pathlib.Path(scratch) / "lane"; put(lane / "hukamnama", "2026-11-27", "b" * 64)
    assert daily.install(archive, lane) == ["2026-11-20", "2026-11-26", "2026-11-27"]
    assert sorted(daily.site_index(lane)) == ["2026-11-20", "2026-11-26", "2026-11-27"]
    (lane / "hukamnama/events/2026-11-20.json").write_bytes(envelope("2026-11-20", b"x", "a" * 64))
    refuses(lambda: daily.install(archive, lane), "differs from the archived record")

    # ---- continuity: a build that lacks or changes a reading the live preview serves is not deployed
    site = pathlib.Path(scratch) / "site"; daily.install(archive, site)
    live = daily.site_index(site)
    assert daily.continuity(site, live) == [] and daily.continuity(site, {}) == [] and daily.continuity(site, None) == []
    (site / "hukamnama/events/2026-11-26.json").unlink()
    assert daily.continuity(site, live) == ["2026-11-26"]
    daily.install(archive, site); assert daily.continuity(site, {**live, "2026-11-19": live["2026-11-20"]}) == ["2026-11-19"]

    # ---- a damaged archive is refused outright
    broken = pathlib.Path(scratch) / "broken"; put(broken, "2026-11-27", "b" * 64)
    (broken / "sources" / ("b" * 64 + ".json")).write_bytes(b"tampered")
    refuses(lambda: daily.records(broken), "missing or differs")
    (broken / "events/2026-11-27.json").write_bytes(envelope("2026-11-26", b"x", "b" * 64))
    refuses(lambda: daily.records(broken), "not a readable daily record")

    # ---- the archive branch: first commit, later commits, append-only, never forced
    def sh(*args, cwd): return subprocess.run(["git", "-C", str(cwd), *args], capture_output=True, text=True, check=True).stdout.strip()
    remote = pathlib.Path(scratch) / "remote.git"; subprocess.run(["git", "init", "--quiet", "--bare", str(remote)], check=True)
    work = pathlib.Path(scratch) / "work"; subprocess.run(["git", "init", "--quiet", str(work)], check=True)
    sh("remote", "add", "origin", str(remote), cwd=work)
    (work / "README").write_text("app"); sh("add", "-A", cwd=work)
    sh("-c", "user.name=t", "-c", "user.email=t@t", "commit", "--quiet", "-m", "app", cwd=work)
    real_root, daily.ROOT = daily.ROOT, work
    real_git = daily.git
    daily.git = lambda *args, cwd=None, check=True: real_git(*args, cwd=cwd or work, check=check)
    try:
        assert daily.remote_head("origin", "archive") is None
        first = pathlib.Path(scratch) / "first"
        assert daily.open_archive(first, "origin", "archive", writable=True) is None and list(first.iterdir()) == [first / ".git"]
        put(first, "2026-11-27", "b" * 64); (first / daily.STATUS_FILE).write_text("{}\n")
        head1 = daily.push_archive(first, "origin", "archive", None, "first")
        assert daily.remote_head("origin", "archive") == head1
        assert sorted(sh("ls-tree", "-r", "--name-only", "archive", cwd=remote).splitlines()) == ["events/2026-11-27.json", "sources/%s.json" % ("b" * 64), "status.json"], "the branch holds only the archive"
        second = pathlib.Path(scratch) / "second"
        assert daily.open_archive(second, "origin", "archive", writable=True) == head1
        put(second, "2026-11-28", "d" * 64); (second / daily.STATUS_FILE).write_text('{"today":"x"}\n')
        head2 = daily.push_archive(second, "origin", "archive", head1, "second")
        assert head2 != head1 and sh("rev-parse", "archive^", cwd=remote) == head1, "a new commit on top, not a rewrite"
        assert daily.push_archive(second, "origin", "archive", head2, "nothing new") == head2
        third = pathlib.Path(scratch) / "third"; daily.open_archive(third, "origin", "archive", writable=True)
        (third / "events/2026-11-27.json").write_bytes(envelope("2026-11-27", b"changed", "b" * 64))
        refuses(lambda: daily.push_archive(third, "origin", "archive", head2, "tamper"), "would be changed or removed")
        (third / "events/2026-11-27.json").unlink()
        refuses(lambda: daily.push_archive(third, "origin", "archive", head2, "delete"), "would be changed or removed")
        assert daily.remote_head("origin", "archive") == head2
        # the planner's fingerprint moves when a reading is added, not when only the status note changes
        real_plan_root, plan.ROOT = plan.ROOT, work
        try:
            sh("fetch", "--quiet", "origin", "archive", cwd=work)
            key2 = plan.archive_key(head2); assert key2 and key2 != plan.archive_key(head1)
            fourth = pathlib.Path(scratch) / "fourth"; daily.open_archive(fourth, "origin", "archive", writable=True)
            (fourth / daily.STATUS_FILE).write_text('{"today":"y"}\n')
            head3 = daily.push_archive(fourth, "origin", "archive", head2, "status only")
            assert head3 != head2 and plan.archive_key(head3) == key2
        finally:
            plan.ROOT = real_plan_root
    finally:
        daily.ROOT, daily.git = real_root, real_git

# ---- the clock: when is a try for today's reading due?
status = lambda day, at="2026-11-30T23:00:00Z": {"today": "2026-12-01", "attemptedAtUtc": at, "days": {"2026-12-01": day}}
assert daily.due(None, NOW)[0] and daily.due({"today": "2026-11-30"}, NOW)[0]
assert not daily.due(status({"status": "ADMITTED"}), NOW)[0] and not daily.due(status({"status": "ARCHIVED"}), NOW)[0]
assert daily.due(status({"status": "NOT_PUBLISHED_YET", "code": "OFFICIAL_UNAVAILABLE"}), NOW)[0]
assert not daily.due(status({"status": "REFUSED", "code": "FULL_TEXT_MISMATCH"}), NOW)[0]
assert daily.due(status({"status": "REFUSED", "code": "FULL_TEXT_MISMATCH"}, "2026-11-30T17:00:00Z"), NOW)[0]
assert not daily.due(status({"status": "NO_SIGNING_KEY"}), NOW)[0]

# ---- what gets built after signing
lanes = [{"alias": "g", "daily": True, "deploy": True, "stale": False, "archiveKey": "k1"},
         {"alias": "m", "daily": True, "deploy": True, "stale": True, "archiveKey": "k1"},
         {"alias": "x", "daily": False, "deploy": True, "stale": False, "archiveKey": None},
         {"alias": "u", "daily": True, "deploy": False, "stale": False, "archiveKey": "k1"}]
assert [lane["alias"] for lane in plan.select(lanes, "k1")] == ["m"], "nothing added: only what was already due"
chosen = plan.select(lanes, "k2")
assert [lane["alias"] for lane in chosen] == ["g", "m"] and all(lane["archiveKey"] == "k2" for lane in chosen), "a new reading rebuilds every delivered daily lane"
print("daily archive: all checks passed")

# ---- YouTube key: one slot, every seal that names the bundle is renewed, refusals leave the site untouched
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
