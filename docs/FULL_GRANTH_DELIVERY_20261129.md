# Full Granth study expansion — delivery record

## Result and current limit

The full-collection study browser is implemented at `collections/learning/index.html`. It covers every source group in the two already retained original-text editions and connects earlier Bani studies where a specific recorded comparison supports a companion link. It does not claim that all teaching has been written.

| Measure | Sri Guru Granth Sahib Ji | Sri Dasam Granth Sahib |
| --- | ---: | ---: |
| Source locator range | Ang 1–1430 | Provider pages 1–1428 |
| Complete provider groups | 5,549 | 5,470 |
| Original source records | 60,555 | 67,758 |
| Existing native three-level draft groups | 2 | 0 |
| Groups with linked earlier studies | 618 | 19 |

The original records include headings and other source rows; these totals are not verse counts. Provider group boundaries and pagination are edition-specific. The source bibliography and notices remain attached to the original readers.

The earlier standalone readers contain 950 passage-study drafts and 4,514 English/Punjabi line-meaning pairs. Their actual field coverage is recorded separately by language. This is not a count of 950 complete bilingual three-depth lessons. The catalog links 835 authored companions across 637 full-reader groups; 114 authored units remain unmatched and one repeated invocation remains ambiguous. None is silently transplanted into a new edition.

## Learner experience

The new page lets a reader select either collection, filter by section or Ang/page, search opening words or source-group ID, and find existing studies or native three-level drafts. It displays each of the six English/Punjabi level states independently. Original reading, earlier-edition companions, and admitted native drafts remain visibly distinct.

Long companion lists expand within ordinary page flow. Japji links give an exact Contents instruction because the preserved reader can restore a saved position instead of honoring a fragment. Sukhmani and Nitnem retain their existing passage routes. The page introduces no personal storage, remote AI, analytics, or new account flow.

Simple gives the direct meaning in clear language. Detailed explains the passage's lines, vocabulary and context. Deep Study adds supported close reading and named interpretive sources. These are content requirements, not labels that can be filled with the same paragraph.

## Writing pipeline

There are 11,017 groups still missing admitted native teaching, organized into 682 bounded, ordered writing batches. These batches are an inventory, not scheduled or running jobs. Each preserves whole source groups and section boundaries.

`tools/full-granth-lesson-intake.mjs` creates exact-source authoring templates and validates submitted bilingual, three-depth drafts. It rejects changed original text, missing or duplicated coverage, absent language/depth content, invalid references, and self-granted review or publication. A successful intake is only `STRUCTURALLY_VALID_DRAFT_ONLY`; it does not establish semantic accuracy, prove that the author inspected a source, admit a runtime lesson, or grant qualified approval.

The first new Dasam authoring attempt is complete as a held draft: KKH, the opening and Chhand 1 of Jaap Sahib, with all ten original records covered at all three depths in English and Punjabi. Claude produced the draft; independent review caught interpretation and Punjabi-text problems. The original response is retained, the first submission was rejected by strict intake, and a separately attributed editorial amendment passes structural validation. All formal review fields remain pending, and the draft is not added to the runtime catalog. The complete readable draft is `docs/FULL_GRANTH_DASAM_KKH_DRAFT_20261129.md`; the source identities, source inspections, amendments and validation receipt are under `evidence/full-granth/authoring/KKH/`. No unreported authoring jobs continue in the background.

The authoring contract records the established division of work: Claude writes source-grounded educational drafts, ChatGPT handles engineering and independent checks, and qualified Gurbani/Punjabi review remains distinct. Steve retains merge and release authority.

## Verification actually performed

- **41 tests passed** across the curriculum generator, adversarial draft intake, actual-script DOM harness, combined application preservation, and Psychology Room preservation suites.
- The inventory deterministically regenerates from both pinned manifests and all source chunks. Matching removes only the explicitly declared ASCII pause marks and collapses whitespace; raw differences are retained.
- Script integrity checks passed for 380 HTML pages and 417 script occurrences. Six existing module bundles reproduced from their 41 source inputs. The worker retains its previous behavior with 496 exact cached assets, including four new study assets.
- Direct Chromium browser checks verified SGGS and Dasam filters, six level/language statuses, the long Jaap companion list, Jaap Chhand 2 and Sukhmani opening passage navigation, Japji Contents guidance, invalid-link clearing and recovery, and layouts at 390px and 834px iframe widths. The measured content widths were 375px and 819px with no horizontal overflow.
- A browser-discovered oversized sticky panel was removed; the long study section now scrolls in normal document flow. A regression assertion covers this change.
- The affected legacy input, script-integrity and private-cache tests passed after updating their explicit fixture inventories. The worker simulation passed all nine assertions. Historical freeze hashes, private-asset refusal and negative loader/cache cases remain intact. Two absent local historical Git objects were fetched exactly, and their affected checks passed on targeted rerun.
- Independent ChatGPT peer inspection found no concrete blocker in the corrected intake or preservation projection. This is a software/source-boundary review, not qualified Sikh scholarship or Punjabi approval.

The browser observation record is `evidence/full-granth/browser-check.json`. The tests use synthetic mutations and do not inspect personal saved learning. Existing scripture, teaching files, reading behavior and private ciphertext remain protected by the composed preservation checks.

## Delivery boundary

This record describes the source branch and a local review preview. It does not report a production merge, a live QA publication, physical iPhone/iPad acceptance, or complete three-level teaching. The QA10 packager is prepared for 380 source HTML pages and 496 source cached assets, producing 383 packaged HTML pages and 505 cached assets. It pins the last observed QA predecessor `afd924ae4399b1f11abcf0af33be1669f1f1862c`; a publication still requires a fresh remote-predecessor check. The study page keeps its own session-only Day/Night control, while the eight existing shared-appearance adaptations remain unchanged. Nine packaging tests, fifteen appearance checks, thirteen Hukamnama overlay checks and seventeen YouTube overlay checks passed. Direct Chromium interaction with the staged QA10 package loaded the verified study catalog and opened the existing LLL Punjabi Deep Study lesson. These checks describe a local staged package, not a live release.

New authoring attempts and actual editorial outcomes must be recorded separately with exact source and draft identities. An unfinished batch remains unfinished even when its scaffold, bibliography and code tests pass.
