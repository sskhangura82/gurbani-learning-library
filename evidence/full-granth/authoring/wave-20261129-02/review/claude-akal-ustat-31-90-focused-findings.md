I have completed the assigned recheck. Report follows.

---

# Independent model recheck — Akal Ustat 31–90 correction pass (3XH / PHY / HS6)

**Reviewer:** Claude, independent model reviewer. Author is ChatGPT. **Model-level editorial recheck only.** Not admission, merge, deployment, publication, or human/qualified approval. `independentEditorial`, `qualifiedGurbani`, `qualifiedPunjabi` all remain **PENDING**; `publicationAllowed` remains **false**. Read-only: I wrote nothing and altered nothing.

---

## 1. Actual coverage

**Review artifacts — complete.**
- `claude-akal-ustat-31-90-findings.md` — 159 lines, EOF.
- `claude-akal-ustat-31-90-author-response.json` — **all 2850 lines** read in bounded ranges (1–615, 615–1229, 1229–1828, 1828–2227, 2227–2556, 2556–2733, 2730–2849). Covers `decisions` (M1–M5, N1–N14, O1–O4, Q1), `exactChanges`, `initialReceiptCorrections` (5 entries), `sourceInspection`, `units`, `manuscript.changedStrings`, `validation`, `gates`, `artifacts`. One range exceeded the reader token cap and was re-read smaller; nothing skipped.
- `claude-akal-ustat-31-90-revision-pack.txt` — **399 lines, EOF**, read in full (1–120, 120–299, 299–399). Contains all 82 pointer edits (lines 118–363 = 82 × 3), the four pinned original rows for every changed chhand, current source records, receipt supersession, validation/parity.

**Manuscript — complete to EOF (4280 lines).** I located every AFTER passage with neighbouring context: 3XH §32 (423–461), §39 (743–783), §40 (797–829), §41 (837–867), §43 (927–963), §49 (1203–1239), word note ਅਨਭਿਜ (1301–1307), source declarations (1370–1387); PHY §68 (2535–2579); HS6 §71 (3155–3187), §73 (3255–3279), §74 (3285–3325), §78 (3485–3509), §79 (3511–3555), §83 (3700–3739), §86 (3855–3877), §88 (3925–3969), word notes (4080–4239), all source declarations (4247–4279, EOF). **All 82 edits confirmed present in the manuscript, in both en and pa**, including the new `sardara-22` record (line 4279) and the scoped reference additions at lines 769, 947, 1209, 3541, 3555.

**Primary/commentary pages actually opened this pass (visually read):**
- Harbans: `page-049` (printed 44), `052` (47), `053` (48), `054` (49), `056` (51), `061` (56), `062` (57), `068` (63), `069` (64), `073` (68) — **10 of 32**.
- Sardara: `page-016` (28–29), `017` (30–31), `020` (36–37), `021` (38–39), `022` (40–41), `023` (42–43), `024` (44–45), `025` (46–47) — **8 of 9**.
- `review-sources/sardara-88-source-crop.png` and `sardara-88-source-crop-receipt.json`. The receipt's sha256 `0fb003e5…` and recipe (`page index23; clipRect(.53,.16,.95,.50); Matrix(1.2,1.2)`) **match exactly** the author's `/tmp/akal-sardara-88-stanza-review1.png` in the response. The author and I therefore read the same pixels.

**Not opened this pass — disclosed:** Harbans `050, 051, 055, 057–060, 063–067, 070, 071, 072, 074–080` (22 pages) and Sardara `page-018`. These were read in the first review and are unchanged; I did not re-open them. Notably **Harbans printed 65 (page-070), which carries the Chhand 79 running arth, was not re-opened this pass** — M4 is verified below from Harbans's printed-64 padarth plus Sardara's printed-40 padarth *and* arth.

**No hashes computed.** Every SHA-256 in this cycle is author-supplied. I read only the manuscript `.md`; I did **not** open `3XH.json`, `PHY.json`, `HS6.json`, so I make **no statement** about canonical-JSON parity, `allOriginalRowsIdentical`, or the `EXACT_CURRENT_DRAFT_TEXT_PARITY` claim. No lexical sources re-fetched.

---

## 2. Disposition of every finding

| ID | Author disposition | My recheck verdict |
|---|---|---|
| **M1** anabhij/anachhij at 32 | ACCEPTED_CORRECTED | **Verified against print.** Harbans printed 44 prints **ਅਨਭਿੱਜ ਰੂਪ ਦੁਰੰਤ ॥** and glosses it locally: *"ਅਨਭਿੱਜ-ਭਿੱਜਣ ਤੋਂ ਰਹਿਤ।"* **ਅਨਛਿੱਜ** is Chhand 31 line 4 on the same page (*"ਅਨਛਿੱਜ-ਛਿੱਜਣ ਤੋਂ ਰਹਿਤ, ਅਨਾਸ"*). Corrected Detailed, Deep, word note and locator all accurate in en **and** pa; all seven `h-35` references removed. |
| **M2** 86 five elements in Sardara's arth | ACCEPTED_CORRECTED | **Verified.** Sardara printed 44: padarth keeps ears and names four (*ਖਾਕ-ਮਿੱਟੀ, ਬਾਦ-ਹਵਾ, ਆਤਿਸ-ਅਗਨੀ, ਆਬ-ਪਾਣੀ*); running arth reads *"ਕਿਉਂਕਿ ਸਾਰੇ ਪੰਜਾ ਤੱਤਾਂ ਮਿੱਟੀ, ਹਵਾ ਤੇ ਅਗਨੀ ਤੇ ਪਾਣੀ ਆਦਿ ਤੋਂ ਬਣੇ ਹਨ"* — five plus ਆਦਿ, exactly as the Deep now states. Keeping Detailed unchanged was right. |
| **M3** Sardara 88 witness | PARTLY_ACCEPTED — "witness confirmed" | **Not confirmed. I find against it.** See §3.1. Romanization fix is correct in itself but is attached to a claim I cannot support. |
| **M4** 79 posture | ACCEPTED_CORRECTED + new Sardara 22 | **Verified.** Harbans printed 64 padarth: *"ਉਰਧੁ-ਮੁਧੇ ਮੂੰਹ।"* Sardara printed 40 padarth: *"ਉਰਧੁ ਮੁਖਿ = ਮੂਧੇ ਮੂੰਹ"*, and his arth: *"ਕੀ ਹੋਇਆ ਜੇ ਇਕ ਬੀਮਾਰ ਪਿਆ ਬੰਦਾ ਮੂਧੇ ਮੂੰਹ ਕਰਕੇ ਪਿਆ ਰਹੇ…"* Both commentaries face-down; the new attribution and the `sardara-22` locator are accurate; pinned ਉਰਧ ਮੁਖ unchanged. |
| **M5** 78 Dara / Dilip | ACCEPTED_CORRECTED | **Verified.** Harbans printed 63: *"ਦਾਰਾ-ਫ਼ਾਰਸ ਦਾ ਬਾਦਸ਼ਾਹ। ਦਿਲੀਸਰ-ਦਿਲੀ ਦਾ ਰਾਜਾ।"* Sardara printed 39: *"ਦਾਰਾ=ਈਰਾਨ ਦੀ ਸੈਨਾ ਦਾ ਸੈਨਾਪਤੀ, ਦਲੀਸਤ=ਦਲਾਂ ਦਾ ਮਾਲਕ ਅਰਥਾਤ ਸੈਨਾਪਤੀ, ਦਿਲੀਪ=…ਜਿਸਨੇ ਦਿੱਲੀ ਸ਼ਹਿਰ ਵਸਾਇਆ ਸੀ।"* The Deep's separation of the Dilip/Delhi claim as *that commentator's* attribution is exactly right, and no Persian-Darius-ruled-Delhi history is invented. |
| **N1** 32 durant | ACCEPTED_REFINED | **Verified.** Printed 44 padarth *ਦੁਰੰਤ-ਬਹੁਤ*; same-page arth *"…ਅਤੇ ਬੇਅੰਤ ਹੈ"*. |
| **N2** 43 durant | ACCEPTED_WITH_SOURCE_CORRECTION | **Verified, and the author is right that my earlier claim was wrong.** Harbans printed 49 padarth: *"ਦੁਰੰਤ-ਜਿਸ ਦਾ ਅੰਤ ਪਾਉਣਾ ਔਖਾ ਹੋਵੇ"*; arth: *"ਕਿਤੇ ਬੇਅੰਤ ਪਉਣ ਅਹਾਰੀ ਹਨ"*. Sardara printed 29: *"ਦੁਰੰਤ-ਕਠਿਨ ਤਪ"*, arth *"ਕਠਿਨ ਤਪ ਕਰਦੇ ਹਨ"*. Severity correctly attributed to Sardara only. |
| **N3** 41 Koka | ACCEPTED_CORRECTED | **Verified.** Printed 48: *"ਕੋਕ-ਕਾਮ ਸ਼ਾਸਤਰ ਦਾ ਕਰਤਾ"*; arth *"ਕਈ ਕੋਕ ਕਾਵਿ ਨੂੰ ਉਚਾਰਦੇ ਹਨ"*. |
| **N4** 40 chhudr | ACCEPTED_FRAMING_ATTRIBUTED | **Verified.** Harbans printed 48: *"ਛੁੱਦ੍ਰ-ਤੁੱਛ"*, arth *"ਕਈ ਸ਼ਿਵ ਜੀ ਤੁੱਛ ਸਰੂਪ ਵਾਲੇ ਹਨ"*; Sardara printed 28 *"ਛੁਦ੍ਰ-ਤੁੱਛ"* corroborates, as claimed. |
| **N5** 39 mountains / goddesses | ACCEPTED_NARROWED | **Partly verified — one new error.** "Vindhya" removal ✓; Harbans *"ਬਿੰਧ-ਪਹਾੜ"*, *"ਨਗਿੰਦ੍ਰ-ਪਹਾੜਾਂ ਦਾ ਰਾਜਾ ਸੁਮੇਰ"*, *"ਦੇਵਿ-ਦੇਵੀਆਂ"* all ✓. **But the new clause about Sardara is not supported** — see §3.2. |
| **N6** 49 Brahma/Brahman | ACCEPTED_CORRECTED | **Verified.** Harbans printed 51 arth: *"ਕਈ ਬ੍ਰਹਮਾ ਵੇਦਾਂ ਨੂੰ ਪੜ੍ਹਦੇ ਹਨ"*. Sardara printed 30 padarth: *"ਬ੍ਰਹਮ-ਬ੍ਰਾਹਮਣ"*, arth *"ਕਈ ਬ੍ਰਾਹਮਣ ਵੇਦਾਂ ਦਾ ਪਾਠ ਕਰਦੇ ਹਨ"*. |
| **N7** 68 You-predicates | ACCEPTED_AGENCY_CORRECTED | **Verified.** Harbans printed 56 arth: *"ਤੂੰ ਹੀ ਜਤਧਾਰੀ ਹੈਂ, ਤੂੰ ਹੀ ਬ੍ਰਤਧਾਰੀ ਹੈਂ। ਤੂੰ ਹੀ ਮੁਕਤੀ ਕਰਨ ਵਾਲਾ ਹੈਂ, ਤੂੰ ਹੀ ਮਤਾਂ (ਧਰਮਾਂ) ਵਾਲਾ ਹੈਂ।"* All six rewritten records (Simple, 4 Detailed, Deep) now carry the agent reading in both languages; Chhand 50's Name-foundation preserved without replacing the local assertions. |
| **N8** 73 flower | ACCEPTED_NARROWED | **Verified.** Sardara printed 36: *"ਕਵੀ-ਭੰਭੁਲ ਫੁੱਲ ਜੋ ਰਾਤੀਂ ਖਿੜਦਾ ਹੈ"*. Water-lily/ਕੁਮੁਦਨੀ removed in both languages. |
| **N9** 71 literal vs ethical | ACCEPTED_DISTINGUISHED | **Verified.** Harbans printed 57: *"ਅੰਗਨਾ-ਇਸਤਰੀ"*, arth *"ਇਸਤਰੀ ਦੇ ਅਧੀਨ ਅਤੇ ਕਾਮ ਕ੍ਰੋਧ ਵਿੱਚ ਚਤੁਰ"*. The line is now reported first, the ethical reading labelled as the lesson's. |
| **N10** 71 ਹੀਜ | ACCEPTED, scope PENDING | **Source verified** (printed 56: *"ਹੀਜ-ਹੀਜੜੇ"*). Terminology itself correctly left to the qualified gates; see §6. |
| **N11** 74 rurhi | ACCEPTED_ALTERNATIVE_ADDED | **Verified.** Sardara printed 36: *"ਰੂੜ੍ਹਿ-ਰਿਵਾਜੀ ਨਾਮ"*. (Same padarth also confirms *"ਰਿਖੀਕੇਸ-ਰਿਸ਼ੀਆਂ ਦੇ ਵੱਡੇ ਰਿਸ਼ੀ"* at line 3301.) |
| **N12** 83 season/omen | ACCEPTED_ALTERNATIVE_ADDED | **Verified.** Harbans printed 68: *"ਕਾਲ-ਕੈਹਤ"*, arth *"ਜੇ ਪੰਜ ਵਾਰੀ ਗਿੱਦੜ ਬੋਲੇ ਤਾਂ ਸਰਦੀ ਤੇ ਕਾਲ ਪੈਂਦਾ ਹੈ"*. Sardara printed 42: *"ਸੀਤਕਾਲ = ਪਾਲਾ ਪੈਣ ਵੇਲੇ"*, arth *"ਸਰਦੀ ਦੀ ਰੁੱਤ ਦੇ ਪੈਣ ਤੇ…"*. No communal target invented. |
| **N13** 90 sodh declaration | ACCEPTED_CORRECTED | **Verified.** Sardara printed 46: *"ਸੋਧਿ-ਸੁਧਾਈ ਕਰਦੇ"*, arth *"ਦੇਵਤਾ ਲੋਕ ਆਪਣੇ ਆਪ ਦੀ ਸੁਧਾਈ ਕਰਦੇ ਹਾਰ ਗਏ"*. |
| **N14** sardara-16 boundary | ACCEPTED_LOCATOR_REFINED | **Verified.** The spread runs Chhands 37–44 complete, then Chhand 45's full stanza and padarth with its arth beginning and running off the page bottom. |
| **O1–O4** | No change | Accepted. I do not re-open them; no accuracy issue, and no wholesale stylistic rewriting is warranted. |
| **Q1** | Referred | Correctly referred. I confirm Sardara printed 31 does read *"ਸ੍ਰੀ ਗੁਰੂ ਗੋਬਿੰਦ ਸਿੰਘ ਜੀ"*. Remains a human question, not model-cleared. |

Receipt supersessions: all five `initialReceiptCorrections` entries are consistent with what I verified, except entry `/interpretiveDecisions/20` (chhand 88), which inherits the M3 problem. `historicalReceiptEdited: false` throughout — history preserved, which is right.

---

## 3. New material errors introduced or left standing by this pass

### 3.1 — Chhand 88: the Sardara **ਅੰਡ ਵੱਛ** witness is not what the print shows (highest priority)

**Manuscript locations (all six, both languages):** 3939/3941 (Detailed), 3965/3967 (Deep), 4219/4221 (word note ਅਛ ਵਛ), and the `sardara-24` locator at 4276.

I read the exact high-resolution crop the author used (hash-matched via its receipt) **and** the full `page-024.png` spread. On both:

- **Stanza, printed 45:** `ਕੇਤੇ ਅੱਛ ਵੱਛ ਹੁਇ, ਸਪੱਛ ਉਡ ਜਾਹਿੰਗੇ ।` The disputed word carries the same glyph form as `ਵੱਛ` and `ਸਪੱਛ` beside it.
- **Padarth:** `…ਭੱਛ-ਖਾ ਜਾਣਾ, **ਅੱਛ-ਅੱਛੇ, ਵੱਛ-ਬੱਚੇ**, ਸਪੱਛ-ਖੰਭਾਂ ਵਾਲੇ, ਨਭ-ਅਕਾਸ਼, ਪੱਛ-ਪੰਛੀ…`
- **Arth:** `ਕਿਤੇ ਪੰਛੀਆਂ ਦੇ ਬੱਚੇ **ਤਕੜੇ ਹੋ ਕੇ** ਖੰਭਾਂ ਨਾਲ ਉਡ ਜਾਣਗੇ।` — "becoming strong," with **no mention of eggs anywhere in the arth**.

Three convergent reasons against ਅੰਡ–ਅੰਡੇ: (a) the arth's *ਤਕੜੇ* is the natural rendering of *ਅੱਛੇ* and would be unexplained if the lemma were "eggs"; (b) a teeka glossing "eggs" would say so in the arth, and this one does not; (c) the Kabit's internal rhyme runs ਕੱਛ / ਮੱਛ / ਭੱਛ / **ਅੱਛ** / ਵੱਛ / ਸਪੱਛ / ਪੱਛ / ਪ੍ਰਤੱਛ — ਅੰਡ would be the single word breaking it.

On this reading there is **no textual variant at all** between Sardara and the pinned ਅਛ ਵਛ (only addak), so the manuscript now asserts, as source-confirmed, a witness difference that I believe does not exist — a stronger claim than the pre-correction text made. The author and root report the opposite from the same image; I am a model reading a scan and say so plainly. **This cannot be settled between models.** Either the ਅੰਡ claim is withdrawn and the passages narrowed to what is certain (Sardara explains fledgling birds; no emendation of scripture), or the reading is referred to a qualified human with the printed book before any gate submission. I would not pass this to a gate in its current form.

### 3.2 — Chhand 39: the new "Sardara Singh speaks of gods and goddesses" clause is unsupported

**Manuscript 765 (en) / 767 (pa).** Sardara printed 28 reads `ਦੇਵਿ-ਦੇਵੀਆਂ` in the padarth — lemma `ਦੇਵਿ`, gloss `ਦੇਵੀਆਂ`, the same lemma-gloss pattern used throughout that list — and his arth reads `ਅਨੇਕਾਂ ਹੀ **ਦੇਵੀਆਂ** ਅਤੇ ਬ੍ਰਹਮਾ ਦੇ ਪੁੱਤਰ ਆਦਿ ਰਚੇ ਹਨ`. Sardara reads **goddesses**, identically to Harbans; he does not say "gods and goddesses."

**This error originates in my own first-pass §4 item 5**, where I read the hyphenated lemma-gloss pair as a compound. The author adopted it without independent check (N5's `sourceEvidence` cites the page but the disposition text repeats my wording). I **withdraw that part of my earlier finding** — see §5 — and the clause should be deleted from both languages. Scope is narrow: the sentence's substantive correction (goddesses, not generic "Deities") is right and should stay.

---

## 4. Minor precision (separate; none blocks anything)

1. **Chhand 78 print difference.** Sardara's printed stanza reads `ਦਾਰਾ ਸੇ ਦਲੀਸਤ`, not the pinned `ਦਿਲੀਸਰ`. The manuscript's phrase "the next title as lord of forces" is carefully worded and avoids misattribution, but the print difference itself goes unrecorded in the `sardara-21` locator, where comparable differences are recorded elsewhere.
2. **Chhand 73.** Sardara does supply a vernacular name, `ਭੰਭੁਲ ਫੁੱਲ`. Omitting it is defensible (avoiding a modern species is correct), but the source's own word could be given alongside "night-blooming flower."
3. **PHY 68, Detailed/0** says "following Harbans Singh's *jatdhari* gloss." I verified `ਤੂੰ ਹੀ ਜਤਧਾਰੀ ਹੈਂ` in the **running arth** on printed 56; I did not re-open printed 55, so I cannot say whether the padarth also carries it. "Gloss" is loose given the draft's own padarth/arth discipline.
4. **`sardara-22` locator** says the spread "also contains Chhands 80–81 and beginning 82." Printed 41 shows 81 and 82 as complete stanzas with 82's arth beginning. Trivial; no teaching depends on it.

---

## 5. Explicit withdrawals of my earlier findings

- **§4 item 2 (chhand 43 durant):** I wrote that "severity … follows Harbans's padarth at 43." **Withdrawn.** Harbans printed 49 glosses `ਦੁਰੰਤ-ਜਿਸ ਦਾ ਅੰਤ ਪਾਉਣਾ ਔਖਾ ਹੋਵੇ`; the severity reading comes from Sardara alone. N2's correction of me is right.
- **§4 item 5 (chhand 39 ਦੇਵਿ):** I wrote "Sardara ਦੇਵ-ਦੇਵੀਆਂ." **Withdrawn** — that was a misreading of a lemma-gloss pair; Sardara reads goddesses. This withdrawal is the cause of §3.2.
- **M3 (chhand 88):** my original finding flagged the witness as *unverified at the cited page* with a legibility caveat. On the high-resolution crop I now state it **positively**: I read ਅੱਛ ਵੱਛ / ਅੱਛ-ਅੱਛੇ. That is a strengthening, not a withdrawal.
- Nothing else in my first report is withdrawn; items I verified there and did not re-open this pass (chhands 33, 42, 47, 55, 57, 58, 62, 66, 75, 77, 80, 81, 84, 85, 87, 89) stand on that first inspection.

---

## 6. Unresolved qualified-human questions (not model-approvable)

1. **Chhand 88 print reading** — ਅੰਡ vs ਅੱਛ. Two models disagree on the same pixels; needs a qualified human reading the printed Sardara Singh steek. Blocking for the chhand 88 passages only.
2. **Q1 — authorship/context.** The teaching names no author for Akal Ustat; the named Sardara source says ਸ੍ਰੀ ਗੁਰੂ ਗੋਬਿੰਦ ਸਿੰਘ ਜੀ (printed 31, verified). A deliberate editorial decision is still owed; silence is itself a position in a Sikh-facing resource.
3. **Chhand 71 terminology** — the historical ਹੀਜ / hijra pair, in both languages. The source gloss is verified; whether this is the right register for learners is for the qualified Punjabi and Gurbani gates.
4. **Qualified Punjabi gate generally.** My reading of the Punjabi is a model reading. Translation parity between en and pa holds across all 82 edits — including, where I dispute the content (§3.1, §3.2), *parity in error*, so any correction must be made in both languages.

---

## 7. Status

**Correction pass: substantially verified.** Of 19 substantive dispositions, **17 are verified against the exact print**, 1 (N5) is verified except for one unsupported clause, and 1 (M3) I find against. The M1 reversal in particular is now correct and well-evidenced in both languages, the receipt history is preserved rather than rewritten, the pinned originals are untouched, and the M4/M5/N6/N7/N11/N12 additions report named commentators accurately without substituting a general theological preference for the local reading.

**Before any gate submission:** resolve §3.1 (withdraw or refer to a qualified human) and delete the §3.2 clause in both languages. §4 is editorial judgement.

**Gates:** independentEditorial **PENDING**, qualifiedGurbani **PENDING**, qualifiedPunjabi **PENDING**. `publicationAllowed` remains **false**. No hash was recomputed by me; no canonical-JSON parity is asserted by me. Nothing here constitutes admission, merge, deployment, publication, or human approval.
