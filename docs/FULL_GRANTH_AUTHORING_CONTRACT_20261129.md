# Source-bound teaching at three depths

This contract supports the founder's request for the complete Sri Guru Granth Sahib Ji and Sri Dasam Granth Sahib at Simple, Detailed, and Deep Study levels. It is an authoring and integration contract, not an assertion that those lessons are finished.

## Scope and division of work

The original text is the pinned Shabad OS Database `5.0.0-next.0` snapshot already in the application. The source notice is `docs/SHABADOS_ORIGINAL_SOURCE_NOTICE_20261127.md`; the immutable manifest bindings are in `collections/source-reader/source-lock.mjs`.

For the authoring work requested on November 29, 2026, ChatGPT writes and adapts the original educational explanations; Claude is the subsequent independent review lane, as Steve explicitly requested. The previous KKH attempt retains its actual Claude authorship and ChatGPT amendment history. Engineering checks verify exact source links, coverage, intake behavior, and integration. Neither an automated structure check nor a model review constitutes qualified Punjabi or Sikh scholarship. Review status must name the review actually performed, and a writer cannot approve their own draft. Steve retains merge and release authority.

Work by complete source group, then subdivide the teaching into meaningful passages within that group. Do not confuse a provider group with a universally established composition boundary or turn a page break into the end of a shabad. For longer narratives, preserve the distinction between the speaker, the narrator, literary form, and the interpretation being offered.

## Content required

| Depth | Required teaching |
| --- | --- |
| Simple | A concise, passage-specific explanation in plain English and Punjabi. Explain indispensable vocabulary. Keep any reflection explicitly separate from scripture. |
| Detailed | Explain the progression of the complete passage and its lines or meaningful verse groups. Include necessary vocabulary, supported grammatical observations, narrative or devotional context, and precise source references. |
| Deep Study | Offer a close reading with named interpretive sources and their exact locations. Explain relevant literary, theological, or historical context. Identify genuine differences between sources and the limits of the evidence. Give verified contextual cross-references where they contribute. |

Each level must contain new depth appropriate to its purpose. Repeating one paragraph under three labels, padding a summary, listing links, or repeating generic spiritual advice does not complete the teaching. A structural coverage check cannot determine whether a paragraph actually explains every clause it references; that requires content review.

Both languages need substantive original prose. Punjabi must not be treated as complete merely because a heading, title, a few Gurmukhi words, or the English text is present. Named source perspectives and uncertain claims must survive the translation between languages.

## Source and rights handling

For Sri Guru Granth Sahib Ji, apply the founder-approved [SGGS Commentary and Verification Protocol](SGGS_COMMENTARY_AND_VERIFICATION_PROTOCOL_20261205.md), including grammatical and traditional source roles, evidence states, the reference register and separate retrospective audit. For Dasam, apply the separate [Dasam editorial mandate](DASAM_GRANTH_EDITORIAL_MANDATE_20261205.md). These companion policies do not change pinned text or grant publication approval.

Read the exact original passage and the cited explanatory sources. Record the author or institution, edition where relevant, URL, and page, verse, or section locator. Write original explanations, with quotations limited and clearly attributed. Availability in an API, a database, or a scanned book is not blanket permission to reproduce modern commentary. A software license does not by itself license every translation stored alongside the software.

The project source bibliography includes the [Shabad OS sources](https://www.shabados.com/docs/database/sources/), [Sri Guru Granth Darpan](https://www.gurugranthdarpan.net/), and the named source records already retained with each Bani. For Dasam study, consult named editions and commentaries recorded in the Shabad OS bibliography and the project notice. Do not introduce a new database dependency or bulk-copy commentary as a shortcut to completion.

Dasam attribution needs precise wording. Preserve provider metadata as provider metadata. Traditional attribution, a composition heading, a modern scholar's argument, and an independently established historical fact are different claims. Where interpretations or manuscript traditions differ, attribute the differences in the relevant study. Do not make every Simple lesson a controversy notice, and do not erase genuine differences in Deep Study.

## Existing Bani teaching

Use `alignments.json` to find potential companions. Every candidate retains its exact source edition, raw differences, and original lesson location. These links save research effort; they do not authorize transferring prose onto a different source line.

Before a candidate becomes a new full-reader lesson:

1. Read both complete passages, including headings, neighboring context, and any unmatched rows.
2. Check every recorded difference and explain why the meaning applies to the target passage.
3. Preserve the source-specific wording and caveats of the existing teaching; make any amendments explicit.
4. Supply all missing rows, all three depths, and both languages.
5. Record a new target-bound lesson revision and a separate review. Do not change the old reader's source or its saved-learning identity.

An exact substring does not cover the rest of a larger source group. Ambiguous and unmatched units remain available in their existing readers; they are not discarded or forcibly aligned.

## Draft data contract

The structural validator is `validateDraft` in `tools/full-granth-lesson-intake.mjs`. Its accepted root fields are:

```text
schema, status, publicationAllowed, identity, original, title, author,
sources, sections, wordNotes, reflection, review, rights
```

- `schema`: `glp.full-granth-lesson-draft.v1`.
- `identity`: the verified `collectionId`, `editionId`, `manifestSha256`, `unitId`, and `unitSha256`. Copy these through the template command, not by guessing.
- `original`: the complete exact original source group. The validator verifies its identity against the pinned manifest and chunk and rejects any changed spelling, punctuation, heading, order, or original row. This is a frozen authoring witness, not a replacement source layer.
- `status`: `AI_ASSISTED_DRAFT`; `publicationAllowed`: `false`.
- `title`: substantive `en` and `pa` text.
- `author`: the actual author's `name`, with `method: ORIGINAL_SOURCE_GROUNDED_EXPLANATION`.
- `sources`: unique records with `id`, `kind`, `label`, `url`, `locator`, `inspection`, and `inspectedAt`. Keep the template's original-edition record, including `inspection: PINNED_ORIGINAL_VERIFIED` and `inspectedAt: null`. Additional sources use kind `COMMENTARY`, `HISTORICAL_RESEARCH`, or `LEXICON`, with `inspection: AUTHOR_REPORTS_INSPECTED`. Their genuine inspection times must use the full UTC form `YYYY-MM-DDTHH:mm:ss.sssZ`. Identify mediated translations in `label` and precise page/section locations in `locator`; do not invent new enum values. Author declarations are not independent proof that a source was read.
- `sections`: ordered subdivisions covering every source row exactly once. Each section has `id`, bilingual `title`, ordered `lineIds`, and `simple`, `detailed`, and `deep` paragraph arrays. Every paragraph contains bilingual `text`, ordered `lineIds`, and `sourceIds`. Each depth accounts for every row in its section; every paragraph references the original, and Detailed and Deep Study reference consulted scholarship. The three depth bodies must differ.
- `wordNotes`: optional records with exactly `lineId`, `term`, bilingual `meaning`, and resolving `sourceIds`. The `term` is an exact word or phrase occurring in the named original row. A substring anchor establishes textual location, not semantic accuracy.
- `reflection`: substantive `en` and `pa` prose, separate from scripture.
- `review`: `independentEditorial`, `qualifiedGurbani`, and `qualifiedPunjabi` are all `PENDING` on first intake. The author cannot self-approve.
- `rights`: `kind: ORIGINAL_EXPLANATION`, `copiedModernCommentary: false`. This declaration still needs editorial verification.

Create a source-bound authoring template, then validate a completed draft:

```sh
node tools/full-granth-lesson-intake.mjs template sggs LLL /absolute/new-template.json
node tools/full-granth-lesson-intake.mjs validate /absolute/completed-draft.json
```

The template command refuses to overwrite a file. Its empty fields are explicitly unfinished and must fail validation; it is never a published lesson or a completed batch. Supply the original researched teaching before validating.

If the authoring environment cannot establish a genuine inspection timestamp, preserve the raw submission and state that limitation. An editor may re-open the source and record the actual later inspection in a separately attributed amendment. Never backfill a guessed author inspection time. Keep every rejected raw draft unchanged, record who made each correction, and reject damaged Unicode replacement characters in explanatory prose. The KKH evidence directory demonstrates this process without treating a structural pass as publication approval.

A passing result is `STRUCTURALLY_VALID_DRAFT_ONLY`, with review pending and publication disallowed. The command does not import the record, change the catalog, publish the site, or mark any lesson reviewed. Do not submit copied modern translations, fabricated inspection records, executable markup, replacement source bytes, or publication instructions.

## Batch closure

`batches.json` keeps source order and section boundaries. Batches target at most 24 complete groups and 240 original records; a larger single group is retained whole. A batch is an inventory item, not a scheduled or running task.

A completed batch submission must identify its exact batch, original input hashes, authored lesson IDs, missing or withheld work, and the sources actually consulted. The engineering review must verify that every promised source row and language/depth exists. The editorial review must verify the meaning, attribution, Punjabi, interpretation, and contextual boundaries. Unresolved findings remain visible. Publication follows the established release process.
