# Connected Mind engine — independent ChatGPT code review

**Reviewer:** ChatGPT agent `/root/books_connections`

**Review date:** 30 November 2026 UTC

**Compared parent:** `69f13e861e50e7914797d3dea07ba9a05f892b56`

**Reviewed checkout:** `source`

**Status:** two confirmed findings require correction before the release gates can pass. One requested bilingual schema change has a tested proposal. No source files were edited by this review.

This is a separate ChatGPT code review. It is **not an actual Claude release review, a replacement approval, a clinical review, or a publication authorization**. The actual final Claude release review remains blocked by the reported weekly limit. The lesson corpus was still being assembled during this review; absence of its final files and generated pages was treated as expected work in progress, not as a defect.

## Confirmed findings

### F1 — P1: Offline regeneration cannot match a normal service-worker manifest

**Evidence:** `tools/build-offline.mjs`, version/manifest replacement at lines 65–67 of the reviewed snapshot, SHA-256 `6b7452b40201930c15d274d6c8492843685e897b5f90d5ab0fd56fe84d4b7630`.

The new JavaScript regex literals are double-escaped:

```js
const versionPattern=/^const VERSION="[^"\\n]+";$/gm,
      manifestPattern=/^const EXPECTED=\\{[^\\n]+\\};$/gm;
```

Inside a regex literal, `\\n` excludes the literal backslash and letter `n` rather than a newline. Both the inherited and new version names contain `n`. The manifest pattern also expects literal backslashes before the braces. Extracting the expressions directly from the reviewed source and applying them to normal worker lines returned zero matches for the inherited version, the new version, and an ordinary one-line JSON manifest. Consequently line 66 throws even once all runtime assets exist. At present missing corpus assets may fail earlier; that does not eliminate this later unconditional failure.

**Fix:** use literal regex syntax:

```js
const versionPattern=/^const VERSION="[^"\n]+";$/gm,
      manifestPattern=/^const EXPECTED=\{[^\n]+\};$/gm;
```

Retain the unique-match guards and callback replacements. Then regenerate the worker from the completed corpus, verify the exact inventory and hashes, and refresh the reviewed tooling digest only after inspecting the corrected bytes. A small regression should assert one match for the actual old/new version strings and a normal manifest, with zero or multiple declarations rejected.

**Impact:** release generation/offline packaging blocker; no evidence of corrupted published output. The guard fails closed before writing the worker.

### F2 — P2: Migrated negative tests still use prior-release messages, version, and counts

**Evidence:** `tests/mind-integration-preservation.mjs`, lines 89–113 and 128–133; its `mindCourseScope` import now reaches `mindScienceScope` through `tests/helpers/mind-course-scope.mjs`. `tests/preview-package.py`, lines 136–137, retains old fixed totals.

The new scope correctly rejects altered or missing current content, but several tests require the old scope's exact messages. A read-only reproduction on the actual checkout supplied an injected file inventory without `simran.html` to the same helper used by the test. It threw `no deleted parent paths or undeclared application additions`; the test's `/no deleted prior paths or undeclared application additions/` did not match. The tooling inventory expectation similarly retains `explicitly added` while the new helper says `added`. The worker cases retain `combined` and `Mind` message names instead of the current `connected` names.

There are additional deterministic mismatches:

- Line 107 mutates `worker.replace(MIND_VERSION, version)`, but `MIND_VERSION` is imported from the old `COURSE_VERSION`. After the connected worker is generated, its version is `SCIENCE_VERSION`; this replacement therefore changes nothing. The test then expects a rejection of an unchanged valid worker. Replace the exact current version declaration, assert the fixture actually changed, and keep historical versions only as replacement values.
- The last inherited-page executable/CSP mutations now reach the stronger exact-parent-byte comparison before the old specialized messages. These should expect the current preservation rejection, or use an intentionally separate focused inspector when a specific diagnostic is the intended contract. Do not weaken the preservation check to satisfy the obsolete message.
- The preview package test asserts 690 cache assets and 566 HTML pages. Current inventory inspection showed 996 source offline assets, plus nine QA assets = **1,005** preview cache assets. There are 264 added HTML pages, so the unchanged inherited count implies **830** packaged HTML pages. These are derived expected totals; the complete package itself was not run before corpus assembly. Prefer deriving the counts from the closed current inventories and package recipe so the assertion is still exact.

**Fix:** migrate these assertions to the current validation layer. Preserve the prior validators for explicit historical fixtures. For each negative mutation, verify it changes the intended current bytes and that the current scope rejects it for the intended invariant. Run the complete preservation and package suites once the corpus is assembled.

**Impact:** release verification will fail even for a correct candidate. This finding does not show a runtime protection bypass; the sampled current rejection was correct. The Psychology Room workflow runs the preservation suite before the new content/browser tests, so this needs correction before CI can reach those checks.

## Requested compatibility change: bilingual reading locators

The current module schema accepts only a nonempty scalar `readings[].locator`; `load()` calls `.strip()`, and `module_page()` always renders the locator with `lang="en"`. Some newly authored modules contain `{en, pa}` locators. Those records currently fail closed; the issue is a schema mismatch, not silent loss of validated data.

A narrow proposal is supplied in `bilingual-locators.patch`:

1. Accept either a nonempty legacy string or a strict bilingual object validated by the existing `bi()` function.
2. Render a legacy string as escaped `<p lang="en">` in both page languages.
3. Render a paired locator's selected language as escaped `<p lang="en">` or `<p lang="pa">`.
4. Keep source ID validation and bilingual reading purpose validation independent.

`test_locator_proposal.py` passed four focused tests on an isolated copy of the builder. They cover unchanged complete module output for existing scalar locators in both languages; selected-language paired output; escaping and explicit legacy English metadata; and rejection of empty, malformed, missing-language, untranslated, extra-key, or mismatched-fact objects. The proposal has not been applied to source by this reviewer. Its test fixture path references the private book packet and should be adapted if retained as a repository test.

## Verified preservation and reviewed safeguards

An independent read-only comparison on the live checkout at **02:57:27 UTC** checked every inherited application file except `sw.js`, whose manifest/version update remained outstanding. **All 972 files matched the parent bytes exactly after removing the 488 exact generated connection blocks.** There were no missing files, duplicate/missing expected blocks, or residual byte differences. The comparison used Git blob hashes from the parent tree and the current pure connection renderer; it did not rely on a historical projection returning old bytes instead of checking the current checkout.

The implementation's main controls are coherent:

- `build-mind-science.py` creates static HTML and original SVG. Ordinary teaching text, source titles, book metadata, and citation text are escaped. Lesson/course/topic links resolve through closed known inventories. Module, section, source, and fact identifiers have bounded checks where they become destinations.
- The source pages carry `script-src 'none'`, `connect-src 'none'`, no forms or reader response fields, and a no-referrer policy. Native disclosures provide interaction without learner state. This review found no newly introduced browser tracking or network-call code in the connected renderer.
- The shared fact registry requires named/date-stamped independent checks and source IDs. Bilingual teaching must use the same recognized fact IDs. Numeric detection is explicitly heuristic and does not claim to prove every causal statement or spelled-out estimate; semantic source review remains necessary.
- Integrated conversations carry claims, supporting evidence, a distinction/limit, sources, and validated lesson links. Claim-specific certainty labels are explicitly editorial, separate from formal study ratings. Prerequisites are checked for cycles across the new modules.
- `mind_connections.py` is a bounded insertion/removal transform. Both prior generators call it after generating the original page. The current release scope checks the exact block and compares the remainder to immutable parent bytes, preserving old teaching and behavior.
- The new release inventory explicitly lists 108 modules, 12 topic hubs, 264 bilingual pages and 50 diagram files. The scope validator checks both the injected and actual on-disk executable-tool bytes against pins before executing generators. It checks exact offline inventory/hashes and unchanged worker behavior.
- Preview packaging adds only the known appearance script hash to static-page CSP, requires one inspected CSP, pins staged scripts, verifies that appearance code equals the reviewed parent, stages outside source, checks input stability, and guards replacement of an existing preview. The changed code does not publish or push by itself.

## Coverage and limits

The review inspected the new builder, connection transform, release inventory, scope helper, main content/browser tests, CSS, modified prior generators, offline builder, preview packager/appearance adapter, preview tests, CI changes and script-integrity policy changes. Snapshot digests and capture timestamps are in `source-snapshot.json`.

This was a review of code and targeted boundaries, not a completed release test run. Because the full corpus was not assembled, this reviewer did not claim a passing full generator check, all-link scan, corpus fact/source audit, full static/offline browser run, complete preview package, physical-device check, screen-reader speech check, or final deployed behavior. The original preservation check and four locator tests are the executed positive checks; the regex and obsolete-message reproductions are confirmed failures. Later source changes require their own diff inspection and refreshed checks.

The downstream release scope already rejects any emitted `{{fact:` text. The builder's early malformed-token guard is narrower than that final assertion, and some heading/summary fields use plain escaping rather than fact expansion. With no known current failing authored field in the sampled packets, this is a bounded robustness note: keep facts in supported prose fields or add an early allowed-field/token grammar check before future authors rely on token expansion everywhere. Do not describe the present numeric scanner as a proof of scientific accuracy.

## Recommended completion order

Correct F1 and F2, choose/apply the bilingual locator proposal, assemble the reviewed corpus, and run the existing complete gates on the actual candidate. Review the resulting output and device-preview behavior. Record this review as independent ChatGPT code review alongside its source hashes, while retaining the separate actual-Claude-review limitation.
