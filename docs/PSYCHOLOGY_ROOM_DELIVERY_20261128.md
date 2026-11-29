# Psychology Room — completed preview delivery

## Open the room

- English: https://glp001-iphone-qa.github.io/glp001-iphone-test/psychology/index.html
- Punjabi: https://glp001-iphone-qa.github.io/glp001-iphone-test/psychology/index-pa.html
- Start with AA: https://glp001-iphone-qa.github.io/glp001-iphone-test/psychology/aa-overview.html
- Reflection: https://glp001-iphone-qa.github.io/glp001-iphone-test/psychology/practice.html
- Library entrance: https://glp001-iphone-qa.github.io/glp001-iphone-test/start.html
- Draft source PR: https://github.com/sskhangura82/gurbani-learning-library/pull/87

## Published identity

| Item | Value |
|---|---|
| Tested application source | `dce65a9d8dc36f4e46ce1d69e43caadaa7048656` |
| Isolated QA commit | `3c7191649319d727cf6266533ad0b4cf56700a70` |
| QA predecessor | `2b487acee138b6e19634dac7f3924f58f67fc4ec` |
| Deployment | https://github.com/glp001-iphone-qa/glp001-iphone-test/actions/runs/46206803231 — success |
| New lessons | 61, each in English and Punjabi |
| Room pages | 144 generated bilingual pages, plus 3 preserved earlier studies |
| Source records | 124, with inspection scope and dates |
| Packaged application | 174 HTML pages; 293 public cache assets; 4,952 local references and 387 script pins verified |

The QA update was a normal fast-forward push after confirming its predecessor had not changed. The package receipt verifies the exact published files, source identity, preservation boundaries and cache fingerprints. The current collection cards, shared appearance and latest verified Hukamnama entry from PR #86 are retained. Source PR #87 remains draft and unmerged.

## Verification results

| Verification | Result | Record |
|---|---|---|
| Repository workflows on published source | 14 of 14 passed | `evidence/psychology-room/ci-dce65a9.json` |
| Source-room browser suite | 7 grouped checks passed | `evidence/psychology-room/delivery-browser-dce65a9.json` |
| Actual packaged-preview browser suite | 4 grouped checks passed | Same combined browser record |
| Existing cross-library/private navigation | 10 checks passed | `evidence/psychology-room/navigation-dce65a9.json` |
| Online deployment and real offline use | 5 grouped checks passed; no console errors | `evidence/psychology-room/live-dce65a9.json` |
| Post-review CSS binding and preservation | 16 tests passed | `tests/psychology-room.mjs`, `tests/integration-preservation.mjs` |
| Actual Claude CLI initial review | Pass with non-blocking findings | `evidence/psychology-room/claude-review-e607aec.md` |
| Actual Claude CLI focused follow-up | Pass with non-blocking findings | `evidence/psychology-room/claude-followup-dce65a9.md` |

The live browser check verified the deployed receipt, all five visible collection cards, the room entry, shared appearance, bilingual AA depth navigation, local JSON download and unchanged synthetic storage. With the browser offline, the active live service worker served an unvisited Punjabi Jung lesson and the preserved older emotion-regulation study.

The new content includes all twelve AA steps, all ten familiar personality-disorder introductions with diagnostic-model foundations, professional assessment and therapies, trauma/body/memory, nine author/book guides and twelve connected themes. The UI includes three reading depths, bilingual search, related lessons, a glossary, source ledger, optional reflection, export/import and Undo. Reflection is session-only until the reader explicitly downloads a file.

## Review limits

The English and Punjabi teaching is openly labelled an AI-assisted editorial draft. Qualified clinical, idiomatic Punjabi and independent editorial approval remain pending; a model code review is not represented as those approvals. Physical iPhone/iPad, Safari and VoiceOver acceptance are not claimed. Browser checks used fresh desktop Chromium contexts and synthetic state, not personal writing or a user's saved records.

All prior source scripture, private ciphertext, saved-learning code and the three older psychology studies remain preserved. The additional evidence/guard commit after the published source changes tests, documentation and new evidence only; the deployed application runtime is unchanged. No family-production merge was performed.
