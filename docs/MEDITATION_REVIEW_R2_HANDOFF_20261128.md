# Meditation and breathing room: review follow-up

Prepared **28 November 2026**. This follow-up implements the five concrete improvements in the user-forwarded review of PR #80. It preserves that reviewed candidate and builds on it in a separate branch.

## Result

The room now starts with substantive Gurbani study; the breathing and attention controls work in English and Punjabi; cyclic sighing is available as a gentle, self-paced introduction; the optional box pattern carries the requested skip-holds wording; and practices come from small validated data files.

The optional **ਵਾਹਿ / ਗੁਰੂ** cue has not been added. The user has not chosen that editorial direction. This open choice does not hold up the other completed work.

The original Simran room, source corpora, existing reader implementation, saved-learning implementation and private collection code remain byte-identical to the reviewed base. Offline update tests preserved synthetic learning records; real user records were not inspected. No merge, deployment or release is performed here.

## Review baseline and scope

- Repository: `sskhangura82/gurbani-learning-library`.
- Reviewed base: PR #80, commit `c21278102b1fa090d7013693211099e7eedde1ea`.
- Follow-up branch: `feature/meditation-gurmat-depth-20261128`.
- Draft PR base branch: `feature/meditation-breathing-room-20261128`.
- PR #78 and its frozen audio work are outside this change.
- Source for the review request: the user's pasted review. The supplied Claude artifact URL was not retrievable; no claim is made to have read the complete external artifact.

Of 370 existing application files, **361 remain byte-identical**. The declared changes are eight existing room/breathing/source files and the generated worker. Nine application assets are added. All pre-existing evidence files, including the PR #80 scope record, remain unchanged.

The exact amendment is recorded in [change-scope.json](../evidence/meditation-review-r2/change-scope.json). The current entire application inventory is checked against the frozen Git base before an older test receives a historical view. The gate rejects additions, deletions, changed source data, altered worker behavior or forged declarations outside this fixed scope. Updating a hash alone cannot authorize those changes.

## 1. Substantive Gurmat teaching

The main room's first substantial card now links to **Breath, Naam and Gurmat**, a script-free bilingual study at `gurmat-breath.html`. Teaching is available immediately. An editorial draft label is transparent about authorship and openness to correction; it is not a specialist-review gate.

| Reading | Context available on the page |
| --- | --- |
| **ਸਾਸਿ ਸਾਸਿ**, Ang 295 | Complete Sukhmani Ashtpadi 24, Pauri 1, with its preceding Salok. |
| **ਸਾਸਿ ਗਿਰਾਸਿ**, Angs 305–306 | The complete Guru Ram Das Salok, including its continuation onto Ang 306. |
| Breath technique without love of Naam, Ang 253 | Complete Baavan Akhri Pauri 16 and preceding Salok, including its challenge to social rank. |
| Forceful practice, love and Shabad, Angs 1042–1043 | The full Maaroo Shabad, not only its often-quoted breath-practice stanza. |
| The opening critique and Rahao, Ang 1343 | The full Prabhati Shabad, with both source rows of the Rahao displayed together. |

These selections retain **115 exact source rows across seven complete groups**. The central Sukhmani selection also agrees with 14 rows in the separate local Sukhmani edition after a documented comparison that removes only pause punctuation; the displayed quotation itself is never normalized.

The exact phrase **ਸਾਸਿ ਗਿਰਾਸਿ** occurs in **23 source rows** in the pinned `shabados-5.0.0-next.0-SGGS-SSA2` edition. The builder verifies that count across all 60,555 rows. The page lists all 23 matches, each linked to its complete owning passage. This is a count of that exact phrase in a named digital edition, not a count of every Gurbani reference to breath.

Gurmukhi quotation is visually separated from original English and Punjabi explanation. The explanations place breath within listening to the Guru, remembrance, love, humility, Sangat and daily conduct. The critique of technique is given its surrounding context. It is not converted into a blanket medical prohibition or a dismissal of every form of yoga.

The Yoga card now points directly to Gurbani's questions about breath practices, love of Naam, ego and learning through the Guru. Classical Yoga retains its own named context. A modern physiological exercise is not presented as proof of Gurmat liberation.

No modern copyrighted translation was copied. Linked commentary includes Prof. Sahib Singh's *Sri Guru Granth Darpan*. Exact original text is extracted from the existing authenticated source chunks; the editorial data does not create a second manually copied scripture corpus.

Full source decisions, identifiers, references and concordance: [GURMAT_BREATH_REVIEW_20261128.md](GURMAT_BREATH_REVIEW_20261128.md).

## 2. Cyclic sighing

The fourth breathing option is a **gentle, self-paced introduction**. It has three visible instructions: a comfortable inhalation, an optional small second sip, and a slow exhalation. Nose-only breathing is also described as an option. The instruction view has no prescribed phase seconds, no moving pacer, no repetition goal and no completion score.

The button advances the instruction being emphasized; it does not measure a breath or tell someone to hold while waiting. The persistent notice says to breathe normally while reading and not hold while waiting to tap. Stop remains reachable on a small phone. All three instructions stay in the page flow, including in reduced-motion and focus views.

The source guide identifies the actual finding from [Yilmaz Balban et al., 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC9873947/): in a small exploratory study of five minutes daily over a month, cyclic sighing improved positive affect more than the mindfulness comparator. That does not establish superiority to every breathing arm, an immediate effect from one sigh, or clinical validation of this app.

The study's full inhalation/exhalation protocol and our gentler comfort adaptation are explicitly distinguished. No four/two/six or other invented timer is attributed to the paper. The research record also notes a later 2026 study with a different protocol, population and comparator; it is not used to imply that this interface has been tested.

Full evidence and implementation boundaries: [MEDITATION_REVIEW_R2_SCIENCE_20261128.md](MEDITATION_REVIEW_R2_SCIENCE_20261128.md).

## 3. Punjabi throughout the new experience

Both the meditation entrance and breathing tool now offer **English / ਪੰਜਾਬੀ**. The selected language covers practice names, descriptions, controls, status messages, comfort notices and source labels. The five attention prompts are available in Punjabi for both Breath and Surroundings anchors.

Changing language ends an active guide and asks for a fresh start. It does not resume a half-finished breathing phase. The choice is passed between the two rooms through an allowlisted URL parameter; it is not saved to storage or an account.

The Gurmat lesson presents substantial Punjabi and English together, with proper language metadata for Gurmukhi text. The source guide includes meaningful Punjabi study and comfort summaries. This is not a claim that every historical page or all external papers in the wider library have been translated.

A final meaning review corrected a narrow translation of “breath control” to include breath practices beyond retention and restored **ਜ਼ੋਰ ਨਾ ਲਗਾਓ।** (“Do not strain”) to the Punjabi box notice.

## 4. Box breathing comfort line

The box card now says:

> Skip the holds if pregnant, with a heart or lung condition, or prone to panic or fainting.

The Punjabi version conveys the same guidance. The warning is included in the actual accessible description when box breathing is selected; it is not announced as though the no-hold default contains holds. The existing **Switch to no holds** control remains available.

The evidence guide describes this as a conservative product choice for a general-use app. [American Heart Association](https://www.heart.org/en/healthy-living/healthy-lifestyle/stress-management) and [British Heart Foundation](https://www.bhf.org.uk/informationsupport/heart-matters-magazine/wellbeing/breathing-exercises) guidance supports relevant caution and stopping when uncomfortable. These sources do not establish a universal contraindication to every brief hold in all listed groups. No new medical approval screen was introduced.

## 5. Data files and extensibility

Practice definitions now live in:

```text
practice-data/breathing/even.json
practice-data/breathing/longer-exhale.json
practice-data/breathing/box.json
practice-data/breathing/cyclic-sigh.json
practice-data/breathing/interface.json
```

Each practice contains bilingual copy, source references, mode, phase or instruction definitions, and explicit adaptations. The deterministic builder validates the schema and produces `js/breathing-practices.js`. The browser loads that generated catalog before the core and controller, with a pinned integrity hash. There is no runtime data request.

The controller constructs its choices from the catalog. Tests remove fallback HTML options and still obtain all four practices. A valid fifth same-mode fixture can be generated without editing the controller. A new interaction mode would still require intentional engine work; JSON is not a route around supported behavior or evidence review.

The Gurmat lesson similarly has an editorial JSON file and deterministic static builder. Its rendered original text continues to come from the authenticated source collection.

## Validation

All listed local checks passed. Browser verification used desktop Chromium 158.0.8127.0. Runtime and source hashes are recorded in the evidence.

| Check | Result |
| --- | ---: |
| Breathing timing, data and mode contracts | 24 passed |
| Gurmat exact text, context, Rahao, routes and concordance contracts | 11 passed |
| Preservation and historical input contracts | 17 passed |
| Script integrity and input mutation contracts | 14 passed* |
| Worker simulations | 9 passed |
| Breathing browser scenarios | 51 passed |
| Attention/meditation browser scenarios | 16 passed |
| Script-disabled Gurmat browser checks | 10 passed |
| Real-worker offline navigation and Punjabi/Gurmat checks | 11 passed |
| Full offline update, corruption rejection and synthetic learning preservation | 7 passed |
| Interactive breathing privacy audits | 49 passed |
| Actual Chromium accessibility descriptions | 7 verified |
| Current HTML script pins | 27 pages / 63 pins |
| Existing bundle reproduction | 5 bundles / 32 inputs, unchanged |

*The 14 script-integrity/input mutation checks preceded the two final static Punjabi wording corrections. Actual current raw bytes, inventory, worker behavior and HTML script pins were checked again afterward. The evidence preserves that distinction. CI runs the gates against the committed candidate; its final status belongs in the draft PR.

The final worker caches **134 assets** and has SHA-256 `c403c75c65542d299ea5931530a55e8c276d10c7721a66c4b98308ab98c8b396`. Its version is `0.33-meditation-gurmat-20261128-1`. Worker behavior outside the version and asset manifest remains byte-identical to PR #80.

The focused browser tests recorded no application runtime errors. Breathing audits recorded no application storage, fetch, IndexedDB, beacon or cookie activity. Saved-learning tests used synthetic fixtures. Screenshots were checked for English/Punjabi readability, 320-pixel controls and overflow.

Evidence summary: [summary.json](../evidence/meditation-review-r2/summary.json).

### Reproduction

```sh
node tools/build-breathing-practices.mjs
node tools/build-gurmat-breath.mjs --check
node --test tests/breathing-core.mjs tests/gurmat-breath.mjs
node --test tests/meditation-preservation.mjs tests/meditation-review-r2-preservation.mjs tests/gurbani-learning-inputs.mjs
node --test tests/library-script-integrity.mjs tests/library-script-integrity-inputs.mjs
node tests/service-worker.mjs
node tools/refresh-app-sri.mjs
node tools/build-app-bundles.mjs
CHROMIUM_PATH=/path/to/chromium node tests/breathing-browser.mjs
CHROMIUM_PATH=/path/to/chromium node tests/meditation-room.mjs
CHROMIUM_PATH=/path/to/chromium node tests/learning-practice-offline.mjs
CHROMIUM_PATH=/path/to/chromium node tests/library-script-integrity-offline.mjs
```

The builders and integrity tools check by default; use their explicit write options only when regenerating intended outputs. The focused CI workflow also runs the existing reader, source, storage and Simran regression suites.

## Remaining acceptance and editorial choice

Physical iPhone/Safari use, human VoiceOver experience, phase-announcement timing and comfort/usability feedback remain unverified. Responsive Chromium screenshots and accessibility-tree inspection are useful evidence, but do not establish those experiences. The app and its cyclic-sigh adaptation have not been clinically validated. Digital source matching is not independent printed collation or a claim of consensus on every interpretive question.

Specialist feedback can refine the live editorial work; it is not a gate withholding the Gurmat lesson. This explicitly supersedes the earlier first-build wording about waiting for review before fuller teaching.

For the still-open Naam cue, the recommendation is an optional **whole-word ਵਾਹਿਗੁਰੂ reminder in the Simran space**, with natural breathing, no split imposed by the app and no timer. If the user prefers the proposed **ਵਾਹਿ / ਗੁਰੂ** cue, it should be identified as an optional practice choice and not presented as a required instruction derived from the selected Gurbani lines. Neither variant has been added in this follow-up; the existing Simran room remains intact.

The next technical acceptance step is review of this separate draft and a real iPhone/VoiceOver pass. Steve retains merge and release authority.
