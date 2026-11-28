# Meditation room: optional cyclic-sigh pacing and editorial follow-up

Prepared 28 November 2026. This increment follows Claude’s PASS review of PR #81 at `e334fd33ccd83dfd3e2ef1eb1be5b5f1f0c0360f`. It implements the three small suggested improvements in a separate draft branch, `feature/meditation-paced-sigh-20261128`, based on `feature/meditation-gurmat-depth-20261128`.

Review source: https://docs.google.com/document/d/1oWQ6KQJCo5r2LsXESxn9iUT-qXINDUvL61tALDdW1y8/edit

## What is ready to review

### 1. An optional visual pace for cyclic sighing

Selecting cyclic sighing still opens its self-paced instructions. Choosing **Follow a pace** reveals timed guidance, and the user must separately press Begin. Returning to this practice always selects self-paced mode again.

| Choice | Inhale | Optional second sip | Exhale | Evidence relationship |
| --- | ---: | ---: | ---: | --- |
| Self-paced (default) | Own timing | Optional | Own timing | Gentle instructional adaptation; no countdown |
| 4–1–8 | 4 seconds | 1 second | 8 seconds | Visual adaptation using approximate timings from Wang et al., 2026 |
| 3–1–6 | 3 seconds | 1 second | 6 seconds | Shorter app adaptation; not tested in that study |

The second sip is a small continuation of the expanding visual, not a hold. The screen explicitly permits exhaling whenever needed and returning to one’s own pace. Shorter timing is not labelled safer or more effective. The animation indicates timing; it does not measure lung volume or breathing.

The controls stop immediately on a change of mode, pace or language. Restart begins at the first inhalation. Visibility loss, leaving the page, a missed-frame gap longer than the shortest phase, Escape and Stop cancel guidance. A one-tap return ends the timer and restores all three untimed instructions without an automatic restart. Reduced-motion mode retains words and counts while keeping the visual still.

On small screens, the active cue, Stop and self-paced return are adjacent before the explanatory material. This ordering covers the full mobile layout through 850 pixels wide. Short landscape viewports use a smaller visual to keep both exits in view. The short paced descriptions fit within the visual; the full self-paced instructions remain available. The one-second sip does not trigger a separate live-region announcement: the inhale announcement includes the optional sip, followed by the exhale announcement. Actual VoiceOver speech timing remains a human acceptance task.

### What the timing source establishes

Wang and colleagues studied 84 university language learners in China. Participants received training and used an audio guide for three five-minute sessions daily over ten days, compared with learning as usual. The prescribed cycle was approximately four seconds of nasal inhalation, a one-second second nasal sip and eight seconds of oral exhalation. Anxiety findings around learning sessions favoured the breathing group. The control did not match attention or break time, and learning achievement was not measured.

The app uses those approximate phase timings, but differs in its visual delivery, optional sip, comfortable breath depth and absence of a prescribed training schedule. Its 3–1–6 option was not tested in that trial. Neither interface is presented as a clinically validated programme. The total inhalation is five seconds in the 4–1–8 variant; the app does not call this an exact 1:2 ratio.

Primary paper and methods: https://pmc.ncbi.nlm.nih.gov/articles/PMC13759461/

The 2023 Balban trial remains a separate source for the self-paced introduction. It did not specify these phase durations. Its original instructions, comparator and exploratory limitations remain distinct from the app’s adaptation.

2023 source: https://pmc.ncbi.nlm.nih.gov/articles/PMC9873947/

General comfortable, unforced breathing guidance: https://www.nhs.uk/mental-health/self-help/guides-tools-and-activities/breathing-exercises-for-stress/

The optional timing definitions remain in the same small cyclic-sigh data file. The validated catalogue supports a manual-first practice with named optional timings; it does not turn a data entry into permission for unsupported interaction modes.

### 2. Ang 1343: the Rahao’s reframing of religious duties

The original editorial explanation now explicitly names how the first Rahao line presents the unstained Naam as the speaker’s “six religious duties”, connecting the refrain with the opening discussion of technique. This is original explanatory prose informed by the complete passage and Prof. Sahib Singh’s named commentary, not a copied modern translation or a claim of interpretive consensus.

Added English sentence: “In the first Rahao line, the unstained Naam itself becomes the speaker’s ‘six religious duties’, redirecting the opening discussion of technique toward remembrance.”

Added Punjabi sentence: “ਰਹਾਉ ਦੀ ਪਹਿਲੀ ਪੰਕਤੀ ਵਿੱਚ ਬੋਲਣ ਵਾਲੇ ਲਈ ਨਿਰੰਜਨ ਨਾਮ ਹੀ ‘ਖਟੁ ਕਰਮ’, ਅਰਥਾਤ ਛੇ ਧਾਰਮਿਕ ਕਰਮ, ਹੈ; ਇਸ ਨਾਲ ਪਹਿਲੇ ਬੰਦ ਦੀ ਕਿਰਿਆਵਾਂ ਬਾਰੇ ਗੱਲ ਨਾਮ ਦੀ ਯਾਦ ਵੱਲ ਮੁੜਦੀ ਹੈ।”

Named commentary: https://www.gurugranthdarpan.net/1343.html

Both Rahao rows remain together. All 161 displayed Gurbani rows (136 unique) are unchanged from PR #81, including source spelling and pause marks. The five readings still include 115 full-context rows, 23 exact phrase-index matches and 14 Sukhmani witness rows. The generated verification record now lives in this increment’s evidence folder; the old report is preserved.

### 3. Punjabi consistency

The new editorial prose uses **ਵਿੱਚ** consistently. Punjabi display counts, years and Ang/reading labels use Gurmukhi numerals, including the running countdown and accessible phase descriptions. Stable citation identifiers such as `MN 118`, source IDs, URLs and hashes retain their original form. Exact scripture is never normalized.

The cyclic-sigh introduction now uses **ਸੌਖਾ**. A second text review clarified the study comparison and the meaning of an attention-matched break, corrected grammatical agreement and aligned new interface wording with **ਲੈਅ**. This is an editorial/meaning check, not independent human Punjabi-reader acceptance.

## Verification and review scope

Local verification includes 73 passing focused checks: 30 breathing/data contracts, 11 Gurmat contracts, 17 earlier preservation/input contracts, 11 new preservation checks and four archive checks. The worker simulation passes all nine scenarios. Script-integrity checks and bundle reproduction have their own saved results. Exact running-source hashes are recorded in the new evidence.

The browser suite retains the previous scenarios and adds explicit pacing opt-in, both timing variants, stop/reset and interruption behaviour, source labels, combined announcements, Punjabi numerals, reduced motion and narrow-screen exits. The paced-sigh layout is checked at 320×568, 390×844, 667×375 and 844×390 in both languages and both normal/focus views, before test interactions can scroll an exit into view. The offline suite exercises both timings and self-paced return with the network unavailable. GitHub runs these suites against the committed candidate; its PR checks page is the authority for CI status. Desktop Chromium and responsive emulation do not establish physical iPhone/Safari or human VoiceOver acceptance.

Manual desktop preview observations: self-paced entry; separate opt-in and Begin; real running cues; Stop; return to self-paced; Punjabi labels/counts; shorter timing; no automatic restart. No physical-device or comfort outcome is claimed.

### Preservation

The complete 379-path application inventory is retained. Only eleven named application files and the generated worker may differ from PR #81. The worker still caches exactly 134 URLs; its behaviour and private-data exclusions are unchanged. The actual application is verified before earlier tests can receive their frozen historical inputs. Negative controls reject extra/deleted paths, undeclared changes, altered source/private code, forged manifests and changed worker behaviour even after repinning.

All 1,145 pre-existing evidence files are separately checked before legacy test scripts write fresh run reports, and again before committing. Prior scope/source-verification records are also checked whenever the application gate runs. New breathing, Gurmat, room and offline reports go under `evidence/meditation-review-r3/`. This separation preserves the review archive without mistaking a later CI report for a proposed source change.

No user learning records were inspected. Any automated storage acceptance uses synthetic fixtures. The optional Naam cue is still an open editorial choice; this increment makes no change to the Simran practice.

## Reproduce

```sh
node --test tests/meditation-review-r3-archives.mjs
node tools/build-breathing-practices.mjs
node tools/build-gurmat-breath.mjs --check
node --test tests/breathing-core.mjs tests/gurmat-breath.mjs tests/meditation-preservation.mjs tests/meditation-review-r2-preservation.mjs tests/meditation-review-r3-preservation.mjs tests/gurbani-learning-inputs.mjs
node --test tests/library-script-integrity.mjs tests/library-script-integrity-inputs.mjs
node tools/build-app-bundles.mjs --check
node tools/refresh-app-sri.mjs --check
node tests/service-worker.mjs
```

The integrity tests need the original off-branch Knowledge and Hukamnama source commits. A single-branch clone may need to fetch `b68e080043bb0b4e5cb3d17977e65c8cd62c15b3` and `fb49ef41bd890db879d7f93a861585915ef81622` from the repository. Do not replace or weaken those provenance checks.

CI also runs `tests/breathing-browser.mjs`, `tests/meditation-room.mjs`, `tests/learning-practice-offline.mjs` and the complete library integrity/offline suites with its pinned browser tooling.

## Acceptance and rollback

This is a draft for independent review. Physical iPhone Safari, the installed web app, VoiceOver and comfort feedback remain outstanding before release. Qualified feedback can improve the editorial wording without withholding the Gurmat lesson. Steve retains merge and release authority.

The prior candidate is frozen at `e334fd33ccd83dfd3e2ef1eb1be5b5f1f0c0360f`. Review or return to that branch to omit this increment; no production rollout has taken place. Do not overwrite newer user work or private learning to revert a preview.

Shareable follow-up material belongs in the Google Drive project archive as a dated snapshot. Code and reproducible verification remain in GitHub.
