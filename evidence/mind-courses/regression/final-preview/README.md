# Final canonical preview verification after AA corrections

Status: **PASS**. These three gates ran sequentially against the canonical working tree after the independent AA review corrections were merged and all course pages regenerated. They supersede the earlier preview results, preserved unchanged in `../b35b14d/`.

| Command | Final result |
| --- | --- |
| `python3 -B tests/preview-package.py` | PASS: 6 tests; exit 0 |
| `node tests/preview-appearance.mjs` | PASS: 15 checks; exit 0 |
| `node tests/psychology-preview-browser.mjs` | PASS: 6 checks; exit 0 |

The final gates assert 690 packaged cache assets, 566 HTML pages, 158 restrictive static pages and eight exact executable transformations. Simran preservation and learning-state checks pass. The packaged browser checks phone/tablet widths of 320, 390 and 834 pixels, language/depth continuity, shared appearance, and the absence of runtime page errors.

The tested AA JSON SHA-256 is `1e3db98ab2a3630417c77fbf2d286218b4529851f8df15dbf333ed61e504a17a`. Books remain at `1439ff0e3b7323483ad63a8dc33f955244de104a7b94debbc7dbef1992d27f9b`; clinical remains at `adcda3cbdd724c6af8ce8244e3e04e2c76e05f5beec4c99f20041c5832fcc230`.

`test-results.json` records the exact source-content, generator, worker, package, appearance and test hashes, command times, exit codes and screenshot hashes. Those input bytes remained unchanged through final inspection. The repository HEAD was `b35b14d704665412e6e89f79fb7c5688f4131f05`; this run tested the regenerated uncommitted working bytes, so the package report deliberately has no final source-commit value.

## Preserved prior evidence

Before rerunning, all five files from the old `final-preview` directory and all five files from `psychology-preview` (including four packaged screenshots) were copied byte-for-byte into `../b35b14d/`. Its `archive-manifest.json` records their exact hashes. The archive label associates the prior evidence with that revision; the original receipt's earlier working-tree HEAD and source hashes were retained without alteration.

## Visual inspection

The newly generated packaged Punjabi course/expanded-answer screenshot and English course-index screenshot were inspected at their actual phone width. Gurmukhi shaping and paragraph wrapping are visible and readable; the answer's border and text stay inside the viewport. The English title, introduction, AA course card and urgent-help navigation are readable without horizontal clipping. Paths, scope and exact image hashes are in the JSON receipt. The other two packaged screenshots were preserved and hashed; no additional visual-inspection claim is made for them.

## Limits and ownership

The packaged-browser suite uses a fresh synthetic Chromium context, service workers blocked, and no existing profile or private data. Offline/help and real-worker behavior belong to the separately assigned source-browser/worker gates. No physical Apple-device, screen-reader speech, qualified clinical, or fluent-Punjabi acceptance is claimed.

Only evidence files were written. No course content, generator, application stylesheet, test harness, commit, push or publication state was changed by this rerun.
