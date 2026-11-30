# Connected Mind Room — build and review handoff

**29 November 2026 (Pacific).** The full candidate is built on `feature/mind-science-connected-20261129`, stacked on PR94 (`feature/mind-full-learning-20261129`). Its inherited parent is `69f13e861e50e7914797d3dea07ba9a05f892b56`.

## Built result

- **178 learning units across eight paths:** 70 retained plus 108 additions. English and Punjabi are paired presentations of each unit.
- **277,993 substantive English teaching words** across the long courses: 86,065 retained and 191,928 new. This count excludes much of the navigation, exercises and source metadata.
- **171 existing reference units** remain available. Their teaching and all 70 inherited course units are preserved byte-for-byte after removing only the 488 explicitly generated navigation additions.
- **12 shared topic hubs**, **25 original conceptual figures in both languages**, and **40 glossary entries** connect the curriculum.
- **52 book entries**, **two AA source-text collections**, and **one Joe and Charlie audio-series entry** lead into the substantive companions.
- The expansion contains **538 source records** and **66 used numerical findings**. A source record may be a book, official guideline, trial, review or institutional source; this is not a count of independent studies or full texts read.
- **264 new HTML pages**, including 216 lesson presentations and 48 course/topic/reference presentations. Source pages have no executable scripts or personal-data inputs. The packaged preview adds only the existing pinned appearance controller.

| Study path | Units |
|---|---:|
| Books in depth · models, evidence and practice | 24 |
| Clinical psychology: foundations, methods and practice literacy | 20 |
| AA core study: understanding, action, and service | 26 |
| Brain, body and mind: foundations | 29 |
| Body systems, development and mental health | 16 |
| Personality: traits, change and difficulties | 15 |
| Mental health: conditions, evidence and care | 24 |
| Books in conversation: psychology, addiction and change | 24 |

## Reading and cross-talk

The room starts with questions as well as courses. A lesson exposes an everyday-language opening, sustained explanation, deeper study, evidence labels, a fictional worked case, common misreadings, an optional exercise, reasoned answers, and assigned reading with access limits. Related material is linked inside the explanation.

The ego/defenses route connects Cramer and McWilliams, clinical psychodynamic formulation, Kahneman and judgment, AA Step Four, Jung's persona/shadow, and scientific inference. Each perspective states a claim, the relevant evidence or comparison, and the distinction that must remain. The same structure connects trauma, shame, addiction, attachment, personality change, meaning and clinical care. Gurbani, empirical findings and author interpretation retain their distinct meanings.

Numerical links expose the study population, outcome, method, uncertainty and source locator, with routes back to the teaching that uses the finding. Every stored finding is used; missing and orphan fact references fail the build. Verification metadata is a provenance record, not a replacement for scientific judgment.

The [curriculum crosswalk](MIND_CONNECTED_CURRICULUM_20261129.md) explains the inherited AA and therapist curricula, the exact six-unit defenses route, and source-access boundaries. The [book coverage register](MIND_CONNECTED_BOOKS_20261129.md) lists every reading entry.

## Books and AA: explicit coverage

Modern book companions are substantial original teaching, with comparisons, cases and questions. They do not reproduce the complete modern books. A book can connect to several units, and one unit can compare several books. Official descriptions, contents, authorised excerpts, selected passages and abstract-only studies remain labelled by the access actually obtained.

The AA core source records cover the official main-chapter PDFs, printed pages 1–164, plus the Doctor's Opinion and spiritual-experience appendix. The course includes all Steps, family/work/service material, Traditions and Concepts. Later personal-story collections are outside this core route. The Joe and Charlie entry is a lawful listening and study companion: the tapes were not listened to or transcribed in this build, and complete tape-content coverage is not claimed. The resource notes preserve the separate limits on the Twelve and Twelve and Service Manual essays.

## Technical verification

**All 22 required local integration gates below pass.** The new-room browser suite passes 13 scenarios and 42 privacy audits, including both languages, phone/tablet/desktop widths, both appearances, keyboard-operated disclosures, 200% text reflow, reading with JavaScript disabled, print explanations, and previously unvisited pages offline. The packaged-preview suite passes seven scenarios.

The source worker contains exactly **996 public assets**. The local preview package contains **1,005 cached assets and 830 HTML pages**. Private and on-demand corpora remain outside the public offline shell. Existing service-worker behavior and private exclusions are preserved.

| Gate | Result | Evidence |
|---|---|---|
| science-contracts | PASS | [log](../evidence/mind-science/gates/science-contracts.log) |
| course-contracts | PASS | [log](../evidence/mind-science/gates/course-contracts.log) |
| room-and-preservation | PASS | [log](../evidence/mind-science/gates/room-and-preservation.log) |
| workflow-coverage | PASS | [log](../evidence/mind-science/gates/workflow-coverage.log) |
| toolchain-lock | PASS | [log](../evidence/mind-science/gates/toolchain-lock.log) |
| app-bundles | PASS | [log](../evidence/mind-science/gates/app-bundles.log) |
| app-sri | PASS | [log](../evidence/mind-science/gates/app-sri.log) |
| reader-sri-build | PASS | [log](../evidence/mind-science/gates/reader-sri-build.log) |
| script-integrity | PASS | [log](../evidence/mind-science/gates/script-integrity.log) |
| reader-sri | PASS | [log](../evidence/mind-science/gates/reader-sri.log) |
| service-worker | PASS | [log](../evidence/mind-science/gates/service-worker.log) |
| core-verification | PASS | [log](../evidence/mind-science/gates/core-verification.log) |
| shared-learning | PASS | [log](../evidence/mind-science/gates/shared-learning.log) |
| preview-appearance | PASS | [log](../evidence/mind-science/gates/preview-appearance.log) |
| preview-latest-reading | PASS | [log](../evidence/mind-science/gates/preview-latest-reading.log) |
| preview-package | PASS | [log](../evidence/mind-science/gates/preview-package.log) |
| preview-youtube-overlay | PASS | [log](../evidence/mind-science/gates/preview-youtube-overlay.log) |
| science-browser | PASS | [log](../evidence/mind-science/gates/science-browser.log) |
| courses-browser | PASS | [log](../evidence/mind-science/gates/courses-browser.log) |
| room-browser | PASS | [log](../evidence/mind-science/gates/room-browser.log) |
| mind-room-browser | PASS | [log](../evidence/mind-science/gates/mind-room-browser.log) |
| packaged-preview-browser | PASS | [log](../evidence/mind-science/gates/packaged-preview-browser.log) |

Initial failures and their resolution receipts are retained. They involved stale historical negative-fixture diagnostics, the changed home destination, test-server path normalization, a complete Punjabi sentence being shorter than an English-oriented character threshold, an incomplete expected worker inventory, a case-insensitive Mac filename fixture, and absent local locked tooling dependencies. The fixes retain rejection tests and exact runtime inventory checks. No reviewed teaching was padded or changed to satisfy a superficial length check.

The first GitHub run found one additional isolated-test fixture missing the new inventory dependency. Its original catalog/offline command now passes 17 tests, and the unchanged private-library contract passes 24 checks. The exact correction and unchanged protected-file hashes are in [the CI boundary receipt](../evidence/mind-science/reviews/ci-private-boundary-resolution.json).

The broader real-browser worker-upgrade test also needed the declared connected assets in its independently enumerated expected inventory. With that two-line test correction, all seven upgrade, corruption, cache-integrity and saved-learning checks pass. [The resolution receipt](../evidence/mind-science/reviews/ci-library-offline-test-resolution.json) records both CI jobs that shared the same stale assertion; their other 22 checks passed before this correction.

## Review and publication status

The source is ready for a **draft code/content review**, not a claim of professional qualification or exhaustive coverage of every psychological school and book. Independent ChatGPT content and code reviews are recorded with exact file hashes. Actual Claude performed an earlier engine-only preflight; its final release/code review is **blocked by the observed weekly account limit**. That preflight is not a final content or release approval.

**QA12 has not been published, and production has not been merged.** QA11 remains the existing published preview. The required actual Claude final review must be completed before QA12 publication. Qualified clinical review, fluent human Punjabi review and real iPhone/iPad acceptance remain pending. Desktop viewport tests do not substitute for those reviews.

For local review, serve the source directory with a static HTTP server and open `psychology/learn/index.html`. The deterministic generators and gates are available in the source-owned tools, tests and workflows. The review records live under `evidence/mind-science/`.
