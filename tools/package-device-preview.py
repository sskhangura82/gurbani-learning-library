#!/usr/bin/env python3
"""Prepare the isolated QA7 public tree. Never push or change the source checkout.

Examples:
  python tools/package-device-preview.py --source /path/to/integration --output /path/to/qa \
    --guide tools/preview/guide.template --allow-uncommitted
  python tools/package-device-preview.py --source /path/to/integration --output /path/to/qa \
    --guide tools/preview/guide.template --replace-generated

The first command permits a clearly labelled provisional runtime snapshot for
local visual checks. The second requires committed runtime files, proves that
the existing output is an unchanged product of this packager, and refreshes it.
"""
from __future__ import annotations

import argparse
import base64
from datetime import datetime, timezone
import hashlib
from html import escape
from html.parser import HTMLParser
import json
import os
from pathlib import Path, PurePosixPath
import re
import shutil
import subprocess
import tempfile
from urllib.parse import unquote, urljoin, urlparse


QA_REPOSITORY = "glp001-iphone-qa/glp001-iphone-test"
QA_URL = "https://glp001-iphone-qa.github.io/glp001-iphone-test/"
PREDECESSOR = "511ef920cc8a31ab5c28baf171431dc11739bbb7"
BRANCH = "preview/qa7-psychology-room-20261128"
PACKAGE_MARKER = "glp001-qa7-static-runtime-v1"
COMPONENT_HEADS = {
    "PR85_quiet_preview_home": "086c3177d0a448fdb33adab615cfd94f6ff36f57",
    "PR75_collections_PIN_and_integrated_library": "68f47ffba4782271651716c71a97bc1825f96f48",
    "PR76_source_learning_and_psychology": "cfded3e2186c1f6e325d135f1fa62da1f03d34bb",
    "PR78_listen_along_B1_L6_repairs": "dee066bf1e89bc3f0e0f88a52ceaae3c11b5dcfb",
    "PR82_meditation_Gurmat_and_paced_sigh": "f3193ec498e7f89abff28e95aaf206c77832b71e",
    "PR83_Farid_1_to_64_reader": "27ac7565f8308d1f34d866bbc86c141b08eceee5",
}
ROOT_FILES = {
    ".nojekyll", "index.html", "full-japji.html", "sukhmani.html",
    "gurdwara.html", "gurdwaras.html", "simran.html", "breathing.html",
    "pauri-2-lesson.html", "meditation.html", "gurmat-breath.html",
    "practice-sources.html", "manifest.webmanifest", "sw.js",
}
RUNTIME_DIRS = {
    "articles", "collections", "css", "hukamnama", "icons", "js",
    "knowledge", "library", "listen", "nitnem", "private-library",
    "psychology", "salok-farid", "salok-kabir", "salok-mahalla9",
    "practice-data",
}
PUBLIC_NOTICES = {
    "vendor/opengranth/LICENSE", "vendor/opengranth/NOTICE",
    "docs/SHABADOS_ORIGINAL_SOURCE_NOTICE_20261127.md",
}
EXCLUDED_RUNTIME_FILES = {
    "hukamnama/fixture.json", "knowledge/INTEGRATION_REVIEW_HANDOFF.md",
}
PRIVATE_RUNTIME_FILES = {
    "private-library/index.html", "private-library/private-library.css",
    "private-library/app.mjs", "private-library/collection.enc.json",
}
QA_ASSETS = {"./preview.html", "./welcome.html", "./qa-banner.css", "./qa-build.json",
             "./qa-home.css", "./qa-home.js"}
EXPECTED_RE = re.compile(r"const EXPECTED=(\{[^\n]+\});")
VERSION_RE = re.compile(r'const VERSION="[^"]+";')


def require(condition: bool, message: str) -> None:
    if not condition:
        raise RuntimeError(message)


def git(root: Path, *args: str, check: bool = True) -> subprocess.CompletedProcess:
    return subprocess.run(["git", "-C", str(root), *args], check=check,
                          stdout=subprocess.PIPE, stderr=subprocess.PIPE)


def git_text(root: Path, *args: str) -> str:
    return git(root, *args).stdout.decode().strip()


def sha(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def write_json(path: Path, value: object) -> None:
    path.write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n")


def included(name: str) -> bool:
    if name in EXCLUDED_RUNTIME_FILES:
        return False
    if name.startswith("private-library/"):
        return name in PRIVATE_RUNTIME_FILES
    return (name in ROOT_FILES or name in PUBLIC_NOTICES or
            PurePosixPath(name).parts[0] in RUNTIME_DIRS)


def file_map(root: Path) -> dict[str, str]:
    return {p.relative_to(root).as_posix(): sha(p.read_bytes())
            for p in sorted(root.rglob("*"))
            if p.is_file() and ".git" not in p.relative_to(root).parts
            and p.name != "qa-verification.json"}


def guard_output(output: Path, replace_generated: bool) -> None:
    require((output / ".git").exists(), "Output must be an isolated QA Git clone.")
    remote = git_text(output, "remote", "get-url", "origin").removesuffix(".git")
    require(remote in {"https://github.com/" + QA_REPOSITORY,
                       "git@github.com:" + QA_REPOSITORY},
            "Output remote is not the fixed QA repository.")
    require(git_text(output, "rev-parse", "HEAD") == PREDECESSOR,
            "QA checkout moved from the recorded predecessor; inspect before replacing.")
    dirty = git_text(output, "status", "--porcelain=v1", "--untracked-files=all")
    if not dirty:
        return
    require(replace_generated, "Output is not clean; --replace-generated is required.")
    receipt = json.loads((output / "qa-verification.json").read_text())
    require(receipt.get("packageMarker") == PACKAGE_MARKER,
            "Refusing to replace files not created by this QA7 packager.")
    require(receipt["publishedFilesSha256"] == file_map(output),
            "Output was edited after packaging; preserve and inspect those edits first.")


class References(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.references: list[tuple[str, str]] = []
        self.scripts: list[dict[str, str]] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        item = {k: v or "" for k, v in attrs}
        if tag in {"a", "link"} and item.get("href"):
            self.references.append((tag, item["href"]))
        if tag in {"script", "img", "source", "iframe"} and item.get("src"):
            self.references.append((tag, item["src"]))
        if tag == "script" and item.get("src"):
            self.scripts.append(item)


def local_target(root: Path, current: str, value: str) -> Path | None:
    address = urlparse(urljoin("https://qa.invalid/glp001-iphone-test/" + current, value))
    if address.scheme not in {"http", "https"} or address.hostname != "qa.invalid":
        return None
    require(address.path.startswith("/glp001-iphone-test/"),
            f"Project-subpath escape in {current}: {value}")
    relative = unquote(address.path[len("/glp001-iphone-test/"):])
    target = root / relative
    if address.path.endswith("/"):
        target /= "index.html"
    require(target.resolve().is_relative_to(root.resolve()), "Local URL escaped the package.")
    return target


def validate_html(root: Path) -> dict[str, int]:
    references, pins, pages = 0, 0, 0
    for page in sorted(root.rglob("*.html")):
        name = page.relative_to(root).as_posix()
        text = page.read_text()
        parser = References()
        parser.feed(text)
        pages += 1
        require(text.count('class="glp-qa-banner"') == 1,
                f"Expected exactly one QA banner: {name}")
        for _, value in parser.references:
            target = local_target(root, name, value)
            if target is not None:
                require(target.is_file(), f"Missing linked runtime file from {name}: {value}")
                references += 1
        for script in parser.scripts:
            target = local_target(root, name, script["src"])
            if target is None:
                continue
            require(script.get("integrity"), f"Unpinned local script: {name}: {script['src']}")
            for pin in script["integrity"].split():
                algorithm, expected = pin.split("-", 1)
                require(algorithm in {"sha256", "sha384", "sha512"}, "Unknown script digest.")
                actual = base64.b64encode(hashlib.new(algorithm, target.read_bytes()).digest()).decode()
                require(actual == expected, f"Stale script pin: {name}: {script['src']}")
            pins += 1
    return {"htmlPages": pages, "localReferencesVerified": references, "scriptPinsVerified": pins}


def overlay_html(text: str, relative: str, date_label: str) -> str:
    up = "../" * (len(PurePosixPath(relative).parts) - 1)
    head = re.search(r"</head\s*>", text, re.I)
    require(head is not None, f"Missing HTML head: {relative}")
    additions = '<link rel="stylesheet" href="' + up + 'qa-banner.css">\n'
    if not re.search(r'<meta\b[^>]*\bname=["\']robots["\']', text, re.I):
        additions += '<meta name="robots" content="noindex,nofollow">\n'
    text = text[:head.start()] + additions + text[head.start():]
    text, count = re.subn(r"(<title\b[^>]*>)(.*?)(</title>)",
                         lambda m: m[1] + ("" if "Preview 7" in m[2] else "Preview 7 · ") + m[2] + m[3],
                         text, count=1, flags=re.I | re.S)
    require(count == 1, f"Missing HTML title: {relative}")
    body = re.search(r"<body\b[^>]*>", text, re.I)
    require(body is not None, f"Missing HTML body: {relative}")
    banner = ('\n<aside class="glp-qa-banner" role="note" aria-label="Isolated development preview">'
              '<a href="' + up + 'welcome.html#preview-details">Test preview · Details &amp; updates</a>'
              '</aside>\n')
    return text[:body.end()] + banner + text[body.end():]


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--guide", type=Path, required=True)
    parser.add_argument("--allow-uncommitted", action="store_true")
    parser.add_argument("--replace-generated", action="store_true")
    args = parser.parse_args()
    source, output, guide = args.source.resolve(), args.output.resolve(), args.guide.resolve()
    require(source != output and not output.is_relative_to(source), "Output must be separate from source.")
    require(guide.is_file(), "Preview guide is not ready.")
    if not output.exists():
        subprocess.run(["git", "clone", "https://github.com/" + QA_REPOSITORY + ".git", str(output)], check=True)
    guard_output(output, args.replace_generated)
    tracked = git(source, "ls-files", "-z").stdout.decode().split("\0")
    names = sorted(set(name for name in tracked if name and included(name)))
    require(ROOT_FILES.issubset(names), "An expected root runtime file is missing.")
    require(PUBLIC_NOTICES.issubset(names), "A required public source/license notice is missing.")
    require(not git_text(source, "diff", "--name-only", "--diff-filter=U"),
            "Source still has unresolved merge conflicts.")
    changed = set(git_text(source, "diff", "HEAD", "--name-only").splitlines())
    dirty_runtime = sorted(changed.intersection(names))
    require(args.allow_uncommitted or not dirty_runtime,
            "Runtime files are uncommitted; use explicit provisional mode for local QA only.")
    source_head = git_text(source, "rev-parse", "HEAD")
    ancestor_checks = {name: git(source, "merge-base", "--is-ancestor", commit, source_head,
                                check=False).returncode == 0
                       for name, commit in COMPONENT_HEADS.items()}
    if not args.allow_uncommitted:
        require(all(ancestor_checks.values()), "Final source commit does not contain every recorded feature head.")
    now = datetime.now(timezone.utc)
    provisional = bool(args.allow_uncommitted)
    cache_version = "iphone-qa7-" + ("candidate" if provisional else source_head[:7]) + now.strftime("-%Y%m%d-%H%M%S")
    source_hashes: dict[str, str] = {}
    with tempfile.TemporaryDirectory(prefix="qa7-runtime-", dir=output.parent) as temporary:
        stage = Path(temporary)
        for name in names:
            src = source / name
            require(src.is_file() and not src.is_symlink(), "Expected ordinary tracked runtime file: " + name)
            data = src.read_bytes()
            source_hashes[name] = sha(data)
            destination = stage / name
            destination.parent.mkdir(parents=True, exist_ok=True)
            destination.write_bytes(data)
        require(len(list((stage / "collections/source-data").rglob("*.json"))) == 157,
                "The two source manifests and all 155 original-text chunks are required.")
        require((stage / "private-library/collection.enc.json").stat().st_size == 6953017,
                "The verified encrypted collection asset changed; inspect before publication.")
        require(re.search(r"export\s+const\s+YOUTUBE_DATA_API_KEY\s*=\s*(['\"])\1\s*;",
                          (stage / "collections/source-reader/read-along-config.mjs").read_text()),
                "YouTube configuration changed; revise the guide and availability metadata before packaging.")
        preview_sources = source / "tools/preview"
        for origin, destination in [("banner.css", "qa-banner.css"), ("home.css", "qa-home.css"),
                                    ("home.js", "qa-home.js")]:
            asset = preview_sources / origin
            require(asset.is_file() and not asset.is_symlink(), "Missing preview source: " + origin)
            (stage / destination).write_bytes(asset.read_bytes())
        # A fresh path can load through an older cache-first worker without deleting saved data.
        for entrance in ["preview.html", "welcome.html"]:
            (stage / entrance).write_bytes(guide.read_bytes())
        (stage / "robots.txt").write_text("User-agent: *\nDisallow: /\n")
        (stage / ".nojekyll").touch()
        manifest_path = stage / "manifest.webmanifest"
        manifest = json.loads(manifest_path.read_text())
        for key in ["id", "start_url", "scope"]:
            require(manifest[key] == "./", "PWA identity or project scope changed: " + key)
        manifest.update(name="Gurbani Learning Library — Test", short_name="Gurbani Test")
        write_json(manifest_path, manifest)
        html_adaptations = []
        for page in sorted(stage.rglob("*.html")):
            name = page.relative_to(stage).as_posix()
            original = page.read_bytes()
            text = original.decode()
            if name in {"preview.html", "welcome.html"}:
                for script in ["qa-home.js", "js/pwa.js"]:
                    digest = base64.b64encode(hashlib.sha256((stage / script).read_bytes()).digest()).decode()
                    pattern = r'<script\b[^>]*\bsrc=["\'](?:\./)?' + re.escape(script) + r'["\'][^>]*>\s*</script>'
                    replacement = '<script src="' + script + '" integrity="sha256-' + digest + '" crossorigin="anonymous"></script>'
                    text, count = re.subn(pattern, replacement, text, count=1, flags=re.I)
                    require(count == 1, "Preview script missing: " + script)
                for control in ["offline-status", "check-update", "apply-update"]:
                    require(re.search(r'\bid=["\']' + control + r'["\']', text), "Guide update control missing: " + control)
            text = overlay_html(text, name, now.strftime("%d %b %Y"))
            page.write_text(text)
            html_adaptations.append({"path": name, "sourceSha256": sha(original), "previewSha256": sha(page.read_bytes())})
        source_worker = (source / "sw.js").read_text()
        worker_match = EXPECTED_RE.search(source_worker)
        require(worker_match is not None and VERSION_RE.search(source_worker), "Unrecognized source worker format.")
        expected_source = json.loads(worker_match[1])
        require(len(expected_source) == 284, "Expected the 139 inherited and 145 new Psychology Room offline assets.")
        psychology_catalog = json.loads((stage / "psychology/catalog.json").read_text())
        require(psychology_catalog["lessonCount"] == 61 and len(psychology_catalog["pages"]) == 144,
                "The complete bilingual Psychology Room is required.")
        offline_names = sorted(set(expected_source) | QA_ASSETS)
        for name in offline_names:
            require(not re.match(r"\./(?:private-library(?:/|$)|collections/source-data/|hukamnama/(?:events|sources)/)", name),
                    "An on-demand/private asset entered the application shell: " + name)
        build = {
            "buildId": "qa7-" + ("provisional" if provisional else source_head[:7]),
            "preparedAtUtc": now.isoformat(), "sourceRepository": "sskhangura82/gurbani-learning-library",
            "sourceCommit": None if provisional else source_head,
            "integrationCheckoutHead": source_head,
            "sourceState": "PROVISIONAL_WORKING_TREE_SNAPSHOT" if provisional else "COMMITTED_INTEGRATION",
            "componentHeads": COMPONENT_HEADS, "componentHeadsAreAncestors": ancestor_checks,
            "previousQaCommit": PREDECESSOR, "cacheVersion": cache_version,
            "sourceRuntimeDigest": sha(json.dumps(source_hashes, sort_keys=True, separators=(",", ":")).encode()),
            "publicPreviewUrl": QA_URL, "phoneGuide": "welcome.html", "previousGuideAlias": "preview.html",
            "previewEntrance": "quiet-home", "newVisitorAppearance": "amrit",
            "fullOriginalCollectionsIncluded": True, "privateEncryptedCollectionIncluded": True,
            "privatePinIncluded": False, "faridTeachingSaloks": [1, 64],
            "meditationAndBreathingIncluded": True, "gurmatBreathStudyIncluded": True,
            "psychologyRoomIncluded": True, "psychologyNewLessons": 61,
            "psychologyLanguages": ["en", "pa"], "psychologyHtmlPages": 144,
            "psychologyContentReview": "AI_ASSISTED_DRAFT_QUALIFIED_REVIEW_PENDING",
            "listenAlongIncluded": True, "youtubeProviderKeyConfigured": False,
            "dailyDatedReaderIncluded": True, "dailyAvailableDates": ["2026-11-27"],
            "automaticDailyPublisherEnabled": False, "physicalIphoneAcceptance": "NOT_RECORDED",
            "physicalIpadAcceptance": "NOT_RECORDED", "familySiteRelease": False,
            "previewAuthorization": "Founder requested the complete Psychology Room build within the existing separate phone/iPad preview, 28 November 2026.",
        }
        write_json(stage / "qa-build.json", build)
        expected = {}
        for name in offline_names:
            relative = name.removeprefix("./")
            target = stage / (relative + "index.html" if name.endswith("/") else relative)
            require(target.is_file(), "Missing offline asset: " + name)
            expected[name] = sha(target.read_bytes())
        worker = VERSION_RE.sub('const VERSION="' + cache_version + '";', source_worker, count=1)
        worker = EXPECTED_RE.sub(lambda _: "const EXPECTED=" + json.dumps(expected, separators=(",", ":")) + ";", worker, count=1)
        require(EXPECTED_RE.sub("EXPECTED", VERSION_RE.sub("VERSION", worker)) ==
                EXPECTED_RE.sub("EXPECTED", VERSION_RE.sub("VERSION", source_worker)),
                "QA packaging changed service-worker behavior.")
        (stage / "sw.js").write_text(worker)
        report = validate_html(stage)
        immutable = [name for name in names if not name.endswith(".html") and name not in {"manifest.webmanifest", "sw.js"}]
        require(all(sha((stage / name).read_bytes()) == source_hashes[name] for name in immutable),
                "An application, scripture, teaching, data or ciphertext byte changed during packaging.")
        require(all(sha((source / name).read_bytes()) == digest for name, digest in source_hashes.items()),
                "Source changed while it was being packaged; rerun against a stable snapshot.")
        (stage / "README.md").write_text(
            "# GLP-001 — Integrated phone and iPad preview 7\n\n"
            "TEST COPY — DEVELOPMENT PREVIEW. Public and unlisted.\n\n"
            "Open " + QA_URL + "welcome.html for the quiet entrance and optional update controls. "
            "The previous preview.html link remains an alias.\n\n"
            "Exact source provenance and current limitations are in `qa-build.json`. "
            "Runtime file digests, script pins, subpath references and overlay adaptations "
            "are recorded in `qa-verification.json`.\n\n"
            "Previous QA commit: `" + PREDECESSOR + "`. PWA identity, storage keys "
            "and source worker behavior are preserved. Only QA labels, noindex metadata, "
            "Test PWA names, the preview entrance/appearance and regenerated cache fingerprints are adapted.\n\n"
            "Rollback restores the complete predecessor runtime in a new commit with a "
            "fresh cache version and regenerated hashes. Never force-push or clear device storage.\n\n"
            "No source PR is merged into the family production branch by this preview. "
            "Physical iPhone/iPad acceptance remains for the owner to try. "
            "Private plaintext and the owner's PIN are never published.\n")
        verification = {
            "packageMarker": PACKAGE_MARKER, "preparedAtUtc": now.isoformat(),
            "previousQaCommit": PREDECESSOR, "sourceCommit": build["sourceCommit"],
            "sourceRuntimeFilesSha256": source_hashes, "sourceRuntimeDigest": build["sourceRuntimeDigest"],
            "immutableRuntimeCount": len(immutable), "immutableRuntimeSha256Match": True,
            "htmlAdaptations": html_adaptations, "workerLogicUnchangedFromIntegratedSource": True,
            "sourceOfflineAssets": len(expected_source), "cacheAssetCount": len(expected),
            "cacheFingerprintsMatch": True, "manifestIdentityPreserved": True,
            "privateAndOnDemandAssetsExcludedFromPublicShell": True,
            "sourceChunkJsonFiles": 157, "encryptedCollectionBytes": 6953017,
            "provisionalUncommittedRuntimeFiles": dirty_runtime if provisional else [],
            "excludedCategories": [".github", "evidence", "tests", "tools", "content-intake", "research",
                                   "all docs except the linked public source/license notice", "private plaintext and PIN"],
            "validation": report, "physicalDeviceTesting": "NOT_PERFORMED",
            "publishedFilesSha256": file_map(stage),
        }
        write_json(stage / "qa-verification.json", verification)
        # Repeat the guard immediately before replacing this isolated working tree.
        guard_output(output, args.replace_generated)
        if git_text(output, "branch", "--show-current") != BRANCH:
            git(output, "checkout", "-b", BRANCH, PREDECESSOR)
        for child in output.iterdir():
            if child.name == ".git":
                continue
            if child.is_dir() and not child.is_symlink():
                shutil.rmtree(child)
            else:
                child.unlink()
        for child in stage.iterdir():
            if child.is_dir():
                shutil.copytree(child, output / child.name)
            else:
                shutil.copy2(child, output / child.name)
        require(file_map(output) == verification["publishedFilesSha256"], "Output copy differs from prepared package.")
        print(json.dumps({"status": "PREPARED_NOT_COMMITTED_OR_PUSHED", "output": str(output),
                          "sourceState": build["sourceState"], "cacheVersion": cache_version,
                          "sourceRuntimeFiles": len(names), "packagedFiles": len(verification["publishedFilesSha256"]) + 1,
                          "offlineAssets": len(expected), **report}, indent=2))


if __name__ == "__main__":
    main()
