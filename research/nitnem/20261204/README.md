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

## Combined Nitnem study edition

The offline book and HTML reader now pair each of the 1,746 indexed Nitnem occurrences with its Gurmukhi and a bilingual meaning. The edition retains the original seven Bani sequences and all 369 passage studies. Its 13 prefatory occurrences and 23 additional metrical headings each have a bilingual note. In Rehras, 27 grouped source records expand into 167 individually explained lines and headings, in their evening wording and order.

Choose **Line by line · ਪੰਕਤੀਵਾਰ** in the HTML study selector or use the corresponding link at the start of an EPUB chapter. Japji Sahib (385 rows), Tav-Prasad Savaiye (40), and Kirtan Sohila (56) each have a word or language note and close reading for every indexed row. Additional close readings accompany 292 rows in 77 completely matched Jaap Sahib chhands and 84 constituent rows in the first five Rehras shabads. Every Bani retains Simple, Detailed, and Deep Study for every passage.

The [line notes and their source references](../20261209/) supplement the original teaching and the bound Nitnem course. The ten documented Savaiye wording differences and the additional passages in the 29-pauri Chaupai edition remain visible. Qualified Gurbani, language, editorial, and rights reviews remain open. The current study editions are private review copies.

Check both generated formats together after building them:

```sh
python3 tests/nitnem-family-line-reading.py ../family-study
```
