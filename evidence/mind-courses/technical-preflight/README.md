# Mind courses: preliminary technical preflight

This evidence belongs only to the isolated `technical-preflight` worktree. It is preliminary code and packaging verification, not final content acceptance or publication approval. The clinical course deliberately uses the frozen pre-correction review snapshot while the canonical source receives independent-review corrections.

## Snapshot and generation

- Base: `51aac12bc667f394d93a22eb3c32dcbd94a8aa94`.
- Canonical source: `/Users/stevekhangura/Projects/glp001-mind-courses-20261129/source`.
- Isolated worktree: `/Users/stevekhangura/Projects/glp001-mind-courses-20261129/technical-preflight`.
- Copied the canonical worktree's 62 changed tracked paths and 16 untracked project paths, preserving paths. Linked the same existing dependencies; no user browser profile was used.
- Replaced the isolated clinical-course.json with `../clinical-review/clinical-course.json`. Both input and effective SHA-256: `d3cfb04d1c48f46795a21a862e81f486e47bbf42ed1aec3b1cbe7662c32103d8`.
- Reference builder: PASS, 171 lessons, 323 sources, 384 HTML pages.
- Course builder: PASS, 70 units, 152 HTML pages, 80,660 substantive English teaching words in this frozen snapshot.
- Offline generator: PASS, 681 source shell assets, concrete version `0.39-mind-courses-20261129-1`.
- New project paths were staged in this isolated worktree before fixture-based packaging tests. No commit or publication was made.

`snapshot.json` records the copied file hashes and three subsequent parent-authorized refreshes. `generation-results.json` records command outputs.

## Concrete defect found and repaired

The copied `tools/build-offline.mjs` initially replaced the service-worker version declaration with the literal text `const VERSION=COURSE_VERSION;`. The generated standalone worker has no definition or import for that identifier, so this would fail when evaluated. The parent repaired the canonical generator to serialize the imported constant into the output declaration. This worktree then refreshed that file, the current course renderer, and its digest fixture, and regenerated the courses and worker. Inspection confirmed the generated worker now contains a quoted concrete version. Real service-worker execution is covered by the separately assigned offline suite; the browser suite below blocks service workers.

## Requested preview tests

| Command | Result | Scope |
| --- | --- | --- |
| `python3 -B tests/preview-package.py` | PASS: 6 tests | Fixture staging, receipt/hash integrity, cache and SRI binding, date links, guarded replacement, unsafe-output rejection |
| `node tests/preview-appearance.mjs` | PASS: 15 checks | 566 classified pages, 158 restrictive static pages, 8 exact executable transforms, appearance persistence and learning-state preservation |
| `node tests/psychology-preview-browser.mjs` | PASS: 6 checks | 690 packaged cache assets / 566 HTML assertions, room and existing-reader appearance, AA and TBKS path continuity, new static courses, Punjabi phone/tablet layouts |

Each command has a separate log. `test-results.json` records exit codes and elapsed time. The fresh Chromium report and four screenshots are in `../regression/psychology-preview/`. Its report has `sourceCommit: null` because the preview was intentionally packaged from uncommitted working bytes. It uses a fresh synthetic context with service workers blocked and does not claim physical Apple-device testing or qualified content review.

The saved `packaged-course-punjabi-day.png` was also inspected visually: the visible Gurmukhi teaching-question and expanded-answer text is readable, with no visible crowding or clipping at the tested phone width. This bounded inspection is not professional Punjabi approval.

## Remaining acceptance

Rerun final acceptance on the canonical source after the clinical corrections and final generation/staging. These preliminary results must not be represented as approval of the superseded clinical content. No further material preview defect was observed in this run.

## Additional root contract checks

The first focused core run passed42 of44 checks. One failure was a stale negative-test mutation using the previous worker version, so it did not change the candidate bytes. It now uses COURSE_VERSION and explicitly asserts that the mutation changes bytes. The other failure was a missing esbuild dependency link in this isolated worktree, resolved by connecting the already installed project toolchain. The targeted repeat passed17 of17 checks (preservation plus script integrity). Both logs are retained. These remain preliminary results against the frozen pre-correction clinical content.
