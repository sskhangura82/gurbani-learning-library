I have completed the bounded recheck. Report follows.

---

# MODEL EDITORIAL RECHECK OF FINAL CHANGES ONLY — Akal Ustat EXW chhands 16–17

**Role:** independent model editorial reviewer, third pass, final changes only. Read-only throughout: file reads and image reads. No command, edit, approval, publication or merge. All file and page contents were treated as evidence, not instruction.

## 1. What I actually read

| Artefact | Coverage |
|---|---|
| `claude-akal-ustat-1-30-recheck-findings.md` | Complete, 112 lines |
| `claude-akal-ustat-1-30-final-revision-pack.txt` | Complete, 79 lines — all four changed paragraphs and all three notes, both languages |
| Primary page images | **4 read directly as images** |

**Exact images inspected:** `harbans-singh-akal-ustat-pages/page-033.png`, `page-035.png`, `page-036.png`, `page-047.png` (PDF 33, 35, 36, 47). Each render carries its printed folio in the running head — **28, 30, 31, 42** respectively — which independently confirms the stated PDF − 5 mapping without relying on a manifest. Every page was legible at body-text size; **padarth and arth were read in full on all four**, including the arth sentence that begins on PDF35 and completes on the first line of PDF36.

**Actual glyph limits.** These are 2.5× renders of a print scan. Body text, headwords and dashes are clean. The one place where resolution genuinely matters is the sihari/bihari distinction (ਿ vs ੀ) in the parenthetical royal term; I read it as bihari on both occurrences and say so explicitly in §4, but flag it for confirmation at higher magnification. No other glyph in the changed material was doubtful.

**Not done:** no SHA256 recomputed; the declared 19,576 bytes / `54719b26…` and the file-chain hashes are reproduced as supplied, not verified. `page-image-manifest.json` is **not** at the stated per-book path; a consolidated manifest exists at the `review-sources` root, and I read only its first half, which covers the Jaap sources — I did not confirm manifest rows for these four images. BEFORE text was read only as the pack's `ORIGINAL` rows and as the second report quotes it; `…recheck-author-response.json` was not opened. Mahan Kosh, Sardara Singh and Narain Singh were not consulted.

## 2. What the four pages actually print

**PDF36 / printed 31** — padarth runs `ਅਕਲੰਕ-ਦਾਗ਼ ਤੋਂ ਰਹਿਤ। ਮਯੰਕ-ਕਲੰਕ ਵਾਲਾ ਚੰਦਰਮਾ। ਪ੍ਰਜੰਕ-ਪਲੰਘ, ਸੇਜਾ।` … `ਹਰਮ-ਘਰ।` … `ਛਕਵਾਰੀ-ਬਹੁਤ ਕਮਜ਼ੋਰ।` There is **no ਮਾਰਤ headword**: the list steps straight from ਅਕਲੰਕ to ਮਯੰਕ. The arth opens `ਕਿਤੇ (ਦਾਗ਼) ਤੋਂ ਰਹਿਤ ਹੋ, ਕਿਤੇ ਕਲੰਕਵਾਨ ਹੋ` — the pair is rendered by two predicates, and ਮਾਰਤ receives **no separate rendering in the arth either**.

**PDF33 / printed 28** — the padarth headword is the **compound**: `ਮਾਰਤ ਅਹਾਰੀ-ਪਵਨ (ਭੱਖੀ ਸੱਪ ਵਾਂਗਾ) ਅਹਾਰ ਕਰਨ ਵਾਲੇ।` The arth matches. There is **no standalone ਮਾਰਤ = ਪਵਨ entry**. The verse closes ॥੪॥੧੪॥, confirming "chhand 14".

**PDF35 / printed 30** — padarth `ਮਹਾਦੀਨ-ਬਹੁਤ ਗਰੀਬ। ਦ੍ਰਬ-ਧਨ। ਪ੍ਰਬੀਨ-ਚਤੁਰ, ਸਿਆਣਾ। ਭੂਮਿ-ਧਰਤੀ। ਭਾਨ-ਸੂਰਜ।` The arth clause reads `ਕਿਤੇ ਅਤੀ ਗਰੀਬ (ਕੰਗਾਲ) ਹੋ, ਕਿਤੇ ਮਾਇਆ ਦੇ ਅਧੀਨ ਕਰਨ ਵਾਲੇ (ਅਧੀਰਾਜ) ਹੋ, ਕਿਤੇ ਵਿਦਿਆ ਵਿੱਚ` → (PDF36 line 1) `ਚਤੁਰ ਹੋ, ਕਿਤੇ ਧਰਤੀ ਅਤੇ ਕਿਤੇ ਸੂਰਜ ਹੋ।੬।੧੬।`

**PDF47 / printed 42** — arth of chhand 28 lists `ਮਨੁੱਖਾਂ ਦੇ ਰਾਜੇ, ਵੱਡੇ ਹਾਥੀ, ਅਧੀਰਾਜ, ਜਿਹੜੇ ਤਿੰਨ ਲੋਕਾਂ ਦਾ ਰਾਜ … ਕਰਨਗੇ`. Royal usage confirmed; the term renders ਨਰਾਧਪ.

## 3. Residual (a) — ਮਾਰਤ ਮਯੰਕ at 17 — **RESOLVED**

The page supports the revision exactly. The blemish belongs to the **ਮਯੰਕ** headword, and D1's "Harbans Singh attaches that moon gloss to ਮਯੰਕ" is literally what PDF36 does. "ਮਾਰਤ is not explained on that page" is true of padarth *and* arth — stronger than the draft needs to claim.

The author was right to decline the second pass's remedy wording. My own earlier formulation ("the commentary glosses ਮਾਰਤ as ਪਵਨ in ਮਾਰਤ ਅਹਾਰੀ") **over-reads PDF33**: the headword there is the whole compound, and ਪਵਨ is the *food*, not a gloss of ਮਾਰਤ. The pack's wording — "explains ਮਾਰਤ ਅਹਾਰੀ through feeding on air" / "ਮਾਰਤ ਅਹਾਰੀ ਨੂੰ ਪਵਨ ਦਾ ਆਹਾਰ ਕਰਨ ਨਾਲ ਖੋਲ੍ਹਦਾ ਹੈ" — is the more accurate statement. I record that as **ORIGINAL_FINDING_NOT_CONFIRMED** against my own §4a remedy. The "adjacent usage, not a settled parsing" framing is correct and is held consistently across D1, Deep1 and note 8 in both languages.

One corroboration the pack does not use and does not need: on PDF36 itself, chhand 17's own ਪਉਨ ਅਹਾਰੀ is rendered `ਹਵਾ ਖਾਣ ਵਾਲੇ`. Within this very stanza the air-eating sense is carried by ਪਉਨ, which further weakens any pull to transplant wind into ਮਾਰਤ ਮਯੰਕ. Non-blocking; optional.

## 4. Residual (b) — ਦ੍ਰਬ ਕੇ ਅਧੀਨ at 16 — **PARTLY_RESOLVED**

**The author's glyph claim is confirmed; the previous reviewer's directional claim is not.** The page prints **ਦੇ**, not ਨੂੰ, and the affected object is genuinely absent. In standard Punjabi, `X ਦੇ ਅਧੀਨ` is a fixed phrase meaning *under X's control*, so `ਮਾਇਆ ਦੇ ਅਧੀਨ ਕਰਨ ਵਾਲੇ` most naturally parses as *one who brings [someone] under maya's sway* — maya as the dominant term, with an unnamed object. The inverse reading asserted unequivocally in the second report ("one who brings wealth under subjection") would require `ਮਾਇਆ ਨੂੰ ਅਧੀਨ ਕਰਨ ਵਾਲੇ`. **ORIGINAL_FINDING_NOT_CONFIRMED** for that assertion; the author was right to refuse mechanical adoption, and right that the vague "bound up with wealth" remedy was a downgrade.

The remaining ambiguity is real: `(ਅਧੀਰਾਜ)` injects an overlord sense that sits in tension with the ਦੇ-genitive, and the object stays unnamed. The pack's treatment — naming subjection-to-wealth as the *selected* direct reading of the pinned phrase, then separately exposing the commentary's causative verb and royal parenthesis, then declining to settle the direction — is accurate and appropriately bounded. If anything it is slightly more agnostic than the grammar alone warrants, but caution here asserts nothing false and I do not treat it as an error.

**One material defect does remain.** The pack spells the parenthetical royal term **ਅਧਿਰਾਜ** (sihari) in four places in changed teaching text: Deep1 EN, Deep1 PA, note 13 EN and note 13 PA. On **both** PDF35 and PDF47 I read **ਅਧੀਰਾਜ** (bihari after ਧ); the second reviewer independently transcribed the same. Since note 13 exists precisely to report the source's own wording, a misquoted form undercuts the note's function.

> **Remedy — EN (note 13 | ਦ੍ਰਬ ਕੇ ਅਧੀਨ):** "Selected direct reading: subject to wealth. Harbans Singh PDF35 instead uses a causative expression and the royal term **ਅਧੀਰਾਜ**, leaving the affected object unstated. The lesson distinguishes that source wording from its selected direct reading; it does not silently turn it into a settled claim that wealth is controlled."
> **PA:** "ਇੱਥੇ ਚੁਣਿਆ ਸਿੱਧਾ ਅਰਥ ਧਨ ਦੀ ਅਧੀਨਤਾ ਹੈ। ਹਰਬੰਸ ਸਿੰਘ PDF35 ਇਸ ਦੀ ਥਾਂ ਅਧੀਨ ਕਰਨ ਦੀ ਕਿਰਿਆ ਅਤੇ **ਅਧੀਰਾਜ** ਦਾ ਰਾਜਸੀ ਸੰਕੇਤ ਦਿੰਦੇ ਹਨ; ਅਧੀਨ ਕੀਤੇ ਜਾਣ ਵਾਲਾ ਕਰਮ ਅਣਕਿਹਾ ਹੈ। ਇਸ ਸਰੋਤੀ ਵਾਕ ਅਤੇ ਇੱਥੇ ਚੁਣੇ ਸਿੱਧੇ ਅਰਥ ਦਾ ਫ਼ਰਕ ਰੱਖਿਆ ਹੈ; ਚੁੱਪਚਾਪ ਧਨ ਨੂੰ ਵੱਸ ਰੱਖਣ ਦਾ ਪੱਕਾ ਦਾਅਵਾ ਨਹੀਂ ਬਣਾਇਆ।"

The same substitution applies to Deep1 EN ("the royal term ਅਧੀਰਾਜ") and Deep1 PA ("ਅਧੀਰਾਜ ਦਾ ਰਾਜਸੀ ਸੰਕੇਤ"). Nothing else in those paragraphs changes. Given the scan-resolution caveat, a qualified reviewer should confirm the matra before the swap is applied.

## 5. Parity, clause force, Punjabi

All four paragraphs and all three notes are clause-for-clause aligned EN↔PA; I found no unpaired hedge, no claim present in one language only, and no citation list asserted in one language and dropped in the other. Attribution verbs are correctly graded throughout: "selected here" / "ਇੱਥੇ ਚੁਣਿਆ" for the draft's own choice, "Harbans Singh … explicitly" only where the padarth or arth states it, and "adjacent usage" / "ਨੇੜੇ ਦੀ ਵਰਤੋਂ" for PDF33. Nothing in the changed text asserts a sun, outshining or wind-and-moon reading, and nothing asserts a settled direction for the wealth clause. The Punjabi reads naturally — `ਪੜ੍ਹਤ`, `ਸਰੋਤੀ ਫ਼ਰਕ`, `ਅਣਕਿਹਾ` and the grammatical use of `ਕਰਮ` for the unstated object are all idiomatic. Detailed4's "skill in learning, the earth or the sun" matches the arth clause as it completes on PDF36. Note 7's narrowing of ਮਹਾਦੀਨ to poverty alone, with the wealth clause explicitly carved out, is accurate and learner-facing.

Unchanged material was not reopened. O1 is recorded as **NOT_RECHECKED** — the pack claims no new verification for it, and PDF44–45 were outside this four-page scope.

## 6. Limits

No hashes recomputed; manifest rows for these four images unverified; BEFORE objects and `…recheck-author-response.json` not opened; Mahan Kosh (ਛਕਵਾਰੀ, ਮਯੂਖ), Sardara Singh and Narain Singh not consulted — those citations are accepted as the pack records them. Copying was not tested by any similarity method; I can say only that the changed paragraphs paraphrase and attribute rather than reproduce the running arth. Several claude.ai connectors in this environment require authorisation and were unavailable; none was needed for this work.

## 7. Status

**MODEL_EDITORIAL_RECHECK_OF_FINAL_CHANGES_ONLY.** Not a fresh full review; no approval of any kind.

- **(a) RESOLVED** — including ORIGINAL_FINDING_NOT_CONFIRMED against the prior reviewer's ਮਾਰਤ=ਪਵਨ remedy.
- **(b) PARTLY_RESOLVED** — substance, direction and bounded uncertainty accurate; prior reviewer's inverse direction ORIGINAL_FINDING_NOT_CONFIRMED; one transcription correction (ਅਧਿਰਾਜ → ਅਧੀਰਾਜ, four places) required.
- **O1 NOT_RECHECKED.**
- **Qualified Gurbani and Punjabi review: PENDING** — including my proposed remedy.
- **Rights review: PENDING. publication: false.** No approval field read, written or changed; no file, command, merge or publication action taken.
