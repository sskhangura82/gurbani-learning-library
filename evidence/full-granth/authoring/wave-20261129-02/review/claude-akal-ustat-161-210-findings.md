# Independent Claude Model Review — Akal Ustat 161–210
**Commit reviewed:** `38df94015dbb19622355dcddb33111c450e50e6e`
**Status of this document:** model review only. Independent editorial, qualified Gurbani and qualified Punjabi gates remain **PENDING**; `publicationAllowed=false`. Nothing below is an approval, an admission, or a qualified human reading.

---

## 1. Actual reading coverage

**Manuscript** — `review/dasam-akal-ustat-161-210.md` read in full to EOF in eleven bounded, contiguous `Read` calls: lines 1–400, 400–729, 730–1059, 1060–1389, 1390–1718, 1719–2048, 2049–2378, 2378–2707, 2708–3037, 3038–3337, 3338–EOF (file ends at line 3522). No gap, no truncation. One early call (offset 400, limit 600) was rejected for exceeding the token ceiling and was re-issued at limit 330; that range was fully recovered.

All 12 provider groups (08E, 07J, FUG, 6FF, 4QB, KMZ, LQ3, 6RM, V9L, Y74, ALS, 5BH), all 192 original rows including 12 headings, all 62 sections, all 236 paired EN/PA teaching paragraphs at Simple / Detailed / Deep, all 44 bilingual word notes and all 12 reflections were read in both languages. I independently recounted the structural tallies against the manuscript body and they are internally consistent with the receipt (20+15+1+0+1+1+1+1+1+1+1+1 = 44 word notes; 81+81+30 = 192 rows; 21+21+20×2 = 62 sections; 83+83+70 = 236 paragraphs).

**Receipt** — `research/dasam-akal-ustat-161-210-receipt.json` read complete (1,818 lines), including every `perChhandSourceMapping` entry, all eight `interpretiveAndTextualDecisions`, all five `reviewPriorities`, all five `sourceLimits`, and the `verification` block.

**Images** — all 29 inspected directly and read as full pages/spreads (stanza, padarth, running arth, continuations, notes):
- Harbans `page-111.png` … `page-130.png` — 20 of 20.
- Sardara `page-034.png` … `page-042.png` — 9 of 9 spreads.

**Not done / limits of this review**
- I did **not** verify any SHA-256 hash, byte count, inspection timestamp, strict-validator result, canonical-parity artifact, or the `drafts/dasam/{ID}.json` files. The project states it verified intake, exact originals, manuscript text/reference parity and displayed metadata separately; I take no credit for those and make no claim about them.
- I did not open Harbans PDF 131 or the later question-and-answer essay beyond PDF 130. The manuscript does not claim to have read them either, and I confirmed on PDF 129–130 that the answer essay begins after Dohra 202 — so the declared scope limit is real, not nominal.
- These are photographic scans. A few single diacritics cannot be resolved with certainty at this resolution; where that affects a finding I say so. Harbans p.112 row 2 of chhand 163 is the main such case: I read the opening word as **ਅਦੇਖ/ਅਦੋਖ** and can rule out ਅਦੇਹ, but cannot settle ੋ vs ੇ.
- I did not rebind any Gurbani quoted inside Harbans Singh's commentary to the pinned SGGS.

---

## 2. Headline judgement

The teaching prose is genuinely source-grounded and, across roughly 85–90% of the attributions I could check against the pages, **accurate and carefully attributed**. Several of the hardest calls are handled exactly right — 171 quraan, 179 sitsuti/banaspati, 186 pilgrimage subject, 192 pramaath, 193/196 pusht, 198 actor difference, 200 naach/naari, and the whole 201–210 question-preservation discipline.

However, **the print-witness layer contains at least five falsifiable errors**, all of the same shape: the manuscript asserts a divergence between the pinned original and one or both printed witnesses that the pages do not support. In three of these the manufactured divergence is then used to mark a reading "provisional" or "open," which makes the work look more cautious than the evidence warrants while actually misreporting a named source. That is the most serious class of defect here, because the project's whole method rests on the printed witness being reported exactly.

There is also one **attribution conflation** that is repeated twelve times (§3.6) and one **grammar inversion** against both witnesses (§3.7).

---

## 3. Material corrections

### 3.1 — 161 (and 162): the "bidha / bidhi-type" print divergence does not exist
**Locus:** Chhand 161 Deep Study (manuscript ll. 401–405), word note **ਬ੍ਰਿਧਿ** row DDJ4 (ll. 1055–1061), Chhand 162 Deep Study (l. 435), receipt `interpretiveAndTextualDecisions[0]`.

**Claimed:** "Both inspected prints have **bidha** at the gift phrase and explain treasures; the pinned row has bridhi." / "Both inspected commentaries print a **bidhi-type form** and explain treasures; that supports a provisional abundance reading, not a silent spelling correction."

**Found on the pages:**
- Sardara PDF 34 (printed 65) prints `ਸਮੱਸਤ ਸਿੱਧਿ ਬ੍ਰਿਧਿ ਦਾ` and his padarth reads `ਬ੍ਰਿਧਿ-ਨਿਧੀਆਂ ਦਾ ਦਾਤਾ`. The headword he prints and glosses is **ਬ੍ਰਿਧਿ**, identical in lexeme to the pinned row.
- Harbans PDF 111 (printed 106) prints a **bridh**-type form in the same position and his padarth glosses it `ਬ੍ਰਿਧੀ ਦਾ ਦਾਤਾ`; the treasure sense enters only through his running arth, `ਸਾਰੀਆਂ ਸਿਧੀਆਂ ਤੇ ਨਿਧੀਆਂ ਦਾ ਦਾਤਾ ਹੈ`.

So there is **no bidhi/bidha print at 161 in either witness**. What is actually true, and is the useful finding, is narrower and stronger: both witnesses print the pinned form and both gloss it through **ਨਿਧੀ / treasure**, which *supports* the abundance reading rather than leaving it hanging.

**Action:** rewrite the 161 Deep Study and the ਬ੍ਰਿਧਿ word note to state what the pages show (identical printed lexeme; shared nidhi gloss), and delete the claimed orthographic divergence. Re-word `interpretiveAndTextualDecisions[0]` accordingly. The 162 sentence "Here too the pinned bridh differs from the commentaries' bidhi/bidha gift wording" must go for the same reason.

**Missed in its place (162, row 4MTV):** Sardara PDF 35 (printed 66) prints `ਸਦੀਵ ਸਿਧਿ **ਸੁਧਿ** ਦਾ, ਪ੍ਰਤਾਪ-ਪੱਤ੍ਰ ਜਾਨੀਐ`, against pinned **ਬੁਧਿ** and Harbans's **ਬੁੱਧਿ** — while Sardara's own arth then says `ਸਦਾ ਹੀ ਸਿਧੀ ਤੇ ਬੁੱਧੀ ਦੇਂਦਾ ਹੈ`. That is a genuine, recordable print/arth divergence at the exact locus the manuscript was discussing, and it is absent from the draft. (Confidence: high on the printed ਸੁਧਿ; worth a qualified second read.)

---

### 3.2 — 163 and 164: Harbans does not print "adeh"
**Locus:** Chhand 163 Deep Study (l. 469), Chhand 164 Deep Study (l. 503), word notes **ਅਦੋਖ** row ZMB7 (ll. 1071–1077) and **ਅਦ੍ਵੈਖ** row 9HDD (ll. 1079–1085).

**Claimed:** "Harbans's printed second row begins with a bodily-absence form" / "Harbans Singh prints **adeh** and explains bodilessness" / "Harbans Singh's local printed **adeh** leads to a bodily-form denial."

**Found:**
- Harbans PDF 112 (printed 107), chhand 163 row 2 begins **ਅਦੇਖ/ਅਦੋਖ** — a *dekh/dokh* form, not ਅਦੇਹ. His running arth for that row is `ਦੋਖ ਤੇ ਦਾਗ਼ ਤੋਂ ਬਿਨਾ ਹੈ, ਸੜਨ ਤੋਂ ਰਹਿਤ ਹੈ` — i.e. Harbans **also** explains the word through freedom from fault, exactly like Sardara (`ਅਦੋਖ-ਦੋਖ ਰਹਿਤ`, PDF 35).
- Harbans PDF 112, chhand 164 row 3 prints **ਅਦ੍ਵੈਖ** — identical to the pinned form — and his arth reads `ਦ੍ਵੈਖ ਤੋਂ ਬਿਨਾ ਹੈ, ਭੇਖ ਤੋਂ ਰਹਿਤ ਹੈ ਅਤੇ ਲੇਖ ਤੋਂ ਬਿਨਾ ਸੁਆਮੀ ਜਾਣਿਆ…`. No bodily-form denial appears at 164.

**Action:** delete the "adeh / bodily-absence" claim at both 163 and 164 and from both word notes. At 163 the correct statement is that **both** witnesses support faultlessness; the real named difference at 163 is the *abhoot* gloss (Sardara `ਅਸਚਰਜ` wondrous vs Harbans `ਤੱਤਾਂ ਤੋਂ ਰਹਿਤ`), which the manuscript already states correctly and should now carry alone. Receipt `interpretiveAndTextualDecisions[1]` ("Pinned adokh and advaikh versus Harbans adeh") needs the same correction.

---

### 3.3 — 164: the "freedom-from-enmity" gloss is transferred from 167
**Locus:** Chhand 164 Detailed (l. 495) and Deep Study (l. 503); word note **ਅਦ੍ਵੈਖ** (l. 1081).

**Claimed:** "The pinned advaikh is read through **Sardara Singh's freedom-from-enmity explanation**" / "Without hostility in the pinned wording and Sardara Singh's gloss."

**Found:** At 164 Sardara's padarth is circular — `ਅਦ੍ਵੈਖ-ਦ੍ਵੈਖ ਰਹਿਤ` — and his arth repeats it: `ਉਹ ਦ੍ਵੈਖ ਤੋਂ ਰਹਿਤ…`. He supplies **no** disambiguation at 164. The envy/hostility reading is his at **167** (`ਉਸਨੂੰ ਕਿਸੇ ਨਾਲ ਦ੍ਵੈਸ਼ ਜਾਂ ਈਰਖਾ ਨਹੀਂ`, PDF 35), at **174** (`ਦ੍ਵੈਖ-ਈਰਖਾ`, PDF 36), at **175** and at **189** (`ਅਦ੍ਵੈਖ-ਈਰਖਾ ਰਹਿਤ`, PDF 39).

This is precisely the cross-locus transfer the brief prohibits, and it is made more awkward because the manuscript's own 167 Deep Study correctly insists on *not* "imposing one dictionary gloss across all earlier occurrences."

**Action:** at 164, state that Sardara's local explanation is non-committal (he repeats the term) and that the hostility sense is his at 167/174/189. Leave 164's exact force open for qualified review rather than borrowing.

---

### 3.4 — 173: only Sardara prints *sok*; Harbans prints *soch*
**Locus:** Chhand 173 Deep Study (l. 809) and word note **ਸੋਚ** row TJAC (ll. 1151–1157).

**Claimed:** "The pinned soch differs from **the inspected prints'** sok wording" / "The pinned word differs from **both** printed sok forms."

**Found:**
- Harbans PDF 116 (printed 111) prints `ਨ ਸੀਤ ਹੈ ਨ **ਸੋਚ** ਹੈ, ਨ ਘ੍ਰਾਮ ਹੈ ਨ ਘਾਮ ਹੈ` — identical to the pinned row — and glosses it `ਫ਼ਿਕਰ` (worry).
- Sardara PDF 36 (printed 69) prints `ਨ ਸੀਤ ਹੈ ਨ **ਸੋਕ** ਹੈ…` with padarth `ਸੋਕ-ਤਪਸ਼`.

So the divergence is **one-sided**, and the Harbans print actively corroborates the pinned form. The rest of the paragraph (Harbans = worry, Sardara = heat extending the temperature sequence, bibhuti = ਸੰਪਦਾ/ਪੂੰਜੀ in both) is correct.

**Action:** change "both prints" to Sardara only, and add that Harbans's print matches the pinned ਸੋਚ. Update `reviewPriorities` and `interpretiveAndTextualDecisions` where the 173 item appears.

---

### 3.5 — 208: Sardara's arth says *naas*, not *naam*
**Locus:** Chhand 208 Deep Study (l. 3272) and word note **ਨਾਸ** row 6PZW (ll. 3280–3286).

**Claimed:** "Sardara Singh's running arth separates bharam and karam and then says **naam** where the pinned verse says naas." / "Sardara Singh's running arth instead has naam; it is not substituted."

**Found:** Sardara PDF 42 (printed 80): `ਅਰਥ :- ਭਰਮ ਕੀ ਹੈ ਤੇ ਕਰਮ ਕੀ ਹੈ? **ਭਰਮ ਦਾ ਨਾਸ ਕੀ ਹੈ?** ਚਿਤ ਦੀਆਂ ਮੌਜਾਂ ਕੀ ਹਨ? ਅਚੇਤ ਦਾ ਪ੍ਰਕਾਸ਼ ਕੀ ਹੈ?` — he reads **ਨਾਸ**, agreeing with the pinned verse.

The first half of the claim (he separates bharam and karam) is correct and worth keeping; the *naam* half is not. **Action:** delete the naam divergence and the word note built on it; the honest note is that Sardara corroborates ਨਾਸ while re-parsing the first clause.

---

### 3.6 — 201–210: the "no answers" note is Kahn Singh Nabha quoted by Sardara, not Sardara's own note
**Locus:** the identical Deep Study paragraph repeated in **all twelve** Dohra heading/verse sections (FUG l. 2468, 6FF l. 2579, 4QB l. 2682, KMZ l. 2793, LQ3 l. 2904, 6RM l. 3015, V9L l. 3127, Y74 l. 3238, ALS l. 3349, 5BH l. 3460, plus FUG l. 2502 and 5BH l. 3494), and the `s-42-dialogue-note` source declaration in every group.

**Claimed:** "Sardara Singh's note at PDF 42 says the ten original dohras give questions without answers." Source declaration: "printed page 80, **note 1** following Dohra 210: the ten dohras pose questions without original answers."

**Found on Sardara PDF 42 (printed 80–81):**
- **Sardara's own Note 1** says something materially different: of the ten dohras 201–210, the first is Atma addressing Buddhi (Mati), and in *the next nine* questions are asked, `ਜਿਨ੍ਹਾਂ ਦਾ ਖੋਲ੍ਹ ਕੇ ਵਿਸਤਾਰ ਨਾਲ ਉੱਤਰ ਦੇਣ ਲਈ ਬਚਨ ਕੀਤਾ ਹੈ` — a request for detailed answers — and he counts `ਕੁੱਲ 50 ਦੇ ਲਗਭਗ ਪ੍ਰਸ਼ਨ` (about fifty questions). Note 1 does **not** state that answers are absent.
- The "answers are not present" statement is in a **quotation**, introduced on printed p.80 as `"ਗੁਰਮਤ ਸੁਧਾਕਰ" ਵਿੱਚ ਭਾਈ ਕਾਨ੍ਹ ਸਿੰਘ ਨਾਭਾ ਪੰਨਾ 22 ਤੇ ਲਿਖਦੇ ਹਨ:` and printed in quotation marks across to p.81: `"…201 ਅੰਗ ਤੋਂ 210 ਤਾਈਂ ਪ੍ਰਸ਼ਨ ਰੂਪ ਦੋਹਰੇ ਹਨ ਪਰ ਉਨ੍ਹਾਂ ਦੇ ਉੱਤਰ ਨਹੀਂ ਹਨ ਸੋ ਉੱਤਰ ਭੀ ਖੋਜ ਕਰਕੇ ਲਿਖੇ ਜਾਣ…"` — Bhai Kahn Singh Nabha's editorial proposal, reproduced by Sardara Singh.

The *conclusion* the manuscript draws (the originals record no answers) is independently supported by Harbans PDF 129, so the teaching is not wrong. But the **attribution is**: a named third party's quoted editorial remark is presented as the commentator's own note, in twelve places. That is the exact failure mode the brief names.

**Action:** rewrite the shared paragraph once, correctly, and propagate. Suggested shape — Harbans Singh's own introduction (PDF 129, printed 124) states the dohras run 201–210, that **nine** of the ten are questions put to Mati, that `ਇਨ੍ਹਾਂ ਦਾ ਉੱਤਰ ਇਸ ਵਿੱਚ ਦਰਜ ਨਹੀਂ ਹੈ`, that the answers he discusses are those `ਸੰਪ੍ਰਦਾਈ ਗਿਆਨੀਆਂ ਨੇ ਕਲਪੇ`, recorded by Bhai Kahn Singh Nabha in Mahan Kosh, and that he supplies his own explanation with Gurbani pramaan; Sardara Singh's Note 1 (PDF 42, printed 80) separately counts one address plus nine question-dohras containing about fifty questions, and he *quotes* Kahn Singh Nabha's Gurmat Sudhakar p.22 for the statement that no answers are recorded. The `s-42-dialogue-note` declaration must be amended to say it is cited for a quoted passage plus Note 1, not for Sardara's own assertion.

**Also missed and worth adding:** Harbans's "nine of ten are questions" count and Sardara's "about fifty questions" count are both useful, checkable, and absent.

---

### 3.7 — 175: *aroop raag rang* is inverted against both witnesses (grammar / agency)
**Locus:** Chhand 175 Detailed, EN l. 863 and PA l. 865.

**Manuscript:** "even raag and colour cannot impose a fixed form" / `ਰਾਗ ਅਤੇ ਰੰਗ ਵੀ ਬੱਝਾ ਰੂਪ ਨਹੀਂ ਥੋਪਦੇ`.

**Both witnesses read the clause the other way round** — ਅਰੂਪ predicates formlessness *of* his raag and rang:
- Harbans PDF 117: `ਰੂਪ ਤੋਂ ਰਹਿਤ ਉਸ ਦਾ ਰਾਗ ਤੇ ਰੰਗ ਹੈ।`
- Sardara PDF 37: `ਰੂਪ ਤੋਂ ਰਹਿਤ ਉਸਦਾ ਰਾਗ ਤੇ ਰੰਗ ਹੈ।`

The subject and the direction of predication both change. EN and PA are consistent with each other but both depart from the cited sources without saying so.

**Action:** restate the clause following the witnesses, or mark the manuscript's construal explicitly as the author's own reading distinct from both arths.

---

### 3.8 — 205: Sardara's arth reads *ghaalnaa* (toil), not *paalnaa* (nurture)
**Locus:** Chhand 205 Detailed (ll. 2924–2926), Deep Study (l. 2938), word note **ਸ੍ਰਮ** row SKFG (ll. 2946–2952), receipt `interpretiveAndTextualDecisions[7]`.

**Claimed:** "Sardara Singh's corresponding printed first term differs, and his arth gives **paalna, nurture or observance**, so it does not independently settle the pinned word." / "Sardara Singh's printed form and **care/nurture** arth differ."

**Found:** Sardara PDF 41 (printed 79) prints `ਕਹੁ ਸੁਸ੍ਰਮ ਕਾ ਕੋ ਕਹਿ? ਦਮ ਕੋ ਕਹਾ ਕਹੰਤ?` and his arth opens `ਅਰਥ :- **ਘਾਲਣਾ** ਕੀ ਹੈ? ਦਮ (ਕਾਬੂ ਕਰਨਾ) ਕਿਸਨੂੰ ਕਹਿੰਦੇ ਹਨ?`.

**ਘਾਲਣਾ** is toil/exertion — the standard Punjabi equivalent of **ਸ੍ਰਮ**, and it *corroborates* the manuscript's own provisional "effort" rather than unsettling it. Two consequences:
1. The nurturing gloss appears to be a misreading of ਘ as ਪ. The draft then uses that misreading to keep "effort" provisional on a false basis.
2. "Sardara Singh's corresponding printed first term differs" overstates: his printed text still contains **ਸ੍ਰਮ** (within `ਸੁਸ੍ਰਮ`); what differs is word-division and `ਕੋ ਕਹਿ` vs pinned `ਸੋ ਕਹੈ`. That is an orthographic/word-division difference, not a different lexeme.

**Action:** correct both the gloss and the characterisation of the print difference. "Effort" can be stated as supported by Sardara's ਘਾਲਣਾ, with the word-division difference recorded separately. **Flagged for a qualified second reading of the scan** — ਘ vs ਪ is legible to me but is exactly the kind of call a qualified Punjabi reviewer should confirm before the correction is relied on.

---

### 3.9 — Rual heading: Sardara prints *Ruaal*, not *Ruamal*
**Locus:** 07J heading Deep Study, l. 1594.

**Claimed:** "The pinned heading reads Rual; Harbans Singh PDF 120 **and Sardara Singh PDF 38** print Ruamal."

**Found:** Harbans PDF 120 (printed 115) does print `ਤ੍ਵਪ੍ਰਸਾਦਿ ॥ ਰੂਆਮਲ ਛੰਦ ॥` ✔. **Sardara PDF 38 (printed 72) prints `ਤ੍ਵਪ੍ਰਸਾਦਿ ਰੁਆਲ ਛੰਦ`** — a *Rual* form, differing from the pinned only in vowel length.

**Action:** make the divergence Harbans-only and note that Sardara's print agrees with the pinned heading apart from ੁ/ੂ.

---

### 3.10 — 187: *sodh sodh* is given as the plain reading when the witnesses differ
**Locus:** Chhand 187 Detailed, l. 1818.

**Manuscript:** "Repeated sodh describes sustained **searching** by the devas" — stated flatly, no attribution.

**Found:** This is **Sardara's** local reading (PDF 39: `ਸੋਧਿ ਸੋਧਿ-ਛਾਣਬੀਨ ਜਾਂ ਖੋਜ ਪੜਚੋਲ ਕਰਕੇ`). **Harbans's arth at 187 reads it differently** (PDF 123: `ਸਾਰੇ ਦੇਵਤੇ **ਸਾਧਨ ਕਰ ਕਰਕੇ** ਹਾਰ ਗਏ`) — devotional practice, not searching. Notably, at **200** Harbans *does* read it as searching (`ਢੂੰਡ ਢੂੰਡ ਕੇ`, PDF 129), which is itself a nice local contrast the draft could use.

**Action:** attribute the searching sense at 187 to Sardara and record Harbans's practice reading. The manuscript's 200 treatment is already correct and can stay.

---

## 4. Substantive clauses and distinctions that were missed

These are not errors of fact, but omissions of material the project's own standard says should survive.

1. **178 — Harbans's arth supports the pinned syntax.** The draft correctly records that both prints reorder row two (`ਨ ਆਧਿ ਹੈ ਨ ਬਿਆਧ ਹੈ, ਨ ਅਗਾਧ ਕੋ ਬਿਚਾਰ ਹੈ` in both, confirmed Harbans PDF 118 and Sardara PDF 37). It omits that **Harbans's running arth then runs in the pinned order**: `ਨਾ ਆਧੀ ਹੈ ਨਾ (ਉਹ) ਗਾਹਿਆ ਜਾ ਸਕਦਾ ਹੈ, ਨਾ ਬਿਆਧੀ ਦਾ ਕੋਈ ਵਿਚਾਰ ਹੈ` — aadh / *fathoming* / biaadh-ko-bichaar. That is direct witness support for the pinned **ਗਾਧ** in its pinned slot, and for the "measurable depth" provisional gloss in the ਗਾਧ word note. It belongs in the Deep Study and the word note.
2. **178 — the Harbans/Sardara contrast is overstated.** "Harbans Singh's closing arth also introduces fear; Sardara Singh keeps haav-bhaav and tactics" reads as if Harbans drops haav-bhaav. He does not: `ਨਾ ਹਾਵ ਭਾਵ ਹੈ, ਨਾ ਭਉ ਹੈ, ਨਾ ਦਾਉ ਦਾ ਢੰਗ ਹੈ` — his parse is haav-bhaav / **fear** / tactic, i.e. he reads ਭਾਉ as ਭਉ. Say that precisely; it also weakens the unexplained preference "The main teaching follows that latter, more directly anchored sequence."
3. **185 — Harbans's arth skips row two entirely.** The draft rightly flags "the unprinted negative carried into row two" as open and rightly credits Sardara's explicit denial (`ਨਾ ਹੀ ਉਸਨੂੰ ਵੈਸ਼ ਤੇ ਸ਼ੂਦਰ ਕਿਹਾ ਜਾ ਸਕਦਾ ਹੈ`, PDF 39). It should also record that **Harbans's running arth passes from row one straight to row three**, leaving `ਬੈਸਨੰ ਕੇ ਬਿਖੈ ਬਿਰਾਜੈ; ਸੂਦ੍ਰ ਭੀ ਵਹ ਨਾਹਿ` unexplained. That silence is the reason the question is open and is stronger evidence than the current wording.
4. **176 — Sardara's *abhij* gloss is not "intactness".** He writes `ਅਭਿਜ-ਜੋ ਭਿਜਦਾ ਨਹੀਂ` (that which does not get soaked), developed in the arth as `ਇਨ੍ਹਾਂ ਤੋਂ ਨਿਰਲੇਪ ਤੇ ਸਦਾ ਕਾਇਮ`. The manuscript's "intactness" flattens a distinctive local image.
5. **188 — *jeb* is not the same in both.** "Seb is reckoning; jeb is beauty or majesty **in these local explanations**" implies agreement. Harbans gives `ਜੇਬ-ਸ਼ੋਭਾ`; Sardara gives `ਜੇਬ-ਸ਼ਕਲ ਮੁਰਤਿ` (form/figure). ਸੇਬ is shared; ਜੇਬ is not.
6. **183 — Sardara's further identifications are dropped:** `ਜੱਛ-ਇੰਦ੍ਰ ਦੀ ਸਭਾ ਦੇ ਦੇਵਤੇ`, `ਕਿੰਨਰ-ਕੁਬੇਰ ਦੀ ਸਭਾ ਦੇ ਨਾਚੇ`, and his arth's `ਮੱਛ ਅਵਤਾਰ`. The last matters because it parallels his avatar reading at 193 that the draft *does* record.
7. **193 — Harbans's padarth `ਪੁਸਟ-ਪਾਲਣਾ` is unreported.** The draft reports only his arth (`ਬਲਵਾਨਾਂ ਨੂੰ ਪੈਦਾ ਕਰਨ ਵਾਲਾ`). The padarth/arth tension inside one commentator is exactly the kind of thing the ਪੁਸਟ ਕਰਤਾ / ਪੁਸਟ ਖੰਡਣ contrast at 196 depends on.
8. **195 — `nij bhaam` is not Sardara-only.** "according to Sardara Singh's local explanation" is under-attributed: Harbans PDF 127 also gives `ਭਾਮ-ਪ੍ਰਕਾਸ਼` and `ਸਭ ਦੇ ਪ੍ਰਕਾਸ਼ਣ ਵਾਲਾ ਹੈ`. Say "both."
9. **180 — Harbans's padarth `ਦ੍ਰੋਹ-ਧਰੋਹ` is dropped.** The word note gives only his arth's `ਪਾਪ`. He has both, and the padarth/arth split is reportable.
10. **163 — Sardara's `ਬਿਸੁ ਭਰਨ` differs from Harbans's.** Sardara: `ਸਦਾ ਦੁਨੀਆਂ ਦੇ ਭੰਡਾਰ ਭਰਨਹਾਰਾ ਹੈ` (fills the world's storehouses); Harbans: `ਜਗਤ ਨੂੰ ਪਾਲਣ ਪੋਸਣ ਵਾਲਾ`. The draft uses the nourishing sense in both languages without naming the difference.
11. **166 — Harbans's padarth `ਬਾਨ-ਵਾਦੀ` is unreported.** The draft reports only his arth's increase sense. (The PA mirror's `ਵਾਧੀ` is a defensible rendering of the printed form, so this is a reporting gap, not an error.)
12. **198 — unrecorded print difference:** Harbans PDF 128 prints `ਸਨਕ **ਸੰਤ** ਕੁਮਾਰ` against pinned `ਸਨਤ ਕੁਮਾਰ`.
13. **177 — unrecorded print difference:** Sardara PDF 37 prints `ਨ ਜੰਤ੍ਰ ਹੈ ਨ **ਮੰਤ੍ਰ** ਹੈ ਨ ਮੰਤ੍ਰ ਕੋ ਰਲਾਉ ਹੈ` against pinned `ਨ ਤੰਤ੍ਰ ਹੈ`, though his arth restores all three.
14. **207 — unrecorded print difference:** Sardara PDF 42 prints `ਕਹਾਂ ਸ੍ਰਿਸਟ ਕੋ **ਚਾਰ**` against pinned `ਕੋ ਬਿਚਾਰ`; his arth restores ਵੀਚਾਰ.
15. **180 / 179 — word-division:** both witnesses print `ਆਦਿ ਦੇਵ **ਕੀ**` against pinned `ਦੇਵਕੀ`, and Sardara prints `ਅਨਾਦਿ` against pinned `ਅਨਾਦ`. The draft's construal ("of the unfathomable primal One") silently follows the witnesses' division without recording it.
16. **197 — Harbans's `ਅਪਾਰ` rendering is anomalous and unreported:** his arth gives `ਉਹ ਪਹਿਲਾ ਦੇਵ ਹੈ **ਘਰ ਤੋਂ ਰਹਿਤ** ਅਤੇ ਮਾਇਆ ਦਾ ਪਤੀ ਹੈ`, where the draft says "stands beyond limits." Possibly a print corruption in the witness; either way it is a visible divergence.

---

## 5. EN/PA drift and internal consistency

Overall EN/PA parity is good — the pairs are genuine parallel compositions, not machine mirrors, and I found no case where one language asserts a source claim the other omits. Specific drifts:

1. **192 Detailed (ll. 1994/1996).** EN: "Past, present and future do not limit…". PA: `ਭੂਤ, ਭਬਿ ਅਤੇ ਭਵਿਖ…`. The EN gives three English time-words; the PA transliterates three of the pinned row's **four** terms (`ਭੂਤ ਭਬਿ ਭਵਿਖ ਭਵਾਨ`) and silently drops ਭਵਾਨ. Sardara (PDF 40) reads the group as three ages; if that is the basis, say so and account for the fourth token.
2. **190 Detailed (ll. 1920/1922).** EN closes the list with "attachment"; PA closes with `ਰਾਗ`. The EN resolves the term, the PA leaves it unresolved — a small asymmetry at a word whose sense the draft elsewhere insists on keeping local.
3. **209 Detailed (l. 3369).** "Giaaṇ and agiaaṇ" uses retroflex-ṇ diacritics found nowhere else in the manuscript's transliteration scheme (compare "giaan giaata" at 197). Cosmetic but inconsistent.
4. **Twelve-fold duplication.** The Dohra heading Deep Study paragraph is verbatim identical across eleven groups plus a near-duplicate at FUG/5BH. Beyond propagating §3.6's error twelve times, it does not meet the receipt's own `depthContract` ("Deep develops the argument, named source alternatives, exact word-form differences and limits") for eleven of those sections.
5. **6FF has an empty `### Word notes` heading** (ll. 2619–2621) with no entries, consistent with `wordNotes: 0` in the receipt but rendering as a bare heading.

---

## 6. Punjabi language observations (for the qualified Punjabi gate, not findings)

The Punjabi is fluent, consistently registered for teaching prose, and avoids calque. Items a qualified reviewer should rule on:

- **`ਨਾਂਵਾਲਾ / ਨਾਂਵਾਲੀਆਂ / ਨਾਂਵਾਲੇ`** used throughout for "named" (e.g. ll. 471, 1690, 1698, 2038, 2268, 3496). This is a coinage; `ਨਾਂ ਸਹਿਤ`, `ਨਾਂ ਲੈ ਕੇ ਦਿੱਤਾ` or `ਨਾਮਜ਼ਦ` would be idiomatic. It recurs often enough to be a house-style decision rather than a one-off.
- **`ਵਾਕੀ ਵਿਕਲਪ`** (ਨਿਰਧਾਰ word note, l. 2286) for "grammatical alternatives" — `ਵਿਆਕਰਨਕ` is standard; `ਵਾਕੀ` is opaque here.
- **`ਪੜ੍ਹਣੇ ਹਨ`** (194 Deep, l. 2072) — standard form is `ਪੜ੍ਹਨੇ ਹਨ`.
- **`ਵਰਣੀ ਹੈ`** (166 Deep, l. 573) — `ਵਰਣਨ ਕੀਤੀ ਹੈ` reads better.
- **`ਅਮਾਪ`** (ਮਕੀਨ word note, l. 1099) and **`ਬੇਅੰਦਾਜ਼ / ਬੇਅੰਦਾਜ਼ਾ`** (ll. 565, 1622) — both intelligible; `ਅਮਾਪ` is rare.
- **`ਨਾ ਸਮਝਣ ਵਾਲੇ ਮਨੁੱਖ`** for ਮੂੜ ਮਾਨੋ (188, l. 1854) is softer than Sardara's `ਮੂਰਖ ਮਨੁੱਖ`; defensible as pastoral register, but it is a softening of a cited gloss and should be a conscious choice.
- The 178 Deep PA sentence `ਮੁੱਖ ਸਿੱਖਿਆ ਪਦਾਂ ਨਾਲ ਵੱਧ ਸਿੱਧੀ ਜੁੜਦੀ ਇਸ ਦੂਜੀ ਲੜੀ ਅਨੁਸਾਰ ਹੈ।` (l. 981) is syntactically heavy and, with §4.2, rests on an overstated contrast.

---

## 7. Disposition of every `reviewPriorities` and `interpretiveAndTextualDecisions` entry

**reviewPriorities**

| # | Priority | Outcome |
|---|---|---|
| 1 | Read all 50 chhands, 12 headings, 192 rows, both languages, three depths | Done in full; coverage confirmed §1 |
| 2 | Check local alternatives at 161–164, 171, 173, 175, 178–179, 183, 185, 192–198, 200 against their own pages | Done. Errors at 161, 163, 164, 173; everything at 171, 179, 183, 192–198, 200 confirmed correct |
| 3 | Verify every question in 201–210 remains an inquiry; no merging with Harbans's answer essay | **Fully honoured.** All ~50 questions across 202–210 survive as questions in EN and PA; no commentator answer is presented as original. Harbans's answer essay (from PDF 130 after Dohra 202) is cited only for the boundary. 203–210 local explanation uses Sardara 41–42 only, as scoped. **Attribution of the boundary note is wrong — see §3.6** |
| 4 | Qualified attention to 171 quraan, 178 syntax, 179 sitsuti, 197 din, 205 sram, 206 raagi, 207 risht/dhrisht | All seven are visibly left open. 171/179/197/206/207 are handled correctly; 178 needs §4.1; 205 needs §3.8 |
| 5 | Distinguish model review from pending qualified gates | Done; stated at head and foot |

**interpretiveAndTextualDecisions**

| # | Chhands | Verdict |
|---|---|---|
| 0 | 161–162 bridh vs bidhi | **Incorrect** — §3.1. No such print divergence; a real ਸੁਧਿ/ਬੁਧਿ divergence at 162 is missed |
| 1 | 163–164 adokh/advaikh vs Harbans adeh | **Incorrect** — §3.2, §3.3 |
| 2 | 167–173 glosses not carried between epithets | **Correct and well executed.** Minister (167), fear/companion (168), house/grasp (169), avidya (170), thought/enduring life (171), foremost (172), worry/heat (173) all verified against their own pages. Undercut only by the draft breaching its own rule at 164 |
| 3 | 175 / 178 / 179 word-form and ordering | **Mostly correct.** 175 abhoot bhekh ✔ both; 178 reorder ✔ both; 179 sitsuti ✔ both. Missing: Harbans's arth order at 178 (§4.1); grammar inversion at 175 (§3.7) |
| 4 | 180–186 subjects, referents, social vocabulary | **Correct.** 180 enemy-love vs continued denial ✔; 181 nirdhaar ✔; 183 Sanak ✔; 185 Vaishya/Vaishnav, Gur/Gaud, Bhil ✔; 186 kaal-karam, gor, pilgrimage subject ✔. Social categories are contextualised without adopting contempt, as claimed |
| 5 | 192–197 pramaath, harta, pusht, karam adheen | **Correct throughout.** 192 supreme/beneficent ✔; 193 harta split and pusht karta ✔; 196 pusht khandan ✔; 195 karam adheen ✔ both; 197 din unresolved ✔ both. Add §4.7 and §4.8 |
| 6 | 198–200 subject choice, age order, dance | **Correct.** 198 Sardara=Divine knower / Harbans=astrologers ✔; 199 pinned age order kept ✔, Treta ✔ both; 200 naach vs naari ✔ with Harbans's Vishnu example correctly marked as commentary |
| 7 | 201–210 questions vs later answers | **Substantively correct, attribution wrong** — §3.6 |
| 8 | 205–208 question vocabulary, unresolved relations | 206 raagi ✔ (Sardara genuinely repeats the word); 207 risht/dhrisht ✔ (Sardara's ਸੁੰਦਰ ਸਡੌਲ / ਬਲਵਾਨ / ਸਿਆਣਾ / ਮਲੀਨ ਬੁੱਧੀ, correctly marked as his local choices); **205 sram wrong (§3.8); 208 naas wrong (§3.5)** |

**sourceLimits** — all five are honest. The Harbans-131 limit is real; the 203–210 Sardara-only scope is honoured everywhere I checked; the Sardara 211–230 note is treated strictly as boundary context with no teaching derived for that cohort, which I confirmed against PDF 42's Note 2.

---

## 8. Recommended ordering of work

**Must fix before any gate can sensibly open** (all are falsifiable against pages already inspected): §3.1, §3.2, §3.3, §3.4, §3.5, §3.6, §3.8, §3.9. Each changes a named source's reported content. §3.6 is the highest-leverage single edit because it is wrong in twelve places.

**Should fix** (substance, not style): §3.7, §3.10, §4.1–§4.8.

**Optional / editorial judgement:** §4.9–§4.16 (minor unrecorded print variants and padarth omissions), §5.1–§5.5, all of §6.

**For the qualified human gates, not for me or the author to settle:** the ੁ/ੂ and ੋ/ੇ readings behind §3.2 and §3.9; the ਘ/ਪ reading behind §3.8; the ਗਾਧ placement at 178 now that Harbans's arth is in evidence; 171 quraan's relation to its neighbours; 197 din; 206 raagi; 207 risht/dhrisht; 179 sitsuti; and whether `ਨਾਂਵਾਲਾ` is acceptable house style.

---

**All three review gates remain PENDING. `publicationAllowed=false`.** I have made no edits, approved nothing, admitted no lesson, and merged or published nothing. I did not verify hashes, byte counts, inspection timestamps, validator results or canonical parity, and make no claim about them.
