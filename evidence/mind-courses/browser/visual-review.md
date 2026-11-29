# Mind courses final browser and visual review

Status: PASS within the examined scope.

## Final canonical browser run

- Command: tests/mind-courses-browser.mjs, executed with the project Node runtime and installed Google Chrome in a fresh headless browser context.
- Browser: Chromium 158.0.8127.37.
- Result: exit 0; eight checks passed; 26 privacy audits passed.
- report.json and suite-console.log contain the final canonical run result.
- Before this rerun, all ten prior top-level evidence files (seven PNGs, report.json, suite-console.log and this review note) were preserved byte-for-byte in the b35b14d subdirectory. Existing archives were not changed.
- No application, content or harness edit was made for this rerun.

The suite exercised the 70-unit course inventory (26 AA, 20 clinical, 24 books), worked cases, native keyboard-operated teaching answers, English/Punjabi structure, source-access notes, reflow at 320/390/1280 pixels with light and dark system appearance, source-palette checks, 200% font reflow, coverage/source pages and previously unvisited offline lessons. The privacy checks recorded no page storage reads/writes, fetch calls, IndexedDB opens, beacons, cookies, page errors or external-media requests in the tested course interactions.

The final offline check used the real service worker with the browser context offline. From each localized risk lesson it clicked the urgent-help link beside the help-now section, reached the matching English or Punjabi about page, checked the document language, and verified that the #urgent-help destination was visible. Previously unvisited AA Step Twelve, clinical risk and Jung symbols lessons and their teaching answers also remained covered by the existing offline assertions.

## Screenshots inspected

The four changed reading and expanded-answer PNGs were opened individually and visually inspected after the final rerun. The other three final PNGs are byte-identical to the archived b35b14d screenshots already inspected in the prior run. These are dark-appearance screenshots; light-appearance verification was programmatic.

| Artifact | Inspection | Result |
| --- | --- | --- |
| clinical-reading-mobile-en.png | Complete working-alliance teaching paragraph and distinct source-record link labels | Readable; links wrap without clipped text or overlapping elements |
| clinical-reading-mobile-pa.png | Paired Punjabi teaching paragraph and distinct source-record link labels | Gurmukhi glyphs rendered; no missing-glyph boxes, collisions or clipped text observed |
| clinical-answer-mobile-en.png | Question, opened teaching answer and rationale | Complete answer visible within its disclosure panel |
| clinical-answer-mobile-pa.png | Paired Punjabi question, opened answer and rationale | Complete answer visible; no layout defect observed |
| courses-mobile.png | Byte-identical to the inspected prior course entrance, navigation and first course card | Clear reading order; urgent-help link visible |
| punjabi-mobile.png | Byte-identical to the inspected prior Punjabi header, navigation and contents | Heading and contents wrap within the mobile width; urgent-help link visible |
| clinical-desktop.png | Byte-identical to the inspected prior clinical header, full contents navigation and objectives | Desktop columns and text hierarchy remain readable; no overlap observed |

No actionable visual or browser integration issue was found in these examined views.

## Exact snapshot

| Item | Raw SHA-256 |
| --- | --- |
| clinical-course.json | adcda3cbdd724c6af8ce8244e3e04e2c76e05f5beec4c99f20041c5832fcc230 |
| recovery-course.json | 1e3db98ab2a3630417c77fbf2d286218b4529851f8df15dbf333ed61e504a17a |
| tests/mind-courses-browser.mjs | 5274fa00b8534598e94c864c40f4d699c74cfb9dcc8775d2e0f2b4c2a3067108 |
| report.json | 383d24928a5f1af417d7a5a74d591d3bde84b8fe470d6dc99b3658a02fa9dac2 |

Root confirmed the final canonical generation before this run. The final regeneration reported 86,065 English teaching words; this number is the generator's result, not a separate browser word count.

## Limits

This is a builder-run browser check and sampled visual inspection. It is not a physical-device test, screen-reader speech test, qualified clinical approval, fluent-Punjabi certification, Sikh review, or a visual inspection of every page. Source accuracy and the independent model content reviews are separate records.
