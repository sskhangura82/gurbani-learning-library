I have completed the recheck. Here is my report.

---

# MODEL EDITORIAL RECHECK — Jaap Sahib Chhands 133–199 (revision pack)

**Pack:** `evidence/full-granth/authoring/wave-20261129/review/claude-jaap-133-199-revision-pack.txt`
**Baseline:** `claude-jaap-133-199-findings.md` (read in full)
**Role:** independent model editorial recheck, read-only · **Date:** 2026-11-29
**Publication: false.** Qualified Gurbani / Punjabi / rights reviews: **PENDING**.

---

## 1. Actual coverage

I read both required files completely: the baseline findings report (167 lines) and the revision pack in full (lines 1–697, in five sequential reads with no gaps; the file exceeds the single-read limit). I did not re-read `course.complete.json`, the author-response JSON, the before-revision JSON, or the complete first-pass manuscripts — unchanged material retains first-pass limits, as instructed.

**The pack's own coverage claims reconcile exactly against my own count:**

| Claim | Counted | Result |
|---|---|---|
| 9 groups | SS2, 9F0, KSP, LFH, ABN, 8Y8, F0D, GF1, CEE | ✓ |
| 67 numbered chhands | consistent with group spans | ✓ |
| 46 changed bilingual paragraphs | SS2 10, 9F0 0, KSP 6, LFH 2, ABN 8, 8Y8 7, F0D 7, GF1 6, CEE 0 = **46** | ✓ |
| 40 new bilingual word notes | SS2 7, 9F0 1, KSP 4, LFH 3, ABN 5, 8Y8 7, F0D 5, GF1 7, CEE 1 = **40** | ✓ |
| 1 punctuation-only reflection | LFH (line 318–320) | ✓ |
| 33 finding decisions | MAJOR-1…5, M1…M13, minor1…minor15 = **33** | ✓ |

Every changed English/Punjabi pair and every new word note was read in both languages, together with the full pinned-row blocks for each affected section and all eight source records. All 40 notes are bilingual, anchored to a pinned row ID and a literal Gurmukhi word, and carry source IDs — I verified this note-by-note, not by sampling.

---

## 2. Sources actually inspected, and access limits

### Inspected directly (full page text including footnotes)

| File | Page | Used for |
|---|---|---|
| `sikhtranslations--chh-3.txt` | Chh. 133–144 | 133, 134, 135, 136, 137, 138, 139, 140, 141, 142, 144 |
| `sikhtranslations--chh-4.txt` | Chh. 145–160 | 145, 146, 147, 148, 152, 153, 155, 158 |
| `sikhtranslations--chh-5.txt` | Chh. 161–184 | 161, 162, 164, 165, 166, 169, 170, 177, 178, 179, 183, 184 |
| `sikhtranslations--chh-6.txt` | Chh. 185–199 | 185, 186, 187, 188, 189, 190, 191, 192, 193, 194, 196, 197, 199 |
| `sikhtranslations--chh-2.txt` | lines 265–304 | chhand 128 comparison |
| `sikhtranslations--context-first-chhand.txt` | lines 1–45 | series provenance |
| `aaeenacache-download-receipts.json` | full | locating the above |

This is a **material improvement over the first pass**, which had only summarizing WebFetch against the live pages. I read raw page text with every footnote, so Aaeenaa now carries one layer of mediation (the publisher's own English of Bhai Vir Singh) rather than two. One finding turns entirely on this (minor13, §3).

**Provenance verified:** `context-first-chhand` lines 15–19 state in the publisher's own words that Bhai Veer Singh wrote an introductory-level steek, that "We are going to translate Bhai Veer Singh's Steek," and that "Daas has not added any additional commentary." This establishes exactly — and only — the stated series provenance. The pack's `aaeenaa-series-provenance` locator and its "mediated English presentation" labelling are accurate and appropriately limited; Bhai Vir Singh's printed Punjabi original is correctly described as not directly inspected.

### Attempted and blocked

- `review-sources/sahib-singh-jaap.pdf` — **NOT INSPECTED.** `Read` with bounded page ranges fails: *"pdftoppm is not installed. Install poppler-utils… to enable PDF page rendering."* Tested twice, on page **105** (the ਅਭੰਡ dispute) and pages **109–110** (the 177 dispute). Identical failure both times.
- `review-sources/neki-jaap.pdf` — **NOT INSPECTED.** Same failure (tested pages 1–2).

**The brief's premise that the primary commentary is "now DIRECTLY READABLE" does not hold in this environment.** PDF page-image rendering is unavailable to me, exactly as it was to the first-pass reviewer; the first pass separately established the file has no text layer. I therefore could not reach PDF 105, 109–110, 114, 116, 117, or any of pages 93–119.

Per the brief, **I do not treat this as proof that any attribution is unsupported.** Where the author attributes a reading to Sahib Singh, I record it as NOT_RECHECKED rather than contradicted, and where independent linguistic or secondary evidence makes the attribution plausible I say so. Conversely, I accepted no author explanation that the readable sources contradict.

### Other limits bearing on weight

1. **Sahib Singh remains unverified at every point.** Roughly twenty decisive selections in this cohort rest on it (134, 135, 141, 146, 147, 153, 161–162, 164, 165, 166, 177, 178, 179, 183, 184, 185, 187, 188, 189, 191, 192, 196, 199). All are author declarations for this recheck.
2. **Hashes not recomputed.** The original-unit, before-file, after-file and canonical-JSON SHA256 values, and the cached-text SHA256 values in the receipts, cannot be validated read-only without commands.
3. **Pinned original not re-fetched.** `PINNED_ORIGINAL_VERIFIED` against Shabad OS 5.0.0-next.0 remains an author declaration. I can offer partial independent support: every pinned Gurmukhi row I could compare against Aaeenaa's independently published Gurmukhi matched in substance, with only the expected edition-level differences (nuktas at 153; ਕਰਣਾ/ਕਰੁਣਾ at 178; ਅਜਾਤ/ਅਜਾਤਿ at 141; ਸਰਬੰਗੀ/ਸ੍ਰਬੰਗੀ at 147), and in every such case the pack keeps the pinned form and treats the commentary spelling as evidence only. That is meaningful corroboration of row fidelity, short of verification.
4. **Legacy course file not inspected.** The M7 claim that the project's earlier Nitnem source reads ਅਮਿਤੇਸ੍ਵਰ, and the legacy proposal's `exactOldValue` strings, are not independently verified.
5. **Before/after diffs not independently checked.** I verified the AFTER text against sources, which is what bears on correctness.

---

## 3. Disposition of all 33 decisions

### The five majors

**MAJOR-1 · 177 passive/active · RESOLVED** (original error-diagnosis **NOT_CONFIRMED**)
Aaeenaa chh-5 lines 180–185: the main text is indeed active — "Knower of the Unknowable", "Appointer of the Unappointable" — with a footnote giving *ajapa jap* as "repetition without the movement of the tongue/lips". The first pass was right that the cited source leads with an active reading. The revision now names it explicitly in both Deep languages ("Aaeenaa develops the compounds actively: knowledge of what cannot be known, establishment of what cannot be established…") plus two anchored word notes (U1RZ, K5BZ), and labels the selected witness at Detailed level ("In Sahib Singh's reading", "In that reading").
The categorical "agency is inverted" diagnosis is correctly not adopted, and I can add independent support the first pass lacked: **Aaeenaa itself carries the passive sense of this root elsewhere in the same article** — at 169 ਅਨਠਟ ਅਪਾਰ is glossed "who is **not appointed**" with the footnote *Thhaapiaa n Jaae[i] Keethaa n Hoe[i]*, and the 162 footnote says of the Divine "yet You are Unbreakable, **Unappointed**". The passive analysis is therefore not source-less even on the page the first pass cited against it.

**MAJOR-2 · 165 ਅਭੰਡ · RESOLVED on the defect; substituted reading NOT_RECHECKED**
Aaeenaa chh-5 lines 53–60 at chhand 165 contains **no Vishnu**: the main line gives "One Coloured in every direction" and footnote ² gives "Free from loss and Concentrated in One/Gathered into One (Ik Rass); meaning, free from slander/insult". The author's characterization — "uniform, undivided being and freedom from reproach" — is exact. (Vishnu does appear in Aaeenaa, but at **162**, a different chhand: ਹਰਿ ਨਰ ਅਖੰਡ → "Shiv, Vishnu (but) … the Unbreakable Form". That is a plausible origin for the inherited error.)
Vishnu is now gone from Simple (377), Detailed 2 (381), Deep (385) and the word note (389). Both occurrences of ਦਿਸ ਵਿਸ are aligned as directions and intervening quarters — a rendering attested in this very article, whose footnote enumerates the four directions plus the four *oupdisha* subdirections. EN/PA now agree (this also closes minor7). The Aaeenaa alternative is preserved.
The replacement reading (ਭੰਡ = ਇਸਤ੍ਰੀ, hence freedom from birth through a woman) rests on PDF 105, which I could not render. I note it is linguistically well-grounded independently: ਭੰਡ = woman is standard Gurbani usage (*ਭੰਡਿ ਜੰਮੀਐ ਭੰਡਿ ਨਿੰਮੀਐ*, Asa di Var), so the attribution is plausible. Not confirmed.
*One point for the qualified reviewer, not an error:* the Detailed line puts a gendered formulation ("not born from a woman") in front of the learner. Simple uses the neutral "does not arise through bodily birth", and Deep carries the explicit guard that this "says nothing against the dignity of women or embodied human birth". The handling is defensible and attributed; whether the gendered phrasing belongs at Detailed level is a pastoral judgement outside a model review.

**MAJOR-3 · 187 ਭੋਜ ਭੋਜੇ / ਪਾਨ ਪਾਨੇ · RESOLVED**
Aaeenaa chh-6 lines 55–60: main text gives bliss for ਭੋਜ and **protection for ਪਾਨ**; footnote ² adds "The Form of Food among foods", footnote ³ gives "Paa = To Protect" and drinking as alternative (a). So the first pass was right that protection is not a Sahib-Singh-only divergence, and wrong that *both* sources give bliss as primary — bliss is primary only for ਭੋਜ. The author's qualification is accurate on the evidence.
Simple (551), Detailed 2 (555) and Deep (559) now teach nourishment and protection, state precisely that "Aaeenaa also gives protection in its main line, but pairs it with enjoyment or bliss; food and drinking appear among that page's alternatives," and add word notes for both compounds. The intensified relation is preserved at Detailed ("the support of all nourishment and the refuge of every protector").

**MAJOR-4 · empty word notes · RESOLVED**
40 notes, counted individually, distributed across all nine groups including the two the first pass found clean (9F0, CEE). Each is bilingual, row-anchored, word-anchored and source-attributed. Every contested term the first pass listed now has a note except **ਉਦਾਸ (136)** — see §5.6. The structural defect that the first pass called "the principal reason the cross-group inconsistencies went unnoticed" is cured: ਅਬੈ, ਅਕਰਮ, ਅਲੇਖ and the ਕਰਣਾ/ਕਰੁਣਾ pair now carry explicit cross-references between their occurrences.

**MAJOR-5 · source dependency · PARTLY_RESOLVED**
Traceability is genuinely improved: an exact page range (printed 92–118 / PDF 93–119) with named enlarged rechecks at 105, 114 and 116; a per-passage page map in the pack; the source key corrected from `sahib-singh-161-199` to `sahib-singh-133-199` with the first four groups now citing it; and an honest `AUTHOR_REPORTS_INSPECTED` inspection label rather than a verification claim. The one reading the first pass identified as a genuine defect (165) was in fact an error and was corrected.
The substantive gap is unchanged, and not through any fault in the pack: **I could not verify Sahib Singh at any point**, so the split the first pass observed cannot be re-adjudicated. The author's refusal to relabel an inspected source "unverified" merely because a reviewer's tooling cannot render it is reasonable. What remains for the qualified reviewer holding the printed edition is the reader-facing confidence of Sahib-Singh-only selections — now at least individually identifiable, which it was not before.

### M1–M13

| ID | Disposition | Evidence |
|---|---|---|
| **M1** · 183 | **RESOLVED** | Aaeenaa 237–241: "developed the Intellect/Budhhee", "developed everyone/everything", footnote "or, the Form free of Kalaa". All three now in Deep (488) + notes 19Z6, GHF1; the ਕਰਤਾ ਕਰ parallel is named; Brahma/Shiva kept illustrative only (Aaeenaa's own footnotes "those like Brahma"/"those like Shiv"). |
| **M2** · 161–162 ਹਰਿ ਨਰ | **RESOLVED** | Aaeenaa 161: "destroy in forms [like] Narsingh"; 162: "Shiv, Vishnu (but) … Unbreakable Form". Both developments now recorded in Deep (335, 349) + notes at 8AAD and ANYA. No avatar name enters a pinned row. |
| **M3** · 147 / 128 | **RESOLVED** on traceability; selection NOT_RECHECKED | Both alternatives confirmed attested. Aaeenaa chh-4 33–41 (147): "Unbreakable form", "impossible to [fully] praise" — and Aaeenaa itself says "(look at page 128)". Aaeenaa chh-2 284–289 (128): "Destroyer of the 3 attributes (Rajo, Sato, Tamo) and 3 Desires (Suth/Children, Vith/Wealth, Lok/People/Social)". The prior reading is genuinely sourced and is preserved as a documented alternative, not disowned; `aaeenaa-128-comparison` is now a formal cited source; the out-of-pack justification is replaced by a local citation. Aaeenaa's own 147→128 cross-reference strengthens the method. |
| **M4** · 135/189 ਅਬੈ | **RESOLVED** | Aaeenaa 135: "free from having limbs" (footnote "Avyav= part, limb"); Aaeenaa 189: "free from changing". Both confirmed. All three senses now attributed to their actual witnesses at both locations, with reciprocal cross-references (124, 602, notes 8U3T and BSB0). |
| **M5** · 134/196 ਅਕਰਮ | **RESOLVED** | Aaeenaa 134 "free from Karam", 196 "free from doing actions" — both broad, as claimed. 134 Detailed 2 and 196 Detailed 1 now carry the identical two-part formulation; Deep at both cross-references the other; notes at U8K6 and ZEDA. The cross-group inconsistency is eliminated. |
| **M6** · 178 ਕਰਣਾ/ਕਰੁਣਾ | **RESOLVED** | Aaeenaa chh-5 line 191 prints **ਕਰੁਣਾ** ਕ੍ਰਿਤ with footnote "KaruNaa+Aakrith = Form of Compassion/Mercy"; pinned GC2R is ਕਰਣਾ. The distinction is now at Detailed level (456) in both languages, as the first pass's own proposed remedy asked, plus Deep and note. |
| **M7** · 179 | **RESOLVED** (prior-course claim NOT_RECHECKED) | Aaeenaa 201–206: ਅਮ੍ਰਿਤੇਸ੍ਵਰ with footnote "Paath is also Amitaeswar; Meaning the One who has Immeasurable Greatness". Both first-pass gaps closed: Deep (474) now names the Sahib Singh edition **and** the project's earlier Nitnem source as reading ਅਮਿਤੇਸ੍ਵਰ, and explains why this lesson's opening differs from the earlier course. Note TF9Q added. |
| **M8** · 185 ਅੰਧਕਾਰੇ | **ORIGINAL_FINDING_NOT_CONFIRMED** | Aaeenaa footnote ² reads, verbatim and briefly: "or, Namaskaar to the **Form of Darkness** (A[n]dhhkaar = Darkness)". The identity reading is explicitly in the cited source. The first pass's claim that it "is theologically stronger than the source supports" is false — an artefact of its summarizing fetch missing the footnote. The author's rejection is justified; the presence-within alternative is nonetheless now recorded (523, 526), which is an improvement. |
| **M9** · 188 ਬਾਂਕ/ਬਾਕ | **ORIGINAL_FINDING_NOT_CONFIRMED** | Aaeenaa footnote ³: "Ba[n]kae = … (Baak=) who's speech is; A) if Paath is Baa[n]k then Baa[n]kiaa dhae Baa[n]kae, meaning the Glory of the Glorious". The mapping ਬਾਂਕ → beauty/glory and ਬਾਕ → speech is exactly the author's, not reversed. The main line's blended "Beautiful Words" is what likely misled the first pass. Attribution is now explicit (577, 580). |
| **M10** · 164 ਉਪਮਾ | **RESOLVED** | Aaeenaa 164: "[The One whose] Praises are without a limit" — praise sense confirmed. Deep (363) now records comparison (selected) and praise (Aaeenaa) and states they are different lexical senses; note LYTQ. |
| **M11** · 146 ਪ੍ਰਮਾਥੰ | **RESOLVED** | Aaeenaa main: "Spiritual Knowledge of All Spiritual Knowledge"; footnote: churning *Samundhar Manthan*, "meaning the one who destroys demons". Deep (230) now records both; the unqualified "root of overthrowing" assertion the first pass objected to is gone; note HNUJ. |
| **M12** · 153 ਖ਼ਿਰਾਜ | **RESOLVED** | Aaeenaa: "removes the enemies", footnote "Ganeemul-Eikhraaj; also means removes from enemies [**different paath**]". The out-of-pack chhand-124 justification is replaced by a local citation and the ਇਖਰਾਜ alternative is named (281, 284). A point in the author's favour the first pass missed: Aaeenaa's "removes" depends on reading ਇਖਰਾਜ, which Aaeenaa itself flags as a different paath, whereas the pinned ਖ਼ਿਰਾਜ (Persian/Arabic: tribute, land-tax) directly supports the selected reading. |
| **M13** · 135 ਅਭੂਤ / 140 ਅਨੀਲ | **RESOLVED** | Aaeenaa 135 ਅਭੂਤ: "free from praise meaning not possible to praise completely"; Aaeenaa 140 ਅਨੀਲ: "free from Maya", footnote "or, free from counting". The 140 gloss is **reselected** to the inspected Aaeenaa reading, replacing the unexplained colour gloss; the counting and life-breath alternatives are named. Crucially, both divergences are now visible at **Detailed** level (120, 160) — the first pass's specific complaint was that they lived only in the Sources block. |

### minor1–minor15

| ID | Disposition | Evidence |
|---|---|---|
| minor1 | **RESOLVED** | 159 PA Deep now "ਅਚਰਜ ਨੂੰ ਨਾਮ ਦਿੰਦਾ ਹੈ" (316). |
| minor2 | **RESOLVED** | Reflection PA ends "…ਪੜ੍ਹੋ।" with danda (320). |
| minor3 | **RESOLVED** | 141 PA Deep rewritten: "ਇਕੱਠੀਆਂ ਪੜ੍ਹਨੀਆਂ ਚਾਹੀਦੀਆਂ ਹਨ" (179). |
| minor4 | **RESOLVED** | 153 PA Deep: "ਇਕੱਠੇ ਪੜ੍ਹਨੇ ਹਨ" (282). |
| minor5 | **RESOLVED** | 166: EN "chhand 163" spaced (399); PA uses Western "163" consistently (400). |
| minor6 | **RESOLVED** | 170 Simple PA: "ਜ਼ਖ਼ਮ ਤੋਂ ਰਹਿਤ ਹੋਂਦ" (414). |
| minor7 | **RESOLVED** | 165 Detailed 2 EN "every direction and quarter" / PA "ਹਰ ਦਿਸ਼ਾ ਅਤੇ ਹਰ ਨੁੱਕਰ" now agree (381–382). |
| minor8 · 191 ਅਲੱਖ | **PARTLY_RESOLVED** | Confirmed: Aaeenaa gives "away from understanding" for ਅਲੱਖ@191 and "away from sight/vision" for ਅਦਿੱਖ@138, so the differentiation concern was real. The Aaeenaa sense is now recorded and attributed in Deep (626) and note RL6K, which cures the traceability defect; the sight/sight overlap between 138 and 191 is mitigated, not eliminated. The selection is defensible (ਅਲੱਖ, Skt. *alakṣya*, carries imperceptibility) but rests on the unreadable PDF. Non-blocking. |
| minor9 · 192/196 depiction | **PARTLY_RESOLVED** | Confirmed: Aaeenaa gives writing / karmic account at **all four** occurrences — 133 ("away from a Karmic account or away from understanding", footnote "outside of writing"), 139, 192, 196 — and never depiction. Three notes now distinguish writing, depiction and karmic-account at 133, 192 and 196, so the gloss drift is documented rather than silent; the 133 note's description of Aaeenaa matches the page exactly. The depiction selection itself is NOT_RECHECKED. |
| minor10 · 186/187 intensifiers | **PARTLY_RESOLVED** (residue is an optional preference) | 186 D3 and D4 restored in both languages (537, 541). 187 D1's "victory in battle" retained — and this is footnote-supported: Aaeenaa gives "Form of the Battle among Battles" with footnote "or, the Form of a Warrior in the War". Per the brief, an optional style preference is not a blocker. |
| minor11 · 145 ਨਰਕ | **RESOLVED** | Aaeenaa footnote ¹ "Narak = Dukh/Pain/Suffering" confirmed; hell retained, suffering recorded in Deep and note (216, 219). |
| minor12 · 166 long arm | **RESOLVED** | Aaeenaa footnote confirmed verbatim: "Aajaan[u] Baah[u] = Who has arms which reach upto the knees", alongside "Eizan= Hukam" and the Devtay sense. Now attributed precisely (399, 402), exactly as the first pass asked. |
| **minor13 · 137 missing negative** | **ORIGINAL_FINDING_NOT_CONFIRMED** | **Decisive, and verified directly.** chh-3 line 63 reads "[The One] who **does** perish/die;" for ਅਨਾਸ ਹੈਂ at chhand 137 — while the identical word at 136 (line 48) reads "free from destruction". The negative is genuinely absent from the mediated English at 137. The author did not invent the omission; the first pass's contrary assertion was an artefact of summarizing retrieval silently normalizing the line. The source locator's warning is correctly retained, and Deep (142) now explains why that line is not adopted, grounded in the pinned ਅਨਾਸ. |
| minor14 · 188 ਤ੍ਰਿਕਾਲੇ | **RESOLVED** | Aaeenaa main: "Destroyer of the three tenses … and the three realms"; footnote ⁴ "or, within the 3 tenses". Both named (577, 584). |
| minor15 · brief vs pinned spelling | **RESOLVED / correctly no change** | Pinned rows read ਅਜਪਾ ਜਪ, ਅਥਪਾ ਥਪ (425–426) and ਸਰਬਾ ਕ੍ਰਿਤ (484). Aaeenaa's independently published Gurmukhi agrees (lines 180–181, 238). No brief-spelling substitution occurred. |

**Totals: 22 RESOLVED · 5 PARTLY_RESOLVED · 4 ORIGINAL_FINDING_NOT_CONFIRMED · 2 RESOLVED-with-NOT_RECHECKED-component.** No decision is NOT_RESOLVED. Three of the four not-confirmed findings (M8, M9, minor13) were first-pass errors caused by mediated retrieval, which the directly readable page text now exposes.

---

## 4. Quality checks

**Natural Punjabi.** The Punjabi reads as fluent, idiomatic prose throughout, not as translated English. The four flagged language defects are fixed. Three small residual slips are at §5.4–5.5.

**Bilingual parity.** Checked across all 46 pairs and 40 notes. Parity is good in all but two paragraphs, where a guard present in English is absent in Punjabi (§5.1, §5.2) — these are substantive, since both dropped clauses are protective caveats. A milder asymmetry: at 186 D3/D4 the Punjabi uses the tight genitive intensifier ("ਜੋਗਾਂ ਦੇ ਜੋਗ", "ਧਿਆਨਾਂ ਦੇ ਧਿਆਨ") while the English mixes "X of Xs" with "beyond every X". Same sense; non-blocking.

**True three-level differentiation.** Genuinely distinct. Simple is short and plain; Detailed is a one-sentence per-row gloss that now names the witness where contested; Deep is paragraph-length synthesis carrying alternatives, provenance and guards; word notes are a separate lexical layer. One trade-off for the qualified reviewer, not a defect: several Detailed rows now open with apparatus ("In the selected reading…", "In Sahib Singh's reading…" at 135, 140, 147, 165, 177), so the learner meets attribution before meaning. That is the direct consequence of the first pass's own findings, and it is honest; whether it belongs at Detailed rather than Deep is an editorial judgement.

**Devotional meaning and exact pinned originals.** Preserved. 145 keeps ਨਰਕ as a religious image rather than a psychological state; 153 keeps the martial force with the explicit guard against labelling any community God's enemy; 187 keeps ਕਲਹ ਕਰਤਾ beside ਸਾਂਤ ਰੂਪੇ with the guard that encompassing Divine agency grants no human licence to start quarrels; 185 keeps darkness inside the scope of praise; 191 keeps the embodied-human humility note; 196 refuses to turn freedom from action into Divine powerlessness; 197–199 keep the ethical ਕੁਕਰਮ/ਸੁਧਰਮ distinction. 141 handles ਅਜਾਤ/ਅਜਾਦ without ranking communities, which Aaeenaa's own footnote ("free from caste/class") supports. 189 declines to turn the Ek Achhari heading into a rule about one letter per word. No pinned row is altered anywhere; commentary spellings are consistently treated as evidence only. No fabricated or extended quotation of modern commentary; no 3HO / Yogi Bhajan / Kundalini framing.

**Context-specific alternatives preserved.** Yes — this is the pack's strongest improvement. The 128/147 pair is the test case, and both readings are attested and both retained, with the earlier selection explicitly not labelled unsupported.

---

## 5. Remaining issues

### 5.1 · 189 Deep · Punjabi drops an English guard (material, bilingual parity)
EN (602) carries "without turning it into an unverified rule about modern pronunciation or reading speed." PA (603) reduces this to "ਸਿਰਲੇਖ ਰਵਾਇਤੀ ਛੰਦ-ਨਾਮ ਵਜੋਂ ਕਾਇਮ ਹੈ।" — the caveat itself is gone.
**Remedy — PA:** add after that sentence: "ਇਸ ਨੂੰ ਉਚਾਰਨ ਜਾਂ ਪਾਠ ਦੀ ਰਫ਼ਤਾਰ ਬਾਰੇ ਕਿਸੇ ਬਿਨਾ-ਪਰਖੇ ਨਿਯਮ ਵਿੱਚ ਨਹੀਂ ਬਦਲਿਆ ਗਿਆ।"
**EN:** unchanged.

### 5.2 · 170 Simple · Punjabi drops an English guard (material, bilingual parity)
EN (413) ends "…not in a description of human stubbornness" — the guard against reading ਅਤਿ ਢੀਠ ਕਰਮ as a human trait. PA (414) omits it.
**Remedy — PA:** append: "ਇਹ ਮਨੁੱਖੀ ਅੜੀ ਦਾ ਬਿਆਨ ਨਹੀਂ।"
**EN:** unchanged.

### 5.3 · ਅਮੰਡ at 162 and 165 · lexical claim carried without a named witness (material, attribution)
Both 165 Deep (385, "ਅਮੰਡ concerns independence from ornament") and 162 Deep (349, "ornament cannot add to what is already whole") rest the reading on ornament (ਮੰਡਨ) with **no witness named and no alternative recorded, and ਅਮੰਡ has no word note at either place.** The readable source does not give ornament: Aaeenaa's 165 footnote ¹ gives "Aa+Ma[n]d = With Particular Glory" or "A+ma[n]d = who cannot be torn in to pieces, always secure", and its 162 footnote gives "Unappointed". The ornament derivation is standard and may well be Sahib Singh's — but in a cohort whose whole purpose was attribution precision, this is the one surviving instance of the exact defect the 40 notes were added to cure.
**Remedy — new word note at 3YJM (165) and ER1K (162), ਅਮੰਡ.**
**EN:** "Selected: independence from ornament, from ਮੰਡਨ. Aaeenaa instead gives particular glory and a cannot-be-torn reading at chhand 165, and an unappointed reading at chhand 162. The selected sense should be attributed to its witness rather than left unsourced."
**PA:** "ਚੁਣਿਆ ਅਰਥ: ਮੰਡਨ ਤੋਂ, ਸਜਾਵਟ ਦੀ ਮੁਹਤਾਜੀ ਤੋਂ ਪਰੇ ਹੋਣਾ। ਆਇਨਾ ਛੰਦ 165 ਵਿੱਚ ਖ਼ਾਸ ਸ਼ੋਭਾ ਅਤੇ ਨਾ ਟੁੱਟ ਸਕਣ ਵਾਲਾ ਭਾਵ, ਅਤੇ ਛੰਦ 162 ਵਿੱਚ ਨਾ ਥਾਪੇ ਜਾਣ ਵਾਲਾ ਭਾਵ ਦਿੰਦਾ ਹੈ। ਚੁਣੇ ਅਰਥ ਦਾ ਹਵਾਲਾ ਸਪਸ਼ਟ ਦੇਣਾ ਚਾਹੀਦਾ ਹੈ।"

### 5.4 · Punjabi grammar slip, repeated (minor, language)
Lines 121 (135 Detailed 3) and 489 (183 Deep) both use the incomplete construction "…ਪੜ੍ਹਤ ਲਈ ਹੈ" / "…ਜੋੜ-ਵਿਆਖਿਆ ਲਈ ਹੈ", where the passive requires "ਲਈ ਗਈ ਹੈ".
**Remedy — PA:** 135 D3 → "…ਇੱਥੇ ਸਾਹਿਬ ਸਿੰਘ ਦੀ ਤੱਤਾਂ ਵਾਲੀ ਪੜ੍ਹਤ **ਲਈ ਗਈ** ਹੈ।"; 183 Deep → "…ਸਾਹਿਬ ਸਿੰਘ ਦੀ ਜੋੜ-ਵਿਆਖਿਆ **ਲਈ ਗਈ** ਹੈ।" **EN:** unchanged.

### 5.5 · ਮੁਥਾਜੀ / ਮੁਹਤਾਜੀ inconsistency (optional)
191 Deep PA (627) uses "ਮੁਥਾਜੀ"; 191 note (635), 196 (659, 663, 667) use "ਮੁਹਤਾਜੀ". Standardize on **ਮੁਹਤਾਜੀ**. Non-blocking.

### 5.6 · ਉਦਾਸ (136) has no word note (optional, low)
Listed among MAJOR-4's affected terms but uncovered. Aaeenaa chh-3 line 49 gives "detached from all". Low-stakes; add a note only if completeness against the first pass's list matters.

### 5.7 · 155 word note · small attribution imprecision (optional)
The note (294) assigns the auspicious-conjunction title to Aaeenaa and sovereign greatness to Sahib Singh. Aaeenaa's **main line** also gives sovereign greatness ("Great Mastery", "a Great Master-Nature"), with the conjunction in footnote ⁴. Both senses are recorded and the guard against reading it as a personal-fortune prediction is intact, so this is precision only.

---

## 6. Separate assessment — `legacy-jaap165-correction-proposal.json`

This is a **HELD proposal for an inherited Nitnem lesson, not an applied edit.** I confirm its own framing from the file: `status: HELD_NOT_APPLIED`, `applied: false` on all seven replacement fields, `runtimeMutationPerformed: false`, `legacyFileUnchanged: true` with `legacyFileAfterProposalSha256` identical to `exactOldFileSha256` (`5f9f877b…`), `currentStatus: DRAFT_AI_UNREVIEWED` retained, all three review fields PENDING, `publicationAllowed: false`. **The old reader has not been corrected and is not approved.** Nothing in this assessment changes that.

**Against PDF 105: I could not inspect it** (rendering unavailable, §2). I therefore cannot confirm the proposal's central lexical evidence `ਭੰਡ—ਇਸਤ੍ਰੀ` or its `sourceParaphrase`. That part is **NOT_RECHECKED**.

What I can assess on readable evidence:

- **The removal is justified independently of PDF 105.** The Vishnu attribution the proposal deletes is not supported by the secondary source the proposal itself cites: Aaeenaa chh-5 at chhand 165 contains no Vishnu. So the correction's *negative* half stands on evidence I verified, whatever page 105 says.
- **The secondary-evidence characterization is accurate.** "Uniform or undivided being and freedom from reproach" matches Aaeenaa's 165 main line ("One Coloured in every direction") and footnote ² ("Gathered into One (Ik Rass)… free from slander/insult") precisely.
- **The ਦਿਸ ਵਿਸ rendering is attested.** "Directions and the intervening quarters" matches the same article's enumeration of four directions plus four *oupdisha* subdirections.
- **The substituted reading is linguistically coherent.** ਭੰਡ = woman is standard Gurbani usage, so the derivation is plausible even unverified.
- **It is consistent with the wave draft.** The proposed `closeReading`, `simple` and line-note texts carry the same selection, the same named Aaeenaa alternative and the same dignity guard as the approved-pending wave paragraphs at 165, so later application would not reintroduce divergence between the legacy reader and the new lesson.
- **Honest self-description.** The proposal names the Vishnu attribution as "an author misreading of the scanned commentary, not a statement in that source" rather than blaming the commentator — consistent with what I verified.
- **One residual, matching §5.3:** the proposed `closeReading` newly asserts "ਅਮੰਡ concerns independence from ornament" with no witness named, and Aaeenaa gives glory / cannot-be-torn for that word. If this proposal is ever applied, that clause should carry an attribution or be softened, for the same reason the proposal exists.

Its five `applicationPreconditions` (verify file hash, verify each `exactOldValue`, preserve Gurmukhi rows and DRAFT status, do not mark approved, held-only) are appropriate and I did not exercise any of them.

---

## 7. Status

**MODEL_EDITORIAL_RECHECK_ONLY.** One model's editorial reading. It certifies no lexical, grammatical or theological determination.

- **Aaeenaa:** inspected directly, full page text with footnotes, for all five cited articles plus the provenance page. Single-layer mediation. This is what let me overturn three first-pass findings (M8, M9, minor13) and confirm the author's source descriptions line by line.
- **Professor Sahib Singh, *Sri Jaap Sahib Steek*:** **NOT INSPECTED** — PDF page rendering unavailable in this environment (`pdftoppm` absent; tested on pages 105 and 109–110). Approximately twenty selections across ABN, 8Y8, F0D, GF1 and CEE remain author declarations, unchanged from the first pass. I did not treat that as disproof of any attribution.
- **`neki-jaap.pdf`:** not inspected, same limit. It is not a cited source for any of the 33 decisions.
- **Bhai Vir Singh printed Punjabi original:** not inspected; correctly not claimed.
- **Hashes, Shabad OS pinned original, legacy course file:** not verified read-only.

**Qualified Gurbani review: PENDING. Qualified Punjabi review: PENDING. Rights review: PENDING. Publication: false.**

No commands were run, no files written, no edits made, no fields changed, nothing approved or merged. Six remaining items are listed in §5 — two material bilingual-parity gaps, one material attribution gap, and three optional. The `legacy-jaap165` proposal remains held and unapplied.

*Unrelated to this review: several connectors in this session (Cloudflare plugin servers, ElevenLabs, Era Context, Microsoft 365, Notion, PayPal, Splice) require authorization before their tools can be used — via claude.ai connector settings for claude.ai connectors, or `claude mcp` / `/mcp` in an interactive session. This session is non-interactive, so that capability is unavailable here; none of it was needed for this task.*
