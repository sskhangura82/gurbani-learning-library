I have completed the bounded recheck. Report follows.

---

# MODEL EDITORIAL RECHECK OF FINAL CHANGES ONLY — Jaap Sahib, VJA and BN0

**Baseline:** `d7530e4` · **Scope:** the final changes only — four bilingual teaching paragraphs, two new bilingual word notes, one corrected bilingual note, five scoped source declarations, in VJA and BN0. Read-only. No command, edit, approval, publication or merge. Supplied SHA256 values were **not** recomputed; structural validity of all nine groups is taken as author-declared.

## 1. What I actually read

Complete: `claude-jaap-62-132-recheck-findings.md` (107 lines) and `claude-jaap-62-132-final-revision-pack.txt` (167 lines).

**Primary sources inspected directly by me this round:**

| Source | Read | Identity evidence |
|---|---|---|
| Sahib Singh PNGs | `page-067`, `page-068`, `page-069`, `page-092` | `page-068` carries folio **੬੭**, `page-069` carries **੬੮**; so 067 = printed 66, 069 = printed 68. 092 shows no folio; printed 91 inferred from the +1 offset and from its content (130–132). |
| Neki PNGs | `page-044`, `page-045` | Headers print **"Jāp Sāhib 49"** and **"50 Jāp Sāhib"** — exactly the declared printed 49–50. |
| Aaeenaa cache | `chh-64` (complete, 171 lines), `context-first-chhand` (complete, 82), `chh-94` (complete, 108), `chh-2` lines 230–336 | — |
| Receipts | `aaeenacache-download-receipts.json` (13 entries) | — |
| Drafts | `VJA.json` complete; `BN0.json` sources block and sections 29–31 + wordNotes + tail | — |

Gurmukhi in all four Sahib Singh renders was legible including the dense ਪਦ ਅਰਥ lines; no disposition below rests on an ambiguous glyph.

## 2. Findings

| ID | Disposition | Evidence |
|---|---|---|
| **N1** ਅਚੱਲ ਭੋਗੇ (74) | **RESOLVED** | Sahib Singh PDF 67 ਪਦ ਅਰਥ: "ਭੁਜ—(to rule, govern) ਹੁਕਮ ਕਰਨਾ। ਭੋਗ—(Government) ਹਕੂਮਤ, ਰਾਜ। ਅਚਲ ਭੋਗ—ਉਹ ਜਿਸ ਦਾ ਰਾਜ ਸਦਾ ਕਾਇਮ ਰਹਿਣ ਵਾਲਾ ਹੈ", and the ਅਰਥ does continue at the top of PDF 68: "ਤੇਰਾ ਰਾਜ ਸਦਾ ਕਾਇਮ ਰਹਿਣ ਵਾਲਾ ਹੈ॥੭੪॥". Neki printed 49: "**Perennial Your Rule.74.**" Aaeenaa `chh-64`: "(You are) the Unwavering Enjoyment", fn⁵ "Always Blissful". All three AFTER levels and the new note match these verbatim or near-verbatim; **no provision or stores sense exists on any page I read**. |
| **N2** ਦੇਵੰ (78) | **RESOLVED** (one precision point) | Sahib Singh PDF 69 ਪਦ ਅਰਥ: "ਦੇਵ—ਪ੍ਰਕਾਸ਼-ਰੂਪ, ਪੂਜਨ-ਯੋਗ"; running ਅਰਥ: "ਤੂੰ ਸਭ ਜੀਵਾਂ ਦੇ ਪੂਜਨ-ਯੋਗ ਹੈਂ". Aaeenaa `chh-64`: main "The One Radiating in all", fn¹ "Dhiv = Radiating; **or, worship worthy**". Neki printed 50: "**The God of all the gods**". Every clause of the revised note is accurate. |
| **N3** `chh-94` access gap | **RESOLVED** | `sikhtranslations--chh-94.txt` exists, is complete (chhands 94–102 with all footnotes), and is the 13th receipt entry, labelled `DOWNLOAD_AND_HTML_TEXT_EXTRACTION_ONLY` — download is correctly not called inspection. Reading it myself substantiates the six findings that previously rested on live fetch: fn² "Hri = The [One] who takes away" (M2); ਅਦੀਸੈ "The Original Eeswar/Master/God" against ਅਦ੍ਰਿਸੈ "far from being able to be seen" (M6); "resides within all four directions" (m5); ਗੋੁਬਿੰਦੇ/ਮੁਕੰਦੇ (m9); "does not have fear of anyone" (m11). |
| **N4** provenance anchor | **RESOLVED** (locator slightly loose) | All three markers resolve in the cache: the announcement of translating "Bhai Veer Singh's Steek" (line 16), "Daas has not added any additional commentary" (19), and the fault-acceptance line (74) **immediately before** "~Aaeenaa" (75). The anchor is portable and line-number-free; the nine draft locators already carry semantic descriptions. |
| **OPTIONAL_131** | **RESOLVED** | Sahib Singh PDF 92: "ਬਿਭੁਗਤ ਸਰੂਪ—ਉਹ ਜਿਸ ਦੀ ਹੋਂਦ ਤੋਂ (ਜੀਵ) ਅਨੰਦ ਲੈਂਦੇ ਹਨ"; ਅਰਥ "ਤੇਰੀ ਹਸਤੀ ਤੋਂ ਸਾਰੇ ਜੀਵ ਸੁਖ ਲੈਂਦੇ ਹਨ". Aaeenaa `chh-2` 131: main "free from enjoying forms", fn² "Vibhakah, meaning the taking various different forms". The note names all three readings exactly as the sources carry them, and correctly identifies the selected variety sense as the **footnote**, not the main explanation. |
| **OPTIONAL_127** | **RESOLVED** (pinned row NOT_RECHECKED by me) | `chh-2` 127 fn²: "Difference in Paath: 'Agaadhh[i] Hai[n] Anoop Hai[n]'". Documented without touching the pinned spelling — correct. I did not open row GQ3E itself. |
| File application | **RESOLVED** | Every AFTER string in the pack appears verbatim in the drafts: VJA `/sections/1/simple/0`, `/detailed/3`, `/deep/0`, `/wordNotes/3` (new, ਅਚੱਲ ਭੋਗੇ, row 9LD1), `/wordNotes/2` (ਦੇਵੰ, row 6BHJ); BN0 `/sections/29/deep/0` and `/wordNotes/8` (new, ਬਿਭੁਗਤਿ, row PHHL). All five scoped source records are present with the declared locators. Pinned rows 9LD1, 6BHJ, 1TUR, WQ7C unchanged. |
| Gate flags | **RESOLVED** | Both changed drafts: `publicationAllowed: false`; `review.independentEditorial / qualifiedGurbani / qualifiedPunjabi` all **PENDING**. |

## 3. Observations — no material error, no remedy demanded

**O1.** Sahib Singh PDF 68 glosses chhand 77's ਭੁਗਤਾ as "ਹੁਕਮ ਕਰਨ ਵਾਲਾ, ਰਾਜਾ **(ਵੇਖੋ ਛੰਦ ਨੰ: ੭੪, 'ਭੋਗ')**" — his own explicit cross-reference back to the gloss N1 now adopts. VJA's unchanged 77 keeps the enjoyer reading and names only a nourishment alternative. That selection is independently supported (Aaeenaa fn² "Bhugath = Sustenance/Food"; Neki "The Reveller ultimate"), so this is not an error and I do not ask for harmonization; I record only that the newly adopted commentator's cross-reference is unnamed at 77.

**O2.** The sustenance sense *is* attested in Aaeenaa — at **77**, not 74. That is the likely origin of the retired "provision/stores" gloss, and it reinforces rather than qualifies N1.

**O3.** The N2 note's closing clause, "the worship-related interpretation is shared by the consulted commentaries, not exclusive to Neki," is true but could be read as implying Neki also supplies worship-worthiness; his page gives the deity-rank image only. Naming Sahib Singh and Aaeenaa would be marginally tighter. Optional.

**O4.** BN0's 131 Detailed line for PHHL ("Your presence appears in diverse forms") states the variety selection but does not carry `aaeenaa-127-132-recheck`, whereas VJA attached the recheck records to both Simple and Detailed at 74. Provenance granularity only; Deep and the note carry it.

**O5.** VJA's wordNotes are no longer in line order — the new ਅਚੱਲ ਭੋਗੇ note (row order 5) is appended after ਦੇਵੰ (row order 18). Cosmetic.

**O6.** The 127 "Difference in Paath" footnote is romanized **identically** to the page's own main-line transliteration ("Agaadhh[i]"), so as cached the notice does not distinguish itself from the main reading at all. That makes the pack's decision to document and change nothing more clearly right, not less.

**O7.** Sahib Singh's printed verse at 74 shows ਅੰਮ੍ਰਿਤ where the pinned row has ਅੰਮ੍ਰਿੱਤ, and Aaeenaa fn³ records "In many saroops, it is written as Abrith (without tipee)". Edition-level orthography, rows untouched, outside this scope.

## 4. Change in evidential standing since the previous report

Two limits from the second report are now closed by my own reading rather than by report. First, **no Neki page had been inspected**; I have now read printed 49–50, so the Neki halves of N1 and N2 are independently verified. Second, **`chh-94` had no cached copy or receipt**; it now has both, and reading it directly confirms the findings that depended on it. The earlier N1 remedy proposed "rule that is never displaced"; the author instead chose "rule that endures forever" / "ਸਦਾ ਕਾਇਮ ਰਹਿਣ ਵਾਲਾ ਰਾਜ", which tracks Sahib Singh's own "ਸਦਾ ਕਾਇਮ ਰਹਿਣ" more closely. The PA side also drops the earlier "ਪਾਲਣਾ" (nurture) import, which no inspected source supported.

## 5. Limits

No hash recomputed; no canonical JSON hash verified; structural validity accepted as declared. Of the Sahib Singh book I read **four pages only** (67, 68, 69, 92) — every other Sahib Singh attribution in the wave remains on earlier evidence. Of Neki I read **two pages only** (printed 49–50); all other Neki attributions, including the whole `neki-103-132` range, remain unverified by me. Of `chh-2` I read lines 230–336 (roughly chhands 123–132); lines 1–229 were not opened. Mahan Kosh was not consulted this round, so the ਅੰਬ੍ਰਿਤ and ਸਲੀਖਤ lexicon claims rest on the earlier report. I did not open BN0's original rows outside the 132 group, so pinned row GQ3E is **NOT_RECHECKED**. Page 092's printed folio was not visible in the render; its printed-91 identity is inferred. Unchanged teaching outside the final changes was not reopened. All Punjabi judgements here are model-level reading, not qualified Punjabi or Gurbani scholarship.

**Summary:** N1 **RESOLVED** as a genuine material correction, verified against three independent sources I read myself, with the cited page supporting the new teaching at Simple, Detailed and Deep and in the new note. N2, N3, N4, OPTIONAL_131 and OPTIONAL_127 all **RESOLVED**. Both drafts contain the declared text verbatim. Seven observations are recorded; none is a material error and none blocks.

**MODEL_EDITORIAL_RECHECK_OF_FINAL_CHANGES_ONLY.** Qualified Gurbani / Punjabi / rights review **PENDING**. Independent editorial review **PENDING**. Publication: **false**. No approval is given, no approval field is read as satisfied, and this is not a fresh full review.
