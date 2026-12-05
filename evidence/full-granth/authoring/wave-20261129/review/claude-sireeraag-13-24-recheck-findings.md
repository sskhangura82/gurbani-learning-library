I have now read all five primary pages in full (padh-arth and running arth), plus the complete findings document and revision pack. Report follows.

---

# MODEL EDITORIAL RECHECK OF CHANGES ONLY — SGGS Siree Raag, groups 13–24

**Role:** independent model editorial recheck reviewer, second pass. Read-only. No edits, commands, approval-field changes, publication or merge.
**Pack:** `review/claude-sireeraag-13-24-revision-pack.txt`, read complete (760 lines). Declared SHA256 `82b7183c…e91d11` is reported as supplied; **I did not recompute it**, nor any before/after file, validator or pinned-original hash.
**First-pass report:** `review/claude-sireeraag-13-24-findings.md`, read complete.

## 1. Sources actually inspected, and access limits

**Inspected directly and in full — local primary transcriptions, HTML text nodes decoded:**

| File | Contains | Serves |
|---|---|---|
| `review-sources/darpan-0019.txt` | Shabads 13, 14, 15, **16** | NHE, N2F, JTN, 1Y3 |
| `review-sources/darpan-0020.txt` | Shabad 17 only | 36H |
| `review-sources/darpan-0021.txt` | Shabads 18, 19, 20 | 6JP, DHQ, 4U1 |
| `review-sources/darpan-0022.txt` | Shabads 21, 22 | 4H1, TBP |
| `review-sources/darpan-0023.txt` | Shabads 23, 24 (and 25, 26 out of scope) | FVR, 2C9 |

For every changed paragraph I read the governing `ਪਦ ਅਰਥ` entries **and** the complete running `ਅਰਥ` for the relevant stanza and ਰਹਾਉ. Locator mapping independently re-confirmed for all 12 groups, including the trap the first pass flagged: **1Y3's rows are all Ang 20, but Shabad 16's commentary genuinely sits on webpage 19** (`darpan-0019.txt` line 50). The locators are correct.

**Limits of this recheck:**
- I did **not** fetch the live `gurugranthdarpan.net` URLs. All source evidence is the supplied local decoded pages. I therefore cannot bind these files to the per-page `Local research-text SHA256` values the pack declares for its own transcription; I treat them as the same primary text on content grounds only.
- Canonical JSON not opened; no hash recomputed; `PINNED_ORIGINAL_VERIFIED` not tested; Shabad OS 5.0.0-next.0 not collated.
- The pack omits unchanged teaching prose by design. **All unchanged teaching therefore retains the first pass's limits** and was not re-examined here.
- No rights, licensing, copying/similarity, Punjabi orthography-proofreading or display/audio check.

## 2. Scope reconciliation

Every stated count reconciles against the pack's own contents: **15 semantic paragraph changes** (NHE 5, 1Y3 2, 6JP 2, 4U1 1, TBP 3, FVR 2) and **2 format-only** (36H passage-2 detailed PA, 2C9 passage-1 simple EN); **4 new word notes** (NHE ਧ੍ਰਿਗੁ, NHE ਮੁਠੀ, TBP ਧ੍ਰਿਗੁ, 2C9 ਪਬਣਿ) and **1 revised** (DHQ ਸਰਵਰੁ); **11 decisions** (A1–A2, B1–B5, C1–C3, F1); **12 Darpan locator spacing fixes**, one per group, with the 12 original-edition locators correctly untouched. Original rows tally to **185** exactly (18+15+15+18+15+18+15+15+15+15+15+11) and are declared unchanged in all 12 groups; the row text matches the Gurbani on the inspected pages for every line I checked, allowing for the pack's own `.` / `;` phrasing marks.

## 3. Finding-by-finding verdicts

### Major

| ID | Verdict | Evidence |
|---|---|---|
| **A1** NHE ਧ੍ਰਿਗੁ / ਮੁਠੀ | **RESOLVED** | `0019` padh-arth: **ਧ੍ਰਿਗੁ = ਫਿਟਕਾਰ-ਜੋਗ**, **ਮੁਠੀ = ਮੁੱਠੀ, ਠੱਗੀ ਹੋਈ**; running arth: the bride who "ਹੋਰ ਦੂਜੇ ਪਿਆਰ ਵਿਚ ਹੀ ਠੱਗੀ ਰਹਿੰਦੀ ਹੈ ਉਸ ਦਾ ਜੀਉਣਾ ਫਿਟਕਾਰ-ਜੋਗ ਹੀ ਹੈ". Both senses now carried at S1, D1 and X1 in **both** languages, plus two source-backed notes. D1 additionally renders the no-peace / no-shelter / disgrace-in-court clauses, which the running arth supports ("ਆਸਰਾ ਨਹੀਂ ਲੈ ਸਕਦੀ… ਦੁਰਕਾਰਿਆ ਹੀ ਜਾਂਦਾ ਹੈ"). X1's guardrail on women's marital status retained verbatim, as the finding asked. |
| **A2** TBP doubled ਧ੍ਰਿਗੁ | **RESOLVED** | `0022` padh-arth: **ਧ੍ਰਿਗੁ = ਫਿਟਕਾਰ-ਜੋਗ**; running arth is itself doubled — "**ਅਜੇਹਾ ਜੀਵਨ ਫਿਟਕਾਰ-ਜੋਗ ਹੀ ਰਹਿੰਦਾ ਹੈ, ਅਜੇਹਾ ਭੇਖ ਫਿਟਕਾਰ ਹੀ ਖਾਂਦਾ ਹੈ।**" The pack's "rebuke twice: first to that life, then to its outward garb" / "ਪਹਿਲਾਂ ਉਸ ਜੀਵਨ ਨੂੰ, ਫਿਰ ਉਸ ਦੇ ਬਾਹਰਲੇ ਵੇਸ ਨੂੰ" reproduces that structure exactly. The refrain-as-answer link and the ਸਤਿਗੁਰ-ਉਪਦੇਸ necessity clause are both source-supported. X1 keeps the non-hostility-to-travel-or-clothing guardrail. |

### Minor

| ID | Verdict | Evidence |
|---|---|---|
| **B1** 1Y3 ਸੁ ਤਾਰਿ | **RESOLVED — strengthened against the finding** | `0019`: **ਤਾਰਿ = ਤਾਰੈ, ਤਾਰ ਲੈਂਦਾ ਹੈ**; **ਕਿਉ ਤਰੀਐ = ਨਹੀਂ ਤਰਿਆ ਜਾ ਸਕਦਾ**; running arth names the agent: "ਜੋ ਮਨੁੱਖ ਗੁਰੂ ਦੇ ਰਾਹ ਉਤੇ ਤੁਰਦਾ ਹੈ ਉਸ ਨੂੰ **ਪਰਮਾਤਮਾ** ਪਾਰ ਲੰਘਾ ਲੈਂਦਾ ਹੈ।" The author declined the finding's proposed "truth itself carries the Guru-oriented across" and wrote "the True One carries" / "ਸੱਚਾ ਪ੍ਰਭੂ … ਤਾਰ ਲੈਂਦਾ ਹੈ" — the source's agency, not an abstract self-powered truth. Also corrected ਬੇੜੀ ਸਚ ਕੀ to remembrance of the True One, per **ਸਚ = ਸਦਾ-ਥਿਰ ਪ੍ਰਭੂ ਦਾ ਨਾਮ ਸਿਮਰਨ**. Refrain's no-crossing/no-peace premise now explicit, matching the arth. |
| **B2** 6JP wherever-I-look | **RESOLVED; finding's proposed wording ORIGINAL_FINDING_NOT_CONFIRMED** | `0021` padh-arth: ਦੇਖਾ = ਮੈਂ ਵੇਖਦਾ ਹਾਂ; **ਰਵਿ ਰਹੇ = ਰੁੱਝੇ ਪਏ ਹਨ** (engrossed); ਸਿਵ = ਜੀਵਾਤਮਾ, ਸਕਤੀ = ਮਾਇਆ. Running arth: "ਮੈਂ ਜਿਧਰ ਵੇਖਦਾ ਹਾਂ ਉਧਰ ਹੀ (ਮਨਮੁਖ) ਜੀਵ ਮਾਇਆ ਵਿਚ ਮਸਤ ਹੋ ਰਹੇ ਹਨ, (ਹਰ ਪਾਸੇ) ਮਾਇਆ ਤੇ ਜੀਵਾਂ ਦਾ ਗਠ-ਜੋੜ ਬਣਿਆ ਪਿਆ ਹੈ". The gap was real and is fixed. But the finding's remedy — "this conjunction … is **pervading**" / "ਹਰ ਥਾਂ ਵਿਆਪਕ" — is **not** this source's reading: Sahib Singh's subject is beings who are engrossed, not a conjunction that pervades. The pack correctly wrote "beings are absorbed in attachment to maya" / "ਜੀਵ ਮਾਇਆ ਦੇ ਮੋਹ ਨਾਲ ਗੁੱਥੇ ਦਿੱਸਦੇ ਹਨ" and said so in its decision note. Adopting the finding's wording verbatim would have introduced an unsupported cosmic-pervasion reading. |
| **B3** FVR ਜਾਤਿ / ਅਸਲਾ | **RESOLVED; finding's proposed gloss NOT_CONFIRMED** | `0023` running arth: "**ਖੋਟੇ ਮਨੁੱਖ ਦਾ ਅਸਲਾ ਚੰਗਾ ਨਹੀਂ ਹੁੰਦਾ, ਖੋਟੇ ਨੂੰ ਇੱਜ਼ਤ ਨਹੀਂ ਮਿਲਦੀ।**" There is **no** padh-arth entry for ਅਸਲਾ or ਜਾਤਿ, and ਅਸਲਾ is predicated of the false **person**, not of coin metal. The finding's proposed note ("the counterfeit's own stock is not sound" / "ਖੋਟੇ ਸਿੱਕੇ ਦੀ ਧਾਤ ਹੀ ਖਰੀ ਨਹੀਂ") would have mis-attributed a coin-metal lexical sense to Darpan. The pack names ਅਸਲਾ as the person's underlying character and marks the metal-versus-surface contrast as the lesson's own extension within the poem's image — precisely the distinction my brief flags. Surrounding clauses all check out: treasury exclusion, denied darshan and honour, no success through ਖੋਟ, habit and lost honour, prior stanza's "ਮਨ ਭੀ ਖੋਟਾ … ਸਰੀਰ ਭੀ ਖੋਟਾ", closing Shabad instruction. Anti-caste guardrail retained. |
| **B4** DHQ ਸਰਵਰੁ | **ORIGINAL_FINDING_NOT_CONFIRMED → revision PARTLY_RESOLVED** | See §4. The padh-arth is indeed **ਸਰਵਰੁ = ਸ੍ਰੇਸ਼ਟ ਤਾਲਾਬ**, but the running arth of the ਰਹਾਉ adds both missing elements: "ਗੁਰੂ ਦੀ **ਸਰਨ** ਪਉ ਜੋ **(ਆਤਮਾ ਨੂੰ ਪਵਿਤ੍ਰ ਕਰਨ ਵਾਲਾ)** ਸਰੋਵਰ ਹੈ". |
| **B5** NHE ਮਾਂਗ | **RESOLVED** | `0019` padh-arth: **ਮਾਂਗ = ਕੇਸਾਂ ਦੇ ਵਿਚਕਾਰ ਬਣਾਇਆ ਹੋਇਆ ਚੀਰ**; running arth: "ਸਿਰ ਦੇ ਕੇਸਾਂ ਦੇ ਚੀਰ ਸੁੰਦਰ ਬਣਾਣ ਲਈ ਸੰਧੂਰ ਮੰਗਾਇਆ". "vermilion in the hair-parting" / "ਮਾਂਗ ਵਿੱਚ ਸੰਧੂਰ" is exact, and ਮਾਂਗ is correctly treated as the placement of vermilion rather than invented as a separate cosmetic. Carried at S1 and additionally D1, in both languages. |

### Optional and formatting

| ID | Verdict | Evidence |
|---|---|---|
| **C1** 4U1 EN/PA parity | **RESOLVED** | `0021` running arth: "ਚੌਹਾਂ ਅੱਗਾਂ ਨੂੰ ਬੁਝਾ ਦੇ **(ਤੇ ਤ੍ਰਿਸ਼ਨਾ ਵਾਲੇ ਪਾਸੇ ਤੋਂ) ਮਰ ਜਾ**". The added EN clause now matches the pre-existing PA, and both render a source clause. ਮਰੁ is "die as to craving"; "end craving's rule" / "ਤ੍ਰਿਸ਼ਨਾ ਦੀ ਹਕੂਮਤ ਮਿਟਾਓ" shifts register slightly from dying-to toward abolishing, which the pack says the Deep level still distinguishes from destruction of life. Non-blocking. |
| **Four-fire gloss** | **Source confirmed; unchanged text NOT_RECHECKED** | `0021`: **ਚਾਰੇ ਅਗਨਿ = ਚਾਰੇ ਅੱਗਾਂ {ਹੰਸੁ, ਹੇਤੁ, ਲੋਭ, ਕੋਪੁ}, ਨਿਰਦਇਤਾ, ਮੋਹ, ਲੋਭ ਤੇ ਕ੍ਰੋਧ** — the first pass's rendering was faithful. The changed C1 paragraph does not enumerate the four and does not misstate them; the enumerating paragraph is unchanged and not reproduced in the pack, so it is outside this recheck. |
| **C2** 2C9 ਪਬਣਿ | **RESOLVED** | `0023` padh-arth: **ਪਬਣਿ = ਪਾਣੀ ਦੇ ਕੰਢੇ ਉੱਗੀ ਹੋਈ ਚੌਪੱਤੀ**; running arth: "ਜਿਵੇਂ ਚੌਪੱਤੀ ਦੇ ਪੱਤਰ (ਪਾਣੀ ਦੇ) ਢਲ ਜਾਣ ਨਾਲ ਸੁੱਕ ਕੇ ਨਾਸ ਹੋ ਜਾਂਦੇ ਹਨ". The new bilingual note names chaupatti and the water's edge, attributes it to Sahib Singh, and invents no modern botanical species. Correct plant identification. |
| **C3** Ghar 2 / Mahala 1 | **RESOLVED on the pack's evidence** | The pack reverses the first pass's "unverified" status, reporting canonical inspection found `Ghar2` and `Mahala1` genuinely present in the JSON. The pack is internally consistent: 12 BEFORE Darpan locators each contain `Mahala1`, 12 CURRENT contain `Mahala 1`, the 12 original-edition locators carry no Mahala token, and 2C9's EN `Ghar2`→`Ghar 2` is visible with its PA byte-identical. `ਘਰੁ ੨` is confirmed in the original heading at `0023` line 19. **I did not open the canonical JSON**, so I confirm consistency, not the canonical state. |
| **F1** 36H whitespace | **RESOLVED on the pack's evidence** | BEFORE/AFTER EN are identical; BEFORE PA is quoted with one terminal U+0020 and AFTER PA without it, all words unchanged. Recorded separately from semantic revisions, as asked. |

## 4. One remaining material item, with remedy

**DHQ · `### Word notes` · J5QZ ਸਰਵਰੁ · attribution, MINOR.** Finding B4's premise was that the cleansing-refuge sense is the pack's own inference sitting inside a darpan-sourced slot. The running arth of the ਰਹਾਉ disproves that: Sahib Singh writes "ਪਰਮਾਤਮਾ ਦੇ ਰੂਪ ਗੁਰੂ ਦੀ **ਸਰਨ** ਪਉ ਜੋ **(ਆਤਮਾ ਨੂੰ ਪਵਿਤ੍ਰ ਕਰਨ ਵਾਲਾ)** ਸਰੋਵਰ ਹੈ" — Guru, refuge **and** soul-purifying, all three. The finding was drawn from the padh-arth alone, which is the exact failure mode its own §4 warned about. The revision accepted it and now labels the cleansing-refuge sense "this lesson's interpretation," which disclaims support the source actually gives — a misattribution in the opposite direction. The teaching reading itself is unaffected and correct.

Proposed remedy, both languages:
- **EN:** "Pool. Sahib Singh's word gloss is the supreme pool (ਸ੍ਰੇਸ਼ਟ ਤਾਲਾਬ), and in explaining the refrain he reads the Guru as the pool that purifies the soul, whose refuge is to be taken. This lesson sets that pool beside the opening image of a mind that does not become wet with Shabad."
- **PA:** "ਸਰੋਵਰ। ਸਾਹਿਬ ਸਿੰਘ ਪਦ-ਅਰਥ ਵਿੱਚ 'ਸ੍ਰੇਸ਼ਟ ਤਾਲਾਬ' ਦੱਸਦੇ ਹਨ, ਅਤੇ ਰਹਾਉ ਦੇ ਅਰਥ ਵਿੱਚ ਗੁਰੂ ਨੂੰ ਆਤਮਾ ਨੂੰ ਪਵਿੱਤਰ ਕਰਨ ਵਾਲਾ ਸਰੋਵਰ ਆਖਦੇ ਹਨ, ਜਿਸ ਦੀ ਸਰਨ ਲੈਣੀ ਹੈ। ਇਹ ਪਾਠ ਉਸ ਸਰੋਵਰ ਨੂੰ ਆਰੰਭ ਦੇ ਸਬਦ ਨਾਲ ਨਾ ਭਿੱਜਣ ਵਾਲੇ ਮਨ ਦੇ ਨਾਲ ਰੱਖਦਾ ਹੈ।"

**Non-blocking observations, no remedy required.** (i) `0022` glosses **ਵੇਸੁ = ਭੇਖ, ਤਿਆਗ ਵਾਲਾ ਲਿਬਾਸ** and frames the wanderer as having adopted ਸੰਨਿਆਸ-ਭੇਖ; TBP's "outward garb" / "respected appearance" is a defensible generalisation, and the renunciant sense is available if sharper specificity is ever wanted. (ii) 1Y3's group title "The boat of truth" now sits beside teaching that identifies the boat as remembrance of the True One; ਸਚ carries both, and a title is not a source claim. (iii) 4U1's revised EN chains three "and"s; style only. (iv) 2C9's source has the leaves wither as the water recedes, a detail not used.

**Language parity and Punjabi quality across the 17 changed paragraphs and 5 notes:** every semantic addition appears in both languages; no clause is present in one language only. Two asymmetries are idiomatic rather than lossy — NHE D1's EN "deceived and robbed" against PA "ਠੱਗ ਲਿਆ" (which carries both), and 6JP D1's PA "ਜਿੱਧਰ ਨਜ਼ਰ ਜਾਂਦੀ ਹੈ" omitting an explicit speaker. The Punjabi reads naturally, uses the source's own terms where available (ਫਿਟਕਾਰ, ਠੱਗੀ, ਗਠਜੋੜ, ਗੁਰਮੁਖ, ਚੌਪੱਤੀ, ਅਸਲਾ), and maintains the pack's useful convention of ਸ਼ਬਦ for "the hymn" against ਸਬਦ for Shabad. No 3HO/SDI terminology, no invented quotations, dates or consensus claims, and no psychologising substitution appears in any changed text.

## 5. Per-ID status of the changes

| ID | Decisions applied | Recheck status of changes |
|---|---|---|
| NHE 13 | A1, B5, C3 | All changes source-supported and language-paired |
| N2F 14 | C3 | Locator spacing only |
| JTN 15 | C3 | Locator spacing only |
| 1Y3 16 | B1, C3 | Source-supported; Divine agency correctly preserved |
| 36H 17 | C3, F1 | Whitespace and locator only; no wording change |
| 6JP 18 | B2, C3 | Source-supported; unsupported "pervading" correctly avoided |
| DHQ 19 | B4, C3 | **One minor attribution item remains** (§4) |
| 4U1 20 | C1, C3 | Parity achieved on a source clause |
| 4H1 21 | C3 | Locator spacing only |
| TBP 22 | A2, C3 | Source-supported, doubled reproach exact |
| FVR 23 | B3, C3 | Source-supported; ਅਸਲਾ correctly scoped to the person |
| 2C9 24 | C2, C3 | Plant identification correct; format fix clean |

**Material named as unreviewed in this pass:** all unchanged teaching prose in all 12 groups (retains first-pass limits); the 12 canonical JSON files and every declared hash; original-edition collation, row IDs, ang assignments, ਰਹਾਉ placement and phrasing marks; rights, licensing and copying checks; Punjabi proofreading-level orthography and typography; display and audio rendering; all Siree Raag groups outside 13–24 and all other sections of wave-20261129.

## 6. Status

**MODEL_EDITORIAL_RECHECK_OF_CHANGES_ONLY.**

Nine of eleven decisions are RESOLVED. Two of the first pass's own proposed remedies (B2's "pervading", B3's coin-metal gloss) were **not** supported by the primary text and were correctly declined in favour of source wording — the author did not replace source-supported readings to harmonise with a preferred inference. B4's premise is **not confirmed**, and its accepted revision leaves one minor attribution inaccuracy with a remedy proposed above. No blocking finding.

Qualified Gurbani/Punjabi review: **PENDING.** Rights review: **PENDING.** Copying check: **NOT PERFORMED.** Original-edition collation: **NOT PERFORMED.** Canonical JSON and hashes: **NOT INSPECTED / NOT RECOMPUTED.** **publication: false.**

No approval is claimed, given or implied, no approval field was read or changed, and this is not a fresh full review of the drafts — only a recheck of the changes the pack records.
