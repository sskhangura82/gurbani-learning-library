# Mind courses: response to independent infrastructure review

The first Claude review examined a frozen partial infrastructure snapshot before the full editorial build. Its findings are retained in `evidence/mind-courses/review/infrastructure-review.md`, with the changed-file manifest beside it. That review was explicitly not content or release approval.

## Corrections implemented

| Finding | Correction | Verification boundary |
|---|---|---|
| B1: source worker test omitted new assets | Added the independently declared course asset group to the required release inventory. | `tests/service-worker.mjs` checks every URL and byte hash. |
| B2: worker upgrade test omitted new assets | Added the same declared group to the real-browser upgrade fixture. | `tests/library-script-integrity-offline.mjs` checks complete installation and failed updates. |
| B3: appearance population counts were stale | Kept the six earlier restrictive pages and the 152 new course pages as separately asserted populations. | `tests/preview-appearance.mjs` checks each hash-only CSP allowance. |
| B4: isolated packager fixture lacked the new inventory module | Copied the course inventory into that fixture. | `tests/preview-package.py` runs the actual packager in its isolated checkout. |
| B5: preservation error expectation described an obsolete check | Updated the test to expect the actual immutable-parent check for the old room stylesheet. | `tests/psychology-room.mjs`. |
| B6: injected worker bytes were not bound to disk | Included every editable application file, including `sw.js`, in the before/after disk comparison. | A new negative test supplies a semantically identical but byte-different worker and requires rejection. |
| S1: unreachable historical validation code | Removed the dead release validator and its unused derivation helpers; retained parent-union archive verification and the historical views. Added the explicit 171-reference-lesson generator assertion. | Actual candidate validation always precedes access to historical snapshots. |
| S2: compound assertion messages obscured which protection ran | Each assertion now names one real check. Negative tests target the specific parent-byte, inherited-tool, reviewed-tool or disk-binding protection. | Focused preservation mutation tests. |
| S3: QA receipt omitted the new CSP allowance population | Added `courseAppearanceScriptHashAllowances`, separate from the six earlier static allowances. | The package fixture asserts both exact sets. |
| S4: bilingual completeness was too weak | Every bilingual list must have matching cardinality; every Punjabi teaching field must contain Gurmukhi; every unit must contain at least 3,000 Gurmukhi characters in substantive teaching fields. The catalog records this measure. | The builder and a negative test reject missing counterparts and source identifiers substituted for translation. These checks do not establish translation quality. |
| S5: identifier and anchor validation gaps | Validated closed course/module identifiers, reserved section anchors and the AA chapter routing table; escaped generated link paths. | Build-time validation and the complete internal-link/fragment scan. |
| S6: packaged course behavior was not exercised | Added actual packaged English/Punjabi course navigation, native answer reveals, mobile layouts, and explicit Day/Amrit choices under both OS appearance settings. | `tests/psychology-preview-browser.mjs`. |

## Other corrections

Visible number spacing was corrected. Package labels consistently identify QA11. The offline builder reads its version from the course inventory. Legacy script-tag checks are case-insensitive. The book chapter test compares whole chapter numbers, so chapter 11 cannot accidentally satisfy a chapter 1 requirement. The appearance fixture uses `python3`.

A separate visual check found that an OS-light media rule could override an explicit Amrit preference on the new static pages. That rule now applies only when no explicit theme exists, and the packaged browser check asserts the actual computed background color. Punjabi-specific layout selectors now match the page's language attribute correctly.

The main Mind entrance opens the expanded AA course and the first extended trauma-book unit directly. The earlier 171 lessons remain available as reference material and retain their original application bytes outside the two generated homepages.

## Evidence and acceptance

Final automated results and subsequent independent review are recorded separately against the complete candidate. No result from this initial partial review is presented as a successful release gate.

The content remains an AI-assisted educational draft. These code, source-access and AI peer checks do not substitute for qualified clinical review, fluent Punjabi review, supervised professional education, or physical-device acceptance.

## Complete technical review and focused follow-up

The next actual Claude review examined the complete corrected infrastructure and found no definite blocker. Its full report and code manifest are `technical-complete-review.md` and `technical-complete-snapshot.json` in the review evidence directory. Six focused concerns were then addressed:

| Finding | Correction |
|---|---|
| SF1: language-switch attribute depended on upstream identifier validation | Escaped the generated switch URL at the interpolation itself. |
| SF2: Python packaging test compared two values from one receipt | Independently pinned 690 cache assets and 566 staged HTML pages in the standalone package test. |
| SF3: static course light colors differed from the room | Copied the existing Day palette exactly into the OS-light fallback; explicit QA theme choices still take precedence. The existing source-browser loop now checks computed background colors. |
| SF4: external reading and internal source-record links had identical names | Internal links now say “Source access record” followed by the title, with language markup for the English title. |
| SF5: lesson contents omitted major sections | Added stable, reserved anchors and complete in-page navigation for objectives, misunderstandings, the exercise, connections and related learning. |
| SF6: the script-policy test did not pin its stated page count | Asserted the 563-page inventory as well as exact page sets and all 448 existing script pins. |

The renderer also validates prerequisite cycles during authoring, localizes reference links with fragments, and has a fixed bilingual urgent-help route in every course navigation and the risk lesson's help section. The destination and matching English/Punjabi anchors were inspected. The Preview 11 guide labels were made consistent. These are small corrections to the reviewed implementation and are included in the subsequent focused review, not silently attributed to the previous snapshot.

The preliminary core test also caught a stale worker-version mutation that did not change the candidate. It now mutates COURSE_VERSION and asserts changed bytes before expecting rejection. A missing isolated-worktree tool dependency was an environment issue; the existing project toolchain resolved it. Failed and repaired preliminary logs are retained separately from final candidate results.

## Final corrections follow-up

Actual Claude re-examined the bounded technical, clinical and books corrections. It found no definite blocker and accepted the documented source-based decisions where an earlier recommendation was inaccurate. The complete report and metadata are `corrections-followup-review.md` and `.json` in the review evidence directory. Three residual technical items were then resolved:

| Finding | Correction and final verification |
|---|---|
| Source-link names still collided outside the reading list | All internal source-record links now append the localized “access record” label; English source titles retain correct language markup. Generated English/Punjabi reading and answer screenshots were inspected. |
| The risk lesson's in-body help depended on an unvalidated section id | The builder now requires `help-now` in `clinical-risk-referral`. The declared urgent-help target exists in both languages. |
| The offline browser exercise did not follow the help route | The real-worker offline block now follows the in-body urgent-help link from both language versions, verifies the destination language and visible urgent-help anchor. Both routes passed in the final browser run. |

The existing room Day palette and course fallback were also compared directly and are identical. Both urgent-help pages are declared in the retained offline inventory. The complete final local run passed 64 contract tests, eight new-course browser checks with 26 privacy audits, six package tests, 15 appearance checks and six packaged-browser checks. The actual final input hashes are recorded with those results. The final focused independent follow-up separately checks the AA corrections against primary passages and these three technical remedies.

## Release follow-up outcome

The final actual Claude follow-up read the complete AA correction diff, the specified primary passages, both complete Traditions/Concepts forms, relevant paired Punjabi fields, the three technical corrections and five generated pages. It found no definite blocker and closed all three technical items. The exact scope, optional editorial refinements and review limits are preserved in `release-followup-review.md`, with metadata and the root-verified input manifest beside it. No further runtime changes were made after this review: the published source is `420cd2b0422bd996654acf150275acc5d79d7997`.

The review's remaining suggestions are explicitly nonblocking editorial refinements and remain visible in its report; they are not represented as completed. This release does not claim exhaustive line-by-line commentary, a full recording audit, or qualified human acceptance.

All fourteen hosted source workflows passed that runtime commit. QA11 was published by normal fast-forward to `d24711deac6cb7d95276157010b53e7a0610fc61`; GitHub Pages deployment succeeded. Twenty-one selected live routes, metadata files and the worker returned HTTP 200 and matched the tested package bytes. Publication receipts are under `evidence/mind-courses/final/`.
