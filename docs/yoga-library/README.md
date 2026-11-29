# Yoga & breathing library (integration draft)

Bilingual educational content for optional wellbeing practice, with a separate place for origins, research and practical guidance. The integrated entry point is `yoga-library.html` at the repository root.

- `practice-data/yoga-library/` — the seven editable records, moved out of this documentation folder (schema `glp.yoga-library.v1`).
- `js/yoga-library-data.js` — generated, local data bundle; no network data service.
- `tools/build-yoga-library.mjs` — reproduces the bundle and script integrity pins. `--check` verifies without writing.
- `preview.html` — points to the integrated screen so there is only one current renderer.
- `docs/YOGA_PRANAYAMA_LIBRARY_20261129.md` — the original Claude research handoff, preserved as a historical source record. Its initial evidence and completeness wording is superseded by the corrected data and the integration review below.
- `docs/YOGA_LIBRARY_INTEGRATION_20261129.md` — what changed, evidence corrections, review limits, test commands and release boundary.

Validate with `node tests/helpers/yoga-library-check.mjs` and `node --test tests/yoga-library.mjs`. Regenerate the app bundle with `node tools/build-yoga-library.mjs` after editing data. Regenerate the candidate offline inventory and review record only after the complete candidate is stable.
