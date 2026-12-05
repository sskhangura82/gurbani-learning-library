All reads complete. Returning the bounded one-field recheck.

---

# Bounded one-field recheck — X4T `/sections/3/detailed/0/text/pa`

**Status.** Read-only. Nothing edited, approved, admitted, merged or published. `independentEditorial`, `qualifiedGurbani`, `qualifiedPunjabi` remain **PENDING**; `publicationAllowed` remains **false**. No digest or byte count was computed. A model recheck is not a qualified human gate; this fills the response's `modelReviewOfThisAmendment` slot as a model reading only.

## 1. Exact coverage

**Read in full, to EOF:** `claude-sireeraag-77-88-precision-findings.md` (74 lines); `claude-sireeraag-77-88-grammar-author-response.json` (489 lines — the single `changes` entry with its BEFORE/AFTER pair, `sourceInspection`, `historicalEvidenceClarification`, all twelve `canonicalOutputs` blocks with before/after digests and `changed` flags, `manuscript`, `historicalEvidencePreserved`, `verification`, `modelReviewOfThisAmendment`, `formalReview`, `publicationAllowed`); `claude-sireeraag-77-88-grammar-revision-pack.txt` (22 lines).

**Manuscript `review/sggs-sireeraag-77-88.md` — read in part, by design:** lines 3028–3085 (X4T canonical header, stanza-1 all three levels, Rahao heading) and 3178–3239 (stanza-3 pinned original rows, complete Simple, complete Detailed, complete Deep Study, plus the stanza-4 heading, its pinned rows and Simple English). The changed paragraph and its English counterpart are at **3202 (en) and 3206 (pa)**, the same line my prior report named.

**Not read this pass, and not claimed:** the rest of the manuscript, including the eleven other drafts and X4T's Rahao/stanza-2/stanza-4 teaching strings; the twelve `drafts/sggs/*.json`; the R2 response, R2 revision pack and the parity file; `review-sources/darpan-0048.txt` and the other five Darpan caches (not reopened — no new source reading is claimed by the author, and I make none); git state. **This is not a fresh full-cohort review**, not a hash verification, and not a qualified-language approval. My prior source findings stand only to the extent of the precision report's own stated coverage.

## 2. Change located and bounded

Line 3206 reads verbatim as the pack's AFTER text, and the **only** difference from BEFORE is `ਮੰਨਿਆ ਹੈ` → `ਮੰਨਿਆ ਗਿਆ ਹੈ`. All four other sentences in the Punjabi paragraph are character-identical to BEFORE. The English at 3202 is verbatim the pack's UNCHANGED ENGLISH and identical to what my prior report quoted. The four pinned original rows at 3181–3184 are unchanged, with `ਅਉਸਰਿ.` and `ਹਉ ਸਦਾ ਸਦਾ ਕੁਰਬਾਨੁ ॥੩॥` and the visraam marks intact. Stanza-3 Simple (3190, 3194), Deep (3214, 3218) and all three `Rows:`/`Sources:` lines are unchanged. No source declaration, identity, right or gate wording changed in what I read.

The manuscript's X4T header `Canonical SHA-256: 35119b0d7786…` (3032) matches the response's X4T `afterSha256` as text, and the `Pinned original unit SHA-256: ba7a81de…` (3033) matches the `identity.unitSha256` — a transcription check only, no digest computed.

## 3. Does it fix the construction?

**Yes.** `X ਨੂੰ Y ਮੰਨਿਆ ਗਿਆ ਹੈ` is the standard Punjabi agentless passive: `ਗਿਆ` supplies the missing auxiliary, which both licenses the `ਨੂੰ`-marked patient and removes the need for an overt subject. The dangling reading I flagged — a transitive participle with a marked object and nothing to govern it — is gone.

The agreement is right, and non-trivially so. Because the patient carries `ਨੂੰ`, the participle correctly takes default masculine singular (`ਮੰਨਿਆ ਗਿਆ ਹੈ`). The alternative of dropping `ਨੂੰ` would have forced agreement with a mixed-gender coordinate subject (`ਜਿੰਦ` feminine, `ਤਨ` and `ਧਨ` masculine), which is the harder problem; the chosen route avoids it rather than trading one defect for another.

**English sense preserved.** "Life, body and wealth are then recognised as received gifts" is agentless passive; `ਫਿਰ … ਮਿਲੀਆਂ ਦਾਤਾਂ ਮੰਨਿਆ ਗਿਆ ਹੈ` is agentless passive with the same predicate complement. No recogniser is newly named, Darpan is not newly invoked for this clause, and no agency is assigned that the English does not carry. `ਮਿਲੀਆਂ ਦਾਤਾਂ` holds "received gifts", and the ownership claim of row 2QP8 is unchanged.

**The `ਹਉ` sentence is intact and still explicitly first person.** `ਸਪਸ਼ਟ ਹਉ, … ਜਵਾਬ ਨੂੰ ਨਿੱਜੀ ਬਣਾਉਂਦਾ ਹੈ: ਮੈਂ ਸਦਾ ਉਸ ਉੱਤੋਂ ਵਾਰਨੇ ਜਾਂਦਾ ਹਾਂ।` is byte-identical to BEFORE. The new passive does not bleed into it: that sentence has its own explicit subject `ਮੈਂ` with first-person agreement, so the R2-1 correction is unaffected. The attribution of the `ਮੈਂ` gloss to Darpan also stands unchanged.

The response's byte figure is internally consistent with the edit — the added `ਗਿਆ ` is 10 bytes in UTF-8, and 292,342 + 10 = 292,352 — but I computed neither number and verify neither.

## 4. Remaining concrete defects

**None introduced by this amendment, and the §5 item is resolved.** Three residual items in the same paragraph, all present in BEFORE and so **not** caused by this change. I name them because you asked for remaining concrete defects in this field; none is a source, doctrinal or agency error, and the first is the only one I would call a defect.

1. **Unmarked gloss token homographic with the pronoun.** `ਜਿਸ ਦਾ ਦਰਪਣ ਮੈਂ ਅਰਥ ਕਰਦਾ ਹੈ` places `ਦਰਪਣ` between `ਜਿਸ ਦਾ` and its head `ਅਰਥ`, leaving the quoted gloss `ਮੈਂ` adjacent to the verb where it can first parse as a first-person subject. The English disambiguates by position ("glossed as I by Darpan"). Word order alone closes it — `ਜਿਸ ਦਾ ਅਰਥ ਦਰਪਣ ਮੈਂ ਕਰਦਾ ਹੈ` — without quote marks, since the manuscript's house style elsewhere glosses unquoted (3112). Punjabi gate, or a one-field fix.
2. **`ਉੱਤੋਂ` against `ਤੋਂ`.** Detailed has `ਉਸ ਉੱਤੋਂ ਵਾਰਨੇ ਜਾਂਦਾ ਹਾਂ` where stanza-3 Simple (3194) has `ਉਸ ਤੋਂ ਵਾਰਨੇ ਜਾਂਦਾ ਹਾਂ`, and the Darpan 48 wording quoted in my prior report is `ਉਸ ਤੋਂ ਸਦਕੇ ਜਾਂਦਾ ਹਾਂ`. Both postpositions occur in this idiom, so this is an intra-draft inconsistency rather than an error. I did not reopen darpan-48 this pass.
3. **Borderline, first sentence.** `ਵਜੋਂ` normally takes a nominal, and here it governs a clause-shaped gloss (`ਜਿਸ ਸਮੇਂ ਸਿਫ਼ਤਿ ਹੋਵੇ ਵਜੋਂ`). It is readable and mirrors the English "as at the time when praise occurs". Observation only.

The `historicalEvidenceClarification` correctly addresses my §6.2 locator observation as an evidence note without rewriting the R2 record, though I did not reopen the R2 response or parity file to confirm their text is unaltered; the three digests listed under `historicalEvidencePreserved` are unverified here.

## 5. Not verified

Not to be treated as checked: the manuscript SHA-256 `a0c20557…`, the 292,352 bytes, and the `beforeSha256` `dc340164…`; all twelve before/after draft digests including X4T's `6aaad2f4…`/`35119b0d…` and `draftSha256` `3e2b3e29…`; `manifestSha256`/`unitSha256` as digests; the `historicalEvidencePreserved` digests; `verification`'s `sourceRows: 188`, `432` strings, `24` source records, `canonicalHashHeadersVerified`, `strictIntake: 12/12` and `onlyOneCanonicalFieldChanged` beyond the one field I inspected; manuscript ↔ canonical JSON equality; that the eleven unchanged drafts are in fact unchanged; the `2026-11-29T22:58:16Z` timestamp. Punjabi judgements above are a model's reading.

## 6. Recommendation

The requested amendment is correct, minimal and complete for the field named: the passive construction is now well formed, the unchanged English sense is preserved, and the explicit `ਹਉ` sentence is untouched. My §5 item from the precision report is **closed**. Do not merge, admit or publish. Route item 1 above to the qualified Punjabi reviewer alongside Q2; items 2 and 3 need no cycle. Q1 and Q3 remain with the qualified Gurbani reviewer; Q4 and Q5 need no action. The three gates stay PENDING, `publicationAllowed` stays false, and this recheck confers no approval, no strict-validation finding and no parity finding.
