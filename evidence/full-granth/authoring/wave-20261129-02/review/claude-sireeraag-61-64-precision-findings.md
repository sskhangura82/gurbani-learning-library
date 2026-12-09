## Coverage actually performed

| Artifact | Reads | Result |
|---|---|---|
| `review/claude-sireeraag-61-64-focused-findings.md` | lines 1–86 (EOF) | complete — my prior pass's 23 dispositions, 7 minor points, 5 open questions |
| `review/claude-sireeraag-61-64-r2-revision-pack.txt` | lines 1–135 (EOF) | complete — 7 findings, 11 before/after blocks |
| `review/claude-sireeraag-61-64-r2-author-response.json` | lines 1–397 (EOF) | complete — 7 findings, 11 changes, 4 canonicalOutputs, verification + gates |
| `review/sggs-sireeraag-61-64.md` | 1–200, 200–399, 400–599, 600–736 (EOF), four bounded reads | complete current manuscript, no unread portion |
| `review-sources/darpan-0038.txt` | 1–48 (EOF) | complete — verse, full ਪਦ ਅਰਥ, full ਅਰਥ for 61, 62, 63 |
| `review-sources/darpan-0039.txt` | 1–35 (EOF) | complete — verse, full ਪਦ ਅਰਥ, full ਅਰਥ, ਨੋਟ, plus neighbour 65 |

All **11** AFTER fields located in current context with both language counterparts read: 6TA 257; 48G 640; 48G 588/590; MWJ 68/70; 6TA 300 (PA 302 read for parity); MWJ 136 (EN 134 read); 48G 675/677; 54A 446 (PA 448 read). Change count is internally consistent: pack blocks 1–11 = response `changes[11]` = sum of `findings[].edits` (2+2+2+1+1+2+1).

**No residual BEFORE string.** `ਪ੍ਰਭੂ ਨਾਲ ਲੀਨ`, `ਪ੍ਰਭੂ ਨਾਲ ਲੀਨਤਾ`, `ਪੜ੍ਹਨ ਦੇ ਬਾਵਜੂਦ` / "pride remains despite study", "asks her to turn" / `ਰਹਾਉ ਉਸ ਨੂੰ`, "movement between one soul-bride and the whole world", `ਹਨੇਰੇ ਨੂੰ ਮੋਹ ਦੇ ਹਨੇਰੇ ਵਜੋਂ ਸਮਝਾਉਂਦੇ ਹਨ`, `ਮੂਰਖ ਅਹੰਕਾਰ` / "foolish self-importance", and the second "Even Dharam Rai" are all gone.

**Unchanged items re-confirmed textually:** the two R1 count disclosures at lines 350 (6TA: verse `॥੩॥੨੯॥੬੨॥` vs running arth `4। 29। 62।`, darpan-0038 lines 5/29) and 733 (48G: `॥੪॥੩੧॥੬੪॥` vs `4। 33। 31। 64।` plus the ਨੋਟ, darpan-0039 lines 5/19/20) still read exactly as before and are exact against the pages. All four identity blocks, the four `AUTHOR_REPORTS_INSPECTED · 2026-11-29T21:04:32.000Z` stamps, the Ang-boundary clause on MWJ/54A only, immutable rows `R25M ਸਖਂ‍ੀ`, `Q200`, `N0J4`, and all gate lines (PENDING ×3, `publicationAllowed: false` ×4) are untouched.

## Dispositions N1–N7

| # | Author | My recheck |
|---|---|---|
| **N1** | ACCEPTED | **Resolved.** 6TA 257 `ਸਦਾ-ਥਿਰ ਪ੍ਰਭੂ ਵਿੱਚ ਲੀਨ ਰਹਿੰਦੀਆਂ` matches p38 line 25 `ਸਦਾ-ਥਿਰ ਪ੍ਰਭੂ ਵਿਚ ਲੀਨ ਹੋ ਕੇ`; 48G 640 `ਪ੍ਰਭੂ ਵਿੱਚ ਲੀਨਤਾ` matches the Darpan's own collocation at p38 line 42 (`ਨਾਮ ਵਿਚ ਲੀਨਤਾ ਹਾਸਲ ਕਰ ਲੈਂਦਾ ਹੈ`). I re-swept all four groups: ਲੀਨ/ਲੀਨਤਾ now takes ਵਿੱਚ at 136, 257, 265, 315, 323, 477, 493, 640, 648, 706 — no residual ਨਾਲ anywhere. |
| **N2** | ACCEPTED | **Resolved, and it was the right one to fix.** EN 588 "pride in having studied remains" and PA 590 `ਵਿਦਿਆ ਪੜ੍ਹਨ ਦਾ ਮਾਣ ਕਾਇਮ ਰਹਿੰਦਾ ਹੈ` now carry the *ground* of the pride, per p39 line 12 `ਪੜ੍ਹੇ ਹੋਏ ਲੋਕਾਂ ਨੂੰ ਵਿੱ​ਦਿਆ ਪੜ੍ਹਨ ਦਾ ਮਾਣ ਹੀ ਬਣਿਆ ਰਹਿੰਦਾ ਹੈ`. The attribution scope ("In the learning example") is unchanged and still correct. Incidentally the spelling `ਵਿਦਿਆ` matches the page's own ਪਦ ਅਰਥ form (line 6 `ਪੜਿਐ = (ਵਿਦਿਆ) ਪੜ੍ਹਨ ਨਾਲ`), so there is nothing to raise there. |
| **N3** | ACCEPTED | **Resolved.** MWJ 68 "asks you to turn" / 70 `ਰਹਾਉ ਤੈਨੂੰ…` close the paragraph in the second person opened by `ਹੇ … ਜੀਵ-ਇਸਤ੍ਰੀ … ਤੈਨੂੰ ਲੁੱਟ ਲਿਆ`. Source-grounded: row YZMJ is vocative ਮੁੰਧੇ and p38 line 11 is direct address throughout. |
| **N4** | ACCEPTED | **Resolved.** 6TA 300 "shift from one soul-bride to the whole world" now matches PA 302 `ਇੱਕ ਜੀਵ-ਇਸਤ੍ਰੀ ਤੋਂ ਸਾਰੇ ਜਗਤ ਵੱਲ ਫੈਲਦਾ ਹੈ`, and the cross-reference holds: the opening Deep Study (242/244) states the same one-directional widening, which the original rows support (8KU3/KR39 → BYTR `ਸਭੁ ਉਪਾਏ`; this stanza → VGHS `ਜਿ ਸਭਸੈ ਦੇਇ ਅਧਾਰੁ`). |
| **N5** | ACCEPTED | **Resolved.** MWJ 136 `ਗਿਆਨ ਦਾ ਭਾਵ ਡੂੰਘੀ ਸਾਂਝ ਦੱਸਦੇ ਹਨ ਅਤੇ ਇਸ ਹਨੇਰੇ ਨੂੰ ਮੋਹ ਨਾਲ ਜੋੜਦੇ ਹਨ` — tautology gone, both source readings preserved (p38 line 9 `ਅੰਧੇਰੁ = (ਮੋਹ ਦਾ) ਹਨੇਰਾ`, line 16 `(ਮਾਇਆ ਦੇ ਮੋਹ ਦਾ) ਹਨੇਰਾ`, line 16 `ਡੂੰਘੀ ਸਾਂਝ`). ਅਗਿਆਨ ਮਤੀ is still not fused in. |
| **N6** | AMENDED | **Accepted as amended.** PA 677 `ਬੋਲਣ ਵਾਲਿਆਂ ਦੀ ਮੂਰਖਤਾ ਅਤੇ ਹੰਕਾਰ ਪ੍ਰਗਟ ਹੁੰਦੇ ਹਨ` puts foolishness on the speakers, as the source does (`'ਅਸੀਂ ਅਸੀਂ' ਆਖਣ ਵਾਲੇ ਬੰਦੇ ਮੂਰਖ ਉਜੱਡ ਹੁੰਦੇ ਹਨ`, p39 line 16; row WZ56 `ਹਮ ਮੂਰਖ ਗਾਵਾਰ`). Mixed-gender conjoined subject with masculine plural agreement is correct. "and pride" / `ਹੰਕਾਰ` goes beyond ਮੂਰਖ ਉਜੱਡ, but the sentence is unattributed author framing within a shabad whose named subject is ਹਉਮੈ, so it is permissible rather than an invented source agreement — flagging it only so the editorial gate sees the widening was deliberate. |
| **N7** | ACCEPTED | **Resolved as to the repetition**, with one residue below. 54A 446 "That judge serves them" is unambiguous: Dharam Rai is the only judge in the group, the section heading (439) and Deep Study (462) both call him "the judge", and the verb matches p38 line 41 `ਧਰਮਰਾਜ (ਭੀ) ਉਹਨਾਂ ਬੰਦਿਆਂ ਦੀ ਸੇਵਾ ਕਰਦਾ ਹੈ` / row B2S5. |

## New material errors

**None.** Across the 11 AFTER passages read in context, and on a re-collation of the 72 original rows against the two Darpan verse lines, I found no new source-fidelity failure: no changed subject or condition, no invented source agreement, no generic theological term substituted for a named local gloss, and no commentary reading written into an immutable row.

## Minor precision, kept separate from error

1. **54A 446 — the one item I would not leave silent.** The source marks this clause concessively (`ਧਰਮਰਾਜ (ਭੀ)`), and PA 448 keeps it (`ਧਰਮਰਾਇ ਵੀ ਉਨ੍ਹਾਂ ਦੀ ਸੇਵਾ ਕਰਦਾ ਹੈ`), but the new EN drops it. So the patch that fixed a repetition opened the exact kind of EN/PA gap N4 was raised about. It is not a meaning error — the reversal still reads through "That judge" plus the contrast with sentence 1 and the explicit Deep Study — but "Even that judge serves them" would satisfy N7 and parity together. Optional, not substantive.
2. **48G 677 register.** `ਬੋਲਣ ਵਾਲਿਆਂ` collides with this manuscript's established `ਬੋਲਣ ਵਾਲਾ` = the shabad's speaking voice (41, 228, 390, 506). The plural plus the fronted quotation disambiguates, and the source's own word is `ਆਖਣ ਵਾਲੇ`, which would avoid the collision outright. Punjabi-quality point for the qualified gate, not fidelity.
3. **Two EN/PA wording asymmetries that do not change meaning**: MWJ 134 "explains … the darkness as that of attachment" vs 136 `ਇਸ ਹਨੇਰੇ ਨੂੰ ਮੋਹ ਨਾਲ ਜੋੜਦੇ ਹਨ` (same claim, different verb); and 48G 675 keeps colon-then-quotation while 677 fronts the quotation. Both acceptable as they stand.
4. **Evidence-record observation, not a text issue.** `sourceChecks` records a reinspection of `0039.html` only (21:49:23Z), which matches the two page-39 items you named (N2 learning-pride, N6 foolish-speakers). Five of the eleven edits (N1-6TA, N3, N4, N5, N7) rest on page 38, for which this revision claims no recheck. I verified every one of them against the complete local `darpan-0038.txt` myself and they hold; the gap is in the disclosure, not the accuracy.

## What I did not verify

I computed **no hashes**: manuscript `1d3b18af…`/`inputSha256 485df808…`, the four `sha256`/`inputSha256`/`draftSha256`, `manifestSha256`, `unitSha256` ×4, and `textSha256 04bfc1d7…` for page 39 are all author-supplied and unchecked by me; likewise every `bytes` figure. I did not open `drafts/sggs/*.json`, so I assert **no canonical JSON parity** — the pointers were checked against the manuscript only, and "All four strict validations passed" is the author's claim, not my finding. I ran no git commands: I read the working tree, so I have not confirmed these files are byte-identical to commit `c0f0d64304f434e840606ea301a521d6843f05da`. I did not re-read `research/sggs-sireeraag-61-64-receipt.json` this cycle. I did not fetch the live gurugranthdarpan URLs; the exact primary material was available locally and I used it. Only Sahib Singh's Darpan was inspected — I assert no second commentary's agreement.

## Open qualified-human questions — unchanged, and I do not adjudicate them

X52S mood/subject (ਰਾਵਹਿ), R25M `ਸਖਂ‍ੀ` vs Darpan's `ਸਖੀ`, AEFP `ਗੁਰਮੁਖਿ ਬਾਣੀ ਬ੍ਰਹਮੁ ਹੈ`, all Punjabi prose quality, and the disclosure-route process question all remain open and are untouched by this patch.

## Status

Nothing was edited, admitted, merged, approved or published; I made no file changes. This is a model review, **not** qualified human approval and not a gate decision. `independentEditorial`, `qualifiedGurbani` and `qualifiedPunjabi` remain **PENDING** for all four groups and `publicationAllowed` remains **false** — which is what the manuscript, the pack and the response also state.
