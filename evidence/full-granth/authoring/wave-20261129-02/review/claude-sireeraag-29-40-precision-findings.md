## Third bounded recheck — SGGS Siree Raag, provider groups 29–40 (revision 2)

**Reviewer:** Claude (Opus 5), independent model reviewer. **Read-only: no file edited, no gate changed, nothing approved, admitted, merged or published.** Input commit `c080d8e2a2b7ebd6e0b86d360353ded270707af0`.

---

### 1. Actual coverage

| Input | Read |
|---|---|
| `claude-sireeraag-29-40-focused-findings.md` | **complete, 117/117 lines** |
| `claude-sireeraag-29-40-r2-revision-pack.txt` | **complete, 289/289 lines to EOF** — all 12 hash entries, all 7 dispositions + source-reread block, all 11 before/after pairs with their pinned-original context blocks |
| `claude-sireeraag-29-40-r2-author-response.json` | **complete, 1066/1066 lines** (bounded reads 1–894, 894–1066) |
| `review-sources/darpan-0025.txt` | complete, 52/52 |
| `review-sources/darpan-0027.txt` | complete, 38/38 |
| `review-sources/darpan-0028.txt` | complete, 31/31 |
| `review-sources/darpan-0024.txt` | lines 24–48 to EOF (shabad 29 original, pad arth, full arth). **Lines 1–23 not re-read** this pass — earlier shabads, not touched by any amendment |
| `review-sources/darpan-0026.txt` | lines 1–18 of 35 (TUL shabad 34 complete: original, pad arth, Rahao, all stanza arth). **Lines 19–35 not re-read** — later shabads, not touched |
| `review-sources/srigranth-25-t2.txt` | lines 222–237 only (the R2 witness line 230 and its neighbours) |
| `review-sources/srigranth-25-t1.txt`, selector HTMLs, `.html` caches | **not read this pass** — 63C is unchanged (before = after), so its t1 claim stands as verified in pass 2 |
| Current manuscript `review/sggs-sireeraag-29-40.md` | bounded reads 60–109, 400–444, 666–707, 706–765, 1186–1221, 1405–1459, 2512–2566, 3050–3109, 3175–3199 ≈ **390 of 3,464 lines** |

**Reconciliation of the 11 changed strings.** Pack vs. response `changes` array vs. manuscript: FKC 1 (detailed/en), AD1 2 (deep en+pa), A4F 2 (deep en+pa), TUL 1 (simple/en), 3HE 2 (deep en+pa), 32L 3 (`/sources/1/locator` + detailed en+pa) = **11, across 6 drafts ✓**. Every one appears in the manuscript **character-identical to the pack's `after`** at ms 92, 429/433, 752/756, 1425, 2553/2557, 3090/3094, 3189. The response contains no edit record outside these 11 and no pointer into GKL, 63C, 2Z3, NFW, LEC or 1V7. All pinned original rows in and adjacent to every edited section are unchanged, including `KTCK · ਜਿ ਕਦੇ. ਨ ਆਵੈ ਹਾਰਿ` (the ਜਿ was **not** aligned to Darpan's ਜੇ headword) — confirmed against darpan-0028 l.17 and the other pinned blocks against darpan-0024 l.32, darpan-0025 l.16, darpan-0026 l.5, darpan-0027 l.19. **No original changes ✓.**

**Limits of this pass.** No hash is recomputed: every SHA-256 in the pack and response (manuscript `c762dcdd…`, 12 draft before/after, caches, historical evidence, frozen 77–88) is **author-declared and unverified by me**. I read the **manuscript rendering only** — I make **no claim of canonical `drafts/sggs/*.json` parity**. Changes outside the ~390 manuscript lines I read are unverified this pass. Single primary commentary accepted by design. This is a model editorial report: **not** qualified Gurbani, qualified Punjabi or rights review.

---

### 2. Disposition of each finding

| ID | Author disposition | My verdict |
|---|---|---|
| **N1** (32L ਜਿ/ਜੇ) | ACCEPTED | **Resolved.** See §3. |
| **N4** (FKC Rahao EN) | ACCEPTED | **Resolved.** ms 92: "…the frightening, distorted form named in its second line toward the possibility of rescue." Self-reference gone, one "Rahao" per clause. ਬਿਕਰਾਲ *is* in the Rahao's second tuk (`HGP5`, darpan-0024 l.32); pad arth ਬਿਕਰਾਲ = ਡਰਾਉਣਾ (l.36) and arth ਮੈਂ ਸਦਾ ਡਰਾਉਣੇ ਵਿਗੜੇ ਰੂਪ ਵਾਲਾ … ਤੇਰਾ ਜੇਹੜਾ ਨਾਮ ਸਾਰੇ ਸੰਸਾਰ ਨੂੰ ਪਾਰ ਲੰਘਾਂਦਾ ਹੈ (l.42) support both halves. Punjabi (ms 96) unchanged ✓. |
| **N5** (TUL simple EN) | ACCEPTED | **Resolved.** ms 1425: "The person whom the Guru teaches gains this insight." Tautology gone; recipient and the Guru's teaching both kept, matching darpan-0026 l.12 *(ਪਰ ਇਹ ਸਮਝ ਉਸ ਮਨੁੱਖ ਨੂੰ ਆਉਂਦੀ ਹੈ) ਜਿਸ ਨੂੰ (ਗੁਰੂ ਆਪ) ਸਮਝਾਏ*. Punjabi (1429) unchanged ✓. |
| **N2** (A4F Deep) | ACCEPTED_BOUNDED_REFINEMENT | **Accepted as scoped.** ms 752 now opens from stanza 2 (ms 681/693) and develops confession → return, then dependence-with-responsibility. It still re-names the sole door and ਜੀਉ ਪਿੰਡੁ that Simple (728) and Detailed (740) carry, but uses them for a different move rather than restating them — that is deepening, not duplication. Source-grounded throughout: darpan-0025 l.24 (acts in the Divine presence, neither ਤੇਰੈ ਕੰਮਿ nor ਤੇਰੈ ਨਾਇ) and l.25 (ਇਹ ਜਿੰਦ ਤੇਰੀ ਹੀ ਦਿੱਤੀ … ਤੇਰੇ ਹੀ ਆਸਰੇ; ਕੋਈ ਹੋਰ ਦਰਵਾਜ਼ਾ ਨਹੀਂ). "Prayer as return" is clearly the author's own reflection, not credited to Darpan ✓. The dropped bargaining sentence is adequately replaced. |
| **N3** (3HE §4 Deep) | ACCEPTED_BOUNDED_REFINEMENT | **Accepted as scoped.** ms 2553 no longer repeats the Detailed slipping-foot explanation (2541); ਆਗੈ ਠਉਰੁ remains explicitly located in the Divine court, which darpan-0027 l.32 supports verbatim (*ਅਗਾਂਹ ਦਰਗਾਹ ਵਿਚ ਭੀ ਥਾਂ ਨਹੀਂ ਮਿਲਦਾ*; pad arth ਠਉਰੁ = ਥਾਂ, ਆਸਰਾ, l.24), and one interpretive limit is restored (no pronouncing another person's final destiny). ਲਿਵ does return from the Rahao (darpan-0027 l.19/26) ✓. Two wording items in §4 below. |
| **R1** (AD1 stanza-2 Deep) | ACCEPTED_LOCAL_ATTRIBUTION_REFINEMENT | **Resolved, and now exactly local.** ms 429/433 read "creatures' pride in their God-given understanding" / "ਜੀਵਾਂ ਨੂੰ ਮਿਲੀ ਸੂਝ ਦੇ ਮਾਣ", which is darpan-0025 l.13 word-for-word in substance: *(ਜੇ ਜੀਵ ਤੈਥੋਂ ਮਿਲੀ ਸੂਝ-ਅਕਲ ਦਾ ਮਾਣ ਭੀ ਕਰਨ, ਤਾਂ ਭੀ) ਤੂੰ ਗੁੱਸੇ ਵਿਚ ਨਹੀਂ ਆਉਂਦਾ*. ਬੜਬੋਲੇ is confirmed as Darpan's stanza-3 gloss of ਬੋਲਵਿਗਾੜ (ll.9, 14) and is no longer borrowed into stanza 2. The M1 theological qualifier remains absent. My pass-2 "defensible but loose" observation is superseded. |
| **R2** (63C cached "booms") | NO_CHANGE_JUSTIFIED | **Non-adoption accepted.** Cached t2 l.230 does read "Let the practise of reciting the religious **booms**". ms 1209/1213 paraphrase without quotation marks ("names the practice of reciting religious books"), each translator is named separately, no agreement is manufactured, and the corruption is recorded in the evidence trail. My R2 was flagged optional; I withdraw it as a request. One policy question remains for the human gate (§5). |

**No material finding from the first or second pass remains outstanding.** N1 — the one substantive item carried into this pass — is closed.

---

### 3. N1 in detail: printed ਜੇ headword vs. inferred ਜਿ

darpan-0028 l.21 prints, in the stanza-3 pad-arth block: `ਉਰਿ = ਹਿਰਦੇ ਵਿਚ। ਧਾਰਿ = ਟਿਕਾ ਕੇ। ਸਉਪੇ = ਭੇਟਾ ਕਰੇ। ਵਿਚਹੁ = (ਆਪਣੇ) ਅੰਦਰੋਂ। ਧਨੁ = ਭਾਗਾਂ ਵਾਲਾ। ਜੇ = ਜੇਹੜਾ {ਨੋਟ: ਲਫ਼ਜ਼ 'ਜਿ' ਅਤੇ 'ਜੇ' ਵਿਚ ਫ਼ਰਕ ਚੇਤੇ ਰੱਖਣ ਜੋਗ ਹੈ}`.

The amended text (ms 3090/3094) now says only what the page says: the note asks that the ਜਿ/ਜੇ difference be kept in mind; the **printed glossary headword is ਜੇ with the gloss ਜੇਹੜਾ**; and the running explanation supports the relative sense of the pinned row's ਜਿ. That last clause is confirmed by l.26: *ਜੇਹੜਾ ਮਨੁੱਖ (ਵਿਕਾਰਾਂ ਦੇ ਟਾਕਰੇ ਤੇ ਮਨੁੱਖ ਜਨਮ ਦੀ ਬਾਜ਼ੀ) ਕਦੇ ਹਾਰ ਕੇ ਨਹੀਂ ਆਉਂਦਾ*. The labels "relative"/"conditional" are no longer attributed to Darpan; "relative" now appears only as the author's own description of the ਜੇਹੜਾ sense, which is correct. ਧਨੁ = ਭਾਗਾਂ ਵਾਲਾ (l.21) supports "blessed", distinct from stanza 1's ਹਰਿ ਧਨੁ ਰਾਸਿ wealth image (l.18/24) ✓. The `/sources/1/locator` at ms 3189 matches the pack and no longer asserts a bare "relative ਜਿ" ✓. **N1 resolved; my pass-2 finding was correct and is not withdrawn.**

**Source-side observation (not a defect in the teaching):** that stanza-3 pad-arth block ends `।1।` where `।3।` would be expected (ll.18–22 run ।1। / ਰਹਾਉ / ।2। / ।1। / ।4।). The block's identity as stanza 3 rests on the words glossed (ਉਰਿ, ਧਾਰਿ, ਸਉਪੇ, ਵਿਚਹੁ, ਧਨੁ, ਜੇ), which is how the author's locator uses it — so the amendment is unaffected. Worth recording against the cached source.

---

### 4. New material errors, and minor precision

**New material errors: none.** Nothing in the 11 strings misstates a source reading, manufactures agreement between witnesses, misnames a translator, substitutes a general theological preference for Darpan's named local reading, applies a generic rule across passages, or alters an immutable row. P13's scope qualification, the FKC birth-group safeguard (ms 61), 3HE's ਨਦਰਿ agency distinction (2541) and 32L's anti-prosperity limit (3102) all survive the edits.

**Minor precision — introduced by this revision (3), all clause-level:**

1. **3HE §4 Deep, ms 2553/2557 — "acceptance beyond this life" / "ਅੱਗੇ ਦੀ ਕਬੂਲੀਅਤ" for ਆਗੈ ਠਉਰੁ.** Darpan gives *place/support* (ਠਉਰੁ = ਥਾਂ, ਆਸਰਾ; ਦਰਗਾਹ ਵਿਚ ਥਾਂ ਨਹੀਂ ਮਿਲਦਾ), not acceptance; ਕਬੂਲ language belongs to stanza 5's ਸੇਵ ਪਈ ਤਿਨ ਥਾਇ (l.34). The very next sentence states Darpan's own reading, so no reader is misled. Suggested: "a place in the Divine court beyond this life" / "ਅੱਗੇ ਥਾਂ".
2. **A4F §3 Deep, ms 752/756 — "service" / "ਸੇਵਾ" for ਤੇਰੈ ਕੰਮਿ.** Darpan glosses it as *ਉਸ ਕੰਮ … ਜੋ ਤੈਨੂੰ ਪਰਵਾਨ ਹੋਵੇ* (l.24), and this group's own Simple (681) and Detailed (693) render it "the Lord's work" / "ਪ੍ਰਭੂ ਦੇ ਕੰਮ" / "neglected conduct". Internal consistency favours the existing rendering.
3. **32L §3 Detailed, ms 3090/3094 — "Darpan asks readers to keep the difference … in mind" / "ਚੇਤੇ ਰੱਖਣ ਲਈ ਆਖਦਾ ਹੈ".** The note is impersonal: *ਫ਼ਰਕ ਚੇਤੇ ਰੱਖਣ ਜੋਗ ਹੈ* ("is worth keeping in mind"). Suggested: "Darpan notes that the difference … is worth keeping in mind" / "ਚੇਤੇ ਰੱਖਣ ਜੋਗ ਦੱਸਦਾ ਹੈ".

**Minor precision — pre-existing, not a regression (1):** 3HE §4 Deep's "grace opening release" / "ਮਿਹਰ ਉਬਾਰ ਦਾ ਰਾਹ ਖੋਲ੍ਹਦੀ ਹੈ" leaves ਉਬਰੈ unqualified, where Darpan specifies rescue *ਮਾਇਆ ਕਸੁੰਭੇ ਦੇ ਮੋਹ ਤੋਂ* (l.33) — as the group's own Simple (2529) already does ("rescue from attachment"). The superseded sentence was equally unqualified, so this is not introduced by the edit.

I am not proposing any stylistic rewriting beyond these four clauses. N2 and N3 as level-differentiation items are closed.

---

### 5. Unresolved questions for qualified human review

1. **Qualified Gurbani / grammar:** whether Darpan's printed ਜੇ headword here is a typographic or editorial variant for the row's ਜਿ, and what functional distinction his ਜਿ/ਜੇ note intends. The manuscript now reports the printed facts without resolving this — which is the right posture for a model pass, but the question itself stays open.
2. **Qualified Punjabi:** ms 3094 "ਉਸ ਦੇ ਛਪੇ ਪਦ-ਅਰਥ ਵਿਚ" (register/idiom; "ਛਪੇ ਹੋਏ ਪਦ-ਅਰਥ" may read better); ms 756 ਸੇਵਾ vs ਪ੍ਰਭੂ ਦਾ ਕੰਮ for ਤੇਰੈ ਕੰਮਿ; ms 2557 ਕਬੂਲੀਅਤ for ਠਉਰੁ.
3. **Editorial policy (R2):** whether paraphrasing a cached witness whose text is corrupted ("booms") requires an in-manuscript `[sic]`/disclosure note, or whether recording it in the evidence trail suffices. The author chose the latter; that is a convention call, not a source error.
4. **Unverifiable by me:** all author-declared hashes, canonical JSON ↔ manuscript parity, original-authorship declarations, and rights.

---

### 6. Disposition

- **Dispositions:** N1, N4, N5, R1 resolved; N2, N3 accepted as bounded refinements; R2 non-adoption accepted and my finding withdrawn as a request.
- **New material errors: 0.** Minor precision: 3 new (clause-level) + 1 pre-existing. No regression in originals, pinned locators, Ang/pagination, numbering notes, translator attributions or sensitive-vocabulary framing within the sections read.
- **Independent editorial gate: PENDING. Qualified Gurbani: PENDING. Qualified Punjabi: PENDING. Rights: PENDING. publicationAllowed: false.**
- This report approves nothing, admits no runtime lesson, recomputes no hash, and makes no claim about the canonical JSON.
