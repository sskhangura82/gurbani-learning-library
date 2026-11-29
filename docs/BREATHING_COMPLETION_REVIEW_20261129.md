# Breathing and Simran completion: review and delivery

Date: 29 November 2026 (America/Los_Angeles).

[Draft PR 89](https://github.com/sskhangura82/gurbani-learning-library/pull/89) contains the supplied completion patch and the review repairs. It targets `feature/quiet-preview-home-20261128`, the real remote branch at the handoff's exact quiet base. Production and the published QA preview were not changed by this handoff.

## Provenance

- [Original handoff](https://docs.google.com/document/d/1Z2m3w8R0TIlWhss5PdVYs1mEmSpFirK5lnZQx-tDzjQ).
- [Supplied patch](https://drive.google.com/file/d/173k94m8BtWoQ14HqZ3AC47BxNBrFQQlN/view).
- Verified patch: 1,947,642 bytes; SHA-256 `733ef0ab59e96902a2073ca725ec5768c7cf16af5bb263e6d4b65e59ac2bb398`.
- Exact base: `086c3177d0a448fdb33adab615cfd94f6ff36f57`.
- Original patch applied unchanged with git am: `856390ce56858a3c29ff88663fe2e87df9959482`.
- Repaired runtime: `916a06dee4ca412e4e921d000435281a54700007`.
- CI-order repair candidate: `a819d55313bf0d1287597d2f6b2b9b80012697e4`. Its only change after the runtime commit is workflow ordering; application bytes and browser-test inputs are identical.
- Cache version: `0.36-breathing-completion-20261129-2`; 143 public shell assets.

The original patch's author metadata and builder evidence remain in the first commit. New verification writes into `evidence/breathing-completion-review/`. Existing reports were not presented as new test runs.

## Delivered behavior

Eight practices are available: even breathing, longer exhale, humming, the comfort-pace chooser, cyclic sighing, the untimed belly-breathing lesson, box breathing, and alternate-nostril breathing. The four additions and practice-specific context are bilingual.

The pace chooser offers six fixed rates: 7, 6.5, 6, 5.5, 5 and 4.5 breaths per minute. It starts at 6 and does not measure physiology. Alternate-nostril cues name the side. The belly lesson advances only through the reader's choice and creates no paced countdown or tone context.

Session choices are 1, 2, 3, 5 or 10 minutes, or until stopped. A timed session finishes its current whole round, then provides approximately 20 seconds of ordinary breathing. Stop remains available. Screen wake defaults on; tones, supported vibration and the feeling check default off. The 0–10 feeling values are shown without a clinical interpretation and remain in memory only.

The Simran companion defaults off. A word changes only through a tap or keyboard activation. It is optional support for a person's existing practice, not an automatically paced breathing technique.

## Technical findings and repairs

| Finding in the supplied patch | Repair | Targeted verification |
| --- | --- | --- |
| Cancelling a pending before check could hide both Begin and the prompt. | Restore Begin, clear the values and return focus without starting the session. | English and Punjabi cancellation scenarios. |
| Unchecking live tones or screen wake did not take effect. | Close audio or release the lock immediately. Guard future cues and late wake requests. Re-enabling uses the checkbox gesture. | Live opt-out/re-enable and delayed wake resolution. |
| A pending vibration pulse continued after opt-out. | Cancel the pending pulse with the supported API. | Live vibration cancellation. |
| A short delayed frame could prematurely complete the normal-breathing ending. | Apply the missed-phase cutoff only during active instruction; closing uses its own full elapsed duration. | Delayed-frame check during early closing. |
| Lesson Next announced the step number without the actual instruction. | Announce the step, title and full instruction through one live region. | All five steps in English and Punjabi. |
| The before/after result was inserted without an accessible announcement or focus. | Give the visible result deliberate focus; return to Begin if both answers were skipped. | Result focus and skipped-answer behavior. |

The first regression run retained all 97 existing passes and reproduced six failures in the new edge-case scenarios. Its raw report is preserved in `regressions-before.json`. After repairs and three accessibility checks, the final breathing suite passes 106 checks.

A second read-only technical review traced the repaired branches and found no remaining defect in those changes. This is builder/model review, not a claim of human screen-reader or device acceptance.

## Evidence and Gurmat wording

Three passages were corrected:

1. The pace chooser now says to stop pacing and return to ordinary breathing if light-headed or short of breath, before considering another pace.
2. The Shaffer summary now describes assessment using multiple measures.
3. The Simran note limits the Panj Pyare statement to Naam and Sikh discipline. It does not attribute either displayed split-word breath order to a universal rule. The options are described as choices for an existing practice, with a direct Article XXIV reference.

The revised English and Punjabi research passages were checked again after editing. Human language review remains pending.

Source checks:

| Source | Inspected scope and retained boundary |
| --- | --- |
| [Shaffer and Meehan, 2020](https://www.frontiersin.org/journals/neuroscience/articles/10.3389/fnins.2020.570400/full) | Assessment and caution discussion; the unmonitored chooser is not resonance testing. |
| [Weitzberg and Lundberg, 2002](https://pubmed.ncbi.nlm.nih.gov/12119224/) | Abstract: physiological nasal nitric-oxide measurement, not proof of a calming or treatment effect. |
| [Nam et al., 2024](https://pubmed.ncbi.nlm.nih.gov/39008954/) | Abstract: the six-trial meta-analysis and its limitations; this app's retention-free setting is not a hypertension treatment. |
| [Hopper et al., 2019](https://pubmed.ncbi.nlm.nih.gov/31436595/) | Abstract: three included studies; the app offers a technique lesson with appropriately limited claims. |
| [Fincham et al., 2023](https://www.nature.com/articles/s41598-023-49279-8) | Trial report: the slow condition did not outperform its credible faster comparison on the principal psychological outcomes. |
| [Hatha Yoga Pradipika, Chapter II](https://sacred-texts.com/book/hatha-yoga-pradipika/chapter-ii-on-pranayama) | Named traditional source and retention context; the gentler app adaptations remain separate from Gurmat claims. |
| [SGPC Sikh Rehat Maryada](https://publication.sgpc.net/assets/publication_pdf/sikh_rehat_maryada_english_pdf/Sikh-Rehat-Maryada-English-n.pdf) | Article XXIV(o)–(p) through indexed official text, corroborated against the Punjabi edition. No claim to full English-PDF collation. |

An apparent corrupt Punjabi word in one tool response was checked against the actual file and applied commit. The source was correctly encoded. The focused scan found no invalid UTF-8, literal replacement characters or checked common Punjabi mojibake in the 26 changed text files.

## Validation

| Check | Result |
| --- | --- |
| Contract, preservation and archive checks | 114 passed; zero failed or skipped. |
| Breathing browser suite | 106 passed; zero failed. |
| Breathing privacy audits | 107 audits; no storage reads/writes, fetch calls, IndexedDB opens, beacons or cookies recorded. |
| Simran browser suite | 10 passed; zero errors. Synthetic unrelated storage preserved. |
| Offline navigation and use | 12 passed; zero runtime errors. |
| Worker checks | 9 passed. |
| Repository workflows | All 12 passed on `a819d55`; full run URLs are archived in `ci-a819d55.json`. |
| Practice generation | Eight bilingual records reproduced. |
| Script integrity | 28 pages and 64 script occurrences verified. |
| Shared application bundles | Six applications and 41 source inputs reproduced. |
| Visual inspection | Actual 320px Punjabi alternate-nostril and 390px Simran captures inspected. |

Local browser: Chromium 151.0.7922.34. The final browser report records SHA-256 hashes for all 18 inspected application/test inputs. Those hashes were rechecked after the CI-only commit.

The first GitHub learning-contract job caught a workflow-order issue: `tests/nitnem-ui-lifecycle.mjs` wrote a generated historical report before the integration archive check. The repair runs that preservation check before report-writing tests. No preservation assertion, expected archive hash or frozen historical file was relaxed or changed. All 12 repository workflows passed for the corrected candidate. Their exact commit, run URLs and conclusions are recorded in the accompanying CI receipt. The final delivery commit adds documentation and evidence only.

## Integration and remaining acceptance

The source patch is reviewable in PR 89. It is not yet installed in the public QA preview. The existing QA build still contains the expanded 158-lesson Psychology Room.

The quiet-based packager has an old 139-asset assertion, while this source has 143 assets. Combined preview work must use the newer Psychology Room package path, preserve its 492-asset source inventory plus the four new practice records, and regenerate the combined package. It must also reconcile both preservation layers and worker changes; the merge check is documented in the [Mind Room plan reconciliation](MIND_ROOM_PLAN_RECONCILIATION_20261129.md).

Still pending: qualified Punjabi review, Sikh-specialist review of the religious wording, and actual iPhone/Android/Safari/VoiceOver acceptance. Wake lock, audio and vibration use stand-ins in the browser tests. The iPhone silent-switch behavior and real hardware vibration are not verified.

No production merge, QA publication, account-data access or message to another person was performed.
