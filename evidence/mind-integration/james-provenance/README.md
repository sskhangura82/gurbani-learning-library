# James 1902 provenance follow-up — 29 November 2026

## Findings

The original DjVu XML and scandata inputs remain in `/tmp/glp-mind-library-sources-20261129/`. Both exactly match the hashes already recorded in the application catalog. Fresh public downloads from Internet Archive on 29 November 2026 also returned HTTP 200 and the same bytes and hashes; see `live-source-hash-check.json`.

No original standalone importer was recovered from the retained task source directory or committed application. The exact original executable invocation is therefore not established by these records. `verify-james-reconstruction.py` is **newly reconstructed verification evidence**, not a recovered original importer. It does not change application files and is not configured as a CI gate.

The reconstructed recipe reproduces the existing `psychology/library/texts/james-1902.json` **byte for byte**: 542 pages, 19 navigation entries, 1,195,036 bytes, SHA-256 `3e1040a062fc3453864d1872543c873c51b36817b406ac7b8984339fe432517e`. `reproduction-result.json` records the successful run.

## Inputs and explicit authoring assumptions

| Input | Exact source | SHA-256 |
| --- | --- | --- |
| DjVu XML, 15,333,772 bytes | https://archive.org/download/varietiesofrelig00jameuoft/varietiesofrelig00jameuoft_djvu.xml | `1432b62cd5039ecc748eeea0d6876a0cdb8afc8feb388b723147034f05b161b7` |
| Scandata XML, 292,991 bytes | https://archive.org/download/varietiesofrelig00jameuoft/varietiesofrelig00jameuoft_scandata.xml | `742dccf3859f5a724687ad8133ea74734e8e4674f1d7d4b7f844a9a74500ba33` |
| Authored navigation metadata | `import-framing.json` | `6d802cf587ec35d204efccb26306b2aacf9a5ac960ca32b5fb460b7e7c8a0fc1` |

`import-framing.json` preserves the existing schema, book ID, language, source URL and bilingual table of contents. This is an explicit editorial input copied from the already authored reader, **not** navigation newly inferred from the XML. The source text itself is reconstructed independently from the XML; it is not copied from the saved JSON.

The recipe reads each DjVu OBJECT's `usemap` suffix as its source leaf identifier, rather than using the object's array position. It selects leaves 7 through 550 and omits the text-empty leaves 8 and 544. Within each page, WORD values are stripped, joined with spaces and normalized for horizontal whitespace; LINE breaks and blank lines between PARAGRAPH elements are retained. It preserves OCR spelling, punctuation and marginalia. Printed page labels come from scandata, except the explicit front-matter labels v–xii at leaves 9–16 and page 1 at leaf 17. The bilingual TOC and those page-label decisions are authoring metadata, not claims that every label was automatically supplied by the archive.

The two public XMLs plus the retained framing file and verification script make this reconstruction repeatable outside the current workstation while the pinned source bytes remain obtainable. The script verifies all input hashes before comparing the result. This establishes repeatability of the recorded transformation; it does not establish recovery of the original script, integrate CI, proofread every OCR word, or validate James's historical claims.

Run from the repository root after placing the two XML files in a source directory:

```sh
python3 -B evidence/mind-integration/james-provenance/verify-james-reconstruction.py \
  --source-dir /tmp/glp-mind-library-sources-20261129 \
  --target psychology/library/texts/james-1902.json \
  --report /tmp/james-reproduction-check.json
```

## External scan-link verification

The stored `leaf` values are correct source scanner identifiers. The former renderer's `/page/n{leaf}/mode/1up` links used a different provider coordinate system: Internet Archive's `nN` token is a zero-based flattened display index. Source leaf 0 is excluded from access formats, so all 542 imported source leaves currently have display index `leaf - 1`.

The currently served provider code explicitly supports `/page/leafN/mode/1up`. It resolves that token through `leafNumToIndex`. This directly addresses the stored source identifier and avoids assuming a display-index offset. Root owns the renderer correction; no runtime change was made by this follow-up.

| Stored source leaf | Intended book page | Correct display index | Former n-token selected | Direct leaf link |
| --- | --- | --- | --- | --- |
| 17 | 1, Lecture I opening | 16 | leaf 18 / page 2 | https://archive.org/details/varietiesofrelig00jameuoft/page/leaf17/mode/1up |
| 275 | 259, Saintliness opening | 274 | leaf 276 / page 260 | https://archive.org/details/varietiesofrelig00jameuoft/page/leaf275/mode/1up |
| 550 | 534, final index page | 549 | leaf 551, no book page label | https://archive.org/details/varietiesofrelig00jameuoft/page/leaf550/mode/1up |

All six old/new details URLs returned HTTP 200. The three target image URLs also returned HTTP 200. The images were inspected directly: leaf 17 shows the opening of Lecture I, leaf 275 shows the opening of Saintliness, and leaf 550 visibly prints index page 534. The opening-page numerals 1 and 259 are not visibly printed on those images; they are identified by the source sequence/provider page metadata. The leaf 275 marginal note is visible and explains its imperfect OCR transcription.

`provider-evidence.json` records the provider data and runtime URLs, response hashes, parser semantics and mapping observations. `deep-link-http-check.json` records the six details responses; `image-witnesses.json` records the three exact image URLs, hashes and byte sizes. All 542 stored leaf identifiers were found in the live provider page data. Only the three supplied image witnesses were visually reviewed in this follow-up.

This was public HTTP/data/code inspection and direct image review, without an account, private session or rendered external browser click-through. HTTP success alone was not treated as proof of the destination page; the destination was resolved using the provider's actual parser and page data. The full BookReader JavaScript bundle and large raw provider responses were removed from this evidence directory; their URLs, hashes and concise factual observations remain. No copyrighted code bundle is included in the proposed evidence receipt.
