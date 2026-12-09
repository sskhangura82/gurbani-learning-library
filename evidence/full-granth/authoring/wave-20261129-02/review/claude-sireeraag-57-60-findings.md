## What I actually read (read-only; no files written)

| Item | Read | Notes |
|---|---|---|
`review/sggs-sireeraag-57-60.md` | lines 1–760, **to EOF**, in 5 bounded reads (1–160, 157–306, 305–449, 449–598, 598–760) | No truncation. Every original row, all 20 sections, all 60 paired EN/PA paragraphs (Simple / Detailed / Deep Study), all 8 word notes, all 4 separate reflections, all source-and-review-state blocks |
`research/sggs-sireeraag-57-60-receipt.json` | lines 1–317, to EOF | — |
`review-sources/darpan-0036.txt` | lines 1–30, **to EOF** | Complete: both shabads (#57, #58) with full ਪਦ ਅਰਥ and ਅਰਥ |
`review-sources/darpan-0037.txt` | lines 1–36, **to EOF** | Complete: both shabads (#59, #60) with full ਪਦ ਅਰਥ and ਅਰਥ |

Languages reviewed: English and Punjabi for every paragraph and word note. Source ranges: Ang 36 (JVY, 67N, and DQW rows 5AQX/Z6K3/5XVR) and Ang 37 (rest of DQW, all of A04). I confirmed the receipt's stated boundary condition: webpage 37 does carry the complete DQW shabad (#59) including the three lines the pinned edition places on Ang 36.

**Not read / not verifiable by me:** `drafts/sggs/{JVY,67N,DQW,A04}.json`, the four `*-authored.json` authoring inputs, the Shabad OS manifest. I therefore cannot confirm the receipt's `allTeachingAndWordNoteStringsInManuscript: true`. I used no hashing tool: I make **no claim** about the manuscript SHA `dd93ae4c…`, the draft/identity/manifest hashes, or the `rawSha256`/`textSha256` download values. I read the local `review-sources` extracts as assigned and did not re-download the webpages, so the download timestamps and the author's inspection timestamps bind the author's report, not mine. Only Sahib Singh's Darpan was consulted; no commentary consensus is claimed anywhere below.

**Inventory check (clean):** 72 original rows (15/19/19/19), 20 sections, 60 paired paragraphs, 8 word notes — matches the receipt. Every row appears exactly once in exactly one section, in original order, with no row omitted or duplicated. The quoted originals match the Darpan gurbani lines word-for-word modulo the pinned edition's own spacing/punctuation (`ਗੁਰਸਬਦੀ` vs `ਗੁਰ ਸਬਦੀ`, `ਸਾ ਧਨ` vs the Darpan pad-arth's `ਸਾਧਨ`), and the author correctly left the source's own extraction artifacts (`ਜ਼ਹ1ਰ`, `ਜਾਣੲ1ੀ`, `ਘਨੇਰੇ`, `ਆਸਾਰਾ`) alone rather than importing or "repairing" them. Rahau is handled as its own section in all four groups. Reflections are explicitly marked separate from the shabad in both languages. 13 of the 14 explicit "Sahib Singh…" attributions I checked are accurate.

---

## Material semantic findings

**M1 — DQW, Simple level, the opening stanza's main predicate is dropped and its logic inverted (lines 415 EN, 417 PA).**
Original Z6K3: `ਗੁਣਵੰਤੀ ਸਚੁ ਪਾਇਆ; ਤ੍ਰਿਸਨਾ ਤਜਿ ਵਿਕਾਰ`. Source (`darpan-0037.txt:6,12`): ਪਦ ਅਰਥ marks the ergative agent "ਗੁਣਵੰਤੀ = ਗੁਣਾਂ ਵਾਲੀ ਜੀਵ-ਇਸਤ੍ਰੀ **ਨੇ**", and the arth reads "(ਹਿਰਦੇ ਵਿਚ) ਗੁਣ ਧਾਰਨ ਕਰਨ ਵਾਲੀ ਜੀਵ-ਇਸਤ੍ਰੀ ਨੇ ਤ੍ਰਿਸ਼ਨਾ ਆਦਿ ਵਿਕਾਰ ਛੱਡ ਕੇ ਸਦਾ-ਥਿਰ ਰਹਿਣ ਵਾਲੇ ਪਰਮਾਤਮਾ ਨੂੰ **ਲੱਭ ਲਿਆ ਹੈ**". The Simple English says she "gains virtue by relinquishing craving and vice"; the Simple Punjabi says only "ਜੋ ਤ੍ਰਿਸ਼ਨਾ ਅਤੇ ਵਿਕਾਰ ਛੱਡਦੀ ਹੈ". Both languages omit what she attains — ਸਚੁ, the eternal One — and the English additionally makes virtue the *result* of renunciation, where the source has her already virtue-bearing and the Eternal One as the object attained. The same Simple paragraph also drops the stanza's two strongest claims, the categorical `ਬਿਨੁ ਸਤਿਗੁਰ ਕਿਨੈ ਨ ਪਾਇਓ` and the `ਜਿਚਰੁ … ਨ` condition in URBV, reducing them to "directs every seeker toward the True Guru". The Detailed paragraph (line 423) states all of this correctly, so this is a Simple-level defect, not a group-wide one.

**M2 — 67N, Deep Study, the Guru made the subject of ਦੇਇ ਬੁਝਾਇ (line 328 EN; Punjabi at line 330 is correct).**
Original GV37: `ਆਪਿ ਵਡਾਈ ਦਿਤੀਅਨੁ; ਗੁਰਮੁਖਿ ਦੇਇ ਬੁਝਾਇ`. Source (`darpan-0036.txt:21,26`): "ਦੇਇ ਬੁਝਾਇ = ਸਮਝਾ ਦੇਂਦਾ ਹੈ"; arth "ਪ੍ਰਭੂ ਨੇ ਆਪ (ਹੀ) ਉਹਨਾਂ ਨੂੰ ਇੱਜ਼ਤ ਦਿੱਤੀ ਹੈ। (ਭਾਗਾਂ ਵਾਲਿਆਂ ਨੂੰ) **ਪਰਮਾਤਮਾ** ਗੁਰੂ ਦੀ ਸ਼ਰਨ ਪਾ ਕੇ … ਸਮਝਾ ਦੇਂਦਾ ਹੈ" — the Divine is the agent, the Guru is the means. The English Deep Study ends "while **the Guru gives** the rescued person understanding of that change", which contradicts both the source's subject and the same paragraph's own thesis one sentence earlier ("keep rescue, union, inward dwelling and honour under the same agency"). The Punjabi counterpart is agent-neutral and correct ("ਗੁਰੂ ਰਾਹੀਂ … ਸਮਝ ਮਿਲਦੀ ਹੈ"), so this is also an EN/PA parity break. The Detailed English at line 320 ("gives understanding through the Guru") is correct.

**M3 — 67N, Deep Study, Punjabi verb reverses the paragraph's point (line 243).**
"ਭਗਤੀ ਪੂਰੇ ਮਨ ਨਾਲ **ਜੀਤੀ** ਜਾ ਸਕਦੀ ਹੈ ਬਿਨਾ ਉਸ ਨੂੰ … ਮਲਕੀਅਤ ਬਣਾਏ" renders as "devotion can be **won**", in a paragraph whose argument (and whose English, "can be lived vigorously") is that devotion is bestowed, not acquired — cf. `ਦਿਤੋਨੁ` = "ਉਸ (ਪ੍ਰਭੂ) ਨੇ ਦਿੱਤਾ" (`darpan-0036.txt:18`). Likely a typo for ਜੀਵੀ / ਜੀਉਣੀ, but as written the Punjabi says the opposite of the English. Flagged for the pending qualified Punjabi gate.

---

## Minor precision

- **P1/P2 — JVY §3 Simple (lines 93, 95).** "One Divine Giver **acts throughout all**" / "ਸਭ ਵਿੱਚ ਕਾਰਜ ਕਰਦਾ ਹੈ" imports pervasiveness into ਵਰਤਦਾ; the cited gloss is "ਵਰਤਦਾ = ਕੰਮ ਕਰ ਰਿਹਾ ਹੈ, ਸਮਰੱਥਾ ਵਾਲਾ ਹੈ" and the arth attaches ਸਭ to the gifts: "ਸਭ ਦਾਤਾਂ ਦੇਣ ਵਾਲਾ ਸਿਰਫ਼ ਪਰਮਾਤਮਾ ਹੀ ਸਾਰੀ ਸਮਰੱਥਾ ਵਾਲਾ ਹੈ" (`darpan-0036.txt:8,13`). The Detailed "There is one active Giver" is closer. The same Simple paragraph leaves the gift unspecified where the source brackets it as "(ਇਹ ਆਤਮਕ ਆਨੰਦ)", and drops `ਦੂਜਾ ਅਵਰੁ ਨ ਕੋਇ` (present in Detailed, line 101).
- **P3 — JVY word note ਗਣਤ (line 175).** English "following Sahib Singh's gloss" sits after "Restless reckoning **or** worry", but his gloss is only "ਗਣਤ = ਚਿੰਤਾ" (`darpan-0036.txt:9`). The Punjabi note distinguishes these correctly ("ਸਾਹਿਬ ਸਿੰਘ ਦਾ ਅਰਥ ਚਿੰਤਾ ਹੈ"), as does Deep Study (line 138). Tighten the English attribution; "reckoning" is defensible as the root sense but is the author's, not the source's.
- **P4 — JVY §5 Simple (line 151).** "praise of the **limitless Name**"; the source applies limitlessness to the Divine, not the Name: "ਜਿਸ ਦੇ ਗੁਣਾਂ ਦਾ ਅੰਤ ਨਹੀਂ ਪੈ ਸਕਦਾ" (`darpan-0036.txt:16`). Detailed (line 159) gets this right.
- **P5 — 67N §3 (lines 291/293).** EN "exceeds what can **readily** be expressed" softens `ਕਹਣਾ ਕਛੂ ਨ ਜਾਇ` / "ਬਿਆਨ ਨਹੀਂ ਕੀਤਾ ਜਾ ਸਕਦਾ" (`darpan-0036.txt:25`); the Punjabi "ਪੂਰਾ ਬਿਆਨ ਨਹੀਂ ਹੋ ਸਕਦਾ" is closer.
- **P6 — DQW rahau, the ਤਾ conditional is absent from all three English levels (lines 444, 452, 460).** 7VT8 is `ਨਿਜ ਘਰਿ ਵਸਹਿ ਅੰਮ੍ਰਿਤੁ ਪੀਵਹਿ; **ਤਾ** ਸੁਖ ਲਹਹਿ ਮਹਲੁ`, and the source reads it as consequence: "ਆਪਣੇ ਅੰਤਰ ਆਤਮੇ ਟਿਕਿਆ ਰਹੇਂਗਾ … ਪੀਵੇਂਗਾ, **ਉਸ ਦੀ ਬਰਕਤਿ ਨਾਲ** ਸੁਖ ਦਾ ਟਿਕਾਣਾ ਲੱਭ ਲਵੇਂਗਾ" (`darpan-0037.txt:11`). English gives "can settle … and … find" (Simple) and "together with" (Detailed); the Punjabi future forms do carry it. Contrast JVY §5 Deep (line 167), where the author does name "the conditional ਤਾ".
- **P7 — DQW §3 ਭਰਪੂਰਿ (lines 473, 481).** Author attaches it to the dyeing ("fully colored" / "fully immersed"); the source attaches pervasiveness to the recognition: "ਸਦਾ-ਥਿਰ ਪਰਮਾਤਮਾ ਨੂੰ **ਹਰ ਥਾਂ ਵੱਸਦਾ** ਪਛਾਣ ਲਿਆ ਹੈ" (`darpan-0037.txt:15`), so the omnipresence sense is lost. A defensible alternative parsing, but it diverges from the only cited commentary and should be marked as such rather than presented flatly.
- **P8 — DQW §5 Deep (lines 547/549).** EN "the devotional pain developed throughout the shabad" vs PA "ਪ੍ਰੀਤਮ ਤੋਂ **ਵਿਛੋੜੇ** ਦੇ ਦੁੱਖ". The source leaves ਦੁਖੁ unspecified (`darpan-0037.txt:18`); the Punjabi is the more specific claim and the two languages do not match.
- **P9 — DQW §5 Simple (line 531).** `ਸਚੇ ਸਚੀ ਸੋਇ` — the devotees' lasting honour — is absent at Simple level (present in Detailed, line 539). Also, Detailed's "the person joined to it" slightly loosens "ਜੇਹੜਾ ਮਨੁੱਖ ਸਦਾ-ਥਿਰ ਪ੍ਰਭੂ ਦਾ ਰੂਪ ਹੋ ਜਾਂਦਾ ਹੈ" (`darpan-0037.txt:19`).
- **P10 — A04 §1 Detailed (line 613).** "The merciful Lord himself grants understanding" drops the source's bracketed temporal/conditional frame: "ਆਪ ਹੀ (**ਜਦੋਂ**) ਦਿਆਲ ਹੁੰਦਾ ਹੈ (**ਤਦੋਂ**) ਆਪ ਹੀ … ਸਮਝ ਬਖ਼ਸ਼ਦਾ ਹੈ" (`darpan-0037.txt:27`).
- **P11 — A04 rahau Simple (lines 634/636).** EN "becomes peaceful **as** Naam comes to dwell" vs PA "ਨਾਮ ਅੰਦਰ ਆ ਵੱਸਦਾ ਹੈ **ਤਾਂ** … ਸ਼ਾਂਤ ਹੁੰਦੇ ਹਨ", which makes Naam's indwelling the cause. The source presents both as parallel results of accepting the Guru's hukam (`darpan-0037.txt:26`). The EN also collapses ਮਨੁ ਤਨੁ into "the whole person" where the PA keeps the pair.
- **P12 — A04 §3 (lines 663, 671).** "that **care** is recognized"; the source's object of ਪਛਾਣੀਐ is the Creator's worth: "ਉਸ ਦੀ **ਕਦਰ** … ਤਦੋਂ ਪੈਂਦੀ ਹੈ" (`darpan-0037.txt:29`). Contextually reasonable, but it is the author's narrowing.
- **P13 — A04 §3 Deep (lines 679/681).** "Sahib Singh reads the final joining in connection with the Guru, **while** the agent-marked ਕਰਤਾਰਿ keeps the Creator as the one who joins" implies a divergence that does not exist: the source's own text is "ਜਿਨ੍ਹਾਂ ਨੂੰ **ਕਰਤਾਰ ਨੇ** ਆਪ ਹੀ (ਗੁਰੂ-ਚਰਨਾਂ ਵਿਚ) ਜੋੜਿਆ ਹੈ" with ਪਦ ਅਰਥ "ਕਰਤਾਰਿ = ਕਰਤਾਰ ਨੇ" (`darpan-0037.txt:23,29`). The Guru's feet are the locus, not a competing agent. The author's agency reading is right; the attribution sentence should be rephrased so it does not suggest the commentary assigns the joining to the Guru.
- **P14 — A04 §4 Simple (lines 692/694).** "cares within Hukam" presents the commentary's bracketed supplement "(ਜੀਵਾਂ ਦੀ ਸੰਭਾਲ ਦੀ) ਵਿਚਾਰ" as the line's own content; `ਹੁਕਮੇ ਕਰੇ ਬੀਚਾਰੁ` says He deliberates within Hukam. Detailed (line 700) does flag it as "in the commentary's reading" — carry that flag down, or render ਬੀਚਾਰੁ literally at Simple level.
- **P15 — A04 §5 Simple, closing clause (lines 721/723).** "the Guru **is praised** as the one through whom the Divine is found" / "ਉਸ ਗੁਰੂ ਨੂੰ ਸਲਾਹਿਆ ਹੈ" states as fact what XLVE puts in the first-person desiderative, "ਸਾਲਾਹੀ = ਮੈਂ ਸਲਾਹਾਂ" / "ਮੈਂ ਆਪਣੇ ਗੁਰੂ ਦੀ ਸਿਫ਼ਤਿ ਕਰਦਾ ਰਹਾਂ" (`darpan-0037.txt:25,34`). The paragraph's opening sentence does frame the whole as prayer, and Detailed/Deep (lines 729, 737) handle the first person correctly.
- **P16 — A04 §3 (lines 671/673).** EN "are **beautiful** through the Shabad" (literal ਸੋਹਣੇ) vs PA "ਸ਼ਬਦ ਰਾਹੀਂ **ਸੋਭਾ** ਪਾਂਦੇ ਹਨ" (following the source's "ਸੋਭਾ ਪਾਂਦੇ ਹਨ"). Both are defensible; they are not parallel.
- **P17 — Source-record boilerplate (lines 187, 377, 757).** The sentence "The webpage assembles the complete commentary even where the pinned source crosses an Ang boundary" is accurate only for DQW. JVY and 67N are wholly Ang 36, A04 wholly Ang 37; no boundary is crossed there. Harmless but it over-states the condition in three of four records.

### Punjabi grammar items for the pending qualified Punjabi gate
- Line 417: "ਉਸ ਦਾ ਮਨ ਗੁਰੂ ਦੇ ਸ਼ਬਦ ਦੇ ਰੰਗ ਅਤੇ ਜੀਭ ਪ੍ਰੇਮ ਵਿੱਚ ਆਉਂਦੀ ਹੈ" — a single feminine-singular verb serving two subjects of different gender; needs splitting.
- Line 425: "ਮਨ ਗੁਰੂ ਦੇ ਸ਼ਬਦ ਅਤੇ ਜੀਭ ਪਿਆਰ ਵਿੱਚ ਰੰਗੀ ਹੈ" — same agreement problem (ਮਨ … ਰੰਗਿਆ / ਜੀਭ … ਰੰਗੀ).
- Line 652: "ਵਿਆਕਰਨ … ਜਾਂਦੀ ਹੈ" — gender agreement.
- Line 243: ਜੀਤੀ (see M3).

---

## Optional style

- The Deep Study paragraphs repeatedly close with a near-formulaic guardrail ("rather than a classification of people by their emotional symptoms", line 138; "without being treated as a possession by which the devotee establishes personal supremacy", 241; "not turning the experience into a personal credential", 299; "no named individual whom a reader can declare abandoned", 357). Individually sound and within metaphor limits, but as a recurring closer it reads as inserted editorial policy and flattens the distinction between Deep Study paragraphs.
- "Sree Raag" (line 43) vs "Siree Raag" (line 423): this tracks the originals' own `ਸ੍ਰੀਰਾਗੁ` (G9H3) vs `ਸਿਰੀਰਾਗੁ` (5AQX), which the Darpan pages also show, so it is probably deliberate. If it is not, unify and say why.
- A04 rahau Simple (line 634) is two short sentences where the other Simple paragraphs run three; level distinction is otherwise consistent and genuine across all 20 sections (Simple = plain restatement, Detailed = clause-level with named glosses, Deep = structure, grammar and image limits).
- JVY §1 Simple (line 35) carries the birth-and-death reading of ਰੋਗੁ without marking it as the commentary's bracket "(ਜਨਮ ਮਰਨ ਦਾ) ਰੋਗ"; Detailed (line 43) attributes it explicitly. Consider the same flag one level down.

---

## Status

This is my first-pass **model editorial review only**. I am not the author and not a qualified human reviewer; the author is ChatGPT. `independentEditorial`, `qualifiedGurbani` and `qualifiedPunjabi` remain **PENDING** for all four groups, and `publicationAllowed` remains **false**. Nothing here constitutes admission, merge, deployment, publication or human approval, and no runtime lesson is admitted. M1–M3 should be resolved, and P1–P17 and the four Punjabi grammar items considered, before the qualified gates are approached; the Punjabi items in particular need a qualified Punjabi reader, not me.
