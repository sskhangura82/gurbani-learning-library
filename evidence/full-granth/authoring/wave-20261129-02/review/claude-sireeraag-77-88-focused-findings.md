## Focused recheck — SGGS Siree Raag 77–88, revision 1

**Status.** Read‑only. Nothing edited, approved, admitted, merged or published. `independentEditorial`, `qualifiedGurbani`, `qualifiedPunjabi` remain **PENDING**; `publicationAllowed` remains **false**. No digest was recomputed, so no hash, byte‑count, timestamp or canonical‑JSON parity claim is made below. A model recheck is not a qualified human gate.

---

## 1. Actual reading coverage (and what I did not read)

**Read in full, to EOF:**
- `review/claude-sireeraag-77-88-findings.md` — 101 lines.
- `review/claude-sireeraag-77-88-revision-pack.txt` — all 1061 lines, five bounded reads.
- `review-sources/darpan-0044.txt`, `0045`, `0046`, `0047`, `0048` — complete original passages, every pad‑arth block, every running arth, every grammatical note. `darpan-0049.txt` read in full as following context.
- `review/sggs-sireeraag-77-88.md` — **complete, lines 1–3303**, in twenty bounded reads. One read exceeded the token cap and returned an error rather than content; I recovered that span with a narrower range. No span was left truncated.

**Read in part:** `review/claude-sireeraag-77-88-author-response.json` (3088 lines). I read **completely** the parts this recheck was scoped to: `findingLabels`, `scope`, all six `sourceInspections`, the **full 12‑group `voiceAudit`**, and **all 24 dispositions** F1–F5, P1–P12, G1–G4, O1–O3 with their rationales, `sourceRefs` and `edits` pointers (lines 1–1131). I read the KEC and QNL `files` validation blocks and a sample of the `stringChanges` array (lines ~2480–2779); the remaining per‑file validation blocks and the rest of `stringChanges` I did **not** read. This is not a gap in the string recheck: the revision pack carries all 98 BEFORE/AFTER pairs and I read it in full.

**Not read / not verified at all:** the twelve `drafts/sggs/*.json` canonical files; `research/*-receipt.json` and `*-sources.json` in this pass; git state at `8381299…`. Only Darpan is consulted, because only Darpan is claimed — I did not open a second commentary, and I neither assume nor test agreement among sources.

---

## 2. The 98 changed strings — all verified against the current manuscript

Count reconciled from the pack and confirmed string‑by‑string in the manuscript: KEC 5, QNL 16, 2KY 8, K2W 6, UUS 14, YYN 10, 4FH 4, XNX 4, 5BC 9, MLH 8, MPA 6, X4T 8 = **98**. Every AFTER text in the pack is present in the manuscript at the stated pointer, in both languages, with no residual BEFORE wording anywhere I read.

Pinned originals: I read all 188 row lines across the 12 groups. They are identical to the pack's per‑group row lists and carry the pinned edition's own spacing, visraam marks and heading variation (`ਸ੍ਰੀਰਾਗੁ` in KEC/QNL against `ਸਿਰੀਰਾਗੁ` elsewhere; `ਗੁਰਸਬਦੀ` in UUS 7100 against Darpan's `ਗੁਰ ਸਬਦੀ`; MLH/MPA Rahao closing without `੧`). **No original was normalised toward the commentary.** Of the 432 authored strings, 98 changed and 334 did not; I read all 432.

---

## 3. Source fidelity of each disposition, against the named pages

**Resolved and source‑accurate:**

- **F1 — UUS `ਨਿਰਮਲ` attributive of Naam.** Darpan 46 pad‑arth `ਸਾਚੈ ਨਾਇ = ਸਦਾ-ਥਿਰ ਪ੍ਰਭੂ ਦੇ ਨਾਮ ਵਿਚ (ਜੁੜ ਕੇ)`, arth "ਸਦਾ-ਥਿਰ ਪ੍ਰਭੂ ਦੇ **ਪਵਿਤ੍ਰ ਨਾਮ** ਵਿਚ (ਜੁੜ ਕੇ) ਮਨੁੱਖ ਸਦਾ ਗੋਬਿੰਦ ਦੇ ਗੁਣ ਗਾਵਣ ਦਾ ਆਹਰ ਰੱਖਦਾ ਹੈ". All three levels now attach `ਨਿਰਮਲ` to the Name and keep continuing praise as the person's action; the Detailed marks the attribution. Fully correct.
- **F2 — QNL generalised recipient reading.** Darpan 45 pad‑arth `ਕਉ = ਨੂੰ`, arth "ਹੇ ਨਾਨਕ! ਜਿਸ ਮਨੁੱਖ ਨੂੰ ਗੁਰੂ ਮਿਲਦਾ ਹੈ…". The Detailed now keeps the printed `ਕਉ` gloss and the running generalisation as two distinct things rather than collapsing them. This is the right handling: the source‑reading distinction stays visible instead of being settled.
- **F4 — 2KY remembrance integral.** Darpan 45: "ਹੇ ਨਾਨਕ! ਜੇਹੜਾ ਮਨੁੱਖ ਪੂਰੇ ਗੁਰੂ ਦੀ ਰਾਹੀਂ ਉਸ ਸਦਾ-ਥਿਰ ਪ੍ਰਭੂ ਨੂੰ ਸਿਮਰਦਾ ਹੈ, ਉਹ (ਸਭ ਗੁਣਾਂ ਨਾਲ) ਮੁਕੰਮਲ ਹੋ ਜਾਂਦਾ ਹੈ।" The Simple now mirrors that clause structure exactly, and the `ਪੂਰਾ ਭਇਆ` word note carries remembrance.
- **F5 — QNL face colour.** Darpan 45: "ਮਾਇਆ ਦੇ ਕਾਰਨ (**ਮੂੰਹ ਉੱਤੇ ਦਿੱਸਦਾ**) ਰੰਗ ਫਿਕਾ ਪੈ ਜਾਂਦਾ ਹੈ". Correctly adopted, and the stanza‑1↔2 juxtaposition is presented as what Darpan's reading sets up rather than as a Darpan statement.
- **P2** `ਨਾਮ ਦਾ ਮਾਲਕ` · **P3** `ਲੋਕ ਪਰਲੋਕ` · **P5** `ਗਿਆਨ-ਇੰਦ੍ਰੇ` · **P6** `ਦੋਖ = ਪਾਪ` with the original term intact · **P7** `ਮਿਲਣਗੇ`/`ਪਾਏਂਗਾ` second‑person future, mirrored precisely in the Punjabi · **P8** `ਜਿਸੁ ਕਾਰਣਿ = ਜਿਸ ਮਨੋਰਥ ਵਾਸਤੇ` with the addressed `ਤੂੰ` — all match the cited lines. **P10**'s "associated with Shaunaka" is a conservative hedge on Darpan's "ਸ਼ੌਣਕ ਦਾ ਬਣਾਇਆ ਹੋਇਆ"; it under‑claims rather than over‑claims, which is the right direction, and the word note still marks it as the named commentary's local reading. **P12** is confirmed by both pad‑arth (`ਮਾਣਕ = ਮੋਤੀ`) and arth. **P4** is right, including the author's refusal to extend it to 4FH, where Darpan itself has "ਪਰਮਾਤਮਾ ਉਹਨਾਂ ਦਾ ਮਿੱਤਰ **ਬਣ ਜਾਂਦਾ ਹੈ**".
- **G1** applied (line 60). **G2** applied twice, original `ਠਾਉ` untouched, and supported by Darpan's own gloss `ਠਾਉ = ਥਾਂ`.

**F3 — I withdraw part of my earlier finding.** My claim that Darpan treats `ਨਾਨਕ` as vocative throughout this cohort was too broad, and the author is right. Darpan 44 renders KEC's close as "ਹੇ ਪ੍ਰਭੂ! ਮਿਹਰ ਕਰ ਤੇ **ਮੈਨੂੰ ਨਾਨਕ ਨੂੰ** ਆਪਣਾ … ਨਾਮ ਬਖ਼ਸ਼" — the vocative is `ਪ੍ਰਭੂ` and Nanak is the recipient. KEC's retained recipient prayer is correct and should not be changed. Checked separately, the other eleven endings each match their own page: QNL and UUS generalise (`ਜਿਸ ਮਨੁੱਖ ਨੂੰ…`; "ਹੇ ਨਾਨਕ! … ਉਹ ਉਸ ਤੋਂ ਸਦਾ ਸਦਕੇ ਹੁੰਦੇ ਰਹਿੰਦੇ ਹਨ" with the devotees as subjects); 2KY and YYN are vocative; K2W is Darpan's "(ਆਖ -) … ਮੈਂ ਉਹਨਾਂ ਤੋਂ ਸਦਕੇ ਜਾਂਦਾ ਹਾਂ"; 4FH, XNX and 5BC are Darpan's "(ਅਰਦਾਸ ਕਰ ਤੇ ਆਖ–)" second‑person prayers; MLH rests on the original's explicit `ਹਉ`; MPA is the imperative "ਹੇ ਦਾਸ ਨਾਨਕ! ਸਦਾ ਪ੍ਰਭੂ ਦੇ ਗੁਣ ਗਾ"; X4T is "ਹੇ ਨਾਨਕ! ਉਸ ਪ੍ਰਭੂ ਦੀ ਸਰਨ ਪਉ". **No blanket voice rule was applied, and no `ਹਉ` is invented in K2W** — I checked all six K2W strings; none mentions `ਹਉ`, and the original row 475N has none.

---

## 4. Material errors outstanding — none; four corrections are incomplete

I found no new doctrinal or actor/agency error in the 98 strings, and no invented cross‑commentary consensus: every interpretive attribution still names Darpan singly. Four items are incomplete applications rather than errors, all verifiable against the pages:

1. **X4T stanza 3 retains third‑person report of an explicit `ਹਉ`.** Row 2QP8 is `ਜੀਉ ਪਿੰਡੁ ਧਨੁ ਤਿਸ ਦਾ; ਹਉ ਸਦਾ ਸਦਾ ਕੁਰਬਾਨੁ`. Darpan 48 glosses `ਹਉ = ਮੈਂ` and renders "ਮੈਂ ਸਦਾ ਹੀ ਉਸ ਤੋਂ ਸਦਕੇ ਜਾਂਦਾ ਹਾਂ". The draft reads "the speaker is ever devoted to Him" / "ਬੋਲਣ ਵਾਲਾ ਸਦਾ ਉਸ ਤੋਂ ਕੁਰਬਾਨ ਹੈ" (Simple), and "answers with loving self-offering" (Detailed). The *identical* original phrase in MLH VZEP was corrected to first person under F3. X4T section 3 simply was not in the edit set. On F3's own passage‑specific standard this is the same item, unaddressed.
2. **G3 is partially applied.** Three `ਜੀਊਂਦ-` forms remain in learner prose: manuscript **line 1635** (YYN word note `ਰਹਾਉ · MA41`, "ਮੈਂ ਰਹਿੰਦਾ ਜਾਂ ਜੀਊਂਦਾ ਹਾਂ"), **line 2567** (MLH `/sections/1/detailed/0/text/pa`, "ਜੀਊਂਦੇ ਸੰਬੰਧ ਵਿਚ ਹਨ"), **line 3124** (X4T `/sections/1/deep/0/text/pa`, "ਇਸ ਜੀਊਂਦੀ ਸਾਂਝ ਤੋਂ"). Lines 1635 and 2567 sit immediately beside strings that *were* normalised, including the parallel gloss‑report in YYN 3/detailed which now reads `ਜਿਊਂਦਾ`. The other identified spellings (`ਦੁਨੀਆ`, `ਇਸਤ੍ਰੀਆਂ`, `ਦਾਗ਼`) are consistent everywhere in the full manuscript. The author's framing is sound and I verified its basis: Darpan 46 does write `ਜੀਊਂਦਾ`, so this is manuscript consistency, not a claim against the commentary.
3. **`ਘਟ` rendering split by the P9 edit.** Darpan 48 gives `ਘਟਾ = ਘਟਾਂ, ਸਰੀਰਾਂ ਦਾ` and arth "ਸਾਰੇ ਸਰੀਰਾਂ ਦਾ (ਜੀਵਾਂ ਦਾ) ਆਸਰਾ". P9 moved X4T Simple to "all beings"/"ਸਾਰੇ ਜੀਵ", but Detailed and Deep still read "all hearts"/"ਸਾਰੇ ਹਿਰਦਿਆਂ" on the same row NULY. X4T Rahao has the mirror split (Simple "every heart"/"ਹਰੇਕ ਹਿਰਦੇ", Detailed "every being"/"ਹਰ ਜੀਵ"; Darpan: "ਹਰੇਕ ਸਰੀਰ ਵਿਚ"). 5BC CVYG reads "Lord of every heart" at all three levels where Darpan has "ਹੇ ਸਭ ਜੀਵਾਂ ਦੇ ਖਸਮ!". "Hearts" is a defensible rendering of `ਘਟ`; at this cohort's named‑attribution standard the issue is the intra‑row inconsistency the correction introduced, not the meaning.
4. **K2W Deep English phrasing on `ਕੁਰਬਾਨ`.** "The first-person `ਕੁਰਬਾਨ` that Darpan places after its address to Nanak" can be read as a morphological claim about the original word. The Punjabi counterpart is clean — "ਦਰਪਣ … ਕੁਰਬਾਨ ਨੂੰ ਪਹਿਲੇ ਪੁਰਖ ਦੇ ਵਾਰਨੇ ਵਜੋਂ ਖੋਲ੍ਹਦਾ ਹੈ" — and attributes the first person to Darpan's rendering. Given the explicit standing instruction about K2W, the English is worth bringing to the Punjabi's precision.

---

## 5. EN/PA parity across the 98

Parity holds: every changed pair carries the same actor, mood, condition, scope and attribution as its partner, including the harder content (Darpan's generalisation in QNL, the second‑person prayers in 4FH/XNX/5BC, `ਪਾਪ` in YYN, the future assurance in 5BC). Four attribution shades, none a divergence of claim:

- **KEC Deep (P1's own point):** PA "ਸਾਰੇ ਪ੍ਰਭੂ ਦੀ ਉੱਚੀ ਹਸਤੀ **ਮੰਨਦੇ** ਹਨ" (all accept) against Darpan's `ਵਖਾਣੀਐ = ਆਖਿਆ ਜਾਂਦਾ ਹੈ, ਹਰ ਕੋਈ ਆਖਦਾ ਹੈ`. The English ("everyone calls") and the Simple Punjabi ("ਗੱਲ ਕਰਦਾ ਹੈ") are both right.
- **QNL Simple (F5):** PA keeps Darpan's perceptual "ਜੋ ਰੌਣਕ **ਦਿੱਸਦੀ** ਹੈ"; the English asserts "the brightness that wealth gives the face" more flatly.
- **YYN 4/Deep (P6):** PA attributes `ਸਗਲੇ ਦੋਖ → ਸਾਰੇ ਪਾਪ` to Darpan; the English states it directly.
- **K2W 4/Deep:** as in §4.4.

**UUS P4** sits just inside: Darpan has `ਮਿੱਤਰ **ਜਾਪਦਾ** ਹੈ` (appears/seems); "recognises" / "ਜਾਣਦਾ ਹੈ" is a shade more cognitive than perceptual, though far closer than the pre‑edit "becomes a friend".

---

## 6. Questions for the qualified gates (not errors; no broad style cycle run)

- **2KY `ਜਪਿ`.** Darpan subordinates it into the conditional clause, and the draft now follows that in all three levels. The form is an imperative, and after this correction no level leaves that visible; the Detailed and Deep do attribute the joined reading to Darpan, the Simple does not mark it. Worth leaving as a visible source‑reading question for the Gurbani gate rather than settling it either way.
- **MLH G4 register.** Darpan renders MLH st2 and st3 impersonally ("ਗੁਣ ਗਾਵਣੇ ਚਾਹੀਦੇ ਹਨ", "ਧੂੜ ਪ੍ਰਾਪਤ ਕਰਨੀ ਚਾਹੀਦੀ ਹੈ"), with pad‑arth `ਗਾਵੀਅਹਿ = ਗਾਏ ਜਾਣੇ ਚਾਹੀਦੇ ਹਨ`. The new singular imperative is therefore the draft's reader register, not the commentary's mood. The author labelled it exactly that way; it belongs to the Punjabi gate.
- **4FH CMGD.** Darpan distinguishes `ਅਰਪੀ = ਮੈਂ ਅਰਪਨ ਕਰਦਾ ਹਾਂ` from `ਵਾਰੀਐ = ਸਦਕੇ ਕਰ ਦੇਈਏ`; the draft merges both into "The speaker offers … in love". Accurate, less specific; the F3 edit targeted V2YQ only.
- **KEC Simple.** "Nanak asks for mercy and the gift of the ever-true Naam" is correct on the recipient, and the Detailed already carries Darpan's direct imperative prayer ("be merciful to Nanak and give Your enduring Naam"). Only the Simple is less specific about the address. Nothing here reopens KEC's F3 non‑adoption, which stands.
- **O1–O3 non‑adoption** is appropriate: nothing in my §6 was a source or parity defect, and no style cycle was requested now.

---

## 7. Explicitly not verified

Unverified by me and not to be treated as checked: the manuscript SHA‑256 `0741904994469797355901f713bd38757c79463672db4a35bbd4d165b3709907`, the 291,439 bytes, the stated 3303 lines as a count (my reads reached 3303 as the last line, which is consistent, not a verification), the twelve BEFORE/AFTER draft digests, `manifestSha256`/`unitSha256` values, the six Darpan `rawSha256`/`textSha256` values and byte counts, and manuscript ↔ canonical JSON equality. The canonical header hashes printed in the manuscript do match the pack's AFTER values as text — a transcription check only. The author's 2026‑11‑29T21:45:45Z re‑read and the 20:49:38Z declarations are not independently verifiable from here. Punjabi judgements above are a model's reading.

---

## 8. Recommendation

Do not merge, admit or publish. F1, F2, F4, F5, P1–P12 and G1, G2, G4 are source‑accurate as applied; F3 is correctly re‑scoped and I withdraw the KEC part of my earlier finding. Return four incomplete items for a bounded pass: the X4T stanza‑3 `ਹਉ` voice, the three remaining `ਜੀਊਂਦ-` forms at lines 1635 / 2567 / 3124, the `ਘਟ` Simple‑versus‑Detailed split in X4T (and the 5BC reading of the same term), and the K2W Deep English phrasing on `ਕੁਰਬਾਨ`. Route the register and `ਜਪਿ` questions to the qualified Punjabi and Gurbani reviewers. The three gates remain PENDING and `publicationAllowed` stays false; this recheck carries no approval weight.
