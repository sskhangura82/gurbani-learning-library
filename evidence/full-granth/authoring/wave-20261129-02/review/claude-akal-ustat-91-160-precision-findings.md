I have completed the bounded review. Report follows.

---

# Independent Claude review — Akal Ustat 91–160, revision R2

Reviewer: Claude (Opus 5). Author of the material under review: ChatGPT. **READ ONLY** — I edited nothing, approved nothing, admitted nothing, merged nothing.

`independentEditorial`, `qualifiedGurbani`, `qualifiedPunjabi` remain **PENDING**; `publicationAllowed` remains **false**.

## 1. What I actually read

All paths relative to `/Users/stevekhangura/Projects/glp001-full-granth-20261129/source`, evidence dir `evidence/full-granth/authoring/wave-20261129-02`.

**Complete, as instructed:**
- `review/claude-akal-ustat-91-160-r2-revision-pack.txt` — lines 1–185 (EOF). All five findings, all 14 before/after fields (CHANGE 0–13), the already-satisfied 141 block, source-inspection and review-limit blocks, canonical-output and manuscript blocks.
- `review/claude-akal-ustat-91-160-r2-author-response.json` — lines 1–545 (EOF). Five `findingDispositions`, full `sourceReinspection` (12 records + `localEvidence` + `limits`), `alreadySatisfied141Proof`, `historicalResponseCorrection`, `verification`, `changes` (all 14), `review`, `limits`.
- `review/claude-akal-ustat-91-160-r2-historical-response-correction.md` — lines 1–20 (EOF), both languages.
- `review/claude-akal-ustat-91-160-focused-findings.md` — lines 1–93 (EOF), including its §1 disclosure of partial manuscript coverage (~1,430/4,100 lines) and its explicit non-verification of hashes and canonical parity.

**Manuscript — partial and targeted, as instructed.** `review/dasam-akal-ustat-91-160.md` (4,100 lines); I read approximately 900 lines in these exact ranges: **1–60** (header/front matter, LEZ opening original rows), **505–634** (LEZ heading teaching, all of chhand 91 Simple/Detailed/Deep, 92–93 for context), **1125–1219** (chhands 108–110 complete, including 110 Detailed and Deep), **1540–1709** (LEZ close, **all 16 LEZ word notes**, LEZ reflection, **all 12 LEZ source declarations**, GAU header), **2290–2399** (GAU 127 close, **all of chhand 128**, 129–130), **2846–2909** (GAU reflection, **all 9 GAU source declarations**, TKA header and opening original rows), **3218–3269** (TKA heading Deep, **all of chhand 141**, opening of 142), **3790–3864** (TKA 157 Deep, **all of chhand 158**, 159 Detailed), **3955–4100** (TKA word notes from ਦਿਸ ਚਾਰ to end, TKA reflection, **all 9 TKA source declarations**).

**Source images — all twelve, complete full pages/spreads, opened this turn from `review-sources/`:** Harbans `page-080`, `-081`, `-083`, `-084`, `-089`, `-091`, `-097`, `-102`; Sardara `page-025`, `-028`, `-030`, `-032`. Each displayed whole — stanza, pad arth, running arth and continuations — not crops.

**Not read / not verified — stated plainly.** I did not compute any hash. I did not open `drafts/dasam/LEZ.json`, `GAU.json` or `TKA.json`, so I verified **no** canonical JSON equality, no byte-for-byte TKA identity, no normalized-hash claim, and no timestamp. I did not open `research/dasam-akal-ustat-91-160-r2-source-reinspection.json`, the receipt, the R1 response or the R1 pack this turn. I did not reopen the other 30 of the 42 cohort images. ~3,200 manuscript lines are unread this round. The `sourceReinspection` block lists `/tmp/pdfs/...` paths with their own SHA-256 values; I read the repository copies and cannot confirm they are the same bytes. Structural validation and manuscript parity are separately recorded by the project, not by me.

## 2. Material errors — none found

Across the fourteen changed fields I found **no material source-fidelity error and no mis-attribution**. Every substantive claim in the eight amended prose strings is directly confirmed by the pages I reopened. Details per question in §4.

## 3. Incomplete corrections (evidential layer, not meaning)

Two items. Both concern which source record carries the claim, not whether the claim is true. I verified both underlying claims are factually correct.

**I-1 · The 115 comparator is asserted without a cited source in the sections that assert it.** LEZ chhand 110 Deep (manuscript 1205/1207) and word note ਰੋਗ ਰਹਿਤਾ (1643/1645) both now state that Harbans gives disease-*removal* at **115**. Their reference lines (1209, 1647) read `original, h-106-110, s-28` only. Chhand 115 falls under **h-111-115** (LEZ `sources/5`), which is not referenced by either field and carries no R2 reread marker — even though the author did reopen Harbans PDF 91 (printed 86) for exactly this comparison and records it in the reinspection block. The cohort has an established convention for precisely this situation: TKA chhand 158 Deep cites the purpose-built cross-reference source `h-kalp-128` for its out-of-range claim about 128 (manuscript 3836, 4100). R2 strengthened the 115 cross-reference (it now appears in the word note as well as the Deep) without extending that convention. Either add the cross-reference source id, or drop the 115 sentence from these two fields. *(This gap pre-existed in R1's wording; R2 touched exactly these fields, so it is in scope.)*

**I-2 · The R2-5 reread of chhand 98 is not recorded in the locator that covers 98.** Six locators were amended with the bounded R2 reread sentence. Chhand 98 — one of the two loci the historical-response correction is about — sits under **h-96-100** (LEZ `sources/2`, manuscript 1691), which was *not* amended, although Harbans PDF 83–84 were reopened for it. The reread is recorded in the reinspection JSON and the correction note, but the source declaration a reader would consult for 98 does not show it. The same pattern applies to h-111-115 for the 115 comparator (see I-1). Not an error of fact; an asymmetry in the evidence trail.

## 4. The five bounded questions

**Q1 · 110 — padarth/arth/removal split. Accurate, and the layers are correctly kept apart.** Confirmed from the pages:

| Layer | Page | What it gives |
|---|---|---|
| Harbans, printed stanza | PDF 89 / printed 84 | `ਰੋਗ ਹਰਤਾ` |
| Harbans, pad arth | PDF 89 | `ਹਰਤਾ–ਦੂਰ ਕਰਨ ਵਾਲੇ` → removal |
| Harbans, running arth | PDF 89 | `ਰੋਗਾਂ ਤੋਂ ਰਹਿਤ` → disease-free |
| Sardara, printed stanza | spread 28 / printed 53 | `ਰੋਗ ਹਰਤਾ` |
| Sardara, running arth | spread 28 | `ਰੋਗਾਂ ਨੂੰ ਹਰਨ ਵਾਲੇ` → removal (no separate pad arth for this word) |
| Harbans 115, running arth | PDF 91 / printed 86 | `ਰੋਗ ਨੂੰ ਨਾਸ ਕਰਨ ਵਾਲਾ` → removal |

The revised Deep and word note state exactly this in both languages, and the sentence "Support for the pinned ਰਹਿਤਾ therefore comes specifically from Harbans Singh's running arth here, not from agreement between all these explanations" is the correct characterisation — Harbans's arth literally uses ਰਹਿਤ. No agreement is inferred where the layers differ. The claim "Both consulted prints have ਹਰਤਾ" is confirmed on both pages. The Punjabi pair is a faithful rendering of the English, not a looser one.

**Q2 · 128 — Puranic attribution. Now exact, in both languages.** Harbans PDF 97 / printed 92 pad arth: `ਕਲਪ–ਪੁਰਾਣਾਂ ਅਨੁਸਾਰ ਬ੍ਰਹਮਾ ਦਾ ਇਕ ਦਿਨ, ਜੋ 4320000000 ਵਰ੍ਹੇ` — the Puranas are named. Sardara spread 30 / printed 57 pad arth gives `ਬ੍ਰਹਮਾ ਦਾ ਇਕ ਦਿਨ (ਜਿਸਦਾ ਸਮਾਂ 4 ਅਰਬ 32 ਕਰੋੜ ਵਰ੍ਹੇ ਹੈ)` — **no** Puranic label at 128. Sardara does name the Puranas at **139**, spread 32 / printed 60, and the author correctly did not import that back into the 128 entry. The amended EN (manuscript 2324) and PA (2326) both say the day and figure jointly, then assign the Puranic naming to Harbans alone at this locus. Exact.

I also checked whether the narrowing is complete elsewhere in the cohort: GAU 129 Deep (2366) says only that both commentators explain the scale at 128 — true, no Puranic claim; TKA 158 Deep (3832) says the kalps retain "the traditional cosmological scale explained at 128" — no Puranic claim; and the `h-kalp-128` locator (4100) attributes the Puranic definition to a Harbans-only source. The correction leaves no surviving joint Puranic attribution. Complete.

**Q3 · 91 — deceit/treachery. Accurate to both local explanations.** Harbans PDF 80 / printed 75: pad arth `ਦ੍ਰੋਹੰ–ਧਰੋਹ`, running arth `ਧੋਖਾ`. Sardara spread 25 / printed 47: pad arth `ਦ੍ਰੋਹੰ–ਧੋਖਾ`, running arth `ਧੋਖਾ`. Both read deceit/treachery; "hostility" was indeed too broad, and the replacement is supported by both sources at both layers. The original `ਦ੍ਰੋਹੰ` row (manuscript line 29) is unchanged. The same sentence's ਦ੍ਵੈਖੰ/ਦਵੈਤ claim remains confirmed on both pages, and the raag split (Harbans `ਰਾਗਾ (ਪਿਆਰ)` / Sardara `ਰਾਗ–ਸੰਗੀਤ`) is confirmed. Surrounding meaning preserved; the sentence gained an attribution and lost nothing.

**Q4 · 141 — yes, already present in the unchanged R1/current Deep paragraph.** I read manuscript lines **3254 (English) and 3256 (Punjabi)** directly. Both name the split explicitly: Sardara mountain, Harbans's local sky reading as a named alternative, original unchanged. This is confirmed against the pages — Harbans PDF 102 / printed 97 pad arth `ਮੇਰੁ–ਆਕਾਸ਼` with the running arth also giving sky; Sardara spread 32 / printed 61 pad arth `ਮੇਰੁ=ਪਰਬਤ` with the running arth also giving mountain. **This is an existing accurate paragraph, not a new correction**, and it should not be scored as one. The prior report's §7 item 4 was raised because its disclosed manuscript read stopped at line 3252, two lines short of the paragraph; I confirm the omission was the earlier reviewer's, and that the author correctly recorded `ALREADY_SATISFIED_IN_R1_NO_CANONICAL_CHANGE` with no canonical change rather than manufacturing an edit. I make no claim that the earlier narrower read included it. *(I did not verify the byte-identity of TKA.json or the commit hash; the paragraph's presence and correctness in the current manuscript is what I checked.)*

**Q5 · The historical-response note. Correct, and it does not rewrite history.** Harbans prints **ਗੋਹੰ**, not ਗੇਹੰ, at both loci — PDF 80 / printed 75 pad arth `ਗੋਹੰ–ਘਰ` for chhand 92, with the running arth on PDF 81 / printed 76 giving `ਕੋਈ ਘਰ ਹੈ`; PDF 83 / printed 78 pad arth `ਗੋਹੰ–ਘਰ` for chhand 98, with the running arth continuing to PDF 84 / printed 79 and giving `ਕੋਈ ਘਰ ਹੈ`. So the printed headword is corrected *and* the house reading the R1 response relied on is independently supported in both padarth and complete running arth — the note's two halves are both right. Sardara's contrasting `ਗੇਹੰ–ਪਕੜ ਜਾਂ ਲਗਾਉ` (spread 25, with `ਧਾਮੰ–ਘਰ ਜਾਂ ਟਿਕਾਣਾ`) is confirmed, so the house/grasp distinction the note preserves is sound.

On preservation: the correction is a **separate file**; it states that the R1 response, pack, source record, validation and handoff remain unchanged as historical evidence and that it supersedes only the headword transcription; it disclaims any exhaustive re-collation of the word. That is the right disposition. Two things worth recording: (a) I did not compute hashes, so I confirm the note's *stated* preservation posture, not the byte-level immutability of the R1 files; (b) the note bounds itself to 92 and 98, which are the loci the R1 response actually quoted — but note that Harbans also prints ਗੋਹੰ at 99 (visible on PDF 84, printed 79), so the disclaimer against exhaustive collation is doing real work and should not be read as implying the form is confined to two loci. Separately: **the manuscript itself never carried this error.** Chhand 92 Detailed (manuscript 579/581) attributes the house and work readings to Harbans without quoting a spelling, and assigns `ਗੇਹੰ` only to Sardara, which is what Sardara prints. The error was confined to the response document, and that is where it has been corrected.

## 5. Verification of all fourteen changed fields

All eight amended prose strings are present in the current manuscript **character-for-character as the pack's AFTER text**, at these loci:

| # | Pointer | Manuscript line | Status |
|---|---|---|---|
| 0 | `LEZ/sections/1/detailed/0/text/en` | 545 | matches AFTER |
| 1 | `LEZ/sections/1/detailed/0/text/pa` | 547 | matches AFTER |
| 2 | `LEZ/sections/20/deep/0/text/en` | 1205 | matches AFTER |
| 3 | `LEZ/sections/20/deep/0/text/pa` | 1207 | matches AFTER |
| 4 | `LEZ/wordNotes/11/meaning/en` | 1643 | matches AFTER |
| 5 | `LEZ/wordNotes/11/meaning/pa` | 1645 | matches AFTER |
| 6 | `GAU/sections/8/detailed/1/text/en` | 2324 | matches AFTER |
| 7 | `GAU/sections/8/detailed/1/text/pa` | 2326 | matches AFTER |

Section indices check out against the manuscript: `LEZ/sections/1` is chhand 91, `LEZ/sections/20` is chhand 110, `GAU/sections/8` is chhand 128 (each unit's `sections/0` is its `ਤ੍ਵ ਪ੍ਰਸਾਦਿ` heading). `LEZ/wordNotes/11` is the ਰੋਗ ਰਹਿਤਾ note on row BAKN — eleventh in document order, correct.

All six source-locator amendments are present and match AFTER: `LEZ/sources/1` = h-91-95 (line 1690), `LEZ/sources/4` = h-106-110 (1693), `LEZ/sources/7` = s-25 (1696), `LEZ/sources/10` = s-28 (1699), `GAU/sources/2` = h-126-130 (2854), `GAU/sources/6` = s-30 (2858). Each appends only the bounded R2 reread sentence plus the explicit statement that `inspectedAt` retains the earlier complete-range R1 time; the preceding R1 text, PDF SHA strings and per-chhand mappings are byte-identical to BEFORE as printed in the pack. The per-chhand mappings in those locators are consistent with what I saw on the pages (91 on PDF 80; 92 on 80–81; 110 on 89; 128 on 97; 141 on 102).

**Surrounding meaning preserved in all eight.** Every amendment is additive or substitutive within one clause; no opening or closing argument changed. At 110 the R1 sentence "The textual distinction also needs a local distinction in explanation" was dropped and replaced by a more precise frame — a small loss of the explicit *textual*-vs-*explanatory* signpost, but the Detailed paragraph immediately above (manuscript 1197/1199) still carries the textual point, so nothing is orphaned. At 128 the replacement of "through the traditional Puranic day of Brahma" with "as a day of Brahma" plus a split attribution keeps the anti-concordism sentence intact. At 91 the clause gained an attribution for ਦ੍ਰੋਹੰ and retains the ਦ੍ਵੈਖੰ and raag material unchanged.

## 6. Each R2 disposition, assessed

| ID | Author status | My assessment |
|---|---|---|
| R2-1 | ACCEPTED_CORRECTED | **Sound.** The three-way split is real on the pages and is now stated at both layers in both languages. See I-1 for the 115 citation gap. |
| R2-2 | ACCEPTED_NARROWED | **Sound and complete.** Narrowing is exact at 128 and no joint Puranic attribution survives at 129, 158 or in TKA's cross-reference source. |
| R2-3 | ACCEPTED_CORRECTED | **Sound.** Both sources support deceit/treachery at both layers; original unchanged. |
| R2-4 | ALREADY_SATISFIED_IN_R1_NO_CANONICAL_CHANGE | **Correct disposition.** The paragraph exists at 3254/3256 and is accurate against both pages. Declining to convert a reviewer omission into an author correction is the right call. |
| R2-5 | ACCEPTED_HISTORICAL_RESPONSE_NOTE_ONLY | **Sound**, with the caveats in Q5 and the locator asymmetry in I-2. |

The author's self-stated limits (no new Claude review claimed, no exhaustive recollation, no qualified clearance, historical records preserved rather than edited) accurately describe what I can see in the artefacts.

## 7. Residual precision questions for qualified review

Small, non-blocking, and all for qualified Gurbani/Punjabi reviewers rather than for another model pass.

1. **91 — per-layer attribution not applied.** The amended EN pools both commentators under "deceit or treachery" and the PA under "ਧੋਖਾ ਜਾਂ ਧਰੋਹ". The pages support a finer statement: Harbans pad arth ਧਰੋਹ with running arth ਧੋਖਾ; Sardara ਧੋਖਾ at both layers. The cohort applies exactly this discrimination at 110 and at the ਤੇਜ ਅਤੇਜ note; qualified review may want it here for consistency. Not wrong as it stands — nothing is mis-assigned.
2. **110 word note vs. Deep, layer naming.** The Deep says Sardara's *running* arth; the word note says "Sardara Singh's arth". Both are correct terminology, and Sardara gives no separate pad arth for this word at 110 — but the word note could mirror the Deep's explicitness.
3. **141 — phrasing and the absence of a word note.** "Meru is read as the mountain in Sardara Singh here" is marginally open between *Sardara reads it as mountain* and *the teaching reads it as mountain, following Sardara*. In fact the teaching commits to neither — Simple says "cosmic heights" (3232) and Detailed leaves ਮੇਰੁ untranslated (3240) — so the paragraph is defensible; a qualified reader may still want it tightened. Relatedly, this sky/mountain split has no ਮੇਰੁ word note, whereas comparable named splits in this cohort usually do. Note that 142's `ਮੇਰ ਆਕਾਸ` is a different original pairing and does not resolve the 141 question.
4. **128 — printed numeral forms differ.** Harbans prints `4320000000`; Sardara writes `4 ਅਰਬ 32 ਕਰੋੜ`. The teaching normalises both to 4,320,000,000, which is numerically exact. Where this cohort elsewhere records print-form differences, qualified review may want the differing presentations noted — a presentational point only.

## 8. Gate status

I approve nothing and I changed nothing. No file was edited, no lesson admitted, no publication enabled.

- `independentEditorial`: **PENDING** — I am a model reviewer, not the independent editorial gate.
- `qualifiedGurbani`: **PENDING**
- `qualifiedPunjabi`: **PENDING**
- `publicationAllowed`: **false**

The fact that this review agrees with the author on all five dispositions is **not** qualified approval, and repeated model agreement across R1 and R2 does not substitute for any of the three pending gates. My confirmations cover source fidelity on twelve pages and text presence in the manuscript ranges listed in §1 — nothing about hashes, canonical JSON equality, corpus identity, timestamps, rights or terminology, which remain for the parties who actually perform those checks.
