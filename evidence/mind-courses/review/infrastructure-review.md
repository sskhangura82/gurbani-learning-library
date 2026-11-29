# Independent infrastructure review

Read-only Claude review of an isolated partial infrastructure snapshot, before full editorial generation. This is not content or release approval.

Snapshot parent: 51aac12bc667f394d93a22eb3c32dcbd94a8aa94
Tracked-diff SHA-256: 83c53c80ef1e245ced80d47aba5a44ed4344e28b4e226a403ce0b1778aa5276f

Write is disabled in this session, so here is the review inline.

## Scope and limitations

Static reading only (Read/Glob/Grep) — no execution, no network, no edits. Numeric claims that depend on git objects (e.g. `applicationCount` 816) are reasoned, not run. `psychology/courses/` holds only `course.css` and `tools/preview/course-pages.json` is absent; both are expected generator outputs and are **not** treated as defects. **No content approval and no release approval is given or implied.**

---

# Definite blockers

### B1 — `tests/service-worker.mjs` omits the 153 new offline assets
`:107-113` builds `requiredAssets` from `priorAssets` + hand-enumerated groups + `PSYCHOLOGY_ASSETS`, then asserts `deepEqual(Object.keys(expected).sort(), requiredAssets.sort())`. The candidate manifest is `COURSE_OFFLINE_ASSETS` (`tools/build-offline.mjs:45` pushes `COURSE_ASSETS`). `COURSE_ASSETS` is never imported → short by 153 keys; fails at 113, then 118-120 and 136.

**Fix:** import `COURSE_ASSETS` and add a named group `...COURSE_ASSETS.map(n=>'./'+n)`, mirroring the existing `completePsychology` pattern.

### B2 — `tests/library-script-integrity-offline.mjs` has the same gap
`:13` imports only `PSYCHOLOGY_ASSETS`; `:24-41` `additions`; `:143` asserts candidate == `new Set([...prior, ...additions])`. Same 153-key shortfall → check #1 fails. **Fix:** same import + append.

### B3 — `tests/preview-appearance.mjs`: three stale counts
`appearance_overlay.py:52-55` puts the 152 course pages in `PAGE_FAMILIES` with family `psychology-room` (566 total). `566` was updated at lines 47/188/440; these were not:

- **`:102`** (Python) `assert sorted(restricted)==sorted([...6 pages])`. `restricted` (`:67-76`) collects every page where `family is not None` **and** the source CSP blocks scripts. Course pages have `script-src 'none'` + non-null family → all 152 are appended, so it's 158. The `AssertionError` aborts `execFileSync` and the whole file fails at import.
- **`:199`** `filter(Boolean).length, 413` → now 565 (566 − 1 `None` for `simran.html`).
- **`:203`** `restrictedPages.length, 6` → 158.

**Fix:** split the populations — in Python assert `sorted(set(restricted) - set(m.COURSE_PAGES))` equals the 6, and `set(restricted) & set(m.COURSE_PAGES)` equals all `COURSE_PAGES`; print both so the JS side asserts each explicitly instead of one total.

### B4 — `tests/preview-package.py:50-51` doesn't copy `mind-course-inventory.mjs`
The fixture copies only `psychology-inventory.mjs` and `mind-integration-inventory.mjs`. The packager needs the course inventory twice: `package-device-preview.py:373-374` (digest → `FileNotFoundError`) and `:375-378` (`node -e "import './tools/mind-course-inventory.mjs'"` with `cwd=source` → unresolved). `setUpClass` raises; every test errors. **Fix:** add `"mind-course-inventory.mjs"` to the tuple. (`tools/preview/` is already copied wholesale at `:52`.)

### B5 — `tests/psychology-room.mjs:191` expects a message that no longer exists
It injects a changed `psychology/room.css` + resealed worker and expects `/room\.css exact generator-checked current bytes/`. Previously `room.css` was in `MIND_EDITABLE_APPLICATION` and was caught by the disk binding at `mind-integration-scope.mjs:242`, whose message is exactly that. Now `COURSE_EDITABLE_APPLICATION` is only the two index pages + `sw.js`, so `room.css` is caught earlier by the parent freeze at `mind-course-scope.mjs:66` with `'psychology/room.css exact current parent application bytes; exact generator-checked current bytes'`. The regex needs `room.css` *immediately* followed by `exact generator-checked…` → no match → `assert.rejects` fails. That test file was not touched by this candidate.

**Fix:** with S2 applied, relax to `/psychology\/room\.css exact current parent application bytes/` — what the new boundary actually proves.

### B6 — `sw.js` is the one named editable path with no injected-view/disk binding
`mind-course-scope.mjs:92` builds the anti-laundering set as `COURSE_INPUTS + COURSE_OUTPUTS + course.css + COURSE_EDITABLE_TOOLS + COURSE_NEW_TOOLS + 'psychology/index.html' + 'psychology/index-pa.html'`, compared against real `fs` reads at `:95`/`:101`. `sw.js` is skipped by the parent freeze (`:65`, it's in `editableApplication`) **and** absent from that list — so it is only ever read through the injected `current()`. A caller supplying a self-consistent worker (right `COURSE_VERSION`, unchanged behavior, hashes over on-disk asset bytes) is blessed even when the worker on disk is stale. That is exactly the "stale output blessing" the comment at `:94` claims to prevent, on the most security-relevant file.

**Fix:**
```js
const generated=[...COURSE_INPUTS,...COURSE_OUTPUTS,'psychology/courses/course.css',
 ...COURSE_EDITABLE_TOOLS,...COURSE_NEW_TOOLS,...COURSE_EDITABLE_APPLICATION];
```
Safe ordering: the worker assertions (`:81-91`) run before the binding, so the negative tests in `tests/mind-courses.mjs:104-113` and `tests/mind-integration-preservation.mjs:98-115` keep matching their intended messages.

---

# Should fix

### S1 — `archivedMindIntegrationScope` is dead *and* would now fail
Nothing imports it (`mindIntegrationScope` is now just `verifiedMindParentScope`, `:176`); `expectedMindBuilder` is imported-but-unused at `mind-integration-preservation.mjs:12`. If called it fails at `:186` (tool inventory lacks the two new tools), `:185` (app inventory lacks `psychology/courses/*`), and `:199` (`appearance_overlay.py` is no longer "parent with 352→384" — it also gained the `COURSE_PAGES` block). ~140 lines read like live protection but are unreachable. Delete them; keep `parentUnion`, `verifyArchives`, `tree`/`at`, `projectedView`, the two parent views. Accept explicitly what's lost (builder + overlay structural derivations are now digest pins only — intended), but re-add the cheap one: `assert.equal(result.lessons,171)` in `mind-course-scope.mjs:96-100`.

### S2 — Over-stuffed assertion messages make negative tests vacuous
`mind-course-scope.mjs:66`, `:70`, and especially `:80`:
```js
name+' exact reviewed course tooling; exact appearance inventory count update; only the exact reviewed parent additions; exact generator-checked current bytes'
```
So `mind-integration-preservation.mjs:87` (`/exact appearance inventory count update/`), `:114` (`/only the exact reviewed parent additions/`) and `:121`/`:124` (`/exact generator-checked current bytes/`) all pass off the single digest pin. If the reseal binding at `:95` broke, `:121` would still pass via `:80`. Give each check one truthful message; point the three regexes at the protection that actually runs.

### S3 — QA receipt under-reports the hash allowances
`package-device-preview.py:261` extends the hash-only CSP rewrite to `COURSE_PAGES`, but `:568` still records only `sorted(CSP_APPEARANCE_ONLY_PAGES)`. The published `qa-verification.json` claims 6 hash-allowance pages when 158 got one. Add a `courseAppearanceScriptHashAllowances` field and assert it in `tests/preview-package.py`.

### S4 — Bilingual substance is enforced only in English, but the page claims both
`build-mind-courses.py:103` gates on `english_words>=1000`. `bi(..., array=True)` (`:32-38`) only requires a non-empty, non-placeholder list per language; **array length parity is enforced only for section paragraphs** (`:76`) — not `objectives`, `furtherStudy`, `caseStudy.analysis`, or `exercise.instructions`. Yet `coverage_page` (`:180`) renders, in both languages, "All70 units are written; none is a placeholder." A stubbed Punjabi lane passes. Add an optional `match=True` to `bi()` asserting `len(en)==len(pa)` for every array, plus a Gurmukhi-codepoint floor per module (word-regex counting is unreliable for Gurmukhi) surfaced in the catalog.

### S5 — Identifier validation gaps in the renderer
- Only **section** ids are charset-checked (`:74`). Course/module ids become filenames via `fn()` (`:27`) and are interpolated into `href` **unescaped** by `link()` (`:31`) — the only unescaped interpolation in the file. Inventory-frozen today, so defensive; add the same `fullmatch`.
- Section ids aren't checked against the renderer's own reserved anchors (`main`, `worked-case`, `teaching-answers`, `readings`). A collision yields a duplicate `id` and a silently wrong contents link. Caught downstream by `tests/mind-courses.mjs:84`, but a build-time `require()` gives a usable error.
- `AA_CHAPTERS` (`:177`) duplicates 13 module ids; `by_id[key]` (`:183`) raises a bare `KeyError` on drift. Validate in `load()`.

### S6 — No browser coverage of a packaged course page
`preview-appearance.mjs` proves statically that each course page gets `script-src 'sha384-…'` and that `pin_local_scripts` yields a matching `integrity`. But `psychology-preview-browser.mjs:86` visits only `psychology/*`. Course pages are the first pages two levels deep, so `up = "../"*(len(parts)-1)` → `"../../"` (`package-device-preview.py:255`) is newly exercised, and the hash-only CSP relies on CSP3 external-script/SRI matching that previously covered 6 pages and now covers 152. Silent failure = the whole course lane has no appearance script in QA. Add `psychology/courses/index.html` + one `-pa` module page to that loop and assert `[data-preview-appearance-toggle]` = 1, `.glp-qa-banner` = 1, `errors` empty.

---

# Optional refinements

| # | File:line | Note |
|---|---|---|
| O1 | `build-mind-courses.py:180,181,184`; `build-psychology-room.py:222` | Missing space before numerals in **visible** bilingual copy: `All70`/`ਸਾਰੇ70`, `page164`/`ਪੰਨਾ164`, `first164`/`ਪਹਿਲੇ164`, `Steps1–12`/`ਕਦਮ1–12`. Shows on the coverage page and room home. |
| O2 | `package-device-preview.py:2,134,151,297,534` | Mixed labels: "QA10" in messages, "preview 10" in README, `Preview 8 · ` injected into titles, `qa11` in `BRANCH`/`PACKAGE_MARKER`. Also: the new marker makes `guard_output` refuse a non-empty *local* folder from QA10 (Git path unaffected — a clean checkout returns early at `:146`). |
| O3 | `build-offline.mjs:62` | Version literal duplicated; import `COURSE_VERSION` from the inventory it already imports. |
| O4 | `mind-course-scope.mjs:54` | `/<script\b/g` without `i`, where `:60` uses `/gi`. |
| O5 | `mind-course-scope.mjs:89` | Private-cache guard doesn't percent-decode, unlike `build-offline.mjs:54` and `sw.js`. Defence-in-depth only (`:85` catches it). |
| O6 | `build-mind-courses.py:139,151,154,158,164` | `nav.breadcrumbs` lacks `aria-label` (every other nav has one); contents list omits Misunderstandings / Exercise / Connect the ideas / Reference lessons (no `id`s). |
| O7 | `mind-course-scope.mjs:111` | Re-literals the base + two parent SHAs already exported from `mind-integration-scope.mjs` (circular import blocks reuse — move constants to a third module). |
| O8 | `psychology-room-scope.mjs:5` | `MIND_VERSION` imported, unused. |
| O9 | `tests/mind-courses.mjs:50` | `ranges.includes(String(2*i+1))` is substring matching — `bk-trauma-01` passes on a `11–12` range. Parse numbers. |
| O10 | `tests/mind-courses.mjs:36-37` | Counts only `N–M` ranges; a single-page citation contributes nothing, so a correct ledger could fail the 1–164 completeness check. |
| O11 | `mind-course-inventory.mjs:14` | No `./psychology/courses/` directory URL cached (other rooms cache their dir). Harmless — every link is an explicit `.html`. |
| O12 | `tests/preview-appearance.mjs:21` | `execFileSync('python', …)` vs `python3 -B` everywhere else; `device-preview-package-qa.yml` has no `setup-python`. |
| O13 | `library-browser`, `knowledge-journey-browser`, `library-script-integrity-browser`, `knowledge-editorial-boundary-browser`, `explore-complete-passages-browser`, `salok-farid-browser` | Still write outside `evidence/mind-courses/regression/`. All use new or timestamped dirs, so the evidence freeze holds — the convention is just inconsistent. |

---

# Verified sound (not exhaustive)

- **Counts reconcile.** 26+20+24 = 70 unique modules; (3+3+70)×2 = 152 HTML; 153 assets; offline 528+153 = 681; QA 681+9 `QA_ASSETS` = 690 and 566 staged HTML — matching `psychology-preview-browser.mjs:15`. `COURSE_PARENT` is the stated baseline. `library-script-integrity.mjs` 563/448 both reconcile exactly against the updated `expected` map.
- **Ordering is right.** `verifiedMindParentScope` → `mindCourseScope` first; `projectedView`, `integrationScope`, `breathingCompletionScope` (via the `connections.json` sentinel at `breathing-completion-scope.mjs:100`) and the meditation/Farid/read-along layers all project through it, so older layers still verify parent bytes.
- **Preservation.** Inherited application and `tools/` bytes blob-pinned to `51aac12` except the three named paths; every parent `evidence/` blob byte-checked and required present; changed/new tools SHA-256 pinned, fixture key set matches `COURSE_EDITABLE_TOOLS + COURSE_NEW_TOOLS` minus `.json` exactly.
- **Privacy / no runtime JS.** Pages carry `script-src 'none'`, are asserted script-free in three independent places (`mind-course-scope.mjs:58-63`, `policy.mjs:354`, `library-script-integrity.mjs:38`), reject embeds/inputs/`on*`; `mind-courses-browser.mjs` audits zero storage reads/writes, fetch, IndexedDB, beacons, cookies, with keyboard-operable `<details>` answers. No scoring or completion state anywhere.
- **Source-access honesty.** Every ledger entry requires `id/title/url/kind/access/supports` with an explicit `https` link-out (`:60-62`); the coverage page states a listed chapter is an assignment anchor, not a reproduction or inspection claim; no modern book/audio bytes in repo, cache or package.
- **Dependency/copy updates done correctly** where they were done: `private-offline-boundary.mjs:25` copies both inventories; `library-script-integrity.mjs:147` adds `COURSE_ASSETS` to the fixture; `package-device-preview.py:369` adds `course-pages.json`; `policy.mjs:354` adds 152 script-free pages rather than weakening policy. No source mutation by the packager (`:527-532`, temp-dir staging); `routes.json` correctly stays frozen (no consumer).
