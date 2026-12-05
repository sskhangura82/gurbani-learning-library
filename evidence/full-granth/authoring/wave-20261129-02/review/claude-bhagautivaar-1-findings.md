## Independent first review — `bhagautivaar-1` (5YD, Vaar Sri Bhagauti Ji Ki, pauri 1)

**No formal decision is recorded here.** This is a read-only first-pass review. All three review flags in `5YD.json` remain `PENDING` and `publicationAllowed` remains `false`; nothing in this response changes that.

---

## 1. Scope — what I read and what I did not

### Read in full

| File | Extent |
|---|---|
| `review/bhagautivaar-1.md` | all 152 lines |
| `drafts/dasam/5YD.json` | all 345 lines |
| `research/bhagautivaar-1-sources.json` | all 69 lines |
| `review/claude-bhagautivaar-1-request.txt` | all 11 lines |
| `two-sample-inputs/pinned-translations.json` | all 131 lines, all 10 row objects |
| `two-sample-inputs/pdf-409.jpg` | full page image |
| `two-sample-inputs/sgpc-21.jpg` | full page image |
| `two-sample-inputs/sgpc-22.jpg` | full page image |

### Rows read

All ten pinned rows read at every level and in both languages: **S2AC, F5WM, D82Q, N0NV, PSRF, KL7X, KGYS, B36J, BT4L, 5RGE**.

Witness coverage actually available to me, per row:

- **DSKO (Kohli):** 10 of 10 rows present in the extract.
- **RSJD (Jaggi):** 9 of 10 — **S2AC absent** (see §2.1).
- **narain-415:** all ten rows present on the page image as printed verse, plus one continuous prose explanation covering the pauri; no per-row segmentation exists in that witness.
- **sgpc-ardas:** rows S2AC/F5WM/D82Q/N0NV equivalents on printed p. 21; PSRF→5RGE equivalents on printed p. 22.

### Not read — and therefore not verified

- **`narain-volume1.pdf`** (declared 127,179,704 bytes). Not supplied. Narain is verified for **exactly one page** — printed 415 / PDF 409. Everything else in that volume is unread.
- **Shabad OS `master.sqlite`** inside the 5.0.0-next.0 tarball. Not supplied. I verified RSJD and DSKO **only through `pinned-translations.json`**, which is a derived extract. I have not confirmed that the extract faithfully represents the assets, nor that RSJD's S2AC row is absent *in the database* rather than merely absent *from the extract*.
- **The SGPC PDF beyond pp. 21–22.** Page 22 ends mid-sentence; the Ardas continues past the point I can see. Article IV(3)(a) is therefore read only as far as the Guru Granth Sahib clause.
- **Sibling files in `wave-20261129-02`.** I did not enumerate the directory and deliberately did not look for any other review of this unit, to keep this pass independent.
- **All SHA-256 values.** Bash is disabled in this session, so I could compute no digest at all (see §4, F8).

---

## 2. The four named verification targets

### 2.1 Missing first Jaggi asset row — **confirmed, draft is accurate**

In `pinned-translations.json`, the S2AC object carries a `DSKO` key only; there is no `RSJD` key. Every other row carries both. This is consistent across three places:

- the `jaggi-punjabi` locator in both `5YD.json` and the research file lists nine line IDs, beginning at F5WM and omitting S2AC;
- `witnessLimitations` records the absence;
- the Detailed block for S2AC/F5WM states it.

The English ("no entry for row 1") and the Punjabi ("ਪਹਿਲੀ ਤੁਕ ਦਾ ਅਰਥ ਦਰਜ ਨਹੀਂ") differ slightly — *no entry* versus *no meaning recorded* — but both are true of an absent key. **No change needed.** The only residual caveat is the one in §1: absence in the extract is not the same evidence as absence in the database.

### 2.2 The named Guru in the Kohli row — **confirmed, but the draft understates it**

Pinned KL7X reads ਅੰਗਦ. The DSKO row for KL7X names **Arjan** in that slot. The draft states this correctly and places Arjan's proper home at KGYS.

Three points the draft does not make, all of which strengthen it:

1. **DSKO names Arjan at KGYS as well.** The English asset therefore names Arjan twice in this pauri and **never names Angad at all**. `witnessLimitations` records only the KL7X substitution; the consequence — a Guru missing from the entire English witness — is the more significant fact and is recorded nowhere.
2. **Two further witnesses independently read Angad.** Narain's printed verse on p. 415 reads ਅੰਗਦ, and the SGPC English Ardas on p. 22 names Angad in sequence between Nanak and Amar Das. The draft rests the correction on the pinned row alone; it has corroboration available and already declared.
3. The draft's phrase "Kohli's English asset gives…" correctly locates the problem in the **asset**, not in Kohli's judgement. That restraint is right and should survive editing.

### 2.3 Attributed meanings of Bhagauti — **confirmed; rows 2 and 5 are correctly kept apart**

| Row | Witness | What the witness does | Draft's claim | Verdict |
|---|---|---|---|---|
| F5WM (2) | DSKO | parenthetical gloss, the sword | "glosses Bhagauti here as the sword" | accurate |
| F5WM (2) | RSJD | restates the invocation unchanged, with a colon | "preserves the invocation in row 2" | accurate |
| PSRF (5) | DSKO | the Lord, with the sword as symbol | "the Lord whose emblem is the sword" | accurate |
| PSRF (5) | RSJD | carries ਭਗੌਤੀ over untranslated | "retains the name Bhagauti" | accurate |
| PSRF (5) | narain-415 | ਸ਼ਕਤੀ | "reads Bhagauti as shakti" | accurate, one nuance |

The separation is real and the draft respects it: DSKO's bare sword gloss at row 2 and its Lord-with-sword-emblem reading at row 5 are two different formulations, and the draft does not collapse them. Narain's gloss is likewise attributed only to row 5 — correct, since his page prints the row-2 invocation as a heading and supplies no separate explanation for it.

**One nuance.** Narain does not replace the name; the page sets ਸ਼ਕਤੀ immediately beside ਭਗਉਤੀ, appositionally. "Reads Bhagauti as shakti" is slightly stronger than the page. *Glosses Bhagauti as shakti* or *adds shakti to the name* would match it exactly. Low severity.

**One unused datum.** The SGPC English edition — already bound as a source on the Deep Study block — renders both the row-2 invocation and ਪ੍ਰਿਥਮ ਭਗੌਤੀ in terms of might and prowess of the Almighty: a power reading, aligned with Narain and distinct from Kohli. The draft's Bhagauti survey does not mention it. Not an error; see F5.

### 2.4 Limits of liturgical comparison — **claims accurate; declared scope exceeds what is taught**

Every factual assertion in the Deep Study block checks out:

- The model Ardas does open with this invocation and run the same Guru sequence (p. 21 into p. 22).
- It does continue to the Tenth Guru and the Guru Granth Sahib (p. 22).
- The pauri does reach its own numbered close after the Ninth Guru. The **boundary is placed precisely**: p. 22 carries the help-everywhere formula immediately after Tegh Bahadar — the same position as 5RGE's ॥੧॥ — and only then goes on. This is the strongest passage in the Deep Study level.
- The comparison is confined to Deep Study at whole-pauri binding and is never pushed down into row-level claims. Correct containment.

The limits the draft does **not** surface:

1. **Note 3 on p. 21 is declared inspected and then never used.** Both the `5YD.json` locator and the research file's `comparativeSource` locator say "including note 3." Note 3 is what makes this a *normative* comparison rather than a literary one: the model may be adapted for different occasions, but the opening from Pritham Bhagauti and the closing Nanak Nam phrases are fixed and must not be altered. A learner reading the Deep Study block learns that the Ardas uses this opening; they do not learn that the Rehat Maryada forbids altering it. That is the single most teachable limit in the supplied material, and it is absent.
2. **Note 4 frames the Ardas as a composite litany** spanning Sikh history, not as a longer form of this pauri. The draft's "uses this opening and continues with" is neutral enough to avoid asserting a direction of derivation — good restraint — but the lesson never tells the reader the Ardas is a prescribed liturgical form from a different document and tradition of use.
3. **The continuation is truncated.** Past the Guru Granth clause the Ardas goes on at length. "Continues with the Tenth Guru and Guru Granth Sahib" is true of the *immediate* continuation only; the phrasing reads as if that were the remainder.
4. **This is the English edition.** Note 1 on the same page shows the edition contains translator interpolations. The draft never leans on SGPC for the sense of a word — which is the correct call — but if F5 is adopted, that rendering must be marked as the translator's.

---

## 3. Structural and parity checks

**Manuscript ↔ draft parity: clean.** Every row binding, source binding, section heading, title, word note and the reflection in `bhagautivaar-1.md` matches `5YD.json` exactly. Specifically:

- Detailed blocks partition all ten rows — S2AC+F5WM / D82Q+N0NV+PSRF / KL7X+KGYS / B36J+BT4L+5RGE — with **no gap and no duplicate**.
- Simple and Deep each bind all ten rows.
- Only the Deep block adds `sgpc-ardas`, consistent with the research file holding it as `comparativeSource` rather than as commentary.
- Review flags and publication state match between the two files and the md preamble.

**Pinned text fidelity: clean.** All ten Gurmukhi rows in the md are character-identical to the JSON lines, including the edition's own distinction between ਭਗਉਤੀ at F5WM/D82Q and ਭਗੌਤੀ at PSRF. The draft's Punjabi prose preserves that distinction rather than normalising it.

**Locator corroboration.** The page image's running head reads ਜਿਲਦ ਪਹਿਲੀ and the folio number in the top right reads ੪੧੫, matching "volume 1 … printed pp. 415" in the locator.

**Reflection.** Separate from all three teaching levels, bilingual, introduces no new factual claim, and points at F5WM/5RGE and the ਸਭ ਥਾਈਂ phrase — all within the pauri. It carries no `lineIds`/`sourceIds`, which appears to be by design rather than an omission, since the structure provides no such fields there.

---

## 4. Findings

### Substantive

**F1 — Narain and the nine treasures: probable misattribution.** *Detailed block B36J/BT4L/5RGE, both languages.*

The draft attributes to Narain a reading of the nine treasures as **worldly and spiritual** well-being (Punjabi: ਸੰਸਾਰਕ ਤੇ ਆਤਮਕ ਸੁਖ ਦੋਵੇਂ). On the supplied page the gloss equates the nine treasures with worldly comfort and material wealth — the two terms I can read are ਸੰਸਾਰਕ ਸੁਖ and ਧਨ ਦੌਲਤ, joined by an explanatory ਭਾਵ. **Both terms are material.** No spiritual term (ਆਤਮਕ or equivalent) appears in that clause. The attribution is not merely unsupported; the gloss's ਭਾਵ construction is an equation, which makes an added spiritual sense a change of meaning rather than an expansion of it.

I am reading a photographed page, so the author should confirm at higher resolution before editing. If confirmed, the claim should become worldly comfort and wealth, or the attribution should be dropped. **Highest-priority item in this review.**

**F2 — Word-note source bindings overstate support.** *All three notes.*

Each note lists four sources. The three commentaries translate the host rows but none supplies a lexical gloss for ਸਿਮਰਿ ਕੈ, ਜਿਸ ਡਿਠੇ or ਧਾਇ. The research file's `method` is explicit that literary observations are the author's own drafting — but a reader seeing `Sources:` beneath a gloss will read it as support for the gloss, not as "these witnesses translate this row."

Sharpest at **ਧਾਇ**: "coming of their own accord" runs against all three listed witnesses, which make the treasures' arrival a *consequence* — DSKO of the Guru's grace, Narain and RSJD of remembrance. Recommend rewording the note or narrowing its binding to `original`.

### Worth recording

**F3 — `witnessLimitations` is incomplete.** Two entries are recorded; I found at least four more in the supplied material:

- DSKO renders the divine name at S2AC as *True Guru* rather than Waheguru — a divergence from the pinned row the draft silently steps around by following the original.
- DSKO names Arjan at KGYS as well as KL7X, so Angad is absent from the English asset across the whole pauri (see §2.2).
- DSKO's PSRF row has an unbalanced parenthesis — a transcription defect in the asset.
- Narain's print differs from the pinned edition in three visible ways: ਸ੍ਰੀ present in the S2AC-equivalent line, ਭਗਉਤੀ where PSRF has ਭਗੌਤੀ, and a ਪਉੜੀ॥ label with no counterpart in the pinned rows. Ordinary print-versus-edition variance, but unrecorded.

**F4 — Note 3 declared but unused.** See §2.4(1). Either teach it in the Deep Study block or narrow the locator so the declared evidence scope matches what the lesson actually rests on. As it stands the locator claims more inspection than the text demonstrates.

**F5 — An attested fourth sense of Bhagauti sits unused in an already-cited source.** See §2.3. Optional enrichment, not a defect. If adopted, mark it as the English translator's rendering.

**F6 — Narain's wider reading of 5RGE is omitted.** The page directs the plea for help to Akal Purakh *and* all the Satgurus. The draft credits only Jaggi with relating the plea to all the Gurus; DSKO's 5RGE row does the same. The attribution to Jaggi is correct — RSJD supplies "all the Gurus" as a bracketed editorial addition, and attributing a translator's supply to the translator is exactly right — but it reads as distinctive when it is in fact the shared reading of all three witnesses.

### Minor

**F7 — "Narain understands the help requested here to include completing the composition of this Vaar"** is **well supported.** The page closes the explanation with precisely that petition — help so the Vaar may be finished without obstacle. No change.

**F8 — No integrity attestation could be verified.** Bash is disabled for this session, including in subagents, so I computed no digest. I did not route around that restriction through another shell-capable connector. Unverified as a result:

- the manuscript hash you supplied, `4aef60f9…`
- the canonical draft hash `6a61c184…`, asserted both in the md preamble and in the request file
- the research-file hash `d1a1ec77…`
- the Narain PDF hash `60a9b71e…`
- the `pdf-409.jpg` hash `cfd5a415…` and its declared 120,049 bytes

The one integrity check available without hashing **passes**: the md's "Pinned group SHA-256" `ae91880c…` equals `identity.unitSha256` in `5YD.json`. If digest verification is required for this gate, it needs a session with shell access.

**F9 — Bilingual naming asymmetry.** English uses bare *Narain* while the Punjabi uses ਨਰੈਣ ਸਿੰਘ. Kohli/ਕੋਹਲੀ and Jaggi/ਜੱਗੀ are parallel; only this one is not.

---

## 5. Conflicts, attributed

| Locus | Conflict | Attribution |
|---|---|---|
| KL7X | Angad vs Arjan | **DSKO asset** against pinned original, RSJD, Narain print, SGPC English |
| KGYS | Arjan named a second time, Angad never named | **DSKO asset** against all other witnesses |
| S2AC | divine name as *True Guru* | **DSKO asset** against pinned original |
| S2AC | row absent | **RSJD asset** (gap, not disagreement) |
| F5WM / PSRF | sword vs shakti vs name retained vs might | **Kohli** vs **Narain** vs **Jaggi** vs **SGPC English translator** — a genuine interpretive divergence among witnesses, not an error in any of them |
| BT4L | treasures as worldly-and-spiritual | **the draft** against **Narain's page** — see F1; this one is a conflict between the lesson and its cited source, not between sources |
| p. 415 print vs pinned edition | ਸ੍ਰੀ, ਭਗਉਤੀ/ਭਗੌਤੀ, ਪਉੜੀ॥ label | **Narain print** vs **Shabad OS pinned edition** |

---

## 6. Summary

The draft is structurally sound and the row/source bindings are clean. Three of the four named targets — the missing Jaggi row, the Kohli Angad substitution, and the two separately attributed senses of Bhagauti — verify as stated, with the sword/shakti separation handled carefully and the Angad correction properly located in the asset rather than in Kohli. The liturgical comparison's factual claims all hold and the pauri boundary is placed exactly right.

Two things need the author before any approval gate: **F1**, the probable spiritual-well-being misattribution to Narain at BT4L, and **F2**, the word-note source bindings. **F4** and **F8** are scope-integrity matters rather than content errors — the declared inspection of note 3 is not reflected in the lesson, and no hash in the chain could be verified in this session.
