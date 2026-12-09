I have completed the assigned third bounded recheck. Report follows.

---

# Independent model recheck — R2 (third pass) — Akal Ustat 31–90

**Reviewer:** Claude, independent model reviewer. Author is ChatGPT. **Model-level editorial recheck only.** Read-only: I wrote nothing, altered nothing, admitted nothing, approved nothing. `independentEditorial`, `qualifiedGurbani`, `qualifiedPunjabi` all remain **PENDING**; `publicationAllowed` remains **false**.

---

## 1. Actual coverage this pass

**Read in full to EOF:**
- `claude-akal-ustat-31-90-focused-findings.md` — 119 lines, EOF (my own second-pass report, re-read as the input of record).
- `claude-akal-ustat-31-90-r2-revision-pack.txt` — 134 lines, EOF. All 11 before/after fields present and read.
- `claude-akal-ustat-31-90-r2-author-response.json` — 371 lines, EOF. `sourceChecks`, `sourceLimits`, `findings` (M3, N5, P1–P4, Q1), `changes` (11), `canonicalOutputs`, `manuscript`, `verification`, `gates`, `limits`. **No truncation occurred in any read.**

**Manuscript `review/dasam-akal-ustat-continuation.md` — bounded, not re-read in full.** Regions opened: 735–794 (3XH §39 with neighbours 38/40), 1360–1394 (3XH source declarations + group boundary), 2786–2815 (HS6 pinned-original block head), 3062–3105 (pinned rows TJFA/QG89/QQAZ/HW25/ESF4/3HMJ…), 3920–3974 (HS6 §88 complete with §87 tail and §89 head), 4208–4280 (word notes ਅਭੂਤ ਭੂਤ / ਅਛ ਵਛ / ਜਕ / ਸੋਧ, reflection, all HS6 source declarations, EOF). **I did not re-read the ~3,600 lines outside these windows.** Those were covered in passes 1 and 2; the renderer changed between passes, so my statement that untouched passages are unchanged rests on the project's rebuild claim, not on my re-reading.

**Source images opened and visually read this pass:** `sardara-88-source-crop.png`, `sardara-singh-akal-ustat-pages/page-024.png` (full spread, printed 44–45), `sardara-singh-akal-ustat-pages/page-016.png` (full spread, printed 28–29). **Not opened this pass:** the crop receipt JSON (hash-matched in pass 2; not re-verified now), any Harbans page, any other Sardara page.

**Not verified by me, and not claimed:** no SHA-256 computed or compared; `3XH.json` / `PHY.json` / `HS6.json` not opened; `review/claude-akal-ustat-31-90-r2-revision-parity.json` not read; the "243 rows / 822 strings", strict-validation, hash-header and inspection-timestamp parity results are **author- and project-supplied**, and the statement that the R2 renderer reproduces the canonical objects is outside what I checked.

---

## 2. The two changes requiring independent recheck

### N5 — chhand 39, the gods-and-goddesses clause: **removal verified correct**

Read directly on `page-016.png`, printed 28, Chhand 39 (॥੯॥੩੯॥):

- Padarth: `ਸਿੰਧ-ਸਮੁੰਦਰ, ਬਿੰਧ-ਪਰਬਤ, ਨਗਿੰਦ੍ਰ-ਵੱਡੇ ਪਰਬਤ, ਮੱਛ-…, ਕੱਛ-…, ਫਨਿੰਦ੍ਰ-ਸ਼ੇਸ਼ਨਾਗ, **ਦੇਵਿ-ਦੇਵੀਆਂ**, ਕੁਮਾਰਿ-ਬ੍ਰਹਮਾ ਦੇ ਪੁੱਤਰ ।`
- Arth: `…ਅਨੇਕਾਂ ਹੀ **ਦੇਵੀਆਂ** ਅਤੇ ਬ੍ਰਹਮਾ ਦੇ ਪੁੱਤਰ ਆਦਿ ਰਚੇ ਹਨ…`

`ਦੇਵਿ-ਦੇਵੀਆਂ` is a lemma-and-gloss pair in the same pattern as every other entry in that list, and the running arth says goddesses only. Sardara Singh does **not** say "gods and goddesses." The clause was mine in error, I withdrew it in pass 2, and its deletion is correct. Manuscript 765 (en) / 767 (pa) now read with the clause gone and the correct Harbans attribution retained. **Verified against the named source; en/pa parity holds.** No new claim about Sardara was substituted in its place — the sentence now names only Harbans, which is what is supported there.

### M3 — chhand 88: **withdrawal is correct handling; the textual question is visibly open**

On the exact high-resolution crop **and** on the full `page-024.png` spread (printed 45), what I read is unchanged from pass 2: stanza `ਕੇਤੇ ਅੱਛ ਵੱਛ ਹੁਇ, ਸਪੱਛ ਉਡ ਜਾਹਿੰਗੇ ।`, padarth `…ਭੱਛ-ਖਾ ਜਾਣਾ, ਅੱਛ-ਅੱਛੇ, ਵੱਛ-ਬੱਚੇ, ਸਪੱਛ-ਖੰਭਾਂ ਵਾਲੇ…`. **This remains a model reading of a scan. The author and root read ਅੰਡ/ਅੰਡੇ from the same pixels. I cannot settle that, and I do not assert consensus.**

What the full spread does establish, and what both parties read the same way, is the complete running arth: `ਕਿਤਨੇ ਹੀ ਕੱਛੂ ਅਤੇ ਵੱਡੀਆਂ ਮੱਛੀਆਂ ਹਨ ਜੋ ਕਿ ਇਕ ਦੂਜੇ ਨੂੰ ਖਾ ਜਾਂਦੀਆਂ ਹਨ। **ਕਿਤੇ ਪੰਛੀਆਂ ਦੇ ਬੱਚੇ ਤਕੜੇ ਹੋ ਕੇ ਖੰਭਾਂ ਨਾਲ ਉਡ ਜਾਣਗੇ।** ਕਿਤਨੇ ਹੀ ਖੰਭਾਂ ਵਾਲੇ ਤਕੜੇ ਪੰਛੀਆਂ ਨੂੰ ਅਕਾਸ਼ ਵਿੱਚ ਦੂਜੇ ਪੰਛੀਆਂ ਦੁਆਰਾ ਖਾਧਾ ਜਾਂਦਾ ਹੈ। ਕਿੰਨੇ ਹੀ ਪੰਛੀ ਪੈਦਾ ਹੁੰਦੇ ਹੀ ਖਾ ਲਏ ਜਾਂਦੇ ਹਨ। …ਕਾਲ ਰਾਹੀਂ ਬਣਾਏ ਜਾਂਦੇ ਹਨ ਤੇ ਫਿਰ ਕਾਲ ਹੀ ਉਨਾਂ ਨੂੰ ਚਬਾ ਜਾਂਦਾ ਹੈ…`

Assessed against that:

| Current text | Verdict |
|---|---|
| Detailed/0 en+pa — "Sardara Singh's running explanation describes young birds becoming strong and flying with wings" | **Supported verbatim** by the arth clause above, including *ਤਕੜੇ* → "becoming strong" and *ਖੰਭਾਂ ਨਾਲ* → "with wings." |
| Deep/0 en+pa — "The birds' movement belongs to the wider sequence of birth, feeding and disappearance" | **Supported**; the arth's own progression is born → eaten → made and chewed by Kaal. Asserts nothing about the headword. |
| Word note ਅਛ ਵਛ en+pa — running explanation only, plus "the exact headword in the available Sardara scan needs confirmation by a qualified reader; no alternate printed reading is treated as established here" | **Correct.** States only what is visible and refers the open question outward. |
| `sardara-24` locator — "The scan headword has conflicting model readings, ਅੰਡ versus ਅੱਛ; the prior author claim of a confirmed textual variant is withdrawn pending a qualified reader's inspection. No alternative to pinned ਅਛ ਵਛ is established by this lesson." | **Correct and appropriately placed.** It records the disagreement without resolving it, and it does not adopt my reading. |

**Answer to the question put to me: yes.** Current teaching is narrowed to what is actually visible in the named print, the asserted variant is gone from all six learner-facing strings in both languages, and the textual question is left explicitly unresolved and routed to a qualified human. The author did **not** adopt my glyph reading as proof — the locator names both readings as conflicting model readings, which is the correct epistemic position and is what the evidence supports. The earlier claim and the disagreement survive in the historical response rather than being rewritten; that is right.

**Pinned original verified unchanged.** Manuscript line 3069, row QG89, source order 70: `ਕੇਤੇ ਕਛ ਮਛ, ਕੇਤੇ ਉਨ ਕਉ ਕਰਤ ਭਛ; ਕੇਤੇ ਅਛ ਵਛ, ਹੁਇ ਸਪਛ ਉਡ ਜਾਹਿਂਗੇ ॥` — `ਅਛ ਵਛ` intact. Neighbouring QQAZ (3073) and ESF4 (3081) also intact. No emendation of scripture anywhere in the changed text.

**All 11 changed fields confirmed present as rendered:** 765, 767, 1386 (3XH); 3939, 3941, 3965, 3967, 4219, 4221, 4276 locator, 4276 timestamp (HS6). Both `inspectedAt` values read `2026-11-29T21:56:19.000Z`. I did not open PHY's regions and make no independent statement that PHY is unchanged.

---

## 3. Material errors

**None remaining in the teaching content of the changed passages.** Both R2 corrections resolve what I raised in §3.1 and §3.2 of the focused findings, and neither introduces a new source claim. I have no further material finding against the eleven changed fields.

**One minor manuscript-visible defect, introduced by this pass:** the new `sardara-24` locator text at line 4276 has digit-space elision — "final85 arth, full86–88 and beginning89", "At86", "At88". The R1 text it replaced read "final 85 arth, full 86–88 and beginning 89" with spaces, so this is a regression in rendered manuscript text, visible from the pack's own before/after (pack lines 119 vs 122). The same defect exists at line 4278 in `sardara-25` ("No teaching beyond90 is admitted"), which predates R2 and which I did not catch earlier. Cosmetic, affects no claim, but it is in the manuscript rather than only in evidence files, and the same elision pattern runs through the R2 pack and response prose ("printed28", "the68", "The82").

---

## 4. Held textual uncertainty (not model-resolvable)

**Chhand 88 printed headword in the Sardara Singh steek.** Open. Two models read the same crop differently; nothing in this pass changes that, and model confidence cannot settle it. It is correctly held open in the locator and the word note, and no teaching now depends on it.

One observation I offer the qualified reader as neutral context, **not** as a resolution and **not** as a condition of anything: the two readings are not symmetric in the evidence both parties agree on. The running arth, read identically by author, root and me, contains no mention of eggs anywhere; and the padarth list follows stanza order, placing the disputed entry between `ਭੱਛ` and `ਸਪੱਛ`, i.e. at line 2's `ਅਛ ਵਛ`, where line 3 of the same stanza independently carries `ਅਛ ਪਛ` in the pinned text. A qualified reader with the printed book may find it useful that the arth is eggless; the locator currently does not record that, and recording it would be a factual addition both parties already accept. **Optional.** Omitting it is also defensible, and I am not asking for it.

---

## 5. EN/PA parity

Parity holds across all eleven fields. The removed clause is gone in both languages (765/767); the M3 narrowing is matched sentence-for-sentence in both (3939/3941, 3965/3967, 4219/4221), including the qualified-reader referral in the word note. The Punjabi word note adds `ਉਨ੍ਹਾਂ ਦੇ` where the English has "their"; that is a small improvement, not a divergence. **My reading of the Punjabi is a model reading and does not stand in for the qualified Punjabi gate.**

---

## 6. Optional style and qualified-human questions

1. **Style, Detailed/0 at 3939/3941.** The learner-facing Detailed paragraph now ends with a negative disclaimer ("recorded without asserting a different printed reading…"), while the Deep paragraph drops the meta entirely. The disclaimer keeps the caution visible but reads as apparatus inside teaching prose; the word note and locator already carry it. A qualified editor may prefer it only there. Either choice is defensible — this is not an error.
2. **P1 (printed 78 `ਦਲੀਸਤ` vs pinned `ਦਿਲੀਸਰ`), P3 (printed-55 padarth unchecked), P4 (82 boundary)** — recorded, not rechecked in R2. Appropriate; none was rechecked by me this pass either, so all three remain exactly as recorded.
3. **P2 (Sardara's `ਭੰਭੁਲ ਫੁੱਲ`)** — NOT_ADOPTED is a legitimate authorial call, not an accuracy defect.
4. **Q1 — authorship/context for Akal Ustat.** Still owed a deliberate editorial decision. Not model-approvable.
5. **Chhand 71 `ਹੀਜ` terminology** in both languages — qualified Gurbani and Punjabi gates.
6. **Chhand 88 headword** — qualified reader with the printed book, per §4.

---

## 7. Status

The two changes this pass do what they claim: the unsupported Sardara clause at chhand 39 is deleted in both languages and the deletion is verified against printed 28; the asserted `ਅੰਡ` variant at chhand 88 is withdrawn from all teaching and from the source locator, the remaining statements match the printed running arth exactly, the pinned `ਅਛ ਵਛ` is untouched, and the unresolved scan question is stated as unresolved and referred outward without either model's reading being treated as proof. I find **no remaining material error** in the eleven changed fields; the only defect is the cosmetic digit-spacing regression in the `sardara-24` locator.

Nothing here is admission, merge, deployment, publication, or human approval, and nothing here lifts any gate. `independentEditorial` **PENDING**, `qualifiedGurbani` **PENDING**, `qualifiedPunjabi` **PENDING**, `publicationAllowed` **false**. No hash, timestamp or canonical-JSON parity is verified or asserted by me.
