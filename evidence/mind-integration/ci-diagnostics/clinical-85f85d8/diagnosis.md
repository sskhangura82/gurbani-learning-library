# PR 91 candidate-verification CI diagnosis

## Result

The `verify-candidate` job has the same stale script-pin count already identified in the frozen-inputs job. There is no additional candidate-only application or source-preservation failure in the retrieved failed step.

- Source commit: `85f85d8c757ba8dc696ca15a9a128c622ed6afac`
- Workflow: Farid selected source-only reader checks
- Run: [46271925492](https://github.com/sskhangura82/gurbani-learning-library/actions/runs/46271925492)
- Job: `141374537395`
- Failed step: Check complete originals, partial teaching, failed custody mutations and old collection preservation
- Test result: 58 tests; 57 passed; 1 failed.

## Concrete failure

The failing subtest is declared at `tests/library-script-integrity.mjs:54`. The assertion at line 74 expects 416 script pins, while the verified pages contain 448:

```text
Expected values to be strictly equal:
448 !== 416
```

The subtest description still says 351 added room pages. The expanded room adds 32 generated pages/pins, so the existing exact totals must become 383 added room pages and 448 script pins.

The assertion fails after the loop has already checked the exact ordered script sources for each expected page, every script digest, `crossorigin`, script type and absence of `async`. The equality between the application policy's page inventory and the expected page inventory is also retained before that loop. The failure is therefore the old final total, not evidence that these checks rejected a script or that a source pin should be relaxed.

## Minimal repair

In `tests/library-script-integrity.mjs` only:

1. Update the test description from 351 added room pages / 416 pins to 383 added room pages / 448 pins.
2. Change the literal expected total in `assert.equal(total,416)` to 448.

Keep the assertion strict. Keep the closed expected-page inventory, per-page script order, per-script digest/type/crossorigin/async checks, and the existing baseline-unpinned assertion of 15 unchanged. No inventory filter, skipped test, regenerated source seal or application-code change is indicated by this failure.

The source-pollution issue involving Python bytecode caches belongs to a separate failing check; it is not the reported failure in this job.

## Evidence saved

- `verify-candidate-job-141374537395.log`: original `gh run view --job ... --log-failed` output, 72,840 bytes.
- `verify-candidate-failure-excerpt.txt`: numbered failure excerpt, retaining the assertion and stack location.
- `verify-candidate-metadata.json`: GitHub run metadata and the test excerpt read from the immutable source commit.

The frozen-inputs job was already diagnosed by the AA agent; its existing log is `../pr91-20261129T141807Z/script-integrity-contracts.log`. It was not fetched again for this review.

## Review boundary

Read-only inspection of CI and source. Only this diagnostic directory was written. No application, test, workflow, generated page or source data was edited, and no commit was made. The repair and subsequent targeted CI rerun remain with the root agent.
