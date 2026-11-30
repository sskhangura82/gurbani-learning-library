# Full Granth continuation checkpoint

Siree Raag has complete English and Punjabi teaching drafts through **group 121 (QG0)**. Bachittar Natak, provider section **9HTU**, has drafts through **group 5 (HHE)**. The next complete groups are **Siree Raag 122 (TWC)** and **Bachittar Natak 6 (45S)**.

## New writing since 99ace4a

| Complete group | Original rows | Sections | EN/PA paragraph pairs | Bilingual word notes | Separate bilingual reflections |
| --- | ---: | ---: | ---: | ---: | ---: |
| [Siree Raag 121 (QG0)](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-121.md) | 27 | 9 | 27 | 9 | 1 |
| [Bachittar Natak 5 (HHE)](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-5.md) | 29 | 7 | 21 | 7 | 1 |
| **Added in this checkpoint** | **56** | **16** | **48** | **16** | **2** |

QG0 begins on Ang 66 and ends on Ang 67 at 8/4/21. The manuscript follows the refrain and all eight stanzas using Professor Sahib Singh’s word notes and running commentary for the second shabad on Darpan webpage 0066. Stanza 4 stays together across the Ang boundary. Its Detailed and Deep Study passages identify whom the craving for Maya overtakes in the commentator’s reading. [QG0 source inspection](../evidence/full-granth/authoring/wave-20261129-02/research/sireeraag-121-sources.json)

HHE covers the Bhujang Prayat heading and chhands 24–30 on provider pages 41–42. Pandit Giani Narain Singh’s printed pages 172–173 (PDF pages 167–168) contain the full verses and running commentary. The explanation of chhand 26 continues onto the second page. A separate vocabulary comparison for chhand 24 uses Sahib Singh’s glosses of the four traditional birth terms in Sorath on Ang 596. Chhand 27 distinguishes the verse’s ਕੀਟ from the commentator’s ਦਾਸ. [HHE source inspection](../evidence/full-granth/authoring/wave-20261129-02/research/bachittar-5-sources.json)

ChatGPT authored the Simple, Detailed and Deep Study explanations, word notes and reflections in both languages. Neither group has an inventory companion match. QG0 brings `sggs-batch-0015` to two of eight drafted groups and HHE brings `dasam-batch-0011` to five of nine.

## Draft coverage and verification

| Scope | Draft groups | Original rows |
| --- | ---: | ---: |
| Both authoring waves before this increment | 222 | 4,658 |
| Both authoring waves after this increment | 224 | 4,714 |
| Continuation wave alone | 121 | 2,808 |
| Siree Raag | 121 of 215 | 2,123 |
| Bachittar Natak | 5 of 123 | 128 |
| Akal Ustat | 26 of 26 | 1,101 |

The two waves contain 1,330 sections, 5,104 bilingual teaching pairs, 900 bilingual word notes and 224 separate bilingual reflections. Including the two previously admitted SGGS groups and the separately held KKH candidate gives 227 of 11,019 groups and 4,740 of 128,313 original rows. There are 10,792 groups and 123,573 rows without a located complete draft. [Progress manifest](../evidence/full-granth/authoring/wave-20261129-02/manifest.json)

Both new groups passed strict intake. Every original row matches the pinned text and order and has teaching at each depth. All 132 new English and Punjabi teaching, note and reflection strings match their manuscripts. The separate audit checked 155 pinned source chunks and 12,456 manuscript strings across both waves. It returned zero findings and exclusions. All nine local check commands passed, with 123 tests and zero failures or skips. GitHub reports CI against the pushed commit. [Coverage audit](../evidence/full-granth/authoring/wave-20261129-02/research/coverage-audit-20261130T035513Z.md) · [Local checks](../evidence/full-granth/authoring/wave-20261129-02/review/qg0-hhe-checks/summary.json)

## Reviews and open questions

The 222 prior canonical drafts, 435 prior review files and all 20 baseline cohort entries matched the starting commit. The regenerated register has 22 cohorts. The continuation retains its 33 successful Claude reports and the two earlier failed attempts. This pass made zero Claude calls. [Preservation record](../evidence/full-granth/authoring/wave-20261129-02/review/qg0-hhe-prior-preservation.json) · [Review register](../evidence/full-granth/authoring/wave-20261129-02/review/review-status.json)

- The four quota-blocked follow-ups cover Akal Ustat 161–210, Siree Raag 101–108, Akal Ustat 211–271 and Siree Raag 109–116. The first reading of Akal Ustat 211–271 left SN9 teaching and portions of GT0 and YWE unread. The earlier M13 numbering and Siree Raag C1–C10 questions remain open.
- Eight first reviews are unperformed. They cover Siree Raag 117–118, 119, 120 and 121, and Bachittar Natak 1–2, 3, 4 and 5. The two new requests bind the canonical drafts, manuscripts and source receipts by hash. No automatic retry is scheduled.
- For QG0, assess the service called for in the refrain, the condition governing the soul-bride imagery, the object of the verb at the Ang break and the implied subjects in the closing stanzas. [QG0 review request](../evidence/full-granth/authoring/wave-20261129-02/review/claude-sireeraag-121-request.txt)
- For HHE, assess the birth vocabulary, Kaal and Akal Purakh in the verse and commentary, the ਕੀਟ and ਦਾਸ images and the supplied reading of ਮਹਾਦੀਨ in chhand 27. The agency of conquest, the future forms and the sense of rescue and refuge at the close also require qualified review. [HHE review request](../evidence/full-granth/authoring/wave-20261129-02/review/claude-bachittar-5-request.txt)

Independent editorial, qualified Gurbani and qualified Punjabi review are **PENDING**. Rights verification is outstanding. Both drafts retain **publicationAllowed=false**. New runtime admissions, publications and qualified approvals are zero. The Jaap 165 proposal stays held. Steve retains merge and release authority.

## Resume from the Mac checkout

The clean local checkout at `/Users/stevekhangura/Projects/glp001-full-granth-20261129/source` and the remote branch `feature/full-granth-authoring-20261129` both pointed to `99ace4abd0c1a8043c195d850d6dac7501e513fe` before this batch. Verify the current heads before starting the next increment.

TWC has 27 original rows on Angs 67–68 and ends at 8/5/22. The next Dasam group, 45S, has 17 original rows on provider page 42, starting with the Rasaval heading and ending at chhand 34. The machine handoff records the pinned identities, hashes, current evidence and pending reviews. [Machine handoff](../evidence/full-granth/authoring/wave-20261129-02/review/continuation-qg0-hhe.json) · [Previous checkpoint](../evidence/full-granth/authoring/wave-20261129-02/review/continuation-hek-bx2.json) · [Authoring contract](FULL_GRANTH_AUTHORING_CONTRACT_20261129.md) · [Draft PR #92](https://github.com/sskhangura82/gurbani-learning-library/pull/92)
