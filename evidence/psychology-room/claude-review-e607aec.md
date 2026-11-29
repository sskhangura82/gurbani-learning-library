Write is disabled in this session, so the report is below rather than in a plan file. This was a read-only review: no edits, nothing published, no tests executed.

---

# Independent review — Psychology Room candidate

**Candidate SHA:** `e607aecbd6435b889a17098dccc39c830db00e34` · branch `feature/psychology-room-complete-20261128` · 2026-11-28
**Reviewer:** Claude CLI (Opus 5), read/grep/glob only inside this checkout.

## Verdict

**Pass with non-blocking findings.**

The room does what the implementation document says. I found no defect that breaks reading, loses a reader's writing without warning, leaves the device, writes persistent storage, renders imported text as markup, diagnoses by checkbox, misattributes a source, or disturbs preserved bytes. The content is genuinely original, the source ledger is unusually honest about what was actually inspected, and the clinical / AA / author / Gurbani distinctions hold up under spot checks at depth.

One finding (F1) I would treat as **required before any exposure beyond this isolated preview**, including family production. It does not block the isolated QA preview.

---

## Findings by severity

### F1 — Medium. No urgent-help pathway anywhere in the room

**Where:** absent from `tools/build-psychology-room.py` — `editorial()` (lines 140-141), `practice_page()` (202-210), `about_page()` (212-225) — and therefore from all 144 pages. Only `pd-borderline`, `pd-antisocial` and `clinical-psychology` mention "emergency help" at all (`psychology/content/clinical.json:1917`, `:1804`, `:1202`), and none names a route.

**Why it matters:** the room teaches alcohol use disorder, trauma, complex PTSD and BPD with explicit self-harm and suicide language, and invites open-ended writing about distress on `practice.html`. The only guidance when writing increases distress is "set it aside and return to ordinary surroundings or suitable support" (`build-psychology-room.py:208`). Every other safety limit in this build is concrete and sourced; this one is the single abstraction.

**Repair:** one bounded block reusing the existing `editorial()` aside pattern on `practice`, `safety-grounding`, `understanding-trauma`, `pd-borderline` and `about`: "If you or someone else is in immediate danger, contact your local emergency number or an official health service now." Link an official international directory rather than guessing a country, added as a normal `sources` entry with `kind`/`checked`/`note` so it carries the same provenance as every other link. Add a `require()` in `build()` asserting the block is present on those five keys so it cannot be silently dropped. Do not hardcode a country-specific number you have not verified.

### F2 — Low/Medium. Punjabi terminology diverges by content lane

**Where:** `psychology/content/*.json`, user-visible on generated pages.

- *clinical*: `ਕਲੀਨਿਕਲ` in `clinical.json` (41×, e.g. `:396`, `:1300`); `ਕਲੀਨੀਕੀ` in `authors.json` (15×, e.g. `:592`, `:2423`); clinician is `ਕਲੀਨਿਸ਼ਨ` at `clinical.json:1863` but `ਕਲੀਨੀਸ਼ਨ` at `authors.json:397`, `:2423`. `recovery.json` avoids the word entirely (`ਮਾਹਿਰ`, `ਡਾਕਟਰੀ`).
- *shadow*: the glossary term is `ਸ਼ੈਡੋ` (`build-psychology-room.py:63`, also `about_page` line 218) but the lesson it links to is titled `ਛਾਇਆ` (`authors.json:543`), whose body leaves `persona`/`shadow`/`individuation` in Latin script (`:586`). Glossary → "ਹੋਰ ਪੜ੍ਹੋ" → a page using a different word for the term just defined.
- *withdrawal*: `ਵਿਡਰਾਅਲ` in `recovery.json:542`, `:2093`, `:2264`; bare Latin `withdrawal`/`detox` in `authors.json:2423`, `:2447`, `:2452`.
- *therapy*: `ਥੈਰੇਪੀ` in the builder chrome vs `ਥੈਰਪੀਆਂ` at `clinical.json:1869`, with `ਮਨੋਚਿਕਿਤਸਾ` in the same paragraph.
- English fictional-example marker is lane-scoped too: "Made-up example" in `recovery.json` + `authors.json` (44 lessons) vs "Invented example" in `clinical.json` (17), and Punjabi alternates `ਬਣਾਈ ਹੋਈ ਮਿਸਾਲ` / `ਬਣਾਈ ਮਿਸਾਲ`.

**Why it matters:** this is the room's own teaching vocabulary, cross-linked from the glossary, and a Punjabi reader meets up to four spellings of one concept. Fixing the mechanical part now reduces the pending Punjabi review to judgement calls. Safety labelling itself is never missing — the builder prepends "A fictional illustration, not a diagnosis." (`:182`) to all 61 examples regardless of marker wording.

**Repair:** pick one term per concept from `GLOSSARY` (`build-psychology-room.py:44-66`), normalise the three lanes, and add a check in `tests/psychology-room.mjs` asserting the disallowed variants never appear in a `pa` field.

### F3 — Low/Medium. The "substantive content" gate is English-only

**Where:** `tests/psychology-room.mjs:25` computes `>=240` words from `lesson[k].en` only. `tests/helpers/psychology-room-scope.mjs:62` checks Punjabi for truthiness and array length. `tests/psychology-room.mjs:33` requires just one Gurmukhi character per field. `build-psychology-room.py:93-97` requires only non-empty after `.strip()`.

**Why it matters:** the room's central claim is three depths *in both languages*, and nothing enforces Punjabi depth — a one-line Punjabi stub per field would pass every gate. In this candidate the Punjabi is real everywhere I sampled, and every single-line `"pa"` value in all three files contains Gurmukhi. But it is consistently a **terser paraphrase**, not a parallel translation: `recovery.json:2437` renders "These can be examined without declaring that the body contains a literal recording of events" as roughly "so the claim that the body holds a full recording is not needed" — defensible, but a shifted proposition.

**Repair:** add a per-language minimum using character count (word splitting is unreliable for Gurmukhi) plus a minimum `pa`/`en` length ratio per field (~0.55) to catch stubs and heavy compression, and record the ratio in the delivery report so the Punjabi review knows where to look first.

### F4 — Low. The preservation gate does not bind the 144 pages to their generator

**Where:** `tests/helpers/psychology-room-scope.mjs:38-78`, consumed by `tests/helpers/integration-scope.mjs:154-156`.

`psychologyRoomScope()` is the gate that must pass before older integration tests may project historical views. For the room it enforces declared inventory (42), byte-exact prior application files (43-45), exact transformed `build-offline.mjs`/`policy.mjs` (46-47), one script tag with the current SRI pin (49-54), catalog agreement (55-60), truthy bilingual fields (61-63), unchanged worker behaviour and fresh version (64-66), and manifest hashes matching current bytes (67-74). It never asserts the 144 pages equal `build-psychology-room.py --check` output — that lives only in `tests/psychology-room.mjs:42`, and `tests/integration-preservation.mjs` does not invoke the generator (grep found no reference to `build-psychology-room` outside `tests/psychology-room.mjs`). Because room files sit in `PSYCHOLOGY_ADDITIONS` (14-17) rather than the byte-pinned `before` set, a later commit can alter room HTML, `room.js` or `room.css` and still satisfy the preservation gate provided the SRI pin is self-consistent, the CSP substring is present and `sw.js` hashes are regenerated. Running the documented sequence in full catches this; running only `integration-preservation.mjs` does not.

Two smaller points in the same helper: line 53 is a substring test (`includes("connect-src 'none'")`) where line 52 asserts an exact full tag — the CSP deserves the same treatment; and line 21's `app()` excludes `.github|docs|evidence|tests|tools`, so this candidate's new `docs/PSYCHOLOGY_ROOM_*.md` are ungated and a future change could add publicly reachable files under `docs/` without tripping the inventory. That is the stated boundary and `package-device-preview.py`'s `included()` keeps `docs/` out of the preview, so there is no preview exposure.

**Repair:** run the generator's `--check` inside `psychologyRoomScope()` (or compare each page to generator output); assert the exact CSP meta string.

### F5 — Low. Reflection export/import drops record metadata; same-day filenames collide

**Where:** `psychology/room.js:84` (`createdAt: new Date().toISOString()`, `language: pa?'pa':'en'`), `:87` (filename is date-only), `:103` (`pending={writing:record.writing,prompt:record.prompt}`).

Import validates `createdAt` and `language` as permitted keys (102) then discards them. Export → import → export rewrites the creation date to now and relabels the record with the *current page's* language, so a Punjabi entry opened on the English page re-exports as `"language":"en"`. For a reader keeping successive files, `createdAt` is the only ordering information and every round trip destroys it. Separately, the filename carries only the date, so a second download the same day depends on browser behaviour (suffix on some, overwrite on others) — a real loss path in an export-only design with no in-page history.

**Repair:** carry the imported `createdAt` through `pending` and re-emit it, adding `updatedAt`; keep the record's `language` rather than the page's; include `HH-MM` or a counter in the filename.

### F6 — Low. Depth switching is silent for assistive technology

**Where:** `psychology/room.js:24-30`. `setDepth` toggles `el.hidden`, sets `aria-current`, and pushes `?depth=…#reading`. Because `pushState` is not a navigation, focus does not move, nothing scrolls, and no live region announces the change — on the room's primary reading control. The search box already does this correctly (`build-psychology-room.py:143`, `role="status" aria-live="polite"`), so the pattern exists.

**Repair:** move focus to the newly shown panel's heading (`tabindex="-1"`), which fixes scroll position too; or write the depth name into a polite status region beside `.depth-nav`.

### F7 — Low. `emotions-regulation` collides visually with the preserved `emotion-regulation` study

**Where:** `tools/psychology-inventory.mjs:5` introduces `emotions-regulation`, generating `psychology/emotions-regulation.html` next to the preserved `psychology/emotion-regulation.html`. Both are linked from the room home page (`build-psychology-room.py:159`). Two filenames differing by one letter in one directory, with different designs, different review labels and different language availability; a mistyped link or stale bookmark lands on the wrong page.

**Repair:** rename the lesson id (`emotion-and-regulation`). One line in `tools/psychology-inventory.mjs`, the `id` plus inbound `related` references in `clinical.json`, and a regeneration; `tests/psychology-room.mjs` validates the link graph afterwards.

### F8 — Low. Hardcoded counts in home-page copy, plus unused parameters

`build-psychology-room.py:153` ("61 bilingual lessons"), `:158` ("Browse all 61 lessons"), `:24` ("nine influential books"), `:25` ("twelve everyday themes") are literals, while the card counts immediately above derive correctly (`count=sum(...)`, line 155). `search(lang,total,directory=False)` (142) uses neither `total` nor `directory`, though both call sites pass a count — suggesting a derivation that was intended then hardcoded. Headline numbers can drift out of agreement with the inventory while the inventory test still passes. **Repair:** interpolate `len(lessons)` and the per-section counts; drop or use the dead parameters.

### F9 — Informational. `<dialog>` has no fallback for non-supporting browsers

`build-psychology-room.py:209` emits `<dialog data-import-dialog>`; `room.css:3` styles `dialog` and `::backdrop` but has no `dialog:not([open]){display:none}`; `room.js:104` calls `showModal()` inside the import `try`. On Safari before 15.4 the replace confirmation renders as permanently visible inline content and `showModal()` throws into the `catch` at 105, so importing over existing writing reports "This file could not be opened" instead of asking. Behaviour stays safe — existing writing is never replaced — but the message is wrong. Theoretical on the stated iPhone/iPad target. **Repair:** one CSS line plus a `typeof dialog.showModal==='function'` guard.

### F10 — Informational. Source `kind` is surfaced as a raw slug, untranslated

`build-psychology-room.py:199` renders `<small>{e(source['kind'])} · {e(source['checked'])}</small>`, producing "official-recovery-guidance · 2026-11-28" on both `sources.html` and `sources-pa.html` (confirmed in the generated `psychology/sources-pa.html`). Lesson kinds get a proper bilingual display map (`KIND`, 27-33); source kinds do not. Source titles are likewise unmarked English on Punjabi pages, though inspection notes are correctly `<p lang="en">` and the ledger preamble says so (196). **Repair:** add a `SOURCE_KIND` bilingual map alongside `KIND`; add `lang="en"` to source title anchors.

### F11 — Informational. No light appearance without JavaScript

`room.css:1-2` fixes dark variables on `:root` with `:root[data-theme="day"]` as the only override, and `room.js:9` sets `data-theme` at runtime, so with JS off `?theme=day` has no effect and a reader whose system is light gets the dark room. **Repair:** `@media (prefers-color-scheme: light){ :root:not([data-theme="night"]){ …day variables… } }`, keeping explicit `?theme=` authoritative. Needs no storage and no script.

### Minor notes, no action implied

- `.chapter-links a[aria-current="page"]` (`room.css:3`) is dead; nothing sets it.
- `restorePrompt` (`room.js:69-74`) removes a stale `[value="imported"]` option only on the no-match branch, so a stale "Saved prompt" entry can survive a later matching import.
- Section pages place `rows()` (`:169`) with no preceding heading, so the lesson list has no accessible name; the home page's copy sits inside a `<details>` with a summary and is fine.
- `tools/preview/routes.json` still lists only the three older studies plus `psychology/index.html`. Nothing reads the file (no consumer found by grep); `tools/preview/guide.template:64,86` was updated correctly.
- `docs/PSYCHOLOGY_ROOM_IMPLEMENTATION_20261128.md:62` says the welcome page "adds a visible Psychology Room entry". True of the preview guide (`guide.template:64`); root `index.html:112` already carried a "Psychology" entry at the base commit and is byte-identical here (`psychology-room-scope.mjs:43-45`). Worth a word in the delivery report so the two statements are not read as one claim.

---

## What held up well (stated because it was specifically asked about)

- **No storage or network from the room.** `room.js` has no `fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource`, `localStorage`, `sessionStorage`, `indexedDB`, `document.cookie`, `eval`, `new Function`, dynamic `import` or `innerHTML=`; `tests/psychology-room.mjs:62` asserts exactly that. Export is a local `Blob` + `createObjectURL` revoked after 30s (`:86-87`). Every page carries `default-src 'none'` with `connect-src/object-src/base-uri/form-action/frame-src 'none'` (`build-psychology-room.py:117`), and no page contains a form, iframe, inline handler, `javascript:` URL or inline `style` (verified by grep across `psychology/*.html`).
- **Imported strings treated as text.** All content insertion goes through `html.escape(..., quote=True)` (`e()`, 69) or `textContent` (`room.js:66,67,72`). The validator (`:102`) rejects arrays, non-plain prototypes, wrong schema, non-string `writing`/`prompt`, >30,000 and >3,000 chars, >200KB files, and any key outside a five-key whitelist — which is also what rejects a JSON `__proto__` key, since `JSON.parse` makes it an own property.
- **Replace confirms; undo restores writing *and* prompt.** Auto-replace only when the textarea is empty (`:104`); otherwise `showModal()`, with cancel clearing `pending` (`:109-110`). The snapshot carries the prompt (`:68`) and `restorePrompt` reconstructs one no longer in the dropdown (`:69-74`) — the fix recorded in the head commit, and it is correct. `beforeunload` guards a dirty entry (`:77`).
- **All three depths readable without JavaScript.** No `hidden` attribute is emitted on panels (verified in `aa-01.html`; the only `hidden` match is the breadcrumb's `aria-hidden`), depth links are real anchors, modifier-clicks pass through (`room.js:34`), and the print stylesheet forces all depths visible (`room.css:7`).
- **Honest evidence and review labels.** The AI-assisted-draft aside is on every page, repeated in the footer; `catalog.json` carries `AI_ASSISTED_DRAFT_CONTENT_REVIEW_PENDING`; the packager records `AI_ASSISTED_DRAFT_QUALIFIED_REVIEW_PENDING` (`package-device-preview.py:323`). Source notes say what was *not* done: "full direct PDF retrieval was not available" (×9), "complete book was not read", "abstract inspected; qualitative study of 215 women", "Historical APA guidance dated 1995 … not treated as a current treatment guideline", and the ICD-11 entry links the official WHO page while disclosing the PDF was read via a third-party mirror (`clinical.json:30-35`).
- **Evidence claims check out where verifiable.** Cochrane 2020 is stated as continuous abstinence at 12 months, RR 1.21, high certainty *for that comparison*, with "this does not mean every meeting is superior, or that AA performs best on every outcome" (`recovery.json:364`). DSM-5-TR's ten categories and three clusters, and ICD-11's severity levels plus five trait domains with the borderline-pattern qualifier, are correct and labelled "dimensions, not five extra diagnoses" (`clinical.json:1286,1292`).
- **No diagnosis by checkbox.** No checkbox input anywhere; the only ordered lists are reflection prompts; all ten PD lessons are prose with explicit insufficiency statements ("Ordinary shyness or one declined invitation is insufficient to establish it", `clinical.json:2176`); criteria are not reproduced and the ledger says so per source.
- **Safety limits are concrete, not decorative.** Withdrawal: "Stopping after prolonged heavy drinking can cause dangerous withdrawal; an app cannot assess that risk or provide a home detox plan" (`recovery.json:2079`), plus `aa-01` limits (`:541`) and `theme-craving-control` (`authors.json:2451`). Amends: do not bypass a no-contact request or legal restriction, no survivor is asked to apologise for being harmed, and apology/restitution/reconciliation stay distinct (`recovery.json:1395,1419,1425`). Memory: "Neither vividness nor a bodily feeling settles that question. This room does not attempt memory recovery, hypnotic exploration or interpretation of sensations as proof of abuse" (`:2429`), and "Read a metaphor as a metaphor" asks which claim "the body keeps the score" is actually making (`:2453`).
- **Lenses stay distinct.** Five labelled kinds surface as a visible tag and hero eyebrow on every lesson; `about_page` blocks 3-5 spell out the differences and state "a psychological ego is not automatically equivalent to haumai, and an AA higher power is not automatically a Gurbani concept … no new spiritual authority or scripture interpretation is claimed" (218-219); the room is "not affiliated with or endorsed by AA" (215); Jung's AA connection is "an influence, not a clinical trial" (`authors.json:578`).
- **Preservation enforced by construction.** Prior bytes compare against base-tree Git blob OIDs, not a checksum file (`psychology-room-scope.mjs:22,43-45`); `tests/psychology-room.mjs:73-75` additionally diffs the three older studies, `study.css`, `knowledge/scripture.json` and `private-library/collection.enc.json` against `git show`; worker behaviour compares after stripping only `VERSION` and `EXPECTED` (`:28,65`); offline assets are asserted to exclude `private-library`, `source-data` and reflection JSON (`:71`); four negative tests cover drift, loader tampering, version reuse and undeclared files (`tests/psychology-room.mjs:78-85`). Nothing re-signs or relabels earlier review records.
- **Arithmetic is self-consistent.** 61 ids (13 AA + 4 recovery + 7 mind + 11 personality + 5 trauma + 9 books + 12 themes); (5 + 6 + 61) × 2 = 144 routes; 144 + css + js = 146, of which `psychology/index.html` was already cached, so 139 + 145 = 284 offline assets, matching `package-device-preview.py:299`, and 284 + 6 QA assets = the 290-asset preview manifest.

---

## Scope actually inspected

Read in full: `docs/PSYCHOLOGY_ROOM_IMPLEMENTATION_20261128.md`, `psychology/room.js`, `psychology/room.css`, `tools/build-psychology-room.py`, `tools/psychology-inventory.mjs`, `tests/helpers/psychology-room-scope.mjs`, `tests/helpers/integration-scope.mjs`, `tests/psychology-room.mjs`, `tests/psychology-room-browser.mjs`.

`tools/package-device-preview.py`: lines 44-118 and 150-279, plus all matches for predecessor, banner, noindex, style, psychology and asset counts — the room-relevant changes, guards and HTML overlay. Not read: its publishing tail and Git-write path beyond the branch/predecessor guards.

Content JSON, full lessons: `aa-overview`, `aa-09`, `clinical-recovery-care`, `body-and-memory`, `pd-borderline`, `author-carl-jung`; all 39 `recovery.json` source entries and the first 8 of `authors.json` and `clinical.json`; the `personality-foundations` DSM/ICD blocks. Across all three files, by pattern: every single-line `"pa"` value checked for Gurmukhi, every withdrawal/detox/crisis/emergency mention, every fictional-example marker, and all Punjabi clinical-terminology variants. Generated HTML: `aa-01.html` and `sources-pa.html` structurally, plus pattern checks for inline styles, script tags, handlers, forms, iframes and checkboxes across all `psychology/*.html`.

## Unverified limits

- **I ran nothing.** No `node --test`, no `build-psychology-room.py --check`, no browser suite, no `git`. Every statement comes from reading files with read/grep/glob, as instructed. I did not confirm the reported static results (61 lessons, 144 routes, 284 assets, 171 pages, 208 pins) — only that those numbers are internally consistent across inventory, builder, catalog, scope helper and packager.
- **Byte-level preservation unverified by me.** The gate compares against base `086c3177d0a448fdb33adab615cfd94f6ff36f57` via Git; I could not run Git, so I did not independently confirm prior bytes are unchanged or that `086c317…` is the direct parent. I also could not confirm whether `tools/package-device-preview.py` existed at the three integration parents — **if it did, `integration-scope.mjs:172-174` ("exact inherited tooling bytes") would apply to this candidate's change to it.** Worth checking before trusting `integration-preservation.mjs` to pass.
- **Rendering, CSP and download behaviour untested here.** Whether `<a download>` to a `blob:` URL is permitted under `default-src 'none'` in every target browser; actual contrast ratios; real overflow at 320px; VoiceOver; and whether `beforeunload` fires as intended — the browser suite does not exercise it, despite the implementation document claiming the standard navigation warning.
- **No qualified approval of any kind.** I am not providing clinical, Punjabi-language or independent editorial approval. Clinical accuracy beyond the few claims I could check against general knowledge (Cochrane RR 1.21, DSM-5-TR structure, ICD-11 domains, naltrexone/acamprosate/disulfiram as FDA-approved AUD medicines) is unverified, and idiomatic Punjabi quality is outside what I can judge — F2 and F3 are mechanical consistency findings, not a translation review.
- Links were not fetched; no source URL was confirmed to resolve or to say what its note claims.
