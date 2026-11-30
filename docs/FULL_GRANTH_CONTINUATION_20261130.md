# Full Granth continuation checkpoint

Siree Raag now has bilingual draft teaching through group **119 (KF2)**. Bachittar Natak, provider section **9HTU**, has draft teaching through group **3 (E8N)**. The next complete groups are **120 (HEK)** and **4 (BX2)**.

## Resume the build

The Mac checkout is `/Users/stevekhangura/Projects/glp001-full-granth-20261129/source`. Its branch is `feature/full-granth-authoring-20261129` on [draft PR #92](https://github.com/sskhangura82/gurbani-learning-library/pull/92). The clean checkout and remote branch matched `324795e366e0d3bebe78c2338f2b70be0aa5413e` before this increment. Verify the current local and remote heads before continuing. The [machine handoff](../evidence/full-granth/authoring/wave-20261129-02/review/continuation-kf2-e8n.json) records the next group identities and hashes. Use the [authoring contract](FULL_GRANTH_AUTHORING_CONTRACT_20261129.md) and the [review register](../evidence/full-granth/authoring/wave-20261129-02/review/review-status.json).

| Next group | Source boundary | Original rows |
| --- | --- | ---: |
| Siree Raag 120 (HEK) | Ang 66, Mahalla 3, ending 8/3/20 | 27 |
| Bachittar Natak 4 (BX2) | Provider page 41, Rasaval heading and chhands 20–23 | 17 |

## New writing since 324795e

| Complete group | Original rows | Teaching sections | EN/PA paragraph pairs | Bilingual word notes | Separate bilingual reflections |
| --- | ---: | ---: | ---: | ---: | ---: |
| [Siree Raag 119 (KF2)](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-119.md) | 19 | 9 | 27 | 7 | 1 |
| [Bachittar Natak 3 (E8N)](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-3.md) | 69 | 17 | 51 | 13 | 1 |
| **Added** | **88** | **26** | **78** | **20** | **2** |

KF2 covers the refrain and eight stanzas on Ang 65. Its three depths draw on Professor Sahib Singh’s word explanations and running commentary for the complete shabad on Darpan webpage 0065. For example, the closing explanation distinguishes deeds in stanza 1 from mercy in stanza 8. [KF2 source inspection](../evidence/full-granth/authoring/wave-20261129-02/research/sireeraag-119-sources.json)

E8N covers the Bhujang Prayat heading and chhands 3–19 on provider pages 39–41. The teaching follows Pandit Giani Narain Singh’s verse and running commentary in volume 1, printed pages 168–171 (PDF pages 163–166). The explanations for chhands 11 and 16 continue across printed page breaks. Magnification confirmed the local gloss ਅਰੋਗ in chhand 9. The draft conveys freedom from illness in both languages. The teaching for chhand 18 also identifies the right hand as a detail supplied by the commentator. [E8N source inspection](../evidence/full-granth/authoring/wave-20261129-02/research/bachittar-3-sources.json)

ChatGPT authored the explanations, word notes and separate reflection for each group. The receipts identify the edition, exact inspection scope and source hashes. Both groups have zero companion matches. KF2 completes the nine-group inventory batch `sggs-batch-0014`. E8N brings `dasam-batch-0011` to three of nine complete draft groups.

## Current totals and validation

Across both waves, **220 drafts cover 4,614 original rows**, up from 218 and 4,526 at the [preceding checkpoint](../evidence/full-granth/authoring/wave-20261129-02/review/continuation-20261130-bounded-117-118-bachittar-1-2.json). The 220 contain 1,301 sections, 5,017 EN/PA paragraph pairs, 871 bilingual word notes and 220 bilingual reflections. The current wave accounts for 117 groups and 2,708 rows. Siree Raag stands at **119/215 groups and 2,069 rows**, Bachittar Natak at **3/123 groups and 82 rows**, and Akal Ustat at **26/26 groups and 1,101 rows**.

Including the two previously admitted SGGS groups and the held KKH draft gives 223 of 11,019 groups and 4,640 of 128,313 original rows. There are 10,796 groups and 123,673 rows without a located complete draft. [Progress manifest](../evidence/full-granth/authoring/wave-20261129-02/manifest.json)

Both new drafts passed strict intake, including the pinned original text, row identities and order. Each depth covers every row in its section. The separate recount verified 155 pinned chunks, all 117 current-wave drafts, and all 12,216 English and Punjabi teaching, note and reflection strings against the manuscripts across both waves. This increment contributed 200 of those strings. There were zero findings or exclusions. The progress builder now skips subdirectories when collecting individual evidence files, so earlier check-log directories can coexist with new receipts. [Coverage audit](../evidence/full-granth/authoring/wave-20261129-02/research/coverage-audit-20261130T031255Z.md)

All nine local check commands passed, with 123 tests and zero failures or skips. They cover curriculum, intake and UI, integration preservation, source and script integrity, bundles and integrity hashes. GitHub CI belongs to the exact pushed commit. [Local checks and log hashes](../evidence/full-granth/authoring/wave-20261129-02/review/kf2-e8n-checks/summary.json)

## Reviews and unresolved readings

All 218 prior canonical drafts, 403 prior review files and 16 prior cohort records match the baseline. The current register has 18 cohorts and 33 successful continuation-wave Claude reports. This pass made zero Claude calls. There are four quota-blocked follow-ups and four unperformed first reviews. The first reviews cover Siree Raag 117–118, Bachittar Natak 1–2, KF2 and E8N. The register binds each request to its inputs. No automatic retry is scheduled. [Preservation record](../evidence/full-granth/authoring/wave-20261129-02/review/kf2-e8n-prior-preservation.json)

- The four quota-blocked cohorts are Akal Ustat 161–210, Siree Raag 101–108, Akal Ustat 211–271 and Siree Raag 109–116. The first reading of Akal Ustat 211–271 left SN9 teaching and portions of GT0 and YWE unread. The M13 numbering question and the Siree Raag 109–116 C1–C10 questions remain open.
- KF2 needs qualified review of the implied speakers in stanza 3, the Guru as the implied gift in stanza 4, and the referent of ਜਿਸੁ and the giver of Naam in stanzas 7–8.
- E8N needs qualified review of the terms ਨ੍ਰਿਬਾਣੰ and ਮਹਾ ਦੀਨ ਦੀਨੰ, the varying senses of ਕਾਮ and ਭੋਗ, and the commentary’s readings of ਅਨੂਪੰ, Rati, the hands and the closing conch/fire image. The two new requests list the specific passages and lexical questions. [KF2 request](../evidence/full-granth/authoring/wave-20261129-02/review/claude-sireeraag-119-request.txt) · [E8N request](../evidence/full-granth/authoring/wave-20261129-02/review/claude-bachittar-3-request.txt)

Independent editorial, qualified Gurbani and qualified Punjabi gates are **PENDING**. Rights verification is outstanding. Both drafts retain **publicationAllowed=false**. New runtime admissions, publications and qualified approvals are all zero. Changes are confined to documentation and authoring evidence. The legacy Jaap 165 proposal stays held. Steve retains merge and release authority.
