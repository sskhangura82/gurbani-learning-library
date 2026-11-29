Write is disabled in this session, so I could not create the plan file; the complete review follows here.

---

# Focused follow-up review — bounded corrections, 2026-11-29

## 1. What I actually inspected

Read-only (`Read`/`Grep`/`Glob`). No execution, no shell, no network, no edits. No hash was recomputed and none is claimed as verified.

- **Prior reviews and responses, in full:** `technical-prior-review.md`, `clinical-prior-review.md`, `books-prior-review.md`, `MIND_COURSES_REVIEW_RESPONSE_2026-11-29.md`; the correction tables in `MIND_CLINICAL_CURRICULUM_MAP_2026-11-29.md` and `MIND_BOOK_COVERAGE_20261129.md`.
- **All three diffs, in full:** `technical-changes.diff`, `clinical-english-changes.diff`, `books-english-changes.diff`.
- **Code, read directly rather than through the diff:** `tools/build-mind-courses.py` (whole file), `tools/mind-course-inventory.mjs`, `tests/helpers/mind-course-scope.mjs`, `tests/mind-courses.mjs`, `tests/mind-courses-browser.mjs`, `tests/library-script-integrity.mjs:1-80`, `tests/fixtures/mind-course-tool-digests.json`, the changed regions of `tests/preview-package.py` and `tests/psychology-room.mjs`, `tools/preview/guide.template`, `psychology/courses/course.css`, and the relevant parts of `tools/build-psychology-room.py` (`urgent_help`, `about_page`, page table) and `tools/package-device-preview.py`.
- **Generated output:** all four supplied pages end to end for structure (`clinical-risk-referral(-pa).html`, `bk-trauma-08(-pa).html`) — contents list, anchors, link names, CSP, script/embed scan.
- **Corrected inputs:** every changed passage in `clinical-course.json` and `books-course.json` plus its Punjabi counterpart; ledger counts; targeted pattern scans.
- **Manifests:** `technical-manifest.json`, `content-manifest.json` cross-checked against the in-tree digest fixture (consistency only, not recomputation).

**Not available in the supplied scope, so not verified:** `psychology/room.css`, `sw.js`, `tools/mind-integration-inventory.mjs`, and 148 of the 152 generated pages. Source/QA suites were not run. AA content, clinical accuracy, Punjabi fluency and physical-device behaviour are not assessed, and no release approval is implied.

---

## 2. Headline

**No definite blocker remains.** Every item the three reviews asked for is genuinely implemented in code and visible in the actual output, not only in prose, and the four declined recommendations are defensible on inspection. I have three concrete should-fix items — one residual of the SF4 fix, one soft coupling in the new help-link wiring, and one untested offline path — plus a short optional list. None of them affects generated-byte correctness, the script-free/CSP boundary, privacy, offline integrity or release preservation.

---

## 3. Technical — SF1–SF6

| | Verified where | Does it bite? |
|---|---|---|
| **SF1** | `build-mind-courses.py:143` — `href="{esc(fn(key,other))}"` | Yes. The guarantee is now local; `shell()` no longer depends on `load():69` charset validation for the three pages (`index`, `coverage`, `sources`) that never pass through it. |
| **SF2** | `tests/preview-package.py:135-136` — `cacheAssetCount == 690`, `validation["htmlPages"] == 566` | Yes, and the key names are real: `package-device-preview.py:572` emits `cacheAssetCount`, `:212` returns `htmlPages`. The self-comparison at `:134` is retained but is no longer the only pin, so 690/566 no longer depend on the Playwright lane (`psychology-preview-browser.mjs:15`). Arithmetic reconciles independently from `mind-course-inventory.mjs:14,20`: 152 HTML + `course.css` = 153; 528 + 153 = 681; +9 QA = 690. |
| **SF3** | `course.css:3` light fallback is now `--bg:#f6f3eb --panel:#fffdf7 --raised:#ede8dd --ink:#17253a --muted:#46566b --gold:#72531b --line:#c6bfae --focus:#005d83 --danger:#972c21 --shadow:…`, replacing the divergent `#f6f8f5/#23644e` set; `tests/mind-courses-browser.mjs:68` asserts the computed body background inside the existing light/dark × 320/390/1280 loop | Yes, and it is a real computed assertion on a script-free page (no `data-theme`, so `:root:not([data-theme])` applies). The two values asserted — `rgb(246,243,235)` / `rgb(10,20,36)` — are the same pair `psychology-preview-browser.mjs:91,94` asserts under *explicit* Day/Amrit themes, so the source and packaged lanes now agree on the same colours. That is the strongest available confirmation that the Day `--bg` was copied exactly (see optional item O1 for the tokens that are still unasserted). |
| **SF4** | `build-mind-courses.py:199` — `Source access record: <span lang="en">Title</span>`, confirmed in output: `clinical-risk-referral.html` renders five such links | Yes for the pair the prior review named: inside each reading `<li>` the two links no longer share an accessible name. **A same-class residual remains elsewhere on the page — should-fix 1.** |
| **SF5** | `build-mind-courses.py:171-179`; reserved set extended at `:94` | Yes, and the reserved list is now *exactly complete*: the generated non-section ids are `main`, `course-objectives`, `worked-case`, `course-misunderstandings`, `course-exercise`, `teaching-answers`, `course-connections`, `readings`, `course-related`, `course-references` — all ten are rejected as section ids. Output confirms it: `clinical-risk-referral.html` has 16 contents entries against 17 ids (the 17th is `main`), zero duplicates, contents order identical to render order, conditional `course-related`/`course-references` entries only when the section exists, and the PA page is exactly parallel. `tests/mind-courses.mjs:87-94` resolves every fragment against the target's real ids, so each new anchor is enforced, not just emitted. |
| **SF6** | `tests/library-script-integrity.mjs:58` — `assert.equal(Object.keys(expected).length,563)` | Yes. The count reconciles from the file itself: 27 literal entries + `PSYCHOLOGY_HTML` (384) + `COURSE_HTML` (152) = 563. Dropping a page from both maps now fails, instead of relying on `refreshAppSRI`'s inventory message. |

### The additional small changes

- **Bilingual urgent-help route.** `help_link()` (`:34-35`) is injected into the top nav of every generated page (`:143`) and into the `help-now` section body (`:185`). Confirmed in output: `../about.html#urgent-help` / `../about-pa.html#urgent-help` in both nav and body, with matching labels. I verified the **destination** independently from the frozen room generator rather than taking the response's word for it: `build-psychology-room.py:209` emits `<aside class="editorial" id="urgent-help">` with locale-neutral emergency wording in both languages and **no hotline number**, and `:345` places it inside `about_page`, which is a generated room page (`:359`). `build-psychology-room.py:274` shows the inherited `pd-borderline`/`safety-grounding`/`understanding-trauma` pages already use the same target — so the course now follows an existing room convention rather than inventing a route. The anchor's existence is additionally enforced by the link/fragment scan at `tests/mind-courses.mjs:87-94`.
  One accurate note for the record: the destination is a single short aside whose wording is written for the room's reflection page ("Writing here does not alert a clinician or emergency service"), and it covers the immediate-danger case only. The fuller non-emergency route lives in the course's own `help-now` section and course orientation. That division is sensible; the nav link is a supplementary standing route, not the primary content.
- **Reference-link localization.** `reference_href()` (`:29-33`) partitions on `#` first. Verified in output: PA renders `../about-pa.html#urgent-help` with the fragment intact — under the old `href.endswith('.html')` test this specific link would have silently stayed English, so the fix is load-bearing for the very link F2 added.
- **Prerequisite-cycle validation.** `:126-134` is a correct white/grey/black DFS and catches self-prerequisites (`visiting.add` precedes recursion). No `KeyError` risk: `modules` keys equal `all_ids`, and `:86` already rejects unknown prerequisite ids with a clearer message first.
- **Preview 11 labels.** `guide.template:12,100` and `package-device-preview.py:297` all read "Preview 11"; no stale "Preview 8" remains anywhere in the tree. `QA11` appears only in packager docstrings and operator error messages, not reader-facing text. The `plus171` → `plus 171` spacing fix is in.
- **Unused import.** `MIND_VERSION` removed from `psychology-room-scope.mjs:5`; nothing imports it from there (see O2).

### Boundaries

- **Script-free / CSP / privacy intact.** The CSP literal (`:21`) is unchanged, and all four supplied pages carry it byte-identically with zero `<script`, `<iframe`, `<input`, `<form` or `on*` attributes. Enforcement is unchanged and still four-deep: `mind-course-scope.mjs:58-63` (zero scripts, exact CSP, no embeds/inputs per page), `policy.mjs` digest unchanged in the fixture (152 pages still declared `scripts:[]`), `library-script-integrity.mjs:62`, and the HTMLParser scan at `mind-courses.mjs:86`. Every change in this round adds only `<a>`, `<span>` and `id` attributes plus CSS custom properties. All new links are same-origin relative; `mind-courses-browser.mjs:30,79` would fail on any new external request, and the per-page privacy audit (`:33`) is unchanged.
- **No inventory or worker-behaviour change.** `mind-course-inventory.mjs` is untouched: `COURSE_ADDITIONS`, `COURSE_EDITABLE_APPLICATION`, `COURSE_NEW_TOOLS`, `COURSE_EDITABLE_TOOLS` and the 681-asset offline set are as reviewed. Both changed tools (`build-mind-courses.py`, `guide.template`) are inside the declared editable/new sets, so their digest changes are declared rather than silent; all eight digests in `tests/fixtures/mind-course-tool-digests.json` equal the corresponding `technical-manifest.json` entries exactly. `course.css` is a declared addition bound to disk through `mind-course-scope.mjs:92-95` and to the worker manifest through `:86-91`, which is why `sw.js` and the 152 pages are absent from a source-only diff — they are regenerated, and the `worker.behavior` equality assertion at `:82` still pins behaviour and the private-path exclusions.
- **No existing assertion is broken by these changes.** No test counts contents entries or nav links; `getByRole('link',{name:'ਪੰਜਾਬੀ'})` stays unambiguous with the new nav item; `internalLinks > 1000` only grows.

---

## 4. Clinical

**F1 — resolved, in both languages.** `clinical-trauma-care`/`readiness` now carries the safety sentence ("Safety assessment includes direct enquiry about suicidal thoughts and self-harm, with appropriate planning and support when needed; a PTSD label alone does not determine an individual's current risk") plus the pointer to the risk unit, with `cc-nimh-suicide-help` and `cc-nice-selfharm` added to `sourceIds` and `relatedModules: ["clinical-risk-referral"]` added to the unit. I read the Punjabi at `clinical-course.json:5822` — all four moves survive, no method information, no risk score. The secondary DBT item is also done: `clinical-act-dbt`/`treatment-system` now states that suicidal and self-harm behaviors are explicit treatment targets in comprehensive DBT, attributed to the new narrowly scoped `cc-dbt-suicide-targets` record whose `access` explicitly declines effect-size and treatment-management claims.

**F2 — resolved.** Course-level `orientation[0]` is new in both languages (`:28`, `:34`), locale-neutral, emergency-first, no number, and it names the nav route; `referenceLinks` on the risk unit now leads with `../about.html#urgent-help` (label `Finding urgent help` / `ਤੁਰੰਤ ਮਦਦ ਲੱਭੋ`, which matches the renderer's nav label exactly); and the renderer supplies the standing nav link plus the in-body link. The English and Punjabi reference lists in the generated pages differ only by the correct `-pa` localization.

**F3 — resolved, and better than the prior review's suggestion.** `cc-who-private-enquiry` (the family-planning handbook) is gone from the file entirely — zero remaining references, so no dangling `sourceIds`. The claim now rests on `cc-who-violence`, the WHO clinical handbook itself, with direct inspection recorded at printed p.10 (PDF p.18), "enquiry only when the woman is alone", and the scope note retained. `clinical-family-group`/`couples` drops the old id, and the reading locator was re-pointed. Ledger is 76 records (77 − CG78 − family-planning + DBT), which I counted.

**F5 — handled within the constraint that actually applies.** `pd-borderline.html` is parent-frozen (`mind-course-scope.mjs:64-67`), so the 2024 label cannot be edited; the explanation was therefore added to the course side, in the `cc-apa-bpd-guideline` reading purpose of `clinical-personality-formulation` (`:3376-3377`, both languages): "APA's current publication label is 2025; the inherited BPD room page uses the 2024 announcement year. These labels refer to different publication events, not two competing guidelines." I confirmed the explanation and the `../pd-borderline.html` link are in the **same** module (`:3376` and `:3661`), so they render on the same page. Correct call, and effectively the only one available.

**F6 — resolved.** `cc-nice-bpd` (CG78) is removed with zero residual references.

**F7 — partly adopted, correctly scoped.** `cc-apa-ampd` is reclassified `research` with a clarified access note ("Publisher-indexed FOCUS journal-article excerpt… not the DSM manual itself"). The orthographic slip is gone (`ਮਨਾਂ ਕਰਦਾ` returns zero hits). The two stylistic Punjabi items are deliberately unchanged — `ਕਲੀਨੀਸ਼ਨ` still appears 15 times and `ਸ਼ਖ਼ਸੀਅਤ ਬਿਮਾਰੀ` 16 times, i.e. used consistently rather than erratically. Both were raised by the prior review explicitly for a fluent human reviewer and neither changes a safety meaning; leaving them is a reasonable disposition for a review that does not claim Punjabi fluency, and this one does not either.

**F4 — not adopted; I am not reinstating it.** The retained sentence attributes strong recommendations to CPT, EMDR and PE and weaker recommendations to "some other therapies", which is exactly what recommendations 8 and 9 as you describe them support, and the hedge "some other" is not exhaustive. This also matches my own understanding that the class-level "individual, manualized trauma-focused psychotherapy" formulation belongs to the 2017 guideline and that the 2023 update names specific therapies. The prior review itself raised F4 as an unverifiable precision point rather than an error. The authors' position is internally consistent with their declared access and with the `cc-va-ptsd` record, and nothing in the current wording is inaccurate.

Spot-checked and intact: the `help-now` section is still first in the risk unit, the contents entry for it renders in both languages, and the unit's section ids (`help-now`, `suicidal-distress`, `safety-planning`, `safeguarding`, …) are unique and outside the reserved set. Zero Gurmukhi/digit spacing defects remain in `clinical-course.json`.

---

## 5. Books

**Corrected and verified in both languages:** 1 (`bk-brown-daring` coverage note at `:4443-4444` now "Author overview and selected published interview/transcript material"; PA drops `ਅਧਿਕਾਰਤ ਸ਼ੁਰੂਆਤ` and adds "audio not heard" — and the remaining `ਅਧਿਕਾਰਤ ਸ਼ੁਰੂਆਤੀ ਅੰਸ਼` at `:908` is the TBKTS note, which *is* backed by an excerpt record); 2 (`The design has clear limits: a small sample, no sham comparison and short follow-up`; `ਲੇਖਕਾਂ ਨੇ` returns zero hits file-wide); 4 (conditional reading-audit paragraphs in `bk-trauma-02-concept-4` and `bk-trauma-03-concept-6`, phrased as "if a chapter introduces…", plus a `../polyvagal-evidence.html` reference link on both units — an existing, already-reviewed page, and the label "claims, evidence and disagreement" matches how that page actually frames the debate); 5 (phased EMDR structure within `bc-bx-va-emdr`'s rechecked scope, and the in-text source renamed to "The VA National Center for PTSD's overview of guideline-recommended psychotherapies", with the record now stating "This record is not access to the full guideline"); 6 (the four NIMH symptom groups, >1 month, functional disruption and alternative explanations, explicitly "not a screening instrument or a way to diagnose yourself or someone else" — PA at `:944` preserves that negation; this is a description, not a reproduced criteria set); 7 (new orientation bullet, jurisdiction-neutral, no numbers, PA keeps `ਲਾਜ਼ਮੀ ਨਹੀਂ`); 9 (**zero** `[Gurmukhi][digit]` or `[digit][Gurmukhi]` adjacencies remain anywhere in the file); 10 (the gloss is now marked as the course's working gloss to compare against the book); 13 (`Daler` and `ਦਲੇਰ` now appear only in the case study and exercise, never in a section that renders before the case).

**3 — the correction is accurate and the disposition is right.** `bk-jung-individuation-types-concept-4` now reads "groups thinking and feeling as rational functions, and sensation and intuition as irrational functions. Here the technical contrast concerns judgment and perception, not intelligence or personal worth." That teaches the technical meaning, which was the substance of the finding, without asserting the over-strong claim that judging/perceiving belongs only to the later instrument — the PA keeps `rational`/`irrational` in Latin script, consistent with the course's own orientation bullet about technical English terms. `concept-5` still draws the instrument boundary, so the unit's objective is intact. The access note records the specific abstracts rechecked. Agreed that the prior claim was too categorical.

**8 — not adopted; reasonable.** I checked rather than accepting it: the twelve generic ids in the two therapy units (`:8199-8292`, `:8563-8657`) are unique within their module, none collides with the ten reserved page anchors, and each module renders to its own HTML file, so the "combined page" collision the finding posited cannot arise. `build-mind-courses.py:91,93,94` makes any collision or unsafe id a build failure, and `tests/mind-courses.mjs:85` scans every page for duplicate ids. The clinical course uses generic section ids throughout (`help-now`, `substances`, `referral`), so the `<module-id>-concept-N` style is the outlier, not the house convention. Cosmetic.

**11 — not adopted; reasonable.** `Ravi` appears in exactly two modules and `Mina` in exactly two, each confined to that module's case study, analysis and exercise, with no cross-unit reference; the one genuine cross-reference was finding 13 and it is fixed. Each page introduces its character with a full scenario.

**12 — already handled, confirmed in rendered output.** `bk-trauma-08.html` reads "Suggested study time: 55 minutes, plus assigned reading. Take the time you need."

Source ledger still 104 records, with no additions or removals, so no orphan was introduced.

---

## 6. Should fix

### 1. `tools/build-mind-courses.py:150` — the SF4 defect class survives outside the readings list
`source_links()` still names every internal link with the bare source title. On `bk-trauma-08.html` the output contains both:

```html
<a lang="en" href="sources.html#books-course-bc-bx-va-emdr">VA — EMDR for PTSD</a>        <!-- teaching section -->
<li><a href="https://ptsd.va.gov/understand_tx/emdr.asp" rel="noreferrer" lang="en">VA — EMDR for PTSD</a>
```

Two links, one accessible name, two destinations — the same condition SF4 described, at the same scale (any page where a section cites a source that is also an assigned reading, i.e. most of the 152). The enclosing `Sources: ` paragraph arguably satisfies 2.4.4 *in context*, which is why this is low severity rather than a blocker, but a screen-reader link list still shows the duplicate, and the fix the authors applied to the `<li>` pair is one line away from closing this too.
**Remedy:** distinguish the label inside the anchor at `:150`, e.g. append `tr(lang,' — access record',' — ਪਹੁੰਚ ਰਿਕਾਰਡ')` after `esc(sources[i]['title'])`, or reuse the readings form. Either leaves the two internal links to the same target sharing a name, which is fine, and makes the external link's name unique.

### 2. `tools/build-mind-courses.py:185` — the in-body help link is keyed off a literal section id
`('<p>'+help_link(lang)+'</p>' if s['id']=='help-now' else '')`. Nothing — not the builder, not a test — asserts that a `help-now` section exists. If the clinical risk unit's section were renamed in a later editorial pass, the in-body urgent-help link disappears silently and no check fails. The standing nav link survives, which bounds the severity, but this is exactly the half of F2 that was flagged as unfinished the first time.
**Remedy:** in `load()`, `require('help-now' in {s['id'] for s in m['sections']})` for the declared risk module (or drive it off an explicit `helpSection: true` field in the input, which also removes the id coupling), plus one assertion in `tests/mind-courses-browser.mjs` that `#help-now a[href$="#urgent-help"]` exists on `clinical-risk-referral` and its `-pa` page.

### 3. The new standing help route is never exercised offline
`tests/mind-courses-browser.mjs:80-92` registers the worker, goes offline and loads `clinical-risk-referral` — then stops. It never follows `../about.html#urgent-help`, which is the one link on that page whose offline availability matters most. Whether `./psychology/about.html` and `./psychology/about-pa.html` are in the offline cache depends on `MIND_OFFLINE_ASSETS` in `tools/mind-integration-inventory.mjs`, which is not in the supplied tree, so I could not close this. It is very likely fine — `about` is one of the room's 384 generated pages and the 528-asset parent baseline covers the room — but "very likely" is the wrong standard for a distress route in an offline-first app.
**Remedy:** confirm both paths are declared in `MIND_OFFLINE_ASSETS`, and add inside the existing offline block a click on the urgent-help link with an assertion that the page loads and `#urgent-help` is present. Two lines, and it makes the F2 remedy end-to-end.

---

## 7. Optional

| # | Where | Note |
|---|---|---|
| O1 | `psychology/room.css` vs `course.css:3` | Only `--bg` is asserted computationally. `--soft` was in the old light block and is absent from the new one; if the room's Day block defines it, OS-light course pages inherit the dark value, and a typo in `--gold`, `--muted` or `--ink` would also pass today. Note the reasoning cuts both ways: *if* the block was copied exactly, omitting `--soft` reproduces the room's own Day behaviour rather than diverging, which is the stated goal — and the prior review's requested remedy was met verbatim. One `grep -o '\--[a-z]*:[^;]*' psychology/room.css` diff against `course.css:3` closes it; optionally extend `mind-courses-browser.mjs:68` to also assert `color` and the resolved `--gold`. |
| O2 | `tests/helpers/mind-integration-scope.mjs:10,18` | With `psychology-room-scope.mjs` cleaned, `MIND_VERSION` is imported and re-exported with no remaining consumer (`mind-integration-preservation.mjs:17` aliases `COURSE_VERSION` instead). Same class as the O6 just fixed. |
| O3 | `build-mind-courses.py:34` | `referenceLinks` targets get a build-time `require(target.is_file() …)` at `:122-123`; the hard-coded help target does not. Only `tests/mind-courses.mjs:93` enforces it. A matching `require` would give an editorial author the same build-time error. |
| O4 | `build-mind-courses.py` `load()` | No builder check that every ledger record is cited. F6 (CG78) was found by hand in both courses. A two-line `require(cited == set(sources))` per course would make that mechanical and prevent recurrence — worth adding, though if it fails on first run it has found a real orphan I did not re-audit across all 76/104 records. |
| O5 | `clinical-course.json` `cc-who-violence` | `url` is now an IRIS bitstream API path rather than the WHO item landing page. Consistent with the existing `cc-who-cddr` pattern and justified by the page-level access note, but bitstream UUIDs are less durable than the item record and the sources page renders it as a plain titled link with no PDF hint. Consider landing page as `url`, bitstream path inside `access`. |
| O6 | `clinical-personality-formulation` | The 2025/2024 explanation is in the reading purpose; a reader who jumps straight to `#course-references` sees only the link. Optionally repeat the year note in that reference label. |
| O7 | `books-course.json` new `referenceLinks` | The two added entries put `href` before `label`, unlike every sibling. Cosmetic. |
| O8 | `books-course.json` `orientation[4]` | Unlike the clinical course, it does not name the "Finding urgent help" nav route it now sits beside. One clause would make the two courses symmetric. |

---

## 8. Bottom line

All six technical SF items, the six clinical findings in scope and the nine books findings in scope are genuinely corrected in the implementation and visible in the supplied output; the four declined recommendations (clinical F4, books 3's stronger form, books 8 and 11) hold up when checked against the actual code and data rather than taken on assertion. The script-free source boundary, the exact CSP, the closed 70-unit / 152-page / 153-asset / 681-offline / 690-asset / 566-HTML chain, the declared-tool digest set and the parent/worker preservation checks are all unchanged and still enforced by set or byte equality.

**No definite blocker remains.** The three should-fix items are one residual same-name/different-destination pattern in generated markup, one silent-failure coupling in the new help-link wiring, and one untested offline path for that help link.

This review approves no content and no release. Source and QA browser suites were not executed and I make no claim about their results; AA content and its primary text are outside this pass; clinical, fluent-Punjabi and physical-device acceptance remain separate and are not claimed here.
