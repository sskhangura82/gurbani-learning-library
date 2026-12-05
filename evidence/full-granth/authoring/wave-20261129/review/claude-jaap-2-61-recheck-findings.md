I have enough verified evidence. Report follows.

---

# MODEL EDITORIAL RECHECK — Jaap Sahib Chhands 2–61 author revision

**Mode:** MODEL_EDITORIAL_RECHECK_OF_CHANGES_ONLY. Read and WebFetch only. No command, edit, approval-field change, publication or merge. **publicationAllowed: false.** Qualified Gurbani / Punjabi / rights review **PENDING**.

## 1. Actual coverage

Read in full: `claude-jaap-2-61-findings.md` (331 lines) and `claude-jaap-2-61-revision-pack.txt` (1367 lines, contiguous across twelve passes, no gaps). Within the pack I read **every** changed BEFORE/AFTER paragraph in **both** EN and PA, every word note in both languages, every changed source declaration, all three reflections, and all 23 finding decisions.

I reconciled the pack's own counts by enumeration rather than accepting them: paragraph records **24 (QED) + 20 (GYT) + 27 (K6W) = 71**, of which 6 are reference-only (GYT 5, K6W 1) and 65 carry text change; word notes **2 + 5 + 6 = 13**; changed source declarations **4 + 11 + 4 = 19**; reflections **3**; pinned original rows **109 + 61 + 53 = 223**. All match the stated figures. I did not recompute any SHA-256; hashes are taken as supplied.

Unchanged teaching was not re-reviewed and retains first-pass limits.

## 2. Sources I actually inspected this session

| Artefact | What I read | Result |
|---|---|---|
| `sikhtranslations--bhujang-prayaath-chhand-2-28.txt` | Complete, 285 lines, main glosses **and** footnotes | Inspected |
| `sikhtranslations--chh-29.txt` | Complete, 127 lines, incl. Chhand 38 footnotes | Inspected |
| `sikhtranslations--chh.txt` | Complete, 207 lines, incl. Chhand 61 footnote 2 and post-61 heading | Inspected |
| `aaeenacache-download-receipts.json` | Complete | URL↔file map confirmed |
| `rampur-khera-jaap-pages/page-071.png` (printed ੬੩) | Full page image | Chhands 34–38 + footnotes legible |
| `rampur-khera-jaap-pages/page-073.png` (printed ੬੫) | Full page image | Heading + Chhands 44–47 + footnotes legible |
| `rampur-khera-jaap-pages/page-076.png` (printed ੬੮) | Full page image | Chhands 54–58 + footnotes legible |
| `rampur-khera-jaap-pages/page-077.png` (printed ੬੯) | Full page image | Chhands 58–61 + footnotes legible |
| `sahib-singh-jaap-pages/page-062.png` (printed ੬੧) | Full page image | Chhands 60–62 ਪਦ ਅਰਥ/ਅਰਥ legible |
| `neki-jaap-pages/page-038.png` (printed 43) | Full page image | Chhands 59–61 English, transliteration, Gurmukhi all legible |

**Glyph-reading limits.** On all five Gurmukhi page images the headings, main glosses and numbered footnote strings were legible at the supplied 2.5× rendering; I read the complete page in each case, not a crop. I did not attempt the decorative borders. Every printed page number I read matched the author's one-based/printed map exactly (71→੬੩, 73→੬੫, 76→੬੮, 77→੬੯, SS 62→੬੧, Neki 38→43), which independently corroborates the page map.

**Not inspected by me:** Sahib Singh pages 38–61; Neki pages 20–37; Rampur Khera pages 66–70, 72, 74, 75; all seven Mahan Kosh URLs (no local copy supplied); the Shabad OS edition page; `course.complete.json`. The context-first-chhand and tag files establish stated mediated-series provenance only. Download receipts prove retrieval, not content; my Aaeenaa findings rest on reading the text files themselves.

## 3. Finding dispositions

| # | Author decision | My disposition | Evidence |
|---|---|---|---|
| **B1** | ACCEPTED | **RESOLVED** | 13 bilingual word notes now exist, each with term, pinned row and named witnesses. I traced all seven dangling "see the note / ਨੋਟ ਵਿੱਚ" references the reviewer listed (9, 14, 29, 34, 44, 54, 61): each is replaced by named inline alternatives, and 34/54/61 additionally gained notes. No dangling reference remains in any changed record. |
| **M2** | PARTIALLY_ACCEPTED | **RESOLVED; original diagnosis partly NOT CONFIRMED** | RK p.77/pr.63 Chhand 34: "ਤੱਤਾਂ ਦੀ ਬਣਤਰ ਤੋਂ ਤੇ **ਪਾਲਣਾ-ਪੋਸ਼ਣਾ ਤੋਂ ਰਹਿਤ**" — nourishment-independence is a primary Punjabi commentary reading, not an author invention. RK p.73 fn ੩ glosses ਪ੍ਰਮਾਥੇ as "**ਨਾਸ਼ ਕਰਨ ਵਾਲੇ**". RK p.76 Chhand 55: "**ਪਿਆਰ ਸਰੂਪ** ਪਰਮਾਤਮਾ". Aaeenaa churning (46) and bliss (55) now named in **both** languages. At 44 "difference" is literally one of Aaeenaa's own three listed glosses. |
| **M3** | ACCEPTED_WITH_SOURCE_ACCESS_CORRECTIONS | **RESOLVED (lexicon strand NOT_RECHECKED)** | 2–28 page names Bhai Veer Singh twice (opening note; closing footnote-cycle note) — attribution correctly retained. chh-29 and chh carry none — correctly removed. Unnamed "classic/historical dictionary"/"ਪੁਰਾਣੇ ਕੋਸ਼" replaced by named Mahan Kosh entries at 29, 31, 34, 36, 39, 40. Plural-tradition claims now carry ≥2 named witnesses. **Limit:** the seven Mahan Kosh entry claims remain AUTHOR_REPORTS_INSPECTED; I could not verify them. |
| **M4** | ACCEPTED_WITH_CONTEXTUAL_COMPARISON | **RESOLVED** | "praised as the affliction" removed. RK p.76 fn ¹ reads "**ਰੋਗਾਂ ਨੂੰ ਸ਼ਕਤੀ ਪ੍ਰਦਾਨ ਕਰਨ ਵਾਲੇ**" — the disease-power footnote exists and is reported accurately. Aaeenaa's "Pain to pains" + loving/obstacle-removal footnote retained. The ਕਾਲ ਕਾਲੇ comparison is now framed contextually and is independently borne out: Sewa Singh uses the same ਮਹਾਂ- construction at 45 (ਕਾਲ ਦੇ ਮਹਾਂਕਾਲ) and 56 (ਸਾਰੇ ਰੋਗਾਂ ਦੇ ਮਹਾਂਰੋਗ). |
| **M5** | PARTIALLY_ACCEPTED | **RESOLVED; ਸੁਖੰ sub-claim NOT CONFIRMED** | Chhand 19 EN now states Aaeenaa's all-times reading — source reads "[True] in all time periods" + fn "In the Past, Present, and Future… meaning always". The claim that Aaeenaa itself gives destruction at 20 is verified ("who destroys everyone"). EN guards added at 16 (≠hopeless), 51 (≠old age), 39, 27; alternatives added to EN at 9, 10, 17, 18, 23, 46, 47, 54. The BEFORE PA at 27 was a conditional misreading warning, not an attestation — the author's rejection is correct. |
| **M6** | PARTIALLY_ACCEPTED | **RESOLVED; original diagnosis NOT CONFIRMED** | RK p.77/pr.69 Chhand 61: "**ਸਾਰੀ ਕਾਇਨਾਤ ਤੁਸੀਂ ਪੈਦਾ ਕੀਤੀ ਹੈ** ਤੇ ਸਾਰਿਆਂ ਵਿੱਚ ਤੁਹਾਡਾ ਹੀ ਨਿਵਾਸ ਹੈ." Aaeenaa fn 2: "Oupraajanaa = Paidhaa Karnaa/Giving Birth… gives birth to all." Aaeenaa main: "Form of Radiance upon everyone." SS p.62: "ਪਰਾਜੀ—ਜਿੱਤ ਹਾਸਲ ਕਰਨ ਵਾਲਾ… ਤੂੰ ਸਭ ਜੀਵਾਂ ਨੂੰ ਜਿੱਤਣ ਵਾਲਾ ਹੈਂ." Neki p.38: "Hail! Defeats who might of all." All three readings now disclosed bilingually. |
| **M7** | PARTIALLY_ACCEPTED | **RESOLVED; original diagnosis partly NOT CONFIRMED** | Aaeenaa Chhand 38 fn ²: "**The Name of God among Muslims**" — the footnote does identify Allah; the first review read the main gloss only. ਅਜਾਹ: main "One with Glory" + fn ³ "without any veil/curtain. Jaah means veil/curtain in Arabic" — pack's "glory and unveiled imagery" is exact. RK p.71: "ਤੁਸੀਂ **ਅਲੱਭ** ਤੇ **ਲਾ-ਮੁਕਾਮ** ਹੋ" + fn ੪ "ਟਿਕਾਣਾ ਰਹਿਤ" confirms both the attainment gloss and the place-free gloss ascribed to Sewa Singh. Non-communal guard retained. |
| **M8** | ACCEPTED | **RESOLVED** | D1 EN now "dry up or draw in", no longer collapsing into D4 ਹਰਤਾ; EN Deep states the ਸੋਖੰ/ਪੋਖੰ difference. Aaeenaa "takes everyone away" verified and named. ਸੋਖੰ preserved; Aaeenaa prints ਸੋਖੰ. |
| **M9** | PARTIALLY_ACCEPTED | **RESOLVED** | Provisional wording removed at 7, 9, 12; one elemental policy declared for ਅਭੂਤ at 9/12/29/34/40 with cross-references in both languages. The word note's description of Aaeenaa's variation is exactly right: 9 "does not take birth", 12 "does not take birth", 29 "outside of the possible"+fn uncreated, 34 "Unmanifest", 40 "free from the [five] elements". Aaeenaa gives colourless/spotless for ਅਨੀਲੇ at 7 **and** ਅਨੀਲ at 33, as the pack states. |
| **minor-1** | ACCEPTED | **RESOLVED** | Revision-history phrasing removed from 11 and 12 EN; positive statements with named witnesses substituted. |
| **minor-2** | ACCEPTED | **RESOLVED** | S1/D1/X1 all mark sustaining care as a name-etymology association. Aaeenaa fn ¹ "Naaraayan = Vishnu/Sustaining Power" corroborates. |
| **minor-3** | ACCEPTED | **RESOLVED** | X1 now states the pinned ਨੇਕਲੰਕੀ vs explanatory ਨਿਸ਼ਕਲੰਕ distinction in both languages. |
| **minor-4** | ACCEPTED | **RESOLVED** | 46 D1 aligned to "bodily limbs". Aaeenaa gives limbs at 46 and 49; RK p.73 fn ੧ "ਅੰਗ ਰਹਿਤ". |
| **minor-5** | ACCEPTED | **RESOLVED** | PA S1 at 53 now names all four negations; EN "four limits". Aaeenaa: "does not enjoy/consume nor can be enjoyed/consumed". |
| **minor-6** | ACCEPTED | **PARTLY_RESOLVED** | ਸੁਰਿਲੀ→ਸੁਰੀਲੀ fixed; Chhand 2 S1 PA now ਕਿਰਪਾਲੂ — but Chhand 2 Deep PA still reads ਕਿਰਪਾਲ. Cosmetic, non-blocking. |
| **minor-7** | ACCEPTED | **RESOLVED** | Gratitude/humility, steadiness, authority and protective-courage prompts relocated to the three Reflection blocks; the Deep prompts at 17, 49, 55 are gone from the AFTER text. |
| **minor-8** | ACCEPTED_AS_EDITORIAL_IMPROVEMENT | **PARTLY_RESOLVED (optional)** | The anti-flattening template is replaced in the rewritten Deep paragraphs, with genuinely varied moves (ਨ੍ਰਿ prefix at 10; sound pairs at 20/27; ਸਰਬ/ਸਮਸਤੀ scope at 19/49; ਹੈਂ address at 29/31/35; salutation shift at 44). Untargeted paragraphs (3, 4, 6, 8, 30, 41–43) retain it. Stylistic; not a blocker. |
| **optional-9** | NOT_ADOPTED | **ORIGINAL_FINDING_NOT_CONFIRMED; decision upheld** | Aaeenaa 46: "free from having a master". No inspected witness supplies master-of-the-masterless. Declining without a witness is correct discipline. |
| **optional-10** | PARTIALLY_ACCEPTED | **PARTLY_RESOLVED** | "Provisional" removed; Aaeenaa three-gunas verified at 14 (fn "3 gun = Raj, Sat, Tham") and 32, Sahib Singh dharam/arth/kaam named. The transcendence reading remains absent; the reviewer supplied no witness and the author inspected none. Flag for qualified review. |
| **optional-11** | ACCEPTED | **RESOLVED** | Times and worlds now named in both languages at 13 and 32. Aaeenaa verified at both ("honoured in 3 tenses"; "Greatest of All Time (3 tenses…)"). |
| **optional-12** | PARTIALLY_ACCEPTED | **RESOLVED; original framing NOT CONFIRMED** | Aaeenaa prints ਤੇਰਾ ਜੋਰੁ ॥ ਚਾਚਰੀ ਛੰਦ ॥ **after 61**; SS p.62 prints ਤੇਰਾ ਜੋਰ ॥ ਚਾਚਰੀ ਛੰਦ ॥ after 61. Both print ਭੁਜੰਗ ਪ੍ਰਯਾਤ ਛੰਦ before 44 (Aaeenaa; RK p.73). No witness competes with the pinned heading. |
| **optional-13** | ACCEPTED | **RESOLVED** | Chhand 2 Deep notes ਨਮਸਤ੍ਵੰ (A72K, RWVW) vs ਨਮਸਤੰ in both languages, preserving the written difference without creating an epithet. Aaeenaa prints the same distribution. |
| **source-neki** | AUTHOR_SOURCE_ACCESS_CHECK_COMPLETED | **RESOLVED** | I rendered and read Neki p.38/pr.43 directly: clean typeset English, transliteration and Gurmukhi. Chhand 61 reads "Hail! Defeats who might of all, / Hail! Who dwells in every spot.61." The English is readable; the first reviewer's failure was a tool limit of that session, as the author states. Neki claims at other pages remain uninspected by me. |

## 4. Residual issues and remedies

All are **minor**; none blocks. Three warrant action.

**(a) Aaeenaa 44–63 orthographic divergences not enumerated.** The 2–28 declaration enumerates ਖ੍ਯਾਲੇ; the 44–63 declaration records only the ਤੇਰਾ ਜੋਰੁ heading. I verified further divergences against pinned rows: Aaeenaa prints ਨਮਸਤੰ **ਇਸਨਾਨੰ** (pinned 5KKA ਸਨਾਨੇ), ਸਦਾ **ਸਿੱਧਦਾ ਬੁੱਧਦਾ** (pinned 46HZ ਸਿਧ ਦਾ ਬੁਧ ਦਾ), **ਪਰਮ** ਪਰਮ (pinned PYL3 ਪਰੰ ਪਰਮ), ਨ੍ਰਿਤ ਨ੍ਰਿਤੇ (pinned PAQ3 ਨ੍ਰਿੱਤ ਨ੍ਰਿੱਤੇ), **ਗਯਾਤਾ** (pinned TWNJ ਗਿਆਤਾ); and on chh-29, **ਨਿਰਲੰਭ** (pinned N0LA ਨ੍ਰਿਲੰਭ). Pinned text is correctly unchanged. Remedy — append to the two locators:
*EN:* "This page also differs from the pinned rows at several spellings, including ਇਸਨਾਨੰ, ਸਿੱਧਦਾ ਬੁੱਧਦਾ, ਪਰਮ ਪਰਮ, ਗਯਾਤਾ and ਨਿਰਲੰਭ; the pinned forms are unchanged."
*PA:* "ਇਹ ਸਫ਼ਾ ਮੂਲ ਕਤਾਰਾਂ ਨਾਲੋਂ ਕਈ ਸ਼ਬਦ-ਜੋੜਾਂ ਵਿੱਚ ਵੱਖਰਾ ਹੈ, ਜਿਵੇਂ ਇਸਨਾਨੰ, ਸਿੱਧਦਾ ਬੁੱਧਦਾ, ਪਰਮ ਪਰਮ, ਗਯਾਤਾ ਅਤੇ ਨਿਰਲੰਭ; ਮੂਲ ਦੇ ਰੂਪ ਜਿਉਂ ਦੇ ਤਿਉਂ ਹਨ।"

**(b) Under-crediting the group's own declared witness.** The mirror of the original M2 defect. At Chhand 12 steadiness is attributed to Neki alone, yet Aaeenaa gives "unmovable/stable" (fn "Dhhoo = to move"); at Chhand 31 the contemplation sense of ਅਧੇ is attributed to Sahib Singh alone, yet Aaeenaa gives "cannot be focussed on" (fn "Wisdom which cannot be known"). Also unnamed though agreeing: Aaeenaa "Creator" for ਕ੍ਰਿਤਾਰੰ (24) and "Glory" for ਸੁਹਾਗੇ (26). Remedy at 12 and 31:
*EN (12):* "Aaeenaa also reads ਨ੍ਰਿਧੂਤੇ through stability."  *PA:* "ਆਇਨਾ ਵੀ ਨ੍ਰਿਧੂਤੇ ਨੂੰ ਅਡੋਲਤਾ ਰਾਹੀਂ ਪੜ੍ਹਦਾ ਹੈ।"
*EN (31):* "Aaeenaa's wording for ਅਧੇ, that it cannot be focussed on, agrees with the selected contemplation reading."  *PA:* "ਅਧੇ ਲਈ ਆਇਨਾ ਦਾ 'ਧਿਆਨ ਵਿੱਚ ਨਾ ਆਉਣ ਵਾਲਾ' ਭਾਵ ਚੁਣੀ ਚਿੰਤਨ ਵਾਲੀ ਪੜ੍ਹਤ ਨਾਲ ਮਿਲਦਾ ਹੈ।"

**(c) Chhand 56 — Sewa Singh's main wording not named.** Only his footnote emphasis is disclosed; his main gloss is "ਸਾਰੇ ਰੋਗਾਂ ਦੇ **ਮਹਾਂਰੋਗ**", which is an identity-form construction and the strongest counterweight to the selected mastery reading. Remedy, Deep at 56:
*EN:* "Sewa Singh's own wording is the great-disease of all diseases, matching his great-death wording at Chhand 45; his footnote then adds that the power of disease is itself given."
*PA:* "ਸੇਵਾ ਸਿੰਘ ਦਾ ਆਪਣਾ ਸ਼ਬਦ 'ਸਾਰੇ ਰੋਗਾਂ ਦੇ ਮਹਾਂਰੋਗ' ਹੈ, ਜਿਵੇਂ ਛੰਦ ੪੫ ਵਿੱਚ 'ਕਾਲ ਦੇ ਮਹਾਂਕਾਲ'; ਉਸ ਦਾ ਫੁੱਟਨੋਟ ਅੱਗੇ ਰੋਗਾਂ ਨੂੰ ਸ਼ਕਤੀ ਮਿਲਣ ਦੀ ਗੱਲ ਜੋੜਦਾ ਹੈ।"

**(d)** Chhand 2 PA ਕਿਰਪਾਲ/ਕਿਰਪਾਲੂ still mixed (minor-6 residual) — pick one in the Deep paragraph.

## 5. Assessment

On clause coverage, meaning, devotional causation and the Simple/Detailed/Deep division, the revision is sound: no pinned row, row set or source identity changed; all four clauses are taught at 53 and 56; the merged-row structure at 55/56 is preserved; the martial register at 52, the ਅਛੂਤ and ਅਮਜਬੇ guards, and the no-technique/no-outcome guards at 56/57/60 are intact and in both languages. Language parity in the changed set is now symmetric — I found no paragraph where PA carries an alternative or guard that EN lacks. Attribution has moved from vague ("the classic dictionary", "the consulted commentaries") to named, locatable witnesses, and in every case I could test against the actual Aaeenaa text or a rendered Punjabi page, the attribution was accurate — including fine distinctions between a source's main gloss and its footnote (38, 54, 61) and between a source's differing treatments of the same word at different chhands (19 vs 20; 21 vs 44; ਅਭੂਤ across 9/12/29/34/40). Four of the original report's sharpest charges (M2 nourishment, M6 creation, M7 Allah, optional-12 heading) are not confirmed against the primary sources, and the author's rebuttals are source-proven rather than asserted.

**Status: MODEL_EDITORIAL_RECHECK_OF_CHANGES_ONLY.** This is not a fresh full review, not qualified Gurbani scholarship, not Punjabi certification, and not rights clearance. No approval is given or implied; `independentEditorial`, `qualifiedGurbani` and `qualifiedPunjabi` remain PENDING and `publicationAllowed` remains false.

*Unrelated note: several MCP connectors in this session (Cloudflare, ElevenLabs, Era Context, Microsoft 365, Notion, PayPal, Splice) require authorization — via claude.ai connector settings or `claude mcp` in an interactive session — and were unavailable here. They were not needed for this review.*
