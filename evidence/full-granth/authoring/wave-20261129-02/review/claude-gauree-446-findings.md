I've read all five files end to end. Here is the independent first-pass review.

## 1. Exact scope read

| File | Read | Notes |
|---|---|---|
`review/gauree-446.md` | lines 1–178 (complete) | the manuscript under review |
`drafts/sggs/N03.json` | lines 1–403 (complete) | canonical draft |
`research/gauree-446-sources.json` | lines 1–77 (complete) | inspection record |
`review/claude-gauree-446-request.txt` | lines 1–11 (complete) | request + open question |
`two-sample-inputs/sukhmani-446-witnesses.json` | lines 1–196 (complete) | pinned rows, Darpan witness, Faridkot witness ×10, companion lesson |

**Rows read: all 10** — 6KTW, Z2V0, 471J, M0EY, WS2E, 57CE, 6DZZ, N7ZT, VJS9, BSXC. Each was compared across three carriers (N03.json `original.lines`, the md row list, the witnesses `rows[]`) and against both named witnesses. No row went unread.

**Not supplied, therefore unread (not defects — scope limits):**
- `js/sukhmani-data.js` (`0cdd7047…`) and `js/sukhmani-teaching.js` (`5c637bc1…`) — the companion's **per-line meanings** live here. The witnesses file carries only the companion's title, whole-group explanation and reflection; it has no line-level text.
- The edition manifest behind `manifestSha256: 04da157b…`.
- Live `gurugranthdarpan.net/0266.html`, `api.banidb.com/v2/angs/266/G`, the GitHub blob at pin `3096b3b8…`, `shabados.com` docs. I verified against the supplied extracts only; no network reads.

## 2. Hash status

- Your manuscript value `63e7d7a4…322d` **matches** the value the request file states for `review/gauree-446.md` (line 5). Two independent attestations agree.
- I could **not recompute** any hash: this session exposes no shell or hashing capability over the local filesystem.
- Internal cross-checks I *could* perform, both consistent: md "Canonical" `44832cf1…` = request's value for N03.json; md "Pinned group" `ed8b7485…` = `identity.unitSha256`.
- Unverifiable from the packet: the sources-file hash, `sourceWitnessHashes` (`8e6f63b3…`, `7b46009c…` — the packet merges both witnesses into one artifact, so nothing here should hash to either), the manifest, and the two companion file hashes.

## 3. Row-level fidelity — clean

All 10 rows are character-identical across N03.json and the witnesses file, including viśrām semicolons; `order`, `page` (266) and `printedLine` (13,13,13,14,14,14,15,15,15,16) agree. The md reproduces all 10 rows and IDs faithfully (it drops `order` and `printedLine`, preserving sequence — a rendering omission, not a conflict).

Numbering is coherent throughout: `॥੮॥੩॥` ↔ `sukhmani.a03.p08` ↔ companion `number: 8` ↔ `authorId: ARJN`; "Raag Gauree" is correct for Sukhmani, and 446 is a group ordinal, not an ang.

## 4. Bindings and coverage — clean

Every row appears exactly once in the per-row Detailed layer, in order; Simple, the comparison block and Deep Study each bind all 10. Both word notes point at real rows (M0EY, N7ZT). No orphans, duplicates, gaps or unknown IDs. `rowRenderingGaps: []` and `unmappedPinnedRowIds: []` are accurate. No bilingual field is missing a language anywhere.

## 5. Named source claims — verification

**Faridkot locator** — the claim of ten nonempty verses 11742–11751 matched 1:1 to the pinned rows is exactly borne out. **Verified.**

**The two readings of ਨਿਰਮਲ ਕਰਮੁ (your open question)** — the draft's characterization is accurate on both sides. Darpan does construe Z2V0 as two coordinate imperatives, supplying the verb for forming conduct in brackets, and glosses ਕਰਮੁ toward conduct/character. Faridkot instead makes ਨਿਰਮਲ ਕਰਮ and Naam-remembrance a single identification. **Both verified; the contrast is stated precisely and attributed to the right witness.**

**The final place (your open question)** — both witnesses make the heart primary (Faridkot uses ਰਿਦਾ in the place-row itself). Faridkot's closing row then offers ਸਤਸੰਗੁ as an alternative, marked by a disjunctive particle. The draft calls this "additionally … as an alternative" and credits it to Faridkot alone. **Verified, and correctly scoped — it does not inflate the alternative into Faridkot's primary reading.**

**Word notes** — ਹਿਰਿਆ (removal) is supported by both witnesses. ਰਸਨ as instrumental "with the tongue" is supported by Faridkot's phrasing and by Darpan's running prose, though Darpan's headword gloss is the bare noun. **Both verified.**

## 6. Findings

**F1 · ਜੀਅ at 57CE — unflagged witness conflict, highest concern.** The witnesses diverge grammatically here: Darpan glosses ਜੀਅ twice as an address and renders the clause as a vocative to the mind; Faridkot attaches a locative postposition, giving "in the heart". The draft takes the locative in **both** languages, cites only `original` + `companion` on that row, and never mentions the divergence — while the open-question list raises only ਨਿਰਮਲ ਕਰਮੁ and the place alternative. The pinned pause grouping doesn't settle it and sits comfortably with the address reading. Side effect: the locative choice makes 57CE pre-empt the heart, which VJS9/BSXC then present as the *answer* to the place question. *Attribution: draft vs darpan.*

**F2 · Deep Study, reflection and title are verbatim companion text, but declared as adapted.** All three are word-for-word identical to the companion lesson in the witnesses file, in both languages, with no adaptation. The research file's `method` says existing materials were "adapted" with "fresh" teaching, and `companionUse` says the teaching is "independently adapted." That is accurate for Simple, the ten row meanings, the comparison block and the word notes — all genuinely new — and overstated for these three. Note this is **not** a rights problem: the companion is project-owned, so `copiedModernCommentary: false` still holds, and the row-level `sourceIds` do credit `companion` honestly. The consequence is editorial: Deep Study is the only level that reflects **none** of the newly inspected witness material — no ਨਿਰਮਲ ਕਰਮੁ divergence, no ਸਤਸੰਗੁ alternative. *Attribution: research declaration vs companion witness.*

**F3 · ਕ੍ਰਿਆ flattened at 471J.** Both witnesses are sharper and **agree**: Darpan glosses it as religious rite/ceremony, Faridkot narrows it to recitation-and-austerity observances. The draft's "religious practices" / "ਧਾਰਮਿਕ ਕਿਰਿਆਵਾਂ" loses the ritual sense, which is the hinge of the couplet — outward rite versus inner cleansing in company. There is no word note for ਕ੍ਰਿਆ, though it is among the terms Darpan glosses. *Attribution: draft vs darpan + faridkot-266 jointly.*

**F4 · Simple block breaks en/pa parity on the comparison axes.** English lists religious life, practice, effort, speech, place — the five pinned axes (6KTW, 471J, WS2E, 6DZZ, VJS9). Punjabi substitutes ਕਰਮ for ਕਿਰਿਆ. ਕਰਮ is not one of the pinned axes; it belongs to the *answer* in Z2V0. It is defensible only on Faridkot's reading, which does add a comparative frame to Z2V0 that the Gurmukhi row lacks — but it contradicts the English of the same block and the draft's own Deep Study Punjabi, which correctly uses ਕਿਰਿਆ. One-language fix. *Attribution: internal, draft vs itself.*

**F5 · Companion line meanings are unverifiable, and per-row citation exceeds the declared mapping.** The ten Detailed rows each cite `companion`, but the companion record declares `scope: WHOLE_GROUP` with `relation: PAUSE_MARK_PROJECTION`, and no companion line-level text was supplied. So per-row companion credit is a group-level inference, and I cannot confirm or refute whether those ten meanings are fresh or inherited. This is the single largest evidentiary gap in the packet.

**F6 · ਨਾਨਕ construal at BSXC, unmentioned.** Darpan treats the signature as address to Nanak; Faridkot as the Guru speaking. The draft follows the speaker construal in both languages. Widely accepted convention, so low severity — but it is a third place where the witnesses differ and the draft chooses silently.

**F7 · Punjabi internal inconsistencies** (for the qualified Punjabi reviewer): ਧਰਮਕ at 6KTW against ਧਾਰਮਿਕ at 471J and in Deep Study; ਬਚਨ mirroring ਬਾਨੀ at 6DZZ/N7ZT where Simple and Deep use ਬਾਣੀ. Also at 6DZZ the English glosses ਅੰਮ੍ਰਿਤ ("life-giving", well grounded in Darpan) while Punjabi keeps ਅੰਮ੍ਰਿਤਮਈ untranslated.

**F8 · Two Punjabi glosses track Darpan's wording closely** — the removal gloss on ਹਿਰਿਆ and the pure-conduct phrase in the comparison block are near-verbatim short Darpan formulations (with one spelling modernized). These are two- and three-word technical terms, so defensible, but flagging them against the `copiedModernCommentary: false` claim.

**F9 · Metadata, informational.** `sources[0].inspectedAt` is `null` while carrying `PINNED_ORIGINAL_VERIFIED`; every other source has a timestamp. All three commentary sources plus the research file share one identical millisecond stamp, so `AUTHOR_REPORTS_INSPECTED` represents a single stamping pass, not three separate inspections — relevant to how much weight a reviewer gives it. Separately, Darpan's locator quotes the opening row with the pinned edition's viśrām mark, which the Darpan witness itself does not carry.

**F10 · Optional enrichment.** Darpan specifies the compared places as pilgrimage sites. Staying with the pinned text's plain "places" is legitimate, but this is an attributable, concrete point the inherited Deep Study could have used.

## 7. Verified clean

Row text, IDs, order, page and printed-line across all carriers; full row coverage and binding integrity at all three levels; both empty-array declarations; the Faridkot verse-ID claim; both ਨਿਰਮਲ ਕਰਮੁ constructions and their attribution; the heart-as-final-place for both witnesses and the correctly-scoped ਸਤਸੰਗੁ alternative; the ਹਿਰਿਆ and ਰਸਨ glosses; md-to-JSON fidelity; numbering/author/raag coherence; the reflection held structurally separate from the three teaching levels and carrying no source claim; and no source passage reproduced into learner-facing text beyond short terms.

## 8. Status

**No formal approval given.** `independentEditorial`, `qualifiedGurbani` and `qualifiedPunjabi` remain PENDING; `publicationAllowed: false` and `AI_ASSISTED_DRAFT` are correct as they stand. F1 and F3 want a Gurbani-qualified decision; F2 and F5 are provenance questions for you; F4 and F7 are straightforward edits. I made no changes to any file.

One tooling note, unrelated to the findings: several MCP servers in this session (the four Cloudflare plugins, plus ElevenLabs, Era Context, Microsoft 365, Notion, PayPal and Splice) are unauthenticated and cannot be authorized non-interactively — use your claude.ai connector settings or `/mcp` in an interactive session if you ever need them. None were required here; the only capability I actually lacked was local hashing, per §2.
