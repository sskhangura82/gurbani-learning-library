# Farid teaching reader, Saloks 1–64

This builder candidate connects explicitly reviewed educational drafts to the existing Farid source reader. Steve retains merge and release authority. It is not a deployment, a canonical translation, or a record of qualified human approval.

## Exact scope

The final content cutoff is PR #79 at `ae896d59bffe8100ffbe0313f166fa101d62d310`. Review began with Saloks 1–48 at `b4f921085cf5b53785671734d126f11f2c3239ed`; the first three batches did not change when Claude added 49–64. Their review records retain the actual earlier commit. Batch 4 records the later commit. No later batch is discovered or assembled automatically.

| Item | Available in this candidate |
|---|---|
| Original reading | All 130 Saloks, 284 verse occurrences |
| English and Punjabi line explanations | All 141 lines in Saloks 1–64 |
| Whole-passage studies | 64, including vocabulary, named interpretations, care, reflection and teach-back |
| Structural context | Collection title, invocation and all eleven Mahalla headings |
| Pending teaching | Saloks 65–130, with explicit bilingual notices |
| Source selection, original Gurmukhi and source manifest | Exact existing bytes retained |
| Personal learning | Existing edition and local storage identity retained |

The longer authored passages are handled in full: Salok 1 has eight lines; 13 and 49 have three; 16 has four; 52 has five. A two-line assumption must never truncate these passages.

## Review result and editorial decisions

The original PR's technical workflows pass. The independent content review requires explicit amendments before the prose is used as reviewed teaching. The original Claude files and their author-side evidence remain frozen. `editorial-review-*.json` records the findings; `editorial-amendments-*.json` gives exact before/after fields, reasons and source URLs. The assembler verifies the raw draft, review, ledger and reproduced amended-result hashes before producing the separate course asset.

The four ledgers record 215 field replacements across 53 Saloks: 183 teaching-text fields across 45 Saloks and 32 source-list updates. A field replacement often corrects one assertion within a bilingual paragraph; these counts are not counts of distinct interpretive errors. All 141 line explanations and all 64 passage studies were reviewed, including those requiring no change.

The reports under `docs/reviews/` cover every authored line and both teaching languages. The major decisions include:

- **Saloks 7 and 11:** retain genuine Faridkot and Sahib Singh differences, including changed referents in the inward reading and the crop versus branch/body gloss.
- **Saloks 10, 16 and 42:** retain the verse's force while repairing added prose that could make isolation, mistreatment or refusal of care into a spiritual requirement. The original words are not softened or rewritten.
- **Salok 22:** distinguish Sahib Singh's anguish about withholding hospitality, Faridkot's oath-like conditional, and the missed-meeting reading of the other named translations.
- **Salok 32:** show the different attribution witnesses. Sahib Singh points to a related, differently worded passage under `ਮਃ ੧` on Ang 1088. The selected Salok remains unheaded and canonically unassigned. No heading is copied from the parallel into the original source.
- **Salok 37:** identify Faridkot's actual gendered interpretation and distinguish that commentator's application from an assertion that women are inherently harmful.
- **Saloks 43 and 47:** keep lexical gloss, whole-line interpretation and later traditional narrative distinct. The original spacing is preserved where commentaries disagree.
- **Salok 52:** preserve the distinction between the body becoming lean and greed departing. Bodily imagery is not a medical instruction.
- **Saloks 63 and 64:** retain the actual range of Faridkot interpretations, including the positive Guru-led reading in 63, and distinguish reported mortality language from advice to seek or hasten death.

Unsupported scene details, universal claims about medieval listeners, and imprecise Punjabi wording were removed where they changed the teaching. The collection title continues to use neutral association with Sheikh Farid Ji. Named commentators stay named, and an unheaded `ਨਾਨਕ` does not become an automatic author assignment.

Qualified review can improve the work, but it is not a publication gate under the founder's existing direction. The metadata remains honest: no qualified human approval, publication approval or release approval is invented. The shared V2 status `DRAFT_AI_UNREVIEWED` is a legacy field for the absence of qualified human approval; the separate `independentAiReview` field records the actual ChatGPT review and amendments.

## Source and rights evidence

The source pack remains SHA-256 `4141000d0d1b408d277163408d92fa88d530050ad5f89cc1ea1ad0330e01d643`; its manifest remains `f239e62d2e55fb54c060d827f3596b94ca85ccf3833fa4525315684788ac538c`. The source edition and original source release ID are preserved. Teaching has its own identifier, `farid-teaching-001-064-20261128`, and its own runtime seal.

All 141 authored occurrences were compared with the pinned Shabad OS database and their four named commentary assets. Under the declared comparison normalization, 138 original-text mappings match exactly. Three contain only a database U+200D joiner difference: 6.2, 12.1 and 34.2. Normalization is for comparison; it does not modify the selected source.

The reproducible witness is `@shabados/database@5.0.0-next.0`, database SHA-256 `517890c7e7c2f3dcef7f21b51d074a581b8eded4ebe14c504b84ea075ff16aeb`, 151,965,696 bytes. The download helper verifies both the npm package integrity and the exact SQLite member. No package scripts run. The database is not bundled with the app or committed to the repository.

The original author's overlap checker treated SBMS as Punjabi-only. The independent screen also covers its English text and found an eleven-word shared run in 32.2 and a nine-word run in 61.1. Those fields are rephrased in the amendment records. The CI screen checks all four assets across both languages. The threshold is a bounded copying check, not a legal copyright determination or permission to reproduce modern commentary. Original teaching paraphrases and brief named distinctions are retained; long translation passages are not imported.

Primary references include the [Shabad OS bibliography](https://www.shabados.com/docs/database/sources/), [Darpan 1378](https://www.gurugranthdarpan.net/1378.html), [1379](https://www.gurugranthdarpan.net/1379.html), [1380](https://www.gurugranthdarpan.net/1380.html), [1381](https://www.gurugranthdarpan.net/1381.html), the [Ang 1088 parallel](https://www.gurugranthdarpan.net/1088.html), and the selected SriGranth pages cited in each lesson. A bibliography establishes provenance, not a line meaning; the reports identify the actual per-line database witnesses. The Faridkot printed PDF link was unavailable during review, so its checks are explicitly against the pinned digital NKFT entries. This is not a complete printed collation or an adjudication of every historical attribution.

## Reader and preservation behavior

`tools/assemble-salok-farid-teaching.mjs` uses an explicit four-batch list and writes `salok-farid/learning/course.draft.json`. It validates the number of lines in each source unit, applies only recorded amendments, verifies all thirteen context bindings and updates the teaching and authoring-input seals in the shared reader. `--check` reproduces the course without writing it.

The browser checks the exact 64 lesson keys, 141 line-note keys and thirteen context entries. Lessons bind to the whole source passage, not just its first line. The complete eighteen-entry authoring-input inventory has a separate hash. Missing, corrupt, foreign or falsely approved teaching is rejected. If teaching cannot load, all verified original Gurbani remains readable. Pending lessons and failed loading have different messages.

Meaning buttons open the actual bilingual line caution and the whole enclosing study. Heading context appears beside its own original heading, including headings in still-pending units such as 75. Navigation crosses 64 to 65 without inventing an explanation. The jump control correctly identifies the 130-Salok range.

The historical source-only scope record is not rewritten. A new `evidence/salok-farid/inputs/teaching-reader-scope.json` binds eight modified files, one additive course asset and twenty-seven immutable inputs. Existing sibling reader markup permits only the two relevant SRI digest changes. The worker's behavior is preserved; its manifest adds exactly the new course and uses version `0.29-farid-teaching-001-064-20261128-1`.

## Reproduce the checks

```bash
npm ci --prefix tools/script-integrity --ignore-scripts --no-audit --no-fund
python tools/fetch-farid-commentary.py --output /tmp/glp-farid-commentary/master.sqlite
python tools/check-farid-review-inputs.py --database /tmp/glp-farid-commentary/master.sqlite --amended
node tools/assemble-salok-farid-teaching.mjs --check
node tools/refresh-farid-teaching-scope.mjs --check
node --test tests/salok-farid-content.mjs tests/salok-farid-teaching.mjs tests/salok-kabir-bindings.mjs tests/reader-sri.mjs tests/library-script-integrity.mjs tests/library-script-integrity-inputs.mjs
node tools/refresh-app-sri.mjs
```

The original-input screen deliberately reports the recorded overlap findings without `--amended`. A failure on those frozen originals is preserved evidence, not a reason to rewrite their historical PASS files.

The GitHub Farid workflow also reproduces the selected source and runs the browser harness in fresh Chromium contexts with synthetic learning. It covers 320, 390 and 820 px widths, all originals, both teaching modes, variable-length endings, named line details, the taught/pending boundary, late heading context, corrupted source and teaching, saved-note/export/import preservation, and the offline asset. The workflow also exercises the existing Kabir reader. Results must be read from the exact builder head; old green runs are not evidence for new code.

Before this builder commit, the final 64-Salok source/teaching suites passed 26/26 tests and the shared-reader, script-integrity and Kabir-binding suites passed 31/31. The four-batch amended overlap screen passed with a maximum six-word shared run in each batch. Course reproduction, the exact preservation scope, application SRI and whitespace checks passed. The browser harness passed syntax checking; execution is assigned to CI. A focused integration review also caught and repaired a misleading subtitle on teaching-load failure, covered by the existing browser failure case.

For a deliberate teaching revision, first record and review the new amendments. Then assemble, refresh reader SRI, regenerate the worker manifest, and refresh the new scope ledger in that order. These generators refuse source changes and cannot turn changed scripture into an accepted source by resealing it.

## Handoff and next work

Claude's next review should examine the applied editorial changes, source/teaching failure behavior, all lines in 49 and 52, the 64-to-65 boundary, and later heading 75. The next content batch begins at 65. New authored files alone do not enter the app; they need their own exact review and explicit assembler-list update.

Physical iPhone Safari, Home Screen mode and VoiceOver still need device checks. Automated narrow Chromium viewports do not establish those results. Audio work is outside this change.

This branch is built on PR #79's content lane. The pending meditation work in PR #82 is a separate candidate. When Steve chooses an integration/merge sequence, combine both offline inventories and choose a fresh worker version; do not replace one candidate's manifest with the other's. Nothing here merges either PR or deploys the project.
