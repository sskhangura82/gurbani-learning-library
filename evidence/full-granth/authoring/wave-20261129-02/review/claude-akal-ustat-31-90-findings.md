I have completed the assigned reading. Report follows.

---

# Independent model editorial review — Akal Ustat cumulative Chhands 31–90 (3XH / PHY / HS6)

**Reviewer role:** Claude, independent model reviewer. Author is ChatGPT. This is a **model-level editorial review only**. It is **not** admission, merge, deployment, publication, or human/qualified approval. Independent formal editorial, qualified Gurbani and qualified Punjabi gates all remain **PENDING**; `publicationAllowed` remains **false**.

---

## 1. Exact coverage — what I actually read

**Manuscript (complete, to EOF).** `review/dasam-akal-ustat-continuation.md`, read in bounded ranges: 1–400, 400–800, 800–1200, 1200–1600, 1600–2000, 2000–2400, 2400–2800, 2800–3200, 3200–3430, 3430–3660, 3660–3890, 3890–4120, 4119–4279 (EOF at line 4279). Contiguous, no gap. One range (3200–3600) was rejected by the reader for exceeding a token cap and was re-read as two smaller ranges; nothing was skipped.

Within it I read, for all three groups: all 243 original rows (3XH: YGRV + 80; PHY: 01LM + 80; HS6: W1DL + 80), all 63 sections (3 headings + 60 chhands), every **Simple / Detailed / Deep Study** record in **both en and pa** (369 bilingual records = 738 language paragraphs), all **39 word notes** (3XH 8, PHY 9, HS6 22), all **3 reflections**, and all source-and-inspection declaration blocks. Counts as I tallied them match the receipt (20×6 + 3 = 123 bilingual records per group).

**Receipt.** `research/dasam-akal-ustat-continuation-receipt.json`, read in full (2168 lines, two ranges): scope, chhand→PDF/printed page map for all 60 chhands, sourceInspection, all 22 `interpretiveDecisions`, validation, manuscriptParity, artifacts.

**Primary (visual).** All **32** page images `page-049.png` … `page-080.png` (printed 44–75) read visually, including stanza text, *padarth*, running *arth*, cross-page continuations, and footnotes (e.g. the Tomar-metre footnote on printed 44; the Duryodhana/48-kos footnote with "ਪੰਨਾ 692" on printed 63). Page 80 (printed 75) also shows Bhujang Prayat 91–93, outside this cohort.

**Secondary (visual).** All **8** Sardara Singh spreads: `page-016, 017, 018, 020, 021, 023, 024, 025.png` (printed 28–33, 36–39, 42–47), read as complete spreads.

**Lexical.** Fetched and read: `ਮੋਨਦੀ` (Mahan Kosh), `ਮਦਾਰ` (Mahan Kosh, 10 numbered senses + separately displayed Bhai Maya Singh entry), `ਦਾਰਾ` (Mahan Kosh senses 4 and 5).

**Not available / not done — disclosed:**
- `punjabipedia.org/topic.aspx?txt=ਇਮਾਮਸਾਫੀ` **failed twice** (initial attempt and one retry), error `connect ECONNREFUSED 127.0.0.1:443`. I therefore **could not independently verify the Mahan Kosh ਇਮਾਮਸਾਫੀ entry**. (The substance of the claim is independently corroborated by Sardara Singh, printed 43 — see §2.)
- I **did not compute any SHA-256**. No hashing tool was used; I make no statement about whether any recorded hash matches.
- I did not open the two PDFs directly; I read the supplied rasterised page images only.
- I could not verify the pinned rows against the Shabad OS database itself (not available locally). "Original rows preserved" below means internally consistent and unaltered across the manuscript, not verified against the upstream provider.
- Sardara coverage is the 8 specified spreads only; chhands 31–36 and 50–55 have no Sardara witness in what I read.

---

## 2. Verified-as-accurate source claims (spot list, all confirmed against the images I read)

These priority items check out exactly as the draft states:

| Item | Verified at |
|---|---|
| 33 — padarth separates ਕਲ (ਕਲਪਨਾ) / ਕਾਲ (ਸਮਾਂ); running *arth* compresses to "ਕਲਪਨਾ ਦੇ ਨਾਸ਼" | Harbans printed 45 |
| 42 — Harbans ਉਰਧ = "ਖੜੇ ਹੋ ਕੇ"; Sardara ਉਰਧ = "ਉਲਟਾ … ਪੁੱਠੇ ਲਟਕ ਕੇ" | printed 48 / Sardara printed 29 |
| 47 — Harbans ਅਕਰਮ = "ਨਾ ਕੀਤੇ ਜਾਣ ਵਾਲੇ ਕਰਮ"; Sardara = "ਕਰਮ ਤੋਂ ਰਹਿਤ" | printed 50 / Sardara printed 30 |
| 55 — Harbans ਅਪਾਲ = "ਪਾਲਣ ਤੋਂ ਰਹਿਤ (ਪਾਲਨਾ ਕਰਨ ਵਾਲਾ ਹੈ)"; Sardara = "ਹੱਦ ਤੋਂ ਪਰੇ", with the time-clause attached to *akal* not *apal* | printed 53 / Sardara printed 31 |
| 57 — Harbans ਅਜਾਤਿ/ਅਪਾਤਿ = birth/death; Sardara = "ਜਾਤ ਰਹਿਤ / ਕੁਲ ਜਾਂ ਗੋਤ ਰਹਿਤ" | printed 53 / Sardara printed 32 |
| 58 — ਅਕਰਮ = "ਕਰਮਾਂ ਤੋਂ ਰਹਿਤ" in both | printed 53 / Sardara printed 32 |
| 62 — Harbans ਤਪੋ = ਤਪ; Sardara ਤਪੋ = "ਸੇਵਾ ਕਰਨੀ"; ਥਪੋ = ਪੂਜੋ in both | printed 54 / Sardara printed 33 |
| 66 — ਮਕੀਂ/ਮਕਾਂ = inhabitant/dwelling in both | printed 55 / Sardara printed 33 |
| 71 — ਗਿਦੂਆ = ਬਿਜੂ (badger) | printed 56 |
| 73 — ਭੂਚਰੀ = ਦੀਮਕ/ਸਿਉਂਕ; ਗੀਂਗੋਰੀ/ਗੰਗੋਰੀ = water-strider ("ਜਲ ਜੁਲਾਹਾ") | printed 58 / Sardara printed 36 |
| 74 — ਤੇਂਦੂਆ = thread-entangling water creature; ਅਟੇਰੂ = long-legged spider; **Harbans ਰਿਖੀਕੇਸ = sense-master mahant vs Sardara = "ਰਿਸ਼ੀਆਂ ਦੇ ਵੱਡੇ ਰਿਸ਼ੀ"** | printed 59 / Sardara printed 36 |
| 75 — **Harbans ਅਧੋ ਮੁਖ = "ਉਪਰ ਵੱਲ ਮੂੰਹ"; Sardara = "ਮੂੰਧੇ ਮੂੰਹ … ਪੁੱਠੇ ਲਟਕ ਕੇ"** — the draft's rejection of the Harbans gloss while preserving the pinned wording is correctly grounded | printed 60 / Sardara printed 37 |
| 77 — ਮੋਨਦੀ = "ਮੁਆਵਨਦੀਨ, ਧਰਮ ਦਾ ਰਾਖਾ"; ਮਦਾਰ = "ਸੈਨਾਪਤੀ" | printed 62; Mahan Kosh ਮੋਨਦੀ ("ਧਰਮ ਦਾ ਸਹਾਇਕ"), ਮਦਾਰ sense 7 "ਫ਼ੌਜ ਦੇ ਸਰਦਾਰ. ਸੈਨਾਪਤਿ" illustrated by "ਮੋਨਦੀ ਮਦਾਰ ਕੇਤੇ"; Bhai Maya Singh's saint sense shown separately and correctly **not** substituted |
| 78 — ਦਾਰਾ = Persian king (Harbans "ਫ਼ਾਰਸ ਦਾ ਬਾਦਸ਼ਾਹ"); Mahan Kosh sense 4 Darius quotes this Akal line, sense 5 separately names Dara Shikoh; no Delhi-rule claim invented | printed 63; Mahan Kosh ਦਾਰਾ |
| 79 — ਤੋਪਚੀ = "ਤੋਪ ਚਲਾਉਣ ਵਾਲਾ"; ਦਾਮਨਾ = "ਫੰਦੇ ਵਿੱਚ ਫਸਾਉਣਾ"; ਅਥਿਤੀਸ = "ਕਰਤਾਰ" | printed 64 |
| 80 — ਜੋਕ = blood-sucking leech | printed 65 |
| 81 — **ਮਹਾਂਦਾਨ = "ਵੱਡਾ ਦਾਨੀ, ਅਕਾਲ ਪੁਰਖ"**, arth "ਅਕਾਲ ਪੁਰਖ ਵਿੱਚ ਲੀਨ ਨਹੀਂ ਹੋਇਆ ਜਾ ਸਕਦਾ" | printed 66 |
| 84 — ਪੂਦਨਾ = bird whose cry resembles "ਤੂੰਹੀ ਤੂੰਹੀ"; ਅਨਲ = sky-bird; widow/sati conditional | printed 69 / Sardara printed 42 |
| 85 — **Harbans's padarth is locally confused (ਤੁਰਕ = ਸ਼ੀਆ, ਰਾਫਿਜ਼ੀ = ਸੁੰਨੀ ਪ੍ਰਚਾਰਕ, ਇਮਾਮ = ਪੈਦਾਇਸ਼) while his running arth gives Hindu/Muslim/Shia/Sunni; Sardara's padarth gives ਰਾਫਿਜੀ = ਸ਼ੀਆ, ਇਮਾਮਸਾਫੀ = ਸੁੰਨੀ ਪ੍ਰਧਾਨ** — the draft's handling is exactly right, and Sardara independently supplies what I could not fetch from Punjabipedia | printed 69–70 / Sardara printed 43 |
| 86 — **Harbans's running arth substitutes "ਦੰਦ" (teeth) for the original's ears and expands to "ਪੰਜ ਤੱਤਾਂ"**; the pinned row's ears and four materials are correctly preserved | printed 71 |
| 87 — Harbans ਨਦ = ਸਮੁੰਦਰ; Sardara = ਨਦੀ; ਅਭੂਤ/ਭੂਤ = ਜੜ੍ਹ/ਚੇਤੰਨ | printed 72 / Sardara printed 45 |
| 88 — ਤੇਜ/ਅਤੇਜ = ਪ੍ਰਕਾਸ਼/ਹਨੇਰਾ; ਕਾਲ = "ਪਰਮ ਸ਼ਕਤੀ" | printed 72–73 |
| 89 — ਜਕ = "ਅਗਨੀ ਦਾ ਭਾਂਬੜ" | printed 73 |
| 90 — ਸੋਧਿ = "ਸ਼ੁੱਧ, ਪਵਿੱਤਰਤਾ"; chhand 90 closes these Kabits only, with ਭੁਜੰਗ ਪ੍ਰਯਾਤ 91 following | printed 74–75 |

Structure, preservation and tone also check out: all 243 original rows appear once, in order, unaltered, with source-order and provider-page labels; no original row is paraphrased in place of being quoted; difficult imagery (pig/filth, the eunuch comparison, sati, the Kashi saw-rite, grave and shrine practices, predation) is preserved rather than sanitised, each with an explicit framing caution; conditional ("if X alone sufficed…") logic is consistently reproduced rather than flattened into endorsement.

---

## 3. Material semantic findings

### M1 — Chhand 32: the claimed Harbans *anachhij* variant does not exist (strongest finding)

**Locations:** manuscript line **457** (en) / **459** (pa) — Chhand 32 Deep Study; word note **ਅਨਭਿਜ**, lines **1303** (en) / **1305** (pa); reference lists citing `h-35` at lines 427, 435, 441, 447, 453, 461; receipt `interpretiveDecisions` entry for chhands [32, 35].

The draft states: *"Harbans Singh's printed Chhand 32 has anachhij, 'undiminished', where the pinned edition has anabhij. His Chhand 35 explains anabhij as unaffected; that supplies the lexical sense used here without altering the original."*

Harbans Singh, PDF page 49 / printed 44, prints Chhand 32 line 1 as **ਅਨਭਿੱਜ ਰੂਪ ਦੁਰੰਤ ॥** and glosses it in the Chhand 32 padarth itself: **"ਅਨਭਿੱਜ-ਭਿੱਜਣ ਤੋਂ ਰਹਿਤ।"** The word **ਅਨਛਿੱਜ** occurs on the same page at **Chhand 31** line 4 ("ਅਨਛਿੱਜ ਤੇਜ ਉਦਾਰ ॥੧॥੩੧॥", padarth "ਅਨਛਿੱਜ-ਛਿੱਜਣ ਤੋਂ ਰਹਿਤ, ਅਨਾਸ਼") — where the pinned edition also reads ਅਨਛਿਜ.

So: (a) there is **no witness difference at Chhand 32**; (b) the sense did **not** need importing from Chhand 35, since Harbans glosses it locally at 32; (c) the appearance of a variant looks like Chhand 31's word being mislocated to 32. Chhand 35's padarth (printed 46) does read "ਅਨਭਿੱਜ-ਨਾ ਭਿਜਣ ਵਾਲਾ", so the *meaning* used is sound — but the stated source-critical apparatus around it is not. Because the draft's credibility rests on exactly this kind of attributed witness reporting, this should be corrected in the manuscript, the word note, and the receipt's interpretive decision before any gate review.

### M2 — Chhand 86: Sardara Singh's running *arth* also says five elements

**Locations:** manuscript lines **3859/3861** (Detailed, row 3S5A) and **3873/3875** (Deep Study).

The draft contrasts Harbans ("substitutes teeth and expands to five elements") with *"Sardara Singh's explanation follows ears and the four listed materials."* Sardara, printed 44, does keep **ears** (his printed line reads "ਏਕੈ ਨੈਨ ਏਕੈ ਕਾਨ…", padarth ਖਾਕ-ਮਿੱਟੀ, ਬਾਦ-ਹਵਾ, ਆਤਿਸ-ਅਗਨੀ, ਆਬ-ਪਾਣੀ) — but his **running arth** reads **"ਕਿਉਂਕਿ ਸਾਰੇ ਪੰਜਾ ਤੱਤਾਂ ਮਿੱਟੀ, ਹਵਾ ਤੇ ਅਗਨੀ ਤੇ ਪਾਣੀ ਆਦਿ ਤੋਂ ਬਣੇ ਹਨ"** — i.e. he too says *five* elements while naming four plus "ਆਦਿ". The draft's own padarth-vs-running-arth distinction (applied carefully at Chhand 33 and to Harbans at 86) should be applied to Sardara here. As written, the sentence overstates Sardara's agreement on the number four.

### M3 — Chhand 88: the Sardara "aṇḍ vachh" witness claim is not what I found, and its transliteration is defective

**Locations:** manuscript lines **3939/3941** (Detailed, row QG89); word note **ਅਛ ਵਛ**, lines **4219/4221**; source declaration `sardara-24`, line 4276; receipt interpretive decision for chhand 88.

Two separate problems.

1. **Witness.** On Sardara spread 24 (printed 45) the printed Chhand 88 line reads, as far as the scan allows me to judge, **"ਕੇਤੇ ਅੱਛ ਵੱਛ ਹੁਇ, ਸਪੱਛ ਉਡ ਜਾਹਿੰਗੇ"** with padarth "ਅੱਛ-… , ਵੱਛ-ਬੱਚੇ, ਸਪੱਛ-ਖੰਭਾਂ ਵਾਲੇ" and arth "ਕਿਤੇ ਪੰਛੀਆਂ ਦੇ ਬੱਚੇ ਤਕੜੇ ਹੋ ਕੇ ਖੰਭਾਂ ਨਾਲ ਉਡ ਜਾਣਗੇ।" I found his **bird-young explanation confirmed**, but I did **not** find an "ਅੰਡ ਵਛ" print at the cited location. I flag this as *unverified at the cited page*, not as definitively false: the relevant characters are small in this scan, and I may be misreading ਅੰਡ as ਅੱਛ. Either the claim needs a re-check with a higher-resolution crop, or the sentence should be narrowed to what is certain (Sardara explains bird young).
2. **Transliteration.** The English reads *"Sardara Singh's printed text has **and vachh**"* — which an English reader will parse as the conjunction "and". The Punjabi has ਅੰਡ ਵਛ. If the claim survives re-check, write it as *aṇḍ vachh* (egg-young) in English. Same defect in the word note at line 4219.

### M4 — Chhand 79: the "face upward" posture contradicts the only cited source, and weakens the stanza's own argument

**Locations:** manuscript lines **3537** (en) / **3539** (pa), Detailed for row ASUE.

The draft reads ਉਰਧ ਮੁਖ as *"An ill person lies **face upward**"* / "ਰੋਗੀ **ਮੂੰਹ ਉੱਪਰ** ਕਰਕੇ ਪਿਆ ਹੈ". Harbans, printed 64, glosses **"ਉਰਧ-ਮੂਧੇ ਮੂੰਹ"** and his running arth (printed 65) reads **"ਕੀ ਹੋਇਆ ਜੇ ਰੋਗੀ ਮੂਧੇ ਮੂੰਹ ਕਰਕੇ ਪਿਆ ਰਿਹਾ (ਪਰ) ਮਨ ਕਰਕੇ … ਆਦਿ ਈਸ਼ਵਰ ਨੂੰ ਸੀਸ ਨਹੀਂ ਨਿਵਾਇਆ"** — i.e. **prone, face-down**. No Sardara source is cited for Chhand 79.

I am not asserting that the draft's reading is wrong as a lexical matter (ūrdhva-mukha conventionally means upward-facing, and Harbans is demonstrably idiosyncratic on this axis — compare his *upward* gloss of ਅਧੋ ਮੁਖ at 75). But two things follow:
- The stanza's argument requires a posture that **resembles a prostration** (it sits between the cannoneer's sijda-like bend and the wrestler's daṇḍ, against "ਅਸਟਾਂਗ ਡੰਡੌਤ"). A face-down posture carries that logic; face-up does not.
- The draft made Harbans's inverted gloss a headline disclosure at Chhand 75 and a word note. Here it silently departs from the same commentator on the same axis. Whichever posture is finally chosen, the divergence must be **disclosed and attributed** to meet the draft's own standard.

### M5 — Chhand 78: Sardara's divergent readings of ਦਾਰਾ and ਦਿਲੀਸਰ are not recorded

**Locations:** manuscript lines **3497/3499** (Detailed, row 5VKK) and **3505/3507** (Deep Study); the paragraph cites `sardara-21`.

The draft writes *"Dara, Delhi's sovereign type and the proud Duryodhana…"* and attributes the Persian-king identification to Harbans and Mahan Kosh. Sardara Singh, printed 39, gives materially different glosses: **ਦਾਰਾ = "ਈਰਾਨ ਦੀ ਸੈਨਾ ਦਾ ਸੈਨਾਪਤੀ"** (commander of Iran's army, not its king) and **ਦਲੀਸਤ = "ਦਲਾਂ ਦਾ ਮਾਲਕ ਅਰਥਾਤ ਸੈਨਾਪਤੀ"** (lord of forces — *not* "king of Delhi"); he attaches the Delhi association instead to **ਦਿਲੀਪ** ("ਜਿਸਨੇ ਦਿੱਲੀ ਸ਼ਹਿਰ ਵਸਾਇਆ ਸੀ"). Since this row cites sardara-21 and since chhand 78 is a flagged priority item, the commander-vs-sovereign difference should be recorded the way differences are recorded at 42, 47, 55, 57, 74, 75 and 87. The draft's refusal to invent a Persian-Darius-ruled-Delhi history remains correct and well judged.

---

## 4. Minor precision

1. **Chhand 32, "durant"** (lines 431/433). The draft glosses *durant* as "a limit that cannot be reached", unattributed. Harbans at 32 (printed 44) glosses **ਦੁਰੰਤ-ਬਹੁਤ** (much/great). His "hard to fathom" sense appears at 43 (printed 49), and "ਕਠਨ" at 42. No Sardara witness covers 32. Either attribute to the 43 gloss or mark as the draft's own reading.
2. **Chhand 43, "durant"** (lines 943/945). Rendered as *severity* ("the severe austerity"), which follows Harbans's padarth at 43 and Sardara's "ਕਠਿਨ ਤਪ"; but Harbans's **running arth** at 43 reads "ਬੇਅੰਤ ਪਉਣ ਅਹਾਰੀ ਹਨ" (countless). Worth a one-clause note given the draft's padarth/arth discipline elsewhere.
3. **Chhand 41, "Koka"** (lines 845/847). "Koka, a traditional work on desire". Harbans (printed 48) glosses **ਕੋਕ-ਕਾਮ ਸ਼ਾਸਤਰ ਦਾ ਕਰਤਾ** — the *author*, not the work. Sardara (printed 29) reads "ਕਾਮ ਸ਼ਾਸਤਰ ਦੇ ਉਚਾਰਨ ਵਿਚ ਲੱਗੇ ਹੋਏ". Say author, or say both.
4. **Chhand 40, "chhudr"** (lines 811/813). "lesser forms in relation to the limitless source; chhudr is relational smallness here." Harbans (printed 48) glosses plainly **ਛੁੱਦ੍ਰ-ਤੁੱਛ** and his arth says "ਸ਼ਿਵ ਜੀ ਤੁੱਛ ਸਰੂਪ ਵਾਲੇ ਹਨ". "Relational smallness" is the draft's softening; the softening is defensible but should be marked as the draft's framing.
5. **Chhand 39, "Vindhya"** (lines 753/755). Harbans glosses ਬਿੰਧ simply as ਪਹਾੜ and ਨਗਿੰਦ੍ਰ as ਸੁਮੇਰ; Sardara ਬਿੰਧ = ਪਰਬਤ. "the Vindhya range" is a common but here-unattributed specification. Likewise "Deities" for ਦੇਵਿ, where Harbans's padarth says ਦੇਵੀਆਂ (goddesses) and Sardara ਦੇਵ-ਦੇਵੀਆਂ.
6. **Chhand 49, "Brahm"** (lines 1213/1215). *"Harbans Singh retains the Brahm designation in his exposition."* His arth (printed 51) reads **"ਕਈ ਬ੍ਰਹਮਾ ਵੇਦਾਂ ਨੂੰ ਪੜ੍ਹਦੇ ਹਨ"** — he renders it as the deity *Brahmā*, which is a positive third reading, not a neutral retention. Sardara's ਬ੍ਰਾਹਮਣ is correctly reported.
7. **Chhand 68** (lines 2541–2571). The draft frames jat/brat/gat/mat as practices *referred to* their ground ("You are the ground toward which restraint, vows, liberation and ways of understanding point"). Harbans (printed 55–56), the sole cited source, reads them as predications of the Divine: **"ਤੂੰ ਹੀ ਜਤਧਾਰੀ ਹੈਂ, ਤੂੰ ਹੀ ਬ੍ਰਤਧਾਰੀ ਹੈਂ। ਤੂੰ ਹੀ ਮੁਕਤੀ ਕਰਨ ਵਾਲਾ ਹੈਂ, ਤੂੰ ਹੀ ਮਤਾਂ ਵਾਲਾ ਹੈਂ।"** The Punjabi ("ਮੂਲ ਤੂੰ ਹੈਂ") is nearer the source than the English. Note ਗਤਸ specifically: Harbans makes it *the liberator* (agent), the draft makes it *release* (state).
8. **Chhand 73, ਕਵੀ** (lines 3267/3269 and word note 4091/4093). "night-blooming **water-lily**" / "ਕੁਮੁਦਨੀ". Sardara (printed 36) says **"ਭੰਭੁਲ ਫੁੱਲ ਜੋ ਰਾਤੀਂ ਖਿੜਦਾ ਹੈ"**; Harbans (printed 58) prints the obscure "ਕਵੀ-ਕਮੀਆਂ". "Night-blooming flower" is exactly supported; the species specification is the draft's.
9. **Chhand 71, ਅੰਗਨਾ ਅਧੀਨ** (lines 3175/3177). The draft renders "under **desire for** women". The pinned row and Harbans (printed 57, "ਇਸਤਰੀ ਦੇ ਅਧੀਨ") say *subject to woman*. The draft's accompanying caution is appropriate and I would keep it; but the paraphrase itself is an interpretive shift and should be marked as such rather than presented as the line's content.
10. **Chhand 71, ਹੀਜ** (lines 3169/3171). Harbans glosses ਹੀਜ-ਹੀਜੜੇ. The draft renders "eunuch" (en) / "ਨਪੁੰਸਕ" (pa) — two different and both narrowing renderings of a term that in South Asia names a social and gender community. The draft's explicit caution against turning this into a judgement on gender identity is the right instinct; the word choice itself should be referred to the qualified Punjabi gate.
11. **Chhand 74, ਰੂੜ੍ਹਿ** (lines 3313/3315). The draft follows Harbans's "ਨਗਾਰੇ ਦੀ ਆਵਾਜ਼ ਵਾਲਾ ਢੋਲ" ("beat up a loud display"). Sardara (printed 36), cited in the same paragraph, reads **ਰੂੜ੍ਹਿ = "ਰਿਵਾਜੀ ਨਾਮ"** (conventional name) — a reading that arguably fits the names-versus-reference argument better. Unrecorded difference.
12. **Chhand 83, the jackal's five cries** (lines 3709/3711). The draft's "cries five times in the cold season" follows Sardara (printed 42). Harbans (printed 68) glosses ਕਾਲ as **ਕੈਹਤ** (famine) and reads the five cries as *portending* cold and famine. Small unrecorded divergence inside a sentence that claims "Both consulted commentaries explain the seasonal jackal image".
13. **Declaration `sardara-25`** (line 4278): *"not as agreement with Harbans Singh on sodh."* Sardara printed 46 in fact glosses **ਸੋਧਿ-ਸੁਧਾਈ ਕਰਦੇ** and his arth reads "ਦੇਵਤਾ ਲੋਕ ਆਪਣੇ ਆਪ ਦੀ ਸੁਧਾਈ ਕਰਦੇ ਹਾਰ ਗਏ" — he *does* corroborate the purification sense. The disclaimer is conservative rather than wrong, but it understates available support.
14. **Declaration `sardara-16`** (line 1386) says "Chhands 37–44 and beginning 45". Printed 29 carries Chhand 45's full four lines plus padarth, with the arth beginning. Trivial.

---

## 5. Optional / style

- Chhand 69–70 give each identical row its own Detailed paragraph describing *position* rather than meaning. This is honest and I would not change it, but a reader may find four near-identical paragraphs twice in a row flat; a single note plus positional labels would read better without loss.
- The three Deep Study sections for the headings (3XH, PHY, HS6) are the strongest prose in the manuscript. Several chhand-level Deep Studies (36, 52, 64) are comparatively generic by comparison; no accuracy issue.
- Recurrent "it does not…" / "this is not…" negative framing is doctrinally careful but dense when three or four appear in one paragraph (e.g. Chhand 61 Deep Study, Chhand 84 Deep Study).
- English register is consistent; Punjabi register is consistent and idiomatic to my reading. I make no qualified judgement on the Punjabi — that gate remains open.

---

## 6. Other checks requested

- **Omissions / agency.** No original row lacks a Detailed paragraph. Agency is handled carefully where it matters: the sati line reads "the widow **subjected to** burning" / "ਸਾੜੀ ਗਈ ਵਿਧਵਾ", not an active construction; the Kashi and Ganges rites are described as beliefs under criticism, not instructions; 83 and 89 both state explicitly that no procedure is being recommended. The one agency slip I found is M4's related framing issue at 79 and the item-9 paraphrase at 71.
- **Translation parity.** Every en paragraph I read has a pa counterpart carrying the same propositional content, including the cautions. I found no one-sided insertion or deletion. Where the en is inaccurate (M2, M4) the pa is inaccurate in the same way — parity is preserved even in error, which means corrections must be made in both languages.
- **All three depths.** Simple is consistently passage-specific (not a restatement of Detailed); Detailed is one paragraph per row and reaches each substantive clause; Deep Study consistently adds argument, progression, source choice and named alternatives. The depth contract is met across all 63 sections.
- **Sikh theological attribution.** The teaching never names the author of Akal Ustat, referring throughout to "the poem", "the poet", "the speaker", "the Kabit". Sardara Singh's teeka (printed 31) by contrast refers to "ਸ੍ਰੀ ਗੁਰੂ ਗੋਬਿੰਦ ਸਿੰਘ ਜੀ". I raise this as a **question for the qualified Gurbani gate**, not as an error: the silence may well be a deliberate neutrality choice on a sensitive matter, but a Sikh-facing learning resource on this bani will be read as taking a position either way, and the choice should be made explicitly rather than by omission. Where doctrine is taught (one Name as controlling condition at 50; ਏਕ ਹੀ ਕੀ ਸੇਵ / ਏਕੈ ਜੋਤ at 85; Kaal at 88), the handling is sound and matches the sources I read.
- **No unsupported erasure.** None found. The draft consistently keeps the hard image and adds a framing sentence, which is the right order.

---

## 7. Status

**Model editorial review: COMPLETE for the assigned cohort** (3XH + PHY + HS6, cumulative chhands 31–90), with the limitations in §1 — notably the unavailable Punjabipedia ਇਮਾਮਸਾਫੀ entry, no hash recomputation, and the legibility caveat on M3.

**Recommended author action before any gate submission:** correct M1 (manuscript, word note, and receipt), M2, M4 (disclose the divergence whichever posture is retained) and M5; re-check M3 against a higher-resolution crop of Sardara printed 45 and fix the transliteration regardless; address the §4 items as editorial judgement allows.

**Gates:** independentEditorial **PENDING**, qualifiedGurbani **PENDING**, qualifiedPunjabi **PENDING**. `publicationAllowed` remains **false**. Nothing here constitutes admission, merge, deployment, publication, or human approval. No files were written and no original or variant text was altered by this review.
