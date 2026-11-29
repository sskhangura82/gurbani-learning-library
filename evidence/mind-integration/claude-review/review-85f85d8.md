Write is disabled, as the read-only restriction requires — so here is the review in full.

# Independent AI release review — Mind Room candidate `85f85d8`

**Verdict: three blocking findings.** All three are stale test/CI expectations, not application defects. The authored application code, source bindings and preservation boundary held up under every check I could make from the repository. But **the candidate as committed fails repository CI.**

Nothing was executed and no file was edited. Findings come from reading authored source, generated output, the pinned corpora, and the CI diagnostic logs already in the tree.

## Inspection scope

- `docs/MIND_ROOM_INTEGRATION_20261129.md` (full)
- Generators: `tools/mind_room_pages.py` (full), `tools/build-psychology-room.py` (full), `tools/psychology-inventory.mjs`, `tools/mind-integration-inventory.mjs`
- Boundary: `tests/helpers/mind-integration-scope.mjs` (full), `tests/mind-integration-preservation.mjs` (full), `tests/integration-preservation.mjs` (full), `tests/helpers/integration-scope.mjs` (chaining + `integrationScope`), `tests/helpers/psychology-room-scope.mjs` (full), `tests/helpers/breathing-completion-scope.mjs` (70–194)
- Packaging: `tools/package-device-preview.py` (full), `tools/preview/appearance_overlay.py` (full)
- Tests: `tests/mind-room-browser.mjs` (full), `psychology-room-browser.mjs`, `psychology-preview-browser.mjs`, `preview-package.py`, `preview-appearance.mjs` (relevant regions), `library-script-integrity.mjs` (1–83)
- Runtime: `psychology/room.js` (full), `psychology/room.css` (new rules), `sw.js` (full)
- Content: `connections.json` (all six lessons and bindings), `evidence-history.json` (ledger, `history-william-james` full, `diagnosis-now-next` detail, structure of all seven), `library/catalog.json` (full), `library/texts/james-1902.json` (schema, full TOC, leaf/printedPage mapping, first and last pages)
- Corpora: manifest records for 3FU, 76A, 3GE, E3W, 0RV, 8EC; generated `connection-ego-defenses.html`, `connection-suffering-trauma.html`, `connection-responsibility-repair.html`, `library-james{,-pa}.html`
- `evidence/mind-integration/ci-diagnostics/**`, `.github/workflows/*`, `.gitignore`

## Blocking findings

### B1 — HIGH. Stale SRI pin total; fails CI on the exact candidate
`tests/library-script-integrity.mjs:74` asserts `total === 416`; line 54's description still says "28 prior application pages and 351 added room pages". The page map at line 36 is built from `PSYCHOLOGY_HTML`, now 384 pages (was 352), each carrying one `room.js` pin.

Summing the `expected` map gives 411 pages and **448** pins (64 from the 27 non-generated pages + 384 generated). CI at head `85f85d8` records `not ok 8 … 448 !== 416` (`ci-diagnostics/pr91-20261129T141807Z/script-integrity-contracts.log:49-64`). The literal is unchanged on disk.

Remedy: `416` → `448` at line 74; description `351` → `383` (`psychology/index.html` falls among the 28 prior pages). `baselineUnpinned === 15` at line 75 needs no change — line 60 already excludes every `PSYCHOLOGY_HTML` page.

### B2 — MEDIUM. Appearance counts updated in the module but not its test
`tools/preview/appearance_overlay.py:49` was correctly raised 352 → 384, and the boundary pins that as the only permitted change (`mind-integration-scope.mjs:190-195`). Its consumer was not updated: `tests/preview-appearance.mjs` still expects `382`/`381` at lines **47, 187, 188, 199, 440**.

`PAGE_FAMILIES` is 31 explicit entries plus 384 room pages with `psychology/index.html` overlapping → **414** classified, **413** with a family (Simran the sole `None`). The device-preview job fails in the embedded Python at line 47.

Remedy: 382 → 414 (47, 188, 440 and the 187 description); 381 → 413 (199). Leave the eight frozen transforms, six restricted static pages and the CSP/SRI ordering and refusal tests untouched.

### B3 — MEDIUM. Python bytecode in `tools/` trips the new strict inventory
`mind-integration-scope.mjs:181` asserts the `tools/` inventory exactly, and `.gitignore` contains only `node_modules`, so `git ls-files --others --exclude-standard` surfaces any `__pycache__` entry. `tests/hukamnama-ingest.py` loads `tools/ingest-hukamnama.py` via `importlib … exec_module` (19–22) **without** `sys.dont_write_bytecode = True` — unlike its three siblings (`private-source-import-boundaries.py:12`, `preview-package.py:15`, `shabados-original-importer.py:14`). It writes `tools/__pycache__/ingest-hukamnama.cpython-312.pyc`, which the boundary correctly rejects, failing five downstream tests in `library-script-integrity-inputs.mjs`. `hukamnama-foundation-qa.yml:29` runs `python3` with no `-B` and no env.

Beyond the recorded diagnosis there is a **second producer**: `tests/preview-appearance.mjs:21` spawns `execFileSync('python', ['-c', …])` with no `-B`, and that program `exec_module`s both `appearance_overlay.py` and `package-device-preview.py` (the latter sets `dont_write_bytecode` only inside `main()`, too late when imported). CI hides it because `device-preview-package-qa.yml:17` sets the env at job scope, but a local run poisons `tools/` and `tools/preview/` for any later Mind scope test.

Remedy, most robust first: add `sys.dont_write_bytecode = True` to `tests/hukamnama-ingest.py` before line 19; add `-B` to the `python` call in `preview-appearance.mjs:21`; set `PYTHONDONTWRITEBYTECODE: '1'` at job scope in `hukamnama-foundation-qa.yml`, `psychology-room-qa.yml`, `trusted-library-qa.yml`. Do **not** gitignore `__pycache__/` as the primary fix — that weakens the inventory assertion.

### Documentation consequence
The report's "Validation and review record" does not mention that three suites fail at this commit. It defers to "the accompanying release receipt once complete," so this is an omission rather than a false pass claim — but the receipt must record B1–B3 before publication.

## What held up (verified, not assumed)

**Source binding and full context.** Bindings pin manifest path, 1,116,397 bytes and SHA-256 `04da157b…`; the generator re-hashes actual bytes and re-fingerprints each unit after chunk byte-length and hash verification (`mind_room_pages.py:36-37, 74-87`). I cross-checked all six units against the manifest: 3FU/466, 76A/470, 3GE/1429, E3W/887–888, 0RV/953–954, 8EC/62 — every Ang, unit hash, section and author matches the report's table and the `locator` strings (`sectionOrder` 51 ↔ "Salok Mahalla 9, Salok 51"). The six declared chunk inputs (`c0004, c0025, c0026, c0046, c0050, c0074`) are exactly the chunks those units live in: the closed Gurbani inventory is complete, not approximate. `readerHref` is constrained to a relative local path and the target row must carry the claimed Ang. Rendered output confirms it — the haumai Salok with 3 focus and all 8 context rows; the shared-suffering Salok with 3 closing rows and all 23 rows available.

**Escaping, script and CSP boundaries.** All interpolation goes through `html.escape(..., quote=True)`. No inline `style=` and no second `<script>` exists in any of the 384 pages. The boundary asserts one script tag, the exact current `room.js` SHA-384 pin and one byte-exact CSP per page, with negative tests for a swapped loader and a loosened `connect-src` behind a resealed worker. `room.js` has no storage, network, `innerHTML` or `eval`; reflection import is prototype-, key-, size- and date-validated. The QA overlay injects only external same-origin `qa-appearance.js`, already allowed by `script-src 'self'` — the room's CSP is not relaxed.

**Actual candidate before projection.** `integrationScope` calls `mindCommonBaseView` first; `psychologyRoomScope` *is* `mindCommonBaseView`; `projectedView` validates before returning parent bytes. The anti-laundering is real: generator inputs, outputs, editable files and tools are compared against direct disk reads both before and after `--check` (lines 235–244), so an injected or self-resealed view cannot be blessed, and the negative tests exercise exactly that.

**Closed inventories and worker.** Arithmetic checks out: 61+48+31+18 = 158 retained + 6 + 7 = 171 lessons; 192 ids × 2 = 384 pages; 143 inherited URLs + 386 assets − 1 overlap = 528; 528 + 9 QA assets = the 537 the packaged test asserts. Worker behavior is diffed against base and both parents with version and manifest masked, the version must differ from all three, and every asset hash is bound to a parent blob or disk-generated bytes. Public assets are pattern-excluded from `private-library`, `collections/source-data` and `hukamnama/{events,sources,receipts}`; `sw.js:25` bypasses the cache for the private reader entirely.

**Old records and private data.** `verifyArchives` walks every `evidence/` blob from both parents — reports *and* images — asserting presence and bytes, with mutation and deletion negatives. The encrypted pack, `knowledge/scripture.json`, all 155 chunks and the Simran/Breathing runtime are frozen with explicit mutation tests. New reports land under untracked `evidence/mind-integration/`; parent archives are asserted conflict-free.

**Source vs QA.** The packager never pushes (`PREPARED_NOT_COMMITTED_OR_PUSHED`), requires the QA remote and predecessor `afd924a`, refuses uncommitted publication, and verifies every non-HTML byte equals the source or its one declared transform. Source pages write nothing; only the QA overlay adds the shared appearance preference, which the report discloses.

**Edition and completeness.** `james-1902.json` holds exactly 542 pages and 19 TOC entries (generator requires 19; the browser test compares all 542 transcripts to source). Leaves 7–550 present except 8 and 544, exactly as the provenance states; no empty `text`; `printedPage = leaf − 16` holds throughout (leaf 17 → p. 1, leaf 550 → p. 534), agreeing with the 1902 Longmans collation of xii + 534 pp. Both language variants render all 542 sections, and `.source-transcript` has `white-space: pre-wrap` in the screen stylesheet, so OCR line structure survives. Rights are per-jurisdiction with no worldwide claim; Jung GB is `in-copyright` through 2031 with the text linked not hosted; Freud's button says "Open the 1927 edition catalog" with the un-fetched full text disclosed.

**Educational framing.** Every lesson carries the fictional-example label, a limits section, and the aside naming clinical/Punjabi/editorial review as incomplete. `diagnosis-now-next` separates proposals from standards explicitly ("A proposed revision is not automatically a rule already in force"; "mentioning it in a roadmap does not create an available blood test"). The suffering comparison states the passage "does not establish that everyone has PTSD or that enduring harm is spiritually required," runs no exposure or memory-recovery exercise, and lets the reading stay impersonal. No diagnostic instrument, quiz, score, account or analytics.

**English/Punjabi consistency.** No material asymmetry found. All six connection lessons are 2 simple / 4 detail / 2 study / 3 practice in both languages with matching heading order and parallel hedges; all seven evidence/history lessons are 3 detail / 2 study in both; the James companion matches at 1/3/2/1. Differences I compared line by line are idiomatic phrasing, not changed meaning.

## Non-blocking limitations

1. **The James import is not reproducible from the repo.** No importer is committed and the archive XML files are absent (only their recorded hashes). The text is pinned by its own hash, so "archival OCR, whitespace normalization only" cannot be re-derived by CI or by me. Mitigated by the OCR notice and per-page scan links. Remedy: commit the importer, or record the import as explicitly unreproducible.
2. **Per-page scan deep links are unvalidated arithmetic.** `mind_room_pages.py:188` builds `…/page/n{leaf}/mode/1up` for all 542 pages; nothing asserts that `leaf` matches the provider's 0-based image index, and the browser test forbids external requests, so a systematic off-by-one would pass unnoticed — undercutting the stated mitigation for OCR errors. I could not verify this without fetching the scan. Remedy: hand-check two or three leaves and record it.
3. **Authored focus-group labels are never rendered.** `focusGroups[].label` is bilingual in `connections.json` but `gurbani_panel` ignores it. On `connection-responsibility-repair`, two non-contiguous selections (Rahao, then Pauris 5–6) appear as adjacent blockquotes with no label or elision marker. Presentational — the complete Salok is one click away and the blocks are visually separated.
4. **Offline install payload.** The two James pages add roughly 2.6 MB to the precache, and `sw.js:7` fetches and hashes all 528 assets with unbounded `Promise.all`, all-or-nothing. No byte-budget test exists. Would surface during the outstanding device acceptance.
5. **Conditional outer-boundary chaining.** `breathing-completion-scope.mjs:100` applies the Mind boundary only `if (incomingFiles.includes('psychology/content/connections.json'))`. All current call sites use defaults so the branch is always taken, and the inventory plus worker-version assertions make the skip branch unreachable for the real tree — I could not demonstrate a bypass. Still fragile.
6. **Narrower coverage outside the application.** `application()` excludes `docs/`, `tests/`, `.github/`, and only `tools/` is inventory-checked — which is precisely how B1–B3 reached the candidate.
7. **No generator check that `en`/`pa` structures match.** `load_content` validates `>= 2` blocks per language independently; the boundary checks only truthiness. Today's content is symmetric by authorship, not by constraint.
8. **Minor nits.** `library_page` uses `str()` not `e()` for `edition.year` (ints today, inert); receipt key `psychologyNewLessons: 171` reads as "171 new" beside `psychologyAddedLessons: 13`; the doc spells the Jung translator "Godwyn" while the catalog records the verified title-page "Godwin"; the James companion has no direct link to the local original (footer only); the James screenshot is viewport-only, though the overflow *assertion* covers the whole document at four widths in both appearances.
9. **Not verified and not verifiable by me:** the contents of the three external sources; the 2025 TBKS commentary, the Feb 2026 polyvagal exchange and the Jan/Nov 2026 APA roadmap papers; clinical accuracy; idiomatic Punjabi; Sikh-specialist judgment; physical iPhone/Android/VoiceOver behaviour. The source ledger states its own inspection scope honestly, including where only indexed metadata was available.

## Recommendation

Hold publication until B1–B3 are repaired and the three suites re-run green on a fresh runner with bytecode writes disabled, and until the receipt records the failures and fixes. No application, content, binding or preservation change is indicated. After that the remaining gates are the ones already labelled outstanding: qualified human clinical, Punjabi and Sikh-specialist review, and physical-device acceptance.
