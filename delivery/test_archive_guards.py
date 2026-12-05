"""Regression checks for delivery boundaries, using local HTTP, git and synthetic signatures.

No real credentials, external network, publishing or changes to the application checkout.
Set GLP_DELIVERY_TEST_SOURCE to another delivery/ directory to test these cases against a parent revision.
"""
import base64
from contextlib import ExitStack, redirect_stdout
import hashlib
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import io
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
from threading import Thread
import unittest
from unittest.mock import patch

SOURCE = Path(os.environ.get("GLP_DELIVERY_TEST_SOURCE", Path(__file__).resolve().parent)).resolve()
sys.path.insert(0, str(SOURCE))
import build
import daily
import plan


def command(*args, cwd=None):
    return subprocess.run(args, cwd=cwd, check=True, capture_output=True, text=True).stdout.strip()


class DeliveryFixture(unittest.TestCase):
    def setUp(self):
        self.stack = ExitStack()
        self.addCleanup(self.stack.close)
        self.root = Path(self.stack.enter_context(tempfile.TemporaryDirectory(prefix="glp-archive-test-")))
        self.work = self.root / "app"
        self.remote = self.root / "remote.git"
        self.archive = self.root / "archive"
        self.tooling = self.root / "delivery"
        self.work.mkdir()
        self.tooling.mkdir()
        command("git", "init", "--quiet", "--bare", str(self.remote))
        command("git", "init", "--quiet", "-b", "main", str(self.work))
        self.git("config", "user.name", "Delivery regression")
        self.git("config", "user.email", "delivery-test@example.invalid")
        self.git("remote", "add", "origin", str(self.remote))
        (self.work / "hukamnama").mkdir()
        self.key = self.root / "synthetic-key.pem"
        command("node", "-e", r"""
const fs = require('node:fs');
const {generateKeyPairSync} = require('node:crypto');
const {privateKey, publicKey} = generateKeyPairSync('ec', {namedCurve: 'prime256v1'});
fs.writeFileSync(process.argv[1], privateKey.export({type:'pkcs8',format:'pem'}), {mode:0o600});
fs.writeFileSync(process.argv[2], 'export const KEY_ID = "synthetic-test";\nexport const PUBLICATION_KEY = ' +
  JSON.stringify(publicKey.export({format:'jwk'})) + ';\n');
""", str(self.key), str(self.work / "hukamnama/publication-key.mjs"))
        (self.work / "index.html").write_text("<!doctype html><title>Synthetic delivery fixture</title>\n")
        (self.work / "tools/preview").mkdir(parents=True)
        (self.work / "tools/preview/guide.template").write_text("fixture\n")
        self.packager = self.work / "tools/package-device-preview.py"
        self.packager.write_text("""import json, pathlib, shutil, sys
args = sys.argv[1:]
source = pathlib.Path(args[args.index('--source') + 1])
out = pathlib.Path(args[args.index('--output') + 1])
out.mkdir(parents=True, exist_ok=True)
shutil.copyfile(source / 'index.html', out / 'index.html')
shutil.copytree(source / 'hukamnama', out / 'hukamnama', dirs_exist_ok=True)
print(json.dumps({'packagedFiles': len(list(out.rglob('*')))}))
""")
        self.app_head = self.commit(self.work, "synthetic application and public verification key")
        self.git("push", "--quiet", "origin", "main")
        self.config = {"daily": {"archiveBranch": "archive", "toolsCommit": self.app_head, "days": 7},
                       "limits": {"maxFiles": 20000, "maxFileBytes": 26214400},
                       "lanes": [{"alias": "test", "worker": "test", "title": "Test", "daily": True,
                                  "ref": "main", "smoke": {"entry": "index.html", "offline": ["index.html"]}}]}
        (self.tooling / "lanes.json").write_text(json.dumps(self.config))
        shutil.copyfile(SOURCE / "verify_daily.mjs", self.tooling / "verify_daily.mjs")
        real_daily_git = daily.git
        self.stack.enter_context(patch.object(daily, "git", side_effect=lambda *args, cwd=None, check=True:
                                             real_daily_git(*args, cwd=cwd or self.work, check=check)))
        for module in (daily, plan, build):
            self.stack.enter_context(patch.object(module, "ROOT", self.work))
            self.stack.enter_context(patch.object(module, "HERE", self.tooling))
        self.stack.enter_context(patch.dict(os.environ, {"GLP_WORKERS_SUBDOMAIN": "synthetic-test"}))
        self.git("worktree", "add", "--quiet", "--orphan", "-b", "archive", str(self.archive))
        self.put_day("2026-11-27")
        self.head = self.commit_archive("one archived day")

    def git(self, *args, cwd=None):
        return command("git", "-C", str(cwd or self.work), *args)

    def commit(self, folder, message):
        self.git("add", "--all", cwd=folder)
        self.git("commit", "--quiet", "-m", message, cwd=folder)
        return self.git("rev-parse", "HEAD", cwd=folder)

    def commit_archive(self, message):
        head = self.commit(self.archive, message)
        self.git("push", "--quiet", "origin", "HEAD:refs/heads/archive", cwd=self.archive)
        return head

    def put_day(self, date):
        (self.archive / "events").mkdir(exist_ok=True)
        (self.archive / "sources").mkdir(exist_ok=True)
        source = json.dumps({"syntheticSource": date}).encode()
        digest = hashlib.sha256(source).hexdigest()
        (self.archive / "sources" / (digest + ".json")).write_bytes(source)
        payload = json.dumps({"schema": "glp.hukamnama.event.v1", "date": date,
                              "source": {"path": "./sources/" + digest + ".json", "sha256": digest}}).encode()
        payload_file = self.root / "payload.json"
        payload_file.write_bytes(payload)
        command("node", "-e", r"""
const fs = require('node:fs'); const {sign} = require('node:crypto');
const payload = fs.readFileSync(process.argv[2]);
const signature = sign('sha256', payload, {key:fs.readFileSync(process.argv[1]),dsaEncoding:'ieee-p1363'});
fs.writeFileSync(process.argv[3], JSON.stringify({schema:'glp.hukamnama.envelope.v1',keyId:'synthetic-test',
  payload:payload.toString('base64'),signature:signature.toString('base64')}));
""", str(self.key), str(payload_file), str(self.archive / "events" / (date + ".json")))

    def planned(self, receipt=None):
        output = io.StringIO()
        with patch.object(sys, "argv", ["plan.py", "--event", "schedule"]), \
                patch.object(plan, "live_receipt", return_value=receipt or {}), redirect_stdout(output):
            self.assertIn(plan.main(), (None, 0))
        return json.loads(output.getvalue())

    def built(self, entry=None, archive=None):
        entry = entry or self.planned()["candidates"][0]
        out = self.root / ("site-" + str(len(list(self.root.glob("site-*")))))
        argv = ["build.py", "--plan-entry", json.dumps(entry), "--out", str(out),
                "--archive", str(archive or self.archive)]
        with patch.object(sys, "argv", argv), redirect_stdout(io.StringIO()):
            build.main()
        return out, json.loads((out / "delivery-receipt.json").read_text())

    def continuity_cli(self, status, document, first=False, site=None, raw_body=None):
        body = json.dumps(document).encode() if raw_body is None else raw_body
        class Handler(BaseHTTPRequestHandler):
            def do_GET(self):
                self.send_response(status)
                self.send_header("Content-Type", "application/json")
                self.end_headers()
                self.wfile.write(body)
            def log_message(self, *args):
                pass
        server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
        thread = Thread(target=lambda: server.serve_forever(poll_interval=.01), daemon=True)
        thread.start()
        try:
            argv = ["daily.py", "continuity", "--site", str(site or self.root / "empty-site"),
                    "--live", "http://127.0.0.1:%d/" % server.server_port]
            if first:
                argv.append("--first-delivery")
            output = io.StringIO()
            with patch.object(sys, "argv", argv), redirect_stdout(output):
                code = daily.main()
            return code, json.loads(output.getvalue())
        finally:
            server.shutdown()
            server.server_close()
            thread.join()

    def test_404_requires_explicit_first_delivery(self):
        code, result = self.continuity_cli(404, {"message": "missing"})
        self.assertEqual(code, 1, result)
        self.assertEqual(result["status"], "STOPPED")
        code, result = self.continuity_cli(404, {"message": "missing"}, first=True)
        self.assertEqual((code, result["status"]), (0, "PASS"))

    def test_unreadable_response_requires_explicit_first_delivery(self):
        code, result = self.continuity_cli(503, {"message": "unavailable"})
        self.assertEqual(code, 1, result)
        code, result = self.continuity_cli(503, {"message": "unavailable"}, first=True)
        self.assertEqual((code, result["status"]), (0, "PASS"))

    def test_malformed_available_index_is_not_an_empty_archive(self):
        for document in (None, [], "", 0, False, {"2026-11-27": {}}):
            for first in (False, True):
                with self.subTest(document=document, first=first):
                    code, result = self.continuity_cli(200, document, first=first)
                    self.assertEqual(code, 1, result)
                    self.assertEqual(result["status"], "STOPPED")

    def test_invalid_json_response_is_refused_even_on_first_delivery(self):
        for first in (False, True):
            with self.subTest(first=first):
                code, result = self.continuity_cli(200, None, first=first, raw_body=b"{")
                self.assertEqual(code, 1, result)
                self.assertEqual(result["status"], "STOPPED")

    def test_first_delivery_does_not_bypass_existing_history(self):
        out, _ = self.built()
        live = daily.site_index(out)
        code, result = self.continuity_cli(200, live, first=True, site=out)
        self.assertEqual(code, 0, result)
        (out / "hukamnama/events/2026-11-27.json").unlink()
        code, result = self.continuity_cli(200, live, first=True, site=out)
        self.assertEqual(code, 1, result)

    def test_receipt_round_trip_skips_unchanged_and_status_only_archive(self):
        _, receipt = self.built()
        self.assertEqual(receipt.get("archiveHead"), self.head)
        self.assertEqual(receipt.get("archiveKey"), plan.archive_key(self.head))
        self.assertEqual(self.planned(receipt)["lanes"], [])
        (self.archive / "status.json").write_text('{"today":"2026-11-28"}\n')
        status_head = self.commit_archive("status only")
        self.assertNotEqual(status_head, self.head)
        self.assertEqual(self.planned(receipt)["lanes"], [])
        self.put_day("2026-11-28")
        self.commit_archive("one new reading")
        self.assertEqual(len(self.planned(receipt)["lanes"]), 1)

    def test_receipt_uses_fetched_archive_when_it_advances_after_planning(self):
        entry = self.planned()["candidates"][0]
        earlier_key = entry["archiveKey"]
        self.put_day("2026-11-28")
        newer_head = self.commit_archive("archive advanced after planning")
        out, receipt = self.built(entry)
        self.assertNotEqual(plan.archive_key(newer_head), earlier_key)
        self.assertEqual(receipt.get("archiveHead"), newer_head)
        self.assertEqual(receipt.get("archiveKey"), plan.archive_key(newer_head))
        self.assertEqual(sorted(daily.site_index(out)), ["2026-11-27", "2026-11-28"])
        self.assertEqual(self.planned(receipt)["lanes"], [])

    def test_build_refuses_uncommitted_archive_records(self):
        self.put_day("2026-11-28")
        with self.assertRaises((daily.ArchiveProblem, SystemExit)):
            self.built()
        self.assertFalse(list(self.root.glob("site-*/delivery-receipt.json")))

    def test_empty_pre_archive_folder_does_not_claim_planned_identity(self):
        empty = self.root / "no-archive-yet"
        empty.mkdir()
        entry = self.planned()["candidates"][0]
        self.assertTrue(entry["archiveKey"])
        _, receipt = self.built(entry, archive=empty)
        self.assertIsNone(receipt["archiveHead"])
        self.assertIn("archiveKey", receipt)
        self.assertIsNone(receipt["archiveKey"])
        self.assertEqual(receipt["dailyHukamnama"]["readings"], 0)

    def test_build_rechecks_pinned_signatures(self):
        event = self.archive / "events/2026-11-27.json"
        envelope = json.loads(event.read_text())
        envelope["signature"] = base64.b64encode(bytes(64)).decode()
        event.write_text(json.dumps(envelope))
        self.commit_archive("deliberately invalid synthetic signature")
        with self.assertRaises((daily.ArchiveProblem, SystemExit)):
            self.built()
        self.assertFalse(list(self.root.glob("site-*/delivery-receipt.json")))

    def test_packager_cannot_claim_an_archive_it_did_not_preserve(self):
        with self.packager.open("a") as handle:
            handle.write("(out / 'hukamnama/events/2026-11-27.json').unlink()\n")
        self.commit(self.work, "deliberately incomplete fixture packager")
        self.git("push", "--quiet", "origin", "main")
        with self.assertRaises((daily.ArchiveProblem, SystemExit)):
            self.built()
        self.assertFalse(list(self.root.glob("site-*/delivery-receipt.json")))


if __name__ == "__main__":
    unittest.main(verbosity=2)
