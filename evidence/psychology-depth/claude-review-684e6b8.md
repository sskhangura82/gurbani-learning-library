# Independent read-only review — Psychology Room expansion

**Candidate reviewed:** `684e6b81e4390626ea43335076e8a64a70af271a` (from `../review-identity.json`; base `558327dfe0d74a2aa3583038d10bcbe8e0d8f75e`, production main `a3476ac4b9be90dde350fb35dd13ce0b672c120d`, publication target "isolated QA preview only").

## Verdict

**Pass with non-blocking findings** for the isolated phone/iPad QA preview. I found no blocker. Content, source honesty, closure of the promised sequences, and the preservation/binding gates all hold up under the inspection I was able to do. Qualified clinical, idiomatic Punjabi and independent editorial approval remain outstanding and are visibly labelled as such; this review does not supply any of them.

## Inspected scope

Read-only, no execution. Documents first (`docs/PSYCHOLOGY_ROOM_EXPANSION_20261128.md`, `..._AA_COVERAGE_...`, `..._BOOK_COVERAGE_...`), then `evidence/psychology-depth/review-map.json` as the index for bounded reads.

**Code/config read in full:** `tools/psychology-inventory.mjs`, `psychology/content/pathways.json`, `tools/build-psychology-room.py`, `psychology/room.js`, the added path CSS in `psychology/room.css` (lines 7, 10–11), `tests/helpers/psychology-room-scope.mjs`, `tests/psychology-room.mjs`, `tests/psychology-preview-browser.mjs`, the check list of `tests/psychology-room-browser.mjs`, and the expansion-relevant parts of `tools/package-device-preview.py` and `tools/preview/appearance_overlay.py`.

**Content sampled in full, both languages:** `aa-concept-03/04/05/12`, `aa-bigbook-00`, `aa-amends-forgiveness-boundaries`, `aa-medication-and-care`; `tbks-06/11/12/15/16/17/19`; `book-brown-dare-to-lead`; `jung-types-limits`; `personality-traits-severity`, `personality-treatment-choices`, `book-dbt-skills-training` — 18 of 97 additions, plus selected source records (`bx-tbks-contents`, `bx-yoga-trial`, `bx-parts-trial`, `bx-neurofeedback-paper`, `bx-brown-lead`, `bx-brown-braving-inventory`, `px-book-dbt`). One generated page (`psychology/aa-bigbook-00.html`) read in full plus targeted greps elsewhere.

### Counts and closure I could confirm statically

- Inventory: 61 + 48 + 31 + 18 = **158**; 176 page keys × 2 languages = **352** routes (`psychology-inventory.mjs:36-38`), matching `catalog.lessonCount`/`pages` assertions and the `appearance_overlay.py:49` hard check on `psychology-pages.json`.
- Paths: 65 / 21 / 23 / 7 / 6 / 12 = **134 guided lessons**; I enumerated every group and each of the 97 additions appears **exactly once** across all six paths (`load_pathways` also enforces this at `build-psychology-room.py:159-161`).
- Formal sequences are complete and in order: Traditions 01–12, Concepts I–XII, Big Book 00–11, `tbks-01…20` grouped 1–3 / 4–6 / 7–10 / 11–12 / 13–20 — consistent with the publisher part boundaries recorded in the book-coverage doc and `bx-tbks-contents`.
- Sources: 302 records across the six lanes (124 existing + 77 + 73 + 28), matching the stated total.
- Cache arithmetic is internally consistent: 492 source assets = 139 inherited ∪ 354 room assets (with `psychology/index.html` shared); QA adds 9 (`QA_ASSETS`) → 501; 379 source HTML + 3 entrances → 382. Both numbers are asserted in `psychology-preview-browser.mjs:15` and `package-device-preview.py:459`.

### Generator, depth and no-JavaScript behaviour

`build-psychology-room.py` escapes all interpolated content via `html.escape(..., quote=True)`; group anchors are validated alphanumeric (`:155`); the `data-source-ref` post-pass correctly rewrites "Source scope" links to `sources.html#<id>` so they resolve without script (verified in the rendered page). The rendered lesson page contains **all three depth sections in the HTML**, so Simple/More detail/Deeper study are fully readable with JavaScript disabled; the print stylesheet even forces hidden panels visible (`room.css:7`). Previous/next links on `aa-bigbook-00.html` resolve to `clinical-recovery-care.html` and `aa-bigbook-01.html`, matching the AA path order.

`room.js` changes are confined to depth propagation/normalisation (`:18`, `:35`, `:40`, `:44`, `:49`). Reflection behaviour is unchanged in substance: no `fetch`/storage/eval, tab-only writing, explicit download, strict import validation with prototype and key allow-listing (`:117-119`).

### Test and packaging gates

The preservation boundary looks intact and not weakened: byte equality for every prior application path except the two declared exceptions, the three original content lanes pinned byte-for-byte to the base commit (`psychology-room-scope.mjs:55-58`), exact SRI recomputed from current `room.js` bytes on all 352 pages, exact single-string CSP equality, service-worker behaviour-diff plus fresh-version requirement, public-asset-only assertion, the full generator input/output view re-bound to disk bytes after `--check` (`:94-103`), and negative mutation tests including the resealed-worker case (`psychology-room.mjs:181-194`). Punjabi gates remain substantive (per-field letter floors, PA/EN ratio, Gurmukhi share, per-block 100-letter floor, distinct depth bodies) with adversarial fixtures for padding, English substitution and English expansion.

Packaging: `PREDECESSOR = 3c7191649319d727cf6266533ad0b4cf56700a70` is pinned and `guard_output` requires the QA clone's HEAD to equal it — re-checked immediately before replacement (`:568`). The tool never pushes and never writes to the source checkout; source main is not a publication target. Component-head ancestry (including the expansion base `558327df`) is required for non-provisional runs. Immutable-byte, declared-overlay and private-asset exclusions are all asserted.

### Content quality

The sampled material is careful and, where I could check it against my own knowledge, accurate: the six General Warranties are all present, in order, as labelled original paraphrase (`recovery-expanded.json:3283-3297`); Decision / Participation / Appeal are explicitly distinguished rather than conflated (`:2262`); ICD-11 severity plus the five trait domains and borderline qualifier are described correctly and kept distinct from DSM-5-TR categories; the 2014 yoga trial (64 women, 10 weeks, health-education comparator) and 2016 neurofeedback study (52 adults, waitlist/usual care) are reported with their limits, as is the VA/DoD 2023 "insufficient evidence" position.

Safety-relevant handling is good: no dosing, taper or home-detox instruction, with withdrawal danger and urgent care stated (`:6020`, `:6094`); amends explicitly subordinated to consent, no-contact requests and safety (`:5341-5343`); no memory-recovery pressure in `tbks-11/12` — the APA caution is presented in both directions; no self-administered EMDR, yoga sequence, breathwork or dissociation induction; no diagnostic questionnaire or type/score output; a dedicated stigma-and-language lesson. The book-companion distinction is preserved in **visible** wording, not only in docs: per-lesson `limits` say the chapter topic was verified and the full chapter was not inspected; the DBT and Brown guides state they are not the workbook, inventory items, scoring or a certified course; the sources page carries the "not a clinical approval, translation review, or claim that every linked book was read in full" notice; every page footer and lesson aside carries the AI-assisted-draft and review-pending label.

## Findings

**1 — Committed browser evidence is incomplete (low, non-blocking).**
`evidence/psychology-depth/preview/report.json` records `status: PASS` with `sourceCommit: 684e6b81…` for the packaged-preview suite — good provenance, and I report it as builder evidence, not my own result. But `evidence/psychology-depth/browser/` contains only `home-phone.png`; the `report.json` that `tests/psychology-room-browser.mjs:9,133` writes is absent. So nothing in the checkout substantiates that the room browser suite (depth, path traversal, reflection round-trip, no-JS access) actually ran at this commit. *Impact:* a reviewer or the founder cannot confirm that run from evidence. *Smallest remedy:* commit `evidence/psychology-depth/browser/report.json`, or say plainly in the expansion delivery record that the suite was run without a retained report.

**2 — Dead appearance-family entry (low, non-blocking).**
`tools/preview/appearance_overlay.py:29` maps `psychology/index.html` to `"collections"`, but line 51 overwrites it with `"psychology-room"` because that page is in `psychology-pages.json`. Harmless today (the preview test confirms one native room control). *Impact:* if the room index ever left the generated inventory, it would silently fall back to a different family and lose its native control, with no assertion failing. *Remedy:* delete line 29, or assert that the override happened.

**3 — Depth parameter leaks onto pages that ignore it (low, cosmetic).**
`room.js:16-19` appends `depth` to every `data-room-link`/`data-language` href whenever a depth param exists, so links to `sources`, `practice`, `glossary`, `about` and `paths` carry `?depth=simple`; with the shared appearance controller active, `applyTheme` also `replaceState`s the parameter into the current URL on load (`:12`). No functional effect — those pages have no depth panels. *Remedy:* restrict the rewrite to targets with depth sections, or accept as-is.

**4 — Two in-body bibliographic/trial claims I could not verify (verification limit, not a defect).**
`personality-expanded.json:1998` states the DBT Skills Training Manual Revised Edition was "published by Guilford in 2025" (registry: ISBN 9781462556359, inspected 2026-11-28) and `books-expanded.json:2626` states "A 2026 trial randomized 60 people with PTSD to the IFS-based PARTS program" (registry: PubMed 41609644). Both are stated honestly with inspection scope, but both postdate my knowledge and I had no network. These are the kind of checkable specifics qualified editorial review should re-confirm before publication; a stale year or mis-stated N would be a visible factual error.

Nit, no action: hardcoded headings emit a bare `&` ("Sources & further reading"). Valid HTML5 and parses correctly.

## What I did not check — be clear about this

- **I ran nothing.** No tests, generator, packager, browser, or live site. Every statement about test behaviour is a reading of the assertions, not a result.
- **No diff against the base commit.** I had no shell/git access, so "gates not weakened" is my judgement of the substance of the *current* assertions and thresholds, not a line-by-line comparison with the first delivery's test files. If you want that specific assurance, diff `tests/` and `tools/` against `558327df`.
- **Corpus:** 18 of 97 new lessons read in full, a handful of 302 source records, 1 of 352 generated pages read in full. No claim about the unread remainder beyond what the generator/validator logic implies.
- **Punjabi:** I read the Gurmukhi fields and confirmed they are present, substantial, topic-parallel and carry the same safety qualifiers as the English. I am not a qualified Punjabi editor and make **no** claim about idiom, register, dialect or terminology choices.
- **Clinical:** spot-checks against my own knowledge only. No qualified clinical review is implied or provided.
- I did not open personal writing, private ciphertext contents, the live QA site, any device, or anything outside this checkout apart from the supplied `review-identity.json`. I could not contact GitHub, so the **remote predecessor `3c719164…` is unverified by me** and must be re-checked by the builder immediately before publishing.

## Remaining acceptance limits

Qualified clinical review, idiomatic Punjabi review and an independent editorial decision are **pending** and visibly labelled in the room (footer, per-lesson aside, about page, `catalog.json` `editorialStatus`, and the receipt's `psychologyContentReview: AI_ASSISTED_DRAFT_QUALIFIED_REVIEW_PENDING`). Physical iPhone/iPad acceptance is recorded as `NOT_RECORDED`. No expansion delivery record exists yet, and no CI run or publication is complete — nothing here should be read as reporting either. My review is one more independent model read; it does not replace those approvals.
