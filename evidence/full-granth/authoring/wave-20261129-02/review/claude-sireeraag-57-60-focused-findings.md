I read the assigned material and re-verified every changed string in its current context. Report follows.

## What I actually inspected

| Item | Read | Notes |
|---|---|---|
`review/claude-sireeraag-57-60-findings.md` | lines 1–69, to EOF | My own corrected completed first report |
`review/claude-sireeraag-57-60-revision-pack.txt` | lines 1–1000, **to EOF**, in 3 bounded reads (1–577, 578–827, 827–1000) | Complete embedded response JSON: all 28 findings dispositions, **all 43 `changes` entries with full before/after**, `files`, `manuscript`, `integrity`, `limits` |
`review/sggs-sireeraag-57-60.md` (current) | lines 1–760, **to EOF**, in 4 bounded reads (1–200, 200–400, 400–600, 599–760) | All 72 original rows, 20 sections, 60 paired paragraphs, 8 word notes, 4 reflections, 4 source/review blocks |
`review-sources/darpan-0036.txt` | lines 1–31, **to EOF** | Complete: shabads 57 and 58, every ਪਦ ਅਰਥ and ਅਰਥ line, plus the ਬਿਖੁ gender note |
`review-sources/darpan-0037.txt` | lines 1–37, **to EOF** | Complete: shabads 59 and 60, every ਪਦ ਅਰਥ and ਅਰਥ line |

Both languages read for every changed string and for the surrounding section. I located all 43 changed strings in the current manuscript at the places the pack's pointers imply; none is missing and none appears in a position inconsistent with its pointer.

**Not read / not verifiable by me:** `drafts/sggs/{JVY,67N,DQW,A04}.json`. I therefore cannot confirm manuscript↔draft synchronisation or that the drafts contain only these 43 edits. I did not read a separate response JSON file because the pack embeds it in full. **I used no hashing tool and make no claim** about the manuscript SHA `44e0ef89…`, the 86383-byte figure, the per-file before/after SHAs, or the identity/manifest hashes; I reviewed whatever currently sits at that path. The author's re-inspection timestamp (21:15:18Z) and method binds the author, not me — I read the local cached extracts as assigned and did not re-download. Only Sahib Singh's Darpan consulted; no commentary consensus claimed anywhere below.

**Unchanged-object check (clean):** all 72 original rows are byte-identical in content to what I inventoried before and match the Darpan gurbani lines modulo the pinned edition's own spacing/punctuation. Critically, the rows that the corrections bear on were **not** edited toward the commentary: `UFB4` still reads `ਸਚਿ ਰਤੇ ਭਰਪੂਰਿ` (P7), `F7PG` still `ਸੇ ਜਨ ਸਬਦੇ ਸੋਹਣੇ` (P16), `YQU8` still `ਸਚੁ ਖਟਣਾ. ਸਚੁ ਰਾਸਿ ਹੈ; ਸਚੇ ਸਚੀ ਸੋਇ` (P9), `Z6K3` unchanged (M1). All four source-identity blocks, both locator strings per group, the author timestamps, the rights sentence and `All three formal review fields: PENDING. publicationAllowed: false.` are unchanged in all four groups. Structure still 15/19/19/19 rows, 5 sections each, 144 teaching/note/reflection strings (120 + 16 + 8), matching the pack's count. No new original text, no new scripture quotation: the only Gurmukhi tokens added to teaching text (`ਤਾ`, `ਕਰਤਾਰਿ`) already occur in their own rows.

## The three material findings

**M1 — RESOLVED.** DQW §1 Simple, lines 415/417. EN now: "The virtuous soul-bride has found the enduring One after leaving craving and vice… None has found the Divine without the True Guru; the self-directed mind's stain remains until love for the Shabad develops." PA line 417 matches. Against `darpan-0037.txt:6,12–13`: the ergative agent (`ਗੁਣਵੰਤੀ = …ਨੇ`) is restored, `ਸਚੁ` is restored as the object attained (`ਸਦਾ-ਥਿਰ ਪ੍ਰਭੂ ਪਾਇਆ ਹੈ` / "has found the enduring One"), virtue is no longer the result of renunciation, the categorical `ਬਿਨੁ ਸਤਿਗੁਰ ਕਿਨੈ ਨ ਪਾਇਓ` is categorical again, and URBV's `ਜਿਚਰੁ … ਨ` is present as a real "until" condition in both languages. All four defects I named are gone; nothing was overcorrected into a claim the source does not carry.

**M2 — RESOLVED.** 67N §4 Deep, lines 328/330. EN now "while the Divine gives the rescued person understanding through the Guru"; PA "ਪ੍ਰਭੂ ਗੁਰੂ ਰਾਹੀਂ ਬਚੇ ਮਨੁੱਖ ਨੂੰ ਉਸ ਬਦਲਾਅ ਦੀ ਸਮਝ ਦਿੰਦਾ ਹੈ". This matches `darpan-0036.txt:21,26` ("ਦੇਇ ਬੁਝਾਇ = ਸਮਝਾ ਦੇਂਦਾ ਹੈ"; "ਪਰਮਾਤਮਾ ਗੁਰੂ ਦੀ ਸ਼ਰਨ ਪਾ ਕੇ … ਸਮਝਾ ਦੇਂਦਾ ਹੈ") — Divine as agent, Guru as means. The paragraph no longer contradicts its own single-agency thesis one sentence earlier, and EN/PA now agree. The PA is now agent-explicit rather than agent-neutral, which is the stronger fix.

**M3 — RESOLVED.** 67N §1 Deep, line 243: `ਜੀਤੀ` → `ਕੀਤੀ`. "ਭਗਤੀ ਪੂਰੇ ਮਨ ਨਾਲ ਕੀਤੀ ਜਾ ਸਕਦੀ ਹੈ ਬਿਨਾ ਉਸ ਨੂੰ … ਮਲਕੀਅਤ ਬਣਾਏ" — no acquisition claim remains, and the paragraph's Punjabi now agrees with its EN ("can be lived vigorously") and with `ਦਿਤੋਨੁ` = "ਉਸ (ਪ੍ਰਭੂ) ਨੇ ਦਿੱਤਾ" (`darpan-0036.txt:18`). Agreement is correct (`ਭਗਤੀ … ਕੀਤੀ ਜਾ ਸਕਦੀ ਹੈ`). This also discharges G4.

## Every other disposition

| ID | Author | My verdict on the current text |
|---|---|---|
P1 | ACCEPTED | Resolved. Line 93/95 now take the `ਸਮਰੱਥਾ ਵਾਲਾ` sense and attach ਸਭ to the gifts, per `0036:8,13`; pervasiveness no longer imported into ਵਰਤਦਾ. Detailed (101) still carries "one active Giver", so the gloss's other half survives at another level — correct handling. `ਦੂਜਾ ਅਵਰੁ ਨ ਕੋਇ` restored. |
P2 | ACCEPTED | Resolved. The gift is now specified as spiritual joy (`ਆਤਮਕ ਆਨੰਦ`), and the gracious gaze over `ਸਾਰੀ ਸ੍ਰਿਸ਼ਟੀ` is present. |
P3 | ACCEPTED | Semantically resolved, but the replacement introduces a new fit-for-purpose problem — see R1. |
P4 | ACCEPTED | Resolved, line 151: "the Name of the limitless Divine", matching "ਜਿਸ ਦੇ ਗੁਣਾਂ ਦਾ ਅੰਤ ਨਹੀਂ ਪੈ ਸਕਦਾ" (`0036:16`). PA (153) already attached ਬੇਅੰਤ to ਪ੍ਰਭੂ, so the EN-only edit is the right scope. |
P5 | ACCEPTED | Resolved for EN (291: "cannot be described" = `ਬਿਆਨ ਨਹੀਂ ਕੀਤਾ ਜਾ ਸਕਦਾ`, `0036:25`). Small residual: see R2. |
P6 | ACCEPTED | Resolved across all three EN levels (444, 452, 460) plus two PA. The `ਤਾ` is now consequential ("through this you find…", "ਇਸ ਦੀ ਬਰਕਤਿ ਨਾਲ", and Deep names "the conditional ਤਾ"), matching `0037:11`. Simple PA (446) correctly left alone — its future forms already carried it. |
P7 | ACCEPTED | Resolved (473, 475, 481, 483): recognition is now of the True One "as present everywhere" / `ਹਰ ਥਾਂ ਵੱਸਦਾ`, per `0037:15`. The row itself is untouched. See R5 on wording proximity. |
P8 | ACCEPTED | Resolved (547/549). The unmarked narrowing to separation is gone and the two languages now say the same thing. |
P9 | ACCEPTED | Resolved: `ਸਚੇ ਸਚੀ ਸੋਇ` is present at Simple (531/533), and "the person joined to it" is replaced by "becomes like the enduring Divine" / `ਪ੍ਰਭੂ ਦਾ ਰੂਪ ਹੋ ਜਾਣ`, per `0037:19`. One new Deep-level imprecision: R3. |
P10 | ACCEPTED | Resolved (613/615): "When the Lord himself becomes merciful, he himself grants understanding" / `ਜਦੋਂ … ਤਦੋਂ`, restoring the bracketed frame of `0037:27`. |
P11 | ACCEPTED | Resolved (634/636): peace of mind-and-body and Naam's indwelling are now parallel results of accepting the Guru's hukam, per `0037:26`; EN no longer collapses ਮਨੁ ਤਨੁ. |
P12 | AMENDED | Resolved at all six pointers: "the Creator's worth is recognized" / `ਕਰਤਾਰ ਦੀ ਕਦਰ ਪੈਂਦੀ ਹੈ`, matching "ਉਸ ਦੀ ਕਦਰ … ਤਦੋਂ ਪੈਂਦੀ ਹੈ" (`0037:29`). The author's characterisation of the earlier "care" wording as related-but-narrower is accurate. |
P13 | ACCEPTED | Resolved (679/681). The sentence now reads "Sahib Singh explains ਕਰਤਾਰਿ as the Creator being the agent who joins people to the Guru's feet… preserves both the Creator's action and the Guru as the locus." That is exactly `0037:23,29`. No invented divergence remains, and the author's own agency reading is preserved rather than surrendered. |
P14 | AMENDED | Resolved, and the amendment is better than my suggestion: Simple (692/694) now renders ਬੀਚਾਰੁ literally ("deliberates within Hukam" / `ਹੁਕਮ ਵਿੱਚ ਵਿਚਾਰ ਕਰਦਾ ਹੈ`), while Detailed (700/702) keeps the care reading explicitly flagged as the commentary's and Deep (708) attributes it by name. |
P15 | ACCEPTED | Resolved (721/723): the closing praise is inside the first person desiderative, per `ਸਾਲਾਹੀ = ਮੈਂ ਸਲਾਹਾਂ` (`0037:25,34`). |
P16 | AMENDED | Partly resolved; the amendment is sound in itself but leaves the group internally inconsistent — see R4. The author is right not to call the literal "beautiful" rendering false. |
P17 | NOT_ADOPTED | **Non-adoption sustained; I withdraw the item.** Reading the actual locator text at 187, 377, 567 and 757 — "The webpage assembles the complete commentary even where the pinned source crosses an Ang boundary" — "even where" is concessive. It states a property of the webpage conditional on a crossing; it does not assert that this group crosses one, so it is not false for JVY, 67N or A04, and each locator separately states its exact page and closing count. My original wording ("over-states the condition") was the weaker reading. Not a defect. |
G1 | ACCEPTED | Resolved, 417: `ਉਸ ਦਾ ਮਨ … ਰੰਗਿਆ ਹੈ ਅਤੇ ਉਸ ਦੀ ਜੀਭ … ਰੰਗੀ ਹੈ` — split, each verb agreeing. |
G2 | ACCEPTED | Resolved, 425: `ਮਨ … ਰੰਗਿਆ ਹੈ ਅਤੇ ਜੀਭ … ਰੰਗੀ ਹੈ`. |
G3 | ACCEPTED | Resolved, 652: `ਵਾਕ ਦੀ ਬਣਤਰ … ਜਾਂਦੀ ਹੈ` agrees. Substituting `ਵਾਕ ਦੀ ਬਣਤਰ` for `ਵਿਆਕਰਨ` also keeps the Deep-level register. |
G4 | ACCEPTED | Duplicate of M3; resolved by the same edit, as stated. |
O1 | NOT_ADOPTED | Sustained as the author's call. The four closers are still at 138, 241, 299, 357. This was flagged as optional style and I do not convert it into a defect; it remains open for the pending editorial gate. |
O2 | NOT_ADOPTED | Sustained and now verified: "Sree Raag" (43) vs "Siree Raag" (423) tracks `ਸ੍ਰੀਰਾਗੁ` (G9H3) vs `ਸਿਰੀਰਾਗੁ` (5AQX), both unchanged, both also in the Darpan headings. The reason is now on record, which is what I asked for. |
O3 | NOT_ADOPTED | Sustained. Line 634 is two complete parallel clauses; sentence count is not a content defect. |
O4 | ACCEPTED | Adopted at 35/37, but the attribution is broader than the item asked for — see R6. |

## Residual and newly introduced items

None of these is a material semantic error, and none reverses a resolved finding. R1 and R5 are the two I would actually put in front of the pending gates.

**R1 — new: the ਗਣਤ word note now carries reviewer-facing apparatus and loses its gloss (line 175, EN only).** The EN reads "Sahib Singh glosses this as worry. Reckoning expresses the explanatory connection with ego's restless calculations; it is not an additional gloss attributed to him." The last clause answers a review concern inside learner-facing content, and the note no longer actually defines the word in its own voice — the previous "Restless reckoning or worry in this ego-centered context" is gone. The PA side was not touched and still does gloss it (`ਹਉਮੈ ਦੇ ਇਸ ਪ੍ਰਸੰਗ ਵਿੱਚ ਚਿੰਤਾ ਵਾਲੀ ਗਿਣਤੀ; ਸਾਹਿਬ ਸਿੰਘ ਦਾ ਅਰਥ ਚਿੰਤਾ ਹੈ।`), so EN and PA now differ in kind, not only in wording. Something like "Worry — Sahib Singh's gloss; in this ego-centred context, the mind's restless reckoning" would discharge P3 without the metacommentary. Not urgent, but it is a regression in fitness of that one string.

**R2 — minor, P5 parity now inverted (291 vs 293).** EN is absolute ("cannot be described"), which is right for `ਕਹਣਾ ਕਛੂ ਨ ਜਾਇ` and for `0036:25`; PA still says `ਪੂਰਾ ਬਿਆਨ ਨਹੀਂ ਹੋ ਸਕਦਾ`, and Deep EN (299) says "cannot be fully told". The pair is no longer parallel in the opposite direction from before. Harmless; worth one word if the PA is touched again.

**R3 — minor, new: a Deep-level structural claim now names a word the row does not repeat (DQW §5 Deep, 547/549).** P9's adoption of the commentary's `ਨਾਮ ਹੀ` propagated into Deep Study, which now reads "Capital and earnings then share the same referent, Naam". The observation was about the original's own repetition, and what YQU8 repeats is `ਸਚੁ` (`ਸਚੁ ਖਟਣਾ. ਸਚੁ ਰਾਸਿ ਹੈ`); `0037:19` reads that `ਸਚੁ` as Naam. In a paragraph whose remit is grammar and structure, naming the repeated `ਸਚੁ` and then giving the commentary's reading would be more precise than substituting the gloss. Simple and Detailed are fine as they stand.

**R4 — minor, P16 adopted at one level only (A04 §3).** Detailed EN (671) now says "receive honor through the Shabad", aligned with PA `ਸੋਭਾ ਪਾਂਦੇ ਹਨ` and `0037:29`. Simple EN (663) still says "into the beauty of the True Shabad" against PA `ਸੋਭਾ ਵਿੱਚ`, and Deep EN (679) still "places beauty in a relationship formed through the Shabad" against PA `ਸੋਭਾ ਨੂੰ`. So the EN/PA non-parallelism I flagged persists at two of three levels, and EN is now inconsistent across levels within one section. Either is defensible for `ਸੋਹਣੇ`; the group should pick one.

**R5 — new, for the pending editorial and rights gates: several corrections reduced paraphrase distance from Sahib Singh's Punjabi.** This is the predictable cost of "follow the cited commentary more closely", and I raise it as a risk, not a semantic defect. The clearest instances, all in strings changed by this pass:
- DQW §3, lines 475 and 483: `ਸਦਾ-ਥਿਰ ਪ੍ਰਭੂ ਨੂੰ ਹਰ ਥਾਂ ਵੱਸਦਾ ਪਛਾਣਨ ਵਾਲੇ` against `0037:15` "ਸਦਾ-ਥਿਰ ਪਰਮਾਤਮਾ ਨੂੰ ਹਰ ਥਾਂ ਵੱਸਦਾ ਪਛਾਣ ਲਿਆ ਹੈ". `ਹਰ ਥਾਂ ਵੱਸਦਾ` is the commentary's distinctive supplement — it is not in `ਸਚਿ ਰਤੇ ਭਰਪੂਰਿ` — and it is now carried verbatim in two strings.
- JVY §3 Simple, line 95: `ਸਭ ਦਾਤਾਂ ਦੇਣ ਵਾਲਾ … ਸਾਰੀ ਸਮਰੱਥਾ … ਉਸ ਵਰਗਾ ਹੋਰ ਕੋਈ ਨਹੀਂ` and `ਸਾਰੀ ਸ੍ਰਿਸ਼ਟੀ ਨੂੰ ਮਿਹਰ ਦੀ ਨਿਗਾਹ ਨਾਲ ਵੇਖਦਾ` and `ਸੁਖੈਨ ਆਤਮਕ ਆਨੰਦ`, against `0036:13`, which is nearly the same clause sequence.
- Smaller: `ਇਸ ਦੀ ਬਰਕਤਿ ਨਾਲ` (454) vs `ਉਸ ਦੀ ਬਰਕਤਿ ਨਾਲ` (`0037:11`); `ਸਦਾ-ਥਿਰ ਪ੍ਰਭੂ ਦਾ ਰੂਪ ਹੋ ਜਾਣ` (533, 541) vs `0037:19`; `ਕਰਤਾਰ ਦੀ ਕਦਰ ਪੈਂਦੀ ਹੈ` (665, 673) vs `0037:29`.

Much of this is shared technical register (`ਸਦਾ-ਥਿਰ`, `ਜੀਵ-ਇਸਤ੍ਰੀ`, `ਮਿਹਰ ਦੀ ਨਿਗਾਹ`) and some is dictated by the original line itself — DQW 417, for instance, is close to `0037:12` mainly because both are close to `ਗੁਣਵੰਤੀ ਸਚੁ ਪਾਇਆ ਤ੍ਰਿਸਨਾ ਤਜਿ ਵਿਕਾਰ`. I make no legal or rights determination. But the manuscript asserts in each group "Original explanation; no copied modern commentary", and that assertion now rests on narrower margins in these specific Punjabi strings than it did before. A qualified reviewer should decide whether to re-voice them while keeping the corrected meaning. The EN equivalents are translations of the same clauses and carry the same question in weaker form.

**R6 — minor, O4 attribution is broader than the bracket (lines 35/37).** "In Sahib Singh's reading, the pain of ego and the affliction of coming and going do not end without the Guru" now flags the whole sentence, including ego's pain, which is explicit in 4RPZ (`ਹਉਮੈ ਪੀੜ`). The statement is not false — it is his reading — but the item was about the single bracketed `(ਜਨਮ ਮਰਨ ਦਾ) ਰੋਗ`, and Detailed (43) still does it precisely ("Sahib Singh connects the opening disease with birth and death"). Narrowing the flag to the disease would be tighter. This was an optional item, so I note it and leave it.

**R7 — for the qualified Punjabi gate only (not a defect I can adjudicate).** Line 330 reads `ਜਦਕਿ ਪ੍ਰਭੂ ਗੁਰੂ ਰਾਹੀਂ ਬਚੇ ਮਨੁੱਖ ਨੂੰ …`; the unpunctuated `ਪ੍ਰਭੂ ਗੁਰੂ` sequence can momentarily read as a compound. `ਪ੍ਰਭੂ ਆਪ ਗੁਰੂ ਰਾਹੀਂ` or a comma would remove it. The M2 meaning is correct either way. I checked all 19 newly written or rewritten Punjabi strings for the specific agreement class flagged last pass and found no new instance; that is a reader's check, not a qualified judgement, and the Punjabi strings still need a qualified Punjabi reader.

## Status

Second focused recheck complete, as **model editorial review only**. I am not the author and not a qualified human reviewer; the author is ChatGPT. All three of M1, M2 and M3 are resolved against the primary source, 21 of the 24 numbered minor and grammar items are resolved, the three AMENDED dispositions are each defensible and two improve on what I proposed, and all four NOT_ADOPTED dispositions are legitimate author calls — P17 I withdraw outright on re-reading the locator's actual text. No source, identity, original, rights or gate object changed, and no original row was moved toward the commentary. The residuals above are minor precision, parity and register items plus one rights-adjacent risk (R5); I found no new material semantic error.

`independentEditorial`, `qualifiedGurbani` and `qualifiedPunjabi` remain **PENDING** for all four groups and `publicationAllowed` remains **false**. Author correction is not approval. Nothing here constitutes admission, merge, deployment, publication or human approval, and no runtime lesson is admitted. R1 and R5 are the two items I would put to the qualified gates first; R2, R3, R4, R6 and R7 can ride along with whatever pass touches those strings next.
