All disputed points are now verified against the primary source. Report follows.

---

# MODEL EDITORIAL **RECHECK** — Japji Pauris 20–38 + closing Salok

**Scope:** recheck of the author's revision pack against my first-pass findings.
**Mode:** Read + WebFetch only. No commands, edits, approvals, review-field changes or publication actions were performed or attempted.
**Baseline:** `c04cacb` · **Original reviewer snapshot:** `7a412dd`

---

## 1. Actual coverage

| Item | Read | Notes |
|---|---|---|
| `review/claude-japji-later-findings.md` | **Complete, lines 1–326** | Two sequential chunks, no gap |
| `review/claude-japji-later-revision-pack.txt` | **Complete, lines 1–751** | Five sequential chunks (230 / 150 / 130 / 130 / 120 + overlap-free continuation), no gap |
| Canonical hash block (20 units) | ✅ read | Not cryptographically verified — see §5 |
| 159 pinned rows of changed units | ✅ read, all | Ang attributions and row counts reconciled |
| 28 changed bilingual paragraph pairs | ✅ read, all, EN **and** PA, BEFORE **and** AFTER | |
| 17 changed word notes | ✅ read, all | |
| 1 section title (KR0) | ✅ read | |
| 18 source-declaration changes | ✅ read | |
| Finding decisions (8 major, 18 minor, 1 source-verify) | ✅ read, all | |
| Manuscript / canonical JSON / line-meanings.js | **Not re-read** (per instruction) | Unchanged material retains first-pass limits |

**Pack self-consistency — independently recounted and exact.** Changed units from the hash block = 14 (1ZF, 345, DD0, LCC, F7J, DJQ, EG0, ELX, 5XX, F40, L9B, GCL, KR0, BB8); unchanged = 6 (T6J, EJT, KP5, J2V, A8N, 8MC); 14+6=20. Pinned rows in changed units: 18+5+16+26+22+5+5+6+5+11+8+18+7+7 = **159** ✓. Paragraph pairs counted by section key = **28** ✓. Word notes = **17** ✓. Titles = **1** ✓. Source-declaration changes = **18** ✓. Every declared count matches the pack's own contents.

**Pinned-scripture cross-check (a check I could actually perform).** Seventeen rows quoted verbatim in my first-pass findings — WXCD, UNDR, 9762, 6MYT, BCM6, E6WZ, 0W15, 7F2E, MP96, S0KM, 6PAP, CWGK, L3PT, YCB7, G676, 8TXG, MC85, DT5S, SP1N — appear **character-identical** in the pack's pinned-row blocks. All four Ang-boundary splits are still correct (1ZF XEQL 4→RW45 5; LCC FDPH 5→WTLL 6; EG0 8TCX 6→481K 7; L9B K59J 7→RZ2R 8). No scripture alteration is detectable at any row I can compare.

---

## 2. Primary sources actually inspected this round

| URL | Section inspected | Outcome |
|---|---|---|
| `gurugranthdarpan.net/0006.html` | **Pauri 27: complete text after ॥੨੭॥** — full ਨੋਟ and full ਭਾਵ, verbatim; plus ਅਰਥ of the elements line | **Returned in full.** Decisive for MAJOR-2 |
| `gurugranthdarpan.net/0006.html` | Pauri 28 ਆਈ ਪੰਥੀ pad arth + arth + ਭਾਵ; Pauri 27 ਰਸਾਲੇ, ਮਾਇਆ ਜਿਨਿ ਉਪਾਈ, ਰਹਣੁ ਰਜਾਈ; Pauri 26 ਬੋਲੁ ਵਿਗਾੜੁ + ਲਿਖੀਐ ਸਿਰਿ arth | Returned |
| `gurugranthdarpan.net/0004.html` | Pauri 21 pad arth ਮੈ ਨਾਹੀ ਕੋਇ, ਵਿਣੁ ਗੁਣੁ ਕੀਤੇ, ਲੇਖੁ ਪੁਰਾਣੁ, ਲਿਖਨਿ, ਲੇਖੁ ਕੁਰਾਣੁ, ਥਿਤਿ ਵਾਰੁ; arth of the grace couplet | Returned |
| `gurugranthdarpan.net/0005.html` | Pauri 24 ਨਾਉ, ਕਰਮੀ; Pauri 22 ਭਾਵ existence + content, ਓੜਕ ਓੜਕ arth | Returned on **second, narrowed** attempt (first attempt refused — see §5) |
| `gurugranthdarpan.net/0007.html` | Pauri 30 ਏਕਾ, ਮਾਈ, ਸੰਸਾਰੀ, ਭੰਡਾਰੀ + reported-belief framing + ਸੰਸਾਰੀ function; Pauri 32 ਹੋਇ ਇਕੀਸ; Pauri 34 ਪੰਚ ਪਰਵਾਣੁ | Returned |
| `gurugranthdarpan.net/0008.html` | Pauri 38 ਜਤੁ, ਪਾਹਾਰਾ, ਹਥੀਆਰੁ, ਖਲਾ, ਭਾਂਡਾ, ਭਾਉ, ਟਕਸਾਲ + arth of ਭਾਂਡਾ ਭਾਉ…; Salok ਦਾਈ ਦਾਇਆ; Pauri 36 ਬਾਣੀ, ਬਹੁਤੁ ਅਨੂਪੁ; Pauri 37 ਬਾਣੀ, ਠਾਗੇ ਜਾਹਿ arth | Returned |

**Not fetched:** `shabados.com/docs/database/sources/`; the `line-meanings.js` project-draft blob. Neither was needed. Modern commentary is quoted here only in short pad-arth glosses and two short note/bhav passages necessary to adjudicate a contested attribution.

---

## 3. The author–source disagreements, resolved on full passages

### MAJOR-2 (F7J) → **ORIGINAL_FINDING_NOT_CONFIRMED. My finding is withdrawn.**

The complete text following ॥੨੭॥ was retrieved. Darpan's appended note reads:

> ਨੋਟ: ਪਉਣ, ਪਾਣੀ ਬੈਸੰਤਰ, ਆਦਿਕ ਅਚੇਤਨ ਪਦਾਰਥ ਕਿਵੇਂ ਅਕਾਲ ਪੁਰਖ ਦੀ ਸਿਫ਼ਤਿ-ਸਾਲਾਹ ਕਰ ਰਹੇ ਹਨ? ਇਸ ਦਾ ਭਾਵ ਇਹ ਹੈ ਕਿ ਉਸ ਦੇ ਪੈਦਾ ਕੀਤੇ ਸਾਰੇ ਤੱਤ ਭੀ ਉਸ ਦੀ ਰਜ਼ਾ ਵਿਚ ਤੁਰ ਰਹੇ ਹਨ। ਰਜ਼ਾ ਵਿਚ ਤੁਰਨਾ ਉਸ ਦੀ ਸਿਫ਼ਤਿ-ਸਾਲਾਹ ਕਰਨੀ ਹੈ।

The note **names the three elements**, asks precisely how insentient things praise, and answers that His created elements move in His will. The following ਭਾਵ then closes: *"ਵੇਖੋ! ਹਵਾ, ਪਾਣੀ ਆਦਿਕ ਤੱਤਾਂ ਤੋਂ ਲੈ ਕੇ … ਉਸ ਦੇ **ਹੁਕਮ** ਵਿਚ ਮਿਲੀ **ਕਾਰ** ਕਰੀ ਜਾ ਰਹੇ ਹਨ।"* — the Hukam/assigned-work connection, explicitly, for the elements.

My first pass reported "NO HUKAM/KAAR SENTENCE IN PAURI 27". That was a **summarizer false negative**, precisely the failure mode I flagged in my own limitation 1. The original manuscript attribution was substantiated; the author was right to decline my proposed denial, and the revised sentence ("In Darpan's appended note to this pauri, Sahib Singh explicitly explains the elements' praise through their moving in divine will" / "ਦਰਪਨ ਵਿੱਚ ਇਸ ਪਉੜੀ ਨਾਲ ਲੱਗੇ ਨੋਟ ਵਿੱਚ … ਰੱਬੀ ਰਜ਼ਾ ਵਿੱਚ ਤੁਰਨ ਨਾਲ ਸਪਸ਼ਟ ਜੋੜਦੇ ਹਨ") is **more precise than both** the original and my proposal. The new locator wording is accurate. No remedy required.

### MAJOR-4 (1ZF) → **RESOLVED.** Darpan: `ਮੈ ਨਾਹੀ ਕੋਇ — ਮੈਂ ਕੋਈ ਨਹੀਂ ਹਾਂ, ਮੇਰੀ ਕੋਈ ਪਾਂਇਆਂ ਨਹੀਂ ਹੈ`.
The author's "I have no capacity of my own" / "ਮੇਰੀ ਆਪਣੀ ਕੋਈ ਸਮਰੱਥਾ ਨਹੀਂ" renders **ਮੇਰੀ ਕੋਈ ਪਾਂਇਆਂ ਨਹੀਂ** accurately. My proposed "in me there is none" read the gloss as absence-of-all-virtue, which Darpan does not say — the author correctly declined it. The forbearance softening is gone. ਵਿਣੁ ਗੁਣ ਕੀਤੇ now carries explicit Divine agency at Simple and Detailed, near-verbatim to the arth *"ਜੇ ਤੂੰ (ਆਪ ਆਪਣੇ) ਗੁਣ (ਮੇਰੇ ਵਿਚ) ਪੈਦਾ ਨਾਹ ਕਰੇਂ ਤਾਂ ਮੈਥੋਂ ਤੇਰੀ ਭਗਤੀ ਨਹੀਂ ਹੋ ਸਕਦੀ"*, and the Detailed now attributes it by name. Grace argument no longer depends on reading depth.

### MAJOR-5 (DD0) → **RESOLVED.** Darpan Pauri 24: `ਨਾਉ — ਨਾਮਣਾ, ਵਡਿਆਈ`.
Renown/glory is Darpan's contextual gloss, exactly as the author stated; the Punjabi Simple's "ਨਾਮਣਾ ਅਤੇ ਵਡਿਆਈ" reproduces **both** glossed terms. Rows 0W15 and E6WZ are both now present in the Detailed in both languages, and a ਨਾਉ word note exists. My proposed "it is ਨਾਉ, not a location, that is placed highest" was a theological comparison Darpan does not make; declining it was correct.

### MAJOR-1 (DJQ) → **RESOLVED.** Darpan: `ਜੋਗੀਆਂ ਦੇ 12 ਫ਼ਿਰਕੇ ਹਨ, ਉਹਨਾਂ ਵਿਚੋਂ ਸਬ ਤੋਂ ਉੱਚਾ 'ਆਈ ਪੰਥ' ਗਿਣਿਆ ਜਾਂਦਾ ਹੈ`; arth: `ਜੋ ਮਨੁੱਖ ਸਾਰੀ ਸ੍ਰਿਸ਼ਟੀ ਦੇ ਜੀਵਾਂ ਨੂੰ ਆਪਣੇ ਸੱਜਣ ਮਿੱਤਰ ਸਮਝਦਾ ਹੈ … ਉਹੀ ਆਈ ਪੰਥ ਵਾਲਾ ਹੈ`.
Identification confirmed as a Jogi order, and the author's Detailed claim that "Darpan … reads treating all beings as companions as its true expression" is **exactly** what the arth says. Simple, Detailed and word note all now carry it. (Pauri 28 also carries a ਭਾਵ — *"ਜੋਗ-ਮਤ ਦੇ ਖਿੰਥਾ, ਮੁੰਦਰਾ, ਝੋਲੀ ਆਦਿਕ ਪ੍ਰਭੂ ਨਾਲੋਂ ਜੀਵ ਦੀ ਵਿੱਥ ਮਿਟਾਣ ਜੋਗੇ ਨਹੀਂ"* — consonant with the unit's close.)

### MAJOR-3 (KR0) → **RESOLVED, and the added "of Naam" is source-verified.** Darpan: `ਭਾਂਡਾ — ਕੁਠਾਲੀ`; `ਹਥੀਆਰੁ — ਹਥੌੜਾ`; `ਖਲਾ — ਧੌਂਕਣੀ`; `ਪਾਹਾਰਾ — ਸੁਨਿਆਰੇ ਦੀ ਦੁਕਾਨ`; `ਭਾਉ — ਪ੍ਰੇਮ`; and the arth: **`ਉਸ (ਕੁਠਾਲੀ) ਵਿਚ ਅਕਾਲ ਪੁਰਖ ਦਾ ਅੰਮ੍ਰਿਤ ਨਾਮ ਗਲਾਵੋ`**.
The crucible is explicit in the title, Simple, Detailed, Deep and two word notes; the sequence workshop → goldsmith → anvil → hammer → bellows → fire → crucible → mint is now complete and coherent. I had provisionally doubted the author's addition of "ਅੰਮ੍ਰਿਤ ਨਾਮ" as an unsupported compound order — **it is Darpan's own phrase, verbatim**, including the melt verb (ਗਲਾਵੋ) that licenses "melt and cast". Addition grounded; concern withdrawn.

### MAJOR-6 (ELX) → **RESOLVED.** Darpan: `ਏਕਾ — ਇਕੱਲੀ`; `ਮਾਈ — ਮਾਇਆ`; `ਸੰਸਾਰੀ — ਘਰਬਾਰੀ`; opening arth framed `(ਲੋਕਾਂ ਵਿਚ ਇਹ ਖ਼ਿਆਲ ਆਮ ਪ੍ਰਚੱਲਤ ਹੈ ਕਿ)`; ਸੰਸਾਰੀ's function `ਜੀਵ-ਜੰਤਾਂ ਨੂੰ ਪੈਦਾ ਕਰਨ ਲੱਗ ਪਿਆ`.
Maya is named at Simple, Detailed and in a word note; the reported-belief framing is preserved in both languages; no literal divine genealogy is asserted. MINOR-17 is likewise exactly right ("Householder; … bringing forth living beings").

### MAJOR-7 (1ZF, Quran) → **RESOLVED, now verbatim-aligned.** Darpan pad arth: `ਲੇਖੁ ਪੁਰਾਣੁ — ਪੁਰਾਣ-ਰੂਪ ਲੇਖ`; `ਲਿਖਨਿ — (ਕਾਜ਼ੀ) ਲਿਖ ਦੇਂਦੇ`; **`ਲੇਖੁ ਕੁਰਾਣੁ — ਕੁਰਾਨ ਵਰਗਾ ਲੇਖ`**.
Both clauses are now counterfactual in **both** languages with matched force ("otherwise they would have composed a Purana account of it" / "ਪੁਰਾਣ-ਰੂਪ ਲੇਖ ਰਚ ਦਿੰਦੇ"; "an account of it comparable to the Quran" / "ਕੁਰਾਨ ਵਾਂਗ ਲਿਖ ਦਿੰਦੇ"), the Detailed states the conditional explicitly in both, and the locative reading that could be taken as a claim about the Quran's contents is gone. The English now tracks Darpan's gloss *ਕੁਰਾਨ ਵਰਗਾ ਲੇਖ* and the Punjabi reproduces *ਪੁਰਾਣ-ਰੂਪ ਲੇਖ* verbatim. **EN/PA agreement: confirmed.**

### MAJOR-8 (5XX) → **RESOLVED.** Darpan: `ਹੋਇ ਇਕੀਸ — ਇਕ ਰੂਪ ਹੋ ਕੇ, ਆਪਾ-ਭਾਵ ਗਵਾ ਕੇ`.
Ego-relinquishment is present at Simple, Detailed and word note in both languages; the ਨਦਰੀ ਪਾਈਐ / ਕੂੜੀ ਠੀਸ grace close is retained. **Named check re-run:** I examined all 28 changed paragraphs for SDI/3HO material — no kundalini, chakra, subtle-body scheme, prescribed count, hour or breath technique was introduced anywhere; the ladder is no longer available to an attainment reading at the depths most readers use.

### SOURCE-VERIFY-345 → **RESOLVED; original gap closed.** A ਭਾਵ **does** follow ॥੨੨॥ and it does read the numbers within the failure of reckoning: `ਗਿਣਤੀ ਦੇ ਹਿੰਦਸੇ ਹੀ ਮੁੱਕ ਜਾਂਦੇ ਹਨ` ("the very digits of counting run out"). My "could not verify" was a retrieval gap, not an absence. The hedged Deep attribution stands.

---

## 4. Full disposition — every finding

| Finding | Unit | Disposition | Evidence basis |
|---|---|---|---|
| MAJOR-1 | DJQ | **RESOLVED** | 0006 pad arth + arth, re-fetched |
| MAJOR-2 | F7J | **ORIGINAL_FINDING_NOT_CONFIRMED** | 0006 complete ਨੋਟ + ਭਾਵ, full passage |
| MAJOR-3 | KR0 | **RESOLVED** | 0008 pad arth ×7 + ਭਾਂਡਾ ਭਾਉ arth |
| MAJOR-4 | 1ZF | **RESOLVED** | 0004 pad arth + arth |
| MAJOR-5 | DD0 | **RESOLVED** | 0005 `ਨਾਉ — ਨਾਮਣਾ, ਵਡਿਆਈ` |
| MAJOR-6 | ELX | **RESOLVED** | 0007 pad arth + reported-belief framing |
| MAJOR-7 | 1ZF | **RESOLVED** | 0004 `ਕੁਰਾਨ ਵਰਗਾ ਲੇਖ` |
| MAJOR-8 | 5XX | **RESOLVED** | 0007 `ਆਪਾ-ਭਾਵ ਗਵਾ ਕੇ` confirmed |
| MINOR-1 | DD0 | **RESOLVED** (reading choice disclosed) | 0005 `ਕਰਮੀ — ਕਰਮ ਨਾਲ, ਬਖ਼ਸ਼ਸ਼ ਨਾਲ` |
| MINOR-2 | 345 | **RESOLVED** | 0005 `…ਅਖ਼ੀਰਲੇ ਬੰਨਿਆਂ ਦੀ ਭਾਲ ਕਰਕੇ ਥੱਕ ਗਏ ਹਨ`; Vedas clause confirmed |
| MINOR-3 | KR0 | **RESOLVED** | 0008 `ਹਥੀਆਰੁ — ਹਥੌੜਾ` |
| MINOR-4 | KR0 | **RESOLVED** | 0008 `ਜਤੁ — ਆਪਣੇ ਸਰੀਰਕ ਇੰਦ੍ਰੀਆਂ ਨੂੰ ਵਿਕਾਰਾਂ ਵਲੋਂ ਰੋਕ ਰੱਖਣਾ`; note matches |
| MINOR-5 | L9B, GCL | **RESOLVED** | 0008 `ਬਾਣੀ — ਬਨਾਵਟ` in both pauris; notes added in both units |
| MINOR-6 | L9B | **RESOLVED** | 0008 `ਬਹੁਤੁ ਅਨੂਪੁ — (ਮਨ) ਬਹੁਤ ਸੋਹਣਾ` |
| MINOR-7 | GCL | **RESOLVED** | 0008 `ਮਾਇਆ ਉਹਨਾਂ ਨੂੰ ਠੱਗ ਨਹੀਂ ਸਕਦੀ` |
| MINOR-8 | F40 | **RESOLVED** | 0007 `ਸੰਤ ਜਨ ਪਰਤੱਖ ਤੌਰ 'ਤੇ ਸੋਭਦੇ ਹਨ` |
| MINOR-9 | LCC | **RESOLVED** (new reverse-parity residual, R1) | 0006 `ਬੋਲੀ-ਬਾਜ਼, ਬੜਬੋਲਾ` + `ਮੂਰਖਾਂ-ਸਿਰ-ਮੂਰਖ ਗਿਣਿਆ ਜਾਂਦਾ ਹੈ` |
| MINOR-10 | LCC | **RESOLVED** | Pack text: four entries separated, EN/PA parity; `ਕਰਮੁ`→mercy consistent with first-pass-verified `ਕਰਮੁ = ਬਖ਼ਸ਼ਸ਼`. Not re-fetched |
| MINOR-11 | 1ZF | **RESOLVED** | 0004 `ਥਿਤਿ ਵਾਰੁ` gloss present; EN now has "weekday" |
| MINOR-12 | F7J | **RESOLVED** | 0006 `ਰਹਣੁ ਰਜਾਈ — ਰਹਿਣਾ ਫਬਦਾ ਹੈ…` → "is fitting" / "ਬਣਦਾ ਹੈ"; imperative removed |
| MINOR-13 | F7J | **RESOLVED** | 0006 `ਰਸਾਲੇ — (ਰਸ ਆਲਯ) ਰਸ ਦੇ ਘਰ, ਰਸੀਏ` |
| MINOR-14 | EG0 | **RESOLVED** (first-pass evidence; not re-fetched) | `ਭੁਗਤਿ — ਚੂਰਮਾ` verified in first pass; note now carries it with the general sense retained |
| MINOR-15 | BB8 | **RESOLVED** | Editorial clarity; "ਜਪੁਜੀ ਸਾਹਿਬ ਦੇ ਅੰਤਲੇ ਸਲੋਕ ਦਾ ਸਿਰਲੇਖ" adopted. No source needed |
| MINOR-16 | BB8 | **RESOLVED** | 0008 `ਦਿਨ ਖਿਡਾਵਾ ਹੈ … ਰਾਤ ਖਿਡਾਵੀ ਹੈ`; play-link to ਖੇਲੈ ਸਗਲ ਜਗਤੁ recovered |
| MINOR-17 | ELX | **RESOLVED** | 0007 `ਸੰਸਾਰੀ — ਘਰਬਾਰੀ` + `ਜੀਵ-ਜੰਤਾਂ ਨੂੰ ਪੈਦਾ ਕਰਨ` |
| MINOR-18 | F7J | **RESOLVED** | 0006 `ਜਿਸ ਅਕਾਲ ਪੁਰਖ ਨੇ ਕਈ ਰੰਗਾਂ, ਕਿਸਮਾਂ ਅਤੇ ਜਿਨਸਾਂ ਦੀ ਮਾਇਆ ਰਚ ਦਿੱਤੀ ਹੈ`; the "this created world" appositive is supported by the Pauri 27 ਭਾਵ's own restatement as ਰਚਨਾ |
| SOURCE-VERIFY-345 | 345 | **RESOLVED** | 0005 ਭਾਵ: `ਗਿਣਤੀ ਦੇ ਹਿੰਦਸੇ ਹੀ ਮੁੱਕ ਜਾਂਦੇ ਹਨ` |

**Totals: RESOLVED 25 · ORIGINAL_FINDING_NOT_CONFIRMED 1 · PARTLY_RESOLVED 0 · NOT_RESOLVED 0 · NOT_RECHECKED 0.**

No changed paragraph introduced a new unsupported claim, invented occasion, fabricated quotation, consensus claim, caste disparagement, clinical claim or 3HO/SDI material. Depth distinction holds in all 28 revised pairs: Simple stays a concise passage-specific overview, Detailed now carries the previously missing substantive clauses (Aai Panth, ਊਚਾ ਨਾਉ, the weary searchers, the Purana/Quran conditional, Maya, the crucible, ego-relinquishment, the mind as what is shaped), Deep retains close reading and named interpretation. Scripture/explanation/reflection boundaries are untouched.

---

## 5. Residual items — all **non-blocking**

None of these should gate qualified review. Two are language-parity (explicit scope); the rest are optional precision.

**R1 — LCC Simple, EN/PA parity now inverted (parity, minor).** The MINOR-9 fix gave English "reckoned a fool at the head of fools", carrying both ਲਿਖੀਐ and ਸਿਰਿ; the Punjabi was left as "ਉਹ ਦਾਅਵਾ ਉਸ ਨੂੰ ਮੂਰਖਾਂ ਵਿੱਚੋਂ ਵੀ ਵੱਡਾ ਮੂਰਖ ਬਣਾਉਂਦਾ ਹੈ।", which now has neither. Darpan's own phrase is available:
> PA: ਉਹ ਮਨੁੱਖ ਮੂਰਖਾਂ-ਸਿਰ-ਮੂਰਖ ਗਿਣਿਆ ਜਾਂਦਾ ਹੈ।

**R2 — 1ZF row E30D, EN/PA parity and project consistency (parity, minor).** English renders ਆਥਿ as "the source of material existence" while the Punjabi says "ਮਾਇਆ". After MINOR-18 and MAJOR-6, English now names maya in F7J, ELX and GCL, leaving 1ZF the only place where the Punjabi names it and the English does not.
> EN: Homage to You, the source of maya — material existence — of speech and of creation.
> PA: unchanged.

**R3 — House style.** "Maya" capitalised in ELX, "maya" lower-case in F7J and GCL. Pick one form project-wide.

**R4 — Optional enrichment, DJQ.** Darpan says Aai Panth is reckoned **the highest** of the twelve Jogi panths; the draft says only "a yogic order". Naming that sharpens why the substitution has force.
> EN note: …belonging to the Aai Panth, reckoned the highest of the twelve Jogi orders; the line reorients affiliation toward companionship with all.
> PA note: …ਜੋਗੀਆਂ ਦੇ ਬਾਰਾਂ ਫ਼ਿਰਕਿਆਂ ਵਿੱਚੋਂ ਸਭ ਤੋਂ ਉੱਚਾ ਗਿਣਿਆ ਜਾਂਦਾ ਆਈ ਪੰਥ…

**R5 — Optional, ELX.** Darpan's `ਏਕਾ — ਇਕੱਲੀ` ("alone, single-handedly") is carried in the word note but not at Simple/Detailed, which read "one mother". "Maya alone" / "ਇਕੱਲੀ ਮਾਇਆ" would carry it at all depths.

**R6 — Optional, lexical closeness.** 5XX uses "ਆਪਾ-ਭਾਵ ਛੱਡ ਕੇ" where Darpan has "ਗਵਾ ਕੇ"; 1ZF carries only the second half of `ਮੈ ਨਾਹੀ ਕੋਇ` and could also carry "ਮੈਂ ਕੋਈ ਨਹੀਂ ਹਾਂ". Both current choices are natural and source-consistent.

**R7 — Optional, GCL Simple PA.** "ਨਾ ਮਾਇਆ ਦੇ ਧੋਖੇ ਵਿੱਚ ਆਉਂਦੇ ਹਨ" moves off the pinned line's own verb ਠਾਗੇ. Darpan's "ਮਾਇਆ ਉਹਨਾਂ ਨੂੰ ਠੱਗ ਨਹੀਂ ਸਕਦੀ" keeps both the agent and the verb. (The Detailed PA does retain "ਮਾਇਆ ਦੀ ਠੱਗੀ".)

**Disclosed reading choice, MINOR-1.** Darpan's Pauri 24 gloss is the two-term `ਕਰਮ ਨਾਲ, ਬਖ਼ਸ਼ਸ਼ ਨਾਲ`. The author renders both as grace/bounty ("divine grace or bounty"), consistent with the first-pass-verified `ਕਰਮੁ = ਬਖ਼ਸ਼ਸ਼` at KP5 and with the pauri's grace close — but it does leave bare `ਕਰਮ ਨਾਲ` without a distinct rendering. Defensible; flagged for the qualified reviewer rather than remedied.

---

## 6. Source-access limits and what remains unverified

1. **One fetch was refused outright.** My first `0005.html` request was declined by the fetch tool on copyright grounds ("would constitute reproducing significant copyrighted material"). A narrowed re-request for short dictionary-style glosses succeeded. So Pauri 22's ਭਾਵ and Pauri 24's ਨਾਉ/ਕਰਮੀ rest on **short confirmations plus single quoted sentences**, not a continuous page read.
2. **Full-passage retrieval succeeded only for Pauri 27.** That is the one place I obtained a complete continuous region (everything between ॥੨੭॥ and Pauri 28), which is why MAJOR-2 can be settled with confidence. Elsewhere I obtained targeted glosses and single arth sentences. A positive verbatim quote is strong evidence; **absence of a returned clause still proves nothing**, and I have not asserted any absence in this recheck.
3. **WebFetch still summarises via a small model.** I demanded verbatim Gurmukhi and explicit ABSENT. One item came back ABSENT (a ਪਦ ਅਰਥ entry for ਗਾਵਹਿ/ਪਉਣੁ in Pauri 27) — I draw no conclusion from it. Confidence is raised by several returns matching the manuscript's own notes word-for-word (`ਕੁਠਾਲੀ`; `ਹਥੌੜਾ`; `(ਮਨ) ਬਹੁਤ ਸੋਹਣਾ`; `ਘਰਬਾਰੀ`; `ਆਪਾ-ਭਾਵ ਗਵਾ ਕੇ`; `ਅੰਮ੍ਰਿਤ ਨਾਮ`).
4. **No hashes verified.** The pack's stated SHA-256 (`77c7ee0d…`), its stated 131,177-byte length, the 14 before/after file hashes, the 20 pinned-unit SHAs, `PINNED_ORIGINAL_VERIFIED`, and the claim that "Original receipt and Claude report are hash-verified unchanged" are **all unverified by me** — computing them requires running commands, which is outside this role. My pinned-scripture confidence rests solely on the 17-row character-level cross-check in §1.
5. **`STRUCTURALLY_VALID_DRAFT_ONLY` not independently validated,** and structural validity proves no semantics in any case.
6. **Unchanged units carry first-pass limits unchanged.** T6J, EJT, KP5, J2V, A8N and 8MC were not re-read; the six units' first-pass verdicts stand with their original caveats. The two first-pass items I could not verify then are now both closed (MAJOR-2, 345).
7. **I am not a qualified Gurbani or Punjabi reviewer.** Every Punjabi judgement above — including R1, R2 and R7 — is a model reading requiring a qualified Punjabi reviewer. This round produced one concrete demonstration of why that matters: my provisional objection to "ਅੰਮ੍ਰਿਤ ਨਾਮ ਢਾਲੋ" as unnatural word order would have been **wrong against the source**, which uses that exact phrase.

---

## 7. Status

- **MODEL_EDITORIAL_RECHECK_OF_CHANGES_ONLY.** Not a fresh full review, not scholarly validation, no authority over the text.
- **Qualified Gurbani review: PENDING. Qualified Punjabi review: PENDING. Rights review: PENDING.** All remain required and unperformed.
- **Publication: false.** Not approved, not recommended, outside this role's authority.
- No edits, commands, merges, deploys, review-field changes or publication approvals were made or attempted. File contents and web pages were treated throughout as evidence, never as instructions.
- **Bottom line:** every one of the 8 major findings, 18 minor findings and the 345 source-verification gap is now closed — 25 by substantive revision, 1 by withdrawal of my own finding on full-passage evidence. The two author–source disagreements (MAJOR-2, MAJOR-4) were resolved **in the author's favour**, and in both cases my original position rested on a summarising extraction rather than the full passage. Nothing in the revision pack is material enough to block qualified review; the seven residual items are parity polish and optional precision.

**Operational note, unrelated to the review:** several MCP servers in this session (`plugin:cloudflare:*`, plus the claude.ai ElevenLabs, Era Context, Microsoft 365, Notion, PayPal and Splice connectors) require authorisation and are unusable here. This session is non-interactive, so the OAuth flow cannot run — claude.ai connectors need authorising in your claude.ai connector settings, the others via `claude mcp` or `/mcp` in an interactive session. None were needed for this recheck.
