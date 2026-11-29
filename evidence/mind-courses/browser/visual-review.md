# Mind courses browser and visual review

Status: PASS within the examined scope.

## Actual browser run

- Command: tests/mind-courses-browser.mjs, executed with the project Node runtime and installed Google Chrome in a fresh headless browser context.
- Browser: Chromium 158.0.8127.37.
- Result: exit 0; eight checks passed; 26 privacy audits passed.
- report.json and suite-console.log contain the recorded run result.
- No prior browser artifacts existed when this run began, so nothing needed archiving; no existing archives were changed.
- No application, content or harness correction was required during the run.

The suite exercised the 70-unit course inventory (26 AA, 20 clinical, 24 books), worked cases, native keyboard-operated teaching answers, English/Punjabi structure, source-access notes, reflow at 320/390/1280 pixels with light and dark system appearance, source-palette checks, 200% font reflow, coverage/source pages and previously unvisited offline lessons. The privacy checks recorded no page storage reads/writes, fetch calls, IndexedDB opens, beacons, cookies, page errors or external-media requests in the tested course interactions.

## Screenshots inspected

The seven saved PNGs below were opened as images and visually inspected. These are dark-appearance screenshots; the light-appearance verification in this run was programmatic.

| Artifact | Inspection | Result |
| --- | --- | --- |
| clinical-reading-mobile-en.png | Complete working-alliance teaching paragraph and source links | Readable; no clipped text or overlapping elements |
| clinical-reading-mobile-pa.png | Complete paired Punjabi teaching paragraph and source links | Gurmukhi glyphs rendered; no missing-glyph boxes, collisions or clipped text observed |
| clinical-answer-mobile-en.png | Question, opened teaching answer and rationale | Complete answer visible within its disclosure panel |
| clinical-answer-mobile-pa.png | Paired Punjabi question, opened answer and rationale | Complete answer visible; no layout defect observed |
| courses-mobile.png | Course entrance, navigation and first course card | Clear reading order; urgent-help link visible |
| punjabi-mobile.png | Punjabi lesson header, navigation and lesson contents | Heading and contents wrap within the mobile width; urgent-help link visible |
| clinical-desktop.png | Clinical lesson header, full contents navigation and objectives | Desktop columns and text hierarchy remain readable; no overlap observed |

No actionable visual or browser integration issue was found in these examined views.

## Snapshot and limits

Clinical content raw SHA-256 at generation: adcda3cbdd724c6af8ce8244e3e04e2c76e05f5beec4c99f20041c5832fcc230. Root confirmed no content edits or generation during the browser run.

This is a builder-run browser check and sampled visual inspection. It is not a physical-device test, screen-reader speech test, qualified clinical approval, fluent-Punjabi certification, Sikh review, or a visual inspection of every page. Source accuracy and the independent model content reviews are separate records.
