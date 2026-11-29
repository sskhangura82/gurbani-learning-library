# Full Granth teaching inventory

`content-intake/full-granth/` contains the source-bound writing inventory for Sri Guru Granth Sahib Ji and Sri Dasam Granth Sahib. It does not contain completed new teaching, and it does not start any workers.

The visible catalog is `collections/learning/index.html`. The original full readers and the earlier Bani readers retain their source editions, text, meanings, saved positions, and reflections.

## What each file establishes

| File | Scope |
| --- | --- |
| `coverage.json` | Measured original-text, source-group, existing-study, and per-language field counts. These denominators must stay separate. |
| `batches.json` | Every full-reader group still needing the three teaching levels, assigned once to a bounded writing batch. A group crossing a page boundary stays whole. |
| `alignments.json` | Exact raw source comparisons for existing companion lessons, including differences, ambiguous matches, and unmatched lessons. Candidate matching does not admit teaching. |
| `inputs.lock.json` | File identities of the source manifests and the existing educational material inspected by the generator. Source chunk and group identities are also verified through their pinned manifests. |
| `docs/FULL_GRANTH_AUTHORING_CONTRACT_20261129.md` | The content, attribution, review, and intake contract for the next authored batches. |

## Regeneration

Run from the repository root:

```sh
node tools/build-full-granth-curriculum.mjs
node tools/build-full-granth-curriculum.mjs --check
node --test tests/full-granth-curriculum.mjs
```

The generator checks both immutable source manifests, every chunk, every complete group, and every standalone original occurrence used for comparison. It never rewrites an original, copies commentary into another edition, or promotes a draft to reviewed status.

The current source-bound three-level lessons remain the two SGGS opening groups, `DMP` and `LLL`. Their existing AI-assisted draft and pending-review states are preserved. The much larger body of earlier Bani teaching remains useful in its own source edition. Its measured field availability is recorded without claiming that every earlier study supplies a complete bilingual Deep Study.

## Comparison policy

A candidate comparison may remove only the three ASCII characters period (`U+002E`), comma (`U+002C`), and semicolon (`U+003B`), and collapse whitespace. The policy is named `REMOVE_ASCII_PERIOD_COMMA_SEMICOLON_COLLAPSE_WHITESPACE_V1`.

This projection is used only to find a companion in another recorded digital edition. It performs no Unicode normalization, Gurmukhi spelling repair, vowel substitution, number stripping, danda removal, or fuzzy match. Candidate lines must form one contiguous sequence inside one complete full-reader source group. Every raw difference is retained. A repeated invocation with more than one matching location remains ambiguous and is not automatically linked.

The `RAW_EXACT_SEQUENCE` relation means the selected strings are identical. It does not establish the identity of the editions, cover missing headings or remaining rows, prove the interpretation correct, or grant review approval. Both relation types are `COMPANION_ONLY`.

Source alignment and navigation acceptance are separate. The preserved Japji reader can restore a saved reading position after a fragment jump, so its companion links open the reader without a fragment and explicitly tell the learner which passage to choose in Contents. This does not change saved learning or the older reader. Other readers retain their existing routes; candidate matching alone does not certify physical-device navigation.

## Completion rule

The catalog's `DRAFT` state means substantive source-bound notes already exist at that language and level. `MISSING` means they have not yet been admitted to the full reader. A companion link, source bibliography, outline, queued batch, or successful structural test does not change a missing state to complete.

Qualified review, independent model review, original-text verification, rights clearance where needed, and publication are separate records. None is inferred from the presence of a file or from a model's confidence.
