#!/usr/bin/env python3
"""Prepare the isolated QA12 public tree. Never push or change the source checkout.

Examples:
  python tools/package-device-preview.py --source /path/to/integration --output /path/to/qa \
    --guide tools/preview/guide.template --local-preview --allow-uncommitted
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
import importlib.util
import json
import os
from pathlib import Path, PurePosixPath
import re
import shutil
import subprocess
import sys
import tempfile
from urllib.parse import unquote, urljoin, urlparse


QA_REPOSITORY = "glp001-iphone-qa/glp001-iphone-test"
QA_URL = "https://glp001-iphone-qa.github.io/glp001-iphone-test/"
PREDECESSOR = "d24711deac6cb7d95276157010b53e7a0610fc61"
BRANCH = "preview/qa12-mind-connected-20261129"
PACKAGE_MARKER = "glp001-qa12-static-runtime-v1"
COMPONENT_HEADS = {
    "PR94_reviewed_full_learning": "69f13e861e50e7914797d3dea07ba9a05f892b56",
    "PR88_expanded_psychology_room": "a3d9309997f456d23f9c07df78fa72987294acbe",
    "PR89_reviewed_breathing_and_simran": "bd62d26ad1117eb4401d6c9f1e5e01c3f77ab729",
    "PR87_complete_psychology_room": "558327dfe0d74a2aa3583038d10bcbe8e0d8f75e",
    "PR85_quiet_preview_home": "086c3177d0a448fdb33adab615cfd94f6ff36f57",
    "PR86_visible_collections_shared_appearance": "2a0304b01a569ebd4a0200a1617dc5958fcc7108",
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
    "practice-data", "wisdom",
}
# Gurmat is admitted by exact file names, not another unrestricted runtime
# directory. Keep this declaration consistent with the shared registry; the
# Node inventory and packaging tests verify the same bounded union.
GURMAT_STEMS = ("index", "mind-and-haumai", "five-thieves", "naam-and-attention",
                "hukam-and-responsibility", "virtues-in-life", "seva-and-sangat",
                "daily-path", "words-in-context", "sources")
GURMAT_FILES = frozenset(
    ["gurmat/" + stem + suffix + ".html" for stem in GURMAT_STEMS for suffix in ("", "-pa")]
    + ["gurmat/content/" + stem + ".json" for stem in ("guide", "sources") + GURMAT_STEMS[1:-1]]
    + ["gurmat/gurmat.css"])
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
ENTRANCES = {"start.html", "welcome.html", "preview.html"}
CSP_APPEARANCE_ONLY_PAGES = {
    "collections/dasam/index.html", "psychology/attention.html",
    "psychology/emotion-regulation.html", "psychology/intellectual-humility.html",
    "practice-sources.html", "gurmat-breath.html",
}
QA_ASSETS = {"./" + name for name in ENTRANCES} | {
    "./qa-banner.css", "./qa-build.json", "./qa-home.css", "./qa-home.js",
    "./qa-appearance.css", "./qa-appearance.js"}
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
    return (name in ROOT_FILES or name in PUBLIC_NOTICES or name in GURMAT_FILES or
            PurePosixPath(name).parts[0] in RUNTIME_DIRS)


def file_map(root: Path) -> dict[str, str]:
    return {p.relative_to(root).as_posix(): sha(p.read_bytes())
            for p in sorted(root.rglob("*"))
            if p.is_file() and ".git" not in p.relative_to(root).parts
            and p.name != "qa-verification.json"}


def guard_output(output: Path, replace_generated: bool, local_preview: bool = False) -> None:
    require(output.is_dir() and not output.is_symlink(), "Output must be an ordinary directory.")
    if local_preview:
        require(not (output / ".git").exists(), "Local preview must not replace a Git checkout.")
        if not any(output.iterdir()):
            return
        require(replace_generated, "Nonempty local preview requires --replace-generated.")
        receipt = json.loads((output / "qa-verification.json").read_text())
        require(receipt.get("packageMarker") == PACKAGE_MARKER and receipt.get("localPreviewOnly") is True,
                "Refusing to replace a folder not created by this local QA12 packager.")
        require(receipt["publishedFilesSha256"] == file_map(output),
                "Local preview was edited after packaging; preserve those edits first.")
        return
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
            "Refusing to replace files not created by this QA12 packager.")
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


def pin_local_scripts(text: str, relative: str, root: Path) -> str:
    """Pin the final staged bytes, preserving each existing digest algorithm."""
    def pin(match: re.Match) -> str:
        tag = match[0]
        parsed = References()
        parsed.feed(tag)
        if not parsed.scripts:
            return tag
        script = parsed.scripts[0]
        target = local_target(root, relative, script["src"])
        if target is None:
            return tag
        require(target.is_file(), "Missing script while pinning: " + relative + ": " + script["src"])
        algorithms = [p.split("-", 1)[0] for p in script.get("integrity", "sha384-").split()]
        require(all(a in {"sha256", "sha384", "sha512"} for a in algorithms), "Unknown script digest.")
        integrity = " ".join(a + "-" + base64.b64encode(hashlib.new(a, target.read_bytes()).digest()).decode()
                             for a in algorithms)
        if "integrity" in script:
            tag = re.sub(r'\bintegrity\s*=\s*(["\']).*?\1', 'integrity="' + integrity + '"', tag, count=1)
        else:
            tag = tag[:-1] + ' integrity="' + integrity + '">'
        if "crossorigin" not in script:
            tag = tag[:-1] + ' crossorigin="anonymous">'
        return tag
    return re.sub(r"<script\b[^>]*>", pin, text, flags=re.I)


def latest_home_card(latest: dict) -> str:
    if latest["latest"] is None:
        return ('<a class="hukam-card" href="hukamnama/index.html"><span class="section-kicker">DAILY GURBANI</span>'
                '<h2>Daily Hukamnama</h2><p>Check the dated reading’s availability.</p>'
                '<span class="feature-link">Open Daily Hukamnama</span></a>')
    return ('<a class="hukam-card" href="hukamnama/index.html?date=' + escape(latest["latest"], quote=True) + '">'
            '<span class="section-kicker">LATEST VERIFIED READING</span><h2>Daily Hukamnama</h2><p>'
            + escape(latest["displayLabel"]) + ' · Sri Harmandir Sahib</p>'
            '<span class="feature-link">Read the latest verified Hukamnama</span></a>')


def overlay_html(text: str, relative: str, appearance: object, latest: dict,
                 appearance_digest: str | None = None) -> str:
    up = "../" * (len(PurePosixPath(relative).parts) - 1)
    family = appearance.appearance_page(relative)
    # frame-ancestors cannot be enforced by a meta CSP. Preserve every effective
    # directive while removing only this ignored directive and its console warning.
    restricted = relative in CSP_APPEARANCE_ONLY_PAGES or relative in appearance.STATIC_LEARNING_PAGES
    seen_restricted_csp = 0
    def clean_meta(match: re.Match) -> str:
        nonlocal seen_restricted_csp
        tag = re.sub(r"frame-ancestors\s+'none'\s*;?\s*", "", match[0], flags=re.I)
        if restricted:
            seen_restricted_csp += 1
            require(appearance_digest is not None and re.fullmatch(r"sha384-[A-Za-z0-9+/]{64}", appearance_digest),
                    "Restricted page requires the exact appearance script digest.")
            content = re.search(r'\bcontent=(["\'])(.*?)\1', tag, re.I)
            require(content is not None, "Missing CSP content: " + relative)
            directives = [item.strip() for item in content[2].split(";") if item.strip()]
            scripts = [item for item in directives if item.split()[0] == "script-src"]
            require(scripts in [[], ["script-src 'none'"]], "Restricted page script policy changed: " + relative)
            require(scripts or "default-src 'none'" in directives,
                    "Unexpected static page default policy: " + relative)
            if scripts:
                directives.remove(scripts[0])
            directives.append("script-src '" + appearance_digest + "'")
            tag = tag[:content.start(2)] + "; ".join(directives) + tag[content.end(2):]
        return tag
    text = re.sub(r'<meta\b[^>]*http-equiv=["\']Content-Security-Policy["\'][^>]*>', clean_meta, text, flags=re.I)
    require(not restricted or seen_restricted_csp == 1, "Restricted page requires exactly one inspected Content-Security-Policy: " + relative)
    if family is not None:
        text, count = re.subn(r"<html\b", '<html data-preview-page="' + family + '"', text, count=1, flags=re.I)
        require(count == 1, "Missing HTML root: " + relative)
        # The CSP appears before this synchronous script; styles follow it, so
        # the saved appearance is available before the page can first paint.
        first_style = re.search(r'<script\b|<link\b[^>]*\brel=["\']stylesheet["\']', text, re.I)
        require(first_style is not None, "Missing early appearance anchor: " + relative)
        csp = re.search(r'<meta\b[^>]*http-equiv=["\']Content-Security-Policy["\'][^>]*>', text, re.I)
        require(csp is not None and csp.end() < first_style.start(), "CSP must precede the appearance script: " + relative)
        script = '<script src="' + up + 'qa-appearance.js"></script>\n'
        text = text[:first_style.start()] + script + text[first_style.start():]
    head = re.search(r"</head\s*>", text, re.I)
    require(head is not None, f"Missing HTML head: {relative}")
    additions = '<link rel="stylesheet" href="' + up + 'qa-banner.css">\n'
    if family is not None:
        additions += '<link rel="stylesheet" href="' + up + 'qa-appearance.css">\n'
    if not re.search(r'<meta\b[^>]*\bname=["\']robots["\']', text, re.I):
        additions += '<meta name="robots" content="noindex,nofollow">\n'
    text = text[:head.start()] + additions + text[head.start():]
    text, count = re.subn(r"(<title\b[^>]*>)(.*?)(</title>)",
                         lambda m: m[1] + ("" if "Preview 12" in m[2] else "Preview 12 · ") + m[2] + m[3],
                         text, count=1, flags=re.I | re.S)
    require(count == 1, f"Missing HTML title: {relative}")
    body = re.search(r"<body\b[^>]*>", text, re.I)
    require(body is not None, f"Missing HTML body: {relative}")
    toggle = ('<button type="button" data-preview-appearance-toggle '
              'aria-label="Switch to Day appearance" aria-pressed="true">☀ Day</button>') \
        if family is not None and not appearance.appearance_has_native_control(relative) else ""
    banner = ('\n<aside class="glp-qa-banner" role="note" aria-label="Isolated development preview">'
              '<a href="' + up + 'start.html#preview-details">Test preview · Details &amp; updates</a>'
              + toggle + '</aside>\n')
    text = text[:body.end()] + banner + text[body.end():]
    if relative == "hukamnama/index.html" and latest["latest"] is not None:
        marker = '<details id="date-controls"'
        require(text.count(marker) == 1, "Daily date controls anchor changed.")
        card = ('<aside class="preview-latest-hukamnama no-print" aria-label="Latest verified Hukamnama">'
                '<p>Latest verified reading</p><a href="index.html?date=' + escape(latest["latest"], quote=True)
                + '">Read ' + escape(latest["displayLabel"]) + '</a>'
                '<p>This is the latest verified reading in this preview. Today’s availability is checked separately.</p>'
                '</aside>\n  ')
        text = text.replace(marker, card + marker, 1)
    return text


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--guide", type=Path, required=True)
    parser.add_argument("--allow-uncommitted", action="store_true")
    parser.add_argument("--replace-generated", action="store_true")
    parser.add_argument("--local-preview", action="store_true",
                        help="Prepare a disposable local folder, never a publishable Git checkout.")
    args = parser.parse_args()
    source, output, guide = args.source.resolve(), args.output.resolve(), args.guide.resolve()
    require(source != output and not output.is_relative_to(source) and not source.is_relative_to(output),
            "Output must be separate from source.")
    require(not args.output.is_symlink(), "Output may not be a symbolic link.")
    require(not args.allow_uncommitted or args.local_preview,
            "Uncommitted snapshots are for local preview only; publication requires committed source.")
    require(guide.is_file(), "Preview guide is not ready.")
    require(guide == source / "tools/preview/guide.template", "Use the source-owned preview guide.")
    if not output.exists():
        if args.local_preview:
            output.mkdir(parents=True)
        else:
            subprocess.run(["git", "clone", "https://github.com/" + QA_REPOSITORY + ".git", str(output)], check=True)
    guard_output(output, args.replace_generated, args.local_preview)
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
    if not args.allow_uncommitted:
        require(not git_text(source, "status", "--porcelain=v1", "--untracked-files=all", "--",
                             "tools/package-device-preview.py", "tools/preview"),
                "Preview packaging tools must be committed before publication.")
    preview_sources = source / "tools/preview"
    helper = preview_sources / "latest-hukamnama.mjs"
    require(helper.is_file() and not helper.is_symlink(), "Missing latest verified reading helper.")
    sys.dont_write_bytecode = True
    spec = importlib.util.spec_from_file_location("preview_appearance", preview_sources / "appearance_overlay.py")
    require(spec is not None and spec.loader is not None, "Missing bounded appearance adapter.")
    appearance = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(appearance)
    packaging_inputs = {"tools/package-device-preview.py": sha(Path(__file__).read_bytes())}
    for filename in ["guide.template", "banner.css", "home.css", "home.js", "appearance.js",
                     "appearance.css", "appearance_overlay.py", "psychology-pages.json", "course-pages.json", "science-pages.json", "learning-pages.json", "latest-hukamnama.mjs", "routes.json"]:
        asset = preview_sources / filename
        require(asset.is_file() and not asset.is_symlink(), "Missing ordinary packaging input: " + filename)
        packaging_inputs["tools/preview/" + filename] = sha(asset.read_bytes())
    for filename in ["tools/psychology-inventory.mjs", "tools/mind-integration-inventory.mjs", "tools/mind-course-inventory.mjs", "tools/mind-science-inventory.mjs",
                     "tools/learning-modules.mjs", "tools/learning-modules.json"]:
        packaging_inputs[filename] = sha((source / filename).read_bytes())
    mind_inventory = json.loads(subprocess.check_output([
        "node", "--input-type=module", "-e",
        "import {COURSE_HTML} from './tools/mind-course-inventory.mjs'; import {SCIENCE_HTML} from './tools/mind-science-inventory.mjs'; import {CURRENT_OFFLINE_ASSETS as MIND_OFFLINE_ASSETS,LEARNING_MODULES,LEARNING_PAGES} from './tools/learning-modules.mjs'; import {PSYCHOLOGY_HTML,PSYCHOLOGY_LESSONS} from './tools/psychology-inventory.mjs'; console.log(JSON.stringify({assets:MIND_OFFLINE_ASSETS,pages:PSYCHOLOGY_HTML,lessons:PSYCHOLOGY_LESSONS,coursePages:COURSE_HTML,sciencePages:SCIENCE_HTML,learningModules:LEARNING_MODULES.length,learningPages:LEARNING_PAGES.length}));"
    ], cwd=source, text=True))
    source_head = git_text(source, "rev-parse", "HEAD")
    ancestor_checks = {name: git(source, "merge-base", "--is-ancestor", commit, source_head,
                                check=False).returncode == 0
                       for name, commit in COMPONENT_HEADS.items()}
    if not args.allow_uncommitted:
        require(all(ancestor_checks.values()), "Final source commit does not contain every recorded feature head.")
    now = datetime.now(timezone.utc)
    provisional = bool(args.allow_uncommitted)
    cache_version = "iphone-qa12-" + ("candidate" if provisional else source_head[:7]) + now.strftime("-%Y%m%d-%H%M%S")
    source_hashes: dict[str, str] = {}
    with tempfile.TemporaryDirectory(prefix="qa12-runtime-", dir=output.parent) as temporary:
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
        # Verify exactly what will be shipped, not additional untracked local
        # event files that could otherwise produce a link to an absent date.
        latest_run = subprocess.run(["node", str(helper), "--source", str(stage)], check=True,
                                    stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
        latest = json.loads(latest_run.stdout)
        require(latest.get("schema") == "glp.preview-latest-hukamnama.v1", "Unknown verified reading result.")
        for origin, destination in [("banner.css", "qa-banner.css"), ("home.css", "qa-home.css"),
                                    ("home.js", "qa-home.js"), ("appearance.js", "qa-appearance.js"),
                                    ("appearance.css", "qa-appearance.css")]:
            asset = preview_sources / origin
            require(asset.is_file() and not asset.is_symlink(), "Missing preview source: " + origin)
            (stage / destination).write_bytes(asset.read_bytes())
        presentation_transformations = []
        for relative in appearance.TRANSFORMED_FILES:
            original = (stage / relative).read_bytes()
            adapted = appearance.apply_theme_overlay(relative, original)
            (stage / relative).write_bytes(adapted)
            presentation_transformations.append({"path": relative, "sourceSha256": sha(original),
                                                 "previewSha256": sha(adapted)})
        # A fresh path can load through an older cache-first worker. The existing
        # update control offers safe activation without deleting saved learning.
        entrance_text = guide.read_text()
        for marker, replacement in {
            "<!--GLP_LATEST_HUKAMNAMA-->": latest_home_card(latest),
            "<!--GLP_LATEST_INLINE-->": (escape(latest["displayLabel"]) if latest["latest"] else "not yet available"),
        }.items():
            require(entrance_text.count(marker) == 1, "Missing unique guide placeholder: " + marker)
            entrance_text = entrance_text.replace(marker, replacement, 1)
        for entrance in sorted(ENTRANCES):
            (stage / entrance).write_text(entrance_text)
        (stage / "robots.txt").write_text("User-agent: *\nDisallow: /\n")
        (stage / ".nojekyll").touch()
        manifest_path = stage / "manifest.webmanifest"
        manifest = json.loads(manifest_path.read_text())
        for key in ["id", "start_url", "scope"]:
            require(manifest[key] == "./", "PWA identity or project scope changed: " + key)
        manifest.update(name="Gurbani Learning Library — Test", short_name="Gurbani Test")
        write_json(manifest_path, manifest)
        html_adaptations = []
        appearance_digest = "sha384-" + base64.b64encode(hashlib.sha384((stage / "qa-appearance.js").read_bytes()).digest()).decode()
        require(appearance_digest == 'sha384-7+rYoF3k3vFlb/xxW6IpBETlXsBeKvliO36uIA4nFQe2GP/IPAFSTS/8jNjTmt1k', "Appearance script differs from the independently reviewed parent.")
        for page in sorted(stage.rglob("*.html")):
            name = page.relative_to(stage).as_posix()
            original = page.read_bytes()
            text = original.decode()
            if name in ENTRANCES:
                for control in ["offline-status", "check-update", "apply-update"]:
                    require(len(re.findall(r'\bid=["\']' + control + r'["\']', text)) == 1,
                            "Guide update control missing or duplicated: " + control)
            text = overlay_html(text, name, appearance, latest, appearance_digest)
            text = pin_local_scripts(text, name, stage)
            if appearance.appearance_page(name) is not None:
                parsed = References()
                parsed.feed(text)
                require(parsed.scripts[0]["src"].endswith("qa-appearance.js"),
                        "Shared appearance must precede every native script: " + name)
            page.write_text(text)
            html_adaptations.append({"path": name, "sourceSha256": sha(original), "previewSha256": sha(page.read_bytes())})
        source_worker = (source / "sw.js").read_text()
        worker_match = EXPECTED_RE.search(source_worker)
        require(worker_match is not None and VERSION_RE.search(source_worker), "Unrecognized source worker format.")
        expected_source = json.loads(worker_match[1])
        require(sorted(expected_source) == sorted(mind_inventory["assets"]), "The exact combined Mind and Breathing offline inventory is required.")
        course_catalog = json.loads((stage / "psychology/courses/catalog.json").read_text())
        require(course_catalog["moduleCount"] == 70 and course_catalog["pages"] == mind_inventory["coursePages"], "Exact complete Mind course catalog required.")
        science_catalog = json.loads((stage / "psychology/learn/catalog.json").read_text())
        require(science_catalog["moduleCount"] == 108 and science_catalog["pages"] == mind_inventory["sciencePages"], "Exact connected learning catalog required.")
        require(science_catalog["scienceModules"] == 84 and science_catalog["bookModules"] == 24 and science_catalog["topicCount"] == 12 and science_catalog["figureCount"] == 25, "Complete connected curriculum and figures required.")
        psychology_catalog = json.loads((stage / "psychology/catalog.json").read_text())
        require(psychology_catalog["lessonCount"] == 171 and psychology_catalog["pages"] == mind_inventory["pages"]
                and [item["id"] for item in psychology_catalog["lessons"]] == mind_inventory["lessons"],
                "All 171 bilingual Mind lessons and declared pages are required.")
        require(psychology_catalog["connectionCount"] == 6 and psychology_catalog["historicalEditionCount"] == 3
                and psychology_catalog["localOriginalTextCount"] == 1, "Complete comparison and historical-reading sections are required.")
        offline_names = sorted(set(expected_source) | QA_ASSETS)
        for name in offline_names:
            require(not re.match(r"\./(?:private-library(?:/|$)|collections/source-data/|hukamnama/(?:events|sources)/)", name),
                    "An on-demand/private asset entered the application shell: " + name)
        build = {
            "buildId": "qa12-" + ("provisional" if provisional else source_head[:7]),
            "preparedAtUtc": now.isoformat(), "sourceRepository": "sskhangura82/gurbani-learning-library",
            "sourceCommit": None if provisional else source_head,
            "integrationCheckoutHead": source_head,
            "sourceState": "PROVISIONAL_WORKING_TREE_SNAPSHOT" if provisional else "COMMITTED_INTEGRATION",
            "componentHeads": COMPONENT_HEADS, "componentHeadsAreAncestors": ancestor_checks,
            "previousQaCommit": PREDECESSOR, "cacheVersion": cache_version,
            "sourceRuntimeDigest": sha(json.dumps(source_hashes, sort_keys=True, separators=(",", ":")).encode()),
            "publicPreviewUrl": QA_URL, "phoneGuide": "start.html", "previousGuideAlias": "preview.html",
            "guideAliases": ["welcome.html", "preview.html"],
            "previewEntrance": "quiet-home", "newVisitorAppearance": "amrit",
            "previewAppearanceShared": True, "sharedAppearanceKey": "glp001.home.theme",
            "presentationAdapterBaseline": appearance.APPEARANCE_BASELINE,
            "fullOriginalCollectionsIncluded": True, "privateEncryptedCollectionIncluded": True,
            "privatePinIncluded": False, "faridTeachingSaloks": [1, 64],
            "meditationAndBreathingIncluded": True, "gurmatBreathStudyIncluded": True,
            "psychologyRoomIncluded": True, "psychologyNewLessons": 171, "psychologyTotalLessons": 171, "psychologyAddedLessons": 13, "psychologyStudyPaths": 6,
            "mindRoomName": "ਮਨ · The Mind", "comparisonLessons": 6, "historicalEditions": 3, "localHistoricalOriginals": 1,
            "breathingPractices": 8, "manualSimranCompanionIncluded": True,
            "psychologyLanguages": ["en", "pa"], "psychologyHtmlPages": 384, "mindCourseModules": 70, "mindCourseHtmlPages": 152,
            "mindConnectedModules": 108, "mindScienceModules": 84, "mindBookExtensions": 24, "mindConnectedHtmlPages": 264, "mindTopicHubs": 12, "mindScienceFigures": 25,
            "psychologyContentReview": "AI_ASSISTED_DRAFT_QUALIFIED_REVIEW_PENDING",
            "mindLearningModules": mind_inventory["learningModules"], "mindLearningHtmlPages": mind_inventory["learningPages"],
            "mindLearningContentReview": "AI_ASSISTED_DRAFT_INDEPENDENT_REVIEW_PENDING",
            "listenAlongIncluded": True, "youtubeProviderKeyConfigured": False,
            "dailyDatedReaderIncluded": True, "dailyAvailableDates": latest["dates"],
            "latestVerifiedHukamnama": latest["latest"],
            "automaticDailyPublisherEnabled": False, "physicalIphoneAcceptance": "NOT_RECORDED",
            "physicalIpadAcceptance": "NOT_RECORDED", "familySiteRelease": False,
            "previewAuthorization": "Founder delegated combining the Mind Room, AA, books, verified comparison lessons, reviewed Breathing and Simran into the existing isolated preview, 29 November 2026. Production and personal data remain preserved.",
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
        nonhtml = [name for name in names if not name.endswith(".html") and name not in {"manifest.webmanifest", "sw.js"}]
        immutable = [name for name in nonhtml if name not in appearance.TRANSFORMED_FILES]
        require(all(sha((stage / name).read_bytes()) == source_hashes[name] for name in immutable),
                "An application, scripture, teaching, data or ciphertext byte changed during packaging.")
        require(all((stage / name).read_bytes() == appearance.apply_theme_overlay(name, (source / name).read_bytes())
                    for name in nonhtml), "A non-HTML change exceeds the exact declared presentation transforms.")
        require(all(sha((source / name).read_bytes()) == digest for name, digest in source_hashes.items()),
                "Source changed while it was being packaged; rerun against a stable snapshot.")
        require(all(sha((source / name).read_bytes()) == digest for name, digest in packaging_inputs.items()),
                "Preview tools changed while packaging; rerun against a stable snapshot.")
        (stage / "README.md").write_text(
            "# GLP-001 — Integrated phone and iPad preview 12\n\n"
            "TEST COPY — DEVELOPMENT PREVIEW. Public and unlisted.\n\n"
            "Open " + QA_URL + "start.html for the quiet entrance and visible collection cards. "
            "The previous welcome.html and preview.html links remain aliases. If an update is offered, "
            "finish open reflections and choose Load the updated library.\n\n"
            "Exact source provenance and current limitations are in `qa-build.json`. "
            "Runtime file digests, script pins, subpath references and overlay adaptations "
            "are recorded in `qa-verification.json`.\n\n"
            "Previous QA commit: `" + PREDECESSOR + "`. PWA identity, storage keys "
            "and source worker behavior are preserved. Source application bytes match the recorded integration commit. "
            "The published preview explicitly adapts eight staged scripts for shared appearance, "
            "pins their final bytes and records each source/output digest. HTML receives QA labels, "
            "noindex metadata, appearance controls and a verified dated Hukamnama link. "
            "The manifest retains its identity with Test PWA names; cache fingerprints are regenerated.\n\n"
            "This baseline artifact has no YouTube API key. The source-owned configure-youtube.mjs "
            "helper and inactive workflow template prepare a separately verified deployment overlay. "
            "Any configured artifact must retain its baseline receipt digest and inventory inside "
            "the helper’s extended verification receipt, documenting the exact additional bundle, "
            "SRI and cache changes.\n\n"
            "Rollback restores the complete predecessor runtime in a new commit with a "
            "fresh cache version and regenerated hashes. Never force-push or clear device storage.\n\n"
            "No source PR is merged into the family production branch by this preview. "
            "Physical iPhone/iPad acceptance remains for the owner to try. "
            "Private plaintext and the owner's PIN are never published.\n")
        verification = {
            "packageMarker": PACKAGE_MARKER, "preparedAtUtc": now.isoformat(),
            "localPreviewOnly": args.local_preview,
            "previousQaCommit": PREDECESSOR, "sourceCommit": build["sourceCommit"],
            "sourceRuntimeFilesSha256": source_hashes, "sourceRuntimeDigest": build["sourceRuntimeDigest"],
            "immutableRuntimeCount": len(immutable), "immutableRuntimeSha256Match": True,
            "presentationTransformations": presentation_transformations,
            "nonHtmlRuntimeMatchesExactDeclaredOverlay": True,
            "packagingInputsSha256": packaging_inputs,
            "htmlAdaptations": html_adaptations, "workerLogicUnchangedFromIntegratedSource": True,
            "staticPageAppearanceScriptHashAllowances": sorted(CSP_APPEARANCE_ONLY_PAGES),
            "courseAppearanceScriptHashAllowances": sorted(appearance.COURSE_PAGES),
            "scienceAppearanceScriptHashAllowances": sorted(appearance.SCIENCE_PAGES),
            "staticPageAppearanceScriptCspHash": appearance_digest,
            "latestVerifiedHukamnama": latest,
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
        guard_output(output, args.replace_generated, args.local_preview)
        if not args.local_preview and git_text(output, "branch", "--show-current") != BRANCH:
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
