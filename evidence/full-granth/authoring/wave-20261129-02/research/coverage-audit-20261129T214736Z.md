# Independent coverage recount

Snapshot: 2026-11-29T21:47:30.454Z–2026-11-29T21:47:36.454Z. HEAD: `07e41d316fbbaf62210d575417b7157650ed20a4`.

Status: **STRUCTURAL_COVERAGE_VERIFIED_WITH_EXPECTED_REVIEW_SNAPSHOT_DRIFT**. Canonical drafts and runtime records were read only.

## Counts

| Scope | Groups | Original rows | Sections | Bilingual paragraph pairs | Word notes |
| --- | ---: | ---: | ---: | ---: | ---: |
| Frozen first wave | 103 | 1906 | 477 | 2183 | 410 |
| Completed second wave | 63 | 1229 | 366 | 1278 | 205 |
| Both waves | 166 | 3135 | 843 | 3461 | 615 |
| Preexisting held KKH | 1 | 10 | 4 | 12 | 10 |
| All strict intake drafts | 167 | 3145 | 847 | 3473 | 625 |
| Preexisting DMP / LLL native runtime lessons | 2 | 16 | 7 | 36 | 0 |
| All distinct completed groups located | 169 | 3161 | 854 | 3509 | 625 |

The pinned corpus contains **11019 groups / 128313 original rows**. Located completed material covers **169 distinct groups / 3161 distinct rows**, leaving **10850 groups / 125152 rows** without a located completed draft.

There are **2 previously admitted runtime lessons, zero newly admitted lessons, and zero qualified approvals**. The writing inventory contains 11017 groups in 682 batches because DMP and LLL were already admitted.

## Completion and exclusions

Siree Raag 77–88 is included because its complete manuscript, receipt, canonical hashes, original-row coverage, bilingual three-depth structure and manuscript parity now pass. Its completion does not imply editorial approval.

- **dasam/LEZ** excluded: NO_COMPLETE_MANUSCRIPT_AND_RECEIPT; validator: INTAKE_BILINGUAL_PROSE; missing completion artifacts: evidence/full-granth/authoring/wave-20261129-02/review/dasam-akal-ustat-91-160.md, evidence/full-granth/authoring/wave-20261129-02/research/dasam-akal-ustat-91-160-receipt.json.
- **dasam/GAU** excluded: NO_COMPLETE_MANUSCRIPT_AND_RECEIPT; validator: INTAKE_BILINGUAL_PROSE; missing completion artifacts: evidence/full-granth/authoring/wave-20261129-02/review/dasam-akal-ustat-91-160.md, evidence/full-granth/authoring/wave-20261129-02/research/dasam-akal-ustat-91-160-receipt.json.
- **dasam/TKA** excluded: NO_COMPLETE_MANUSCRIPT_AND_RECEIPT; validator: INTAKE_BILINGUAL_PROSE; missing completion artifacts: evidence/full-granth/authoring/wave-20261129-02/review/dasam-akal-ustat-91-160.md, evidence/full-granth/authoring/wave-20261129-02/research/dasam-akal-ustat-91-160-receipt.json.

## Integrity findings

- Group or original-row overlaps across waves and the three old groups: **0**.
- Current manuscript/evidence hash mismatches: **0**.
- Canonical draft/evidence hash mismatches: **0**.
- Teaching/note/reflection manuscript parity failures: **0**.
- Frozen first-wave changed paths: **0**.
- Protected source, runtime, inventory and catalog baseline comparisons: **all match**.
- Inputs changed while auditing: **0**.

## Generated progress report comparison

The root-owned manifest and README agree with this independent recount. 24 local README links resolve; 175 manifest file references were checked. External URLs were not opened.

Saved Claude process records independently total 25 successful plus 1 failed in the frozen first wave, and 15 successful plus 0 failed in the second wave. The second wave has first-pass records for 63 groups in 8 cohorts, with follow-up records in 5 cohorts. These process counts do not grant approval.

### Expected review-count freshness drift

The root-owned progress snapshot was generated at **2026-11-29T21:45:25.486Z**, before this audit snapshot. Its **13 successful reports / 4 cohorts with follow-ups** had become **15 successful reports / 5 cohorts with follow-ups** by 21:47:36 UTC, following the saved 29–40 precision and 65–76 focused results. Root confirmed this expected timing difference. All canonical drafts, current revision hashes, manuscript parity, pinned originals, coverage arithmetic, admissions and local links pass. The two recorded comparison findings below concern only those earlier progress-report counts; they do not require a canonical content correction. Root owns the later progress regeneration. This audit is frozen at its stated HEAD/time and will not chase subsequent arrivals.

### Recorded comparisons

- `GENERATED_MODEL_REVIEW_COUNT_MISMATCH`: {"code":"GENERATED_MODEL_REVIEW_COUNT_MISMATCH","field":"currentWaveSuccessfulReports","expected":15,"actual":13}
- `GENERATED_MODEL_REVIEW_COUNT_MISMATCH`: {"code":"GENERATED_MODEL_REVIEW_COUNT_MISMATCH","field":"currentWaveCohortsWithFollowups","expected":5,"actual":4}

## Scope limits

- A strict structural pass verifies identities, unchanged originals, row bindings, bilingual fields and three distinct depth bodies. It does not independently establish clause-level semantic completeness, Punjabi quality, source-reading truth, rights clearance or doctrine.
- DMP and LLL use the existing native runtime lesson schema and validateLesson; they are reported separately from strict intake drafts. They were already admitted before both authoring waves.
- Model reviews are evidence for further authoring, not qualified Sikh/Punjabi approval. No author or automated check grants publication permission.
- The count is a time-bounded filesystem snapshot. Future cohorts and corrections require fresh checks; incomplete templates are excluded even though they preserve original source rows.
- Historical initial receipts intentionally preserve prior hashes. A historical hash difference alone is not a current mismatch when the current revision pack matches.
- All original corpus rows were checked structurally against their pinned chunk hashes. External commentary and semantic interpretation were not reread for this audit.

The JSON report contains every included group, exact row IDs, current hashes, cohort and section totals, exclusions, batch membership, baseline comparisons and 459 input-file hashes.
