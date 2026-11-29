#!/usr/bin/env python3
"""Newly reconstructed verification recipe, 2026-11-29; not the original importer.

Rebuild the saved JSON in memory from the pinned public XML inputs and explicit
editorial framing. Read the application only. No application file is written.
The framing file contains original bilingual TOC/navigation metadata, not OCR.
This evidence script is not wired into CI.
"""
import argparse
import hashlib
import json
from pathlib import Path
import re
import xml.etree.ElementTree as ET

INPUTS = {
    "varietiesofrelig00jameuoft_djvu.xml": (15333772, "1432b62cd5039ecc748eeea0d6876a0cdb8afc8feb388b723147034f05b161b7"),
    "varietiesofrelig00jameuoft_scandata.xml": (292991, "742dccf3859f5a724687ad8133ea74734e8e4674f1d7d4b7f844a9a74500ba33"),
}
FRAMING_SHA256 = "6d802cf587ec35d204efccb26306b2aacf9a5ac960ca32b5fb460b7e7c8a0fc1"
TARGET_SHA256 = "3e1040a062fc3453864d1872543c873c51b36817b406ac7b8984339fe432517e"
TARGET_BYTES = 1195036
PRINTED_PAGE_OVERRIDES = {9: "v", 10: "vi", 11: "vii", 12: "viii", 13: "ix", 14: "x", 15: "xi", 16: "xii", 17: "1"}

def digest(data):
    return hashlib.sha256(data).hexdigest()

def require(condition, message):
    if not condition:
        raise ValueError(message)

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source-dir", type=Path, required=True)
    parser.add_argument("--target", type=Path, required=True)
    parser.add_argument("--framing", type=Path, default=Path(__file__).with_name("import-framing.json"))
    parser.add_argument("--report", type=Path)
    args = parser.parse_args()
    sources = {}
    source_checks = []
    for name, (size, expected) in INPUTS.items():
        raw = (args.source_dir / name).read_bytes()
        require(len(raw) == size and digest(raw) == expected, "Pinned source mismatch: " + name)
        sources[name] = ET.fromstring(raw)
        source_checks.append({"name": name, "bytes": size, "sha256": expected})
    framing_raw = args.framing.read_bytes()
    require(digest(framing_raw) == FRAMING_SHA256, "Editorial framing mismatch")
    framing = json.loads(framing_raw)
    require(list(framing) == ["schema", "id", "language", "sourceUrl", "toc"], "Unexpected framing fields")
    scan = {int(p.attrib["leafNum"]): p for p in sources["varietiesofrelig00jameuoft_scandata.xml"].findall(".//pageData/page")}
    pages = []
    omitted_empty = []
    for obj in sources["varietiesofrelig00jameuoft_djvu.xml"].findall(".//OBJECT"):
        match = re.search(r"_(\d+)\.djvu$", obj.attrib["usemap"])
        require(match is not None, "Unexpected DjVu source leaf identifier")
        leaf = int(match[1])
        if not 7 <= leaf <= 550:
            continue
        paragraphs = []
        for paragraph in obj.findall(".//PARAGRAPH"):
            lines = []
            for line in paragraph.findall("./LINE"):
                words = [(word.text or "").strip() for word in line.findall("./WORD")]
                text = re.sub(r"[ \t]+", " ", " ".join(words)).strip()
                if text:
                    lines.append(text)
            if lines:
                paragraphs.append("\n".join(lines))
        text = "\n\n".join(paragraphs)
        if not text:
            omitted_empty.append(leaf)
            continue
        pages.append({"id": f"page-{leaf:03d}", "leaf": leaf,
                      "printedPage": PRINTED_PAGE_OVERRIDES.get(leaf, scan[leaf].findtext("pageNumber")),
                      "text": text})
    require(omitted_empty == [8, 544], "Unexpected empty-page selection")
    require([p["leaf"] for p in pages] == [n for n in range(7, 551) if n not in {8, 544}], "Unexpected leaf sequence")
    rebuilt = {**framing, "pages": pages}
    rebuilt_bytes = (json.dumps(rebuilt, ensure_ascii=False, indent=2) + "\n").encode("utf-8")
    target = args.target.read_bytes()
    saved = json.loads(target)
    result = {
        "schema": "glp.james-reconstruction-check.v1",
        "recipeStatus": "NEW_RECONSTRUCTION_NOT_RECOVERED_ORIGINAL_IMPORTER",
        "ciIntegration": "NOT_CONFIGURED_BY_THIS_REVIEW",
        "sourceChecks": source_checks,
        "editorialFramingSha256": digest(framing_raw),
        "editorialFramingScope": "Existing authored bilingual navigation/TOC; not derived automatically from XML",
        "printedPageOverrides": PRINTED_PAGE_OVERRIDES,
        "omittedEmptyLeaves": omitted_empty,
        "pageCount": len(pages), "tocEntries": len(framing["toc"]),
        "identicalPages": pages == saved["pages"],
        "identicalFileBytes": rebuilt_bytes == target,
        "rebuiltBytes": len(rebuilt_bytes), "rebuiltSha256": digest(rebuilt_bytes),
        "targetBytes": len(target), "targetSha256": digest(target),
    }
    valid = (result["identicalPages"] and result["identicalFileBytes"] and
             len(rebuilt_bytes) == TARGET_BYTES and digest(rebuilt_bytes) == TARGET_SHA256)
    result["status"] = "PASS" if valid else "FAIL"
    report = json.dumps(result, ensure_ascii=False, indent=2) + "\n"
    if args.report:
        args.report.write_text(report, encoding="utf-8")
    print(report, end="")
    require(valid, "Reconstruction differs from the pinned original application JSON")

if __name__ == "__main__":
    main()
