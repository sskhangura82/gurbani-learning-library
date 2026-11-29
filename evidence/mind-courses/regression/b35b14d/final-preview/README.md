# Final canonical preview verification

Status: **PASS**. These checks ran sequentially against the corrected canonical source, separately from the earlier isolated preliminary preflight.

| Command | Result |
| --- | --- |
| `python3 -B tests/preview-package.py` | PASS: 6 tests |
| `node tests/preview-appearance.mjs` | PASS: 15 checks |
| `node tests/psychology-preview-browser.mjs` | PASS: 6 checks |

The package and browser assertions cover 690 packaged cache assets and 566 HTML pages. The appearance audit covers 158 restrictive static pages and eight exact executable transformations. Its Simran-preservation and learning-state checks pass.

`test-results.json` records the exact source-content, generator, package-tool, worker and test-script hashes, command exit codes and durations. All recorded input hashes were unchanged at completion. The books JSON remained at SHA-256 `1439ff0e3b7323483ad63a8dc33f955244de104a7b94debbc7dbef1992d27f9b`.

The three separate logs are alongside this receipt. The six-check preview-browser report and packaged screenshots are in `../psychology-preview/`.

## Visual inspection

The packaged Punjabi lesson/expanded-answer image and the packaged English course-index image were visually inspected. Both show readable text and wrapping without visible horizontal clipping; the English index includes the standing urgent-help link. The Punjabi inspection is about visible rendering, not translation approval.

The English clinical lesson section image from the parallel final canonical course suite was also inspected. Its long paragraph and source links remain readable and wrap within the cropped teaching section. The image is at `../../browser/clinical-reading-mobile-en.png`; this reviewer did not rerun that separately assigned suite. Exact paths and image hashes are recorded in the JSON receipt.

## Limits and ownership

The preview browser uses a fresh synthetic Chromium context with service workers blocked. Real-worker/offline testing belongs to the separately assigned suite. No physical Apple-device, screen-reader speech, qualified clinical, or fluent-Punjabi acceptance is claimed. The preview was deliberately packaged from corrected uncommitted working bytes, so its browser report has no final source-commit value; the input hashes bind the tested candidate.

No source content, generator, application stylesheet, test harness or publication state was changed during this final preview task. No commit or push was made.
