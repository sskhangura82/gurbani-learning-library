# Independent Claude technical review

The exact reviewed code manifest is technical-complete-snapshot.json. Content was reviewed separately. Follow-up corrections and their review are recorded separately.

## Scope examined

Static reading only — `Read`/`Grep`/`Glob`. No execution, no browsers, no network, no edits. I read the two review documents, `technical-review-manifest.json`, and then inspected the implementation directly:

- **Generators / tooling:** `tools/build-mind-courses.py`, `tools/mind-course-inventory.mjs`, `tools/build-offline.mjs`, `tools/package-device-preview.py`, `tools/preview/appearance_overlay.py`, `tools/preview/appearance.js`, `tools/script-integrity/policy.mjs`, `tools/build-psychology-room.py` (relevant parts), `tools/mind-integration-inventory.mjs`.
- **Scopes/tests:** `tests/helpers/mind-course-scope.mjs`, `tests/helpers/mind-integration-scope.mjs`, `tests/helpers/psychology-room-scope.mjs`, `tests/mind-courses.mjs`, `tests/mind-courses-browser.mjs`, `tests/mind-integration-preservation.mjs`, `tests/integration-preservation.mjs`, `tests/psychology-room.mjs`, `tests/service-worker.mjs`, `tests/library-script-integrity.mjs`, `tests/library-script-integrity-offline.mjs`, `tests/private-offline-boundary.mjs`, `tests/preview-appearance.mjs`, `tests/preview-package.py`, `tests/psychology-preview-browser.mjs`, `tests/fixtures/mind-course-tool-digests.json`, `tests/verify.mjs`.
- **Artifacts:** `sw.js` header, `psychology/courses/course.css`, `psychology/room.css`, `psychology/room.js`, `psychology/index.html` entrance links, one full generated PA module page (`bk-trauma-01-pa.html`), the 157-file `psychology/courses/` tree, `.github/workflows/psychology-room-qa.yml` and `device-preview-package-qa.yml`.

**Limitations.** I did not run anything, so numeric claims that depend on git objects or a packaging run (`applicationCount`, the 528-asset parent baseline, `validate_html` totals) are reconciled arithmetically against the closed inventories, not observed. I did not read the three `psychology/courses/content/*.json` lanes in full, nor the other 151 generated pages — I read one representative PA page end-to-end and reasoned about the rest from the generator. Source content, AA/book/clinical material and Punjabi fluency are explicitly out of scope and not approved here. This is an AI code review, not clinical, fluent-Punjabi, or release acceptance.

One snapshot artifact worth stating: `initial-review.md`, `technical-review-manifest.json` and `technical-review.diff` sit untracked at the worktree root and are not in `.gitignore`, so `mindCourseScope()` run *in this directory* would fail `mind-course-scope.mjs:47` on undeclared application additions. That is the review harness, not a product defect — and it is incidental evidence that the inventory guard is strict.

---

## No definite blocker remains

All six B-findings and all six S-findings from `initial-review.md` are genuinely corrected in code, not just in prose. Verified individually:

| Finding | Where it is actually fixed | How I confirmed it bites |
|---|---|---|
| B1 | `tests/service-worker.mjs:1,110` imports `COURSE_ASSETS` and appends it to `requiredAssets` | `:114` `deepEqual` against `EXPECTED` keys, `:119-121` per-asset byte hash, `:136-137` per-URL cached-body check — an inventory count alone could not pass |
| B2 | `tests/library-script-integrity-offline.mjs:13,26` | `additions` now carries all 153 before the real-browser upgrade fixture |
| B3 | `tests/preview-appearance.mjs:102-104` splits the populations; `:203-206` asserts 158 / 6 / 152; `:200` asserts 565; `:47,189` assert 566 | Python `:68-101` runs `pack.overlay_html` over **every** real page, asserts `script-src` is exactly `['sha384-…']` (`:77`), that no other directive moved (`:84`), that the shared script is the *first* script and follows the CSP (`:91-93`), and that `pin_local_scripts` produces a matching SRI (`:99-101`) |
| B4 | `tests/preview-package.py:50` includes `mind-course-inventory.mjs` | satisfies both `package-device-preview.py:373` (digest) and `:375-378` (`node -e` import with `cwd=source`) |
| B5 | `tests/psychology-room.mjs:191` now expects `/psychology\/room\.css exact current parent application bytes/` | matches the message that the parent freeze at `mind-course-scope.mjs:66` actually raises, and that check precedes `:80`/`:95` |
| B6 | `tests/helpers/mind-course-scope.mjs:92` adds `...COURSE_EDITABLE_APPLICATION` to `generated`, so `sw.js` is read through `current()` **and** compared to disk at `:95` | `tests/mind-courses.mjs:123-130` supplies a worker whose `EXPECTED` is key-reversed — behaviourally identical, byte-different; `:128` asserts the bytes really changed, and the rejection is pinned to `/sw\.js exact generator-checked current bytes/`. Ordering holds: `sw.js` is last in `generated`, so the message cannot be satisfied by an earlier entry |
| S1 | `mind-integration-scope.mjs` is down to `parentUnion`/`verifyArchives`/`tree`/`at`/`projectedView` + the two views; `archivedMindIntegrationScope` and `expectedMindBuilder` are gone; the 171-lesson assertion is back at `mind-course-scope.mjs:99` | `mind-integration-preservation.mjs:12-16` no longer imports the dead helper |
| S2 | Each assertion now carries one message: `:66` parent bytes, `:70` inherited tooling, `:80` reviewed tooling, `:82`/`:83`/`:85`/`:90` worker, `:95` disk binding | `mind-integration-preservation.mjs:84-86,113,120-124` now routes each mutation to a *different* regex, so a broken binding can no longer be masked by a digest pin |
| S3 | `package-device-preview.py:569` `courseAppearanceScriptHashAllowances`, separate from `:568` | asserted in `tests/preview-package.py:90-91` against both exact sets |
| S4 | `build-mind-courses.py:36` array cardinality parity inside `bi()`, `:42` Gurmukhi required in every `pa` string, `:118` ≥3000 Gurmukhi chars per module, surfaced in the catalog at `:230` | I enumerated every `bi(` call site — every bilingual array (`orientation`, `prerequisites`, `objectives`, `furtherStudy`, section `paragraphs`, `caseStudy.analysis`, `exercise.instructions`) now goes through `array=True`; negative test at `tests/mind-courses.mjs:133-150` rejects both a missing counterpart and a source id substituted for translation; the "All 70 units are written" claim at `:198` is now substantiated in both lanes |
| S5 | `build-mind-courses.py:62` charset-validates course **and** module ids; `:87` rejects the four reserved anchors; `:63` validates the `AA_CHAPTERS` routing table before `by_id[key]` is used at `:201`; `link()` at `:31` now escapes the generated path | the whole-page link/fragment/duplicate-id/script scan at `tests/mind-courses.mjs:64-99` is a real closed check (`is_relative_to(root)`, `is_file()`, fragment present in the target's ids) |
| S6 | `tests/psychology-preview-browser.mjs:83-103` loads packaged `psychology/courses/aa-core-step-09.html`, asserts exactly one script (`:88`), one toggle (`:89`), the computed background under both OS schemes (`:91` `rgb(10,20,36)`, `:94` `rgb(246,243,235)`), the PA hand-off (`:95-97`) and a native answer reveal (`:98`); `:107` adds three course pages to the 320/390/834 loop | I verified `#0a1424`/`#f6f3eb` against `psychology/room.css:1-2`, and that `tools/preview/appearance.js:28` sets `data-theme`, which is exactly what disarms `course.css:3`'s `:root:not([data-theme])` guard — so the asserted colours prove the reported light-override fix |

Specifically on the items you named:

- **Source HTML is script-free and inputs escaped.** Enforced in four independent places: `mind-course-scope.mjs:60-62` (zero `<script`, exact CSP, no embeds/inputs/`on*`), `tools/script-integrity/policy.mjs:354` (152 pages declared with `scripts:[]` — the policy is extended, not weakened), `library-script-integrity.mjs:38,52` (now `/gi`), and the HTMLParser scan at `mind-courses.mjs:86`. The representative PA page confirms `script-src 'none'`, `connect-src 'none'`, `form-action 'none'`, `referrer no-referrer`, no iframe/audio/video/input/form.
- **Closed inventory and source attribution are real.** `build-mind-courses.py:59-62` pins course order and exactly 70 unique ids; `:69-72` requires a unique ledger with `id/title/url/kind/access/supports` and an `https` link-out with no embedded credentials; `:90-91` requires every section to be source-linked or explicitly `original-teaching`; `:106` requires a specific locator; `:229` requires `sorted(outputs) == COURSE_HTML`.
- **`relatedModules` resolve, prerequisites are acyclic.** `:81` (real, distinct, not self) and `tests/mind-courses.mjs:58-62` (correct white/grey/black DFS — `visited` is only set after the subtree completes, so self-prerequisites are caught too).
- **Determinism and no laundering.** `--check` compares all bytes (`:239-242`); `mind-course-scope.mjs:93-101` snapshots every input/output/editable path through the injected view, binds each to `fs` **before and after** running both generators, and re-asserts the generators' own structural counts (152 / 384 / 171 lessons / `languages`).
- **Worker.** `sw.js:2` is a literal `const VERSION="0.39-mind-courses-20261129-1";` — the serialization defect is gone, and `build-offline.mjs:62` now writes `JSON.stringify(COURSE_VERSION)` (also closing the duplicated-literal nit). `COURSE_OFFLINE_ASSETS` reconciles as 528 + 153 = 681 and is pinned by set equality, not a count (`mind-course-scope.mjs:85`, `service-worker.mjs:114`). Behaviour is held byte-identical modulo the two lines (`:82`).
- **Private exclusion.** `build-offline.mjs:53-57` (percent-decoding), `mind-course-scope.mjs:88-89`, `sw.js` runtime bypass (tested with encoded paths at `service-worker.mjs:143-147`), `package-device-preview.py:478`, `preview-package.py:139`, and the three-inventory fixture at `private-offline-boundary.mjs:25`.
- **QA counts.** 681 + 9 `QA_ASSETS` = 690 and 566 staged HTML, asserted at `psychology-preview-browser.mjs:15`; `PAGE_FAMILIES` is 31 literal + 384 − 1 (`psychology/index.html` overlap) + 152 = 566, so every staged page must be classified or `appearance_page` raises — a genuinely closed loop.
- **Tool pins are the reviewed bytes.** All eight digests in `tests/fixtures/mind-course-tool-digests.json` match `technical-review-manifest.json` exactly, and the key set equals `COURSE_EDITABLE_TOOLS + COURSE_NEW_TOOLS` minus `.json` (`mind-course-scope.mjs:79`).
- **Projections cannot bless an injected view.** `psychologyRoomScope` → `mindCommonBaseView` → `projectedView` → `mindIntegrationScope` → `verifiedMindParentScope` → `mindCourseScope(options)`. Every historical view runs the full current-candidate validation first with the *same* injected `readFile`/`listFiles`, and the 528/816 figures at `psychology-room.mjs:175` are the parent's own numbers, taken from `parentTree`/`baseWorker`, not from the candidate. `integration-preservation.mjs:94` now asserts each worker mutation changed bytes, and `:90` uses `COURSE_VERSION`, so that case is no longer a silent no-op.

---

## Should fix

### SF1 — `tools/build-mind-courses.py:127`: the one remaining unescaped interpolation
```python
<a lang="{other}" hreflang="{other}" href="{fn(key,other)}">
```
`fn(key, other)` goes into an HTML attribute raw. Every other interpolation in `shell()` uses `esc()` or a `tr()` literal, and `link()` at `:31` was fixed. It is safe *today* only because `load():62` charset-validates ids in a different function — and `shell()` is additionally called with `'index'`, `'coverage'`, `'sources'`, which never pass through `:62` at all. Make the guarantee local:
```python
href="{esc(fn(key,other))}"
```

### SF2 — `tests/preview-package.py:134` self-compares the receipt; 690/566 are only pinned behind Playwright
```python
self.assertEqual(len(expected), self.receipt["cacheAssetCount"])
```
Both sides come from the same packaging run, so no absolute figure is pinned in the packaging lane. The real 690/566 assertion lives at `psychology-preview-browser.mjs:15`, which needs Chromium and runs in `psychology-room-qa.yml`. If that browser job is skipped or flakes, `device-preview-package-qa.yml` would accept a package with a wrong asset or page count. Add to `test_cache_and_script_pins_cover_final_staged_bytes`:
```python
self.assertEqual(self.receipt["cacheAssetCount"], 690)
self.assertEqual(self.receipt["validation"]["htmlPages"], 566)
```

### SF3 — `psychology/courses/course.css:3` gives the shipped release a second, divergent light theme
```css
@media(prefers-color-scheme:light){:root:not([data-theme]){--bg:#f6f8f5;…--gold:#23644e;…}}
```
`psychology/room.css` has **no** `prefers-color-scheme` block, and `psychology/room.js:10` defaults to `'night'`. So in the real (script-free) release a light-OS reader clicking "Open the learning courses" leaves a dark `psychology/index.html` and lands on a light course page — and the light palette is not the room's day palette (`room.css:2` `--bg:#f6f3eb`, `--gold:#72531b`). The default *and* the colours diverge. No test covers this: `mind-courses-browser.mjs:64-70` iterates `['light','dark']` but asserts only horizontal overflow, and the packaged assertions at `psychology-preview-browser.mjs:91,94` bypass the rule entirely because `appearance.js:28` always sets `data-theme`.

Pick one and assert it: either drop the media block so course pages inherit the room's dark default, or keep OS-following but copy `room.css:2`'s day values verbatim. Then add, inside the existing light/dark loop in `mind-courses-browser.mjs:64-70`:
```js
assert.equal(await page.evaluate(()=>getComputedStyle(document.body).backgroundColor),
  scheme==='light'?'rgb(246, 243, 235)':'rgb(10, 20, 36)',scheme+' source palette');
```
(Contrast itself is fine either way — I computed the course light palette: ink 13.9:1, muted 6.9:1, gold 6.6:1 against `#f6f8f5`; dark muted 10.6:1 against `#0a1424`.)

### SF4 — `tools/build-mind-courses.py:178`: two links with the same accessible name, different destinations
Each reading renders the external title link, then `source_links(c,[r['source']],lang)` renders the *same* title again pointing at `sources*.html#…`. In the generated page:
```html
<a href="https://penguinrandomhouse…">The Body Keeps the Score — authorized opening excerpt</a>
…
<p class="source-note">ਸਰੋਤ: <a href="sources-pa.html#books-course-bc-bx-tbks-excerpt">The Body Keeps the Score — authorized opening excerpt</a></p>
```
A screen-reader link list shows two identical names going to different places, in every one of the 152 pages × every reading. Either omit `source_links` inside the `<li>` (the external link already names the source) or give the internal one a distinct label, e.g. `tr(lang,'Source record','ਸਰੋਤ ਰਿਕਾਰਡ')`.

### SF5 — `tools/build-mind-courses.py:158`: the "In this lesson" nav is not the page outline
The contents list emits the section anchors plus `#worked-case`, `#teaching-answers`, `#readings`. Four rendered sections are absent and have no `id` at all: Common misunderstandings (`:167`), the optional exercise (`:170`), Connect the ideas (`:174`) and Related reference lessons (`:183`). On a 1000+-word lesson under `aria-label="On this page"`, that is a materially incomplete in-page navigation, and the fragment scan at `tests/mind-courses.mjs:94` cannot verify anchors that are never created. Give those four sections ids and append them to the `<ol>` in lesson order.

### SF6 — `tests/library-script-integrity.mjs:56`: the title's 563 is never asserted
`:57` only ties `APP_SCRIPT_POLICY` to `expected` as sets, and `:76` pins `total === 448`. Dropping a page from *both* maps keeps this test green; the only real backstop is `refreshAppSRI`'s "Production HTML inventory differs", exercised indirectly at `:155`. Add `assert.equal(Object.keys(expected).length,563);` next to `:57`.

---

## Optional

| # | File:line | Note |
|---|---|---|
| O1 | `tools/mind-course-inventory.mjs:20` | `COURSE_OFFLINE_ASSETS` lacks the `new Set()` dedup that `mind-integration-inventory.mjs:163` uses. A future overlap is *detected* (`mind-course-scope.mjs:85` vs `build-offline.mjs:52`, which does dedup) rather than silently wrong, so this is symmetry only. |
| O2 | `tools/build-mind-courses.py:79` vs `tests/mind-courses.mjs:58` | Prerequisite acyclicity is only a test. The builder would happily emit a cycle; a `require()` in `load()` would give an editorial author a usable error at build time. Same for the reserved-anchor/charset checks, which *were* moved into the builder — this is the one validation left outside it. |
| O3 | `tools/build-mind-courses.py:186` | The PA reference-link swap is `href.endswith('.html')`, so a reference with a fragment (`../aa-01.html#x`) silently links the PA page to the English lesson. Split on `#` first. |
| O4 | `tools/build-mind-courses.py:115,186` | The generator's output depends on which files exist on disk (`is_file()`), so it is deterministic only relative to a fixed tree. Fine here (those paths are parent-frozen), worth a comment. |
| O5 | `tests/helpers/mind-course-scope.mjs:89` | Private-cache guard still doesn't percent-decode, unlike `build-offline.mjs:54`. Defence-in-depth only — `:88` rejects the encoded forms because they are not declared application paths. |
| O6 | `tests/helpers/psychology-room-scope.mjs:5` | `MIND_VERSION` is still imported and unused (the earlier O8). |
| O7 | `tests/mind-courses.mjs:37` | Coverage completeness still counts only `N–M` ranges, so a single-page citation contributes nothing. Conservative (false failures, not false passes). |
| O8 | `tests/psychology-room.mjs:145` | `execFileSync('python3',['tools/build-psychology-room.py','--check'])` without `-B`, unlike `mind-course-scope.mjs:97`. Harmless (the entry script is never byte-compiled, and the workflow sets `PYTHONDONTWRITEBYTECODE`). |
| O9 | `.github/workflows/device-preview-package-qa.yml` | No `setup-python` step, and its `paths:` filter excludes `psychology/**`, `sw.js` and `tools/mind-course-inventory.mjs`. Not a gap in practice: `python3` 3.12 is preinstalled on `ubuntu-24.04`, and `psychology-room-qa.yml` is unfiltered and runs the full packager via `psychology-preview-browser.mjs` on every PR. |
| O10 | `tests/psychology-preview-browser.mjs:39` | Hard-coded `/date=2026-11-27/` will break when a newer verified Hukamnama record lands. Pre-existing pattern. |
| O11 | `library-browser`, `knowledge-journey-browser`, `library-script-integrity-browser`, `knowledge-editorial-boundary-browser`, `explore-complete-passages-browser`, `salok-farid-browser`, `source-reader-browser` | Still write outside `evidence/mind-courses/`. The freeze holds (`mind-course-scope.mjs:73-77` only requires parent blobs to be present and identical; `evidence/` is excluded from the inventory check), so this is convention drift. |
| O12 | `mind-courses.mjs:102` / `mind-course-scope.mjs:106` | `applicationCount` (973) is returned but never asserted anywhere. The `deepEqual` at `:47` is the real protection, so this is a free extra pin. |

---

## Bottom line

The six blockers and six should-fix items from the first review are all genuinely corrected, and the three corrections I was asked to scrutinize hold up under inspection: the worker version is a real literal string, `sw.js` is now bound to disk through `COURSE_EDITABLE_APPLICATION` with a negative test that cannot pass vacuously, and `integration-preservation.mjs:90,94` mutates the current version and proves the mutation changed bytes. Preservation (parent application, inherited tooling, every parent `evidence/` blob), the closed 70-unit / 152-page / 153-asset / 681-offline / 690-asset / 566-HTML chain, the script-free source boundary, the hash-only QA CSP matched to its final SRI, and private/on-demand exclusion are all enforced by set equality or byte equality rather than counts.

**No definite blocker remains.** The six should-fix items above are: one escaping gap that is currently covered only by validation in another function (SF1), one test blind spot that leaves 690/566 dependent on the Playwright lane (SF2), one visible light-mode inconsistency in the shipped release with no test coverage (SF3), two accessibility defects in generated markup (SF4, SF5), and one unasserted count (SF6). None of them affects correctness of the generated bytes, privacy, source boundaries, offline behaviour or release preservation.

This review approves no content and no release. Final corrected-content browser and CI gates, clinical review, fluent-Punjabi review and physical-device acceptance remain separate and outstanding.
