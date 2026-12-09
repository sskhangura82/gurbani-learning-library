I read all nine supplied files in full, using only `Read`. Below is the reconciliation.

---

# Independent reread — `bhagautivaar-1` (unit 5YD, VJB5 pauri 1)

**No decision is recorded here.** This is a read-only second pass. `5YD.json` shows `independentEditorial`, `qualifiedGurbani` and `qualifiedPunjabi` all `PENDING` and `publicationAllowed: false`; the manuscript preamble says the same. Nothing here grants qualified approval, publication approval, or any qualified form of either. Several items below are resolved; that is a statement about individual findings, not about the gate.

---

## 1. Scope — read, and not read

### Read in full

| File | Extent |
|---|---|
| `review/bhagautivaar-1.md` | 172 lines, both languages, every level |
| `drafts/dasam/5YD.json` | 378 lines |
| `research/bhagautivaar-1-review-r2-sources.json` | 122 lines |
| `review/bhagautivaar-1-review-r2-response.md` | 18 lines |
| `review/claude-bhagautivaar-1-findings.md` | 184 lines |
| `two-sample-inputs/pinned-translations.json` | 131 lines, all 10 row objects |
| `two-sample-inputs/pdf-409.jpg` | full page image |
| `two-sample-inputs/sgpc-21.jpg`, `sgpc-22.jpg` | full page images |

All ten rows read at Simple, Detailed and Deep Study, in English and Punjabi: **S2AC, F5WM, D82Q, N0NV, PSRF, KL7X, KGYS, B36J, BT4L, 5RGE.**

### Witness coverage actually in evidence

- **DSKO** (manuscript: `kohli-english`) — 10 of 10 rows, via the extract only.
- **RSJD** (manuscript: `jaggi-punjabi`) — 9 of 10; no `RSJD` key on S2AC.
- **narain-415** — one page image: printed 415, running head ਜਿਲਦ ਪਹਿਲੀ, folio ੪੧੫. Printed headings, the stanza, and one continuous prose explanation. No per-row segmentation exists in that witness.
- **sgpc-ardas** — printed pp. 21 and 22 only.

### Not supplied, therefore unverified by me

1. **`narain-volume1.pdf`** (127,179,704 bytes). One page in evidence. The author response to F1 cites "a magnified rendering from PDF page 409"; that magnified artifact is **not among the supplied files** — I was given the same 120,049-byte image the research file records. The F1 conclusion is nonetheless independently legible on it (§3, F1).
2. **`master.sqlite`** (recorded 151,965,696 bytes). Every RSJD and DSKO statement I can check rests on `pinned-translations.json`, a derived extract. `authorRecheck.extractMatchesDatabase: true` and the response's "RSJD lacks S2AC in the database" are author attestations I cannot test. **The §2.1 residual caveat from the first pass is unchanged.**
3. **The SGPC PDF beyond pp. 21–22** (recorded 16,774,159 bytes). Page 22 ends mid-sentence at the Khalsa supplication. Note 3's protected *closing* "Nanak Nam" phrases are visible only through note 4's paraphrase on p. 21, never in the Ardas body.
4. **Printed Kohli (2003) and printed Jaggi (2007).** Neither supplied; the research file's second `openQuestion` concedes this for the Angad substitution and the punctuation defect.
5. **The pre-revision draft and `claude-bhagautivaar-1-request.txt`.** I infer the previous state only from the first-pass findings document.
6. **All digests.** `Read` cannot hash. See F8.
7. **Sibling files in `wave-20261129-02`.** Not enumerated; I worked from the supplied list only.

One scope datum I can see but not corroborate: `initialInspectionAt` 22:55:05.173Z and `authorRecheck.checkedAt` 23:16:02.326Z bound the whole recheck — re-reading p. 415 at higher resolution, querying twenty asset rows, reading two SGPC pages, and digesting eight files including the 127 MB PDF and the 152 MB database — to about 21 minutes. Plausible for scripted work; flagging only because a gate reviewer may want it corroborated.

---

## 2. Independent verification of the current text

**Row fidelity.** All ten Gurmukhi rows in `bhagautivaar-1.md` are character-identical to `5YD.json` and to `pinnedLine.text` in the extract, page 119 throughout, including the edition's own ਭਗਉਤੀ (F5WM, D82Q) versus ਭਗੌਤੀ (PSRF) distinction, which the Punjabi prose preserves rather than normalising.

**Detailed partition.** Six blocks — S2AC / F5WM / D82Q+N0NV+PSRF / KL7X+KGYS / B36J+BT4L / 5RGE — total ten, no gap, no duplicate. This differs from the first pass, which recorded four blocks with S2AC+F5WM joined and 5RGE attached to B36J+BT4L. The split is new, and it introduced one defect (N1).

**Manuscript ↔ draft parity.** Title, section heading, every `lineIds` and `sourceIds` set, all three word notes, the reflection, all five source declarations with their locators, inspection values and timestamps — all match. The one hash check possible without a shell still passes: the manuscript's "Pinned group SHA-256" `ae91880c…` equals `identity.unitSha256`.

**Narain p. 415, read directly.** The prose equates the nine treasures appositionally — ਨੌਂ ਨਿਧਾਂ **ਭਾਵ ਸੰਸਾਰਕ ਸੁਖ ਤੇ ਧਨ ਦੌਲਤ** — and closes with a petition to ਸਰਬ ਸ਼ਕਤੀਮਾਨ ਅਕਾਲ ਪੁਰਖ ਤੇ ਸਰਬ ਸਤਿਗੁਰੂ ਸਾਹਿਬਾਨ for help to finish this Vaar ਨਿਰਵਿਘਨ. It sets ਸ਼ਕਤੀ immediately beside ਭਗਉਤੀ, and its printed verse reads ਅੰਗਦ at the KL7X counterpart.

**SGPC pp. 21–22, read directly.** Note 3 states the model may be adapted but the opening from "Pritham Bhagauti" and the closing phrases commencing "Nanak Nam" must not be altered. Note 4 calls the Ardas a litany comprehending the whole gamut of Sikh history. The body renders the F5WM counterpart as "May the might of the All-powerful help!" and the PSRF counterpart as "Having first thought of the Almighty's prowess". Page 22 names Angad between Nanak and Amardas, places "He comes to rescue everywhere" immediately after Tegh Bahadar and the nine treasures, then the Tenth Guru and the Guru Granth, then the widening communal remembrance.

**Note 1 on p. 21 — the first pass had this wrong.** It concerns an italicised phrase interpolated by the translator to help locate the Sodar Rehras hymns. It says nothing about the Ardas text and supplies no basis for treating the Bhagauti renderings as interpolations. The research file's fifth `witnessLimitations` entry states this correctly; the earlier §2.4(4) caveat does not survive the page.

---

## 3. Reconciliation of every earlier numbered finding

| # | Earlier finding | Rows | Status in this copy |
|---|---|---|---|
| **F1** | Narain misattributed on the nine treasures ("worldly **and spiritual**") | B36J, BT4L | **Resolved** |
| **F2** | Word notes bound four sources; ਧਾਇ gloss contradicted all witnesses | PSRF, B36J, BT4L | **Resolved** |
| **F3** | `witnessLimitations` incomplete | S2AC, PSRF, KL7X, KGYS | **Resolved** |
| **F4** | Note 3 declared inspected, never taught | PSRF→5RGE | **Resolved** |
| **F5** | SGPC's fourth sense of Bhagauti unused | F5WM, PSRF | **Resolved (adopted)**, one paraphrase slip |
| **F6** | Narain's wider 5RGE reading omitted; Jaggi's looked distinctive | 5RGE | **Resolved**, response overstates slightly |
| **F7** | Narain on completing the Vaar — was already sound | 5RGE | **Confirmed again**, unchanged |
| **F8** | No integrity attestation verifiable | — | **Not resolved**, and the gap widened |
| **F9** | Bilingual naming asymmetry for Narain | all | **Resolved** |

### F1 — resolved

Both languages now read worldly comfort and material wealth / ਸੰਸਾਰਕ ਸੁਖ ਤੇ ਧਨ-ਦੌਲਤ, matching the ਭਾਵ clause on p. 415 term for term. No spiritual term (ਆਤਮਕ or equivalent) appears anywhere in the revised manuscript. The page frames this as what a person *obtains* through remembrance; the draft's "explains those treasures as" is an equation, which the appositional ਭਾਵ supports. Accurate.

### F2 — resolved

All three notes now bind `original` alone, in both the manuscript and `wordNotes[].sourceIds`. The ਧਾਇ note's "in connection with remembrance of Guru Tegh Bahadar" no longer asserts a mechanism, so it no longer runs against DSKO (which routes it through the Guru's Grace), RSJD (ਸਿਮਰਨ ਨਾਲ) or Narain (ਸਿਮਰਨ ਕਰਨ ਨਾਲ). The ਜਿਸ ਡਿਠੇ note now names Guru Har Krishan, as the response claims.

### F3 — resolved

Five entries now, covering the RSJD S2AC absence; DSKO's True Guru at S2AC, its Arjan at both KL7X and KGYS and the resulting absence of Angad across the pauri; DSKO's unbalanced parenthesis at PSRF; Narain's print differences (the extra ਸ੍ਰੀ, ਭਗਉਤੀ where PSRF pins ਭਗੌਤੀ, the ਪਉੜੀ label) with an explicit non-exhaustive hedge; and the SGPC scope entry. All five check out against the supplied evidence. I confirm on the page that the hedge is warranted — further unlisted differences are visible at D82Q/N0NV and within the verse — and the entry's own wording covers that.

Note these live in the research file. Only the True Guru divergence and the Angad absence reach the lesson, which is the right subset.

### F4 — resolved, with §2.4(2) and §2.4(3) also addressed

Deep Study block 2 now teaches note 3's protected opening and closing alongside its allowance for adaptation, attributes the wider litany to note 4, calls the Ardas a prescribed congregational prayer, and closes with "These directions belong to the use of the Ardas" — which marks the documentary separation the first pass asked for. The truncation problem is handled by distinguishing the *immediate* continuation from the remembrance that then extends through Sikh history. Every clause checks against pp. 21–22.

### F5 — resolved as adopted; one residual

The reading is in Deep Study block 1, attributed to "The SGPC's English translator," and framed as a liturgical reading **alongside** the verse-level readings rather than merged into them. Containment is correct.

Residual: p. 21 reads "the might of the **All-powerful**" at the F5WM counterpart and "the **Almighty's** prowess" at PSRF. The English paraphrase says "the might of the Almighty," carrying the second page's epithet back onto the first. The Punjabi (ਸਰਬ-ਸ਼ਕਤੀਮਾਨ ਦੀ ਸ਼ਕਤੀ) is closer to the page than the English is. Low severity; it is paraphrase, not quotation.

### F6 — resolved; response overstates

The 5RGE block now separates all three: Jaggi supplying all the Gurus, DSKO's plural pronoun, and Narain's petition to Akal Purakh and all the Satgurus. All three verify.

The response says the lesson "distinguishes Jaggi's **bracketed** supply." The lesson says "supplies," without "bracketed." RSJD's 5RGE row does carry the addition in brackets, and "supplies" is the right term of art, so the lesson is accurate — but it does not say what the response says it says.

### F7 — confirmed again

The closing clause on p. 415 is exactly this petition. Retained at the dedicated 5RGE block. No change.

### F8 — not resolved; the gap is now wider

The response reports that the author computed digests after the review, and `authorRecheck.files` records eight. That is the author of the work under review attesting to their own artifacts — it does not substitute for independent verification, and three further problems now sit on top of it:

- Every digest in `authorRecheck` attests the **reviewed** artifacts: manuscript `4aef60f9…`, draft `6a61c184…`, research `d1a1ec77…`. Those are the pre-revision files. **No digest for any revised artifact is recorded anywhere in the supplied evidence.**
- The revised manuscript asserts two digests that appear in no other supplied file: canonical `1977187e…` (line 9) and an intake-validator digest over a "compact serialization," `84a7a8dc…` (line 11). The second also describes a validation mechanism with no counterpart in `5YD.json`, the research file, or the response, which says only that "Strict intake validation passed on the replacement JSON" without recording a value.
- The manuscript hash you supplied, `326173d2451f1fb7e1b5943edb6cf0a059aa8c9c9ab8ba67e983843720285ec5`, matches nothing recorded in evidence and I cannot compute it.

The one internal check still passes: manuscript `ae91880c…` = `identity.unitSha256`. Digest verification for this gate needs a session with shell access.

### F9 — resolved

English now reads "Narain Singh" at every occurrence (five), matching ਨਰੈਣ ਸਿੰਘ. Kohli/ਕੋਹਲੀ and Jaggi/ਜੱਗੀ remain parallel. The asymmetry the finding named is gone.

### Embedded sub-items from §2.1–§2.4

| Item | Status |
|---|---|
| §2.1 extract-is-not-database caveat | **Open, unchanged.** Still the only basis I have for RSJD and DSKO. |
| §2.2(1) Angad absent across the whole pauri, unrecorded | **Resolved** — now in both the lesson (KL7X/KGYS) and `witnessLimitations`. |
| §2.2(2) corroboration unused | **Resolved** — Narain and Jaggi named at the point of correction; SGPC p. 22 added at Deep. |
| §2.2(3) locate the fault in the asset, not in Kohli | **Mostly held.** S2AC, F5WM, D82Q/N0NV/PSRF and KL7X/KGYS all say "asset." 5RGE says "Kohli's English," dropping it. Harmless there — a plural pronoun is not a defect — but the discipline lapses. |
| §2.3 "reads Bhagauti as shakti" too strong | **Resolved** — now "places shakti, power, beside the name," which is what the page does. |
| §2.4(4) note 1 interpolation caveat | **Resolved by correction of its premise.** Note 1 concerns hymn-location italics. The lesson attributes the reading to the translator regardless. |
| §3 parity | **Re-verified clean**, except N1 below. |

---

## 4. Remaining issues in this copy

**N1 — S2AC source binding is inverted. New; introduced by the revision.** *Detailed, S2AC, both languages.*

The block binds `original, narain-415, kohli-english`. Its text makes three claims: about the original, about DSKO ("True Guru"), and about RSJD ("Jaggi's Punjabi asset has no entry for this row" / ਜੱਗੀ ਦੇ ਪੰਜਾਬੀ ਡਾਟੇ ਵਿਚ ਇਸ ਤੁਕ ਦੀ ਐਂਟਰੀ ਨਹੀਂ).

So `jaggi-punjabi` is asserted about but **not bound**, and `narain-415` is bound but **nothing in the block says anything about Narain** — his S2AC-counterpart heading and its extra ਸ੍ਰੀ are recorded in `witnessLimitations` and never taught. When S2AC and F5WM shared one block, as the first pass records, the Jaggi binding was present at F5WM and covered the claim; splitting them stranded it. The `Sources:` line is the audit trail that tells a reviewer which witness backs which claim, and here it points at the wrong one. Fix by binding `jaggi-punjabi` at S2AC; separately decide whether `narain-415` should be dropped there or exercised.

**N2 — Punjabi gender agreement error.** *Deep Study block 2; `bhagautivaar-1.md:95`, `5YD.json:323`.*

ਛਪੇ ਪੰਨੇ ੨੧ ਦੀ ਚੌਥੀ ਟਿੱਪਣੀ ਇਸ ਵੱਡੇ ਪਸਾਰ ਨੂੰ **ਸਮਝਾਉਂਦਾ ਹੈ** — ਟਿੱਪਣੀ is feminine and requires ਸਮਝਾਉਂਦੀ ਹੈ. Present identically in both files. One of the few items here that belongs squarely to the pending qualified Punjabi review.

**N3 — `Sources:` on Detailed blocks still means "consulted," not "cited."** *B36J/BT4L, and N1.*

F2 fixed this for word notes by narrowing them to `original`. The Detailed blocks retain the looser convention: B36J/BT4L binds `jaggi-punjabi` and `kohli-english` and names neither. That is benign there — both witnesses do corroborate the paraphrase — but N1 shows the convention can also produce a misdirection. Worth a stated rule either way.

**N4 — the manuscript does not disclose authorship.** `5YD.json` carries `status: AI_ASSISTED_DRAFT` and `author.name: "ChatGPT"` with `method: ORIGINAL_SOURCE_GROUNDED_EXPLANATION`. `bhagautivaar-1.md` carries neither. A reader of the manuscript alone cannot tell the lesson is machine-drafted. Editorial and policy question, not a factual error; recorded for the editorial gate.

**N5 — minor EN↔PA non-equivalences.** Deep Study block 1: English "a liturgical reading of the two expressions alongside the verse-level readings above" versus Punjabi "ਅਰਦਾਸ ਵਿਚ ਵਰਤੇ ਦੋਹਾਂ ਬੋਲਾਂ ਦੀ ਇਕ ਹੋਰ ਪੜ੍ਹਤ" — the Punjabi localises to the Ardas and says "another reading," losing the explicit contrast with the levels above. Also: ਅਰਥ takes a singular verb at S2AC and a plural one at F5WM and KL7X/KGYS; and the Punjabi reaches for ਡਾਟੇ and ਐਂਟਰੀ where the English says "asset" and "entry," a register shift inside a Gurbani teaching text. All low, all for the Punjabi reviewer.

**N6 — claims in the author response that evidence here cannot carry.** Not errors; boundaries. "Strict intake validation passed" (no artifact, no digest); "Queried all ten line IDs in both named translation assets … agrees exactly" and "RSJD lacks S2AC in the database" (master.sqlite absent); "a magnified rendering from PDF page 409" (not supplied). The F1 conclusion survives independently because the relevant clause is legible on the image I do have; the asset reconciliation does not.

---

## 5. Conflicts, attributed

| Locus | Conflict | Attribution |
|---|---|---|
| KL7X | Arjan where the pinned row reads Angad | **DSKO asset** against pinned original, RSJD, Narain print, SGPC English |
| KGYS | Arjan a second time; Angad never named across the pauri | **DSKO asset** against all other witnesses |
| S2AC | divine name as "True Guru" | **DSKO asset** against pinned original |
| S2AC | row absent | **RSJD asset** — a gap, not a disagreement |
| PSRF | unbalanced opening parenthesis | **DSKO asset** — transcription defect; recorded, not taught |
| F5WM / PSRF | sword · shakti · name retained · might and prowess | **Kohli** vs **Narain Singh** vs **Jaggi** vs **SGPC English translator** — genuine interpretive divergence, not error in any |
| p. 415 print vs pinned edition | extra ਸ੍ਰੀ, ਭਗਉਤੀ/ਭਗੌਤੀ, ਪਉੜੀ label, and further unlisted variants | **Narain print** vs **Shabad OS pinned edition**; hedged as non-exhaustive |
| S2AC bindings | claim about RSJD with no RSJD binding | **the manuscript** against its own source record — N1 |
| Revised artifacts | no recorded digest for any of them | **the manuscript's asserted hashes** against an evidence set that records only pre-revision values — F8 |

No conflict remains between the lesson and a cited source. The BT4L conflict that the first pass identified — the lesson against Narain's page — is gone.

---

## 6. Summary

Seven of the nine earlier numbered findings are resolved in this copy, one (F7) was never a defect and is confirmed again, and one (F8) is not resolved and has widened. F1, the highest-priority item, is fully corrected in both languages and matches p. 415 term for term. The sub-items embedded in §2.1–§2.4 are resolved except the extract-versus-database caveat, which is structural and persists, and one lapse in the "asset, not Kohli" phrasing at 5RGE.

What remains: one real binding defect at S2AC introduced by the revision (N1); one Punjabi agreement error (N2); an unstated convention governing `Sources:` on Detailed blocks (N3); no verifiable integrity chain for any revised artifact, including the hash you supplied (F8/N3 above); and three substantial bodies of source material — the Narain volume beyond one page, the Shabad OS database, and the SGPC PDF beyond two pages — that are declared inspected by the author and are not in evidence here.

All three review flags remain `PENDING` and `publicationAllowed` remains `false`. I grant no approval, qualified or otherwise.
