I have completed the recheck. Report follows.

---

# MODEL EDITORIAL RECHECK OF CHANGES ONLY — Jaap Sahib 62–132

**Baseline:** `c04cacbc82a292254ef7b5a68ef874635ab218a6` · **Scope:** HJR, LDD, VJA, 8MW, NE0, WQ6, 0N5, 2C7, BN0 · Chhands 62–132
**Role:** independent model recheck. Read-only. No command, edit, approval-field change, publication or merge.

## 1. Actual coverage

Read complete and sequentially: `claude-jaap-62-132-findings.md` (227 lines) and `claude-jaap-62-132-revision-pack.txt` (1,552 lines, eight ranges, no gap). Within the pack I read all 291 pinned rows as listed, all **53** changed paragraphs in **both** EN and PA (BEFORE and AFTER), all **34** word notes in both languages, every source record with its prior value, every reference-only change list, and all 19 finding responses plus E1–E2. Per-unit counts reconcile independently: changed paragraphs 2+8+5+5+3+5+3+3+19 = **53**; notes 1+7+3+6+1+3+2+3+8 = **34**. Supplied SHA256 values were **not recomputed** (per instruction).

**Primary sources I inspected myself** (not relying on the author's or first reviewer's report):

| Source | Inspected | Not inspected |
|---|---|---|
| Sahib Singh page PNGs | **067, 069, 077, 091, 092, 098** (6 of 22 listed) | 063–066, 068, 070, 076, 079–081, 084–085, 087–090 |
| Aaeenaa cached text | `context-first-chhand` (full), `chh-64` (full), `chh-79-86` (full), `chh-2` lines 150–336 (chhands 116–132), `chh` lines 163–207 (chhands 60–63) | `chh-87-93`; `chh-2` lines 1–149 (chhands 103–115) |
| Aaeenaa `chh-94` | live WebFetch only — **no cached copy or download receipt exists** | — |
| Mahan Kosh | ਸਲੀਖਤ, ਅਜੂ (SriGranth) | ਬਾਲਾ, ਤ੍ਰਿਭੰਗੀ, ਅਭਿਜ, ਅਭਿਗ, ਮਾਹ, ਅੰਬ੍ਰਿਤ |
| Neki PDF | **none** | all 22 pages claimed |
| Canonical JSON / hashes / Rampur Khera | none | all |

Gurmukhi in the six Sahib Singh PNGs was legible at full-page scale, including ਪਦ ਅਰਥ and ਅਰਥ paragraphs; occasional small diacritics in the dense ਪਦ ਅਰਥ lines are the only glyph-reading limit, and no disposition below rests on an ambiguous glyph.

## 2. Blocking findings

| ID | Disposition | Evidence |
|---|---|---|
| **B1** Bhai Vir Singh attribution | **ORIGINAL_FINDING_NOT_CONFIRMED** (attribution) / **RESOLVED** (traceability) | `context-first-chhand.txt` states "Bhai Veer Singh Ji have written an introductory-level steek", "We are going to translate Bhai Veer Singh's Steek", "Daas has not added any additional commentary", and closes signed "~Aaeenaa". The tag page is titled **"Jaap Sahib Steek (Bh. Veer Singh)"**. The mediated attribution is the series' own stated provenance; the reviewer's demand to relabel it anonymous was wrong and the author was right to refuse. The real gap — no Punjabi print edition, year, or direct inspection — is now explicit in all nine locators. |
| **B2** empty word notes | **RESOLVED** | 34 bilingual notes added; all nine arrays populated. The three paragraphs that pointed at non-existent notes now have them. I verified the *content* of the 64 (ਅਬਾਧੇ), 84 (ਅਦੇਸ, ਅਭੂਤ, ਅੰਗ ਰਾਗ, ਕਾਮ) and 118 (ਜਾਪਿਯੈ) notes directly against Aaeenaa and they are accurate, including which sense is footnote vs main text. |
| **B3** ਤ੍ਰਿਮਾਨ unrendered (79) | **RESOLVED** | Sahib Singh p.69: ਪਦ ਅਰਥ "ਤ੍ਰਿਮਾਨ—ਤ੍ਰਿ · ਮਾਨ। ਤ੍ਰਿ—ਤਿੰਨਾਂ ਲੋਕਾਂ ਦੇ ਜੀਵ"; ਅਰਥ "ਤ੍ਰਿਲੋਕੀ ਦੇ ਜੀਵ ਤੇਰੀ ਪੂਜਾ ਕਰਦੇ ਹਨ". Aaeenaa 79: "who has Greatness in all 3 tenses [Past, Present, Future]". Both readings are now taught and correctly attributed in D2, Deep and the ZBL2 note, in both languages. The clause is rendered, not merely declared difficult. |

## 3. Major findings

| ID | Disposition | Evidence |
|---|---|---|
| **M1** ਬਾਲਾਨ ਬਾਲ (90) | **RESOLVED** | Sahib Singh p.77: "ਬਾਲ—ਬਾਲਾ, ਉੱਚਾ"; ਅਰਥ "ਤੂੰ ਇੰਦਰ ਦਾ ਭੀ ਰਾਜਾ ਹੈਂ, **ਉੱਚਿਆਂ ਤੋਂ ਉੱਚਾ ਹੈਂ**". The selection is source-correct and now disclosed at Simple, Detailed, Deep and note; the Reflection premise is removed. The "flattening" objection falls away: Sahib Singh's own translation places sovereignty and height adjacently. |
| **M2** ਹਰੀਅੰ (95) | **RESOLVED** | `chh-94` footnote (live): "Hri = The [One] who takes away; Har[i] = The [One] who takes away". Aaeenaa itself links Hari *to* taking-away, so the author's "compatible strands" framing is correct, not a dodge. Hari now named in D1 and the A39H note. |
| **M3** ਅੰਬ੍ਰਿਤ (74) | **RESOLVED** | Sahib Singh p.67 distinguishes them explicitly: "ਅੰਮ੍ਰਿਤ—(immortal, imperishable)" vs "ਅੰਬ੍ਰਿਤ—(unchecked) ਜਿਸ ਵਿਚ ਰੋਕ ਨਾ ਪਾਈ ਜਾ ਸਕੇ … ਵ੍ਰਿਤ—(to ward off, keep away, check)". The distinction is directly sourced, not an invented semantic split; the lexicon is now named in both languages; the reviewer's unquantified "many explanations equate them" was rightly not adopted. The same page also shows "ਅਖੱਲ—(ਸੰ: ਅਖਿਲ—whole, entire)", confirming this is a Sanskrit etymology, not the manuscript variant previously asserted. |
| **M4** ਮਹਾਨ ਕੋਸ਼ unsourced | **RESOLVED** | Lexicon entries added; EN brought to PA's level of attribution. I verified the Mahan Kosh citation method on two entries (ਅਜੂ, ਸਲੀਖਤ) and both matched the recorded locator exactly; I did not reopen ਤ੍ਰਿਭੰਗੀ/ਅਭਿਜ/ਅਭਿਗ/ਮਾਹ. |
| **M5** unnamed variant witness (96) | **RESOLVED** | The EN sentence is deleted with no substitute promise; the WUK4 note affirmatively states "no unnamed alternate witness is asserted". |
| **M6** "digital interpretations" (102) | **RESOLVED** | Phrase and ਡਿਜ਼ੀਟਲ ਅਰਥ removed. `chh-94` confirms the disagreement is at ਅਦੀਸੈ alone ("The Original Eeswar/Master/God") while ਅਦ੍ਰਿਸੈ carries only "far from being able to be seen" — so the reviewer's "both central words" framing was overbroad and the author's narrowing is source-correct. *Observation:* Detailed now teaches Neki's minority reading against Sahib Singh **and** Aaeenaa. Disclosed, so not a blocker, but it is an editorial judgement a qualified reviewer should confirm. |
| **M7** ਸਦਾ ਸਰਬ ਦਾ (73) | **RESOLVED** | Sahib Singh p.67 ਪਦ ਅਰਥ "ਸਰਬਦਾ—ਸਦਾ"; ਅਰਥ "**ਸਦਾ ਹੀ** ਰਿੱਧੀਆਂ ਤੇ ਸਿੱਧੀਆਂ ਤੇਰੇ ਵਿਚ ਹੀ ਨਿਵਾਸ ਰੱਖਦੀਆਂ ਹਨ". Aaeenaa 73: "regularly and forever"; independently Aaeenaa 60 renders the same phrase "Forever and routinely". Purely temporal. The author's AFTER matches the source wording exactly, and the reviewer's speculative ਸਰਬ+ਦਾ parse was rightly not inserted as established. |
| **M8** ਅਛੂਤ (130) | **RESOLVED** | Sahib Singh p.92: "ਅਛੂਤ—ਜੋ ਛੋਹਿਆ ਨਾ ਜਾ ਸਕੇ"; ਅਰਥ "ਤੈਨੂੰ ਕੋਈ ਛੋਹ ਨਹੀਂ ਸਕਦਾ". Aaeenaa 130: "away from reach". **No purity/stain register exists in either source** — ਮੈਲਾ was the draft's own import and its removal moves the teaching toward the sources. The anti-caste caution is present in Deep and the U5GW note in both languages. |
| **M9** EN/PA Deep parity | **RESOLVED** | I checked each cited paragraph. PA AFTER now carries the previously dropped sentence at 63, 66, 78, 94 and 98; the unsupported EN sentence at 96 is deleted. The PA-only ਅਜੂ gloss is now sourced and mirrored into EN — correctly, since Mahan Kosh ਅਜੂ sense 2 is "ਅਚਲ. ਗਮਨ ਰਹਿਤ" **with the Jaap citation under that sense**, and Aaeenaa 63 reads "[You] are Achal (Unmoving/Stable)". Deleting it, as the reviewer proposed, would have removed the better-attested reading. |
| **M10** BN0 PA vocative | **ORIGINAL_FINDING_NOT_CONFIRMED** | The brief directs that a repetitive vocative not be required as a mechanical fix. The reviewer's own proposed remedy for 108 D3 ("ਹੇ ਪ੍ਰਭੂ, **ਤੂੰ** ਪਵਿਤ੍ਰ … **ਹੈਂ**") shows second-person address was already present; only the vocative was missing. All three BN0 Detailed PA lines visible in the pack (119 D3, 125 D2, 128 D4) carry ਤੂੰ/ਤੇਰੀ. **Limit:** the other ~117 clauses are unchanged and therefore outside the pack, so the author's "120/120" claim is consistent with my sample but not independently confirmed. |
| **M11** chhand 148 + ਸਲੀਖਤ | **RESOLVED** | Sahib Singh p.98 contains chhand 148 verbatim and translates "ਨਾ ਤੇਰਾ ਕੋਈ ਪੁੱਤਰ ਹੈ ਨਾ ਕੋਈ ਪੋਤਰਾ … ਨਾ ਤੇਰਾ ਕੋਈ ਪਿਊ ਹੈ ਨਾ ਤੇਰੀ ਕੋਈ ਮਾਂ ਹੈ" — the locator is exact. Mahan Kosh ਸਲੀਖਤ = "ਸੰਤਾਨ. ਸੰਤਤਿ. ਔਲਾਦ." citing "ਸਲੀਖਤ ਮੁਦਾਮੈ. (ਜਾਪੁ)", with **no** disposition/manner sense — the author's refusal of the reviewer's *salīqa* gloss is vindicated. Aaeenaa's footnote supplies both "Sa[n]thaan = children/offspring" and "the Eternal Knower of All", and both are recorded bilingually. |
| **M12** Neki absent from BN0 | **RESOLVED (reference added)** / content **NOT_RECHECKED** | `neki-103-132` added with PDF 59–68 / printed 64–73 and the 103–120 sub-range. I inspected **no** Neki pages, so every Neki attribution in this pack rests on the author's report. |

## 4. Minor and additional findings

| ID | Disposition | Note |
|---|---|---|
| m1 | RESOLVED | Mahan Kosh ਅਜੂ sense 2 + Aaeenaa "Achal (Unmoving/Stable)" both verified; mirrored to EN. |
| m2 | RESOLVED | Aaeenaa heading is simply "ਤੇਰਾ ਜੋਰੁ ॥ ਚਾਚਰੀ ਛੰਦ ॥ / Name of Chhand" — no "return". AFTER matches. |
| m3 | RESOLVED | Aaeenaa 82 fn: "Unturnable turn… within all four directions"; D4 now marks the selection. |
| m4 | RESOLVED | Aaeenaa 86: "millions of Smritis, Puraans, and Shaastrs"; EN restored to the pinned nouns. |
| m5 | RESOLVED | Aaeenaa 98: "resides within all four directions"; affirmative restored in both languages. |
| m6 | RESOLVED | Indra restored. Aaeenaa generalises ("Holder of Glory"); preserving the pinned image is the right direction. |
| **m7** | **PARTLY_RESOLVED** | Alternative recorded but **misattributed** — see N2. |
| m8 | RESOLVED | I checked the 121–132 Gurmukhi anchors against the pinned rows; all match exactly. |
| m9 | RESOLVED | ਗੁਬਿੰਦੇ/ਮੁਕੰਦੇ preserved as named addresses in D1/D2, Deep and notes. |
| m10 | RESOLVED | Aaeenaa 67: "the Moon of Moons"; month kept as a separate lexical sense only. |
| m11 | RESOLVED | Aaeenaa 99: "does not have fear of anyone". within/inside is in no inspected source; correctly not asserted. |
| m12 | RESOLVED | Aaeenaa 69 fn: "Ruj Dhhaathoo = to break… also the [One] who takes away; Or the Giver of pains and pleasure". No healer gloss exists there. *Small precision point:* breaking is Aaeenaa's **main** gloss, so the note's "also analyses" slightly understates it. |
| m13 | RESOLVED | Metre entry distinguished from the mid-stanza epithet; Aaeenaa 71 verified. |
| m14 | **NOT_RECHECKED** | I did not open the JSON; U+FE00 byte-identity is unverified by me. The publication gate is correctly retained. |
| m15 | RESOLVED | Guardrail removed from both Simple paragraphs; EN counterpart added at Deep. |
| m16 | RESOLVED | Aaeenaa 125 fn verified: "3 Tenses…, 3 Attributes…, or 3 realms" plus the yogic-states main reading. All three recorded. |
| m17 | RESOLVED | ਕਰਮ/ਕ੍ਰਮ sentence rephrased; the practical-compassion ending restored in PA. |
| E1 | RESOLVED | Aaeenaa 70 fn "Thaan = Strength" verified. The discarded "attraction" gloss in fact belongs to ਕ੍ਰਿਸੰ at 71 (Aaeenaa fn "Kriss[ng] = the One who pulls") — the author's reassignment is correct. |
| E2 | RESOLVED | Both sides verified. Aaeenaa 128: "Destroyer of the 3 attributes (Rajo, Sato, Tamo) and 3 Desires (Suth/Children, Vith/Wealth, Lok/People/Social)". Sahib Singh p.91: three-worlds dissolution + "ਤਿੰਨਾਂ ਹੀ ਭਵਨਾਂ ਦੇ ਜੀਵਾਂ ਦੀ ਕਾਮਨਾ ਪੂਰੀ ਕਰਨ ਵਾਲਾ"; p.98 shows his 147 entry cross-referring "[ਵੇਖੋ ਛੰਦ ਨੰ: ੧੨੮]". Materially different readings, kept distinct and correctly labelled. |

## 5. New residual findings (remedies given)

**N1 — MATERIAL. ਅਚੱਲ ਭੋਗੇ (74, row 9LD1) is glossed as provision, which neither inspected source supports.**
Simple AFTER keeps "unfailing provision" / "ਅਮੁੱਕ ਭੰਡਾਰੇ"; Deep AFTER keeps "enduring provision" / "ਅਮੁੱਕ ਭੋਗ ਜਾਂ ਪਾਲਣਾ". Sahib Singh p.67 — the page the Deep paragraph now cites — reads "ਭੁਜ—(to rule, govern) ਹੁਕਮ ਕਰਨਾ। ਭੋਗ—(Government) ਹਕੂਮਤ, ਰਾਜ। **ਅਚਲ ਭੋਗ—ਉਹ ਜਿਸ ਦਾ ਰਾਜ ਸਦਾ ਕਾਇਮ ਰਹਿਣ ਵਾਲਾ ਹੈ**". Aaeenaa 74 reads "the Unwavering Enjoyment" / "Always Blissful". Neither is provision or stores. Because both paragraphs were revised and re-sourced in this wave, this is a live mismatch between a cited page and the teaching.
- EN (74 Simple): `…deathless deeds, unbroken dharam, union with all, and rule that is never displaced.`
- PA (74 Simple): `…ਅਮਰ ਕਰਮ, ਅਖੰਡ ਧਰਮ, ਸਭ ਨਾਲ ਜੋੜ ਅਤੇ ਸਦਾ ਕਾਇਮ ਰਹਿਣ ਵਾਲਾ ਰਾਜ।`
- EN (74 Deep): `The final pair is selected through union with all and, in Sahib Singh's reading of ਅਚੱਲ ਭੋਗੇ, rule that is never displaced; Aaeenaa instead reads unwavering enjoyment.`
- PA (74 Deep): `ਅੰਤਲੀ ਜੋੜੀ ਵਿੱਚ ਸਭ ਨਾਲ ਜੋੜ ਅਤੇ, ਸਾਹਿਬ ਸਿੰਘ ਦੀ ਅਚੱਲ ਭੋਗੇ ਵਾਲੀ ਪੜ੍ਹਤ ਅਨੁਸਾਰ, ਸਦਾ ਕਾਇਮ ਰਹਿਣ ਵਾਲਾ ਰਾਜ ਚੁਣਿਆ ਹੈ; ਆਇਨਾ ਅਡੋਲ ਆਨੰਦ ਦਾ ਅਰਥ ਲੈਂਦਾ ਹੈ।`

**N2 — MINOR. The 6BHJ note (ਦੇਵੰ, 78) misattributes the worship sense to Neki alone.**
Sahib Singh p.69 gives "ਦੇਵ—ਪ੍ਰਕਾਸ਼ ਰੂਪ, **ਪੁਜਨ ਯੋਗ**" and translates the line "ਤੂੰ ਸਭ ਜੀਵਾਂ ਦੇ **ਪੂਜਨ ਯੋਗ** ਹੈਂ"; Aaeenaa's footnote reads "Dhiv = Radiating; **or, worship worthy**".
- EN: `Sahib Singh glosses ਦੇਵ as both radiance and worthiness of worship, translating the line as worthy of the worship of all beings; Aaeenaa gives radiance with worship-worthiness as an alternative, and Neki keeps the explicit God-of-gods image. This draft selects radiance; the worship sense belongs to the consulted commentaries generally, not to Neki alone.`
- PA: `ਸਾਹਿਬ ਸਿੰਘ ਦੇਵ ਨੂੰ ਪ੍ਰਕਾਸ਼-ਰੂਪ ਅਤੇ ਪੂਜਨ-ਯੋਗ ਦੋਵੇਂ ਦੱਸਦੇ ਹਨ ਅਤੇ ਤੁਕ ਦਾ ਅਰਥ "ਤੂੰ ਸਭ ਜੀਵਾਂ ਦੇ ਪੂਜਨ ਯੋਗ ਹੈਂ" ਕਰਦੇ ਹਨ; ਆਇਨਾ ਵੀ ਪ੍ਰਕਾਸ਼ ਦੇ ਨਾਲ ਪੂਜਨ-ਯੋਗ ਦਾ ਅਰਥ ਦਿੰਦਾ ਹੈ ਅਤੇ ਨੇਕੀ ਦੇਵਤਿਆਂ ਦੇ ਦੇਵ ਵਾਲਾ ਚਿੱਤਰ ਰੱਖਦਾ ਹੈ। ਇੱਥੇ ਪ੍ਰਕਾਸ਼ ਵਾਲਾ ਅਰਥ ਚੁਣਿਆ ਹੈ; ਪੂਜਨ ਵਾਲਾ ਪੱਖ ਸਿਰਫ਼ ਨੇਕੀ ਦਾ ਨਹੀਂ।`

**N3 — TRACEABILITY, no teaching remedy.** The newly added `aaeenaa-94-102` (`chh-94`) is the only Aaeenaa page with **no entry in `aaeenacache-download-receipts.json` and no local text copy**, while the other eleven have both. Six findings (M2, M5, M6, m5, m9, m11) and ten reference-only updates rest on it. I confirmed its content live by WebFetch, which is model-mediated rather than a direct file inspection; the project's own cached-evidence discipline should be extended to it before approval.

**N4 — LOCATOR PRECISION, no teaching remedy.** B1's evidence line cites "signed closing 63–64" of `context-first-chhand`; in the cached extraction the signature sits at the article's end (lines 74–75). Content verified; locator off.

*Optional, not a defect:* Aaeenaa's 131 footnote supports the draft's "variety" for ਬਿਭੁਗਤਿ, but the enjoyment/delight sense given by Sahib Singh p.92 ("ਮਾਣਿਆ ਹੋਇਆ … ਜਿਸ ਦੀ ਹੋਂਦ ਤੋਂ (ਜੀਵ) ਅਨੰਦ ਲੈਂਦੇ ਹਨ") is unrecorded. Aaeenaa also records a paath variant at 127 ("Difference in Paath: Agaadh[i] Hai[n] Anoop Hai[n]") that nothing in the pack mentions.

## 6. Special-focus verdicts

Temporal ਸਦਾ ਸਰਬਦਾ (73) **verified, two sources**. Restored ਤ੍ਰਿਮਾਨ (79) **verified, two sources**. ਅਛੂਤ / ਅਭੂਤ **verified** (Sahib Singh "cannot be touched"; Aaeenaa "away from reach" / "free from body, or no one is like Them"); the caste caution is bilingual and correctly scoped to the Divine addressee. "Highest" at 90 **verified verbatim**. ਅੰਮ੍ਰਿਤ/ਅੰਬ੍ਰਿਤ **verified** as a sourced etymological distinction, not an invented one. Mediated Bhai Vir Singh provenance **verified** from the series' own signed introduction and tag. Contextual 70 and 128 alternatives **both verified and correctly separated**. ਸਲੀਖਤ offspring **verified** in Mahan Kosh with the exact Jaap citation, bilingually recorded alongside Aaeenaa's knowledge alternative. BN0 second-person address: the author's evidence is consistent with everything observable and the vocative is **not** required as a mechanical fix.

## 7. Limits

No hash recomputed. No canonical JSON opened. **No Neki page inspected** — every Neki attribution is unverified by me. Sixteen of the 22 claimed Sahib Singh pages, `chh-87-93`, and `chh-2` chhands 103–115 were not inspected, so findings resting solely on those (notably M12, the Neki halves of M1/m7/m11/m16, the 113 and 115 notes) are reported on the author's evidence. Mahan Kosh entries were verified on SriGranth, not the punjabi.com pages the author cites. Unchanged teaching retains first-pass limits. All PA judgements are model-level reading, not qualified Punjabi or Gurbani scholarship.

**Overall:** of 3 blocking findings, two are resolved and one (B1) is an original finding the sources do not support, handled correctly. Of 12 major, ten resolved, one not confirmed, one resolved as a reference addition with content unverified. Of 17 minor plus 2 additional, 17 resolved, one partly resolved (m7/N2), one not rechecked (m14). Two new residual items need text changes: **N1 (material)** and **N2 (minor)**. Where the author declined a reviewer proposal — child-of-children, healing ਰੋਗੇ, *salīqa* for ਸਲੀਖਤ, within/inside for ਭਿੱਤ੍ਰੈ, the ਸਰਬ+ਦਾ parse, anonymous relabeling, the BN0 vocative — each refusal is supported by what the inspected sources actually say.

**MODEL_EDITORIAL_RECHECK_OF_CHANGES_ONLY.** Qualified Gurbani / Punjabi / rights review **PENDING**. Publication: **false**. No approval given, no approval field read as satisfied, and this is not a fresh full review.
