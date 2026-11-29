# Psychology Room — complete implementation

The founder requested the full room on 28 November 2026. This change starts from the quiet integrated preview at `086c3177d0a448fdb33adab615cfd94f6ff36f57`. The implementation belongs on a draft source branch and the existing isolated QA site. It does not authorize a merge to family production.

## What is included

The room opens at `psychology/index.html` (English) and `psychology/index-pa.html` (Punjabi). Its 61 original lessons each have Simple, More detail and Deeper study sections, a fictional everyday example, voluntary reflection prompts, limitations, primary-source links and connected lessons. All three depths remain readable without JavaScript.

| Area | Lessons | Coverage |
|---|---:|---|
| Recovery and AA | 17 | Overview; all twelve steps; meetings and sponsorship; traditions and anonymity; returning to support; clinical recovery care |
| Understanding the mind | 7 | Clinical psychology; assessment and diagnosis; thought and learning; emotion; ego and defenses; therapies; wider conditions atlas |
| Personality and relationships | 11 | Foundations and diagnostic models; all ten familiar personality-disorder categories |
| Trauma and stress | 5 | Trauma; body and memory; treatment; grounding; relationships |
| Books and thinkers | 9 | Bessel van der Kolk; Brené Brown; Carl Jung; Judith Herman; Viktor Frankl; motivational interviewing; Kristin Neff; Mind Over Mood; Marsha Linehan |
| Practice and reflection | 12 | Defensiveness; shame and guilt; perfectionism; anger; fear; attachment; boundaries and repair; loneliness and grief; craving and control; acceptance and help; compassion; meaning and service |

The three earlier English psychology studies retain their exact bytes and remain linked from the room. New supporting pages provide a source ledger, glossary, room guide and optional reflection space. There are 144 new/generated bilingual HTML routes, including the replaced room index, plus the three preserved older studies.

AA is the opening pathway because the founder's concept starts there. Clinical psychology, research, recovery tradition, author perspectives and original reflection have distinct labels. Cross-connections compare the lenses without claiming that every theory, clinical model or spiritual tradition is equivalent. The Gurbani readers and existing teaching remain separate sources; this build adds no scripture interpretations.

## Content and provenance

The canonical editorial inputs are `psychology/content/clinical.json`, `recovery.json` and `authors.json`. Their source entries identify title, HTTPS URL, material type, date checked and the actual scope inspected. Some book entries are based on official author/publisher descriptions, and some AA entries on indexed official material; they do not claim full-book or full-PDF inspection when that did not occur.

The text is an **AI-assisted editorial draft**, including the Punjabi translation. Software checks, builder peer checks and any actual external model review must be reported separately. Clinical, idiomatic Punjabi and independent content approval are not implied by working software. Each page gives its educational scope and links to the source ledger.

The build contains original explanations and prompts, not copied books, proprietary treatment worksheets, DSM criteria or reproduced AA chapters. Links lead to official sources. It does not diagnose, score personality, recommend medication changes, conduct trauma exposure, interpret recovered memories or claim clinical/spiritual authority.

## Interface and writing behaviour

The design follows the quiet navy/gold entrance. The integrated preview preserves PR #86’s visible collection cards, latest verified reading link and shared appearance. The room’s explicit Day/Night button delegates to that existing appearance preference when the preview controller is present; reflection writing is never stored by it. Six area cards lead to readable directories. Search matches both languages, titles, summaries and tags entirely on the device. Day/night appearance and reading depth are carried in URLs. There is no account, PIN, analytics, tracking pixel, advertisement, streak or score in the room.

The optional reflection page is a scratchpad. Its writing exists only in memory in the open tab. There are no localStorage, sessionStorage, IndexedDB, cookie, service-worker message or network writes from the room's script. A reader can explicitly download a JSON or plain-text file. Import accepts only the bounded reflection schema, rejects unexpected keys and oversized files, and treats every imported string as text. Replacing an existing entry requires an in-page confirmation, and one-step Undo is available. Leaving a changed unsaved entry triggers the browser's standard navigation warning. Downloaded files are not encrypted; the page explains that fact.

JSON round trips retain the entry's original creation date and language, including when it is opened in the other interface language. Edits add an update timestamp. Undo restores this metadata with the writing and prompt; download filenames include a precise timestamp and sequence to distinguish repeat exports. Reading-depth changes update a polite screen-reader status. Source-type labels are displayed in both languages while original English source titles and inspection notes carry their own language attributes. A short urgent-help route appears in the guide and reflection space, with links from the relevant trauma and borderline lessons.

The public service-worker inventory adds the room's static pages, CSS and script. Personal writing and exported files are never cache assets. All prior scripture, private reading assets and learning code remain unchanged. The worker's behaviour stays byte-identical after its version and explicit hash manifest are removed for comparison.

## Build and verification

```sh
python3 tools/build-psychology-room.py
node tools/build-offline.mjs
python3 tools/build-psychology-room.py --check
node --test tests/psychology-room.mjs tests/integration-preservation.mjs
node tools/build-app-bundles.mjs --check
node tools/refresh-app-sri.mjs --check
node tests/psychology-room-browser.mjs
```

`tools/psychology-inventory.mjs` is a closed list of expected lesson IDs and HTML routes. The generator refuses incomplete bilingual fields, absent sources, invalid related links and incomplete inventory. Its check mode does not write. Every room page pins the same small classic script with SHA-384 SRI and a restrictive CSP. No runtime fetch or model call is needed.

`tests/helpers/psychology-room-scope.mjs` validates the actual current amendment, exact old application bytes, bounded new inventory, script pins and all offline hashes before older integration tests may expose frozen historical views. Earlier review records are not re-signed, relabelled or overwritten. The historical integration helper retains its existing 415-file and 139-asset expectations only after this newer amendment passes.

The dedicated browser suite uses a new profile and synthetic writing. It exercises search/empty results, all three depths, language/depth preservation, theme, AA navigation, JSON export/import, invalid and oversized files, replacement/cancel/undo, literal malicious-looking text, absence of persistent state writes, no-JavaScript reading and layouts at 320, 390, 768 and 1280 pixels. Browser screenshots and a report are stored under `evidence/psychology-room/browser/`. This does not establish physical iPhone/iPad, Safari, VoiceOver or qualified content acceptance.

The existing service-worker update suite includes the added public inventory and continues checking failed updates and preserved synthetic learning. Existing source, reader, private-library and module integrity gates remain applicable.

## Isolated preview packaging

`tools/package-device-preview.py` now requires the observed QA predecessor `2b487acee138b6e19634dac7f3924f58f67fc4ec`. It prepares Preview 8 on a separate QA checkout, verifies 61 lessons and 144 generated room pages, preserves all source data and encrypted private content, adds the QA banner/noindex metadata and regenerates the 293-asset preview manifest (284 source assets plus nine preview assets). It refuses the wrong repository, unexpected predecessor or unrecognized dirty output.

The welcome page keeps its established quiet layout and adds a visible Psychology Room entry in the existing discovery list. It does not remove any existing destination. Rollback should restore the complete recorded predecessor runtime in a new commit with a fresh cache version and matching hashes, without force-pushing or clearing device storage.

## Review status

- New editorial text: AI-assisted draft; clinical and Punjabi review pending.
- Existing older study labels: unchanged.
- Builder verification: recorded with exact results in the current delivery report.
- Actual Claude review: the external Claude CLI (Opus 5) reviewed candidate `e607aecbd6435b889a17098dccc39c830db00e34` read-only and returned **pass with non-blocking findings**. Its report and limits are preserved in `evidence/psychology-room/claude-review-e607aec.md` and the companion metadata file. This was a model review, not qualified clinical or Punjabi approval; it did not run tests. Later integration and repairs have separate verification.
- Family production release: not performed by this change.
