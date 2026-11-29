I inspected the delta (read-only: Read/Glob/Grep; nothing executed, nothing written).

# Follow-up review — Mind Room candidate `3926dbf` (delta from `85f85d8`)

**Verdict: all three blockers and the source-scan defect are closed. No remaining code blocker. Publication should remain conditional on the 14 CI workflows completing green at `3926dbf`, and on the receipt recording the repaired failures.**

## Blockers

**B1 — closed.** `tests/library-script-integrity.mjs:74` now asserts `448`; the description at `:54` reads "28 prior application pages and 383 added room pages". I re-derived both independently of the builder: `PSYCHOLOGY_LESSONS` = 61+48+31+18+6+7 = 171, × (9 fixed + 6 pathways + 6 sections + 171) = 192 ids → **384** pages (`tools/psychology-inventory.mjs:42-44`); the `expected` map is 15 + 384 + 3 legacy psychology pages + 9 = **411** keys; pins = 64 non-generated + 384 = **448**. "28 prior / 383 added" is correct because `psychology/index.html` falls inside the 384. `baselineUnpinned === 15` correctly left alone — line 60 still excludes every `PSYCHOLOGY_HTML` page.

**B2 — closed.** All five sites updated (`tests/preview-appearance.mjs:47, 187, 188, 199, 440`): `414`/`413`. Re-derived: `PAGE_FAMILIES` has 31 explicit entries (`appearance_overlay.py:15-47`, including `psychology/index.html`) plus 384 room pages with that one overlap → **414** keys, `simran.html` the sole `None` → **413** classified. The frozen transforms, six restricted static pages and the CSP/refusal tests are untouched.

**B3 — closed, including the second producer.** `tests/hukamnama-ingest.py:3-4` sets `sys.dont_write_bytecode = True` before `importlib`/`exec_module`; `tests/preview-appearance.mjs:21` now spawns `python -B`, which covers both `appearance_overlay.py` and `package-device-preview.py` imports; workflow-scope `PYTHONDONTWRITEBYTECODE: '1'` is set in all three named workflows (ahead of `jobs:`, so every job inherits). I swept for any remaining `tools/`-importing producer: `tests/psychology-room.mjs:145` calls `build-psychology-room.py` **without** `-B`, but that script self-guards at `tools/build-psychology-room.py:16` before `from mind_room_pages import MindPages`, so it is safe; `preview-package.py:15`, `shabados-original-importer.py:14`, `private-source-import-boundaries.py:12`, `psychology-preview-browser.mjs:13` and `mind-integration-scope.mjs:238` are all guarded. `tests/article-print-text.py` writes only `tests/__pycache__`, which the inventory does not police (`mind-integration-scope.mjs:180-181` is scoped to `application()` and `tools/`). The robust script-level fix and the belt-and-braces env were both applied, as recommended.

**Scan-link defect — closed, and closed the right way.** `mind_room_pages.py:189` now emits `/page/leaf{leaf}/mode/1up`, i.e. it hands the provider the stored identifier instead of recomputing a display index, so correctness no longer rests on arithmetic. `psychology/library-james.html` contains 542 `leaf` links and zero `n` links; `catalog.json:72` has no trailing slash, so `rstrip('/')` and the test's expectation string agree exactly; leaf 0 cannot arise (leaves 7–550). The `_0017.jp2`/`_0275.jp2`/`_0550.jp2` image witnesses independently show image file index = source leaf, and `provider-evidence.json` records all 542 reader leaves present in the flattened provider data. The new assertion at `tests/mind-room-browser.mjs:109` locks all 542 URLs to their own leaf.

## New rendering changes — no concrete issue found

- **Focus labels** (`mind_room_pages.py:121`): escaped via `e()`, bilingual for all 7 focus groups in `connections.json`, rendered before each quotation. On `connection-responsibility-repair{,-pa}.html` both labels appear and differ, making the two non-contiguous selections explicit; the original and context line sets are byte-identical to before, and `.gurbani-context a` still matches exactly one anchor so the existing reader-link assertion is unaffected. Context-unit labels were already rendered in the `<summary>`, so the panel is now label-complete.
- **Home audience note** (`build-psychology-room.py:222`): one bilingual `quiet-note` paragraph, present in `index.html` and `index-pa.html`, no gate, no storage, `h1` unchanged so the browser check at `mind-room-browser.mjs:49` holds.
- **`private-library-navigation-smoke.mjs:45`**: the `h1` expectation is corrected to the current generated title. That was a fourth stale expectation outside my earlier inspection scope; the change tightens rather than relaxes the check (no-password and study-route assertions intact). Since the patch is cumulative from `85f85d8`, this is consistent with the 14 green runs at `c6c7768`.
- Both edited generators are inside the declared boundary (`build-psychology-room.py` is in `MIND_EDITABLE_TOOLS`; `mind_room_pages.py` is a declared new tool and a pinned generator input, `mind-integration-scope.mjs:135`).
- Minor, non-blocking: the label is an unassociated `<p>` rather than `<figcaption>`/`aria-labelledby`; on the five single-group lessons it is mildly redundant with the context label.

## Provenance of the evidence

What I verified myself is the reading above: literals, inventory arithmetic, guard placement, generated bytes, and renderer↔test agreement. **Builder-run, not reproduced by me:** every PASS claim — the bytecode validation runs with both variables `ABSENT`, the 14 CI runs at `c6c7768`, the 21 contract/preservation and 9 browser checks, the 537-asset/414-HTML package, worker-hash regeneration, and the byte-exact James reproduction. **Still outstanding as before:** qualified human clinical, Punjabi and Sikh-specialist review, and physical iPhone/Android/VoiceOver acceptance.

## Conditions and residual risks

1. The 14 workflows must finish green at `3926dbf` (accepted as a condition).
2. `docs/MIND_ROOM_INTEGRATION_20261129.md:68-80` still records no failures and defers to the receipt. The receipt must list B1–B3, the `h1` expectation, and the scan-link defect with its repair; the only doc change here is Godwyn→Godwin at line 49.
3. `leafN` resolution is client-side provider code pinned in evidence to one `details-bookreader.min.js` build, and the browser test forbids external requests, so no test can catch a provider change. The failure mode is now a visible landing on the first page rather than a silent off-by-one — acceptable, worth noting in the receipt.
4. Three of 542 leaves were visually witnessed; the remaining 539 rest on provider data.
5. Earlier limitation 1 is downgraded, not closed: `verify-james-reconstruction.py` lives under `evidence/`, is not CI-wired (`ciIntegration: NOT_CONFIGURED`), and needs 9 printed-page overrides plus the authored TOC/framing hash. It is honestly labelled `NEW_RECONSTRUCTION_NOT_RECOVERED_ORIGINAL_IMPORTER`.
6. Earlier non-blocking items 4–8 (≈2.6 MB precache with no byte budget, conditional outer-boundary chaining, no generator-level en/pa structural constraint, receipt key naming) are unchanged by this delta.
