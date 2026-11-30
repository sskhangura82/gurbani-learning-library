# Full Granth authoring continuation

Checkpoint 20261130T223905Z. Work continues on draft PR [#92](https://github.com/sskhangura82/gurbani-learning-library/pull/92).

| Collection | First unwritten provider group | Contiguous teaching through | Further orders already drafted |
| --- | --- | ---: | --- |
| Siree Raag | Section drafted in full | 215 | None |
| Bachittar Natak | Section drafted in full | 123 | None |
| Raag Maajh | 179 (E5P), 9 rows | 178 | 187, 188, 189, 190, 191, 192, 193, 194 |
| Chandi Charittar Ukat Bilas | Section drafted in full | 108 | None |
| Raag Gauree | 3 (H81), 9 rows | 2 | 420, 421, 422 |
| Chandi Charittar | 5 (MV8), 17 rows | 4 | 33, 34, 35, 36, 37, 38, 39, 40, 41, 42 |

Before resuming, fetch the authoring branch and compare PR #92’s actual head. Use the first unwritten group and skip every already registered group. The JSON checkpoint includes the exact unit and chunk identifiers and hashes.

## Measured progress

| Collection | Written groups / pinned groups | Written rows / pinned rows |
| --- | ---: | ---: |
| Sri Guru Granth Sahib Ji | 457 / 5,549 | 6,267 / 60,555 |
| Sri Dasam Granth Sahib Ji | 292 / 5,470 | 4,949 / 67,758 |

Across both authoring waves, 749 groups contain 11,216 pinned rows, 2,206 teaching sections, 2,206 Simple, 4,521 Detailed and 2,236 Deep Study English/Punjabi paragraph pairs, 2,320 word notes and 749 separate reflections.

The 25% thresholds are 2,755 groups and 32,079 rows. The two draft waves need 2,006 further groups and 20,863 further rows respectively. Two earlier admissions and one held candidate are recorded separately.

Of the 749 written groups, 749 cite at least one classified external teaching witness and 441 cite two or more. In 227 groups there are at least two named commentaries. Individual locators may cover only some lines. Translation, mediated study, historical comparison and commentary have distinct source roles in the [source coverage register](../evidence/full-granth/authoring/wave-20261129-02/research/source-coverage.json).

The current wave has 531 first-review requests pending. Qualified Gurbani, qualified Punjabi and formal editorial approvals remain at zero.

## Resume the authoring batch

Fetch the PR branch and match its head to the remote before writing. The table above lists the exact first unwritten group in each section. Check the manifest for completed groups beyond that cursor. In a separate checkout, use the following commands from the repository root, replacing placeholders with the pinned collection, unit and cohort key.

```sh
wave=evidence/full-granth/authoring/wave-20261129-02
node tools/full-granth-lesson-intake.mjs template COLLECTION UNIT_ID /path/to/new-draft.json
node tools/full-granth-lesson-intake.mjs validate /path/to/new-draft.json
python3 "$wave/research/close-authored-groups.py" COHORT_KEY
node "$wave/research/build-review-status.mjs"
node "$wave/research/build-progress-manifest.mjs"
node "$wave/research/audit-coverage-20261129.mjs"
python3 "$wave/research/count-witnesses.py"
```

Before closing an authored group, place the complete canonical JSON in the wave’s collection-specific drafts directory and its dated inspection evidence in research/COHORT_KEY-sources.json. Record matching companion IDs and consult their existing teaching when present. The closing tool validates the pinned rows and writes the manuscript, receipt and pending review request. Recount the corpus, update this handoff, commit only draft evidence and the handoff, and push to the draft branch.

## Written teaching in this session

| Collection | Order | Unit | Original rows | Manuscript |
| --- | ---: | --- | ---: | --- |
| 2QFW (sggs) | 1 | HXD | 14 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-1.md) |
| 2QFW (sggs) | 2 | TDH | 13 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-2.md) |
| 2QFW (sggs) | 3 | 2X3 | 13 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-3.md) |
| 2QFW (sggs) | 4 | 5ZU | 13 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-4.md) |
| 2QFW (sggs) | 5 | LEQ | 13 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-5.md) |
| 2QFW (sggs) | 6 | 9RA | 13 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-6.md) |
| 2QFW (sggs) | 7 | CG1 | 14 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-7.md) |
| 2QFW (sggs) | 8 | MRB | 17 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-8.md) |
| 2QFW (sggs) | 9 | HRV | 13 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-9.md) |
| 2QFW (sggs) | 10 | MSF | 13 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-10.md) |
| 2QFW (sggs) | 11 | 9MM | 13 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-11.md) |
| 2QFW (sggs) | 12 | ZK5 | 13 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-12.md) |
| 2QFW (sggs) | 13 | 8T6 | 13 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-13.md) |
| 2QFW (sggs) | 14 | NA5 | 13 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-14.md) |
| 2QFW (sggs) | 15 | H0N | 13 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-15.md) |
| 2QFW (sggs) | 16 | PM9 | 13 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-16.md) |
| 2QFW (sggs) | 17 | F03 | 13 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-17.md) |
| 2QFW (sggs) | 18 | AP1 | 13 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-18.md) |
| 2QFW (sggs) | 19 | 6YU | 13 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-19.md) |
| 2QFW (sggs) | 20 | FJC | 13 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-20.md) |
| 2QFW (sggs) | 21 | W9Z | 13 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-21.md) |
| 2QFW (sggs) | 22 | 8Q6 | 13 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-22.md) |
| 2QFW (sggs) | 23 | AF5 | 13 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-23.md) |
| 2QFW (sggs) | 24 | Q5A | 13 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-24.md) |
| 2QFW (sggs) | 25 | N5V | 13 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-25.md) |
| 2QFW (sggs) | 26 | ZBQ | 13 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-26.md) |
| 2QFW (sggs) | 27 | WEL | 13 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-27.md) |
| 2QFW (sggs) | 28 | D69 | 13 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-28.md) |
| 2QFW (sggs) | 29 | DKE | 13 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-29.md) |
| 2QFW (sggs) | 30 | CAU | 13 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-30.md) |
| 2QFW (sggs) | 31 | QEJ | 13 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-31.md) |
| 2QFW (sggs) | 32 | 8S9 | 13 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-32.md) |
| 2QFW (sggs) | 33 | LPQ | 13 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-33.md) |
| 2QFW (sggs) | 34 | CDX | 13 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-34.md) |
| 2QFW (sggs) | 35 | LSP | 13 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-35.md) |
| 2QFW (sggs) | 36 | 4LS | 13 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-36.md) |
| 2QFW (sggs) | 37 | EZ7 | 13 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-37.md) |
| 2QFW (sggs) | 38 | HHZ | 13 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-38.md) |
| 2QFW (sggs) | 39 | 9AU | 13 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-39.md) |
| 2QFW (sggs) | 40 | 530 | 13 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-40.md) |
| 2QFW (sggs) | 41 | LKN | 13 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-41.md) |
| 2QFW (sggs) | 42 | 5J1 | 13 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-42.md) |
| 2QFW (sggs) | 43 | J0B | 13 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-43.md) |
| 2QFW (sggs) | 44 | 8GW | 13 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-44.md) |
| 2QFW (sggs) | 45 | AUC | 13 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-45.md) |
| 2QFW (sggs) | 46 | 2TZ | 13 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-46.md) |
| 2QFW (sggs) | 47 | 2VR | 13 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-47.md) |
| 2QFW (sggs) | 48 | 8HV | 13 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-48.md) |
| 2QFW (sggs) | 49 | 9DQ | 13 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-49.md) |
| 2QFW (sggs) | 50 | 04T | 13 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-50.md) |
| 2QFW (sggs) | 51 | 2YH | 28 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-51.md) |
| 2QFW (sggs) | 52 | 9D0 | 27 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-52.md) |
| 2QFW (sggs) | 53 | HPN | 27 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-53.md) |
| 2QFW (sggs) | 54 | EML | 27 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-54.md) |
| 2QFW (sggs) | 55 | BKS | 27 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-55.md) |
| 2QFW (sggs) | 56 | 0KN | 27 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-56.md) |
| 2QFW (sggs) | 57 | V3A | 27 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-57.md) |
| 2QFW (sggs) | 58 | FUQ | 27 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-58.md) |
| 2QFW (sggs) | 59 | 01P | 27 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-59.md) |
| 2QFW (sggs) | 60 | SHZ | 27 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-60.md) |
| 2QFW (sggs) | 61 | WLL | 27 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-61.md) |
| 2QFW (sggs) | 62 | SAK | 27 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-62.md) |
| 2QFW (sggs) | 63 | 2RZ | 27 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-63.md) |
| 2QFW (sggs) | 64 | 1RK | 27 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-64.md) |
| 2QFW (sggs) | 65 | ERX | 27 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-65.md) |
| 2QFW (sggs) | 66 | CF0 | 27 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-66.md) |
| 2QFW (sggs) | 67 | 083 | 27 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-67.md) |
| 2QFW (sggs) | 68 | ZFV | 27 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-68.md) |
| 2QFW (sggs) | 69 | CL6 | 27 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-69.md) |
| 2QFW (sggs) | 70 | W09 | 27 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-70.md) |
| 2QFW (sggs) | 71 | QUZ | 27 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-71.md) |
| 2QFW (sggs) | 72 | 0X4 | 27 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-72.md) |
| 2QFW (sggs) | 73 | 4SJ | 27 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-73.md) |
| 2QFW (sggs) | 74 | 00H | 27 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-74.md) |
| 2QFW (sggs) | 75 | WBL | 27 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-75.md) |
| 2QFW (sggs) | 76 | JYA | 27 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-76.md) |
| 2QFW (sggs) | 77 | 4GY | 27 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-77.md) |
| 2QFW (sggs) | 78 | 6XK | 27 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-78.md) |
| 2QFW (sggs) | 79 | LLM | 27 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-79.md) |
| 2QFW (sggs) | 80 | 67P | 30 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-80.md) |
| 2QFW (sggs) | 81 | 2KZ | 27 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-81.md) |
| 2QFW (sggs) | 82 | 4WG | 27 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-82.md) |
| 2QFW (sggs) | 83 | XEU | 27 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-83.md) |
| 2QFW (sggs) | 84 | RQU | 27 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-84.md) |
| 2QFW (sggs) | 85 | RZ2 | 27 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-85.md) |
| 2QFW (sggs) | 86 | GEW | 28 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-86.md) |
| 2QFW (sggs) | 87 | PR1 | 27 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-87.md) |
| 2QFW (sggs) | 88 | AUS | 27 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-88.md) |
| 2QFW (sggs) | 89 | J8M | 11 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-89.md) |
| 2QFW (sggs) | 90 | FME | 12 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-90.md) |
| 2QFW (sggs) | 91 | KWB | 9 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-91.md) |
| 2QFW (sggs) | 92 | B8R | 9 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-92.md) |
| 2QFW (sggs) | 93 | HSB | 9 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-93.md) |
| 2QFW (sggs) | 94 | 6JN | 9 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-94.md) |
| 2QFW (sggs) | 95 | NJ0 | 9 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-95.md) |
| 2QFW (sggs) | 96 | KP6 | 9 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-96.md) |
| 2QFW (sggs) | 97 | 056 | 9 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-97.md) |
| 2QFW (sggs) | 98 | 4DH | 9 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-98.md) |
| 2QFW (sggs) | 99 | GMK | 9 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-99.md) |
| 2QFW (sggs) | 100 | CUF | 9 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-100.md) |
| 2QFW (sggs) | 101 | 2MZ | 9 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-101.md) |
| 2QFW (sggs) | 102 | D1Z | 10 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-102.md) |
| 2QFW (sggs) | 103 | 1Z7 | 8 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-103.md) |
| 2QFW (sggs) | 104 | ZEQ | 38 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-104.md) |
| 2QFW (sggs) | 105 | JD2 | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-105.md) |
| 2QFW (sggs) | 106 | 0FH | 17 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-106.md) |
| 2QFW (sggs) | 107 | CZ2 | 6 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-107.md) |
| 2QFW (sggs) | 108 | Y3G | 9 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-108.md) |
| 2QFW (sggs) | 109 | QHL | 7 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-109.md) |
| 2QFW (sggs) | 110 | E20 | 8 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-110.md) |
| 2QFW (sggs) | 111 | 7VV | 9 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-111.md) |
| 2QFW (sggs) | 112 | P5M | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-112.md) |
| 2QFW (sggs) | 113 | G4S | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-113.md) |
| 2QFW (sggs) | 114 | 4MW | 9 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-114.md) |
| 2QFW (sggs) | 115 | MSY | 7 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-115.md) |
| 2QFW (sggs) | 116 | DWZ | 7 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-116.md) |
| 2QFW (sggs) | 117 | C9D | 9 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-117.md) |
| 2QFW (sggs) | 118 | 8W4 | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-118.md) |
| 2QFW (sggs) | 119 | BKC | 7 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-119.md) |
| 2QFW (sggs) | 120 | NMR | 9 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-120.md) |
| 2QFW (sggs) | 121 | MXA | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-121.md) |
| 2QFW (sggs) | 122 | TZC | 6 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-122.md) |
| 2QFW (sggs) | 123 | VWF | 9 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-123.md) |
| 2QFW (sggs) | 124 | QCY | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-124.md) |
| 2QFW (sggs) | 125 | 1WV | 6 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-125.md) |
| 2QFW (sggs) | 126 | EB4 | 6 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-126.md) |
| 2QFW (sggs) | 127 | X2Q | 9 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-127.md) |
| 2QFW (sggs) | 128 | W4E | 6 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-128.md) |
| 2QFW (sggs) | 129 | 51X | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-129.md) |
| 2QFW (sggs) | 130 | EWD | 9 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-130.md) |
| 2QFW (sggs) | 131 | GUF | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-131.md) |
| 2QFW (sggs) | 132 | 4CD | 4 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-132.md) |
| 2QFW (sggs) | 133 | NUH | 4 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-133.md) |
| 2QFW (sggs) | 134 | 1PW | 4 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-134.md) |
| 2QFW (sggs) | 135 | AP9 | 9 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-135.md) |
| 2QFW (sggs) | 136 | 0PE | 9 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-136.md) |
| 2QFW (sggs) | 137 | 6DK | 7 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-137.md) |
| 2QFW (sggs) | 138 | EZ8 | 9 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-138.md) |
| 2QFW (sggs) | 139 | 2A2 | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-139.md) |
| 2QFW (sggs) | 140 | SQN | 6 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-140.md) |
| 2QFW (sggs) | 141 | 5BG | 9 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-141.md) |
| 2QFW (sggs) | 142 | AT9 | 9 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-142.md) |
| 2QFW (sggs) | 143 | 5TV | 15 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-143.md) |
| 2QFW (sggs) | 144 | YJQ | 9 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-144.md) |
| 2QFW (sggs) | 145 | LQ2 | 4 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-145.md) |
| 2QFW (sggs) | 146 | DTD | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-146.md) |
| 2QFW (sggs) | 147 | 263 | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-147.md) |
| 2QFW (sggs) | 148 | QA4 | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-148.md) |
| 2QFW (sggs) | 149 | NP0 | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-149.md) |
| 2QFW (sggs) | 150 | 024 | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-150.md) |
| 2QFW (sggs) | 151 | 6L9 | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-151.md) |
| 2QFW (sggs) | 152 | 2QC | 9 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-152.md) |
| 2QFW (sggs) | 153 | 3Y6 | 7 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-153.md) |
| 2QFW (sggs) | 154 | WUX | 8 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-154.md) |
| 2QFW (sggs) | 155 | DEM | 9 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-155.md) |
| 2QFW (sggs) | 156 | MDQ | 9 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-156.md) |
| 2QFW (sggs) | 157 | 3BM | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-157.md) |
| 2QFW (sggs) | 158 | 6UN | 9 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-158.md) |
| 2QFW (sggs) | 159 | RDC | 7 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-159.md) |
| 2QFW (sggs) | 160 | N3W | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-160.md) |
| 2QFW (sggs) | 161 | 0Y2 | 9 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-161.md) |
| 2QFW (sggs) | 162 | T1L | 11 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-162.md) |
| 2QFW (sggs) | 163 | ZN1 | 6 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-163.md) |
| 2QFW (sggs) | 164 | AEZ | 9 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-164.md) |
| 2QFW (sggs) | 165 | 9VT | 13 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-165.md) |
| 2QFW (sggs) | 166 | 7ZG | 7 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-166.md) |
| 2QFW (sggs) | 167 | B5N | 9 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-167.md) |
| 2QFW (sggs) | 168 | DPC | 8 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-168.md) |
| 2QFW (sggs) | 169 | X73 | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-169.md) |
| 2QFW (sggs) | 170 | BB7 | 9 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-170.md) |
| 2QFW (sggs) | 171 | YPM | 4 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-171.md) |
| 2QFW (sggs) | 172 | QHQ | 7 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-172.md) |
| 2QFW (sggs) | 173 | YV1 | 9 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-173.md) |
| 2QFW (sggs) | 174 | 2NH | 4 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-174.md) |
| 2QFW (sggs) | 175 | REY | 4 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-175.md) |
| 2QFW (sggs) | 176 | 8AM | 9 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-176.md) |
| 2QFW (sggs) | 177 | N37 | 7 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-177.md) |
| 2QFW (sggs) | 178 | M39 | 8 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-178.md) |
| 2QFW (sggs) | 187 | AQA | 3 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-187.md) |
| 2QFW (sggs) | 188 | E2K | 9 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-188.md) |
| 2QFW (sggs) | 189 | MS7 | 25 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-189.md) |
| 2QFW (sggs) | 190 | 1EE | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-190.md) |
| 2QFW (sggs) | 191 | WS8 | 9 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-191.md) |
| 2QFW (sggs) | 192 | U3K | 3 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-192.md) |
| 2QFW (sggs) | 193 | WLS | 8 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-193.md) |
| 2QFW (sggs) | 194 | 6U5 | 9 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/maajh-194.md) |
| F6EB (sggs) | 1 | AL5 | 16 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/gauree-1.md) |
| F6EB (sggs) | 2 | J6W | 19 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/gauree-2.md) |
| F6EB (sggs) | 420 | J9V | 7 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/gauree-420.md) |
| F6EB (sggs) | 421 | 45C | 11 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/gauree-421.md) |
| F6EB (sggs) | 422 | ULS | 12 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/gauree-422.md) |
| Y3BC (sggs) | 135 | 983 | 32 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-135.md) |
| Y3BC (sggs) | 136 | 5VL | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-136.md) |
| Y3BC (sggs) | 137 | WY5 | 7 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-137.md) |
| Y3BC (sggs) | 138 | NBP | 3 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-138.md) |
| Y3BC (sggs) | 139 | YHD | 7 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-139.md) |
| Y3BC (sggs) | 140 | 7BZ | 3 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-140.md) |
| Y3BC (sggs) | 141 | F3Q | 7 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-141.md) |
| Y3BC (sggs) | 142 | FCZ | 3 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-142.md) |
| Y3BC (sggs) | 143 | 0T2 | 7 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-143.md) |
| Y3BC (sggs) | 144 | CV9 | 3 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-144.md) |
| Y3BC (sggs) | 145 | H29 | 7 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-145.md) |
| Y3BC (sggs) | 146 | VWL | 44 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-146.md) |
| Y3BC (sggs) | 147 | F07 | 8 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-147.md) |
| Y3BC (sggs) | 148 | WRL | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-148.md) |
| Y3BC (sggs) | 149 | UP0 | 6 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-149.md) |
| Y3BC (sggs) | 150 | 8FC | 3 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-150.md) |
| Y3BC (sggs) | 151 | 3SY | 3 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-151.md) |
| Y3BC (sggs) | 152 | VKN | 6 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-152.md) |
| Y3BC (sggs) | 153 | VEE | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-153.md) |
| Y3BC (sggs) | 154 | 09B | 3 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-154.md) |
| Y3BC (sggs) | 155 | A18 | 6 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-155.md) |
| Y3BC (sggs) | 156 | MEU | 9 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-156.md) |
| Y3BC (sggs) | 157 | FVL | 3 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-157.md) |
| Y3BC (sggs) | 158 | H54 | 6 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-158.md) |
| Y3BC (sggs) | 159 | DN7 | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-159.md) |
| Y3BC (sggs) | 160 | UTJ | 4 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-160.md) |
| Y3BC (sggs) | 161 | VW2 | 6 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-161.md) |
| Y3BC (sggs) | 162 | 2A1 | 4 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-162.md) |
| Y3BC (sggs) | 163 | 02W | 3 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-163.md) |
| Y3BC (sggs) | 164 | 5DN | 6 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-164.md) |
| Y3BC (sggs) | 165 | WJ0 | 4 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-165.md) |
| Y3BC (sggs) | 166 | TW2 | 7 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-166.md) |
| Y3BC (sggs) | 167 | 7Y9 | 6 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-167.md) |
| Y3BC (sggs) | 168 | EPE | 7 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-168.md) |
| Y3BC (sggs) | 169 | D95 | 7 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-169.md) |
| Y3BC (sggs) | 170 | FBA | 6 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-170.md) |
| Y3BC (sggs) | 171 | L3A | 9 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-171.md) |
| Y3BC (sggs) | 172 | 9ML | 9 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-172.md) |
| Y3BC (sggs) | 173 | 2NL | 6 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-173.md) |
| Y3BC (sggs) | 174 | B6Z | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-174.md) |
| Y3BC (sggs) | 175 | 9KH | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-175.md) |
| Y3BC (sggs) | 176 | MGY | 6 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-176.md) |
| Y3BC (sggs) | 177 | 8D8 | 9 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-177.md) |
| Y3BC (sggs) | 178 | A2V | 7 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-178.md) |
| Y3BC (sggs) | 179 | 3WY | 6 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-179.md) |
| Y3BC (sggs) | 180 | 9RC | 10 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-180.md) |
| Y3BC (sggs) | 181 | E04 | 12 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-181.md) |
| Y3BC (sggs) | 182 | 8SJ | 6 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-182.md) |
| Y3BC (sggs) | 183 | JWV | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-183.md) |
| Y3BC (sggs) | 184 | NRX | 6 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-184.md) |
| Y3BC (sggs) | 185 | DGM | 6 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-185.md) |
| Y3BC (sggs) | 186 | 8ZJ | 8 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-186.md) |
| Y3BC (sggs) | 187 | JH5 | 7 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-187.md) |
| Y3BC (sggs) | 188 | 8N8 | 10 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-188.md) |
| Y3BC (sggs) | 189 | L10 | 6 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-189.md) |
| Y3BC (sggs) | 190 | Z7B | 3 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-190.md) |
| Y3BC (sggs) | 191 | E33 | 3 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-191.md) |
| Y3BC (sggs) | 192 | 65S | 6 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-192.md) |
| Y3BC (sggs) | 193 | T40 | 8 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-193.md) |
| Y3BC (sggs) | 194 | 3M9 | 6 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-194.md) |
| Y3BC (sggs) | 195 | DXW | 6 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-195.md) |
| Y3BC (sggs) | 196 | A0K | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-196.md) |
| Y3BC (sggs) | 197 | 5FA | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-197.md) |
| Y3BC (sggs) | 198 | Q2S | 6 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-198.md) |
| Y3BC (sggs) | 199 | 2Y8 | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-199.md) |
| Y3BC (sggs) | 200 | NVB | 8 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-200.md) |
| Y3BC (sggs) | 201 | 655 | 6 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-201.md) |
| Y3BC (sggs) | 202 | YKA | 4 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-202.md) |
| Y3BC (sggs) | 203 | 9TN | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-203.md) |
| Y3BC (sggs) | 204 | ZXU | 6 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-204.md) |
| Y3BC (sggs) | 205 | AN0 | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-205.md) |
| Y3BC (sggs) | 206 | 5LK | 3 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-206.md) |
| Y3BC (sggs) | 207 | 8LR | 6 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-207.md) |
| Y3BC (sggs) | 208 | BWG | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-208.md) |
| Y3BC (sggs) | 209 | S5Q | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-209.md) |
| Y3BC (sggs) | 210 | F22 | 6 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-210.md) |
| Y3BC (sggs) | 211 | SQT | 14 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-211.md) |
| Y3BC (sggs) | 212 | Q0W | 16 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-212.md) |
| Y3BC (sggs) | 213 | Q9L | 11 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-213.md) |
| Y3BC (sggs) | 214 | 23C | 24 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-214.md) |
| Y3BC (sggs) | 215 | 0T9 | 9 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/sireeraag-215.md) |
| 9HTU (dasam) | 19 | 0NA | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-19.md) |
| 9HTU (dasam) | 20 | A0R | 9 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-20.md) |
| 9HTU (dasam) | 21 | XBB | 13 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-21.md) |
| 9HTU (dasam) | 22 | 7N9 | 42 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-22.md) |
| 9HTU (dasam) | 23 | RRS | 6 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-23.md) |
| 9HTU (dasam) | 24 | M3W | 3 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-24.md) |
| 9HTU (dasam) | 25 | S58 | 25 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-25.md) |
| 9HTU (dasam) | 26 | 3WS | 3 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-26.md) |
| 9HTU (dasam) | 27 | GSS | 33 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-27.md) |
| 9HTU (dasam) | 28 | GWQ | 3 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-28.md) |
| 9HTU (dasam) | 29 | H0W | 65 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-29.md) |
| 9HTU (dasam) | 30 | 4NU | 3 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-30.md) |
| 9HTU (dasam) | 31 | 4PF | 6 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-31.md) |
| 9HTU (dasam) | 32 | GC5 | 21 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-32.md) |
| 9HTU (dasam) | 33 | 23Z | 13 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-33.md) |
| 9HTU (dasam) | 34 | 8PM | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-34.md) |
| 9HTU (dasam) | 35 | L41 | 37 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-35.md) |
| 9HTU (dasam) | 36 | A88 | 81 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-36.md) |
| 9HTU (dasam) | 37 | E0Q | 25 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-37.md) |
| 9HTU (dasam) | 38 | BTD | 17 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-38.md) |
| 9HTU (dasam) | 39 | 4R3 | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-39.md) |
| 9HTU (dasam) | 40 | 0ZG | 7 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-40.md) |
| 9HTU (dasam) | 41 | 66R | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-41.md) |
| 9HTU (dasam) | 42 | Y3M | 6 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-42.md) |
| 9HTU (dasam) | 43 | 6P5 | 13 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-43.md) |
| 9HTU (dasam) | 44 | BA2 | 13 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-44.md) |
| 9HTU (dasam) | 45 | S6Y | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-45.md) |
| 9HTU (dasam) | 46 | DDF | 3 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-46.md) |
| 9HTU (dasam) | 47 | 8CM | 10 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-47.md) |
| 9HTU (dasam) | 48 | 98S | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-48.md) |
| 9HTU (dasam) | 49 | QAE | 3 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-49.md) |
| 9HTU (dasam) | 50 | 4GB | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-50.md) |
| 9HTU (dasam) | 51 | 90Y | 3 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-51.md) |
| 9HTU (dasam) | 52 | C9C | 41 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-52.md) |
| 9HTU (dasam) | 53 | BT3 | 6 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-53.md) |
| 9HTU (dasam) | 54 | 5AS | 21 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-54.md) |
| 9HTU (dasam) | 55 | ERM | 94 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-55.md) |
| 9HTU (dasam) | 56 | GS1 | 6 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-56.md) |
| 9HTU (dasam) | 57 | 4YS | 3 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-57.md) |
| 9HTU (dasam) | 58 | F0A | 13 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-58.md) |
| 9HTU (dasam) | 59 | G5H | 29 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-59.md) |
| 9HTU (dasam) | 60 | YPD | 25 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-60.md) |
| 9HTU (dasam) | 61 | 3YV | 3 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-61.md) |
| 9HTU (dasam) | 62 | 417 | 13 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-62.md) |
| 9HTU (dasam) | 63 | FY9 | 9 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-63.md) |
| 9HTU (dasam) | 64 | DDM | 13 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-64.md) |
| 9HTU (dasam) | 65 | 561 | 3 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-65.md) |
| 9HTU (dasam) | 66 | R99 | 9 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-66.md) |
| 9HTU (dasam) | 67 | P3Y | 3 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-67.md) |
| 9HTU (dasam) | 68 | KAZ | 3 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-68.md) |
| 9HTU (dasam) | 69 | DV8 | 13 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-69.md) |
| 9HTU (dasam) | 70 | R1V | 4 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-70.md) |
| 9HTU (dasam) | 71 | JN3 | 15 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-71.md) |
| 9HTU (dasam) | 72 | PZE | 14 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-72.md) |
| 9HTU (dasam) | 73 | H8D | 37 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-73.md) |
| 9HTU (dasam) | 74 | NMM | 17 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-74.md) |
| 9HTU (dasam) | 75 | JXA | 9 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-75.md) |
| 9HTU (dasam) | 76 | ERZ | 3 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-76.md) |
| 9HTU (dasam) | 77 | 5LA | 13 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-77.md) |
| 9HTU (dasam) | 78 | BEC | 3 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-78.md) |
| 9HTU (dasam) | 79 | GLW | 29 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-79.md) |
| 9HTU (dasam) | 80 | TKR | 21 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-80.md) |
| 9HTU (dasam) | 81 | A1M | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-81.md) |
| 9HTU (dasam) | 82 | HQX | 6 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-82.md) |
| 9HTU (dasam) | 83 | 4Z4 | 10 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-83.md) |
| 9HTU (dasam) | 84 | W9V | 21 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-84.md) |
| 9HTU (dasam) | 85 | 5T8 | 13 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-85.md) |
| 9HTU (dasam) | 86 | 2S4 | 17 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-86.md) |
| 9HTU (dasam) | 87 | Q34 | 3 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-87.md) |
| 9HTU (dasam) | 88 | HQW | 29 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-88.md) |
| 9HTU (dasam) | 89 | 4MN | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-89.md) |
| 9HTU (dasam) | 90 | 19F | 4 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-90.md) |
| 9HTU (dasam) | 91 | 48R | 17 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-91.md) |
| 9HTU (dasam) | 92 | KHJ | 9 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-92.md) |
| 9HTU (dasam) | 93 | XPY | 9 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-93.md) |
| 9HTU (dasam) | 94 | JFE | 6 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-94.md) |
| 9HTU (dasam) | 95 | 82R | 14 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-95.md) |
| 9HTU (dasam) | 96 | YVW | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-96.md) |
| 9HTU (dasam) | 97 | GPD | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-97.md) |
| 9HTU (dasam) | 98 | UCS | 3 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-98.md) |
| 9HTU (dasam) | 99 | CYY | 33 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-99.md) |
| 9HTU (dasam) | 100 | TNR | 37 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-100.md) |
| 9HTU (dasam) | 101 | 8KA | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-101.md) |
| 9HTU (dasam) | 102 | 5TT | 29 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-102.md) |
| 9HTU (dasam) | 103 | 80G | 41 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-103.md) |
| 9HTU (dasam) | 104 | 6G1 | 9 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-104.md) |
| 9HTU (dasam) | 105 | B84 | 33 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-105.md) |
| 9HTU (dasam) | 106 | 7CG | 3 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-106.md) |
| 9HTU (dasam) | 107 | AWT | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-107.md) |
| 9HTU (dasam) | 108 | PXY | 9 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-108.md) |
| 9HTU (dasam) | 109 | 55K | 7 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-109.md) |
| 9HTU (dasam) | 110 | WST | 21 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-110.md) |
| 9HTU (dasam) | 111 | DAP | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-111.md) |
| 9HTU (dasam) | 112 | T92 | 14 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-112.md) |
| 9HTU (dasam) | 113 | 7PN | 21 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-113.md) |
| 9HTU (dasam) | 114 | HDF | 13 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-114.md) |
| 9HTU (dasam) | 115 | HER | 3 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-115.md) |
| 9HTU (dasam) | 116 | G7J | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-116.md) |
| 9HTU (dasam) | 117 | RGF | 3 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-117.md) |
| 9HTU (dasam) | 118 | 7EK | 6 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-118.md) |
| 9HTU (dasam) | 119 | D7J | 86 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-119.md) |
| 9HTU (dasam) | 120 | L92 | 3 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-120.md) |
| 9HTU (dasam) | 121 | 2DY | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-121.md) |
| 9HTU (dasam) | 122 | BS2 | 6 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-122.md) |
| 9HTU (dasam) | 123 | 690 | 46 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/bachittar-123.md) |
| FRUQ (dasam) | 1 | 3FX | 24 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandicharitr-1.md) |
| FRUQ (dasam) | 2 | EET | 25 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandicharitr-2.md) |
| FRUQ (dasam) | 3 | ZVQ | 3 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandicharitr-3.md) |
| FRUQ (dasam) | 4 | AHW | 13 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandicharitr-4.md) |
| FRUQ (dasam) | 33 | 942 | 10 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandicharitr-33.md) |
| FRUQ (dasam) | 34 | 86M | 4 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandicharitr-34.md) |
| FRUQ (dasam) | 35 | 78K | 13 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandicharitr-35.md) |
| FRUQ (dasam) | 36 | 9T7 | 25 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandicharitr-36.md) |
| FRUQ (dasam) | 37 | PEE | 25 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandicharitr-37.md) |
| FRUQ (dasam) | 38 | 1CU | 3 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandicharitr-38.md) |
| FRUQ (dasam) | 39 | JG9 | 13 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandicharitr-39.md) |
| FRUQ (dasam) | 40 | E0G | 17 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandicharitr-40.md) |
| FRUQ (dasam) | 41 | F4Y | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandicharitr-41.md) |
| FRUQ (dasam) | 42 | FFM | 38 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandicharitr-42.md) |
| OVYN (dasam) | 1 | 824 | 9 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-1.md) |
| OVYN (dasam) | 2 | 2F8 | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-2.md) |
| OVYN (dasam) | 3 | K3J | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-3.md) |
| OVYN (dasam) | 4 | 12S | 3 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-4.md) |
| OVYN (dasam) | 5 | 70S | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-5.md) |
| OVYN (dasam) | 6 | 89P | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-6.md) |
| OVYN (dasam) | 7 | L31 | 10 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-7.md) |
| OVYN (dasam) | 8 | M0V | 3 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-8.md) |
| OVYN (dasam) | 9 | CAX | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-9.md) |
| OVYN (dasam) | 10 | R3W | 4 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-10.md) |
| OVYN (dasam) | 11 | MMR | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-11.md) |
| OVYN (dasam) | 12 | FAQ | 21 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-12.md) |
| OVYN (dasam) | 13 | 11R | 7 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-13.md) |
| OVYN (dasam) | 14 | 2NG | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-14.md) |
| OVYN (dasam) | 15 | TJ2 | 7 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-15.md) |
| OVYN (dasam) | 16 | 0HK | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-16.md) |
| OVYN (dasam) | 17 | F25 | 11 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-17.md) |
| OVYN (dasam) | 18 | 2C1 | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-18.md) |
| OVYN (dasam) | 19 | DAV | 3 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-19.md) |
| OVYN (dasam) | 20 | D8G | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-20.md) |
| OVYN (dasam) | 21 | CM4 | 3 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-21.md) |
| OVYN (dasam) | 22 | ARZ | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-22.md) |
| OVYN (dasam) | 23 | A63 | 7 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-23.md) |
| OVYN (dasam) | 24 | 2NW | 9 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-24.md) |
| OVYN (dasam) | 25 | KKF | 3 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-25.md) |
| OVYN (dasam) | 26 | 7NE | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-26.md) |
| OVYN (dasam) | 27 | NJP | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-27.md) |
| OVYN (dasam) | 28 | L5G | 21 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-28.md) |
| OVYN (dasam) | 29 | 1MM | 3 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-29.md) |
| OVYN (dasam) | 30 | MJX | 6 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-30.md) |
| OVYN (dasam) | 31 | L4Z | 3 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-31.md) |
| OVYN (dasam) | 32 | 4J2 | 9 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-32.md) |
| OVYN (dasam) | 33 | 84N | 7 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-33.md) |
| OVYN (dasam) | 34 | 8PJ | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-34.md) |
| OVYN (dasam) | 35 | NR3 | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-35.md) |
| OVYN (dasam) | 36 | 01D | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-36.md) |
| OVYN (dasam) | 37 | 8D0 | 3 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-37.md) |
| OVYN (dasam) | 38 | A3V | 25 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-38.md) |
| OVYN (dasam) | 39 | EUA | 3 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-39.md) |
| OVYN (dasam) | 40 | 7J4 | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-40.md) |
| OVYN (dasam) | 41 | 2DF | 3 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-41.md) |
| OVYN (dasam) | 42 | CSU | 13 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-42.md) |
| OVYN (dasam) | 43 | 756 | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-43.md) |
| OVYN (dasam) | 44 | RET | 9 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-44.md) |
| OVYN (dasam) | 45 | 8RP | 15 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-45.md) |
| OVYN (dasam) | 46 | QZK | 3 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-46.md) |
| OVYN (dasam) | 47 | C2M | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-47.md) |
| OVYN (dasam) | 48 | 764 | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-48.md) |
| OVYN (dasam) | 49 | 9FA | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-49.md) |
| OVYN (dasam) | 50 | E36 | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-50.md) |
| OVYN (dasam) | 51 | C6G | 9 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-51.md) |
| OVYN (dasam) | 52 | 1SB | 13 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-52.md) |
| OVYN (dasam) | 53 | J1N | 4 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-53.md) |
| OVYN (dasam) | 54 | N9N | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-54.md) |
| OVYN (dasam) | 55 | L3J | 13 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-55.md) |
| OVYN (dasam) | 56 | F7U | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-56.md) |
| OVYN (dasam) | 57 | GQN | 3 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-57.md) |
| OVYN (dasam) | 58 | BHW | 30 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-58.md) |
| OVYN (dasam) | 59 | GN6 | 3 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-59.md) |
| OVYN (dasam) | 60 | ANF | 9 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-60.md) |
| OVYN (dasam) | 61 | 86B | 3 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-61.md) |
| OVYN (dasam) | 62 | C8K | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-62.md) |
| OVYN (dasam) | 63 | 6XS | 13 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-63.md) |
| OVYN (dasam) | 64 | P0R | 3 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-64.md) |
| OVYN (dasam) | 65 | 8C7 | 3 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-65.md) |
| OVYN (dasam) | 66 | U41 | 25 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-66.md) |
| OVYN (dasam) | 67 | 4HX | 3 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-67.md) |
| OVYN (dasam) | 68 | BE9 | 17 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-68.md) |
| OVYN (dasam) | 69 | 4D9 | 3 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-69.md) |
| OVYN (dasam) | 70 | 3QM | 13 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-70.md) |
| OVYN (dasam) | 71 | 4CG | 3 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-71.md) |
| OVYN (dasam) | 72 | L78 | 25 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-72.md) |
| OVYN (dasam) | 73 | KW8 | 3 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-73.md) |
| OVYN (dasam) | 74 | GPK | 41 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-74.md) |
| OVYN (dasam) | 75 | 96V | 3 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-75.md) |
| OVYN (dasam) | 76 | 2T6 | 13 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-76.md) |
| OVYN (dasam) | 77 | FUW | 3 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-77.md) |
| OVYN (dasam) | 78 | XQ5 | 17 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-78.md) |
| OVYN (dasam) | 79 | EZC | 4 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-79.md) |
| OVYN (dasam) | 80 | 484 | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-80.md) |
| OVYN (dasam) | 81 | 6E1 | 3 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-81.md) |
| OVYN (dasam) | 82 | G7R | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-82.md) |
| OVYN (dasam) | 83 | Q4H | 3 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-83.md) |
| OVYN (dasam) | 84 | 6T1 | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-84.md) |
| OVYN (dasam) | 85 | WWJ | 3 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-85.md) |
| OVYN (dasam) | 86 | UUM | 9 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-86.md) |
| OVYN (dasam) | 87 | XF7 | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-87.md) |
| OVYN (dasam) | 88 | 53Y | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-88.md) |
| OVYN (dasam) | 89 | YQN | 3 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-89.md) |
| OVYN (dasam) | 90 | JBQ | 13 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-90.md) |
| OVYN (dasam) | 91 | JV3 | 3 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-91.md) |
| OVYN (dasam) | 92 | PX6 | 62 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-92.md) |
| OVYN (dasam) | 93 | CJ9 | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-93.md) |
| OVYN (dasam) | 94 | 2HJ | 13 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-94.md) |
| OVYN (dasam) | 95 | EXB | 3 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-95.md) |
| OVYN (dasam) | 96 | QWW | 9 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-96.md) |
| OVYN (dasam) | 97 | RP7 | 25 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-97.md) |
| OVYN (dasam) | 98 | 3N8 | 13 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-98.md) |
| OVYN (dasam) | 99 | 644 | 3 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-99.md) |
| OVYN (dasam) | 100 | RF1 | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-100.md) |
| OVYN (dasam) | 101 | KZ4 | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-101.md) |
| OVYN (dasam) | 102 | 72W | 6 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-102.md) |
| OVYN (dasam) | 103 | 1J2 | 9 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-103.md) |
| OVYN (dasam) | 104 | FH1 | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-104.md) |
| OVYN (dasam) | 105 | 6X9 | 9 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-105.md) |
| OVYN (dasam) | 106 | FXK | 5 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-106.md) |
| OVYN (dasam) | 107 | 63Z | 9 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-107.md) |
| OVYN (dasam) | 108 | VZD | 4 | [Read](../evidence/full-granth/authoring/wave-20261129-02/review/chandiukat-108.md) |

The two authoring waves contain 749 draft groups, 11,216 original rows, 2,206 teaching sections, 8,963 paired English and Punjabi paragraphs and 2,320 bilingual word notes. The repository’s located total adds two older admissions and the held KKH candidate, giving 752/11,019 groups and 11,242/128,313 rows.

All 499 new manuscripts have a source locator for commentary, a separate bilingual reflection, and all three depths. The independent structural recount verified 155 source chunks with zero findings. Qualified Gurbani, qualified Punjabi, editorial and rights decisions remain pending. See the review register for the actual scope of any model reading.

[Machine checkpoint](../evidence/full-granth/authoring/wave-20261129-02/review/continuous-checkpoint-20261130T223905Z.json) · [Recount](../evidence/full-granth/authoring/wave-20261129-02/research/coverage-audit-20261130T223905Z.md) · [Current manifest](../evidence/full-granth/authoring/wave-20261129-02/manifest.json) · [Review register](../evidence/full-granth/authoring/wave-20261129-02/review/review-status.json) · [Prior handoff](https://github.com/sskhangura82/gurbani-learning-library/blob/3096b3b8af35a93fccbfaf577f3730ee38028f33/docs/FULL_GRANTH_CONTINUATION_20261130.md)
