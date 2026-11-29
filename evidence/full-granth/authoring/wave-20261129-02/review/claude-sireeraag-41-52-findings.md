# MODEL EDITORIAL FIRST REVIEW ONLY

**Scope:** Siree Raag source groups 41–52 — RHL ZVY WBF 1E8 5LB GXW 7YR DDU 08G CQG 4NY L0F. Frozen input commit `91d274a408af5f27bc6fa5d7a6512b871c071c85`. Read-only; nothing edited, approved, imported, merged or published. All formal gates remain **PENDING**; `publicationAllowed: false`.

---

## 1. Actual read and source coverage

**Manuscript** `source/evidence/full-granth/authoring/wave-20261129-02/review/sggs-sireeraag-41-52.md` — read **completely** in 12 contiguous bounded chunks covering lines 1–3442 (1–300, 299–598, 598–887, 887–1176, 1176–1465, 1465–1754, 1754–2043, 2043–2332, 2332–2620, 2620–2908, 2908–3198, 3198–3442). No gap, no truncation.

**Receipt** `research/sggs-sireeraag-41-52-receipt.json` — read completely (lines 1–1415, two reads).

**Primary source, read completely from the local full texts** (not summarised fetches):
`review-sources/darpan-0029.txt`, `-0030.txt`, `-0031.txt`, `-0032.txt`, `-0033.txt`, `-0034.txt` — each read end to end, including every Pad Arth block, every Arth paragraph, the Ang-29 shabad-count note, and the Ang-34 following-boundary shabads 53–54.

**Structural inventory verified by inspection, not by declaration:**

| Item | Declared | Found |
|---|---|---|
| Groups | 12 | 12 |
| Pinned original rows | 180 | 180 (15 per group; each row owned by exactly one section) |
| Teaching sections | 60 | 60 (5 per group: heading+stanza 1, Rahao, stanzas 2–4) |
| Bilingual paragraph pairs | 180 | 180 (60 × Simple/Detailed/Deep, each EN+PA) |
| Word notes | 44 | 44 (4,3,3,4,4,3,3,4,4,4,4,4) |
| Reflections | separate | 12, each labelled separate from Gurbani, EN+PA |

Every level cites every row of its own section; no row is cited by two sections.

**Boundary claims independently checked against the sources:** webpage 29 carries shabads 40 and 41; ZVY's complete commentary is on page 30 though its rows begin on Ang 29; 7YR's whole commentary sits on page 31 while rows cross Angs 31–32; CQG's and L0F's complete commentary sits on page 33 while rows cross 32–33 and 33–34; page 34 contains only shabads 53 (5.20.53) and 54 (4.21.54), neither claimed here. All accurate. Darpan's page-33 prose numbering slips (shabad 52's stanza 2 closing ".3." and the Rahao marked "1. ਰਹਾਉ" twice) are real, and the manuscript correctly declines to copy them into the original's markers.

**Limits of this review.** I cannot recompute SHA-256 or byte counts, so the declared manuscript digest (`1b2083…1df8`, 272827 bytes), the per-draft digests and the pinned-chunk digest are unverified. I did not open `drafts/sggs/*.json`, so manuscript↔draft equivalence is unverified; my findings address the manuscript text as read. I did not fetch the public gurugranthdarpan.net pages or the `.html` files; I used the local full texts named in the task. Pinned original rows match Darpan's printed Gurbani in wording throughout, apart from the pinned edition's intra-line separators (`;` `.`) and joined forms such as ਗੁਰਸਬਦੀ, which are edition features, not divergences. This is a model review, not qualified Gurbani, Punjabi or rights approval.

---

## 2. Material findings

**M1 — 08G (Siree Raag 49) · stanza 4 · Simple EN+PA (and half of Detailed) · row LHRS**
Current claim: "The Name of the Formless, fearless One remains in the heart" / "ਨਿਰਭਉ ਨਿਰੰਕਾਰ ਦਾ ਨਾਮ ਦਿਨ ਰਾਤ ਹਿਰਦੇ ਵਿਚ ਟਿਕਦਾ ਹੈ।" ਨਿਰਭਉ is attached to the Lord.
Source: Darpan p.32 Pad Arth — "ਨਿਰਭਉ = ਭਉ ਦੂਰ ਕਰਨ ਵਾਲਾ"; Arth — "ਆਕਾਰ-ਰਹਿਤ ਪਰਮਾਤਮਾ ਦਾ ਨਿਰਭੈਤਾ ਦੇਣ ਵਾਲਾ ਨਾਮ ... ਹਿਰਦੇ ਵਿਚ ਟਿਕਿਆ ਰਹਿੰਦਾ ਹੈ." The epithet modifies ਨਾਮੁ, not ਨਿਰੰਕਾਰ. The same group's Detailed is internally inconsistent: it says "ਨਿਰਭਉ and ਨਿਰੰਕਾਰ identify the One whose Name dwells within," then credits Darpan with "the fear-dispelling force of that Name."
Remedy (bounded): at Simple render "the fear-dispelling Name of the Formless One"; in Detailed state the attachment to ਨਾਮੁ as Darpan's reading. Leave the pinned row and the section heading untouched.

**M2 — WBF (43) · stanza 1 · Simple EN+PA · row CQLB**
Current claim: "Divine presence in the mind, received through the Guru's grace, removes ego" / "ਮਨ ਵਿਚ ਪ੍ਰਭੂ ਦਾ ਵਾਸਾ ਹਉਮੈ ਹਟਾਉਂਦਾ ਹੈ."
Source: Darpan p.30 — "ਗੁਰੂ ਦੀ ਮਿਹਰ ਨਾਲ ਜਿਸ ਦੇ ਮਨ ਵਿਚ ਪ੍ਰਭੂ ਵੱਸਦਾ ਹੈ ਉਹ ਆਪਣੇ ਅੰਦਰੋਂ ਹਉਮੈ ਦੂਰ ਕਰ ਲੈਂਦਾ ਹੈ." The grammatical subject of ਕਰੇਇ is the person, not the indwelling.
Remedy: "the person in whose mind the Lord dwells by the Guru's grace casts ego out from within." Detailed ("together with the removal of ego") already avoids the slip and needs no change.

**M3 — 1E8 (44) · stanza 4 · Simple EN+PA · row C9EG**
Current claim: the speaker "removes doubt about the union made by the Shabad" / "ਸ਼ਬਦ ਦੇ ਮੇਲ ਬਾਰੇ ਸੰਦੇਹ ਹਟਾਉਂਦਾ ਹੈ."
Source: Darpan p.30 attaches ਏਹੁ ਸਹਸਾ ਮੂਲੇ ਨਾਹੀ to the preceding ਜੇਹਾ … ਤੇਹੋ principle — "ਸਤਿਗੁਰੂ ਨੂੰ ਜਿਹੋ ਜਿਹਾ ਕਿਸੇ ਨੇ ਸਮਝਿਆ ਹੈ ਉਸ ਨੂੰ ਉਹੋ ਜਿਹਾ ਆਤਮਕ ਆਨੰਦ ਪ੍ਰਾਪਤ ਹੋਇਆ ਹੈ। ਇਸ ਵਿਚ ਰਤਾ ਭਰ ਭੀ ਸ਼ੱਕ ਨਹੀਂ ਹੈ (ਕਿਉਂਕਿ) …" — the Shabad-union is the *reason* given, not the object of the doubt.
Remedy: "no doubt attaches to this correspondence between how one knows the Guru and the peace received; the closing line gives the Shabad-union as its ground."

**M4 — RHL (41) · stanza 4 · Simple EN+PA · row W30W**
Current claim: "Divine love is found in the company of the holy, through good fortune" / "ਸਾਧਸੰਗਤ ਵਿਚ ਪ੍ਰਭੂ ਦਾ ਪ੍ਰੇਮ ਮਿਲਦਾ ਹੈ."
Source: Darpan p.29 Pad Arth — "ਬੈਰਾਗਿ = ਪ੍ਰੇਮ ਵਿਚ (ਟਿਕ ਕੇ)"; Arth — "ਪਰਮਾਤਮਾ ਨੂੰ ਜਿਸ ਕਿਸੇ ਨੇ ਲੱਭਾ ਹੈ ਸਾਧ ਸੰਗਤਿ ਵਿਚ ਹੀ … ਪ੍ਰਭੂ-ਪ੍ਰੇਮ ਵਿਚ ਜੁੜ ਕੇ ਲੱਭਾ ਹੈ." The object of ਪਾਇਆ is God; ਬੈਰਾਗਿ is the locative means.
Remedy: "Whoever has found the Divine has found the One in the company of the holy, through full good fortune, abiding in Divine love." (Detailed, which gathers "companionship, good fortune and love," is sound.) In the same sentence ਪੂਰੈ ਭਾਗਿ is rendered "ਵੱਡੇ ਭਾਗ"; "ਪੂਰੇ ਭਾਗ" is closer to the pinned word, though Darpan's own ਵੱਡੀ ਕਿਸਮਤ supports the looser form.

**M5 — 5LB (45) · stanza 3 · Simple EN+PA and Detailed · row RJKQ**
Current claim: the Guru's service "bears fruit in restraint, truthful conduct, a purified life" / "ਇਸ ਦਾ ਫਲ ਵਿਕਾਰਾਂ ਤੋਂ ਰੋਕ, ਉੱਚਾ ਆਚਰਨ …"; Detailed lists ਜਤੁ, ਸਤੁ, ਤਪੁ among "the fruits the stanza itself names."
Source: Darpan p.31 — "ਗੁਰੂ ਦੀ ਦੱਸੀ ਸੇਵਾ ਹੀ ਜਤ ਸਤ ਤਪ (ਦਾ ਮੂਲ) ਹੈ," with ਤਪੁ = ਸੇਵਾ. The same commentator makes the parallel identification at p.33 for CQG: "ਨਾਮ ਹੀ ਜਤ ਹੈ ਨਾਮ ਹੀ ਸਤ ਹੈ ਨਾਮ ਹੀ ਸੰਜਮੁ ਹੈ." Treating ਤਪੁ as a fruit of service is circular against the gloss that ਤਪੁ *is* service.
Remedy: at Simple and Detailed state the identification — the Guru's prescribed service is itself jat, sat and tap — and keep bodily purity, Naam held in the mind and meeting the Beloved as the results, which is Darpan's own order.

---

## 3. Minor precision findings

- **P1 — RHL · stanza 1 · Simple PA.** Quotes the heading as "ਸਿਰੀਰਾਗੁ ਮਹਲਾ ੩ ਦੇ ਸਿਰਲੇਖ ਹੇਠ," but pinned row GG60 (and Darpan p.29 for shabad 41) read **ਸ੍ਰੀਰਾਗੁ** ਮਹਲਾ ੩. Quote the pinned form or avoid quoting the variant. The original row itself is correct and unmodified.
- **P2 — ZVY · stanza 2 · Detailed EN+PA.** Quotes "ਗੁਰ ਸਬਦੀ ਬੀਚਾਰਿ" while pinned rows VSR4/XHE7 read **ਗੁਰਸਬਦੀ**. (Darpan prints the spaced form; the pinned edition does not.) Cite the pinned form, or mark the spacing as the commentary's.
- **P3 — WBF · stanza 1 · Simple (row 36ND).** The clause ਸਚੁ ਵਡਿਆਈ ਦੇਇ has no counterpart at Simple although the paragraph claims that row; Darpan: "ਸਦਾ-ਥਿਰ ਪ੍ਰਭੂ ਇੱਜ਼ਤ ਦੇਂਦਾ ਹੈ." Add a short clause ("and the enduring Lord gives honour"). Detailed covers it correctly.
- **P4 — 5LB · stanza 1 · Simple (row TBVF).** "Serving its demands" collapses ਸੇਵਾ ਕਰਹਿ ਵਿਡਾਣੀ into service of maya; Darpan: ਵਿਡਾਣੀ = ਬਿਗਾਨੀ, "ਹੋਰ ਹੋਰ ਦੀ (ਸੇਵਾ ਖ਼ੁਸ਼ਾਮਦ) ਕਰਦੇ ਫਿਰਦੇ ਹਨ." The group's stanza-4 Deep Study already says "the opening's foreign service"; align Simple with it.
- **P5 — L0F · stanza 1 · Simple EN+PA (row 6A1G).** ਦਰਗਹ ਮਿਲੈ ਸਜਾਇ softened to "face accountability" / "ਲੇਖੇ ਤੋਂ ਬਾਹਰ ਨਹੀਂ." Darpan: "ਪ੍ਰਭੂ ਦੀ ਦਰਗਾਹ ਵਿਚ ਸਜ਼ਾ ਹੀ ਮਿਲਦੀ ਹੈ." Render the clause plainly at Simple; Detailed already keeps ਦਰਗਹ and ਸਜਾਇ, and the group's own caution against inventing punishment details can stand.
- **P6 — 4NY · stanza 1 · Simple (row WFZ8).** "Even practices called spiritual do not secure Naam by themselves" weakens ਨਾਮੁ ਨ ਕਬ ਹੀ ਪਾਇ / Darpan's "ਕਦੇ ਭੀ ਉਹ ਪਰਮਾਤਮਾ ਦਾ ਨਾਮ ਪ੍ਰਾਪਤ ਨਹੀਂ ਕਰ ਸਕਦਾ." Restore the absolute force with Darpan's "ਮਿੱਥੇ ਹੋਏ ਧਾਰਮਿਕ ਕੰਮ" framing.
- **P7 — 7YR · stanza 3 · Simple and Deep (rows F96R, VMGG).** Subject given as "the soul" / the same soul-bride. Darpan reads the feminine forms here as humanity at large: "(ਲੁਕਾਈ ਆਮ ਤੌਰ ਤੇ) ਮਮਤਾ-ਜਲ ਵਿਚ ਫਸੀ ਹੋਈ (ਸਾਰਾ) ਜਗਤ … ਭਾਲਦੀ ਫਿਰਦੀ ਹੈ," with ਹਉ ਹਉ ਕਰਤੀ glossed "ਮਮਤਾ-ਜਾਲ ਵਿਚ ਫਸੀ ਹੋਈ." Name Darpan's wider subject once in Detailed; the soul-bride continuity may remain as the draft's own close reading, marked as such.
- **P8 — 1E8 · stanza 1 · Detailed (rows GZ2D, 6YHP).** "The Lord brings people together in kindness" can be read as uniting people with one another; Darpan: "ਜਿਨ੍ਹਾਂ ਮਨੁੱਖਾਂ ਨੂੰ ਆਪਣੇ ਚਰਨਾਂ ਵਿਚ ਮਿਲਾਇਆ ਹੈ." And "satsangat becomes their company" drops the Divine agent of ਮੇਲਾਇ ("ਪਰਮਾਤਮਾ ਉਹਨਾਂ ਨੂੰ ਸਾਧ ਸੰਗਤਿ ਵਿਚ ਮਿਲਾਂਦਾ ਹੈ"). Restore both agents.
- **P9 — GXW · stanza 3 · Simple (row 373D).** Adds "the suffering rooted in that estrangement" to ਦੁਖੁ ਨ ਪਾਵੈ ਕੋਇ, which Darpan states unqualified ("ਉਹ ਕਦੇ ਦੁੱਖ ਨਹੀਂ ਪਾਂਦਾ"). The qualification is legitimately argued at Detailed/Deep as this teaching's framing; let Simple state the clause and the guard sit where it is labelled.
- **P10 — ZVY · stanza 4 · Simple (row GB8K).** "Through the Guru one receives" leaves ਪਾਈਐ without an object; Darpan: "ਗੁਰੂ ਦੀ ਸਰਨ ਪਿਆਂ ਉਸ ਨਾਲ ਮਿਲਾਪ ਹੁੰਦਾ ਹੈ." Name the object (union with the Lord).
- **P11 — CQG · stanza 4 · Simple EN+PA (row FULQ).** "Naam is the heart of restraint…" / "ਨਾਮ ਜਤ, ਸਤ ਅਤੇ ਸੰਜਮ ਦਾ ਮੂਲ ਹੈ" converts Darpan's identification into source/foundation. Detailed is correct ("identifies Naam with disciplines"); align Simple.
- **P12 — RHL · stanza 3 · Simple (row PKT0).** "Removing self-importance keeps corrupting darkness from taking hold" asserts a causal direction; Darpan states two parallel facts ("ਉਸ ਦੇ ਅੰਦਰ ਵਿਕਾਰਾਂ ਦੀ ਕਾਲਖ ਕਦੇ ਭੀ ਅਸਰ ਨਹੀਂ ਕਰਦੀ, ਉਹ … ਆਪਾ-ਭਾਵ ਗਵਾਈ ਰੱਖਦਾ ਹੈ"). Detailed's "connects … with" is the safer formulation.

---

## 4. Optional style and consistency

- **S1 — WBF.** ਜਗਤ ਪਿਤਾ is "sustaining Parent" in the English heading and Simple but "sustaining Father" in Deep Study, while the Punjabi keeps ਪਿਤਾ throughout. Choose one English rendering for parity.
- **S2 — WBF · stanza 3 Simple.** ਪਚਿ ਮੁਏ as "waste away"; Darpan's "ਆਤਮਕ ਮੌਤੇ ਮਰ ਜਾਂਦੇ ਹਨ" is carried only later. The group's own reading note promises the spiritual-death language; one clause at Simple would honour it.
- **S3 — ZVY st.1 / GXW st.4.** ਕੋਇ in ਗੁਰਮੁਖਿ ਪਾਵੈ ਕੋਇ and ਸਹਜੇ ਪਾਵੈ ਕੋਇ is unrendered at every level. Darpan reads "ਜੇਹੜਾ ਕੋਈ," so nothing is wrong; a word note would add precision.
- **S4 — Punjabi register.** "ਬੁਲਾਰਾ" for the speaking voice (RHL, ZVY, 1E8, 5LB, CQG) is clear but journalistic for exegetical prose; a qualified Punjabi reviewer may prefer ਵਕਤਾ or a direct naming. Two sentences read bumpily: RHL st.2 Detailed "ਗੁਰਮੁਖ ਕਰਮ ਕਰਦਾ ਹੈ, ਪਰ ਉਹ ਵਿਖਾਵੇ ਦੀ ਥਾਂ ਖਿੜਨ ਨਾਲ ਜੁੜਦੇ ਹਨ" (singular then plural), and RHL st.2 Simple "ਸਹਜ ਦੀ ਟਿਕਾਉ ਅਵਸਥਾ." Otherwise the Punjabi is natural and clause-for-clause parallel to the English.
- **S5 — Deep Study pattern.** In several sections (ZVY Rahao, WBF st.4, 1E8 st.1, 5LB st.2, CQG st.3, 4NY st.3) the Deep level spends most of its length on "do not over-extend" guardrails rather than deeper exegesis. The guardrails are accurate and well-attributed; the observation is about distribution, not correctness, and is for the author's judgement.

---

## 5. Sound passages (verified against the complete source, no change needed)

- **Attributed supplied referents handled exactly right, and flagged as attributions rather than printed text:** DDU ਆਪੈ ਆਪੁ (Guru's self / seeker's self, p.32 Pad Arth "ਆਪੈ = (ਗੁਰੂ ਦੇ) ਆਪੇ ਵਿਚ"); DDU ਤਿਸ ਦੀ ਕੀਮ as the devotee's spiritual worth, not God's (p.32 "ਤਿਸ ਦੀ = ਉਸ ਮਨੁੱਖ (ਦੀ ਆਤਮਕ ਉੱਚਤਾ) ਦੀ") — the Deep Study's refusal to drift back to the familiar "priceless Divine" is a genuine editorial virtue; 08G ਜਿਨਿ ਜਾਇਆ with the Guru supplied as the unstated child (p.32); 1E8 ਏਕ ਜੋਤਿ ਦੁਇ ਮੂਰਤੀ as Guru and Sikh (p.30).
- **Divine/human/Guru agency correctly preserved:** 08G ਮੇਲਿਅਨੁ / ਮਿਲਾਇਅਨੁ ("He has joined them," p.32 Pad Arth); CQG ਕੀਤੋਨੁ with the Lord as fashioner (p.33 "ਕੀਤੋਨੁ = ਉਨਿ ਕੀਤੋ"); 7YR ਧੁਰਿ ਛੋਡਿਆ ਲਾਇ attributed to Hari (p.31); 4NY stanza 4, where the mind — not God — is the subject inflicting ਦੁਖੁ ਲਾਇਦਾ and ਬਹੁਤੀ ਦੇਇ ਸਜਾਇ, matching p.33 exactly; DDU stanza 2's repeated ਆਪੇ returned to the giver of life without converting dependence into a general theory.
- **Lexical checkpoints verified:** 4NY ਉਰਧ ਤਪੁ (ਪੁੱਠਾ ਲਟਕ ਕੇ) and ਤ੍ਰਿਕੁਟੀ (ਮੱਥੇ ਦੀ ਤਿਊੜੀ / ਅੰਦਰ ਦੀ ਖਿੱਝ), both named as local readings and explicitly not swapped for an imagined anatomical centre; 4NY ਜੀਵਤੁ ਮਰੈ as continuing worldly labour while turning from vice; 7YR ਨੀਦ read as ਸ਼ਾਂਤੀ, not literal sleep; 7YR ਸਹਜਿ / ਸੁਭਾਇ distinguished per p.31 Pad Arth; L0F ਸਚੁ (ਯਥਾਰਥ) distinguished from ਸਚਿ (in the enduring Lord) per p.33, with the useful added guard that bani does not become true by anyone's approval; DDU ਬਖਸਿ vs ਬਖਸ, which reproduces Darpan's own note; RHL ਲਾਗਿ as mordant beside ਲਾਗਿ as ego's clinging, which is Darpan's double gloss at p.29 Pad Arth and is correctly presented as a close reading checked against it.
- **Metaphor boundaries held without flattening the religious content:** the ਘਰ of RHL read as ਗ੍ਰਿਹਸਤ and the ਘਰ of ZVY read as ਹਿਰਦਾ — a real distinction in Darpan across pages 29 and 30, correctly differentiated rather than harmonised; WBF's crow in the empty house; 5LB's drowning without water; GXW's ਦੋਹਾਗਣਿ imagery kept as analogy for the seeker with the ਮਨਮੁਖ ਕਰਮ target named first; 7YR's eighty-four-lakh cycle retained as traditional transmigration language.
- **Real differences of depth.** Across all 60 sections the three levels do distinct work: Simple paraphrases the assigned rows, Detailed does clause- and particle-level analysis (ਤਾ…ਜਾ, ਜੇਹਾ…ਤੇਹੋ, ਵਸੈ…ਤਾ, first-person ਹਉ/ਜਾਉ/ਲਗਾ/ਚਲਾ, the verbal ਰਹਾਉ against the refrain marker), and Deep Study handles attribution, metaphor limits and interpretive restraint. This is not padding.
- **Locator discipline.** Commentary links, inspection timestamps and shabad-ending counters (4.8.41 … 4.19.52) match the sources; the Ang/webpage asymmetry is stated per group rather than smoothed over; 7YR's Deep Study note that "page location is a source locator, not a new composition boundary" is correct as checked against page 31.

I found no instance of the original being altered, no reflection presented as Gurbani, no invented commentator disagreement, and no claim that Darpan says something it does not — the five material findings above are divergences *from* Darpan or internal inconsistencies, not fabricated attributions.

---

## 6. Status

- Independent editorial review: **PENDING** (this is a model first review, not qualified approval)
- Qualified Gurbani review: **PENDING**
- Qualified Punjabi review: **PENDING**
- Rights review: **PENDING**
- Publication: **false**

Recommended disposition: return to the author for the five material items (M1–M5) and the twelve minor precision items (P1–P12); S1–S5 are the author's call. Nothing in this cohort admits a runtime lesson, and no gate should move on the strength of this review alone.
