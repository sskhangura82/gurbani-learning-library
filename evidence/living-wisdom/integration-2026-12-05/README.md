# Combined-branch evidence, 5 December 2026 (Claude)

Browser evidence for the combined wisdom branch (`claude/wisdom-integration-20261205`, draft PR #107), kept in its own folder so the archived #106 evidence in `evidence/living-wisdom/browser/` and `evidence/gurmat-guide/browser/` stays exactly as ChatGPT committed it.

- `living-wisdom-browser/`: `node tests/life-journeys-browser.mjs` at `b7ece31`. 8 of 8 checks pass on all 15 Living Wisdom pages (eleven journeys plus the entrance, curriculum, sources and method pages).
- `gurmat-guide-browser/`: `node tests/gurmat-guide-browser.mjs` at `3313a6a`. 7 of 7 checks pass on all 20 Gurmat guide pages. The report's `workingTreeChanges` lists only the Living Wisdom screenshots that the other browser test had just rewritten; they were restored before committing.
- `new-journeys/`: full-page screenshots of the two newest journeys (phone dark, phone light, desktop light); no horizontal overflow.

Limits: desktop Chromium at simulated sizes. No physical iPhone, Safari or screen-reader acceptance is claimed. Technical checks do not establish editorial, clinical or Gurbani-lane approval.
