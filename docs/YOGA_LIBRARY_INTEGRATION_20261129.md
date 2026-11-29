# Yoga and breathing library integration

Status: builder draft for independent review. No merge, production release or independent approval is implied by this record.

## Why this change exists

Claude's PR #93 supplied a bilingual content packet and standalone reference viewer, but the app could not open the library or select its matching guided practices. This candidate places the corrected content beside the existing breathing room and gives readers a path between a practice, its context, its limitations and related learning.

The content parent is PR #93 at `ab0a0d0ff56dee9a34b38d55da6fc414b2153406`, based on the existing Mind integration. The new work is isolated on `feature/yoga-library-integration-20261129`; it does not integrate the separate full-Granth or later Mind-course branches. The original Claude report remains in `docs/YOGA_PRANAYAMA_LIBRARY_20261129.md` as a historical handoff, not a statement that the source review below was already in that draft.

## Reader experience

`yoga-library.html` has four sections: 31 breathing entries, 31 postures, 16 topics and nine routines. Three breathing entries remain historical descriptions without practice instructions. Sources and book-topic mappings have their own views.

Readers can search in English or Punjabi, choose a category or intensity and filter breathing entries to omit intentional holds. Every practice keeps its caution before its instructions and retains an easier option. Each routine gathers cautions from its components, including nested sequences. Practice, explanation and routine links connect related entries rather than leaving the research in an isolated bibliography.

Nine content cards link to eight existing guided practices: belly breathing, even breathing, longer exhale, box breathing, finding a pace, cyclic sighing, alternate nostrils and humming. A link selects the existing practice and language, then waits for a deliberate start. It adds no new pacer pattern, timed retention, sound or autoplay. Unknown and ambiguous practice selections fall back to the existing initial guide.

The home page, meditation room and breathing guide expose the library. The guide's return link preserves language. The public wellbeing screen contains brief attributed context and citations; it does not import a full comparative religious text or change the encrypted reading room. Naam Simran remains in its existing room. Om is explained in its Hindu/yogic context while the practical default on that card is plain humming; the silent-word card offers a reader-chosen word or counting.

## Evidence and safety corrections

The review was targeted at material claims and integration risks. It was not an independent re-verification of all 40 research references, a full translation certification or clinical clearance for each practice.

1. **One saliva pilot, three reports.** The NGF, protein and cytokine reports refer to one randomized 20-person pilot. [Twal's Methods](https://link.springer.com/article/10.1186/s12906-016-1286-7) explicitly reuses the earlier trial's samples. The three records share `studyGroup: saliva-pilot-nct02108769`. The content distinguishes the combined Om-plus-Thirumoolar intervention from the plain humming and no-hold adaptations. Laboratory changes do not establish clinical benefits.
2. **Holds cannot hide behind a difficulty label.** Six practiced-hold entries carry `hasIntentionalHolds: true`, including stepped, box and 4-7-8 breathing. Those entries require bilingual water cautions. Described-only entries have no steps or guide links. Historical counts are not converted into timer seconds, and the unsubstantiated universal home-safe duration and supervised-fainting exception are removed.
3. **Bandhas are descriptive.** The locks topic no longer gives home instructions or treats pelvic-floor locks as proven protection. The [15-person ultrasound study](https://pubmed.ncbi.nlm.nih.gov/32030027/) studied experienced yoga teachers and did not test prevention of injury or incontinence in self-taught users. Pelvic symptoms now prompt stopping and assessment.
4. **Slow does not mean deep.** The [84-student Marchant comparison](https://link.springer.com/article/10.1007/s10484-025-09688-z) also found mild over-breathing in the six-breaths-per-minute conditions. Relevant cards now advise small, comfortable breaths and returning to normal breathing with symptoms. They do not promise that a slower pace is better.
5. **Whole-program evidence is indirect.** Individual postures and specific breath adaptations say when the cited evidence comes from broader yoga programs or different techniques. Tree and cat-cow do not display a badge implying trials isolated those poses. Absence language is bounded to studies identified for this library.
6. **Routine and overview cautions remain visible.** The morning routine no longer offers vigorous breathing. A cushion or chair adaptation is not presented as automatically removing glaucoma, pregnancy or other concerns. Alternate-nostril guidance explicitly excludes adding holds. Default humming leaves eyes untouched and the nose open.
7. **The drowning source is accurately scoped.** The [CDC case series](https://www.cdc.gov/mmwr/preview/mmwrhtml/mm6419a3.htm) includes several dangerous underwater behaviors, not a single hyperventilation scenario in all 16 cases. It does not establish a safe home hold duration.

## Book coverage remains open

The retained 47 mappings are related-topic companions. They are not a verified recreation of either book's complete method. The first book's full set of 37 exercises, the index term “soft palate” and “Vang” remain pending source pages. Box breathing is explicitly a modern comparison; Crawford's joy theme is not proof that she teaches the named Breath of Joy technique. The Buddhist breathing entry is labelled an introduction, not a complete sixteen-step course.

Source titles and bibliographic identifiers are retained in their original wording, including when the interface is Punjabi. App instructions, cautions, summaries and controls are bilingual. The English/Punjabi script checks cannot establish literary, clinical or theological translation quality.

## Implementation and preservation boundary

The editable JSON moved from `docs/yoga-library/data/` into `practice-data/yoga-library/`. `tools/build-yoga-library.mjs` creates a deterministic local data bundle and updates the page's script-integrity hashes. The page uses no runtime data API, persistence or tracking. Its CSP denies network connections, frames and media. External source citations open only on a reader's choice.

`tools/yoga-integration-inventory.mjs` names the exact additions and inherited navigation/query changes. `tests/helpers/yoga-integration-scope.mjs` checks current candidate bytes before allowing earlier Mind and reader preservation gates to inspect their historical views. Tests reject undeclared app/tool paths, altered inherited source, hidden changes to scripture/private data and modified worker behavior. The candidate worker has a fresh version and a bounded public asset list; private text and full source corpora retain their earlier exclusions.

Updating the scope record is a builder action and is not independent approval. The independent reviewer must compare the new source and tests with the frozen parent and assess the content changes before any merge or release.

## Verification commands

Content and integration:

```bash
node --test tests/yoga-library.mjs
node tools/build-yoga-library.mjs --check
node --test tests/yoga-integration-preservation.mjs tests/mind-integration-preservation.mjs tests/integration-preservation.mjs
node --test tests/breathing-core.mjs tests/gurmat-breath.mjs tests/psychology-room.mjs tests/library-script-integrity.mjs
node tests/service-worker.mjs
```

Browser verification in an isolated local origin, using synthetic state:

```bash
node tests/yoga-library-browser.mjs
node tests/yoga-guide-links-browser.mjs
node tests/breathing-browser.mjs
node tests/library-script-integrity-offline.mjs
```

`CHROMIUM_PATH` may name an installed test browser. Browser reports identify the actual engine and limitations. Desktop Chromium with narrow viewports does not constitute physical iPhone, Safari or VoiceOver acceptance. Reports for this candidate belong under `evidence/yoga-library-integration/`; inherited evidence is preserved.

### Recorded result

The application source at `5a8b50c2c43ce9e474848075527fdd4f09429fa6` passed the following checks. Later evidence commits record the browser results and correct a test assumption; they do not change application behavior.

| Verification | Result |
| --- | --- |
| Bilingual content and mutation contracts | 15 / 15 |
| Integration, preservation, script integrity and inherited content/core tests | 130 / 130 |
| Service-worker simulation assertions | 9 / 9 |
| New library browser scenarios, including all 87 cards in both languages at 320 px | 10 / 10 |
| Guide links, deliberate start, language, and synthetic wake-lock checks | 25 / 25 |
| Existing breathing-room browser regression scenarios | 106 / 106 |
| Actual desktop service-worker and offline browser scenarios | 8 / 8 |
| Packaged-preview compatibility, including English/Punjabi and both saved appearances | 9 / 9 |
| Meditation navigation after the explicit primary-guide selector repair | 16 / 16 |
| Unchanged Salok Mahalla 9 candidate suite after the hosted timeout | 38 / 38 |

Browser runs used Chromium `151.0.7922.34` on the authorized Mac, in fresh test contexts with synthetic state. The new UI was visually inspected in desktop and Punjabi phone-sized screenshots. The offline run exercised rejected corrupt/missing updates, retained prior caches and synthetic learning, explicit activation, and offline Yoga navigation.

The first guide-link run failed because its new test assumed the inherited screen-awake preference was unchecked. The application had always shown that preference checked. The corrected test preserves the preference and measures actual behavior: zero wake-lock requests on link opening and one request after explicit Start, released after Stop. The initial failed report is retained alongside the passing final report. No application change was made to satisfy that correction.

### Continuous checks and preview compatibility

The dedicated `Yoga library and breathing links` workflow checks the exact pull-request head with full history. It verifies deterministic delivery, bilingual content and mutation contracts, complete application preservation, then both focused Yoga browser suites. It retains Yoga evidence even when a check fails.

The first hosted run also exposed integration assumptions outside those new suites. The private-offline test fixture needed the builder's newly imported inventory dependency. The meditation test needed to select the primary breathing-guide link explicitly after the library added a second link to that section. Neither correction changes application behavior or removes an assertion.

The device-preview packager now includes exactly the 11 declared public Yoga assets: 528 inherited source assets become 539, and the nine preview assets bring its cache to 548. The single new HTML page brings the packaged page count to 415. Missing, undeclared and private inventory entries still fail before a partial preview can be emitted. The preview's appearance adapter binds the Yoga stylesheet to its existing digest and changes only how the frozen dark palette follows the preview's saved appearance choice. The original application stylesheet is unchanged.

Initial hosted results and narrowly scoped repairs are retained under `evidence/yoga-library-integration/contracts/`. One hosted Salok Mahalla 9 keyboard Jump timeout did not reproduce in full 38-scenario parent and candidate runs, or a bounded 40-attempt parent probe. The relevant reader/test bytes are identical; no reader, test or workflow change was made without a trace-supported cause. This does not establish a failing baseline. The next hosted run remains its required recheck.

Current hosted outcomes belong to the exact head shown on PR #95; the original builder browser reports retain their own input hashes and are not represented as physical-device acceptance.

## Rollback and review handoff

The parent branch and production deployment have not been changed by this source candidate. Discarding the branch removes the proposed library integration. Do not republish the candidate service worker into a live origin as a rollback experiment.

For review, start with the evidence corrections and book limits, then inspect the actual screen in both languages, the hold filter, nested routine cautions, Om/plain-humming distinction and selected-guide behavior. Review the preservation tests and their mutation controls independently. A physical iPhone acceptance pass and any requested subject-matter or Punjabi review remain separate decisions.
