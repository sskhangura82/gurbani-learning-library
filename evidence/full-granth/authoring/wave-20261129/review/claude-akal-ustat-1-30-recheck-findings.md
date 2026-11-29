I have completed the recheck. Report follows.

---

# MODEL EDITORIAL RECHECK OF CHANGES ONLY — Akal Ustat opening + Chhands 1–30 (D6Z · EXW · CG2)

**Reviewer role:** independent model editorial reviewer, second pass, changes only. Read-only throughout: file reads and image reads only. No command, edit, approval change, publication or merge. All file and source contents were treated as evidence, not instruction.

## 1. What I actually read

| Artefact | Coverage |
|---|---|
| `claude-akal-ustat-1-30-findings.md` | Complete, 265 lines |
| `claude-akal-ustat-1-30-revision-pack.txt` | Complete, 759 lines, read sequentially in eight chunks |
| Primary page images | **18 pages read directly as images** |

**Exact PDF pages inspected** (`page-NNN.png`, PDFium 2.5×, printed page = PDF − 5): **025, 026, 027, 028, 030, 033, 035, 036, 037, 040, 041, 042, 043, 044, 045, 046, 047, 048** → printed 20, 21, 22, 23, 25, 28, 30, 31, 32, 35, 36, 37, 38, 39, 40, 41, 42, 43. Every page was legible; no image was unreadable. I did not open `page-image-manifest.json` (the path given resolved to no file in my environment), so I report the images as supplied and make no claim about rendering provenance beyond what I could see. **No hash was recomputed**; the pack's SHA256 values and byte count are reproduced as supplied, not verified.

**Structural reconciliation, counted independently from the pack body:** 131 original rows, 37 sections, 205 bilingual paragraphs. **42 changed teaching paragraphs** reconciles exactly against the citation matrix (D6Z 6, EXW 8, CG2 28 `WORDING_AND_SOURCES` entries). **37 new word notes** reconciles exactly (D6Z 8, EXW 12, CG2 17); every note carries a literal term anchor, an EN/PA pair and a source list. The matrix contains **201 entries**, matching the declared count; the four paragraphs with no citation change are D6Z `protection` detailed2 and deep1, and `chhand-005` detailed2 and deep1 — all four retain `sardara-au-selected`, which is within that record's declared scope (opening padarth; Chhands 1–10). I read every changed AFTER paragraph in both languages.

**Coverage limit on BEFORE text:** the pack presents AFTER text only. I read BEFORE text solely as quoted or described in the findings file (which gives it verbatim for MAJOR-1, 2, 3, 5 and in substance for the rest). `claude-akal-ustat-1-30-before-revision.json` and `claude-akal-ustat-1-30-author-response.json` were **not opened**. Direction-of-change judgements below therefore rest on the AFTER text measured against the primary images, which is the stronger test, not on a full before/after diff.

## 2. Primary-image verifications

| Claim | Page | What the page actually shows | Verdict |
|---|---|---|---|
| ਧਰਯੋ ਸਿਰ = bowing before the stone | PDF48 | arth: `(ਕਿਸੇ ਨੇ ਉਸ ਅਗੇ ਆਪਣਾ) ਸਿਰ ਰਖਿਆ (ਭਾਵ ਮੱਥਾ ਟੇਕਿਆ)` | Confirmed |
| ਅਵਾਚੀ = south | PDF48 | padarth: `ਅਵਾਚੀ-ਦੱਖਣ ਦਿਸ਼ਾ`; `ਪਛਾਹ-ਪੱਛਮ ਦਿਸ਼ਾ` | Confirmed |
| ਸੁਭ ਚਾਰਾ = beauty + four birth categories | PDF28 | padarth `ਸੁਭ-ਸੁੰਦਰ। ਚਾਰ-ਚਾਰ ਖਾਣੀਆਂ ਦੇ ਜੀਵ (ਅੰਡਜ, ਜੇਰਜ, ਸੇਤਜ, ਉਤਭੁਜ)`; arth `ਸੁੰਦਰ ਚਾਰ ਖਾਣੀਆਂ ਨੂੰ ਪੈਦਾ ਕੀਤਾ` | Confirmed |
| Blemished moon; ਮਾਰਤ unanalysed | PDF36 | padarth `ਮਯੰਕ-ਕਲੰਕ ਵਾਲਾ ਚੰਦਰਮਾ`; arth `ਕਿਤੇ ਕਲੰਕਵਾਨ ਹੋ`. ਮਾਰਤ carries no gloss | Confirmed, with a precision point (§4) |
| ਛਕਵਾਰੀ = bodily weakness (Harbans) | PDF36 | padarth `ਛਕਵਾਰੀ-ਬਹੁਤ ਕਮਜ਼ੋਰ`; arth `ਕੋਝੇ ਰੂਪ ਵਾਲੇ (ਕਮਜ਼ੋਰ)` | Confirmed |
| ਪ੍ਰਜੰਕ = couch; ਹਰਮ = house of practice | PDF36 | `ਪ੍ਰਜੰਕ-ਪਲੰਘ, ਸੇਜਾ`; `ਹਰਮ-ਘਰ`; arth `ਅਭਿਆਸ ਦਾ ਘਰ` | Confirmed |
| ਮਹਾਦੀਨ = extreme poverty | PDF35 | padarth `ਮਹਾਦੀਨ-ਬਹੁਤ ਗਰੀਬ`; arth `ਕਿਤੇ ਅਤੀ ਗਰੀਬ (ਕੰਗਾਲ) ਹੋ` | Confirmed |
| ਮਯੂਖ = honey | PDF35 | `ਮਯੂਖ-ਮਾਖਿਉਂ, ਸ਼ਹਿਦ` | Confirmed |
| ਮਹੀਅਲ: two local scopes | PDF25 / PDF26 | 25 padarth `ਮੱਧ, ਵਿਚਕਾਰ … ਪ੍ਰਿਥਵੀ, ਧਰਤੀ`, arth `ਮਹੀਅਲਿ (ਧਰਤੀ ਅਤੇ ਅਕਾਸ਼)`; 26 arth `ਜੱਲਾਂ, ਥੱਲਾਂ (ਭਾਵ ਸਭ) ਪ੍ਰਿਥਵੀ` | Both confirmed, correctly differentiated |
| ਅਬਿਗਾਮੀ = knowledge | PDF25 | `ਅਬਿਗਾਮੀ-ਯਥਾਰਥ ਗਿਆਨੀ` | Confirmed |
| Two ਰਤੀ senses | PDF40 | padarth gives two entries: `ਰਤੀ-ਪ੍ਰੀਤੀ। ਰਤੀ-ਇਕ ਰੱਤੀ ਦੇ।` | Confirmed |
| Severe judgment at 21 | PDF40 | `ਕੋਈ ਵੀ ਪਰਮਾਤਮਾ ਦੇ ਪਿਆਰ ਵਾਲਾ (ਮੱਤ) ਨਹੀਂ ਵੇਖਿਆ` | Confirmed |
| ਦਮ = restraint of senses; ਸਬਾਨ = all | PDF43 | `ਦਮ-ਇੰਦਰਿਆਂ ਦਾ ਦਮਨ ਕਰਨਾ`; `ਸਬਾਨ-ਸਾਰੇ ਹੀ`; arth `ਸਭ ਧਰਤੀਆਂ ਤੇ … ਅਸਮਾਨ … ਵੇਖ ਲਿਆ` | All confirmed |
| 25 as warrior claim + future | PDF44 | `(ਉਹ ਇਹ ਆਖਦੇ ਹੋਣ ਕਿ) … ਕਰ ਦੇਣਗੇ … ਚਲੇ ਜਾਣਗੇ` | Confirmed |
| 27 present-and-continuing | PDF45–46 | `ਜਪਦੇ ਹਨ ਅਤੇ ਜਪਦੇ ਰਹਿਣਗੇ`; `ਥਾਪੇ ਜਾਂਦੇ ਹਨ … ਥਾਪੇ ਜਾਣਗੇ`; `ਬਾਢਿ-ਵਧਦੀ ਹੈ`; `ਵਿਚਰਦੇ ਹਨ`; `ਚਬੇ ਜਾਂਦੇ ਹਨ ਤੇ ਚਬੇ ਜਾਣਗੇ` | Confirmed — decisive |
| 28 prospective rule, snare, release | PDF46–47 | `ਰਾਜ … ਕਰਨਗੇ`; `ਜਮ ਦੀ ਫਾਹੀ ਵਿੱਚ ਹੀ ਪੈਣਗੇ`; `ਮੁੜ ਕੇ ਸਰੀਰ ਨਹੀਂ ਧਾਰਨ ਕਰਨਗੇ` | Confirmed |
| ਮਾਨਵ ਇੰਦ੍ਰ grouping | PDF46–47 | `ਮਾਨਵ-ਮਨੁੱਖਾਂ ਦਾ ਰਾਜ (ਇੰਦ੍ਰ)`; `ਨਰਾਧਿਪ-ਮਨੁੱਖਾਂ ਦਾ ਰਾਜਾ` | Confirmed |
| ਭਛੱਯਾ; four quarters by words | PDF44–45 | `ਭਛੱਯਾ-ਖਾਣ ਵਾਲੇ, ਸਹਾਰਨ ਵਾਲੇ`; `ਗੱਲਾਂ ਨਾਲ ਹੀ ਚਾਰ ਚੱਕਾਂ (ਸਭ ਪ੍ਰਿਥਵੀ ਨੂੰ) ਜਿਤਣ ਵਾਲੇ ਹੋਣ` then `ਮੰਗਤੇ` | Confirmed |
| ਮਾਤੇ = ਮਸਤ | PDF41, 44, 45 | `ਮਾਤੇ-ਮਸਤੇ ਹੋਏ` (41, 44); `ਮਸਤ ਹਾਥੀਆਂ` (45) | Confirmed at all three |
| ਅੰਤ ਕੇ ਧਾਮ | PDF42 | `ਅੰਤ ਦੇ ਘਰ (ਭਾਵ ਜਮਪੁਰੀ)` | Confirmed |
| ਸੁਰਗੁਨ ≠ ਸਰਗੁਨ | PDF30 | `ਸੁਰਗੁਨ-ਦੈਵੀ ਗੁਣਾਂ … (ਬਹੁਤੇ ਪ੍ਰੇਮੀ 'ਸੁਰਗੁਨ' ਦੀ ਥਾਂ 'ਸਰਗੁਨ' ਪਾਠ ਕਰਦੇ ਹਨ ਜੋ ਕਿ ਠੀਕ ਨਹੀਂ ਹੈ)` | Confirmed, source more emphatic than the note |
| ਨਾਰ ਕੇ ਨਿਕੇਤ = water-dwellers | PDF33 | `ਨਾਰ-ਪਾਣੀ। ਨਿਕੇਤਿ-ਘਰ, ਭਾਵ ਜਲਵਾਸੀ` | Confirmed |
| ਲਾਖਨ = butter | PDF37 | `ਲਾਖਨ-ਮੱਖਣ`; arth `ਮੱਖਣ ਲੈਣ ਵਾਲੇ` | Confirmed |
| ਅਨਹਦ / ਅਨਾਹਦ / ਭਵਾਨੀ | PDF27 | `ਅਨਹਦ-ਹਦ ਬੰਨੇ ਤੋਂ ਰਹਿਤ`; `ਅਨਾਹਦ-ਕੰਠ ਮੂੰਹ … ਦੀ ਸਹਾਇਤਾ ਤੋਂ ਬਿਨਾ`; `ਭਵਾਨੀ-ਪ੍ਰਕ੍ਰਿਤਕ ਸ਼ਕਤੀ (ਮਾਇਆ)` | All confirmed |

## 3. Decisions — status for all 22

| # | Author decision | Status | Evidence |
|---|---|---|---|
| MAJOR-1 | Bowing retained, attribution added | **ORIGINAL_FINDING_NOT_CONFIRMED** | PDF48 states the action explicitly. The first pass reasoned from syntax and parallelism without the page. D1, Deep and the ਧਰਯੋ ਸਿਰ note are accurate; PA `ਮੱਥਾ ਟੇਕਦਾ` matches `ਮੱਥਾ ਟੇਕਿਆ`. |
| MAJOR-2 | D2 corrected to four categories + beauty | **RESOLVED** | PDF28 gives both elements and the four names, exactly as D2 and Deep now state. The earlier Detailed/Deep contradiction is gone. |
| MAJOR-3 | Blemished-moon retained, ਮਾਰਤ limit stated | **PARTLY_RESOLVED** | Blemish is attested (PDF36), so the "no word behind it" premise falls; the ਮਾਰਤ disclosure is now explicit and honest. One precision defect remains — see §4a. |
| MAJOR-4 | Future made visible; not made exclusively future | **RESOLVED** | PDF46 is decisive: Harbans Singh doubles present and future (`ਜਪਦੇ ਹਨ ਅਤੇ ਜਪਦੇ ਰਹਿਣਗੇ`) and leaves `ਬਾਢਿ` and `ਫਿਰੈਂ` present. The revised D1–D4 at 27 map onto that pattern clause by clause. 25 and 28 confirmed at PDF44 and 46–47. |
| MAJOR-5 | Poverty retained with attribution | **RESOLVED** (for ਮਹਾਦੀਨ) | PDF35 padarth and arth both give extreme poverty. Declining to assert the Islam reading without a witness is correct. A separate clause in the same paragraph needs attention — §4b. |
| MAJOR-6 | 201 citation lists narrowed | **RESOLVED** | Matrix read in full. `sardara-au-selected` now appears only at the opening, chhand-005, 014 and 017 — all inside its declared scope; the seven out-of-scope sections named in the first pass are clear. `narain-au-selected` only at 018; each Mahan Kosh record only on its own lexical claim; `project-savaiye-context` cited on no paragraph. |
| m1 | ਛਕਵਾਰੀ attribution placed inline | **RESOLVED** | Both witnesses verified and now distinguished rather than harmonised. |
| m2 | ਸਬਾਨ restored; ਜਮਾਨ as sky | **RESOLVED** | PDF43 padarth and arth. Correctly flagged that the sky sense comes from the arth, not a padarth entry. |
| m3 | Two local ਮਹੀਅਲ scopes | **RESOLVED** | PDF25 and PDF26 confirm the differing scopes; the earlier "wider world" overlap is gone. |
| m4 | ਅਬਿਗਾਮੀ credited | **RESOLVED** | PDF25. The next-line argument is now literary development, not lexical proof. |
| m5 | ਮਾਤੇ = ਮਸਤ at all three | **RESOLVED** | PDF41, 44, 45. EN parity restored at U1ML. |
| m6 | Four labels visible; grouping disclosed | **RESOLVED** | PDF46–47 confirms the different grouping; hedge removed; future restored. |
| m7 | "as though" removed at 26 D3 | **RESOLVED** | PDF45 attributes the conquest to the warriors' words with no hedge, reversing only at `ਮੰਗਤੇ`. The group correction (CG2, not EXW) is right. |
| m8 | 21 D3 as direct report | **RESOLVED** | PDF40. "sufficient" and "alone" correctly moved out of the Detailed layer. |
| m9 | Two ਰਤੀ senses local at 21 and 24 | **RESOLVED** | PDF40 padarth lists both; PDF43 arth gives love at 24. |
| m10 | 37 notes written | **RESOLVED** | Counted 8 / 12 / 17 = 37, all anchored and bilingual. |
| m11 | ਸੁਰਗੁਨ disclosure at 12–14 | **RESOLVED** | PDF30. The source explicitly rejects the ਸਰਗੁਨ reading. |
| m12 | "final abode" at Detailed | **RESOLVED** | PDF42 `ਅੰਤ ਦੇ ਘਰ (ਭਾਵ ਜਮਪੁਰੀ)`; the two levels now mirror the source's own structure. |
| m13 | ਭਛੱਯਾ restored | **RESOLVED** | PDF44 padarth, PDF45 arth. |
| m14 | ਦਮ kept as sense-restraint | **ORIGINAL_FINDING_NOT_CONFIRMED** | PDF43 defines it explicitly. The breath alternative was offered without a witness. |
| m15 | chhand-001 Deep parity | **RESOLVED** | EN and PA both now carry the full named source-selection explanation; no unpaired clause. |
| m16 | PA wording at 25 Deep | **RESOLVED** | `ਦਾਅਵੇ ਦੀ ਪੋਲ ਖੁੱਲ੍ਹਦੀ ਹੈ` is natural idiom and matches "is exposed". |

None **NOT_RESOLVED**; none **NOT_RECHECKED**.

## 4. Remaining material points, with remedies

**(a) EXW `chhand-017` — ZEFS word note and D1: "whole-phrase" is imprecise.** The page attaches the blemish to the headword **ਮਯੰਕ** (`ਮਯੰਕ-ਕਲੰਕ ਵਾਲਾ ਚੰਦਰਮਾ`), not to the pair. Saying "whole-phrase sense" slightly overstates what the source did and obscures that ਮਾਰਤ is simply absent from the gloss. Separately, at **PDF33** the same commentary glosses ਮਾਰਤ as **ਪਵਨ** in `ਮਾਰਤ ਅਹਾਰੀ` — an adjacent usage by the same witness that neither the pack nor the first pass records, and which is more relevant than the unverified sun/outshining guesses.

> **EN (note ZEFS | ਮਾਰਤ ਮਯੰਕ):** "Selected sense: the blemished moon, following Harbans Singh PDF36, where the padarth gives ਮਯੰਕ itself as the moon that bears a stain and the arth reads the pair as unblemished and blemished. ਮਾਰਤ carries no gloss on that page. At PDF33 the same commentary reads ਮਾਰਤ as ਪਵਨ, wind, in ਮਾਰਤ ਅਹਾਰੀ; that is an adjacent usage, not a settled parsing of this phrase. No sun or outshining interpretation is asserted."
> **PA:** "ਚੁਣਿਆ ਅਰਥ ਹਰਬੰਸ ਸਿੰਘ PDF36 ਅਨੁਸਾਰ ਦਾਗ ਵਾਲਾ ਚੰਦ ਹੈ; ਉੱਥੇ ਪਦ-ਅਰਥ ਮਯੰਕ ਨੂੰ ਹੀ ਕਲੰਕ ਵਾਲਾ ਚੰਦਰਮਾ ਕਹਿੰਦਾ ਹੈ ਅਤੇ ਅਰਥ ਜੋੜੇ ਨੂੰ ਕਲੰਕ-ਰਹਿਤ ਅਤੇ ਕਲੰਕਵਾਨ ਵਜੋਂ ਖੋਲ੍ਹਦਾ ਹੈ। ਉਸ ਪੰਨੇ ਉੱਤੇ ਮਾਰਤ ਦਾ ਕੋਈ ਪਦ-ਅਰਥ ਨਹੀਂ। PDF33 ਉੱਤੇ ਇਹੋ ਟੀਕਾ ਮਾਰਤ ਅਹਾਰੀ ਵਿੱਚ ਮਾਰਤ ਨੂੰ ਪਵਨ ਲੈਂਦਾ ਹੈ; ਇਹ ਨੇੜੇ ਦੀ ਵਰਤੋਂ ਹੈ, ਇਸ ਵਾਕਾਂਸ਼ ਦੀ ਪੱਕੀ ਵਿਉਤਪਤੀ ਨਹੀਂ। ਸੂਰਜ ਜਾਂ ਮਾਤ ਪਾਉਣ ਵਾਲੀ ਵਿਆਖਿਆ ਦਾ ਦਾਅਵਾ ਨਹੀਂ।"

**(b) EXW `chhand-016` D4 — ਦ੍ਰਬ ਕੇ ਅਧੀਨ runs against the cited page.** D4 (a changed paragraph) says "subjection to wealth" / "ਧਨ ਦੀ ਅਧੀਨਤਾ". PDF35 reads `ਕਿਤੇ ਮਾਇਆ ਦੇ ਅਧੀਨ ਕਰਨ ਵਾਲੇ (ਅਧੀਰਾਜ) ਹੋ` — one who brings wealth under subjection, and **ਅਧੀਰਾਜ** recurs at PDF47 as a ruler-class term. The printed Punjabi is capable of both directions, so I do not call the draft wrong; but the paragraph now names Harbans Singh for ਮਹਾਦੀਨ in the same breath, which implies his reading governs the whole clause when it may not.

> **EN (D4):** "Somewhere is the very poor or destitute state, elsewhere one bound up with wealth, skill in learning, the earth or the sun. ਮਹਾਦੀਨ follows Harbans Singh's explicit poverty gloss here; his wording for ਦ੍ਰਬ ਕੇ ਅਧੀਨ reads rather as one who holds wealth in subjection, and that difference is left open."
> **PA:** "ਕਿਤੇ ਅਤਿ ਗਰੀਬ ਜਾਂ ਕੰਗਾਲ ਹਾਲਤ ਹੈ, ਕਿਤੇ ਧਨ ਨਾਲ ਬੱਝੀ ਹਾਲਤ, ਵਿਦਿਆ ਦੀ ਨਿਪੁੰਨਤਾ, ਧਰਤੀ ਜਾਂ ਸੂਰਜ ਹੈ। ਮਹਾਦੀਨ ਲਈ ਹਰਬੰਸ ਸਿੰਘ ਦਾ ਸਪਸ਼ਟ ਅਤਿ ਗਰੀਬੀ ਵਾਲਾ ਅਰਥ ਲਿਆ ਹੈ; ਦ੍ਰਬ ਕੇ ਅਧੀਨ ਲਈ ਉਨ੍ਹਾਂ ਦੇ ਸ਼ਬਦ ਧਨ ਨੂੰ ਅਧੀਨ ਕਰਨ ਵਾਲੇ ਵੱਲ ਜਾਂਦੇ ਹਨ, ਅਤੇ ਇਹ ਫ਼ਰਕ ਖੁੱਲ੍ਹਾ ਛੱਡਿਆ ਹੈ।"

**Optional, not blockers.** At 25 D1 and 26 D1–D3 the commentary's concessive frame (`… ਵਾਲੇ ਹੋਣ`, "even granting they are…") is flattened to flat assertion; Deep at 25 carries it, Deep at 26 is unchanged. Also noted to the draft's credit: PDF48 assigns `(ਹਿੰਦੂ)` and `(ਮੁਸਲਮਾਨ)` to the two direction clauses of chhand-030, and the draft does not import those community labels — consistent with its own stated caution.

## 5. Limits

- **Pages not inspected as images:** PDF 23–24, 29, 31–32, 34, 38–39. Claims resting on them (the copy/scribe distinction at 23; ਸੁਰਗੁਨ at 31–33 beyond the PDF30 and PDF33 pages I read; chhand-021 context at 39) are accepted on the author's page map, not independently verified by me.
- **BEFORE text** not read in full (§1). **No SHA256 recomputed.** **Sardara Singh and Narain Singh PDFs not fetched**; the ਲਾਖਨ=ਮੱਖਣ attribution is verified in Harbans Singh at PDF37 but not in Narain Singh. **Punjabi.com entries not re-retrieved**; Mahan Kosh claims are accepted as the pack records them, except where Harbans Singh independently agrees.
- **Copying check materially limited.** The images are page scans; I did not run any similarity comparison. I can say the pack contains no verbatim reproduction of the commentary's running arth — the teaching paragraphs paraphrase and attribute — but I cannot positively certify non-copying.
- **Unchanged teaching retains first-pass scope limits.** I rechecked changes, notes and citations only.
- Several claude.ai connectors in this environment require authorisation and were unavailable; none was needed.

## 6. Status

**MODEL_EDITORIAL_RECHECK_OF_CHANGES_ONLY.** This is not a fresh full review and gives no approval of any kind.

- **Qualified Gurbani and Punjabi review: PENDING.** Every reading above, including my two proposed Punjabi remedies, requires a qualified reviewer before use.
- **Rights review: PENDING.**
- **publication: false.** No approval field was read, written or changed; no file, command, merge or publication action was taken.

Nineteen of the 22 decisions are resolved on direct primary evidence, two of them by showing the first pass was wrong, and one is partly resolved with a wording fix. The remaining material items are the two in §4; neither is a scripture-meaning error.
