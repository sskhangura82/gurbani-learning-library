# SECOND FOCUSED MODEL RECHECK — SGGS Siree Raag, provider groups 29–40

**Reviewer:** Claude (Opus 5), independent model reviewer. Read-only: no file edited, no gate changed, nothing approved, admitted, merged or published.
**Baseline:** c318d1d9 · **Current manuscript:** `review/sggs-sireeraag-29-40.md` (author-declared SHA a2f34b79…, 251760 bytes, 3464 lines)
**Scope:** all 25 unique finding IDs (M1, P1–P19, S1–S5) and all 71 changed string fields across 10 changed drafts.

---

## 1. Read coverage (exact)

| Input | Read |
|---|---|
| `claude-sireeraag-29-40-findings.md` | complete, 129/129 lines |
| `claude-sireeraag-29-40-revision-pack.txt` | **complete, 832/832 lines** — all 71 before/after pairs, all pinned-original context blocks, all 12 hash entries, all dispositions/locators, source-inspection and selector blocks |
| `claude-sireeraag-29-40-author-response.json` | **complete, 2541/2541 lines** (read in bounded ranges 1–735, 736–1155, 1156–1575, 1576–1995, 1996–2415, 2416–2541) |
| `review-sources/darpan-0024…0029.txt` | complete: 48 / 52 / 35 / 38 / 31 / 35 lines — original passages, pad arth, running arth and notes, whole shabads across Ang boundaries |
| `srigranth-25-t1.txt` | lines 205–258 (includes 225–234, ਘਰੁ ੫ through ਸੁਖੁ ਹੋਵੈ ਸੇਵ ਕਮਾਣੀਆ) |
| `srigranth-25-t2.txt` | lines 213–258 (same span) |
| `srigranth-25-t1/-t2-translator-selector.html` | complete, both |
| Current manuscript | bounded reads at 1–150, 236–265, 296–470, 580–591, 592–841, 1148–1242, 1240–1499, 1700–1856, 1905–2254, 2290–2689, 2990–3130, 3119–3130, 3130–3319, 3340–3449 — **≈1,900 of 3,464 lines**, containing **all 71 changed strings in situ** plus their adjacent pinned rows and neighbouring level paragraphs. Unaffected bulk (and the two unchanged groups) deliberately not re-read. |

**Reconciliation of the 71 fields** (pack vs. author-response `changes` array vs. manuscript): FKC 9, AD1 5, A4F 7, 63C 7, TUL 6, 2Z3 4, NFW 13, 3HE 12, 32L 4, 1V7 4 = **71 ✓**. Every one appears in the current manuscript with text identical to the pack's `after`. The author response contains **no extra edit records** beyond these 71, and no edit pointer outside the ten changed groups. GKL and LEC: before = current SHA, `changed: false`, and no pointer references them ✓. Gates in the response: `independentEditorial / qualifiedGurbani / qualifiedPunjabi = PENDING`, `publicationAllowed: false` ✓ (also per-file, 12/12).

### Limits of this recheck
- **No hash recomputation is available to me.** Every SHA-256 in the pack and response (manuscript, 12 drafts, caches, selector JSON, historical evidence) is **unverified by me**; I report them only as author-declared.
- I reviewed the **manuscript rendering**, not the canonical `drafts/sggs/*.json`; divergence between them is unverified.
- Commentary of record = the local extracted Darpan `.txt` files; I did not re-fetch the live site or read the `.html` copies. srigranth is mediated website text for the recorded bounded passage only — no claim about complete translator editions.
- Single primary commentary is accepted by design; I do not request a second commentary.
- This is a model editorial report only: **not** qualified Gurbani review, qualified Punjabi review, or rights review.

---

## 2. Original-text and structural integrity

All pinned rows inside every changed section were compared character-by-character with Darpan's printed originals on pp. 24–29: FKC (BHM8–4GE8), AD1 (X87P–2YXZ), A4F (LGVM–HJ4E), 63C (0CU0–E27J), TUL (W0LV–ZU14), 2Z3 (G7BQ/GTZ4/N7AA/5BD6, NWRX–YFA9, LLKD/SG83), NFW (0PUJ–VVVZ), 3HE (18XF–0DBB), 32L (C3CE–YAGD), 1V7 (SLH7–3T8W). **No divergence.** Irregular spellings ਮਿਆਨੋੁ/ਜਹਾਨੋੁ/ਪਰਵਾਨੋੁ preserved; ਨ ਪਾਵਈ kept as pinned although Darpan's pad-arth headword prints ਪਾਵਹੀ; display phrasing marks unchanged. No immutable row was altered to match a commentary. All edits are within existing lines, which is consistent with the unchanged 3464-line count.

---

## 3. Verification of each disposition against the complete source passages

Representative source anchors I confirmed verbatim: ਗੁੱਸੇ ਵਿਚ ਨਹੀਂ ਆਉਂਦਾ / ਖਸਮ / ਮਾਲਕ (darpan-25 l.13); ਉਹ ਪਰਮਾਤਮਾ ਹੀ … ਦੇਂਦਾ ਭੀ ਹੈ ਤੇ ਲੈ ਭੀ ਲੈਂਦਾ ਹੈ (l.12); ਨਾਹ ਮੈਨੂੰ ਮਾਛੀ ਦੀ ਸਮਝ ਹੈ, ਨਾਹ ਹੀ ਉਸ ਦੇ ਜਾਲ ਦੀ (l.23); ਦਾਨਾ = ਜਾਣਨ ਵਾਲਾ, ਬੀਨਾ = ਵੇਖਣ ਵਾਲਾ (l.17) with ਜਿਧਰ ਵੇਖਦੀ ਹਾਂ ਉਧਰ ਉਧਰ ਤੂੰ … ਹੈ (l.22); ਉਹੀ ਹਰੇਕ ਜੀਵ ਨੂੰ ਕਬੂਲ ਕਰਨਾ ਪੈਂਦਾ ਹੈ (l.26); (ਸਿਮਰਨ ਦੇ) ਤੇਲ ਤੋਂ ਬਿਨਾ (l.43) and ਇਹ ਨਾਮ-ਤੇਲ ਹੋਵੇ (l.46); ਮੈਂ ਸਦਾ ਡਰਾਉਣੇ ਵਿਗੜੇ ਰੂਪ ਵਾਲਾ (darpan-24 l.42) and ਮੈਂ ਨੀਚ ਤੇ ਨੀਵੇਂ ਅਸਲੇ ਵਾਲਾ ਹੋ ਗਿਆ ਹਾਂ (l.43); ਪਰ ਇਹ ਸਮਝ ਉਸ ਮਨੁੱਖ ਨੂੰ ਆਉਂਦੀ ਹੈ ਜਿਸ ਨੂੰ (ਗੁਰੂ ਆਪ) ਸਮਝਾਏ (darpan-26 l.12); ਸਚੁ = ਸਦਾ-ਥਿਰ ਪ੍ਰਭੂ ਦਾ ਨਾਮ (l.22) with ਸਿਮਰਨ ਦੀ ਕਮਾਈ (l.27); ਜੇ ਤੂੰ … ਭੋਗ ਲਏਂ … ਨਹੀਂ ਲੱਭ ਸਕੇਂਗਾ … ਜੂਨਾਂ ਵਿਚ ਪਿਆ ਰਹੇਂਗਾ (l.30); ਉਹ ਉਸ ਤੋਂ ਮੁੜ ਕਦੇ ਵਿੱਛੁੜਦੇ ਨਹੀਂ (darpan-27 l.13); ਕੋਈ (ਆਪਣੇ ਉੱਦਮ ਨਾਲ …) ਮਿਟਾ ਨਹੀਂ ਸਕਦਾ (l.15) with (ਇਹ ਸੰਸਕਾਰ ਮਿਟਦੇ ਹਨ ਗੁਰੂ ਦੀ ਸਰਨ ਪਿਆਂ…) opening stanza 4 (l.16); (ਗੁਰੂ-) ਪਾਰਸ ਨੂੰ ਮਿਲਿਆਂ (l.16); ਮਰਦੇ = ਆਤਮਕ ਮੌਤ ਸਹੇੜਦੇ ਹਨ (l.22, l.28); ਹਰੀ ਦੇ ਚਰਨਾਂ ਵਿਚ ਲੀਨ ਹੋ ਕੇ (l.34); ਅਗਾਂਹ ਦਰਗਾਹ ਵਿਚ ਭੀ ਥਾਂ ਨਹੀਂ ਮਿਲਦਾ / ਠਉਰੁ = ਥਾਂ, ਆਸਰਾ (l.32, l.24); ਜੇ ਮਨੁੱਖ ਗੁਰੂ ਦੀ ਸਰਨ ਪੈ ਕੇ … ਵਿਚਾਰ ਕਰਦਾ ਰਹੇ (darpan-28 l.25); ਆਤਮਕ ਮੌਤ ਸਹੇੜ ਕੇ ਖ਼ੁਆਰ ਹੋ ਹੋ ਕੇ ਜਨਮ-ਮਰਨ ਦੇ ਗੇੜ ਵਿਚ (darpan-29 l.14, pad arth l.9).

**P13 locality — specifically checked as instructed and correct.** NFW 57QV's local Darpan text carries only ਭਟਕ ਭਟਕ ਕੇ … ਖ਼ੁਆਰ (distress); no ਆਤਮਕ ਮੌਤ gloss exists there, and **none was inserted** — the NFW repair is distress + the ਕੋਇ ਨ ਮੇਟਣਹਾਰੁ clause under P11. 3HE D698 (ਮਰਦੇ, darpan-27) and 1V7 D5UK (ਮਰਿ ਜੰਮਹਿ ਹੋਇ ਖੁਆਰੁ, darpan-29) are treated as separate passages from their own pad arth and arth. No generic rule was applied across the cohort.

**63C translator claims — re-verified.** `t1` selector line 2 `<option SELECTED …t=1…>Dr. Sant Singh Khalsa`; `t2` selector line 3 `<option SELECTED …t=2…>Bhai Manmohan Singh`. t1 l.230 "Let the **reading** of your prayer book"; t2 l.230 "Let the **practise of reciting** the religious boo[k]s". The revised Deep paragraph names each witness separately and concedes Manmohan's practice element — exact, with no manufactured agreement. The ਅਛਲ word note (unchanged) correctly keeps Maya/mammon with Darpan + Manmohan, Divine wording with Khalsa, and discloses that the row states no noun. The duplicated Sahib Singh teeka displayed on both srigranth pages is documented as observed and **not** counted as an independent source — sound discipline.

---

## 4. Finding-disposition table

| ID | Author disposition | My verdict on the current text |
|---|---|---|
| **M1** | ACCEPTED | **Resolved.** ਅਹੰਕਾਰੀ deleted (ms. 433); Punjabi now matches both Darpan's plain ਗੁੱਸਾ and the unchanged English. |
| P1 | ACCEPTED | **Resolved in meaning** (ms. 80/84/92/96); ਬਿਕਰਾਲ now at Simple in both languages and relocated to the Rahao. New English wording defect → **N4**. |
| P2 | ACCEPTED | Resolved; ਵੇਸ/guise carried at Simple, word-note safeguard intact (ms. 33/37, 259). |
| P3 | ACCEPTED | Resolved; Master/ਮਾਲਕ, Darpan's own term (ms. 405/409). |
| P4 | ACCEPTED | Resolved; Divine named as giver/withdrawer of ਸੂਝ (ms. 358/362). |
| P5 | ACCEPTED | Resolved; Punjabi now states the lack of understanding (ms. 638). |
| P6 | ACCEPTED | Resolved; ਦਾਨਾ ਬੀਨਾ restored and presence replaces borrowed sustenance (ms. 589/593). |
| P7 | ACCEPTED | Resolved at all three levels (ms. 1425/1429/1437/1441/1449/1453). English Simple tautology → **N5**. |
| P8 | ACCEPTED | Resolved; direct ਤੂੰ/you and both outcomes at Detailed (ms. 1848/1852); pinned spelling untouched. |
| P9 | ACCEPTED | Resolved; Simple now matches the local ਸਚੁ pad arth and the Detailed (ms. 1746/1750). |
| P10 | ACCEPTED | Resolved; non-separation + ਨਿਜ ਘਰਿ in Darpan's order (ms. 2018/2022/2030/2034). |
| P11 | ACCEPTED | Resolved; ਖੁਆਰੁ, ਕੋਇ ਨ ਮੇਟਣਹਾਰੁ, and the stanza-4 bridge sentence cited (ms. 2157/2161/2169/2173). |
| P12 | ACCEPTED | Resolved; Guru named as ਪਾਰਸ in Detailed and word note; gold/ਪਾਰਸ distinction kept (ms. 2216/2220/2295/2297). |
| **P13** | ACCEPTED_WITH_SCOPE_QUALIFICATION | **Resolved, and the qualification is correct** — see §3. No spiritual-death gloss imported into NFW 57QV; 3HE and 1V7 handled from their own passages. |
| P14 | ACCEPTED | Resolved; ਸਮਾਇ absorption added at Simple and Detailed (ms. 2576/2580/2588/2592). |
| P15 | ACCEPTED | Resolved; both ਗੁਰਮੁਖੀ formulations replaced (ms. 3036, 3128). |
| P16 | ACCEPTED | Resolved; ਤੁਹਾਡੀ ਸਮਝ (ms. 2305). |
| P17 | ACCEPTED | Resolved; each translator's emphasis named separately and accurately (ms. 1209/1213). Optional disclosure point → **R2**. |
| P18 | ACCEPTED | Resolved; remembrance-oil and Naam-oil both attributed, question and answer still separate (ms. 1151/1155/1242/1246). |
| P19 | ACCEPTED | Resolved; "every being must accept" / ਹਰੇਕ ਜੀਵ ਨੂੰ (ms. 774/778). |
| **S1** | PARTIALLY_ACCEPTED | **Addressed as scoped.** Both named examples are now source-grounded exegesis (A4F ms. 752/756; 3HE ms. 2553/2557) and I accept the refusal of a broad stylistic rewrite. Two side-effects → **N2, N3**. |
| S2 | ACCEPTED | Resolved; ਪਰਖਦਾ (ms. 1376). |
| S3 | ACCEPTED | Resolved; plain register, self-accusatory force retained (ms. 259). |
| **S4** | ACCEPTED | **Addressed but introduces a new source-attribution defect → N1.** |
| S5 | ACCEPTED | Resolved; Darpan's self-application of ਨੀਚ ਸਨਾਤਿ stated, ਚੰਡਾਲ still tied to inward lust/anger (ms. 139/143). |

**Resolution count: 24 of 25 fully resolved; S4 addressed with one new defect; S1 addressed as scoped with two stylistic side-effects.** No material error remains outstanding from the first report.

---

## 5. New findings from this recheck

**Minor precision — source attribution (1)**

- **N1 — 32L · stanza-3 · Detailed · English + Punjabi · KTCK** (ms. 3090, 3094; also echoed in the 32L source-declaration locator at ms. 3189).
 *Current claim:* "Darpan **explicitly cautions** the reader to distinguish this **relative ਜਿ** from the **conditional ਜੇ**" / "ਸੰਬੰਧ ਦੱਸਣ ਵਾਲੇ ਜਿ ਅਤੇ ਸ਼ਰਤ ਦੱਸਣ ਵਾਲੇ ਜੇ …ਸਪਸ਼ਟ ਟਿੱਪਣੀ".
 *Source:* darpan-0028 l.21 prints only `ਜੇ = ਜੇਹੜਾ {ਨੋਟ: ਲਫ਼ਜ਼ 'ਜਿ' ਅਤੇ 'ਜੇ' ਵਿਚ ਫ਼ਰਕ ਚੇਤੇ ਰੱਖਣ ਜੋਗ ਹੈ}`. Darpan (a) never labels either form relative or conditional, and (b) attaches the **relative** sense ਜੇਹੜਾ to its headword **ਜੇ** here — the opposite assignment to the one now credited to it. The relative reading of the pinned ਜਿ is still well supported by the running arth ("ਜੇਹੜਾ ਮਨੁੱਖ … ਕਦੇ ਹਾਰ ਕੇ ਨਹੀਂ ਆਉਂਦਾ"); only the attributed labelling is unsupported. The author's own rationale notes the glossary heading prints ਜੇ, but that nuance did not reach the published sentence.
 *Bounded remedy:* "Darpan notes that the difference between ਜਿ and ਜੇ is worth keeping in mind, and glosses the word here with the relative ਜੇਹੜਾ," with the parallel Punjabi; leave the pinned ਜਿ and the rest of the paragraph untouched.

**Minor precision — English wording (1)**

- **N4 — FKC · rahao · Detailed · English · HGP5** (ms. 92). "The Rahao turns from the frightening, distorted form **the Rahao itself names** to the possibility of rescue" is self-referential and repeats "Rahao" inside one clause; the Punjabi parallel (ms. 96, "ਰਹਾਉ ਆਪਣੇ ਅੰਦਰ ਦੱਸੇ …") reads cleanly. *Remedy:* "…from the frightening, distorted form it names in its own second line to the possibility of rescue."

**Optional style (3)**

- **N2 — A4F · stanza-3 · Deep Study** (ms. 752/756). The replacement sentence is source-correct (darpan-25 l.25) but now restates Simple ("has no other door to approach… entrusts both life and body", ms. 728) and Detailed ("ਬਿਆ ਦਰੁ widens… ਜੀਉ ਪਿੰਡੁ brings inner life and bodily existence together", ms. 740). The first report had verified level-distinctness across all 63 sections; this one paragraph now duplicates rather than deepens, and the sentence it replaced did distinct work (no warrant for withholding practical care).
- **N3 — 3HE · stanza-4 · Deep Study** (ms. 2553/2557). The new ਆਗੈ ਠਉਰੁ gloss is a genuine source gain, but the paragraph's first and third sentences now overlap §4 Detailed (ms. 2541: Darpan on ਪਗਿ ਖਿਸਿਐ as the collapse of bodily life; stanza ending on ਜਿਸੁ ਨਦਰਿ ਕਰੇ), and the dropped sentence carried two interpretive limits — not reducing "ahead" to a present feeling, and not assessing an individual's final destiny. *Remedy for N2/N3:* keep the new source material where it is and re-differentiate the Deep paragraph, optionally restoring one interpretive-limit clause.
- **N5 — TUL · stanza-1 · Simple · English** (ms. 1425). "This **understanding** comes to the person whom the Guru enables to **understand**" is tautological; the Punjabi is idiomatic. *Remedy:* "…whom the Guru brings to this understanding."

**Residual, pre-existing (not regressions) (2)**

- **R1 — AD1 · stanza-2 · Deep · EN + PA** (ms. 429, 433). "creatures' boasting" / "ਜੀਵਾਂ ਦੀ ਬੜਬੋਲੀ" is credited to Darpan at stanza 2, where the arth speaks of beings taking **pride** in the God-given intellect (darpan-25 l.13); ਬੜਬੋਲੇ is Darpan's gloss of ਬੋਲਵਿਗਾੜ in **stanza 3** (ll.9, 14). Defensible as a whole-shabad reading — stanza 3 does weigh spoiled speech with grace rather than anger — but the stanza-level locality is loose. Unchanged by this revision; optional refinement only.
- **R2 — 63C · stanza-2 · Deep** (ms. 1209). The cached Manmohan witness reads "religious **booms**" (a typographical corruption of "books"); the teaching paraphrases "religious books". Because it is a paraphrase and not a quotation, no misquotation occurs, and the author response records the typo. Optional: note the cached corruption in the manuscript, or leave as is.

---

## 6. Regression check and disposition

- **No regression** in originals, pinned-row locators, Ang/pagination handling, numbering notes, translator attributions, or sensitive-vocabulary framing. FKC's birth-group safeguards, 2Z3's targeting of the acquisitive imagined possessor, NFW stanza 5's refusal to moralise material need, and 3HE's ਨਦਰਿ agency distinction all survive the edits intact.
- **One new source-attribution defect (N1)** and **one new English wording defect (N4)** were introduced by the S4 and P1 edits respectively; three optional-style items (N2, N3, N5) follow from the S1 and P7 edits.
- Nothing in the revised cohort manufactures source agreement, misnames a translator, applies a generic theological rule across passages, or alters an immutable row to match a commentary.
- **Remaining substantive issue: N1 only** (clause-level; no re-authoring required). N4 is a one-clause readability fix; N2/N3/N5 are optional.
- **Independent editorial gate: PENDING. Qualified Gurbani gate: PENDING. Qualified Punjabi gate: PENDING. Rights gate: PENDING. publicationAllowed: false.**
- This model report is not qualified approval, admits no runtime lesson, and recomputes no hash; the author-declared hashes and original-authorship declarations remain independently unverified by me for the tool reasons in §1.
