I've completed the recheck. Full read of all inputs, all twelve edits, the complete current manuscript, and the exact Darpan pages.

# MODEL EDITORIAL RECHECK ONLY — Siree Raag 41–52, revision 2

Read-only. Nothing edited, approved, imported, merged or published. Independent editorial, qualified Gurbani, qualified Punjabi and rights review all remain **PENDING**; `publicationAllowed: false`.

## 1. Actual coverage

**Review inputs, read completely:** `claude-sireeraag-41-52-focused-findings.md` (116 lines); `sggs-sireeraag-41-52-recheck-2.md` (12 lines); `sggs-sireeraag-41-52-author-response-2.md` (30 lines); `research/sggs-sireeraag-41-52-revision-2.json` — read end to end in three bounded chunks (1–300, 299–598, 596–771 + final newline): header, preserved/implementation inputs, 3 source rechecks, all 7 finding dispositions, **all 12 edit records with complete before/after text in both languages**, all 12 draft blocks, manifest/checks/limits tail. No truncation, nothing unread.

**Changed strings:** all **12** read before and after and each located in the current manuscript at its stated section/level/language. Per draft: L0F 2 (EN+PA), 7YR 2, RHL 2, GXW 2, 5LB 2 (one Simple EN, one Deep PA), 1E8 1, CQG 1 = 12 across **7** drafts, matching the pack's `changed: true` set (RHL, 1E8, 5LB, GXW, 7YR, CQG, L0F). ZVY, WBF, DDU, 08G, 4NY are recorded unchanged; I read their text and found nothing inconsistent with that, but I cannot independently verify unchangedness without the prior manuscript.

**Current manuscript** `review/sggs-sireeraag-41-52.md` — read **completely**, lines 1–3442 in twelve contiguous bounded chunks to EOF (1–300, 299–598, 598–897, 897–1196, 1196–1495, 1495–1794, 1794–2093, 2093–2392, 2392–2691, 2691–2990, 2990–3239, 3239–3442). No gap, no unread portion. This gave full neighbouring context (Simple/Detailed/Deep, word notes, reading notes) for each edit and allowed a whole-manuscript scan for the ਬੁਲਾਰੇ residue.

**Primary source, complete local extractions, read end to end:** `review-sources/darpan-0029.txt`, `-0030.txt`, `-0031.txt`, `-0033.txt` — every Pad Arth block and every Arth paragraph on each page, not isolated glosses. `-0032.txt` and `-0034.txt` were not needed: no revision-2 edit's locator falls on those pages (7YR's Ang-32 rows are commented on page 31, L0F's Ang-34 row on page 33, both of which I read). No webfetch used.

**Limits.** I have no shell in this session, so I **cannot and do not** recompute SHA-256 or byte counts. The declared manuscript digest `e2b92c5b…8cfae3` / 276176 bytes, the `before/afterSha256` and `draftSha256` values for all twelve drafts, `exactlyOneFinalNewline`, `allTwelveStrictIntakePass` and `checkedStrings: 472` are **author-supplied and unverified by me**. I did not open `drafts/sggs/*.json`, so manuscript↔draft equivalence is the author's claim, not my finding; **no canonical JSON parity is claimed here**. I did not re-verify inspection timestamps. This is a model review, not qualified Gurbani, Punjabi or rights approval.

**Semantic inspection vs engineering verification — kept separate.** Semantically: all 12 edits are source-checkable and I checked them against the exact Darpan passages. As text presence: each "after" string appears verbatim at its stated manuscript location, no corresponding "before" string survives there, and no pinned original row or stanza marker was altered.

## 2. Immutable rows in the edited sections: unchanged

Pinned rows owned by every edited section were compared with Darpan's printed Gurbani: RHL `PKT0` (ਅੰਤਰਿ ਲਾਗਿ ਨ ਤਾਮਸੁ ਮੂਲੇ), `9F7E`, `ANVA`; GXW `373D` (ਗੁਰ ਕੈ ਭਾਣੈ ਜੋ ਚਲੈ ਦੁਖੁ ਨ ਪਾਵੈ ਕੋਇ), `SGQ3`, `1LDU`, `RE7H`; 5LB `WAB8`, `RJKQ` (ਜਤੁ ਸਤੁ ਤਪੁ ਪਵਿਤੁ ਸਰੀਰਾ), `GYAH`, `5AKS`, `KQSV`, `RRAP`; 7YR `F96R`, `VMGG`, `3T8V`; 1E8 `7UC8`, `F2UB`, `J323`; CQG `RQY7`, `VQB5`, `4GQR`; L0F `6QHD`, `F48D`, `6A1G`. All identical in wording, with only the pinned edition's intra-line separators (`;` `.`) differing — edition features, not divergences. No original row was moved toward the commentary; the page-33 prose numbering slips were not imported.

## 3. Disposition of every revision-2 item

| Finding | Author disposition | This recheck | Source grounding |
|---|---|---|---|
| **F6.1** L0F st.1 Simple | ACCEPTED | **Resolved** | p.33 Arth: "(ਜੇਹੜਾ ਮਨੁੱਖ ਗੁਰੂ ਦੀ ਸਰਨ ਨਹੀਂ ਆਉਂਦਾ ਉਹ) ਆਪਣਾ ਮਨੁੱਖਾ ਜਨਮ ਵਿਅਰਥ ਗਵਾ ਜਾਂਦਾ ਹੈ." EN now "a person who does not come to the Guru's refuge wastes human life" (ms. 3194), PA "ਜੋ ਮਨੁੱਖ ਗੁਰੂ ਦੀ ਸ਼ਰਨ ਨਹੀਂ ਆਉਂਦਾ ਉਹ ਜੀਵਨ ਵਿਅਰਥ ਗੁਆਉਂਦਾ ਹੈ" (3197). The stronger "refusing" is gone and the EN/PA strength mismatch I raised is gone. Detailed/Deep (3204, 3214) still forbid inventing punishment detail — consistent. |
| **F6.2** 5LB st.3 Simple EN | ACCEPTED | **Resolved; one wording consequence, §5.1** | p.31 Pad Arth ਜਤੁ = ਵਿਕਾਰਾਂ ਵਲੋਂ ਰੋਕ, ਸਤੁ = ਉੱਚਾ ਆਚਰਨ, **ਤਪੁ = ਸੇਵਾ**. EN now "That service is itself jat, sat and tap: restraint, upright conduct and service" (1330). ਤਪੁ is no longer "devoted practice"; Darpan's own gloss-set is reproduced, and the p.31 set is still kept apart from CQG's p.33 set (2816: ਕਾਮਵਾਸਨਾ ਵਲੋਂ ਬਚਣ / ਉੱਚਾ ਆਚਰਨ / ਇੰਦ੍ਰਿਆਂ ਨੂੰ ਰੋਕਣ). Detailed still retains the supplied basis wording (1340, 1343). |
| **F6.3** 7YR st.3 Detailed | ACCEPTED_WITH_GRAMMATICAL_PRECISION | **Resolved — and the author's precision is better than my suggested wording** | Pinned line: ਹਉ ਹਉ ਕਰਤੀ ਜਗੁ ਫਿਰੀ … ਅੰਧੀ ਨਾਮੁ ਨ ਚੇਤਈ ਸਭ ਬਾਧੀ ਜਮਕਾਲਿ. EN now "the grammatically feminine wording here, including the verb forms ਕਰਤੀ and ਫਿਰੀ" (1910); ਅੰਧੀ is handled separately as "the blindness", so no adjectival form is called a verb. p.31 Arth confirms the humanity-at-large subject ("(ਲੁਕਾਈ ਆਮ ਤੌਰ ਤੇ) … ਅੰਨ੍ਹੀ ਹੋਈ ਲੁਕਾਈ") and Pad Arth ਹਉ ਹਉ ਕਰਤੀ = ਮਮਤਾ-ਜਾਲ ਵਿਚ ਫਸੀ ਹੋਈ. The Deep paragraph (1920) still marks the soul-bride continuity as the author's reading and the wider subject as Darpan's. |
| **F6.4** RHL st.3 + GXW st.3 Simple | ACCEPTED | **Resolved, both languages** | p.29: "ਉਸ ਦੇ ਅੰਦਰ ਵਿਕਾਰਾਂ ਦੀ ਕਾਲਖ **ਕਦੇ ਭੀ** ਅਸਰ ਨਹੀਂ ਕਰਦੀ" + pinned ਮੂਲੇ → "never takes hold" / "ਕਦੇ ਵੀ ਪਕੜ ਨਹੀਂ ਪਾਉਂਦੀ" (190, 193). p.31: "ਉਹ **ਕਦੇ** ਦੁੱਖ ਨਹੀਂ ਪਾਂਦਾ" → "never suffers" / "ਕਦੇ ਵੀ ਦੁੱਖ ਨਹੀਂ ਪਾਉਂਦਾ" (1618, 1621). Subjects and conditions preserved; the labelled interpretive scope-limit survives in GXW Detailed (1628) and its reading note (1450) without contradicting the Simple absolute. |
| **S4-residue** 1E8, 5LB, CQG Deep PA | CORRECTED_AND_PRIOR_CLAIM_SUPERSEDED | **Resolved; withdrawal is accurate and complete** | All three now read ਬੋਲਣ ਵਾਲੇ (1017, 1401, 2641). Scanning the **entire** manuscript, lines 1–3442, **no ਬੁਲਾਰਾ/ਬੁਲਾਰੇ form remains anywhere**. Each referent is source-grounded first-person: 1E8 st.2 ਲਗਾ/ਚਲਾ (p.30 "ਮੈਂ ਉਹਨਾਂ ਦੀ ਚਰਨੀਂ ਲੱਗਦਾ ਹਾਂ"), 5LB st.4 ਹਉ ਬਲਿ ਜਾਉ, CQG st.1 Darpan's supplied "(ਕਿ ਮੈਂ ਪਰਮਾਤਮਾ ਨੂੰ ਲੱਭ ਲਿਆ ਹੈ)". My revision-1 verdict "partially implemented" is now fully discharged. |
| **S3-locator** | METADATA_SUPERSEDED | **Resolved; both pages independently verified** | ZVY st.1 = shabad 42, and its added clause is Darpan **p.30**: "ਜੇਹੜਾ ਕੋਈ ਨਾਮ ਪ੍ਰਾਪਤ ਕਰਦਾ ਹੈ ਗੁਰੂ ਦੀ ਰਾਹੀਂ ਕਰਦਾ ਹੈ" → ms. 348/351. GXW st.4 = shabad 46, **p.31** (Pad Arth ਸਹਜੇ = ਆਤਮਕ ਅਡੋਲਤਾ ਵਿਚ ਹੀ; Arth "ਉਹ ਆਤਮਕ ਅਡੋਲਤਾ ਵਿਚ ਟਿਕ ਕੇ ਅੰਮ੍ਰਿਤ ਪੀਂਦਾ ਹੈ") → ms. 1676. The current response's two-locator record is correct; the historical R1 `page: 30` field is preserved as history, not adopted. My metadata nit is closed. |
| **M5-qualified** | QUALIFIED_REVIEW_QUESTION_RETAINED | **Correctly retained — not mine to decide** | p.31 prints "ਗੁਰੂ ਦੀ ਦੱਸੀ ਸੇਵਾ ਹੀ ਜਤ ਸਤ ਤਪ **(ਦਾ ਮੂਲ)** ਹੈ". Simple reproduces the unbracketed clause; Detailed carries the supplied basis wording. Treating my earlier acceptance as non-authoritative is the right handling. Open for qualified Gurbani review, now sharper — see §5.1. |

**Prior-finding withdrawals, stated explicitly.** My revision-1 §6.3 proposed replacing "feminine speaking forms" with "feminine **verb** forms". **I withdraw that proposed wording**: ਅੰਧੀ (and arguably ਬਾਧੀ) are not verb forms, so my phrasing would have introduced a grammatical error. The author's narrower formulation is correct. No other prior finding of mine turns out to have been wrong; none required withdrawal on the substance.

## 4. New material errors introduced by these edits

**None.** No source misreading, no inverted agency, no new unattributed claim, no drift from the named local commentary toward a general theological preference, and no change to pinned material. The two Darpan gloss-sets for jat/sat/tap/sanjam remain correctly separated by page.

## 5. Minor precision, kept separate from the above

1. **5LB st.3 Simple EN now reads tautologically.** With ਤਪੁ rendered by Darpan's own gloss, the sentence is "That service is itself jat, sat and tap: **restraint, upright conduct and service**" — service identified as service. The edit is faithful to the commentary and discharges my §6.2 point exactly as asked, but my earlier framing did not anticipate this; the circularity is precisely what Darpan's supplied "(ਦਾ ਮੂਲ)" removes. This strengthens, rather than settles, the retained M5 question, and I flag it for the qualified reviewer rather than proposing a rewrite. Related: EN Simple now carries the three glosses while PA Simple keeps "ਇਹ ਸੇਵਾ ਹੀ ਜਤ, ਸਤ ਅਤੇ ਤਪ ਹੈ" unglossed — defensible, since the terms are native in Punjabi, but it is an EN/PA asymmetry a reviewer may want to level.
2. **L0F PA spelling.** The new clause uses **ਸ਼ਰਨ** (3197), where Darpan prints ਸਰਨ and the rest of this cohort's own Punjabi prose uses ਸਰਨ (e.g. 1237, 1381, 2953). Single divergent spelling; qualified Punjabi review.
3. **L0F EN/PA scope of "life".** EN "wastes **human** life" vs PA "ਜੀਵਨ ਵਿਅਰਥ ਗੁਆਉਂਦਾ ਹੈ"; Darpan has ਮਨੁੱਖਾ ਜਨਮ. The F6.1 asymmetry is fixed; this smaller one appeared in its place.
4. **7YR PA is looser than its EN.** EN "including the verb forms ਕਰਤੀ and ਫਿਰੀ" vs PA "ਕਰਤੀ ਅਤੇ ਫਿਰੀ **ਵਰਗੇ** … ਕਿਰਿਆ-ਰੂਪਾਂ ਵਾਲੀ ਬੋਲੀ" (1913). PA does not misclassify ਅੰਧੀ, but the open-ended "ਵਰਗੇ" is less exact than EN's closed "including"; qualified Punjabi review.
5. **Pre-existing shorthand inside an edited string (not a new error).** 7YR st.3 Detailed's unchanged clause "the commentary reads the blindness as attachment" / "ਟੀਕਾ ਅੰਧੀ ਨੂੰ ਮੋਹ … ਦੱਸਦਾ ਹੈ" compresses Darpan's "(ਮਾਇਆ ਦੇ ਮੋਹ ਵਿਚ) ਅੰਨ੍ਹੀ ਹੋਈ ਲੁਕਾਈ" — blinded *by* attachment. I re-read this string in full this cycle, so I record it; it predates revision 2 and does not require a change.

No wholesale stylistic rewriting is proposed, and no further edit is demanded by this review.

## 6. Unresolved questions for qualified humans

- **Qualified Gurbani — M5.** Whether Darpan's supplied "(ਦਾ ਮੂਲ)" should also appear at Simple ("is itself the basis of jat, sat and tap"), given §5.1's tautology. Retained, undecided, correctly not treated as settled by my acceptance.
- **Qualified Gurbani — GXW st.3.** Darpan's ਕਦੇ is unqualified, now matched at Simple, while the author's scope-limit ("not as immunity from illness or misfortune") sits in Detailed and the reading note as the author's framing, not Darpan's statement. Attributed and internally consistent; a qualified reviewer should confirm this is the preferred treatment.
- **Qualified Punjabi.** ਸ਼ਰਨ/ਸਰਨ (§5.2); the cohort-wide ਬੋਲਣ ਵਾਲਾ/ਵਾਲੇ register now used in all eleven former ਬੁਲਾਰਾ positions; 7YR's "ਵਰਗੇ" (§5.4); the 5LB EN/PA gloss asymmetry (§5.1).
- **Engineering, outside what I verified.** Manuscript SHA-256 and byte count, the twelve draft hashes, final-newline, strict intake, `checkedStrings: 472`, and manuscript↔draft parity — all author-declared; I read only the manuscript.

No outcome here constitutes qualified scholarship, admission, import, merge, release, human approval or publication permission. All gates remain PENDING; `publicationAllowed: false`.
