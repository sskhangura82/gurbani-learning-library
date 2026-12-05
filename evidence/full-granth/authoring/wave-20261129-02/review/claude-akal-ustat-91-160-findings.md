# Independent Claude Review — Akal Ustat 91–160 (LEZ / GAU / TKA)

Commit under review: `8381299079e45205e284187736cf4da96168c982`
Role: independent model reviewer, READ ONLY. No edits, no gate changes, no lessons admitted.
`independentEditorial`, `qualifiedGurbani`, `qualifiedPunjabi` remain **PENDING**; `publicationAllowed=false`.

---

## 1. Actual coverage (what I read, line by line)

**Manuscript — complete.** `review/dasam-akal-ustat-91-160.md`, lines 1–4100 to EOF, read in contiguous bounded blocks (1–250, 250–649, 650–1099, 1099–1438, 1439–1778, 1778–2117, 2118–2457, 2457–2796, 2797–3136, 3136–3475, 3476–3815, 3815–4100). No gaps, no truncation unrecovered. All 283 original rows, 73 sections, 289 EN+PA paired teaching paragraphs, 50 bilingual word notes and 3 reflections were read across Simple, Detailed and Deep.

**Receipt — partial, and I say so.** `research/dasam-akal-ustat-91-160-receipt.json` was read for the header, scope, authorship and group metadata blocks and for the per-chhand `sourceOrderMap` of LEZ chhands 91–95 (lines 1–250). I did **not** read the full `sourceOrderMap` for all 70 chhands. I did independently verify the receipt's page/spread mapping by a different route — against the 42 images themselves (section 7) — which is the stronger check, but the JSON body beyond line 250 is **unread material** and I do not vouch for it.

**Primary/commentary images — complete, 42/42.**
- Harbans Singh: `page-080.png` … `page-111.png`, all 32 pages, each read as an image (stanza, pad arth, running arth, continuations, asterisked footnotes).
- Sardara Singh: `page-025.png` … `page-034.png`, all 10 spreads (20 printed pages, 46–65), each read as an image.

**Canonical drafts — bounded spot-check only.** `drafts/dasam/TKA.json`: identity block (lines 1–40) and original rows at orders 21–32 and 57–78. Confirmed `publicationAllowed: false`, `unitSha256 a78b875…`, and that the TKA priority rows (`0FTA` ਦਿਸ ਚਾਰ, `CYN1` ਨਗੰ, `U6U9` ਚਾਰ ਚਤ੍ਰ ਦਿਸ, `YX8B` ਗੰਜਨ, `QX1C` ਜਪਿ) match the review document verbatim. `LEZ.json` and `GAU.json` were **not read**.

**Not verified — stated plainly.** I computed no hashes. No SHA-256 in the manuscript, receipt or drafts was verified. No canonical JSON parity between the three drafts and the review document was verified beyond the five TKA rows above. No timestamp was verified. Any statement that hashes or canonical parity are confirmed would be false.

---

## 2. Verdict

The manuscript is a serious, source-grounded piece of work. The large majority of its attributed glosses are **accurate against the pages I inspected** — I verified roughly sixty named attributions and found them correct, often exactly so. Its handling of the hardest item in the cohort (101 ਭਾਇਅੰ) is exemplary.

However, I found **one false claim about a named source at a flagged priority locus (155), a doubly-wrong attribution at 141, an understated variant at 159, and an omitted third witness at 147** — three of these are items the brief singled out. Alongside eleven unrecorded pinned-vs-print variants of exactly the class the manuscript elsewhere records, this is enough that I cannot report the source-fidelity layer as sound. The errors are correctable and localised; they are not a reason to discard the manuscript.

---

## 3. Material errors — source fidelity

### M1 — Chhand 155: Harbans does **not** print ਰੰਜਨ. (High)

Manuscript, Deep Study L3730–3732 and word note ਗੰਜਨ L4030:
> "Harbans Singh prints *ranjan* where this original and Sardara Singh have *ganjan*…"

Harbans, PDF **page-108** (printed 103), verse line 3 of chhand 155 reads:

> ਭੂਅ ਭੰਜਨ **ਗੰਜਨ** ਆਦਿ ਸਿਰੰ ॥

His arth: "ਧਰਤੀ ਨੂੰ ਭੰਨਣ ਵਾਲਾ, ਨਾਸ ਕਰਨ ਵਾਲਾ ਆਦਿ ਸ੍ਰਿਸ਼ਟਾ ਹੈ". Sardara, spread **page-034** (printed 64), prints the same ਗੰਜਨ with pad arth "ਗੰਜਨ=ਨਾਸ ਕਰਨ ਵਾਲਾ".

There is no ਰੰਜਨ anywhere on the inspected page. **Both witnesses print ਗੰਜਨ and both gloss destruction; there is no variant here at all.** The error is carried identically in the English and the Punjabi, and in both the Deep Study and the word note. Because the manuscript's credibility rests on this exact kind of claim, a fabricated-looking variant is the most damaging single finding in the cohort.

### M2 — Chhand 141 / word note ਜੁਅੰ (row `WHNM`): both attributions reversed or wrong. (High)

Manuscript L3240–3242 and word note L3910:
> "Following Sardara Singh, the lesson reads them as joined **and bowed in reverence**; Harbans Singh instead identifies *juaṁ* as **a celestial class**."

What the pages say at **141**:
- Harbans, page-102, pad arth: **ਜੁਅੰ-ਜੁਆਨ, ਜੋਧੇ**; arth: "ਸਾਰੇ ਜੋਧੇ ਮਿਲ ਕੇ (ਵਾਹਿਗੁਰੂ ਦੀ) ਜੈ ਜੈ ਕਰਦੇ ਹਨ." → **youths / warriors**, not a celestial class.
- Sardara, page-032, pad arth: **ਜੁਅੰ=ਜੁੜਕੇ, ਇਕੱਠੇ ਹੋ ਕੇ**; arth: "ਸਾਰੇ ਸਮੂਹ ਰੂਪ ਵਿਚ ਜੁੜ ਕੇ (ਸਤਿਸੰਗ ਵਿਚ) ਜਿਸ ਨੂੰ ਜਪਦੇ ਹਨ." → **joined / assembled**. There is no "bowing".

The celestial-class gloss is Harbans's **at 149 only** (page-106: "ਜੁਅੰ-ਦੇਵਤਿਆਂ ਦੀ ਇਕ ਖਾਸ ਜਾਤ ਜੋ ਯਖਾਂ ਵਰਗੀ ਹੈ"). The manuscript has transported a 149 gloss back into 141 — the precise failure mode it warns against at 98, 107, 119 and 143. At 149 the Harbans half of the statement is correct; the Sardara "bowing" half is still wrong there too (page-033: ਜੁਅੰ=ਜੁੜਕੇ; "ਜੁੜ ਕੇ ਜਪਦੇ ਹਨ").

### M3 — Chhand 159 / word note ਜਪਿ: Sardara also prints ਭਜ. (Moderate–high; priority item)

Manuscript L3866–3868 and L4070 name **only** Harbans as printing ਭਜ and frame it as his editorial preference. Harbans's footnote is reported accurately — page-110 carries "*ਪਾਠਾਂਤਰ : 'ਜਪ' ਪਾਠ ਵੀ ਪ੍ਰਚਲਤ ਹੈ, ਪਰ 'ਤਜਿ' ਨਾਲ 'ਭਜਿ' ਪਦ ਢੁਕਦਾ ਹੈ।"

But Sardara, page-034 (printed 65), prints:

> ਇਕ ਚਿੱਤ ਕ੍ਰਿਪਾਨਿਧਿ ਕੌ **ਭਜ** ਹੈਂ ।

So **both** printed witnesses read ਭਜ against the pinned ਜਪਿ. That is a materially heavier textual situation than the manuscript conveys. Two small refinements: Harbans's footnote word is 'ਜਪ', not 'ਜਪਿ'; and his stated reason is that ਭਜਿ *fits* (ਢੁਕਦਾ ਹੈ) with ਤਜਿ — "rhyme" is the author's reading of that.

Retaining the pinned ਜਪਿ remains defensible; the evidence against it must simply be shown at full weight and left visible for qualified review.

### M4 — Chhand 147 / word note ਨਗੰ: the second witness is omitted. (Moderate–high; priority item)

Manuscript L3444–3446 and L3974 present this as a two-way pinned-vs-Harbans difference. Harbans's side is **correct** (page-105 prints "ਸ੍ਰਿਅ, ਸਿੰਧਰ ਬਿੰਧ ਨਗਿੰਦ **ਨਰੰ** ॥", pad arth ਨਰੰ-ਪੁਰਸ਼).

Sardara, page-033, prints a **third** form:

> ਸ੍ਰਿਅੰ ਸਿੰਧਰੁ ਬਿੰਧ ਨਗਿੰਦ **ਨਗੀ** ।  — pad arth: **ਨਗੀ=ਸਾਜਿਆ ਹੈ**

i.e. a verb ("fashioned"), not a noun at all. Two related points: the line-end is attested in three different forms across pinned text and two witnesses; and **neither** inspected commentary glosses that line-end as a mountain noun, so the manuscript's "the pinned mountain-word" is the author's own identification, presented without attribution.

The rest of chhand 147 is handled very well — Sardara's kings/overlords/fearsome-creatures reading (ਨਰਪਾਲ=ਰਾਜੇ, ਨ੍ਰਿਪਾਲ=ਮਹਾਰਾਜਾ ਅਧੀਰਾਜ, ਕਰਾਲ ਤ੍ਰਿਗੰ=ਦੁਖਦਾਈ ਜੀਵ) versus Harbans's nurturer reading ("ਟੇਢੀਆਂ ਜੋਨੀਆਂ ਵਾਲੇ ਭਿਆਨਕ ਜੀਆਂ ਨੂੰ ਪਾਲਦਾ ਹੈ ਅਤੇ (ਆਪ) ਪਾਲਣ ਤੋਂ ਰਹਿਤ ਹੈ") is verified exactly, and the grammatical distinction the manuscript draws between them is sound.

### M5 — Chhands 91 and 94: ਦ੍ਵੈਖੰ / ਅਦ੍ਵੈਖੰ rendered against both sources at that locus. (Moderate)

L545 gives "…hostility or **envy**"; L653 gives "Without **enmity**…". At these two chhands both commentaries read **duality**:

| | 91 ਦ੍ਵੈਖੰ | 94 ਅਦ੍ਵੈਖੰ |
|---|---|---|
| Harbans (p.080, p.081) | ਦ੍ਵੈਖੰ-**ਦਵੈਤ**; arth "ਨਾ ਦ੍ਵੈਤ ਕਰਦਾ ਹੈ" | ਅਦ੍ਵੈਖੰ-ਦ੍ਵੈਖ ਤੋਂ ਬਿਨਾ; arth "**ਦ੍ਵੈਤ** ਤੋਂ ਬਿਨਾ" |
| Sardara (spread 25, 26) | ਦ੍ਵੈਖੰ-**ਦਵੈਤ**; arth "ਨਾ ਹੀ ਉਹ ਕਿਸੇ ਨਾਲ ਦਵੈਤ ਰੱਖਦਾ ਹੈ" | ਅਦ੍ਵੈਖ-**ਦਵੈਤ ਰਹਿਤ** |

The "envy" sense does exist in Harbans's vocabulary — he gives ਰੇਖ-ਈਰਖਾ, ਦਵੈਖ at 124 and ਦ੍ਵੈਖ-ਸਾੜਾ at 145 — which is precisely why it should not be carried back to 91/94. There is no word note for ਦ੍ਵੈਖੰ anywhere in the cohort.

### M6 — Chhand 126: the attributed ਰੂਪ ਰਾਸਿ gloss matches neither source. (Moderate)

L2250–2252: "*roop raas* is explained through **a form or image** in the local commentary."

- Harbans, page-096: **ਰਾਸਿ-ਮੂੜੀ** (capital); arth "ਨਾ ਹੀ) ਰੰਗ ਰੂਪ ਤੇ ਮੂੜੀ ਹੈ".
- Sardara, spread 30: **ਰੂਪ ਰਾਸਿ-ਰੂਪ ਦੀ ਪੂੰਜੀ**; arth "ਉਸਦੇ ਰੂਪ ਦੀ ਪੂੰਜੀ **ਬੇਅੰਤ** ਹੈ".

Both read *capital / stock*; neither reads *form or image*. The manuscript's own preceding clause ("or stock of bodily forms") is right — the attributed sentence after it is not. Separately, Sardara states the clause **affirmatively** (his capital of form is infinite) where the manuscript reads it as a denial; that grammatical divergence is unrecorded.

### M7 — Chhand 103: Harbans's ਨਿਰੁਕਤੰ gloss misread. (Moderate)

L953 "connects *nirukt* with wondrous **action**"; L955 "ਅਸਚਰਜ **ਕਰਨੀ** ਨਾਲ ਜੋੜਦੇ ਹਨ".

Harbans, page-086: **ਨਿਰੁਕਤੰ-ਅਸਚਰਜ ਕਥਨੀ**; arth "ਅਸਚਰਜ ਕਥਨੀ ਵਾਲਾ ਹੈ". ਕਥਨੀ is *speech / utterance*, not ਕਰਨੀ *action*. Both languages carry the same slip. It matters locally: the chhand is about the limits of speech, and Harbans's "wondrous utterance" sits inside that argument in a way "wondrous action" does not.

---

## 4. Unrecorded pinned-vs-print variants

The manuscript records variants of this class at 101, 110, 115, 146, 147, 155 and 159. The following, from the same two sources, are of the same class and unrecorded. I list the witness in each case.

| # | Row / chhand | Pinned | Witness print | Where it bites |
|---|---|---|---|---|
| V1 | `EXN0` heading | ਭੁਜੰਗ ਪ੍ਰਯਾਤ ਛੰਦ | Harbans p.080 **ਭੁਜੰਗ ਪ੍ਰਜਾਤ**; Sardara sp.25 **ਪ੍ਰਜਾਤ ਛੰਦ** (no ਭੁਜੰਗ) | The heading has its own three-depth teaching asserting the Bhujang Prayat designation |
| V2 | `BG5V` / 116 | ਕਹੂੰ **ਰਾਜ** ਬਿਦਿਆ | Harbans p.092 **ਰਾਗ ਬਿਦਿਆ**, arth "ਰਾਗ ਵਿਦਿਆ" | Simple, Detailed and Deep all rest on statecraft. Sardara (sp.29) corroborates ਰਾਜ, so the reading is sound — but the Harbans divergence is invisible |
| V3 | `62WC` / 130 | ਕਈ **ਕੋਕ** ਕਾਬ | Harbans p.098 **ਕੋਟਿ**, arth "ਕਈ ਲੋਕ ਕਾਵਿ…" | Deep Study's "literary or desire-related learning" rests on ਕੋਕ. Sardara (sp.31) corroborates ਕੋਕ = ਕੋਕ ਸ਼ਾਸਤ |
| V4 | `19LP` / 139 | ਕਈ **ਕਰਤ** ਜੋਗ | **Both** print **ਜਪਤ** (Harbans p.101; Sardara sp.32) | Teaching follows the pinned; both witnesses differ |
| V5 | `3QL9` / 144 | ਨ ਭੋਗ **ਭੁਯੰ** | Sardara sp.32 **ਭੁਜੰਗ**, pad arth **ਲੇਸ ਨਹੀਂ** | The word note ਭੁਯੰ is a declared provisional reading; it names only Harbans's ਭੈ and omits Sardara's different word *and* sense |
| V6 | `MHVD` / 152 | ਦੁਤਿ ਚੰਦ **ਦਿਨੀ ਸਹਿ** | **Both** print **ਦਿਨੀਸਰ** | The teaching leans on their ਦਿਨੀਸਰ=ਸੂਰਜ gloss without noting the pinned word differs |
| V7 | `U6U9` / 154 | ਜਿਹ ਚਾਰ **ਚਤ੍ਰ ਦਿਸ** | **Both** print **ਚਤੁਰਦਿਸ** (one word), neither gives it a pad arth | Same lexical family as the 146 ਦਿਸ ਚਾਰ / ਦਸ ਚਾਰ question the manuscript *does* raise; the two loci are never connected, and the printed form most naturally reads "four directions" while both arths say fourteen worlds |
| V8 | `3UXN` / 160 | ਕੋਟ **ਬ੍ਰਤੀ** | Sardara sp.34 prints **ਬ੍ਰਿਤੀ** (gloss ਵਰਤ); Harbans p.110 footnote: "*ਪਾਠਾਂਤਰ : ਪੁਰਾਤਨ ਸਰੂਪਾਂ ਵਿੱਚ 'ਬ੍ਰਿਤੀ' ਪਾਠ ਵੀ ਅੰਕਿਤ ਹੈ।" | Word note ਬ੍ਰਿਤੰ tells the reader to "distinguish this from *brati*, vows, at 160" — a distinction the sources do not keep orthographically clean. Both the footnote and Sardara's printed form are unrecorded |
| V9 | `HWVH` / 123 | ਜਿਹ **ਪੁਤ੍ਰ** ਭ੍ਰਾਤ | Harbans p.095 in-arth note: "(ਸ਼ਬਦਾਰਥ ਦਸਮ ਗ੍ਰੰਥ ਵਿੱਚ 'ਪੁਤ' ਦੀ ਥਾਂ 'ਵਿਤ' ਪਾਠ ਦਰਜ ਹੈ)" | A named variant inside an inspected source, unrecorded |
| V10 | `6RXR` / 99 | ਨ **ਚੋਭੰ** | Sardara sp.26 **ਅਛੋਭੰ**, gloss ਦੁੱਖ, ਚੋਭ | Teaching gives only Harbans's ਈਰਖਾ; Sardara's word *and* "pain/prick" sense both absent |
| V11 | `Y9HW` / 134 | **ਪਾਯਤ ਨ** ਪਾਰ | Sardara sp.31 **ਪਾਇ ਤਨਿ** ਪਾਰ (ਤਨਿ=ਛਨਿਕ ਜਾਂ ਰਤਾ ਕੁ ਭੀ) | Unrecorded |

Purely orthographic differences (ਨਹੀ/ਨਹੀਂ, ਗੜੇ/ਗੜ੍ਹੇ, ਫਧਾ/ਫੰਧਾ, ਸਿਧ ਦਾ/ਸਿੱਧਦਾ, ਮ੍ਰਿਤ ਕੋ/ਮ੍ਰਿਤਕੋ, ਬ੍ਰਿਧ/ਬਿਰਧਿ and many word-splits) are pervasive. I would not expect a teaching manuscript to enumerate these and I raise them only as a class, not as findings.

---

## 5. Unnamed or incomplete alternatives

These are not errors of fact; they are places where a named source says something different and the reader cannot see it. The manuscript's own stated method ("alternatives are precisely named") is the standard I am applying.

**A1 — ਗੇਹੰ across LEZ (recurring).** At 92, 98 and 101 both commentaries gloss ਗੇਹੰ / ਗੋਹੰ as **ਪਕੜ** or **ਪਕੜ ਜਾਂ ਲਗਾਉ** (grasp / attachment); the house sense belongs to ਧਾਮੰ in the same chhand (Sardara 92: ਧਾਮੰ-ਘਰ ਜਾਂ ਟਿਕਾਣਾ). The manuscript renders ਗੇਹੰ as "home / house / dwelling" at 92, 98, 99, 101, 104 and 105. At GAU 138 both sources *do* read ਗੋਹ=ਘਰ, so the sense is genuinely locus-dependent — which is exactly why the LEZ loci need their own gloss rather than the general one. Sardara at 109 adds a third reading (ਗੇਹ=ਗ੍ਰਹਣ ਕਰਨ ਵਾਲਾ, "one who receives love"), also unrecorded.

**A2 — ਏਕ ਤੰਤ੍ਰੇ at 104.** "Sovereignty grounded in the One alone" is **Sardara's** (ਏਕ ਤੰਤ੍ਰੇ=ਇਕਲੌਤੇ ਪ੍ਰਬੰਧ ਵਾਲੇ ਨੂੰ) — correct, but unattributed. Harbans's quite different gloss (ਤੰਤ੍ਰੇ-ਸਵੀਕਾਰ, ਕਾਰਣ ਰੂਪ; arth "ਇਕੇ ਕਾਰਣ ਰੂਪ ਨੂੰ ਨਮਸਕਾਰ") is not named. The ਮੰਤ੍ਰੇ=minister word note is accurate for both.

**A3 — ਅਪਾਲ at 101 and 142.** The word note says "Following Harbans Singh: not dependent on another's nurture." Harbans's actual wording is ਪਾਲਣ ਤੋਂ ਰਹਿਤ — which does not itself disambiguate active from passive; the disambiguation is the author's good judgment, not the source's text. Separately, Sardara at **101** reads ਅਪਾਲੰ as **ਹੱਦ ਬੰਦੀ ਤੋਂ ਰਹਿਤ** (free of limitation) — a different gloss entirely, unrecorded.

**A4 — ਪ੍ਰਮਾਥੇ at 98.** Harbans: ਨਾਸ਼ ਕਰਨ ਵਾਲਾ (the sense the teaching uses). Sardara: **ਪਵਿਤਰ ਸਿਧਾਂਤ ਵਾਲਾ** — substantially different, unrecorded. The Deep Study names only the ਅਮੰਡੇ difference for this chhand.

**A5 — ਸੇਖੰ at 114.** Harbans (p.091) glosses "ਸ਼ੇਖ, **ਹਿੰਦੂ ਤੋਂ ਮੁਸਲਮਾਨ ਬਣਨ ਵਾਲਾ**" — a convert. Sardara (sp.29) glosses simply ਮੁਸਲਮਾਨ, with ਸੁੱਧ=ਅਸਲ and arth "ਅਸਲ (ਪੱਕੇ) ਮੁਸਲਮਾਨ". The Deep Study's "it need not become a claim about the ancestry of every sheikh" declines Harbans's reading without naming it, and the "sincere" rendering is Sardara's without attribution. The substantive judgment is right; this is the one place in the cohort where a genuine disagreement between the two named sources most needs to be *shown* rather than quietly resolved.

**A6 — ਮਲੇਛ at 118.** Harbans: **ਮਲੀਨਤਾ ਵਾਲੀ, ਜਾਂਗਲੀ** (arth: ਮਲੀਨਤਾ ਵਾਲੀ ਬੋਲੀ). Sardara pad arth: **ਅਰਬੀ ਫਾਰਸੀ ਆਦਿ ਬੋਲੀਆਂ** (concrete, neutral) but arth: ਮਲੀਨਤਾ ਵਾਲੀ ਬੋਲੀ. The teaching substitutes a general definition ("a historical label for people outside a particular Sanskritic cultural boundary") for both. The decision not to carry the pejorative into a teaching register is right; the way to hold both commitments is to report what each source says and then state the editorial decision, rather than replacing the readings with a generalisation.

**A7 — ਕਲਪ at 128, 129, 139, 158.** Both sources give the **same explicit figure** and attribute it to the Puranas: Harbans p.097 "ਪੁਰਾਣਾਂ ਅਨੁਸਾਰ ਬ੍ਰਹਮਾ ਦਾ ਇਕ ਦਿਨ, ਜੋ 4320000000 ਵਰ੍ਹੇ ਦਾ ਹੁੰਦਾ ਹੈ"; Sardara sp.30/32 "ਬ੍ਰਹਮਾ ਦਾ ਇਕ ਦਿਨ (ਜਿਸਦਾ ਸਮਾਂ 4 ਅਰਬ 32 ਕਰੋੜ ਵਰ੍ਹੇ ਹੈ)". The teaching repeatedly says the line "magnifies duration rather than supplying a modern calendar calculation" — the restraint about *modern* calculation is sound, but as written it implies no figure is on the page, when an identical traditional one is on both.

**A8 — Chhand 110, supporting evidence omitted.** The ਰੋਗ ਰਹਿਤਾ word note is correct: both print ਹਰਤਾ. But at **110 specifically**, Harbans's running arth reads "ਕਿਤੇ **ਰੋਗਾਂ ਤੋਂ ਰਹਿਤ** ਹੋ" — his own explanation agrees with the pinned ਰਹਿਤਾ despite his printed ਹਰਤਾ. At 115 his arth follows ਹਰਤਾ ("ਰੋਗ ਨੂੰ ਨਾਸ ਕਰਨ ਵਾਲਾ"). The manuscript treats 110 and 115 identically; distinguishing them would *strengthen* the case for retaining the pinned form at 110.

**A9 — Chhand 144, line 4.** The teaching's "no distress, no attainable final secret, no cutting and no decay" follows Harbans's **arth** (p.104) — defensible. But his own **pad arth** on the facing page (p.103) gives ਛੇਦ-**ਡਰ** and ਛਯੰ-**ਤਕਲੀਫ਼**, and Sardara gives ਛਯੰ=**ਛਾਇਆ ਜਾਂ ਪ੍ਰਭਾਵ** (arth: "ਨਾ ਹੀ ਉਸ ਤੇ ਛੇਦ ਦਾ ਪ੍ਰਭਾਵ ਹੈ"). Three readings of ਛਯੰ across two sources, and the Deep Study asserts "the exact … cutting images remain audible" with no alternative named. (The ਭੁਯੰ=ਭੈ reading in the same chhand **is** verified exactly at the cited PDF 104 / printed 99.)

**A10 — ਦੋਖ ਗਣੰ at 145.** The teaching ("No hostility's stain or blame is attributed to the One") matches **Sardara**. Harbans reads the clause with the opposite subject — "ਨਾ ਦੋਸ਼ਾਂ ਨੂੰ ਵੀਚਾਰਦਾ ਹੈ", the One does not reckon others' faults. Unrecorded.

**A11 — ਰੋਜ at 152.** Harbans: **ਰੋਜ-ਰੋਜ਼ੇ**, arth "ਰੋਜ਼ੇ, ਇਕਾਦਸੀ, ਚੰਦ੍ਰਾਇਣ ਵਰਤ ਆਦਿਕ ਬਣਾਏ ਹਨ". Sardara: "ਉਸ ਨੇ **ਦਿਨ** ਇਕਾਦਸੀ ਆਦਿ ਚੰਦ੍ਰਮਾ ਦੀਆਂ **ਤਿੱਥਾਂ** ਅਤੇ ਚੰਦ੍ਰਮਾ ਖਾਸ ਨੀਯਮ ਵਿਚ ਰਚੇ ਹਨ" — days and lunar tithis, not specifically fasting. The Detailed and the Deep Study both build on the fasting reading as if shared; the Deep Study's claim about "human religious time" depends on it.

**A12 — ਅਨਗੰਜ at 156.** Both read ਅਖੰਡ / ਅਟੁੱਟ (*unbroken*). The teaching's "cannot be conquered" is neither source's gloss and is unattributed.

**A13 — ਨਿਪੁੰਸਕ at 150 (priority item).** The gloss ਹੀਜੜੇ is given by **both** — Harbans p.106 pad arth and arth ("ਜਿਸ ਨੇ ਪੁਰਸ਼ ਇਸਤਰੀਆਂ ਅਤੇ ਹੀਜੜੇ ਪੈਦਾ ਕੀਤੇ ਹਨ"); Sardara sp.33 pad arth. The Detailed and the word note attribute it to Sardara alone. On a flagged sensitivity item the attribution should be complete. **I am not asking for the substantive handling to change**: preserving the historical category, declining to equate it with any single modern identity, keeping the beings inside creation rather than outside it, and reserving precise terminology for qualified human review is the right disposition on this evidence, and the Deep Study says so explicitly.

**A14 — ਪੈ at 131.** The word note says milk is "absent from Harbans Singh's **compressed** running explanation." It is not compression: Harbans reads ਪੈ as the postposition *on* — no pad arth entry, and the arth is "ਕਈ ਸਾਗਾ ਅਤੇ (ਦਰਖਤਾਂ ਦੇ ਪੱਤਿਆਂ **ਤੇ**) ਗੁਜ਼ਾਰਾ ਕਰਦੇ ਹਨ." Sardara is explicit (ਪੈ-ਦੁੱਧ; "ਕਈ ਦੁੱਧ"). This is a substantive disagreement and should be named as one.

**A15 — "caught in delusion" at 134** is well grounded, in **Sardara** (sp.31 arth: "ਕਈ ਭਰਮਾਂ ਵਿਚ ਪਏ ਹੋਏ ਤੀਰਥਾਂ ਉਤੇ ਹੀ ਭਉਂਦੇ ਫਿਰਦੇ ਰਹਿੰਦੇ ਹਨ"). Harbans's arth does not carry it. The instruction "must not be erased from the first image" would carry more weight with the attribution attached.

**A16 — Dropped concrete detail.** The manuscript rightly insists on concreteness at ਪੰਨਿਆ, ਹਸਤ and ਤਾਮੇ. It does not apply the same standard at: 106 (Harbans's **ਭੌਰਾ**, the bee lost in the lotus's fragrance); 109 (Sardara's ਜੱਛ=**ਵਾਜੰਤ੍ਰੀ**, ਗੰਧ੍ਰਬ=**ਗਵਈਏ**, ਕਿੰਨਰ=horse-faced dancers of Indra's court); 136 (Harbans's component list for ਅਰਘ — ਜਲ, ਦੁੱਧ, ਕੁਸ਼ਾ, ਦਹੀਂ, ਸਰ੍ਹੋਂ, ਚਾਵਲ, ਜੌਂ); 138 (Harbans's **ਪੰਚ ਅਗਨੀ**); 118 (Harbans's ਗੂੜ੍ਹ gloss "ਭਾਵ ਜੋਤਸ਼ੀ"). A completeness gap, not an error.

**A17 — Smaller attribution imprecisions.** 107 "*ang* as **angana**" — neither source uses ਅੰਗਨਾ (Harbans ਅਬਲਾ, ਇਸਤਰੀ; Sardara ਇਸਤ੍ਰੀ); the term is supplied by the author. 141 ਬਲੰ "the traditional **king of the underworld** named by **both**" — that is Sardara's (ਪਾਤਾਲ ਦਾ ਰਾਜਾ); Harbans says only ਬਲ ਰਾਜਾ. 120 ਅਭੂਤੇ "wondrous" attributed to Harbans alone — Sardara's arth also gives ਅਚਰਜ. 157 "Vedas and Katebs call the One infinite" — both sources read it as the *adherents* of those books (Harbans "ਵੇਦਾਂ ਕਤੇਬਾਂ ਵਾਲੇ"; Sardara "ਵੇਦਾਂ ਤੇ ਕਤੇਬਾਂ ਦੇ ਮੰਨਣ ਵਾਲੇ ਲੋਕ"). 146 "with a **footnote** mentioning conscious and inert" — it is a bracket inside the pad arth reporting that *others* give that sense ("ਕਈ ਚੇਤਨ ਤੇ ਜੜ੍ਹ ਅਰਥ ਵੀ ਕਰਦੇ ਹਨ"), not Harbans's footnote; the manuscript uses "footnote" accurately at 159 and 160, so the term should be reserved. 140 word note ਪਾਨ "Hand or grasp in the local **commentaries**" — Harbans gives ਹੱਥ, Sardara gives **ਵੱਸ ਵਿਚ ਨਹੀਂ ਆਉਂਦਾ** (control); at 158 Sardara does give ਹੱਥ, so the second ਪਾਨ note is fine.

---

## 6. Priority items — disposition

| Priority | Finding |
|---|---|
| **101 ਭਾਇਅੰ / bhaiam fear as explicit qualified lexical choice** | **Verified and well handled.** Both witnesses print ਕਾਯੰ in line 3 and ਭਰਮੰ ਨ ਭਾਯੰ in line 4 (Harbans p.085; Sardara sp.27). Both gloss it fear — Harbans **ਭਾਯੰ-ਭੈ**, Sardara **ਭਾਯੰ-ਭੈ ਜਾਂ ਡਰ**, arth "ਭਰਮ ਰਹਿਤ ਅਤੇ ਡਰ ਰਹਿਤ ਹੈ". The manuscript keeps the pinned ਭਾਇਅੰ in line 3, does not import the commentaries' line order, states the reading is provisional, and routes it to qualified review. The uncertainty stays visible. Also verified: ਅਭੰਡੰ = freedom from defamation **in both** (Harbans "ਭੰਡਣ (ਭਾਵ ਬਦਨਾਮੀ) ਤੋਂ ਰਹਿਤ"; Sardara "ਨਿੰਦਾ ਜਾਂ ਬਦਨਾਮੀ ਤੋਂ ਰਹਿਤ"). Only A3 (Sardara's ਅਪਾਲੰ) and A1 (ਗੇਹੰ) attach. |
| **110 / 115 pinned variants** | **Verified.** Both print ਹਰਤਾ at both loci; the pinned ਰਹਿਤਾ is retained and the difference recorded. Refinement A8. |
| **146 four directions vs fourteen-world print (never normalise)** | **Verified, correctly handled.** Harbans p.104 prints ਦਸ ਚਾਰ, pad arth "ਦਸਚਾਰ-ਚੌਦਾਂ ਲੋਕ"; Sardara sp.33 prints ਦਸ ਚਾਰ, pad arth "ਦਸ ਚਾਰ=ਚੌਦਾਂ ਪੁਰੀਆਂ". Pinned ਦਿਸ ਚਾਰ not normalised; difference recorded. ਤੇਜ/ਅਤੇਜ attributions verified exactly (Harbans day/night; Sardara **ਤੇਜ=ਅਗਨੀ, ਅਤੇਜ=ਪਾਣੀ**). Gaps: V7 and A22. |
| **147 ਨਗੰ** | **Partially fails — M4.** Harbans side correct; Sardara's ਨਗੀ omitted; "mountain-word" unattributed. Remainder of the chhand excellent. |
| **149 ਜੋਤਿ ਜੁਤੰ** | **Verified exactly, both halves.** Sardara sp.33 "ਜੋਤਿ ਜੁਤੰ=ਬੰਧਨਾਂ ਵਿਚ ਬੰਧਿਆ", arth "ਨਾ ਹੀ ਉਹ ਜਾਤ-ਪਾਤ ਦੇ ਬੰਧਨਾਂ ਵਿਚ ਬੰਨ੍ਹਿਆ ਹੋਇਆ ਹੈ"; Harbans p.106 "ਜੁਤੰ-ਜੁੜਿਆ ਹੋਇਆ", arth "ਨਾ ਹੀ ਜੋਤਿ ਵਿੱਚ ਜੁੜਿਆ ਹੈ". The refusal to let the phrase deny every devotional use of Divine light is a correct restraint. (The ਜੁਅੰ claim in the same chhand is M2.) |
| **154 wheel / world grammar** | **Verified.** Both read the beautiful wheel through fourteen worlds; Sardara explicitly "**ਭਾਵ ਉਸਦਾ ਹੁਕਮ** ਚੰਦਹ ਲੋਕਾਂ ਵਿਚ ਚਲਦਾ ਹੈ". ਗਤੰ=liberation correctly attributed to Harbans alone (Sardara: ਗਤੀ ਕਰਨ ਵਾਲਾ). Gap: V7 — both print ਚਤੁਰਦਿਸ, neither glosses it lexically, and the link to 146 is not drawn. |
| **155 ਗੰਜਨ vs printed ਰੰਜਨ with Sardara destruction gloss** | **Fails — M1.** Sardara's destruction gloss verified exactly; the Harbans ਰੰਜਨ claim is false. |
| **159 ਜਪਿ vs ਭਜਿ** | **Partially fails — M3.** Harbans's print and footnote verified; Sardara also prints ਭਜ and is not named. |
| **150 historical terminology without modern identity claims** | **Substantively sound**; attribution incomplete (A13). No modern controversy is declared settled; terminology is explicitly reserved for qualified review. |

---

## 7. What is right — independently confirmed

I record this because the failures above should not obscure the base rate.

**Receipt page mapping is reliable.** I checked every Harbans per-chhand mapping in all ten source declarations (91–95 through 156–160) against the images: **all correct**, including the boundary cases where a stanza's arth runs onto the next page. All ten Sardara spread citations (s-25 … s-34), including the overlapping boundary chhands, are also correct. The cohort boundary is correct: Harbans p.111 and Sardara sp.34 both begin ਨਰਾਜ ਛੰਦ / chhand 161, outside this cohort.

**Verified-exact attributions** include, among many others: ਪ੍ਰਿਸਟ/ਰਿਸਟ/ਪੰਨਿਆ as underworld / beautiful / naga-women (111); ਅਛਰਾ·ਪਛਰਾ·ਮਛਰਾ as women of earth, heaven and underworld in both (119), correctly distinguished from the letters/words of 107 in both; ਅਛ੍ਰ·ਪਛ੍ਰ as letters and words in both (107); ਤਾਮੇ as a falcon's ਮਾਸ ਦੀ ਬੋਟੀ in Sardara vs generic ਭੋਜਨ in Harbans (106); ਹਸਤ=ਹਾਥੀ in both (135); ਮ੍ਰਿਤ=ਮਿੱਟੀ (131); ਪੈ=ਦੁੱਧ in Sardara (131); ਨਿਰਾਧਾਰ as without food (Harbans) vs without support (Sardara) (137); ਬ੍ਰਿਧ ਚਾਰ as elders' conduct vs great ethical rules (136); ਸਨਾਤ as lowliness vs wrongful conduct (122); ਅਨਭਉ as subtle knowledge vs fearlessness, and ਅਨਾਸ as desire-free vs non-destruction (121); ਮੁਰਾਰਿ=ਵਾਹਿਗੁਰੂ in both (139); ਸਾਰਸੁਤੀ=ਸ੍ਰੁਤੀਆਂ in both (160); ਸੁਤਸਿੰਧ=moon in both (158); ਛਤ੍ਰ=stars in both (153); ਚਤੁਰ ਦਸ ਚਾਰ as fourteen-plus-beautiful, not fourteen-plus-four (153); ਭੂਤ/ਅਭੂਤ as elemental and non-elemental beings, with Sardara's **ਫਰਿਸ਼ਤੇ** (157); ਦੀਨ=ਅਧੀਨ, not the religion noun (143); ਅਮੰਡ=great splendour in both at 143, versus splendour/unbroken split at 98; ਰੁਖੰ=face in both (144); ਅਸਾਧੇ as needing no sadhana vs not controllable (97); ਆਧ/ਬਿਆਧ as mental/bodily in both (97); ਅਜੋਹੰ and ਨਿਰਬਿਖਾਧੰ (100); ਪ੍ਰਾਸੰ=dispute in both (102); ਬਿਭੁਗਤੰ split (103); ਸਰਮੰ as shame vs exertion, ਕਰਮੰ as feet vs action (105); ਪਿੰਗੁਲਾ=prosody in both, ਚਾਰਣੀ as dohra-related vs **ਭੱਟ ਵਿਦਿਆ** (117); ਅਦ੍ਰ ਸਾਰ=iron and ਭਦ੍ਰ=gold in both, ਮਦ੍ਰ as auspicious vs sweet (112); ਛੈਲ+ਛਾਲਾ split as two terms vs one phrase (119); ਬਿਧਾਤਾ as dispenser of karmic fruit (120); ਤ੍ਰਾਸ ਵਾਸ as dwelling-in-fear (126); ਸਾਧ=friend in both (125); the four-khani generalisation correctly refused at 148 (both sources supply ਜੇਰਜ as a fourth where the line names three).

Two structural judgments I also confirm as correct: the ਕਲਪ pair at 121 (ਦੁਰੰਤ=ਬੇਅੰਤ) versus 128/129 (ਦੁਰੰਤ=ਕਠਨ) is handled per-locus, matching Harbans's two distinct pad arth; and ਮੇਰੁ is correctly read as sky at 141 (Harbans) but as ਸੁਮੇਰ ਪਰਬਤ at 142 — again matching the source's own two glosses rather than flattening them.

---

## 8. Structure, coverage and EN/PA parity

**All counts reconcile against my own reading of the manuscript.**

| | LEZ | GAU | TKA | Total | Receipt |
|---|---|---|---|---|---|
| Source rows | 121 | 81 | 81 | **283** | 283 ✓ |
| Sections | 31 | 21 | 21 | **73** | 73 ✓ |
| Bilingual teaching paragraphs | 123 | 83 | 83 | **289** | 289 ✓ |
| Word notes | 16 | 12 | 22 | **50** | 50 ✓ |
| Reflections | 1 | 1 | 1 | **3** | — |

Paragraph arithmetic checks out: heading sections carry 3 (1/1/1), chhand sections carry 4 (Simple 1, Detailed 2, Deep 1) — 3 + 30×4 = 123, 3 + 20×4 = 83, ×2. Local and cumulative numbering (1–30/91–120, 1–20/121–140, 1–20/141–160) is continuous and correct throughout.

**EN/PA parity: complete.** Every group title, section heading, Simple, Detailed, Deep, word note and reflection has a Punjabi counterpart, and in every case I checked the Punjabi carries the same substantive claims, the same named attributions and the same hedges as the English — including the errors (M1, M2, M5, M7 are wrong in both languages, which means a Punjabi-only fix would leave the English wrong and vice versa). I assessed **correspondence of content**, not idiomatic register, terminology consistency or Gurmukhi orthography; those belong to qualified Punjabi review.

**Depth contract: held.** Simple is a passage-specific overview throughout — I found no generic filler and no paragraph that could be swapped between chhands. Detailed covers rows 1–2 and 3–4 in two paragraphs, and I found no chhand where a *line* went unaddressed; the completeness gaps are at clause level (A16), not line level. Deep consistently adds argument, imagery or named alternatives rather than restating Detailed.

**Simple retains conditions and agency.** I checked the conditional conclusions specifically, since these are where simplification usually fails. 140 Simple keeps "Without the strength of devotion and a mind absorbed in the One Name"; 159 Simple keeps the qualifier "fruitless" on religious performance and the human agency of "those who leave… and remember"; 160 Simple keeps "Millions of vows do not replace the One Name" rather than dismissing vows as such; 131 Simple keeps "by themselves". No Simple paragraph I read converted a conditional into an unconditional dismissal.

**Reflections remain separate.** All three are labelled "Reflection — educational prompt, separate from scripture", are phrased as open questions, make no doctrinal assertion and prescribe no practice. They are correctly outside the teaching apparatus.

**Originality.** The prose reads as newly written for this cohort. I saw no recycled formulae, no 3HO-style phrasing, and no modern-translation cadence. The receipt's `adaptedFromExistingCourseChhands: 0` is consistent with what I read, though I cannot verify a negative across corpora I have not seen.

**Receipt honesty.** `modelReviewPerformedForThisCohortAtReceipt: false` and the `AUTHOR_REPORTS_INSPECTED` framing on every commentary declaration are correctly hedged — the manuscript does not claim independent verification it did not have. The `PINNED_ORIGINAL_VERIFIED` label on the `original` entries is a claim about the provider text that I did not independently test beyond the five TKA rows.

---

## 9. Optional / style — not blocking

- **146 Simple** carries a textual-apparatus sentence ("The original's four directions are preserved here"). No other Simple paragraph in 73 sections carries apparatus. Consider whether apparatus belongs at Simple depth at all, and apply the answer uniformly.
- **Word-note headword drift.** ਪਿੰਗੁਲ (note) vs ਪਿੰਗੁਲਾ (row N7MY, and both commentaries).
- **Two word notes share the headword ਪਾਨ** (rows 672V and GJ90). Correct, since the rows differ — but a reader scanning the notes sees an apparent duplicate.
- **Cross-references between chhands** (107↔119, 116↔133, 140↔160, 148↔159–160) are a strength and are accurate. The 146↔154 link (V7) is the one missing member of that set.

---

## 10. Questions reserved for qualified human review — not for me, and not for model confidence

These are genuine source-reading uncertainties. I am recording them as open, not resolving them.

1. **101 ਭਾਇਅੰ.** Both printed witnesses distribute ਕਾਯੰ and ਭਾਯੰ across lines 3–4 differently from the pinned original. Whether the pinned line-3 ਭਾਇਅੰ should carry the fear sense the commentaries attach to their line-4 ਭਾਯੰ is a Gurbani question that printed-witness agreement cannot settle. The manuscript's provisional flag is the correct posture.
2. **154 vs 146.** ਚਤੁਰਦਿਸ (both prints) and ਚਤ੍ਰ ਦਿਸ (pinned) most naturally read "four directions", yet both arths give fourteen worlds; at 146 the same tension runs the other way (pinned ਦਿਸ ਚਾਰ, prints ਦਸ ਚਾਰ). Whether these are one textual phenomenon or two is a qualified-Gurbani judgment.
3. **159 ਜਪਿ / ਭਜਿ** and **160 ਬ੍ਰਤੀ / ਬ੍ਰਿਤੀ.** Both printed witnesses differ from the pinned text at 159; one witness and the other's footnote differ at 160. Retention of the pinned forms needs a qualified decision, not an editorial one.
4. **114 ਸੇਖੰ.** Harbans's convert gloss versus Sardara's plain ਮੁਸਲਮਾਨ. How to present a named commentator's ancestry claim in a teaching register is an editorial-plus-qualified question, not one to settle by silence.
5. **118 ਮਲੇਛ** and **150 ਨਿਪੁੰਸਕ.** Historical terminology where both sources' actual wording and a responsible modern register pull apart. The manuscript's instinct is right; the mechanism (report, then decide, visibly) needs qualified sign-off.
6. **Punjabi register throughout.** Out of scope for me entirely.

---

## 11. Gate status

I am not approving anything and have changed nothing.

- `independentEditorial`: **PENDING** — I am a model reviewer, not the independent editorial gate.
- `qualifiedGurbani`: **PENDING**
- `qualifiedPunjabi`: **PENDING**
- `publicationAllowed`: **false**

**My recommendation to the author:** the structural, coverage, parity and depth-contract layers are in good shape and the great majority of attributions survive independent inspection. Before this cohort goes to the qualified gates, M1–M7 should be corrected in both languages, the eleven variants in §4 recorded, and the alternatives in §5 named. M1 in particular should be corrected before anyone else reads the manuscript, because it is a specific false statement about a named published source.
