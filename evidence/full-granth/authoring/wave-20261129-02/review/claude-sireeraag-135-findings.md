## What I read, in full

| Artifact | Extent read |
|---|---|
| `review/sireeraag-135.md` | Complete, lines 1–356 |
| `drafts/sggs/983.json` | Complete, lines 1–871 (all 32 rows, 5 passages × 3 depths × 2 languages, 6 word notes, reflection, source declarations) |
| `research/sireeraag-135-sources.json` | Complete, lines 1–71 |
| `/tmp/glp-siree-a-1130/79.html` (d79) | Complete, lines 1–116 — includes ਪਦ ਅਰਥ + ਅਰਥ for stanzas 1–4 of our chhant (79.html:87–102) |
| `/tmp/glp-siree-a-1130/80.html` (d80) | Complete, lines 1–114 — includes ਪਦ ਅਰਥ + ਅਰਥ for stanza 5 (80.html:77–81) |
| `/tmp/glp-siree-a-1130/bani80.json` (f80) | **Partial** — first 22,660 of 100,710 characters |
| `/tmp/glp-siree-a-1130/bani79.json` (f79) | **Partial, and misses the group entirely** — first 22,949 of 97,164 characters |

### Unread ranges, stated exactly

- **f79 — all of it that matters is unread.** The readable window covers only verseIds 3151–3158 (`shabadId` 188, the preceding Guru Ram Das chhant). The declared locator range **3164–3184 is entirely unread.** Cause: the file is a single line; `Read`'s offset is line-based, so there is no way to page past character ~22,949 with Read as my only tool. I could not substitute Grep.
- **f80 — read verseIds 3185–3192** (= rows S4LJ, LK8N, HP3B, D761, 5HE0, 1KM1, JWVD, G68D). Within 3192 the Faridkot note is **truncated mid-sentence** at "…ਠਾਕੁਰ ਨੇ ਜੋ ਅਪਨਾ". **VerseId 3193 (G0LP) is unread.** Declared range is 3185–3193, so 1 of 9 verses plus the tail of a second is unread.
- I did not read any other file in the authoring workspace (no manifest, no sibling drafts, no wave-level artifacts).
- **I cannot verify any SHA-256.** The three hashes in your request, `identity.unitSha256`/`manifestSha256`, and the four `cachedWebpages` digests are unchecked — Read cannot hash. I compared content only.

Arithmetic check on the f79 locator: page 79 holds BaniDB verses 3151–3184 (`count: 34`), so 3184 = row `6347` (order 23) and **3164 = row `4YBR` (order 3)**. The declared range 3164–3184 therefore maps cleanly to rows 3–23 and deliberately excludes `WEE4`/`C18H`. The f80 range 3185–3193 maps exactly to orders 24–32. Both locators are internally coherent.

---

## Verified against the cited passages

- **`1KM1` ਅੰਮ੍ਰਿਤ ਬਾਨੇ — your third pinned question resolves in the draft's favour.** f80 verseId 3190 `translation.pu.ft.unicode`: "ਜੋ ਪੁਰਸ ਹਰੀ ਕੋ ਪਾਨ ਕਰ ਕੇ ਅਘਾ ਰਹੇ ਹੈਂ ਔਰ ਤਿਨ ਕੇ (ਅੰਮ੍ਰਿਤ ਬਾਨੇ) ਬਚਨ ਭੀ ਅੰਮ੍ਰਿਤ ਰੂਪ ਹੈਂ". d80 (80.html:78,80): ਅੰਮ੍ਰਿਤ = ਆਤਮਕ ਜੀਵਨ ਦੇਣ ਵਾਲੀ, ਬਾਨੇ = ਬਾਣੀ; "ਬਾਣੀ (-ਰੂਪ) ਪਾਣੀ ਪੀ ਕੇ … ਰੱਜ ਜਾਂਦਾ ਹੈ". The deep-study contrast is accurate. One sharpening available: in Faridkot the thing drunk is ਹਰੀ, and the ਅੰਮ੍ਰਿਤ ਬਾਨੇ clause is a *second* predicate about the drinkers' ਬਚਨ — it does not replace the drinking, it adds to it. "Instead" (md:253) slightly overstates the opposition.
- **`LK8N`** — f80 3190's neighbour 3186 ft: "ਸੋ ਤਿਨ ਕੋ ਐਸੇ ਨਿਸਚੈ ਭਯਾ ਹੈ, ਯਹੀ ਹਰੀ ਕਾ ਮਿਲਾਪ ਹੈ", preceded by its own ਪ੍ਰਸ਼ਨ "ਹਰੀ ਕੋ ਕਹਾਂ ਮਿਲੇ ਹੈਂ?". The claim at md:207 that Faridkot "reads this settled recognition as the meeting itself" is exactly supported, as is ਅੰਤਰਿ = ਸਰੀਰ ਮੇਂ / ਬਾਹਰਿ = ਬ੍ਰਹਮੰਡ ਮੇਂ behind "inward life and the whole world".
- **`S4LJ` ਪੁਰਬੇ ਕਮਾਏ** — both commentaries confirmed: d79 (79.html:100) "ਪਹਿਲੇ ਜਨਮ ਵਿਚ ਨੇਕ ਕਮਾਈ ਅਨੁਸਾਰ"; f80 3185 "ਜੋ ਪੂਰਬ ਜਨਮੋ ਕੇ ਪੁੰਨ ਕਰਮ (ਕਮਾਏ) ਕੀਏ ਹੂਏ ਥੇ". Faridkot has *births* plural where Darpan has one.
- **`JRA3`, Darpan half of question one** — 79.html:88,90: ਨਿਹਾਲੇ = ਵੇਖਦਾ ਹੈ; "ਉਹ ਹਰੇਕ ਸਰੀਰ ਵਿਚ (ਵਿਆਪਕ ਹੋ ਕੇ ਮਿਹਰ ਦੀ) ਨਿਗਾਹ ਨਾਲ (ਹਰੇਕ ਨੂੰ) ਵੇਖਦਾ ਹੈ". Supports md:61 and md:69's first sentence about Sahib Singh.
- **`43NL`/`052W` ਝੂਠ as duration** — 79.html:92 "ਝੂਠੁ = ਤੋੜ ਸਾਥ ਨਾਹ ਨਿਬਾਹੁਣ ਵਾਲਾ". md:115 verified.
- **`UCVS` ਸਵਲੀ, Darpan half** — 79.html:96 "ਸਵਲੀ = ਸਫਲੀ, ਨਫਾ ਦੇਣ ਵਾਲੀ". Verified.
- **`SL50`** — 79.html:96–97 gives both the ਸੰਸਕਾਰ reading of ਗੁਪਤ ਚਿਤ੍ਰ and "ਭਾਵ, ਕੋਈ ਮੰਦੇ ਕਰਮ ਕਰਦਾ ਹੀ ਨਹੀਂ ਜਿਨ੍ਹਾਂ ਨੂੰ ਚਿਤ੍ਰ ਗੁਪਤ ਲਿਖ ਸਕਣ". md:161's two Sahib Singh claims verified.
- **All six word notes' Darpan grounding** — ਸਮਾਲੇ (79.html:88 "ਸਮਾਲਿ, ਸਾਂਭ, (ਆਪਣੇ ਅੰਦਰ) ਸੰਭਾਲ ਰੱਖ", imperative as claimed), ਬੋਹਿਥੁ (:92 ਜਹਾਜ਼), ਤਹ (:96 "ਉਸ ਨਿਹਚਲ ਆਸਣ ਤੇ"), ਮਨਿ (:100 ਮਨ ਵਿਚ), ਠਾਕੁਰਿ (80.html:78 ਠਾਕੁਰ ਨੇ).
- **Row fidelity** — all 32 pinned rows match Darpan's quoted Bani (79.html:87,91,95,99 and 80.html:77) and, for orders 24–32, BaniDB 3185–3192 verbatim apart from the draft's added visraam marks. `review/sireeraag-135.md` matches `drafts/sggs/983.json` in every block I compared.

---

## Findings

**1. Must resolve — two of your three pinned questions are still open, and four Faridkot-attributed claims rest on unread text.** Because f79 3164–3184 was unreadable, I could not check: the second reading of the seeing subject at `JRA3` (md:69 / md:71 "ਮਨ ਗਿਆਨ ਦੀ ਨਜ਼ਰ ਨਾਲ … ਵੇਖੇ"); the "inexpensive / ਸਸਤੀ" range of ਸਵਲੀ at `UCVS` (md:161 and the word note at md:279); and "the light of discernment / ਬਿਬੇਕ ਦਾ ਪ੍ਰਕਾਸ਼" for ਪਰਗਾਸੋ at `FCE6` (md:207). The Darpan side of each is verified; the Faridkot side is unverified by me, not contradicted. Whoever holds the Gurbani gate needs a readable f79 extract for verses 3164–3184.

**2. Must resolve — `8WEC` and `17ER` shift Darpan's subject from the Name to the Lord.** Darpan glosses ਨਿਬਹੈ as "ਤੋੜ ਸਾਥ ਨਿਬਾਹੇਗਾ" and renders the line "ਇਹ **ਹਰਿ-ਨਾਮ** (ਸਦਾ) ਤੇਰੇ ਨਾਲ ਸਾਥ ਨਿਬਾਹੇਗਾ" (79.html:88–89); at `17ER` it continues "(ਇਹੀ ਤੇਰੇ) ਨਾਲ (ਰਹੇਗਾ, ਇਹੀ ਤੇਰਾ) ਸਾਥੀ (ਰਹੇਗਾ" — the companion is the Naam. The draft makes it personal in both languages: "Hari will see this companionship through to its end" / "ਹਰੀ ਅੰਤ ਤਕ ਉਸ ਦਾ ਸਾਥ ਨਿਭਾਉਂਦਾ ਹੈ" (md:49,51) and "the Name of the helper who stays beside you" / "ਉਸ ਸਹਾਈ ਦਾ ਨਾਮ ਧਿਆ ਜਿਸ ਦਾ ਸਾਥ ਬਣਿਆ ਰਹਿੰਦਾ ਹੈ" (md:55,57). Both blocks cite only `original, d79`, so the citation does not carry the reading. The line permits either construal; the problem is the declared source doesn't.

**3. Should resolve — `SL50` misstates Darpan on ਚਿਤ੍ਰ ਗੁਪਤ, and contradicts the draft's own deep block.** 79.html:96: "ਧਰਮਰਾਜ ਦੇ **ਦੋਵੇਂ ਮੁਨਸ਼ੀ** ਮੰਨੇ ਗਏ ਹਨ". The detailed block says "Chitr Gupat, **the recorder** of deeds" (md:153), singular; the deep block says "the **recorders'** hidden pictures" (md:161), plural. The Punjabi detailed ("ਕਰਮਾਂ ਦਾ ਹਿਸਾਬ ਲਿਖਣ ਵਾਲੇ ਚਿਤ੍ਰ ਗੁਪਤ") is ambiguous enough to pass. Pick the plural.

**4. Should resolve — `d80` is cited on a block it cannot support.** The stanza-4 simple block (`HBKG, FCE6, 6347, S4LJ, LK8N, HP3B`) declares `original, d79, d80` (md:189; json:628–632). 80.html carries no commentary on stanza 4 — its first entry is stanza 5 (80.html:77) — and d80's own locator says "Closing stanza 5 … ending 5/1/2". The stanza-4 deep block correctly omits d80 (md:211). Drop d80 there.

**5. Should resolve — `WEE4`/`C18H` have no commentary behind them at all.** The detailed block "places the gift of knowing the One in the True Guru's grace" and the deep opener "The invocation gives the address to the mind its setting in grace" (md:43,69) cite `d79`, but 79.html contains no ਪਦ ਅਰਥ or ਅਰਥ for the heading or for ੴ ਸਤਿਗੁਰ ਪ੍ਰਸਾਦਿ — Darpan prints them inside the Bani line (79.html:87) and glosses nothing. And the f79 range starts at 3164 = `4YBR`, i.e. it structurally excludes these two rows. These sentences are unsourced editorial framing carrying a source tag.

**6. Should resolve — `G68D` cites f80 but reports only Darpan, suppressing a divergence of exactly the kind the draft elsewhere surfaces.** f80 3192 ft: "ਸਤਿਗੁਰੋਂ ਨੇ ਅਪਨੀ ਕਿਰਪਾ ਸੇ ਜੋ ਲੜਿ ਲਗਾਇ ਲੀਏ ਹੈਂ … ਨਵੋਂ ਨਿਧਿ ਪ੍ਰਾਪਤਿ ਭਈ ਹੈਂ, **ਵਾ ਨਵਧਾ ਭਗਤੀ ਆਦਿਕ ਸਰਬ ਪਦਾਰਥ**". So Faridkot makes the **Satguru** the one who attaches by the hem and floats a second gloss of ਨਉ ਨਿਧਿ, where Darpan makes **Thakur** the agent ("ਉਸ ਨੂੰ ਠਾਕੁਰ ਨੇ ਆਪਣੇ ਪੱਲੇ ਲਾ ਲਿਆ ਹੈ", 80.html:81). The draft's "Taken by the hem into divine protection" (md:245) leaves the agent unnamed, which happens to straddle both, and the word note ਠਾਕੁਰਿ (md:301) cites d80 only and is fine. **Caveat: my read of this verse's ft is cut mid-sentence**, so confirm before acting.

**7. Note — stanza-4 deep, English and Punjabi diverge on who is speaking.** "The speaker is accounting for a long separation ending" (md:207) vs "ਇਥੇ ਚਿਰਾਂ ਦਾ ਵਿਛੋੜਾ ਮੁੱਕਣ ਦੀ ਗੱਲ **ਉਸ ਜੀਵ** ਦੇ ਅਨੁਭਵ ਵਿਚ ਹੋ ਰਹੀ ਹੈ" (md:209). Both commentaries are third-person here — f80 3185 "ਤਿਨੋਂ ਨੈ", Darpan "ਚਿਰ ਦਾ ਵਿੱਛੁੜਿਆ … ਮਿਲ ਪੈਂਦਾ ਹੈ". The Punjabi is right; the English drifts toward the speaker.

**8. Note — `4YBR` imports a gloss from the wrong row.** "Gobind, the sustainer of the world" / "ਜਗਤ ਦੇ ਪਾਲਣਹਾਰ ਗੋਬਿੰਦ" (md:49,51). Darpan renders ਗੋਬਿੰਦ ਨਾਮੁ simply as "ਪਰਮਾਤਮਾ ਦਾ ਨਾਮ"; "ਜਗਤ ਦਾ ਮਾਲਕ" is its gloss for **ਬਨਵਾਰੀ** at `JRA3` (79.html:88). Defensible etymologically, but not what d79 says at this row.

**9. Note — `S4LJ` softens ਸ੍ਰੀਰੰਗ past both commentaries.** "Sri Rang, the divine Beloved" (md:199). d79: "ਲਛਮੀ ਦਾ ਪਤੀ, ਪਰਮਾਤਮਾ"; f80 3185: "ਲਛਮੀ ਕੋ ਅਨੰਦ ਦੇਣੇ ਵਾਲੇ ਹਰੀ". Faridkot also has the object obtained as ਹਰੀ ਕੇ ਨਾਮ, not the meeting.

**10. Note — a case distinction the draft's own method would flag goes unnoted.** Rows `WLBH`, `052W`, `DBS2`, `HP3B` read ਨਾਨਕੁ (subject: Darpan "ਨਾਨਕੁ ਦੇਇ = ਨਾਨਕ ਦੇਂਦਾ ਹੈ", 79.html:96) while `G0LP` reads ਨਾਨਕ (vocative: Darpan "ਹੇ ਨਾਨਕ!", 80.html:81). Given word notes on ਮਨਿ and ਠਾਕੁਰਿ, this shift deserves one too — and note that `G0LP` is the one f80 verse (3193) I could not read.

**11. Note — smaller items.** The section title "ਵਿਹੁ ਦੇ ਸਾਗਰ ਲਈ ਬੇੜਾ" (md:77) uses a word absent from `RK93` (ਬਿਖੁ) and from Darpan's gloss (ਜ਼ਹਰ). The stanza-2 simple block (md:93) fuses `GS95`'s two clauses — Darpan keeps "ਸੇਵਕਾਂ ਦਾ ਰਾਖਾ" and "ਨਾਮ … ਸਹਾਰਾ" separate, as the draft's own detailed block correctly does. `KWZH`: Darpan gives ਸੇਵੇ twice over — "ਸੇਂਵਦਾ ਹੈ, ਸੰਭਾਲਦਾ ਹੈ" and, in the running ਅਰਥ, "ਦਰ ਮੱਲਦਾ ਹੈ"; the draft uses only "serving" (md:147). "ਮੁੜਦੇ ਹਾਂ" (md:247) introduces a first-person-plural voice found nowhere else in the manuscript. Edition note, not a draft error: Darpan prints the heading without a danda and merged with the mangalacharan, where the pinned edition splits `WEE4`/`C18H` and gives "ਛੰਤ ॥".

---

## Status

No approval is granted and none is implied. `independentEditorial`, `qualifiedGurbani`, and `qualifiedPunjabi` all remain PENDING in `drafts/sggs/983.json:862–866`, and `publicationAllowed` is `false`. This review is incomplete on its own terms: the entire Faridkot commentary for Ang 79 (verses 3164–3184) and one verse plus a fragment on Ang 80 went unread for tooling reasons, which leaves two of the three pinned questions unresolved, and no declared hash was verified.
