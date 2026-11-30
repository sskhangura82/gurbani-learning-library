I've read all six files end to end, using only Read. Here is the independent second-pass review.

## 1. Scope actually read

| File | Read | Role |
|---|---|---|
| `review/gauree-446.md` | 1–196 (complete) | manuscript under review (revised) |
| `drafts/sggs/N03.json` | 1–435 (complete) | canonical draft |
| `research/gauree-446-review-r2-sources.json` | 1–170 (complete) | R2 inspection record (now carries row counterparts) |
| `review/gauree-446-review-r2-response.md` | 1–7 (complete) | author response to R1 |
| `review/claude-gauree-446-findings.md` | 1–78 (complete) | my own R1 findings |
| `two-sample-inputs/sukhmani-446-witnesses.json` | 1–196 (complete) | pinned rows, Darpan block, Faridkot ×10, companion lesson |

**Rows read: all 10** — 6KTW, Z2V0, 471J, M0EY, WS2E, 57CE, 6DZZ, N7ZT, VJS9, BSXC. Each compared across three carriers (`N03.json` `original.lines`, the md row list, witnesses `rows[]`) and against both named witnesses. No row unread.

**Two artifacts my R1 findings relied on are not in this packet:** the R1 research file `research/gauree-446-sources.json` and `review/claude-gauree-446-request.txt`. Consequences are real, not cosmetic — see §2 and F2 below.

## 2. Hash status in this copy

I cannot compute any digest: Read-only, no hashing capability. What I can and cannot cross-check:

- **Manuscript digest you supplied, `1beca703…fce1`** — not computable here, and **nothing in the packet carries this value**. The manuscript does not state its own digest (its "Canonical" line is the JSON's). In R1 the manuscript digest had two agreeing attestations, because the request file stated it; that file is absent now. **Single, uncorroborated attestation.**
- **md "Canonical SHA-256" `19d4fc93…`** for `N03.json` — differs from R1's `44832cf1…`, consistent with the JSON having been revised, but **no second artifact in this packet states the JSON's digest**. Uncorroborated.
- **md's new line, intake validator's compact-serialization digest `c5a9d7c3…`** — a claim introduced in R2 with no corroborating artifact anywhere in the packet. **New unverifiable surface.**
- **Holds:** md "Pinned group" `ed8b7485…` = `identity.unitSha256` ✓. This is the only digest cross-check that still works internally.
- **Still unverifiable:** `manifestSha256` `04da157b…`; both `sourceWitnessHashes` (`8e6f63b3…`, `7b46009c…` — the two witnesses remain merged into one artifact, so nothing supplied should hash to either); both companion file digests (`0cdd7047…`, `5c637bc1…`, unchanged from R1, so the companion assets are declared unchanged).

Net direction: the manuscript now asserts **three** digests, of which **one** is checkable inside the packet, while the external attestation that previously corroborated two of them is no longer supplied.

## 3. Reconciliation of each R1 finding

| R1 | Subject | Status in this copy |
|---|---|---|
| **F1** | ਜੀਅ at 57CE, unflagged witness conflict | **Resolved** |
| **F2** | Deep Study / reflection / title verbatim but declared adapted | **Resolved in substance**; residual N4 |
| **F3** | ਕ੍ਰਿਆ flattened at 471J | **Resolved**; residual N7 |
| **F4** | Simple block en/pa parity on the five axes | **Resolved** |
| **F5** | Companion line meanings unverifiable; per-row credit exceeded mapping | **Partially resolved**; residual N5 |
| **F6** | ਨਾਨਕ construal at BSXC unmentioned | **Resolved** |
| **F7** | Punjabi internal inconsistencies | **Resolved on all three named items**; new low items at N10 |
| **F8** | Two Punjabi glosses tracking Darpan's wording | **Half resolved** — second half unchanged and unanswered |
| **F9** | Metadata items | **Locator resolved**; other two explained, not changed |
| **F10** | Pilgrimage places unused | **Resolved** |

**F1 — resolved.** 57CE now names both construals and attributes each correctly: Darpan glosses the form twice as a vocative and renders the clause as an address to the mind; Faridkot attaches a locative postposition to the same form, placing the remembrance within. A new word note at 57CE states the same contrast more precisely on the Punjabi side (Faridkot supplying the "within" relation). `sourceIds` on the row now include both witnesses — R1's mis-citation of `original, companion` is corrected. The new Deep Study carries the divergence, and `openQuestions` now names ਜੀਅ explicitly. The draft no longer chooses silently; which construal is right stays a qualified-Gurbani question, correctly escalated.

**F2 — resolved in substance.** Deep Study is wholly rewritten in both languages; nothing of the companion's group explanation survives, and the new text carries four pieces of witness material (the ਨਿਰਮਲ ਕਰਮੁ divergence, the ਜੀਅ divergence, Sahib Singh's pilgrimage comparison, Faridkot's holy-company alternative) — so R1's consequence, that Deep Study was the only level reflecting none of the inspected witnesses, is gone. Title and reflection remain byte-identical to the companion lesson, and the R2 record now says so plainly in both `method` and `companionUse`. The R2 response's "the earlier description of adaptation was too broad" I accept on the strength of my own R1 quotation of that file, since the file itself is not supplied.

**F3 — resolved.** Both languages now say religious *rite* rather than practice, and each witness is named: Sahib Singh's religious-ceremony sense, Faridkot's recitation-and-austerity examples (his "etc." is what makes "as examples" precise). A ਕ੍ਰਿਆ word note now exists, which R1 noted was missing. The ritual-vs-inner-cleansing hinge of the couplet reads.

**F4 — resolved.** Simple now lists the same five axes in the same order in both languages, each matching a pinned comparison row (6KTW, 471J, WS2E, 6DZZ, VJS9). The stray ਕਰਮ, which belonged to Z2V0's answer, is gone. The four-element answer clause is also at parity.

**F5 — partially resolved, and this is the honest limit.** Two genuine improvements: `companionRowEvidence` supplies all ten project-owned counterpart meanings bilingually with their exact identifiers, and the per-row citation pattern now *exactly* tracks declared verbatim reuse — the four rows citing `companion` (Z2V0, M0EY, WS2E, VJS9) are precisely the four flagged `sameTextAsCurrent: true`, and the six rewritten rows cite only witnesses. **I independently verified all ten flags against the current draft in both languages; all ten are correct**, and the four `true` rows are byte-identical including punctuation. What has *not* changed: those counterpart meanings are carried only by the author's own research record. The witnesses file's companion lesson block holds title, group explanation, reflection and identifiers — **no line-level text** — and both hashed companion assets remain unsupplied. So the counterpart text is internally consistent and self-declared, not independently witnessed.

**F6 — resolved.** BSXC names both treatments of the signature with correct attribution: Darpan takes it as address to Nanak, Faridkot frames the line as the Guru speaking. The inherited project row, which had silently taken the speaker construal, is replaced.

**F7 — resolved on all three named items.** ਧਰਮਕ is gone (6KTW was rewritten away from it; ਧਾਰਮਿਕ is now uniform). ਬਚਨ is gone from the manuscript; ਬਾਣੀ is used throughout, matching the pinned rows. The Punjabi no longer leaves ਅੰਮ੍ਰਿਤਮਈ opaque — it carries the life-giving sense, and does so on Darpan's own prose formulation rather than his headword gloss. Both are Darpan, so the citation is honest.

**F8 — half resolved.** The ਹਿਰਿਆ gloss is genuinely rephrased away from Darpan's wording, as the response claims. The second half is **unchanged**: the comparison block's Punjabi pure-conduct phrase still reproduces Darpan's reconstructed clause item-for-item in the same order, with one spelling modernized and imperatives turned to infinitives. It is attributed to Sahib Singh in the same sentence and is short, so it stays defensible — but it remains the one place where `copiedModernCommentary: false` is under most pressure, and the response does not address it. R2 added several short technical terms from the witnesses (the rite gloss, the jap/tap pair, the pilgrimage term, the holy-company term), all properly attributed; that is correct practice, not copying. One new mild echo at N7ZT, logged at N10.

**F9 — one resolved, two explained.** The Darpan locator now quotes the opening with Darpan's own spelling rather than the pinned edition's pause mark; I confirmed the semicolon is gone and that it matches the Darpan witness. The other two are explained rather than altered: the pinned source's null timestamp is attributed to intake generation, and the single shared millisecond stamp is restated as one authoring session — which is exactly what R1 said it meant. Honest, but see N4 and N9.

**F10 — resolved.** The pilgrimage comparison is now in the new Deep Study in both languages and attributed to Sahib Singh — correctly, since the witness supplies that term as an interpolation rather than finding it in the pinned line.

**Author response accuracy.** All five substantive sentences check out against the evidence, with one mild overstatement (the Punjabi does not fully distinguish ritual from conduct — see N7) and one silence (F8's second half is unanswered rather than disputed).

## 4. Re-verified clean

All ten rows character-identical across `N03.json` and the witnesses, including pause marks, with `order`, `page` and `printedLine` agreeing; the md reproduces all ten rows and IDs faithfully (dropping `order`/`printedLine` as a rendering convention, sequence preserved). Full binding integrity: every row exactly once in the per-row Detailed layer in order, plus a group comparison block; Simple and Deep Study each bind all ten; all four word notes point at real rows, including the two new ones. Both empty-array declarations accurate. No field missing a language anywhere. The Faridkot ten-verse claim holds 1:1 against the supplied witness. Alignment identifiers are coherent across the research record, witnesses and draft. Numbering, author and raag coherent; 446 is a group ordinal, 266 the ang. md-to-JSON fidelity complete, including every `Sources:` line matching its `sourceIds`. Both ਨਿਰਮਲ ਕਰਮੁ constructions, the heart-primary reading in both witnesses, and the correctly scoped holy-company alternative (disjunctive in Faridkot's closing verse, not his primary reading) all re-verified. No source passage reproduced into learner-facing text beyond short attributed terms. The manuscript claims no approval.

## 5. Remaining and new issues

**N2 · Five parallel comparison rows are now rendered in two different shapes — highest new concern.** The R2 revision converted 6KTW, 471J and 6DZZ into questions while leaving WS2E and VJS9 as the inherited em-dash stems, in both languages. The Gurmukhi's five comparison lines are structurally identical, so the pauri's defining parallelism is now broken in the teaching layer. Worse, the answer rows were not revised to match: two of the three new questions are answered by lowercase sentence fragments that were written to complete a dash, not a question, and one dash is now left dangling because its answer row opens a fresh sentence. Of five pairs, two read cleanly and three have a seam. This is a side effect of fixing F3, F4 and F6 only on the rows those findings named. *Attribution: internal, draft vs itself.*

**N3 · 57CE renders no meaning of its own in English.** The row carrying the pauri's central instruction is now entirely metacommentary about two commentators. The Punjabi does supply a rendering inside Sahib Singh's reading; the English does not. Both a pedagogical gap and a small en/pa asymmetry — compare 471J, which added commentary but kept its own question, and BSXC, which states the meaning first. One-sentence fix.

**N4 · The R2 provenance corrections live outside the manuscript.** Three of them — title and reflection are verbatim project material, the three inspection stamps are one authoring session, the pinned status is intake-generated — appear in the research record and the response, not in `gauree-446.md`. The manuscript still prints three identical `AUTHOR_REPORTS_INSPECTED` timestamps that read as three separate inspections, still describes the companion only as "consulted as an editorial input," and gives the verbatim title and reflection no provenance line at all. For anyone holding the manuscript alone — which is the publication artifact — none of R2's provenance corrections are visible.

**N5 · The companion citation does not reach the asset the row meanings come from.** The manuscript cites one companion asset, the teaching file at a blob pin. The research record declares the line meanings' home to be a *different* file, which the manuscript never cites, and hashes both files without relating either digest to that pin. So there are two unlinked provenance schemes, and a reader following the manuscript's own URL would not arrive at the row meanings it claims were consulted. Neither file is supplied.

**N1 · Hash attestation thinned while claims grew** — see §2. Moderate, provenance only.

**N6 · Interpretive addition in Simple.** Both languages say the final place is near at hand. The pinned predicate is superlative, and both witnesses say highest or purest; proximity appears in neither, though it is a fair inference from Darpan's bracketed pilgrimage contrast. Applied consistently across languages, so no parity break — for the Gurbani reviewer to accept or strike. Low.

**N7 · The ਕ੍ਰਿਆ word note is en/pa asymmetric, and softens the F3 fix.** The Punjabi adds a second sense, deed or conduct, that the English does not carry — and that sense is Darpan's gloss of a *different* headword, the one at Z2V0. It partly re-blurs the ritual/conduct distinction the response claims the Punjabi now draws. Low.

**N8 · The divine name is rendered inconsistently in English only.** The inherited Z2V0 says God's Naam; the three rewritten rows say Har's. The Punjabi is uniform across all four. A learner meets two names with no bridge, and the outlier is precisely the retained row. One-word fix. Low.

**N9 · No new inspection pass is recorded for R2** — observation. The inspection timestamp is byte-identical to R1's across all three commentary sources and the record's top level, yet six row meanings, two word notes and the whole Deep Study were rewritten on witness grounds. The response explains this as one authoring session, which is coherent, but it means `AUTHOR_REPORTS_INSPECTED` carries no more evidentiary weight than in R1, and R2's revisions rest on the R1-era reading. I re-checked those revisions against the supplied witnesses myself, so the substance stands on my own reading rather than on that declaration.

**N10 · Inherited-versus-new seams in the Punjabi and typography** — for the qualified Punjabi reviewer, all cosmetic, none affecting sense. One spelling of "in" appears only in the two retained verbatim rows and another throughout the new material, which makes the seam visible and is diagnostic of which rows are inherited; the holy-company term appears in three forms across one unit (joined in the pinned row, hyphenated in a retained row, spaced in a word note); the retained VJS9 has a gender-agreement irregularity on "places"; 6DZZ's Punjabi has an attachment ambiguity on "within"; and apostrophe style splits straight in inherited rows against curly in new ones. Also at N7ZT the Punjabi tracks Faridkot's phrasing fairly closely, though with ordinary vocabulary and one term substituted — a watch item in the F8 family, not a new defect.

## 6. Source scope and unread material

**Supplied scholarship is exactly two commentaries, both for ang 266 only.** Darpan is supplied in full for this pauri — the complete word glosses and the complete running explanation, matching what the manuscript's locator claims. Faridkot is supplied as ten verse-level renderings covering all ten rows. Every verification above rests on these two extracts and nothing else.

**Not supplied, therefore unread** — scope limits, not defects, but each bounds what can be concluded:

- Both companion assets (the data file holding the line meanings, and the teaching file the manuscript cites). This is what keeps F5 open and produces N5.
- The edition manifest behind `manifestSha256`.
- The R1 research file and the R1 request file. Their absence is why the manuscript and canonical digests now stand on single attestation (§2), and why the R2 response's claim about the superseded adaptation wording can only be checked against my own R1 quotation.
- Live Darpan, the BaniDB endpoint, the GitHub blob at its pin, and the Shabad OS documentation. No network reads were made.
- Any other Darpan page or Faridkot ang.
- **No third source of any kind.** The two open questions ask for qualified review of competing construals — including the vocative-versus-locative question at 57CE, which is a grammatical question — and no grammatical authority is in evidence. Two teekas disagreeing is the evidence that a question exists; it is not the evidence that settles it.

One further scope note, unchanged from R1: the only carrier of both commentaries sits in a sample-inputs directory outside the verification evidence tree, and the two witness digests are declared per-source while the witnesses are merged into that single file — so neither declared witness digest can correspond to any supplied artifact.

## 7. Status

**No approval of any kind is given, and none is implied.** `independentEditorial`, `qualifiedGurbani` and `qualifiedPunjabi` remain PENDING; `publicationAllowed: false` and the draft status are correct as they stand.

This revision is a real improvement: F1, F3, F4, F6, F7 and F10 are resolved, F2 is resolved in substance, F9's locator is fixed, and F5's worst feature — per-row credit resting on a group-level inference — is replaced by a citation pattern I was able to check row by row and found correct in all ten cases. What is left divides cleanly: **N2 and N3 are editorial and straightforwardly fixable**; **N1, N4, N5 and F5's remainder are provenance questions for you**, three of which are about where a declaration lives rather than whether it is true; **F8's second half needs a rights or Punjabi judgment**; **N6 and the 57CE and ਨਿਰਮਲ ਕਰਮੁ construals need the Gurbani-qualified decision the record now correctly escalates**; **N7, N8 and N10 are small edits**.

I made no changes to any file and used only Read (six calls).

One tooling note, unrelated to the findings: several connectors in this session are unauthenticated — the four Cloudflare plugins plus ElevenLabs, Era Context, Microsoft 365, Notion, PayPal and Splice — and cannot be authorized non-interactively. If you ever need them, authorize the claude.ai connectors in your connector settings and others via `claude mcp` or `/mcp` in an interactive session; until then those capabilities are unavailable. None were needed here, and the task restricted me to Read in any case. The only capability I actually lacked was local hashing, per §2.
