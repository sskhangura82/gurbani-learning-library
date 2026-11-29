I have read every assigned file to EOF. Below is my independent first-pass review.

## Coverage actually performed

| Artifact | Read | Result |
|---|---|---|
| `review/sggs-sireeraag-61-64.md` | lines 1–736, complete, in four bounded reads (≤400 lines each), no truncation | all 4 groups, all strings |
| `research/sggs-sireeraag-61-64-receipt.json` | lines 1–312, complete | counts/limits checked |
| `review-sources/darpan-0038.txt` | lines 1–47 + EOF, complete — verse, full ਪਦ ਅਰਥ, full ਅਰਥ, footer | MWJ, 6TA, 54A |
| `review-sources/darpan-0039.txt` | lines 1–34 + EOF, complete — verse, full ਪਦ ਅਰਥ, full ਅਰਥ, ਨੋਟ, footer | 48G + neighbour 65 |

Scope reconciliation against the receipt, counted by hand from the manuscript: **72 original rows** (MWJ 19, 6TA 15, 54A 19, 48G 19), **19 sections** (5/4/5/5), **57 paired EN+PA explanation records** (15/12/15/15 = Simple+Detailed+Deep per section), **13 bilingual word notes** (3/3/4/3), **4 separate reflections**. All match the receipt exactly. I read every row, every Simple/Detailed/Deep EN and PA paragraph, every word note and every reflection — not a sample.

Original-row collation: I compared all 72 rows token-by-token against the darpan verse lines. All 72 agree with the source verse apart from pinned-edition punctuation (`;`, `.`) and one glyph, `ਸਖਂ‍ੀ` (R25M) vs darpan `ਸਖੀ` — an immutable pinned-original difference I did not and would not alter. **48G row N0J4 correctly ends `॥੪॥੩੧॥੬੪॥`; the running-arth's explanatory `33` was not copied into the original.** Nothing from the page-39 neighbour shabad (`॥੪॥੧॥੬੫॥`) appears anywhere in 48G.

Limits of this review: only Sahib Singh's Darpan was inspected; I claim no agreement of any second commentary, and no generic theological rule was applied. I did **not** recompute or verify any hash, byte count, or `unitSha256` — those are quoted from the receipt, unverified. I did not open `drafts/sggs/*.json`, so the receipt's `allTeachingAndWordNoteStringsInManuscript: true` remains unverified by me (the four count tallies corroborate it indirectly). WebFetch was unnecessary: the complete named primary source was available locally. No file was edited; all three gates stay PENDING and `publicationAllowed` stays false.

## The specific distinctions you flagged — all handled correctly

- **MWJ ਕਾਮ**: `ਕਾਮ = ਸੁਆਰਥ` is carried as self-interest in Simple, Detailed, Deep and the word note, with an explicit statement that another familiar sense was not substituted. Correct.
- **MWJ subject change**: opening `ਨ ਪਛਾਣਹੀ` (you, the bride, do not recognize) vs `ਨ ਪਛਾਣਈ` (the Husband does not recognize them) is kept distinct, and the draft's claim that Sahib Singh "explicitly marks the differing verb forms" is accurate — the source carries that exact ਨੋਟ.
- **6TA ਭਾਇ**: glossed as ਪ੍ਰੇਮ locally, with no substitution; the Deep Study's link to ਭਾਉ ਕਰਿ and ਹੇਤਿ ਪਿਆਰਿ is the author's own structural remark, not attributed to the commentator. Correct.
- **54A**: rahau `ਦੂਜਾ ਅਵਰੁ ਨ ਕੋਇ` = no other *means of remembrance*, kept explicitly separate from the same wording in the closing stanza = Divine sole agency. This is the cleanest handling in the cohort. ਗੁਣ ਤਾਸੁ = the Divine dwelling in the devotees' minds, with a guard against reducing it to "they have good qualities." Dharam Rai under command. ਮੁਕਤਿ = ਵਿਕਾਰਾਂ ਤੋਂ ਖ਼ਲਾਸੀ. ਬਾਣੀ ਬ੍ਰਹਮੁ treated as the source's contextual reading with the original wording left untouched. All correct.
- **48G**: ego-stain; ਮਨਮੁਖ named as the subject of the tiring repetition (with a guard that the rest of the shabad still calls for Naam); ਜਾਇ/ਸਮਾਇ split into stain-departs vs person-absorbed; lamp kept as simile; ਹਮ boast as past+future self-claim; ਨਿਜ ਥਾਉ as the inward home attachment cannot dislodge. All correct. `ਹਰਿ ਹਰਿ` was kept rather than the source's paraphrase `ਰਾਮ ਰਾਮ` — the right call.

## Finding–disposition table

| # | Group / locus | Finding | Class | Disposition |
|---|---|---|---|---|
| 1 | All four groups, lines 115, 180, 427, 722 | `ਲਈ ਟੀਕੇ ਦੀ ਪੜ੍ਹਤ ਵਿੱਚ` (×4) is ungrammatical for EN "in the selected commentary"; ਲਈ reads as the postposition "for". Line 115 compounds it: `ਇੱਥੇ ਲਈ ਟੀਕੇ`. Suggest `ਚੁਣੇ ਹੋਏ ਟੀਕੇ ਦੀ ਪੜ੍ਹਤ ਵਿੱਚ` | Material — Punjabi grammar (not source fidelity) | Refer to qualified Punjabi review; recurring, fix all 4 |
| 2 | 48G line 677 | `ਮੂਰਖ ਆਪਣਾਪਣ` for "foolish self-importance". ਆਪਣਾਪਣ = affinity/belonging, not self-importance. Source reads ਮੂਰਖ ਉਜੱਡ | Material — Punjabi semantics | Refer to qualified Punjabi review |
| 3 | 54A line 456 | `ਉਨ੍ਹਾਂ ਦੀ ਮਰਿਆਦਾ ਦਾ ਸੁਤੰਤਰ ਦਾਤਾ` for EN "independent source of their standing". ਮਰਿਆਦਾ = code/convention, not standing (ਆਦਰ/ਦਰਜਾ) | Material — Punjabi semantics | Refer to qualified Punjabi review |
| 4 | Receipt `sourceLimits`; manuscript 6TA source record (line 350) | Page 38's running arth for 6TA closes `4। 29। 62।` against its own verse and the pinned original `॥੩॥੨੯॥੬੨॥`. The original row is correct, but this source-internal discrepancy is disclosed **nowhere**, while the exactly analogous page-39 `33` is disclosed in the receipt. Asymmetric disclosure | Substantive — source-limit completeness | Add a parallel limit line; no change to the original row |
| 5 | 48G source record, line 733 | Describes webpage 39 as "complete pad arth and arth, including the closing count in … ॥੪॥੩੧॥੬੪॥". True of the verse line, not of the arth line (`4। 33। 31। 64।` + ਨੋਟ). The accurate disclosure lives only in the receipt, not in the reader-facing manuscript | Substantive — precision of source attribution | Reword the record to match the receipt's limit |
| 6 | 54A line 446 (Simple, EN only) | "Those whose minds hold the Divine treasure of virtues" can be read as the devotees possessing virtues — the exact reduction the Deep Study (line 462) forbids. PA is correct (`ਗੁਣਾਂ ਦਾ ਖ਼ਜ਼ਾਨਾ ਪ੍ਰਭੂ ਵੱਸਦਾ ਹੈ`). EN also drops ਅਧਿਆਤਮੀ | Minor precision + EN/PA parity | Highest-value precision fix: "Those in whose minds the Divine, the treasure of virtues, dwells…" |
| 7 | 54A line 446/448 (Simple) | The ਹੁਕਮ's agent is unstated in both EN and PA Simple; source has `ਧਰਮਰਾਜ ਨੂੰ (ਭੀ ਪਰਮਾਤਮਾ ਦਾ) ਹੁਕਮ ਹੈ`, and the "even" is the point. Detailed and Deep both state it | Minor precision (Simple-level omission) | Optional: name the Divine as commander in Simple |
| 8 | 6TA line 255/257 (Simple) | Renders X52S as a second-person imperative ("remain absorbed… continually enjoy"). Sahib Singh supplies `(ਜੇਹੜੀਆਂ ਜੀਵ-ਇਸਤ੍ਰੀਆਂ … ਉਹ)` to mark it as a third-person consequence of walking in the Guru's love. Detailed states the source reading correctly | Minor precision (mood/subject) | Qualified Gurbani reviewer's call; ਰਾਵਹਿ does permit 2nd person |
| 9 | 48G line 588 (Detailed) | "Sahib Singh connects **these examples** with pride…" — the explicit ਮਾਣ ਭਾਵ is given only for ਪੜਿਐ; bathing and karma get ਨ ਉਤਰੈ / ਦੂਣੀ ਮਲੁ. Supported by the shabad's own ਹਉਮੈ ਮੈਲੁ frame, but over-extends the attribution | Minor precision (attribution scope) | Narrow to the learning example, or drop the attribution clause |
| 10 | MWJ line 68/70, 76/78 | Simple says robbed "by its attraction" / `ਉਸ ਦੇ ਮੋਹ ਨੇ`; source says `ਮਾਇਆ ਦੇ ਪਸਾਰੇ ਨੇ`. Detailed is exact ("Maya's display" / `ਪਸਾਰੇ`). Simple also converts the source's second-person ਸੰਬੋਧਨ to third person | Minor precision | Optional alignment of Simple with Detailed |
| 11 | MWJ line 68/76 | Source's exclusivity `ਗੁਰੂ ਦੀ ਦੱਸੀ ਵਿਚਾਰ ਤੇ ਤੁਰਿਆਂ **ਹੀ** ਮਿਲਦਾ ਹੈ` is dropped in both EN and PA | Minor precision | Optional: "is met only through…" |
| 12 | MWJ line 97/99 (Simple) | `ਸਬਦਿ ਰਤੀਆ ਸੋਹਾਗਣੀ` — the predicate "are the blessed/wedded ones" is dropped in both EN and PA; the line is reduced to ego-removal. Detailed carries ਭਾਗਾਂ ਵਾਲੀਆਂ | Minor semantic omission (parity preserved) | Optional at Simple register |
| 13 | MWJ line 134 | "the darkness as attachment's ignorance" slightly fuses two source items: `ਅੰਧੇਰੁ = (ਮੋਹ ਦਾ) ਹਨੇਰਾ` and `ਅਗਿਆਨ ਮਤੀ` as the bride's state | Minor precision | Optional: "the darkness as that of attachment" |
| 14 | 54A line 483 / 485 | EN "remains driven by vice" drops ਦਿਵਾਨੁ; PA keeps `ਵਿਕਾਰਾਂ ਦੇ ਪਿੱਛੇ ਦੀਵਾਨਾ ਫਿਰਦਾ` | Minor EN/PA parity | Optional: restore the image in EN |
| 15 | 54A line 520 | EN "gift-enabled response" introduces a ਦਾਤਿ frame the source does not use for P7E2 (it uses ਪ੍ਰੇਰਨਾ); PA `ਮਿਲੀ ਪ੍ਰੇਰਨਾ ਦਾ ਉੱਤਰ` is closer | Minor EN/PA parity | Optional |
| 16 | 48G line 638/640 | EN Simple "the Divine is met" weakens ਸਮਾਇ; PA keeps `ਲੀਨਤਾ`. Detailed EN says "absorbed" correctly | Minor EN/PA parity | Optional |
| 17 | 54A line 448 | PA drops the possessor in `ਜੀਵਨ ਨੂੰ ਇੰਨਾ ਸੋਹਣਾ ਬਣਾਉਣ ਵਾਲਾ` (source: `ਆਪਣੇ ਸੇਵਕਾਂ ਦਾ ਜੀਵਨ`); EN has "their lives" | Minor EN/PA parity | Optional: add `ਉਨ੍ਹਾਂ ਦਾ` |
| 18 | MWJ line 49 | PA `ਅੱਗੇ ਕਿਹੜਾ ਮੁਖ ਵਿਖਾਏਗੀ` is vaguer than EN "in the hereafter"; source has `ਪਰਲੋਕ ਵਿਚ ਜਾ ਕੇ` | Minor precision | Optional |
| 19 | 54A line 417, 48G line 609 | "Mind, …" as a bare English vocative is awkward; both also drop ਮੇਰੇ from `ਮਨ ਮੇਰੇ` / source `ਹੇ ਮੇਰੇ ਮਨ!` | Optional style + minor precision | Optional: "My mind, …" |
| 20 | 54A line 464 | `ਅਥਾਰਟੀ` transliteration breaks the otherwise pure-Punjabi register; `ਅਧਿਕਾਰ` fits | Optional style | Optional |
| 21 | 48G line 640; 6TA line 236; 48G line 582; 54A line 302/406 | Clumsy PA constructions: lamp clause word order; doubled `ਨੂੰ … ਨੂੰ`; `ਬੰਦ … ਵੱਲ ਲਿਆਉਂਦਾ ਹੈ` missing its object; `ਆਉਣ-ਜਾਣ` for "movement"; `ਭਟਕਣਾ ਦੇ ਵਿਚਕਾਰ` loses "interrupts" | Optional style | Refer to qualified Punjabi review |
| 22 | 6TA lines 313–323 | Simple and Detailed overlap more here than elsewhere in the cohort; the three depths remain distinguishable throughout all 19 sections | Optional style | No action required |
| 23 | MWJ rows K9CY–R5NK, Ang 37 | Darpan page 38 marks the whole MWJ shabad `{ਪੰਨਾ 38}`; the Ang 37/38 split rests on the pinned edition alone, not on this source | Noted limit, not a defect | Original is immutable; source record already scopes itself correctly |

## Remaining substantive issues

Two, both about disclosure rather than text, and both for the author to address before any later gate: **#4** (the undisclosed 6TA `4।29।62।` arth-vs-verse mismatch on page 38, which should be disclosed on the same footing as the page-39 `33`) and **#5** (the 48G manuscript source record implying the webpage's arth closing count matches `॥੪॥੩੧॥੬੪॥`). **#6** is the one precision item I would not leave unaddressed on substance: the English Simple phrasing for ਗੁਣ ਤਾਸੁ invites exactly the reduction that group's own Deep Study rules out, and the Punjabi already states it correctly.

I found **no source-based material error** in any of the 72 original rows, 57 EN/PA explanation pairs, 13 word notes or 4 reflections: no semantic omission that changes a condition or subject, no invented source agreement, no generic theological rule applied over the local gloss, no metaphor extended past the source's boundary, and no commentary reading written back into an immutable original row. Items 1–3 are Punjabi language-quality defects in draft prose, not source-fidelity failures — I am separating them deliberately so the classification is not misread.

Nothing was edited, admitted, merged or released. `independentEditorial`, `qualifiedGurbani` and `qualifiedPunjabi` remain PENDING; `publicationAllowed` remains false. This review is not human approval and does not admit a runtime lesson.
