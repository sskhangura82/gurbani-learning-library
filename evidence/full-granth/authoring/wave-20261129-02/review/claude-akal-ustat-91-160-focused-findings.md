I have completed the recheck. Report follows.

---

# Independent Claude model recheck — Akal Ustat 91–160 R1 (LEZ / GAU / TKA)

Commit under recheck: `73ec2365b834f7da99724e48b19a10323d4c83ff`. READ ONLY. Nothing edited, no gate changed, no lesson admitted.
`independentEditorial`, `qualifiedGurbani`, `qualifiedPunjabi` remain **PENDING**; `publicationAllowed=false`.

## 1. What I actually read

**Source images — complete, 42/42, independently reopened from the repository.** Harbans Singh `page-080.png` … `page-111.png` (32 pages, printed 75–106) and Sardara Singh `page-025.png` … `page-034.png` (10 spreads, printed 46–65). Each opened as a full image this turn — stanza, pad arth, running arth, continuations onto the facing page, and asterisked footnotes. Not snippets, not crops, not prior-report quotations.

**Revision pack — complete.** `claude-akal-ustat-91-160-r1-revision-pack.txt`, lines 1–1072 to EOF, in seven contiguous bounded blocks. All 38 finding headers, all 213 canonical before/after fields (CHANGE 0 – CHANGE 212, including the 156 prose strings in both languages, the `sourceIds` insertions, the `inspectedAt`/`locator` metadata edits and the new `TKA/sources/8` object), and the closing Q1–Q9 block. One blank line (957) fell between two read windows; no content gap.

**Author response — the required blocks, complete.** `claude-akal-ustat-91-160-r1-author-response.json` lines 1–1388: schema/cohort/inputReview, `scope`, the full `sourceReinspection` (all 42 image entries, `limits`, `reviewFindingCorrection`), **all 38 `findingDispositions`** (M1–M7, V1–V11, A1–A17, O1–O3) with their `status`, `rationale`, `sourceRefs`, `changeIndices` and `changedPointers`, all nine `qualifiedQuestions`, `canonicalOutputs` and the `manuscript` block. Its duplicate `changes` array I read **via the revision pack**, as the brief permits; in the JSON itself I read only its first three entries to confirm the two agree in form. **Handoff JSON — complete**, all 65 lines.

**Manuscript — partial, and I say so exactly.** `review/dasam-akal-ustat-91-160.md` is 4,100 lines; I read roughly 1,430 of them: lines 1–1068 (all 121 LEZ original rows plus LEZ teaching from the heading through chhand 106 Detailed), 2,995–3,074 (TKA original rows 31–51), 3,178–3,252 (TKA heading sections plus chhand 141 Simple and both Detailed paragraphs), and 3,890–4,100 (chhand 160 Detailed/Deep, **all 22 TKA word notes**, the TKA reflection and all TKA source declarations). I did **not** re-read LEZ chhands 107–120, the LEZ word notes/reflection/sources, any of GAU, or TKA chhands 142–159. For those loci I verified the revised wording against the revision pack's verbatim AFTER strings and against the pages — but I did not re-confirm its placement in the manuscript file. Where I did check (LEZ 91/92/94/98/99/101/103/104/105/106, TKA 141, TKA 160, all TKA word notes), the manuscript text matches the pack's AFTER strings exactly.

**Not verified — stated plainly.** I computed no hashes. I did not open `drafts/dasam/LEZ.json`, `GAU.json` or `TKA.json` at all this round, so I verified no canonical parity. I did not read the receipt this round. I verified no timestamp and no baseline replay. The `sourceReinspection` block lists `/tmp/pdfs/...` paths with their own SHA-256 values; I read the repository copies under `review-sources/` and cannot confirm those are the same bytes. Any claim that hashes, canonical parity, inspection times or the 213-field replay are confirmed by me would be false.

## 2. Verdict

**All seven material errors are corrected, and corrected accurately.** I re-derived each from the pages rather than from the author's account, and in every case the new wording is not merely defensible but precise — often more precise than my own original finding. The eleven variants are recorded with their correct witnesses. The seventeen alternatives are named with their correct attributions, including several where the author distinguished a commentator's *pad arth* from his *running arth* on the same page, which is the right discrimination and was not something I asked for.

**The author's partial decline of my A1 is correct and I withdraw the generalisation.** Details in §3.

I found **no new material source-fidelity error**. What remains is four small incompletenesses and some unnamed alternatives, listed in §7, none of which rises to the class of M1–M7.

This is a source-fidelity pass, not an approval. Nothing here authorises publication, and the terminology and textual questions remain for qualified humans.

## 3. A1 — withdrawal and narrowing (the author's PARTLY DECLINES is right)

My original A1 said both commentaries gloss ਗੇਹੰ as grasp at 92, 98 and 101, and that the manuscript wrongly rendered it "home" at 92, 98, 99, 101, 104 and 105. Against the exact pages:

| Locus | Harbans | Sardara | My A1 |
|---|---|---|---|
| 92 | PDF 80 prints **ਗੋਹੰ**, pad arth **ਗੋਹੰ-ਘਰ**; PDF 81 arth "ਨਾ (ਉਸ ਦਾ ਕੋਈ) **ਘਰ** ਹੈ" | sp.25 **ਗੇਹੰ-ਪਕੜ ਜਾਂ ਲਗਾਉ**; ਧਾਮੰ-ਘਰ ਜਾਂ ਟਿਕਾਣਾ | **Wrong — withdrawn** |
| 98 | PDF 83 pad arth **ਗੋਹੰ-ਘਰ**; arth "ਨਾ ਉਸ ਦਾ ਕੋਈ **ਘਰ** ਹੈ" | sp.26 **ਗੇਹੰ-ਪਕੜ ਜਾਂ ਲਗਾਉ** | **Wrong — withdrawn** |
| 101 | PDF 85 pad arth **ਗੋਹੰ-ਪਕੜ** | sp.27 arth "ਪਿਆਰ ਤੇ **ਪਕੜ** ਵਿਚ ਨਹੀਂ ਆਉਂਦਾ" | Correct; author corrected the locus |
| 105 | **No ਗੇਹੰ in the chhand at all** (PDF 87: ਧਰਮੰ/ਭਰਮੰ/ਸਰਮੰ/ਸਾਕੇ…) | Same — no ਗੇਹੰ (sp.27) | **Wrong — withdrawn** |

The author is right on every contested point, including that 105 contains no *geham*. No blanket house-to-grasp substitution should be enforced, and none was made. The remaining loci check out as the manuscript now states them: 99 (Harbans arth ਘਰ; Sardara arth "ਨਾ ਲਗਾਉ ਹੈ"), 104 (Harbans arth ਘਰ; Sardara arth ਪਕੜ), 109 (Harbans "ਘਰ ਦਾ ਪਿਆਰ"; Sardara **ਗੋਹੇ-ਗ੍ਰਹਣ ਕਰਨ ਵਾਲਾ**, arth "ਪਿਆਰ ਨੂੰ ਗ੍ਰਹਣ ਕਰਨ ਵਾਲਾ"). The two loci the author found on his own are also right: 123 (Harbans "ਘਰ ਦਾ ਮੋਹ" / Sardara **ਗੋਹ-ਪਕੜ**) and 124 (Harbans arth "**ਮੋਹ ਦੀ ਪਕੜ**" / Sardara "ਪਿਆਰ ਦੀ ਪਕੜ" — both grasp, so the former house rendering there was indeed unsupported).

For completeness, the three *geham* loci outside the dispute are all house in **both** sources, so the manuscript's readings there need no change: 114 (Harbans **ਗ੍ਰੇਹੰ-ਘਰ**; Sardara "ਘਰ ਨੂੰ ਵੀ ਤਿਆਗ"), 125 (both "ਘਰ ਦਾ ਮੋਹ"), 138 (both **ਗੋਹ-ਘਰ**). The per-locus map is in effect now complete and correct.

## 4. M1–M7 — re-derived from the pages

- **M1 (155).** Harbans PDF 108 prints "ਭੂਅ ਭੰਜਨ **ਗੰਜਨ** ਆਦਿ ਸਿਰੰ ॥", arth "ਧਰਤੀ ਨੂੰ ਭੰਨਣ ਵਾਲਾ, ਨਾਸ ਕਰਨ ਵਾਲਾ ਆਦਿ ਸ੍ਰਿਸ਼ਟਾ". Sardara sp.34 prints ਗੰਜਨ, pad arth "ਗੰਜਨ=ਨਾਸ ਕਰਨ ਵਾਲਾ". There is no ਰੰਜਨ on either page. The false claim is gone from Deep and from the ਗੰਜਨ word note in both languages, replaced by an accurate statement of agreement. **Corrected.**
- **M2 (141/149).** Harbans PDF 102 **ਜੁਅੰ-ਜੁਆਨ, ਜੋਧੇ**, arth "ਸਾਰੇ ਜੋਧੇ ਮਿਲ ਕੇ … ਜੈ ਜੈ ਕਰਦੇ ਹਨ"; PDF 106 **ਜੁਅੰ-ਦੇਵਤਿਆਂ ਦੀ ਇਕ ਖਾਸ ਜਾਤ ਜੋ ਯਖਾਂ ਵਰਗੀ ਹੈ**. Sardara sp.32 **ਜੁਅੰ=ਜੁੜਕੇ, ਇਕੱਠੇ ਹੋ ਕੇ**, sp.33 **ਜੁਅੰ=ਜੁੜਕੇ** — no bowing at either locus, in either source. The transported gloss is withdrawn, the two Harbans senses are kept per-locus, the invented bowing is gone. **Corrected, both languages.**
- **M3 (159).** Harbans PDF 110 prints "ਇਕ ਚਿੱਤ, ਕ੍ਰਿਪਾ ਨਿਧ ਕੋ **ਭਜਿ**\* ਹੈਂ ॥", footnote "\*ਪਾਠਾਂਤਰ : '**ਜਪ**' ਪਾਠ ਵੀ ਪ੍ਰਚਲਤ ਹੈ, ਪਰ 'ਤਜਿ' ਨਾਲ 'ਭਜਿ' ਪਦ **ਢੁਕਦਾ** ਹੈ।" Sardara sp.34 prints "**ਭਜ** ਹੈਂ". The manuscript now names both witnesses, cites the footnote word as ਜਪ without the sihari, and withdraws the rhyme claim. **Corrected, and more exact than my own finding.**
- **M4 (147).** Harbans PDF 105 prints **ਨਰੰ**, pad arth ਨਰੰ-ਪੁਰਸ਼; Sardara sp.33 prints **ਨਗੀ**, pad arth **ਨਗੀ=ਸਾਜਿਆ ਹੈ**. Neither glosses the pinned line-end as a mountain; Harbans's mountain word at that line is ਨਗਿੰਦ-ਪਰਬਤਾਂ ਦਾ ਰਾਜ, the preceding term. All three forms are now named and the mountain association is marked as the author's own contextual choice awaiting qualified lexical review. **Corrected with the right hold.**
- **M5 (91/94).** Harbans PDF 80 **ਦ੍ਵੈਖੰ-ਦਵੈਤ**, arth "ਨਾ ਦ੍ਵੈਤ ਕਰਦਾ ਹੈ"; PDF 81 ਅਦ੍ਵੈਖੰ, arth "**ਦ੍ਵੈਤ** ਤੋਂ ਬਿਨਾ". Sardara sp.25 **ਦ੍ਵੈਖੰ-ਦਵੈਤ**, arth "ਨਾ ਹੀ ਉਹ ਕਿਸੇ ਨਾਲ ਦਵੈਤ ਰੱਖਦਾ ਹੈ"; sp.26 **ਅਦ੍ਵੈਖੰ-ਦਵੈਤ ਰਹਿਤ**. Simple 94 and Detailed 91/94 now read duality in both languages, and the envy senses stay where they belong — Harbans's **ਰੇਖ-ਈਰਖਾ, ਦਵੈਖ** at 124 and **ਦ੍ਵੈਖ-ਸਾੜਾ** at 145. **Corrected.**
- **M6 (126).** Harbans PDF 96 **ਰਾਸਿ-ਮੂੜੀ**, arth "ਨਾ ਹੀ) ਰੰਗ ਰੂਪ ਤੇ ਮੂੜੀ ਹੈ"; Sardara sp.30 **ਰੂਪ ਰਾਸਿ-ਰੂਪ ਦੀ ਪੂੰਜੀ**, arth "ਉਸਦੇ ਰੂਪ ਦੀ ਪੂੰਜੀ **ਬੇਅੰਤ** ਹੈ". The image/statue claim is gone, both are read through capital/stock, and the negative-versus-affirmative grammar is now stated explicitly in Detailed and Deep. **Corrected, including the point I raised only in passing.**
- **M7 (103).** Harbans PDF 86 **ਨਿਰੁਕਤੰ-ਅਸਚਰਜ ਕਥਨੀ**, arth "ਅਸਚਰਜ ਕਥਨੀ ਵਾਲਾ ਹੈ". Both languages now read utterance and quote the Gurmukhi. **Corrected.**

## 5. V1–V11 — all eleven verified against the pages

V1 Harbans **ਭੁਜੰਗ ਪ੍ਰਜਾਤ ਛੰਦ** (PDF 80) / Sardara **ਪ੍ਰਜਾਤ ਛੰਦ** without ਭੁਜੰਗ (sp.25). V2 Harbans **ਰਾਗ ਬਿਦਿਆ**, arth "ਰਾਗ ਵਿਦਿਆ" (PDF 92) / Sardara ਰਾਜ ਬਿਦਿਆ, arth "ਰਾਜ ਵਿਦਿਆ … ਰਾਜ ਕਰਨ ਦਾ ਸਥਾਨ" (sp.29). V3 Harbans **ਕੋਟਿ**, arth "ਕਈ ਲੋਕ ਕਾਵਿ ਅਤੇ ਕਤੇਬਾਂ" (PDF 98) / Sardara ਕੋਕ, arth "ਕੋਕ ਸ਼ਾਸਤ ਦੀਆਂ ਯੁਕਤੀਆਂ" (sp.31). V4 both **ਜਪਤ ਜੋਗ** (PDF 101, sp.32). V5 Sardara **ਭੁਜੰਗ**, pad arth **ਲੇਸ ਨਹੀਂ** (sp.32). V6 both **ਦਿਨੀਸਰ**, glossed ਸੂਰਜ (PDF 107, sp.33). V7 both **ਚਤੁਰਦਿਸ** as one word with **no** separate lexical pad arth, while both running arths give fourteen worlds — Sardara explicitly "ਭਾਵ ਉਸਦਾ ਹੁਕਮ ਚੰਦਹ ਲੋਕਾਂ ਵਿਚ ਚਲਦਾ ਹੈ" (PDF 108, sp.34). V8 Sardara **ਬ੍ਰਿਤੀ**, pad arth ਵਰਤ; Harbans prints ਬ੍ਰਤੀ with footnote "\*ਪਾਠਾਂਤਰ : ਪੁਰਾਤਨ ਸਰੂਪਾਂ ਵਿੱਚ 'ਬ੍ਰਿਤੀ' ਪਾਠ ਵੀ ਅੰਕਿਤ ਹੈ।" (PDF 110). V9 the ਵਿਤ/**ਪੁਤ** note is a parenthesis **inside** Harbans's arth at PDF 95 — the manuscript says so in those words, and correctly marks it as mediated testimony, not an inspected third edition. V10 Sardara prints **ਅਛੋਭੰ**, pad arth ਦੁੱਖ, ਚੋਭ, yet his running arth says "**ਈਰਖਾ ਰਹਿਤ**" (sp.26/27) — the manuscript records both halves without flattening them. V11 Sardara **ਪਾਇ ਤਨਿ ਪਾਰ**, **ਤਨਿ-ਛਨਿਕ ਜਾਂ ਰਤਾ ਕੁ ਭੀ** (sp.31); Harbans matches the pinned ਪਾਯਤ ਨ ਪਾਰ, and the manuscript names only Sardara. Correct.

In every case the original row is unchanged and the pinned form is retained.

## 6. A2–A17 and the optional items — verified

Spot-confirming the ones that were hardest or most sensitive: **A3** Sardara sp.27 **ਅਪਾਲੰ-ਹੱਦ ਬੰਦੀ ਤੋਂ ਰਹਿਤ**, and Harbans's ਅਪਾਲੰ-ਪਾਲਣ ਤੋਂ ਰਹਿਤ at both 101 (PDF 85) and 142 (PDF 103) really is too brief to fix direction — the manuscript now says exactly that and routes it to Q8. **A4** Sardara **ਅਮੰਡੇ-ਅਟੁੱਟ** and **ਪ੍ਰਮਾਥੇ-ਪਵਿਤਰ ਸਿਧਾਂਤ ਵਾਲਾ** against Harbans's ਅਤਿ ਸੋਭਾ / ਨਾਸ ਕਰਨ ਵਾਲਾ; two words, not merged. **A5** Harbans "ਸ਼ੇਖ, ਹਿੰਦੂ ਤੋਂ ਮੁਸਲਮਾਨ ਬਣਨ ਵਾਲਾ" versus Sardara ਸੇਖੰ-ਮੁਸਲਮਾਨ, ਸੁੱਧ-ਅਸਲ, arth "ਅਸਲ (ਪੱਕੇ) ਮੁਸਲਮਾਨ" — the disagreement is now *shown* and the ancestry claim is reported as Harbans's reading, not adopted. **A6** the split I asked for is made exactly: Harbans ਮਲੇਛ-ਮਲੀਨਤਾ ਵਾਲੀ, ਜਾਂਗਲੀ; Sardara's pad arth "ਅਰਬੀ ਫਾਰਸੀ ਆਦਿ ਬੋਲੀਆਂ" but his running arth "ਮਲੀਨਤਾ ਵਾਲੀ ਬੋਲੀ" — both reported, the pejorative explicitly declined as the lesson's own judgment. **A9** Harbans's pad arth at PDF 103 gives ਛੇਦ-**ਡਰ** and ਛਯੰ-**ਤਕਲੀਫ਼** while his arth at PDF 104 gives ਛੇਦ ਤੇ ਨਾਸ, and Sardara gives ਛਯੰ-ਛਾਇਆ ਜਾਂ ਪ੍ਰਭਾਵ with arth "ਛੇਦ ਦਾ ਪ੍ਰਭਾਵ" — all three are now named and the selected reading is identified as a choice. **A13** Harbans PDF 106 gives ਨਿਪੁੰਸਕ-ਹੀਜੜੇ in both pad arth and arth; the attribution is now complete and the substantive handling is unchanged, which is right. **A16** every added detail is exact: Harbans's ਭੌਰਾ at 106, his argh list ਜਲ, ਦੁੱਧ, ਕੁਸ਼ਾ, ਦਹੀਂ, ਸਰ੍ਹੋਂ, ਚਾਵਲ, ਜੌਂ at 136, his (ਪੰਚ) ਅਗਨੀ at 138, his "ਭਾਵ ਜੋਤਸੀ" at 118, and Sardara's ਵਾਜੰਤ੍ਰੀ / ਗਵਈਏ / horse-faced court dancers at 109. **A17** all six refinements verified, including that the conscious/inert note at 146 is a bracket **inside** Harbans's pad arth and not a footnote — the manuscript now says so and reserves "footnote" for the genuine starred notes at 159 and 160. **O2** is right: the pinned row and Sardara both read ਪਿੰਗੁਲਾ (Harbans prints ਪਿੰਗਲਾ).

## 7. Remaining items — incomplete corrections, not new material errors

1. **110 — A8 is accurate but half-told.** Harbans's *pad arth* at PDF 89 does gloss **ਹਰਤਾ-ਦੂਰ ਕਰਨ ਵਾਲੇ**; it is his *running arth* on the same page that reads "ਕਿਤੇ ਰੋਗਾਂ ਤੋਂ ਰਹਿਤ ਹੋ". Separately, Sardara's arth at 110 (sp.28) reads "ਰੋਗਾ ਨੂੰ ਹਰਨ ਵਾਲੇ" — removal. So "the stronger local support for pinned ਰਹਿਤਾ at 110" rests on one half of one commentator. The manuscript records the padarth/arth split meticulously at V10 and A9; it should do the same here.
2. **128 — a joint attribution that belongs to one source.** "Harbans Singh and Sardara Singh both explain one kalp through the traditional **Puranic** day of Brahma" (CHANGE 26). Harbans PDF 97 says "**ਪੁਰਾਣਾਂ ਅਨੁਸਾਰ** ਬ੍ਰਹਮਾ ਦਾ ਇਕ ਦਿਨ, ਜੋ 4320000000 ਵਰ੍ਹੇ"; Sardara sp.30 gives the figure without naming the Puranas. He *does* name them at 139 (sp.32: "ਪੁਰਾਣਾਂ ਅਨੁਸਾਰ … 4 ਅਰਬ 32 ਕਰੋੜ"). Narrow the 128 sentence or move the Puranic attribution. The figure itself is confirmed in both, and the "traditional, not modern scientific measurement" framing is correct throughout.
3. **91 — ਦ੍ਰੋਹੰ rendered "hostility".** Harbans PDF 80 gives ਦ੍ਰੋਹੰ-**ਧਰੋਹ**, arth "ਧੋਖਾ"; Sardara sp.25 gives ਦ੍ਰੋਹੰ-**ਧੋਖਾ**. Both read deceit or treachery. The surrounding sentence now claims local grounding for duality, so the one unattributed word in the same list stands out.
4. **141 — ਮੇਰੁ is an unrecorded locus-dependent split.** Harbans PDF 102 **ਮੇਰੁ-ਆਕਾਸ਼** (sky); Sardara sp.32 **ਮੇਰੁ=ਪਰਬਤ** (mountain). The teaching keeps the pinned word, so no false attribution is made — but this is the same class of difference the manuscript does record at 142 (Harbans ਮੇਰ-ਸੁਮੇਰ ਪਰਬਤ).
5. **Headword spelling in the response, not the manuscript.** The response says "Harbans explicitly has **ਗੇਹੰ**-ਘਰ at 92 PDF 80". He prints and glosses **ਗੋਹੰ** — at 92, 98, 99, 101, 104, and ਗੋਹ at 123, 125, 138. The manuscript's use of the pinned spelling is correct for the original; the response attributes to Harbans a spelling he does not print. Cosmetic, but this cohort is being held to exactly that standard.

## 8. Optional / style — not blocking

O1 removed the apparatus sentence from Simple 146 and folded "four directions and nine regions" into the overview naturally; no other Simple carries apparatus, so the rule is now uniform. O3's decision to keep two ਪਾਨ notes is sound — the rows differ and both sources give ਹੱਥ at 158 (Harbans PDF 110 "ਉਸ ਦੇ ਹੱਥ ਨਹੀਂ ਲਗਦੇ"; Sardara sp.34 "ਹੱਥ ਨਹੀਂ ਲਗਦੇ"), while at 140 they differ, which A17 now records. The 146↔154 cross-reference I said was the missing member of that set is now present in both directions.

## 9. Qualified questions — still open, correctly

Q1–Q9 are properly reserved and none has been converted into a settled reading. Specifically: the 101 ਭਾਇਅੰ line-order problem is real and visible on both pages (Harbans PDF 85 and Sardara sp.27 both end line 3 with ਕਾਯੰ and line 4 with ਭਾਯੰ, against the pinned ਭਾਇਅੰ / ਕਾਇਅੰ), and the fear reading stays flagged as provisional; 146/154 are cross-referenced without reconciliation; 159/160 show every inspected printed form with the footnotes marked as mediated; 114 and 118/150 report the actual source language and defer the register. Model agreement between me and the author settles none of these, and the manuscript does not claim that it does.

## 10. Gate status

I am approving nothing and have changed nothing.

- `independentEditorial`: **PENDING** — I am a model reviewer, not the independent editorial gate.
- `qualifiedGurbani`: **PENDING**
- `qualifiedPunjabi`: **PENDING**
- `publicationAllowed`: **false**

**Recommendation to the author:** the R1 source-fidelity layer now survives independent re-inspection of all 42 pages. The five items in §7 are refinements, and items 1 and 2 are the only ones I would ask for before the qualified gates, since both involve an attribution slightly wider than the page supports. Before this cohort moves further, someone should still do what I did not: verify the three canonical drafts against the manuscript, compute the declared hashes, and confirm the receipt's unread body.
