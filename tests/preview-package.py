#!/usr/bin/env python3
"""Package an isolated local fixture; never publish or modify real runtime files."""
import base64
import hashlib
import importlib.util
import json
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile
import unittest

sys.dont_write_bytecode = True
REPO = Path(__file__).resolve().parents[1]


def load(name, filename):
    spec = importlib.util.spec_from_file_location(name, filename)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


package = load("preview_package_test", REPO / "tools/package-device-preview.py")
appearance = load("preview_appearance_test", REPO / "tools/preview/appearance_overlay.py")


def sha(data):
    return hashlib.sha256(data).hexdigest()


class PreviewPackage(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.temporary = tempfile.TemporaryDirectory(prefix="glp-preview-package-test-")
        cls.addClassCleanup(cls.temporary.cleanup)
        cls.root = Path(cls.temporary.name).resolve()
        cls.source = cls.root / "source"
        cls.source.mkdir()
        names = subprocess.check_output(["git", "-C", str(REPO), "ls-files", "-z"]).decode().split("\0")
        cls.runtime = sorted(name for name in names if name and package.included(name))
        for name in cls.runtime:
            target = cls.source / name
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(REPO / name, target)
        (cls.source / "tools").mkdir()
        shutil.copyfile(REPO / "tools/package-device-preview.py", cls.source / "tools/package-device-preview.py")
        for filename in ("psychology-inventory.mjs", "mind-integration-inventory.mjs", "mind-course-inventory.mjs", "mind-science-inventory.mjs",
                         "mind-ideas-inventory.mjs", "learning-modules.mjs", "learning-modules.json"):
            shutil.copyfile(REPO / "tools" / filename, cls.source / "tools" / filename)
        shutil.copytree(REPO / "tools/preview", cls.source / "tools/preview",
                        ignore=shutil.ignore_patterns("__pycache__", "*.pyc"))
        subprocess.run(["git", "init", "--quiet", str(cls.source)], check=True)
        cls.git("add", "--all")
        cls.git("-c", "user.name=Preview fixture", "-c", "user.email=preview-fixture@example.invalid",
                "-c", "commit.gpgsign=false", "commit", "--quiet", "-m", "Isolated preview fixture")
        cls.output = cls.root / "baseline"
        result = cls.run_package(cls.output)
        if result.returncode:
            raise AssertionError("Local fixture packaging failed:\n" + result.stderr)
        cls.receipt = json.loads((cls.output / "qa-verification.json").read_text())
        cls.build = json.loads((cls.output / "qa-build.json").read_text())

    @classmethod
    def git(cls, *args):
        return subprocess.run(["git", "-C", str(cls.source), *args], check=True,
                              stdout=subprocess.PIPE, stderr=subprocess.PIPE)

    @classmethod
    def command(cls, output):
        return [sys.executable, "-B", str(cls.source / "tools/package-device-preview.py"),
                "--source", str(cls.source), "--output", str(output),
                "--guide", str(cls.source / "tools/preview/guide.template")]

    @classmethod
    def run_package(cls, output):
        return subprocess.run(cls.command(output) + ["--local-preview", "--allow-uncommitted"],
                              capture_output=True, text=True)

    def test_generated_receipt_and_exact_nonhtml_changes_describe_actual_bytes(self):
        receipt, build = self.receipt, self.build
        actual = {p.relative_to(self.output).as_posix(): sha(p.read_bytes())
                  for p in self.output.rglob("*") if p.is_file() and p.name != "qa-verification.json"}
        self.assertEqual(receipt["publishedFilesSha256"], actual)
        self.assertTrue(receipt["localPreviewOnly"])
        self.assertIsNone(receipt["sourceCommit"])
        self.assertEqual(build["sourceState"], "PROVISIONAL_WORKING_TREE_SNAPSHOT")
        self.assertEqual(receipt["physicalDeviceTesting"], "NOT_PERFORMED")
        self.assertEqual(receipt["staticPageAppearanceScriptHashAllowances"], sorted(package.CSP_APPEARANCE_ONLY_PAGES))
        self.assertEqual(receipt["courseAppearanceScriptHashAllowances"], sorted(appearance.COURSE_PAGES))
        self.assertEqual(receipt["scienceAppearanceScriptHashAllowances"], sorted(appearance.SCIENCE_PAGES))
        self.assertFalse(build["youtubeProviderKeyConfigured"])
        originals = receipt["sourceRuntimeFilesSha256"]
        self.assertEqual(set(originals), set(self.runtime))
        for name in self.runtime:
            original = (self.source / name).read_bytes()
            self.assertEqual(sha(original), originals[name], name)
            if not name.endswith(".html") and name not in {"manifest.webmanifest", "sw.js"}:
                self.assertEqual((self.output / name).read_bytes(),
                                 appearance.apply_theme_overlay(name, original), name)
        changes = receipt["presentationTransformations"]
        self.assertEqual({entry["path"] for entry in changes}, set(appearance.TRANSFORMED_FILES))
        for entry in changes:
            name = entry["path"]
            original = self.source / ("tools/preview/home.js" if name == "qa-home.js" else name)
            self.assertEqual(entry["sourceSha256"], sha(original.read_bytes()))
            self.assertEqual(entry["previewSha256"], sha((self.output / name).read_bytes()))

    def test_latest_links_describe_the_verified_staged_date_and_keep_today_separate(self):
        verified = json.loads(subprocess.check_output([
            "node", str(self.source / "tools/preview/latest-hukamnama.mjs"),
            "--source", str(self.output)], text=True))
        self.assertEqual(self.receipt["latestVerifiedHukamnama"], verified)
        self.assertEqual(self.build["dailyAvailableDates"], verified["dates"])
        self.assertEqual(self.build["latestVerifiedHukamnama"], verified["latest"])
        self.assertIsNotNone(verified["latest"], "The committed fixture has a verified dated record.")
        for entrance in ("start.html", "welcome.html", "preview.html"):
            text = (self.output / entrance).read_text()
            self.assertIn('class="hukam-card" href="hukamnama/index.html?date=' + verified["latest"] + '"', text)
            self.assertIn(verified["displayLabel"], text)
            self.assertIn('href="hukamnama/index.html">Check today in Amritsar</a>', text)
        daily = (self.output / "hukamnama/index.html").read_text()
        self.assertIn('href="index.html?date=' + verified["latest"] + '">Read ' + verified["displayLabel"], daily)
        self.assertIn("Today’s availability is checked separately.", daily)
        self.assertEqual((self.output / "hukamnama/reader.bundle.mjs").read_bytes(),
                         (self.source / "hukamnama/reader.bundle.mjs").read_bytes())

    def test_cache_and_script_pins_cover_final_staged_bytes(self):
        sw = (self.output / "sw.js").read_text()
        original = (self.source / "sw.js").read_text()
        normalize = lambda text: package.EXPECTED_RE.sub("EXPECTED", package.VERSION_RE.sub("VERSION", text))
        self.assertEqual(normalize(sw), normalize(original))
        expected = json.loads(package.EXPECTED_RE.search(sw)[1])
        self.assertEqual(len(expected), self.receipt["cacheAssetCount"])
        # 1,005 earlier offline assets and 830 earlier pages, plus what
        # tools/learning-modules.json registers (read through its JS registry).
        learning = json.loads(subprocess.check_output(["node", "--input-type=module", "-e",
            "import {LEARNING_PAGES,LEARNING_OFFLINE_ADDITIONS,LEARNING_MODULES} from './tools/learning-modules.mjs';"
            "console.log(JSON.stringify({pages:LEARNING_PAGES.length,offline:LEARNING_OFFLINE_ADDITIONS.length,modules:LEARNING_MODULES.length}))"],
            cwd=self.source, text=True))
        self.assertEqual(self.receipt["cacheAssetCount"], 1005 + learning["offline"])
        self.assertEqual(self.receipt["validation"]["htmlPages"], 830 + learning["pages"])
        build = self.build
        self.assertEqual((build["mindLearningModules"], build["mindLearningHtmlPages"], build["mindLearningContentReview"]),
                         (learning["modules"], learning["pages"], "AI_ASSISTED_DRAFT_INDEPENDENT_REVIEW_PENDING"))
        for name, digest in expected.items():
            relative = name.removeprefix("./")
            target = self.output / (relative + "index.html" if name.endswith("/") else relative)
            self.assertEqual(sha(target.read_bytes()), digest, name)
            self.assertFalse(re.match(r"\./(?:private-library/|collections/source-data/|hukamnama/(?:events|sources)/)", name))
        self.assertTrue({"./qa-appearance.js", "./qa-appearance.css", "./start.html"}.issubset(expected))
        self.assertEqual(package.validate_html(self.output), self.receipt["validation"])
        for page in self.output.rglob("*.html"):
            parser = package.References()
            parser.feed(page.read_text())
            for script in parser.scripts:
                target = package.local_target(self.output, page.relative_to(self.output).as_posix(), script["src"])
                if target is None:
                    continue
                for pin in script["integrity"].split():
                    algorithm, digest = pin.split("-", 1)
                    self.assertEqual(base64.b64encode(hashlib.new(algorithm, target.read_bytes()).digest()).decode(), digest)
        original_manifest = json.loads((self.source / "manifest.webmanifest").read_text())
        manifest = json.loads((self.output / "manifest.webmanifest").read_text())
        for key in original_manifest.keys() - {"name", "short_name"}:
            self.assertEqual(manifest[key], original_manifest[key], key)

    def test_untracked_valid_date_cannot_be_advertised_without_being_packaged(self):
        # Keep an authentic signed record on disk but remove it from this throwaway
        # index. A source-directory scan formerly selected it even though the
        # tracked-file package omitted it, leaving a dated CTA that could not load.
        date = self.build["latestVerifiedHukamnama"]
        relative = "hukamnama/events/" + date + ".json"
        original = (self.source / relative).read_bytes()
        output = self.root / "untracked-date"
        try:
            self.git("rm", "--cached", "--", relative)
            result = self.run_package(output)
            if result.returncode == 0:
                build = json.loads((output / "qa-build.json").read_text())
                self.assertNotIn(date, build["dailyAvailableDates"])
                self.assertNotEqual(date, build["latestVerifiedHukamnama"])
                for available in build["dailyAvailableDates"]:
                    self.assertTrue((output / "hukamnama/events" / (available + ".json")).is_file())
            else:
                self.assertTrue(output.is_dir())
                self.assertEqual(list(output.iterdir()), [], "Refused packaging must leave no partial published tree.")
            self.assertEqual((self.source / relative).read_bytes(), original)
        finally:
            self.git("add", "--", relative)

    def test_local_replacement_requires_an_unedited_generated_receipt(self):
        target = self.root / "guard-check"
        target.mkdir()
        package.guard_output(target, False, True)
        note = target / "saved.txt"
        note.write_text("preserve this")
        with self.assertRaises(RuntimeError):
            package.guard_output(target, False, True)
        with self.assertRaises((RuntimeError, FileNotFoundError)):
            package.guard_output(target, True, True)
        self.assertEqual(note.read_text(), "preserve this")
        receipt = {"packageMarker": package.PACKAGE_MARKER, "localPreviewOnly": True,
                   "publishedFilesSha256": package.file_map(target)}
        (target / "qa-verification.json").write_text(json.dumps(receipt))
        package.guard_output(target, True, True)
        note.write_text("new user edits")
        with self.assertRaisesRegex(RuntimeError, "edited after packaging"):
            package.guard_output(target, True, True)
        self.assertEqual(note.read_text(), "new user edits")
        (target / ".git").mkdir()
        with self.assertRaisesRegex(RuntimeError, "Git checkout"):
            package.guard_output(target, True, True)

    def test_unsafe_output_locations_and_provisional_publication_fail_before_writes(self):
        for target in (self.source, self.source / "nested-preview", self.root):
            result = self.run_package(target)
            self.assertNotEqual(result.returncode, 0)
            self.assertIn("Output must be separate from source", result.stderr)
        self.assertFalse((self.source / "nested-preview").exists())
        publish = self.root / "must-not-clone"
        result = subprocess.run(self.command(publish) + ["--allow-uncommitted"], capture_output=True, text=True)
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("Uncommitted snapshots are for local preview only", result.stderr)
        self.assertFalse(publish.exists())


class RestrictedLearningOverlay(unittest.TestCase):
    def test_exact_policy_required_before_appearance_script_is_added(self):
        original = (REPO / "psychology/courses/aa-core-step-04.html").read_text()
        meta = re.search(r'<meta\b[^>]*http-equiv=["\']Content-Security-Policy["\'][^>]*>', original, re.I)
        self.assertIsNotNone(meta)
        digest = "sha384-7+rYoF3k3vFlb/xxW6IpBETlXsBeKvliO36uIA4nFQe2GP/IPAFSTS/8jNjTmt1k"
        for relative in ("psychology/courses/aa-core-step-04.html", "psychology/learn/bkx-defenses-function.html"):
            with self.subTest(relative=relative, case="exact original policy"):
                result = package.overlay_html(original, relative, appearance, {"latest": None}, digest)
                self.assertEqual(result.count('src="../../qa-appearance.js"'), 1)
                self.assertIn("script-src '" + digest + "'", result)
                self.assertNotIn("unsafe-inline", result)
            bad = {
                "missing policy": original.replace(meta[0], "", 1),
                "duplicated policy": original.replace(meta[0], meta[0] + meta[0], 1),
                "unreviewed executable policy": original.replace("script-src 'none'", "script-src 'unsafe-inline'", 1),
            }
            for label, text in bad.items():
                with self.subTest(relative=relative, case=label):
                    with self.assertRaisesRegex(RuntimeError, "Restricted page"):
                        package.overlay_html(text, relative, appearance, {"latest": None}, digest)


if __name__ == "__main__":
    unittest.main(verbosity=2)
