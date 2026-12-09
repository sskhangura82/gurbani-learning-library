# MODEL EDITORIAL FIRST REVIEW ONLY

**Reviewer:** Claude (Opus 5), independent model editorial first pass, read-only
**Scope:** Siree Raag source groups 53–56 — BQ8, ES9, YW5, P3F; 80 pinned original rows
**Checkout:** e12fb5b546aacdd9eb2695cceffaf9b2ffd6567b
**Nothing was edited, approved, admitted, published or merged. No gate was changed.**

---

## 1. Actual read / source coverage

| Artifact | Coverage |
|---|---|
`review/sggs-sireeraag-53-56.md` | **Complete, all 797 lines** (read in three bounded passes: 1–296, 297–556, 556–797). All 21 sections, all 63 bilingual paragraphs (Simple/Detailed/Deep × 21), all 8 word notes, all 4 separate reflections, all 4 "Sources and review state" blocks, all 80 original rows.
`research/sggs-sireeraag-53-56-receipt.json` | Complete, all 306 lines.
`review-sources/darpan-0034.txt` | **Complete, all 36 lines** — verse text, full **pad arth** (5 blocks + rahau) and full **arth** for BQ8 (ends ੫॥੨੦॥੫੩॥) and for ES9 (ends ੪॥੨੧॥੫੪॥, marked `{ਪੰਨਾ 34-35}`). No truncation.
`review-sources/darpan-0035.txt` | **Complete, all 32 lines** — verse text, full pad arth and arth for YW5 (ends ੪॥੨੨॥੫੫॥) and for P3F (ends ੪॥੨੩॥੫੬॥, marked `{ਪੰਨਾ 35-36}`). No truncation.

I read the commentary text itself, not a fetch summary; the `.txt` line counts I read (36 / 32) match the receipt's declared `textLines`. **I did not fetch the `.html` files or the network URLs**, so I verify the local extracted text only.

### Declared limits of this review
1. **No hash tool.** I did not and do not claim to have recomputed the manuscript SHA256 `8216…4140d` / 90866 bytes, or any `rawSha256`/`textSha256`/draft hash. Those remain author declarations.
2. **Canonical JSON drafts not opened.** I reviewed the manuscript rendering. The receipt claim `allTeachingAndWordNoteStringsInManuscript: true` is therefore unverified by me (string-for-string draft↔manuscript equality).
3. **One commentary only.** Professor Sahib Singh, Darpan pages 34–35, is the only commentary read — by me and, per the receipt, by the author. I make no cross-commentary comparison and I do **not** ask for a second source to inflate the count.
4. **Ang-break granularity.** Darpan prints only ranges (`{ਪੰਨਾ 34-35}`, `{ਪੰਨਾ 35-36}`). The precise row at which ES9 crosses to Ang 35 (VJYE) and P3F to Ang 36 (3P4D) comes from the pinned edition and is **not** independently confirmable from Darpan.
5. Punjabi naturalness comments below are editorial observations only; they do not substitute for the qualified Punjabi gate.

### Verified structural facts
- Original rows counted in the manuscript: BQ8 23, ES9 19, YW5 19, P3F 19 = **80** ✔ (matches receipt).
- Sections 6+5+5+5 = **21** ✔; bilingual paragraphs 21×3 = **63** ✔; word notes 2×4 = **8** ✔.
- **Scripture integrity: PASS.** I compared every pinned row word-for-word against the Darpan verse text on both pages. Wording, order, line terminators and the closing counts (੫॥੨੦॥੫੩॥, ੪॥੨੧॥੫੪॥, ੪॥੨੨॥੫੫॥, ੪॥੨੩॥੫੬॥) are identical; the only differences are the pinned edition's internal `.` and `;` phrasing marks, which the manuscript preserves and never silently normalises. Notably P3F 8HF7 keeps the spaced `ਭਰ ਨਾਲਿ` exactly as printed in Darpan's verse line while the commentary's pad arth glosses the joined `ਭਰਨਾਲਿ` — the manuscript states this distinction rather than altering the original.
- **Source-locator accuracy: PASS.** BQ8→page 34, ES9→page 34, YW5→page 35, P3F→page 35 are all correct; each page does assemble the complete shabad across the Ang boundary, exactly as the manuscript's locator sentences claim.
- **No manufactured agreement: PASS.** Every `Sources:` line reads `original, darpan-34` or `original, darpan-35` only. No paragraph implies corroboration by an unread commentary.
- **Reflections remain separate: PASS.** All four are under `### Separate reflection`, outside the teaching levels, and each explicitly disclaims being part of the shabad/scripture (BQ8 "separate from the shabad"; ES9 "not part of Gurbani"; YW5 "separate from the original shabad"; P3F "a separate study reflection"). None introduces doctrine or a promise.

---

## 2. Findings — MATERIAL

**M1 · YW5 · "Speech and sight shaped by Shabad" · Detailed (EN+PA) and Simple (EN+PA) · row SKPR — commentary attribution names the wrong bearer of the renown.**

Current claim (Detailed EN): "Proclaiming the True One, such utterance becomes renowned across the four ages **in the commentary's reading**." PA: "ਟੀਕੇ ਦੀ ਪੜ੍ਹਤ ਵਿੱਚ … **ਬਾਣੀ ਦੀ ਸੋਭਾ** ਚੌਹਾਂ ਜੁਗਾਂ ਵਿੱਚ ਪ੍ਰਗਟ ਹੁੰਦੀ ਹੈ।" Simple carries the same drift: "Praise of the True One gains lasting recognition" / "ਸਦਾ-ਥਿਰ ਪ੍ਰਭੂ ਦੀ ਸਿਫ਼ਤਿ ਟਿਕਾਊ ਸੋਭਾ ਪਾਂਦੀ ਹੈ।"

Source: darpan-0035.txt L14 (arth, stanza ੩) reads the renown as the **devotees'**, and as a consequence of their proclaiming the Name *to others*: "ਸਦਾ-ਥਿਰ ਪ੍ਰਭੂ ਦਾ ਨਾਮ ਹੀ (ਹੋਰਨਾਂ ਨੂੰ) ਸੁਣਾ ਸੁਣਾ ਕੇ **ਉਹਨਾਂ ਦੀ ਸੋਭਾ** (ਸਾਰੇ ਸੰਸਾਰ ਵਿਚ) ਸਦਾ ਲਈ ਕਾਇਮ ਹੋ ਜਾਂਦੀ ਹੈ।" L9 (pad arth ੩) further glosses "ਵਜੀ = ਮਸ਼ਹੂਰ ਹੋ ਗਈ" and, decisively, "**ਚਹੁ ਜੁਗੀ = ਚਹੁਆਂ ਜੁਗਾਂ ਵਿਚ, ਸਦਾ ਲਈ**."

Why this matters: the paragraph flags the sentence as the commentary's reading, so the misassignment is an attribution error, not an alternative exegesis. (A reading in which ਬਾਣੀ itself is the grammatical subject is current elsewhere — but it is not what the one source actually read says, and the text claims the source.) It also drops Sahib Singh's explicit "ਸਦਾ ਲਈ" gloss on ਚਹੁ ਜੁਗੀ.

Bounded correction (Detailed): "In the commentary's reading, as they proclaim the True Name to others, **their** renown becomes established for all time — Sahib Singh glosses ਚਹੁ ਜੁਗੀ as 'for ever'." PA: "ਟੀਕੇ ਦੀ ਪੜ੍ਹਤ ਵਿੱਚ, ਸਦਾ-ਥਿਰ ਪ੍ਰਭੂ ਦਾ ਨਾਮ ਹੋਰਨਾਂ ਨੂੰ ਸੁਣਾ ਸੁਣਾ ਕੇ **ਉਹਨਾਂ ਦੀ** ਸੋਭਾ ਸਦਾ ਲਈ ਕਾਇਮ ਹੋ ਜਾਂਦੀ ਹੈ।" Align Simple to the same bearer.

**M2 · YW5 · "Beyond selecting a special moment" · all three levels (EN+PA) · row BQ73 — half of the clause ਸਚੇ ਸਚੀ ਸੋਇ is unexplained at every level.**

Current claim (Detailed): "Continual immersion in Naam gives enduring honor." Simple does not treat the row's second half at all; Deep Study does not return to it.

Source: darpan-0035.txt L12 (arth ੧) gives **two** outcomes, not one: "ਹਰ ਵੇਲੇ ਹੀ … ਨਾਮ-ਰੰਗ ਵਿਚ ਰੰਗੇ ਰਿਹਾਂ **ਸਦਾ-ਥਿਰ ਪ੍ਰਭੂ ਦਾ ਰੂਪ ਹੋ ਜਾਈਦਾ ਹੈ** ਤੇ ਸਦਾ-ਥਿਰ ਰਹਿਣ ਵਾਲੀ ਸੋਭਾ ਮਿਲਦੀ ਹੈ" (pad arth L6: "ਸੋਇ = ਸੋਭਾ; ਸਚੀ = ਸਦਾ-�থਿਰ ਰਹਿਣ ਵਾਲੀ").

Why this matters: the lost element — the devotee coming to bear the Eternal's own form — is the theological heart of ਸਚੇ in this stanza, and it is the pivot that the group's thesis ("devotion through the whole of life") rests on. Completeness of clause meaning at Detailed level is a stated criterion.

Bounded correction (Detailed, add one clause): "Continual immersion in Naam makes a person take on the Eternal's own likeness, and enduring honour follows." PA: "ਹਰ ਵੇਲੇ ਨਾਮ ਵਿੱਚ ਰੰਗੇ ਰਹਿਣ ਨਾਲ ਮਨੁੱਖ ਸਦਾ-ਥਿਰ ਪ੍ਰਭੂ ਦਾ ਰੂਪ ਹੋ ਜਾਂਦਾ ਹੈ ਅਤੇ ਟਿਕਾਊ ਸੋਭਾ ਮਿਲਦੀ ਹੈ।"

Related, and best fixed together: **BQ8 · "An enduring support and a deceptive pursuit" · Detailed · row WXPC** softens the same idea — "become true in their orientation" / "ਜੀਵਨ ਉਸ ਸੱਚ ਵੱਲ ਟਿਕਦਾ ਹੈ" — where darpan-0034.txt L14 says "ਉਹ **ਉਸ ਸਦਾ-ਥਿਰ ਦਾ ਰੂਪ ਹੋ ਜਾਂਦੇ ਹਨ**."

---

## 3. Findings — MINOR PRECISION

**P1 · BQ8 · "An enduring support and a deceptive pursuit" · Simple + Detailed · row F6ZA — ਸਚੀ ਕਾਰ is generalised to "daily conduct".**
Simple: "Love and daily conduct are brought into that relationship" / "ਪਿਆਰ ਅਤੇ **ਕਰਣੀ**"; Detailed: "Their lasting work is joined to love of the enduring One."
darpan-0034.txt L14 identifies the work specifically: "ਜਿਨ੍ਹਾਂ ਨੇ **ਸਿਮਰਨ ਦੀ** ਇਹ ਸਦਾ-ਥਿਰ ਰਹਿਣ ਵਾਲੀ ਕਾਰ ਕੀਤੀ ਹੈ, ਉਹਨਾਂ ਦਾ ਪਿਆਰ ਸਦਾ-ਥਿਰ ਪ੍ਰਭੂ ਨਾਲ ਬਣ ਜਾਂਦਾ ਹੈ।"
Fix: name the work as remembrance — "the enduring work of remembrance (ਸਿਮਰਨ ਦੀ ਕਾਰ)" / "ਸਿਮਰਨ ਦੀ ਸਦਾ-ਥਿਰ ਕਾਰ". Keep the broader devotional application in Deep Study if wanted.

**P2 · BQ8 · "Pride conceals the presence within" · Detailed (EN+PA) · row 80J1 — ਸਭਿ ਕਾਜ narrowed to spiritual affairs without marking the narrowing.**
Current: "which can put the affairs of **their spiritual life** in order" / "**ਆਤਮਕ ਜੀਵਨ ਦੇ** ਕਾਰਜ ਸਵਾਰਨ ਵਾਲੇ".
darpan-0034.txt L6 (pad arth ੧): "ਸਭਿ ਕਾਜ = ਸਾਰੇ ਕਾਜ {ਨੋਟ: ਕਾਜ 'ਬਹੁ-ਵਚਨ'}"; L13 (arth ੧): "ਜੋ **ਸਾਰੇ ਕੰਮ** ਸਵਾਰਣ ਦੇ ਸਮਰੱਥ ਹੈ."
The Deep Study already carries the right guardrail ("the stanza does not list guaranteed worldly outcomes"), so the Detailed can keep the source's breadth: "the enduring Shabad, which is able to set **all** affairs right."

**P3 · BQ8 · "From self-importance to grace" · Detailed (EN+PA) · row UGSJ — ਮੁਆ weakened from spiritual death to exhaustion/loss.**
Current: "The world **exhausts** its spiritual life in self-assertion" / "ਜਗਤ ਆਤਮਕ ਜੀਵਨ **ਗਵਾ ਬੈਠਦਾ** ਹੈ".
darpan-0034.txt L9: "ਮੁਆ = **ਆਤਮਕ ਮੌਤ ਸਹੇੜਦਾ ਹੈ**"; L15: "ਜਗਤ 'ਮੈਂ ਮੈਂ' ਕਰਦਾ ਹੀ … ਆਤਮਕ ਮੌਤ ਸਹੇੜ ਲੈਂਦਾ ਹੈ."
The group's own Deep Study states the spiritual-death reading correctly, so Detailed should match it: "incurs spiritual death" / "ਆਤਮਕ ਮੌਤ ਸਹੇੜ ਲੈਂਦਾ ਹੈ".

**P4 · BQ8 · "Pride conceals the presence within" · Deep Study (EN+PA) · row JXXR — "the rejection language" leaves the agent of rejection open, which is the one reading the commentary excludes.**
Current: "Sahib Singh reads the rejection language as estrangement from the Guru."
darpan-0034.txt L6: "ਸਤਗੁਰੂ ਕਿਆ ਫਿਟਕਿਆ = **ਗੁਰੂ ਵਲੋਂ ਅਹੰਕਾਰੀ ਹੋਏ ਹੋਏ**"; L13: "**ਗੁਰੂ ਵਲੋਂ ਬੇ-ਮੁੱਖ** ਮਨੁੱਖ ਜਗਤ ਵਿਚ ਮੰਗਦੇ ਫਿਰਦੇ ਹਨ."
The conclusion ("estrangement from the Guru") is right; the phrasing could be misread as the Guru cursing the person. Fix: "Sahib Singh reads ਫਿਟਕਿਆ not as a curse laid on them but as their own arrogant turning away from the Guru."

**P5 · ES9 · "Reverence, love and a settled mind" · Detailed EN · row GXZQ — EN drops the Divine subject of ਸਬਦਿ ਰਹਿਆ ਭਰਪੂਰਿ; PA keeps it.**
EN: "as **awareness is filled** through the Shabad" (readable as the person's awareness being full). PA is correct: "ਸ਼ਬਦ ਰਾਹੀਂ **ਪ੍ਰਭੂ ਦੀ ਵਿਆਪਕਤਾ** ਦਾ ਬੋਧ ਹੋਣ ਨਾਲ".
darpan-0034.txt L30: "ਗੁਰੂ ਦੇ ਸ਼ਬਦ ਦੀ ਬਰਕਤਿ ਨਾਲ ਉਹਨਾਂ ਨੂੰ **ਪਰਮਾਤਮਾ ਹਰ ਥਾਂ ਵਿਆਪਕ ਦਿੱਸਦਾ ਹੈ**."
Note the same phrase is handled correctly in BQ8 rahau (HHMM, "dwelling fully in the Shabad"), so this is an internal inconsistency as well. Fix EN: "as the Divine is seen pervading everywhere through the Shabad."

**P6 · ES9 · "Reverence, love and a settled mind" · Detailed (EN+PA) · rows GXZQ/PYCT — the commentary's dependency between the two lines is dropped.**
The manuscript states fulfilment first and devotion second as parallel facts. darpan-0034.txt L30 reads the fulfilment as the **consequence** of the day-and-night devotion in ਭੈ ਭਾਇ: "ਜੇਹੜੇ ਬੰਦੇ … ਅਦਬ ਵਿਚ ਤੇ ਪ੍ਰੇਮ ਵਿਚ ਰਹਿ ਕੇ ਉਸਦੀ ਭਗਤੀ ਦਿਨ ਰਾਤ ਕਰਦੇ ਹਨ, **ਉਹਨਾਂ ਦੇ** ਮਨ ਦੀਆਂ ਭਾਵਨੀਆਂ ਪੂਰੀਆਂ ਹੋ ਜਾਂਦੀਆਂ ਹਨ".
Fix: open with "Those who keep devotion in reverence and love, day and night, find the mind's wanting fulfilled…". The craving-settling gloss, which is already correctly attributed ("ਭਾਵ, ਉਹਨਾਂ ਦਾ ਮਨ ਕਾਮਨਾ-ਰਹਿਤ ਹੋ ਜਾਂਦਾ ਹੈ"), can stay as is.

**P7 · ES9 · "Reverence, love and a settled mind" · Simple + Detailed (EN+PA) · row 0DNM — ਗੁਣੀ ਗਹੀਰੁ rendered against the gloss actually read.**
Current: "the pure, **abundant** Lord" / "ਗੁਣਾਂ ਭਰੇ ਮਾਲਕ"; "deep in qualities" / "ਗੁਣਾਂ ਦੇ ਡੂੰਘੇ ਮਾਲਕ".
darpan-0034.txt L25: "ਗੁਣੀ ਗਹੀਰੁ = **ਗੁਣਾਂ ਦਾ ਖ਼ਜ਼ਾਨਾ**"; L30 repeats "ਗੁਣਾਂ ਦੇ ਖ਼ਜ਼ਾਨੇ". "Deep in qualities" is a defensible literal reading of ਗਹੀਰੁ, but the paragraph is sourced to this page. Fix: use "treasure of virtues / ਗੁਣਾਂ ਦਾ ਖ਼ਜ਼ਾਨਾ", or keep the literal reading and mark it as the author's own.

**P8 · ES9 · Rahau · Simple + Detailed (EN+PA) · rows P5MP/2A6C — what the wakefulness and the guarding are *against* is omitted.**
Current: "remain spiritually awake"; "Guard the crop of your life while time is available"; "vigilance over one's spiritual life."
darpan-0034.txt L24: "ਜਾਗੁ = (**ਮਾਇਆ ਦੇ ਹੱਲਿਆਂ ਵਲੋਂ**) ਸੁਚੇਤ ਹੋ"; L28: "ਹਰ ਵੇਲੇ (**ਵਿਕਾਰਾਂ ਦੇ ਹੱਲਿਆਂ ਵੱਲੋਂ**) ਸੁਚੇਤ ਰਹੁ … ਆਤਮਕ ਜੀਵਨ ਦੀ ਫ਼ਸਲ (**ਇਹਨਾਂ ਵਿਕਾਰਾਂ ਤੋਂ**) ਬਚਾ ਲੈ."
Fix: "awake to the assaults of Maya and the vices, and guard the crop of your spiritual life from them."

**P9 · ES9 · "Understanding that becomes humility" · Detailed (EN+PA) · row 5RQN — ਸਚਿਆਰ rendered against the gloss read.**
Current: "the people who **stand true** at the True One's door" / "ਸੱਚੇ ਦੇ ਦਰ ਤੇ **ਸੱਚੇ ਠਹਿਰਨ** ਵਾਲਿਆਂ".
darpan-0034.txt L34: "ਜੇਹੜੇ ਸਦਾ-ਥਿਰ ਪ੍ਰਭੂ ਦੇ ਦਰ ਤੇ **ਸੁਰਖ਼ਰੂ** ਹੁੰਦੇ ਹਨ." (The manuscript uses ਸੁਰਖ਼ਰੂ correctly elsewhere, in BQ8 D40Z.)
Fix: "those who are vindicated / ਸੁਰਖ਼ਰੂ at the True One's door", or mark the literal reading as the author's.

**P10 · YW5 · "Beyond selecting a special moment" · Simple + Detailed (EN+PA) · row DHHG — the verse's condition→result relation is flattened into two parallel results.**
Current: "Nearness to the True One cools mind and body, and no breath passes empty"; "Union with the True One brings coolness…; each breath belongs within remembrance."
darpan-0035.txt L12: "**ਜੇ** ਇਕ ਸਾਹ ਭੀ ਪਰਮਾਤਮਾ ਦੀ ਯਾਦ ਤੋਂ ਖ਼ਾਲੀ ਨਾਹ ਜਾਏ **ਤਾਂ** ਸਦਾ-ਥਿਰ ਪ੍ਰਭੂ ਦੇ ਨਾਲ ਜੁੜਿਆਂ ਮਨ ਸ਼ਾਂਤ ਹੋ ਜਾਂਦਾ ਹੈ, ਸਰੀਰ (ਭੀ) ਸ਼ਾਂਤ ਹੋ ਜਾਂਦਾ ਹੈ."
Fix (Detailed): "If not one breath passes empty of remembrance, then union with the True One brings mind and body to rest."

**P11 · YW5 · "Grace, company and meeting the Guru" · Detailed (EN+PA) · row V8HB — the thing not obtained without grace should be the Divine, not the Name.**
Current: "**it** cannot be obtained without grace" / "ਬਖ਼ਸ਼ਸ਼ ਤੋਂ ਬਿਨਾ **ਇਹ** ਪ੍ਰਾਪਤ ਨਹੀਂ ਹੁੰਦਾ".
darpan-0035.txt L16: "ਪਰਮਾਤਮਾ ਦੀ ਮਿਹਰ ਤੋਂ ਬਿਨਾ **ਉਹ** ਮਿਲ ਨਹੀਂ ਸਕਦਾ" (referent: ਪਰਮਾਤਮਾ).
Fix: "without that grace the Divine himself is not met" / "ਮਿਹਰ ਤੋਂ ਬਿਨਾ ਪ੍ਰਭੂ ਮਿਲ ਨਹੀਂ ਸਕਦਾ". (The word note on ਵਿਣੁ ਕਰਮਾ is itself exact — see Pass 8.)

**P12 · YW5 · "Naam as seed and Shabad as life-giving drink" · Simple (EN+PA) · row 2BJ7 — a conditional/hortative is turned into a direct command.**
Current: "**Cultivate** life in spiritual steadiness, sowing…" / "ਖੇਤੀ **ਕਰ** … ਬੀਜ **ਪਾ**".
darpan-0035.txt L8: "ਰਾਹੀਐ = **ਬੀਜਣੀ ਚਾਹੀਦੀ ਹੈ**"; L13 frames the whole stanza conditionally: "**ਜੇ** ਆਤਮਕ ਅਡੋਲਤਾ ਵਿਚ ਟਿਕ ਕੇ … ਫ਼ਸਲ ਬੀਜੀਏ; **ਤਾਂ** ਇਹ ਫ਼ਸਲ ਬਹੁਤ ਉੱਗਦਾ ਹੈ."
Fix: "If the field is sown in spiritual steadiness with the enduring Name as seed, the crop comes up in abundance" / "ਜੇ ਆਤਮਕ ਟਿਕਾਅ ਵਿੱਚ ਨਾਮ ਦਾ ਬੀਜ ਪਾ ਕੇ ਖੇਤੀ ਬੀਜੀ ਜਾਵੇ, ਤਾਂ…".

**P13 · YW5 · "Beyond selecting a special moment" · Deep Study (EN+PA) · row SAKY — an unmarked editorial softening of the commentary's force.**
Current: "This is the teaching's emphasis, **not a prohibition of regular practice times**."
darpan-0035.txt L12 is pointed: "**ਜੇ** (ਭਗਤੀ ਕਰਨ ਵਾਸਤੇ) ਕੋਈ ਖ਼ਾਸ ਵੇਲਾ … ਨਿਯਤ ਕਰਨਾ ਵਿਚਾਰਦੇ ਰਹੀਏ, **ਤਾਂ ਕਿਸੇ ਵੇਲੇ ਭੀ ਭਗਤੀ ਨਹੀਂ ਹੋ ਸਕਦੀ**."
The caveat is not contradicted by the source but is also not in it, and it sits in a paragraph sourced to that page. Either mark it as the author's pastoral framing, or add the source's own resolution of the rhetorical question ("then devotion happens at no time at all"), which no level currently states.

**P14 · P3F · "Reverence received and division removed" · all levels, EN only · row BCB3 — ਭਉ rendered as "reverence" alone, dropping ਡਰ.**
darpan-0035.txt L19: "ਭਉ = **ਡਰ, ਅਦਬ**"; L25: "ਆਪਣਾ **ਡਰ-ਅਦਬ** … ਪਾ ਦਿੱਤਾ ਹੈ." The PA Detailed is right ("ਡਰ-ਅਦਬ"); PA Simple and all EN levels use ਅਦਬ / "reverence" only.
Fix (EN): "awe and reverence (ਡਰ-ਅਦਬ)" at least once per level-set; align PA Simple.

**P15 · P3F · "Reverence received and division removed" · Deep Study EN · row 1NSE — ਸਚੀ ਬਾਣੀ read as the person's "speech".**
Current EN: "a life in which **speech**, inward awareness and love converge." PA correctly says "ਬਾਣੀ".
darpan-0035.txt L25: "ਸਦਾ-ਥਿਰ ਪ੍ਰਭੂ ਦੀ **ਸਿਫ਼ਤਿ-ਸਾਲਾਹ ਦੀ ਬਾਣੀ** ਉਹਨਾਂ ਦੇ ਮਨ ਵਿਚ ਵੱਸਦੀ ਹੈ" — the praise-Bani dwells in their mind; it is not described as their utterance.
Fix EN: "a life in which the praise-Bani, the True One within, and love converge." Relatedly, PA Detailed's "ਮਨ ਵਿੱਚ ਸੱਚ" is ambiguous where the pad arth is explicit ("ਸਚੁ = ਸਦਾ-ਥਿਰ ਪ੍ਰਭੂ"): prefer "ਮਨ ਵਿੱਚ ਸਦਾ-ਥਿਰ ਪ੍ਰਭੂ ਦਾ ਵੱਸਣਾ".

**P16 · ES9 · "Understanding that becomes humility" · Simple EN · row MG2R — "The Divine acts throughout everything" drifts toward a pantheistic reading the commentary deliberately avoids.**
darpan-0034.txt L33: "ਪਰਮਾਤਮਾ ਆਪ ਹੀ ਆਪ ਸਭ ਕੁਝ **ਕਰਨ ਦੇ ਸਮਰਥ** ਹੈ." PA Simple is closer ("ਸਭ ਕੁਝ ਕਰਨ ਵਾਲਾ ਪ੍ਰਭੂ ਆਪ ਹੈ").
Fix EN: "The Divine alone is able to do everything." The Deep Study's observation that the stanza is "more demanding than merely repeating that everything is Divine" then reads consistently with it.

**P17 · BQ8 · "An enduring support and a deceptive pursuit" · Deep Study · EN/PA parity · rows 55LF/UT8C.**
EN: "The **court** and dwelling language also prepares for the later image…"; PA: "**ਮਹਲ ਅਤੇ ਸ਼ਾਹ** ਦੀ ਬੋਲੀ…". The two rows in question carry ਮਹਲੁ (dwelling) and ਸਾਹੁ (sovereign); ਦਰਬਾਰਿ (court) appears only later, in D40Z — which is exactly what both sentences say the language *prepares for*. EN should read "the sovereign and dwelling language" to avoid naming the later image twice.

**P18 · BQ8 · "A changed life within ordinary living" · Simple PA + Detailed PA · row SYPF — ਰਹਿ ਗਏ weakened to "lessens".**
PA: "ਮੋਹ ਦੇ ਝਮੇਲਿਆਂ ਦੀ ਦੌੜ **ਘਟਦੀ** ਹੈ"; Simple PA similarly "ਵੱਸ **ਘਟਦਾ** ਹੈ".
darpan-0034.txt L19: "ਉਹ ਮੋਹ ਦੇ ਝਮੇਲਿਆਂ ਦੀ ਭਟਕਣਾ ਤੋਂ **ਬਚ ਜਾਂਦੇ ਹਨ**" (and ਰਹਿ ਗਏ = the running stops).
Fix PA: "ਮੋਹ ਦੇ ਝਮੇਲਿਆਂ ਦੀ ਭਟਕਣਾ ਤੋਂ ਬਚ ਜਾਂਦੇ ਹਨ / ਦੌੜ ਮੁੱਕ ਜਾਂਦੀ ਹੈ."

**P19 · BQ8 · "An enduring support and a deceptive pursuit" · Detailed (EN+PA) · row UT8C — number and the loss actually described.**
Current: "the **self-directed person** does not gain the Divine dwelling: investment in the transient has deceived the investor."
darpan-0034.txt L8 marks plural forms ("ਮਨਮੁਖ = … ਮਨੁੱਖ"; "ਪਾਇਨੀ = ਪਾਇਨਿ, ਪਾਂਦੇ"), and L14 states the loss concretely: "ਉਹ ਨਾਸਵੰਤ ਜਗਤ ਦੇ ਵਪਾਰੀ ਝੂਠੇ ਮੋਹ ਵਿਚ ਹੀ (**ਆਤਮਕ ਜੀਵਨ ਦੀ ਰਾਸ-ਪੂੰਜੀ**) ਠਗਾ ਬੈਠਦੇ ਹਨ."
Fix: plural subject, and "are cheated of their spiritual capital in false attachment" rather than the "investor deceived" paraphrase, which loses what is lost.

**P20 · BQ8 124H, YW5 65KM, P3F JPCK · Simple/Detailed — ਨਾਨਕ treated as the speaking subject where the one source read treats it as a vocative.**
Current: "**Nanak urges** the mind to cherish Naam" (BQ8 Simple — note "the mind" has no counterpart in the PA sentence or in the line, whose addressee is ਤੂ); "**Nanak locates** union in the Shabad" (YW5 Simple); "**Nanak closes** with the dependence of vision" (P3F Detailed).
darpan-0034.txt L21: "**ਹੇ ਨਾਨਕ!** … ਤੂੰ ਪਰਮਾਤਮਾ ਦਾ ਨਾਮ … ਸਾਂਭ ਕੇ ਰੱਖ"; darpan-0035.txt L17 and L30 likewise "ਹੇ ਨਾਨਕ!".
The speaker-signature reading is widely used, so this is a precision/attribution point rather than an error of doctrine. Fix: either render the vocative ("The closing line addresses Nanak: cherish the Name, through the Guru's unbroken love"), or add one clause noting that the consulted commentary reads ਨਾਨਕ as vocative. Also drop "the mind" from BQ8 Simple EN for EN/PA parity.

---

## 4. Findings — OPTIONAL STYLE / ENRICHMENT

- **S1 · P3F rahau word note (8HF7).** The note is accurate, but the commentary supports its compound reading with an explicit cross-reference: darpan-0035.txt L20, "{ਵੇਖੋ ਭਾਈ ਗੁਰਦਾਸ ਜੀ ਵਾਰ 26, ਪਉੜੀ 8}". Citing it would strengthen the locator for the one genuinely contestable lexical decision in the cohort. (It would remain a Sahib Singh citation, not a second commentary consulted.)
- **S2 · BQ8 word note (VQHA ਜੁਗ ਚਾਰਿ).** darpan-0034.txt L6 adds a note distinguishing ਚਾਰਿ ("in four") from ਚਾਰ (= ਸੁੰਦਰ). Worth one clause in a word note about an easily confused form.
- **S3 · ES9 rahau Deep Study.** darpan-0034.txt L28 specifies the field as "**ਤੇਰੇ ਉਮਰ ਦੇ ਖੇਤ** ਵਿਚ" — the field of one's life-span. Adding it sharpens the metaphor's boundary, which this paragraph is explicitly trying to set.
- **S4 · P3F rahau Detailed.** darpan-0035.txt L24 states the mechanism of ਸਵਾਰਣਹਾਰੁ: "ਜੀਵਾਂ ਨੂੰ ਗੁਰੂ ਦੇ ਸ਼ਬਦ ਵਿਚ **ਜੋੜ ਕੇ** ਸੋਹਣਾ ਬਣਾਣ ਦੇ ਸਮਰੱਥ" — beautifying *by joining* them to the Shabad, not merely "through the Shabad".
- **S5 · P3F "The One who sees" Detailed.** darpan-0035.txt L29 includes thought in what is seen and denied: "ਜੋ ਕੁਝ ਕਰਦੇ ਹਾਂ ਜਾਂ ਬੋਲਦੇ **ਚਿਤਵਦੇ** ਹਾਂ … ਆਪਣੇ ਕੀਤੇ ਤੇ **ਚਿਤਵੇ** ਮੰਦ ਕਰਮਾਂ ਤੋਂ".
- **S6 · ES9 §1 Detailed.** ਸੁਖੁ is glossed as "ਆਤਮਕ ਆਨੰਦ" (darpan-0034.txt L29); "peace" is thinner than the source's spiritual bliss.
- **S7 · Punjabi register (for the qualified Punjabi gate, not asserted as error).** "ਕਰਤਾਰੀ ਭੂਮਿਕਾ" (YW5 Deep) and "ਕਰਤਾਰੀ ਰੂਪ" (P3F Deep) read oddly for grammatical agency, since ਕਰਤਾਰੀ attaches to ਕਰਤਾਰ; "ਕਰਤਾ-ਵਾਚੀ ਰੂਪ" / "ਕਰਤਾ ਕੌਣ ਹੈ" would be more natural. "ਸੰਵਾਰਿਆ ਜੀਵਨ ਜਾ ਰਿਹਾ ਹੈ" (ES9 §1 Deep) is ungrammatical word order and also drifts from the EN farming image — "ਜੀਵਨ ਦੀ ਖੇਤੀ ਕੀਤੀ ਜਾ ਰਹੀ ਹੈ" would carry both. "ਮੇਰਾਪਣ" (YW5) is a coinage where the source supplies "ਅਪਣੱਤ" (darpan-0035.txt L14). "ਜੀਊਂਦਿਆਂ" (BQ8 §5 title/paragraphs) is a non-standard spelling of ਜਿਉਂਦਿਆਂ.
- **S8 · Register consistency.** BQ8 and ES9 name Sahib Singh inside *Simple*-level paragraphs; YW5 and P3F generally confine attributions to Detailed/Deep. Both are defensible; one convention across the cohort would read better.
- **S9 · Receipt documentation.** `sourceInspection.method` asserts a complete read, while each `downloads[].status` is `DOWNLOAD_AND_TEXT_EXTRACTION_ONLY`. The narrative resolves the tension, but a reader auditing only the `downloads` block would conclude no content inspection occurred. Suggest a distinct field (e.g. `contentInspected: true`) rather than relying on the prose. Separately, `scope.providerOrders: [53, 56]` expresses a range by endpoints; 54 and 55 are only inferable from `ids`.

---

## 5. Passes recorded

1. **Scripture immutability (all 80 rows).** Word-for-word agreement with the Darpan verse text on pages 34–35, including all closing counts; pinned punctuation and spacing preserved throughout, with the one hard case (`ਭਰ ਨਾਲਿ`, P3F 8HF7) handled by explanation rather than alteration.
2. **P3F rahau, ਭਰ ਨਾਲਿ / ਭਰਨਾਲਿ — exemplary handling.** The claim that Sahib Singh takes it as a world-ocean compound is exactly right (darpan-0035.txt L20 pad arth; L24 arth "ਸੰਸਾਰ-ਸਮੁੰਦਰ ਵਿਚ ਹਉਮੈ ਦੀ ਮੈਲ (ਪ੍ਰਬਲ) ਹੈ"), it is attributed at every level including Simple, and the original's spacing is explicitly protected.
3. **P3F §4 Deep Study, ਪ੍ਰਭਿ vs ਪ੍ਰਭੁ — exact and verifiable.** darpan-0035.txt L22 carries precisely this instruction: "{ਨੋਟ: ਵੇਖੋ ਬੰਦ ਨੰ: 2 ਵਿਚ 'ਪ੍ਰਭਿ ਆਪੇ ਲਏ ਮਿਲਾਇ।' ਇਹਨਾਂ ਦੇ ਅਰਥਾਂ ਵਿਚ ਦੇ ਵਿਆਕਰਨਿਕ ਫ਼ਰਕ ਦਾ ਧਿਆਨ ਰੱਖਣ ਦੀ ਲੋੜ ਹੈ}". The manuscript's characterisation (accomplished union vs. when-then gracious gaze) is borne out by his two arth renderings at L26 and L28.
4. **P3F §1, Divine agency in ਪਾਇਓਨੁ / ਚੁਕਾਈਅਨੁ.** Matches pad arth exactly ("ਪਾਇਆ ਉਨਿ, ਉਸ ਪਰਮਾਤਮਾ ਨੇ ਪਾਇਆ"; "ਚੁਕਾਈ ਉਨਿ, ਉਸ ਪਰਮਾਤਮਾ ਨੇ ਦੂਰ ਕਰ ਦਿੱਤੀ"), and the Deep Study's reference to "the agent pronoun" is a true description of how the commentary unpacks them. Human contemplation is kept without displacing the gift.
5. **P3F §2, ਜੋਤੀ ਹੂ and the Guru's necessity.** "The Lord is discerned through that inward illumination, yet without the True Guru its understanding does not arise" tracks darpan-0035.txt L21/L26 closely, including that it is the *understanding of that light* which requires the Guru — a distinction easy to lose.
6. **P3F §4, ਜਿਸੁ ਵੇਖਾਲੇ … ਗੁਰਮੁਖਿ ਪਾਇ.** Correctly supplies the elided object (ਬੂਝ) per pad arth "ਪਾਇ = (ਬੂਝ) ਪਾਇ" and renders ਗੁਰਮੁਖਿ as turning to the Guru, per L30.
7. **YW5 §3, causal centre of ਹਉਮੈ ਮੇਰਾ ਰਹਿ ਗਇਆ.** "cease **because** the True One has united the person" matches L14's explicit "ਇਸ ਵਾਸਤੇ ਉਹਨਾਂ ਦੀ ਹਉਮੈ ਮੁੱਕ ਜਾਂਦੀ ਹੈ". Agency is not quietly transferred to the devotee.
8. **YW5 §4 and its word note, ਵਿਣੁ ਕਰਮਾ = without grace.** Exactly the gloss read (L10: "ਕਰਮ = ਬਖ਼ਸ਼ਸ਼"), correctly linked to ਨਦਰੀ, and properly marked as a contextual sense of ਕਰਮ rather than a general claim about the word.
9. **YW5 §2, ਸੁਭਾਇ = love and ਸਾਚਾ (of the mind) = steady.** Both match L8 ("ਸੁਭਾਇ = ਪ੍ਰੇਮ ਵਿਚ") and L13 ("ਇਹ ਮਨ ਅਡੋਲ ਹੋ ਜਾਂਦਾ ਹੈ"). The attribution sentence in the Deep Study is accurate as phrased.
10. **BQ8 rahau — who performs the action.** The line's subject is ambiguous; the manuscript assigns the removal of birth-and-death suffering to the Divine and the full indwelling to the Shabad, exactly as L12 does. ਹਦੂਰਿ as immediate presence matches L7 ("ਹਾਜ਼ਰ-ਨਾਜ਼ਰ, ਅੰਗ-ਸੰਗ").
11. **BQ8 §4/§5 and word note on ਜੀਵਤ ਮਰੈ.** "Relinquishing ego and vice within continuing life" is precisely L10 ("ਮਰੈ = ਵਿਕਾਰਾਂ ਵਲੋਂ ਹਟ ਜਾਂਦਾ ਹੈ") plus L18 ("ਦੁਨੀਆ ਦੀ ਕਿਰਤ ਕਾਰ ਕਰਦਾ ਹੀ ਵਿਕਾਰਾਂ ਵੱਲੋਂ ਮਰ ਜਾਂਦਾ ਹੈ"). The Deep Study's refusal to present this as willpower alone is supported by the stanza's own order.
12. **BQ8 §5 Deep Study — conditional portrait of ਇਸਨਾਨੁ ਦਾਨੁ.** Correctly declines to condemn bathing and giving as such, mirroring L20's relative construction ("ਜਿਨ੍ਹਾਂ ਮਨੁੱਖਾਂ ਨੇ … ਨਹੀਂ ਮੰਨਿਆ … ਉਹ ਜਿਤਨਾ ਭੀ"). A real risk of over-generalisation was avoided.
13. **ES9 §1 Deep Study — first-person grammar.** "The questioning verbs are first-person forms" is confirmed item by item in L23 ("ਸੇਵੀ = ਮੈਂ ਸੇਵਾ ਕਰਾਂ", "ਪੂਛਉ = ਮੈਂ ਪੁੱਛਦਾ ਹਾਂ", "ਮੰਨਿ ਲਈ = ਮੈਂ ਮੰਨ ਲਵਾਂ"), and the rendering of the answer as a resolve rather than a detached definition follows L29.
14. **ES9 rahau, ਕੂੰਜ = old age — correctly marked as the commentator's selection.** L24 gives "ਕੂੰਜ = (ਭਾਵ) ਬਿਰਧ ਅਵਸਥਾ" and L28 confirms it. The word note says Sahib Singh "selects" this meaning, which is the right epistemic register for a ਭਾਵ gloss, and the Detailed explicitly refuses to read it as a prediction of a date or age.
15. **ES9 §3, ਹਰਿ ਜੀਉ ਵੇਖੈ ਸਦਾ ਹਦੂਰਿ — direction of seeing.** The manuscript makes Hari the one who sees and watches over life (L30: "ਪਰਮਾਤਮਾ ਸਦਾ ਹਾਜ਼ਰ-ਨਾਜ਼ਰ (ਹੋ ਕੇ ਸਭ ਜੀਵਾਂ ਦੀ) ਸੰਭਾਲ ਕਰਦਾ ਹੈ"), not the devotee seeing Hari. This is a common place to slip, and it is right at both Simple and Detailed.
16. **ES9 §4, two distinct images.** Distinguishing the dream (an experience passing without substance) from the empty-house guest (arrival yielding nothing) is an original close reading, not a quotation, and it is supported by L31's own comparison and by the two separate verse lines.
17. **Depth differentiation.** Across all 21 sections, Deep Study introduces a distinct move — grammatical form, agency, metaphor boundary, or inter-stanza structure — rather than re-summarising Detailed. No instance of a recycled summary was found.
18. **Metaphor boundaries.** Guardrails against over-reading are present and well placed: no guaranteed worldly outcomes (BQ8 §1), no second distant location to reach (BQ8 rahau), no promise that every requested object arrives (ES9 §3), no prediction of a date or age (ES9 rahau), no stated material quantity for the crop (YW5 §2), no breathing technique (YW5 §1).
19. **Devotional/theological balance.** Grace and human response are held together rather than collapsed, at BQ8 §4, YW5 §4, P3F §1 and P3F §4 — the last keeping moral accountability and grace in the same passage without reducing either, which matches L29–L30's own movement.

---

## 6. Disagreements I checked and did **not** raise as errors

- **ES9 cited to `darpan-34` although rows VJYE–5RQN are Ang 35.** Verified correct: page 34 (L22) carries the entire shabad, marked `{ਪੰਨਾ 34-35}`. Same for P3F on page 35, `{ਪੰਨਾ 35-36}`. The manuscript's explanatory sentence about Ang-crossing is accurate.
- **"ਸ਼ਾਹ"/"sovereign" for ਸਾਹੁ (BQ8 55LF).** Supported: L8 "ਵਰਤਦਾ = (ਜਿਸ ਦਾ ਹੁਕਮ) ਚਲਦਾ ਹੈ" and L14 "ਕੋਈ ਜੀਵ ਉਸ ਦਾ ਹੁਕਮ ਉਲੰਘ ਨਹੀਂ ਸਕਦਾ".
- **"ਆਤਮਕ ਟਿਕਾਅ" for ਸਹਜ where Sahib Singh writes ਅਡੋਲਤਾ** — an acceptable synonym, not a divergence.
- **P3F "divided attachment / dividedness" for ਦੁਬਿਧਾ** — within L19's range ("ਦੁ-ਕਿਸਮਾ-ਪਨ, ਮੇਰ-ਤੇਰ, ਡਾਂਵਾਂ ਡੋਲ ਹਾਲਤ"), though "wavering" could be added.
- **P3F §3 collective subject (ਸਭ, feminine) carried as "all humanity / ਸਾਰੀ ਲੁਕਾਈ"** — correct per L27, and the manuscript does not silently switch to an individual.

---

## 7. Status

Independent **model** editorial first review only. This report is **not** qualified Gurbani review, **not** qualified Punjabi review, and **not** rights or licensing clearance; a clean model report confers none of those.

- `independentEditorial`: **PENDING**
- `qualifiedGurbani`: **PENDING**
- `qualifiedPunjabi`: **PENDING**
- `publicationAllowed`: **false**

No admission, merge or publication is recommended or implied. Recommended next step: author addresses **M1** and **M2** (both bounded, single-clause fixes), then the minor-precision list, before the qualified gates are approached.
