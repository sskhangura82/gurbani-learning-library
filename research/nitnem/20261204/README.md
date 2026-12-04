# Nitnem family study manuscripts

Each of the 369 study passages has a Simple, Detailed and Deep Study draft in English and Punjabi. Each manuscript retains its own source IDs, sequence and edition. A family may study the private preview while the interpretations, Punjabi, rights and Savaiye collation await review.

| Bani | Sections | Manuscript |
| --- | ---: | --- |
| Japji Sahib | 42 | [Three-level study](japji-three-level.json) |
| Jaap Sahib | 199 | [Three-level study](jaap-three-level-bilingual.json) |
| Tav-Prasad Savaiye | 10 | [Three-level study and source variants](savaiye-bilingual-nitnem-study.json) |
| Benti Chaupai Sahib | 29 | [Three-level study and reading boundaries](chaupai-three-level-bilingual.json) |
| Anand Sahib | 40 | [Three-level study](anand-three-level-bilingual.json) |
| Rehras Sahib | 44 | [Three-level study for this evening sequence](rehras-three-level-bilingual.json) |
| Kirtan Sohila | 5 | [Three-level study](sohila-three-level.json) |

The [passage audit](study-coverage.json) lists each source occurrence, prior teaching fields, draft languages and levels. Rehras occurrences retain their own reader identities and contribute zero additional Full Granth rows. The [preview checks](preview-checks.json) record tested passages, devices simulated, source digests and remaining device checks.

## Study on a phone

The family EPUB opens in a book reader. The self-contained HTML edition provides Bani, passage, language and level selectors. Each edition is an offline review copy. The staged reader also provides passage-specific links from Japji and Nitnem Study mode.

From the project root, build both editions with the first command below. Use the second command to produce the private reader in a new directory outside the checkout.

```sh
python3 tools/nitnem-review/build.py ../family-study
python3 tools/nitnem-review/stage.py ../family-reader-review
```

The [first Savaiye reading](savaiye-independent-first-read.json) raised questions about the teaching and its sources. The [second reading](savaiye-independent-second-read.json) compared all 40 verse rows in the two digital editions and confirmed the ten word-form notes. The [author response](savaiye-author-response.json) records the subsequent teaching corrections, printed-page checks and four separately verified preface correspondences. Qualified Gurbani, Punjabi, editorial and rights reviews remain open.
