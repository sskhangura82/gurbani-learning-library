# Independent Claude review

Frozen input SHA-256: `2a27d720f7d1644ab1532e4c6886a2699499c6aee1d7e801643833554cf36384`. This review is preserved in full. The author response and any subsequent corrections are recorded separately.

Write is disabled in this session, so I could not create the plan file; the complete review follows here.

---

# Independent review — `books-course.json` (24-unit books course)

## Scope actually reviewed

- **`books-english-audit.md`, in full** (4,985 lines): the course header, all **104** source-access records, and all **24** units including every section, case study, misconception, exercise, check, integration, further-study and reference-link field.
- **`coverage.md`, in full**, cross-checked against the audit (unit inventory, section counts, chapter map, part boundaries, evidence/access table).
- **`books-course.json`**: targeted reads and pattern searches — source-record count, bilingual structure, orientation/prerequisites, and ~20 safety-critical or high-stakes bilingual field pairs (exercise `limits`, memory misconceptions, trial quantities, EMDR/yoga/breathing prohibition, Herman/Bamelis/neurofeedback passages), plus Gurmukhi typography scans.

**Not done, and not claimed:** no network, so no URL, abstract, page-image or ISBN-registry was opened; no source book or chapter was read; no PDF locator or recommendation number was confirmed; the SHA-256 and byte count were not recomputed (no shell). I treated every catalog, interview, transcript and abstract record as exactly the access it declares. I do not claim Punjabi fluency — Punjabi checks were targeted meaning-preservation checks on negations, quantities and prohibitions.

## Verdict

**There are no definite blockers.** I found no material factual or clinical error, no unsafe exercise, no unsupported causal or treatment claim, no republished chapter or retold book story, and no reproduced worksheet, inventory or scoring key. Two findings are access-disclosure overreaches that should be corrected before publication, and five are substantive content or precision improvements; the rest are minor.

The draft's governing discipline — separating event / reaction / diagnosis / formulation, and model / mechanism / outcome / guideline — is applied consistently and correctly across all 24 units, in both the teaching and the metadata.

---

## Should-fix concerns

### 1. `bk-brown-daring` → `coverage[0].note` claims access no ledger record supports

The note (en and pa) reads: "Author overview, **authorized opening passages** and selected interview/transcript material were inspected." No source record declares excerpt access for *Daring Greatly*. Its three records are `bc-bx-brown-daring` ("Author book description inspected"), `bc-bx-brown-vulnerability` (TED interview transcript) and `bc-bx-brown-armor` (podcast transcript). Compare `bk-brown-gifts`, properly backed by `bc-bx-brown-compassion` (Hazelden authorized excerpt), and `bk-brown-belonging`, backed by `bc-bx-brown-presence`. This is the only place in the file where a coverage note overstates the ledger.

**Correction:** "Author overview and selected published interview/transcript material were inspected. Full book and audio were not reviewed; the cases and decision method here are original." In Punjabi, drop "ਅਧਿਕਾਰਤ ਸ਼ੁਰੂਆਤ".

### 2. `bk-trauma-10-concept-2` attributes limitations to an uninspected section

"**The authors identified** the small sample, absence of a sham comparison and short follow-up as limitations" is a claim about the paper's discussion/limitations text. `bc-bx-neurofeedback-paper` declares only "abstract, results summary and selected scientific-background passages inspected." The limitations named are correct design facts, so the substance is sound; the attribution exceeds declared access.

**Correction:** either extend the access note to include the limitations section (only if it was in fact inspected), or reword to "The design has clear limits: a small sample, no sham comparison and short follow-up." Mirror in Punjabi, where the same attribution appears ("ਲੇਖਕਾਂ ਨੇ … ਹੱਦਾਂ ਦੱਸੀਆਂ").

### 3. `bk-jung-individuation-types-concept-4` imports MBTI vocabulary into Jung's typology

"The typology distinguishes thinking and feeling as **judging** functions, and sensation and intuition as **perceiving** functions." Jung's own terms are *rational* (thinking, feeling) and *irrational* (sensation, intuition). Judging/perceiving is instrument vocabulary, and in the MBTI J/P is a separate fourth dichotomy about which function is extraverted — not a label for the two pairs. This matters because the unit's own objective is to distinguish Jung's historical typology from modern assessment, and `concept-5` draws exactly that boundary.

**Correction:** use Jung's terms and add a half-sentence noting that judging/perceiving belongs to the later instrument, not to the 1921 typology. Everything else in the four Jung units was accurate, including the ego/Self framing, feeling-as-valuation, and the explicit refusal to adopt the IAAP pages' metaphysical, gendered and inherited-development claims.

### 4. Missing critical handles for the book's own neurobiological models (`bk-trauma-02`, `bk-trauma-03`)

Searching both files returns **zero** occurrences of polyvagal, vagal, vagus, Porges, ventral or dorsal. The course teaches excellent generic research literacy about brain claims (`bk-trauma-02-concept-4`, `concept-5`) but never equips the learner for the two mechanistic frameworks they will actually meet in anchors 3–6 — the polyvagal account and the smoke-detector/watchtower brain metaphors. The absence is defensible as caution (no contested mechanism is asserted anywhere, which is a real strength), but it leaves the units' purpose — supporting critical reading of the assigned chapters — under-served at precisely the point of highest risk, since polyvagal claims are the most heavily repeated and most contested material a reader will encounter.

**Correction that stays inside declared access** (do not assert what the unread chapters contain): add a conditional prompt to `bk-trauma-02-concept-4` or its `furtherStudy`, and to `bk-trauma-03-concept-6`: "If a chapter introduces a named neurophysiological theory or a brain metaphor, record what it claims, what evidence is offered, whether it is presented as a model or as established fact, and what comparison would test it." This needs no new source and matches the method the units already teach.

### 5. `bk-trauma-08-concept-2` is too thin for its own objective; one source label overreaches

Objective 1 is "Describe EMDR as a complete clinical treatment rather than a single movement technique," but the text supplies only "preparation, work with selected memories and review with a trained clinician." A learner cannot meet that objective from it. Separately, "The **VA/DoD guideline overview** places EMDR alongside CPT and prolonged exposure" is cited to `bc-bx-va-psychotherapy`, a VA National Center for PTSD web overview; the only CPG access declared anywhere is `bc-va-cpg-2023`, limited to recommendations 24 and 27. The wording implies guideline-document access the file elsewhere scrupulously disclaims.

**Correction:** add one non-procedural sentence outlining the phased structure (history and assessment, preparation and stabilisation, work with target memories, reassessment across sessions) within `bc-bx-va-emdr`'s declared scope; and rename the source in-text to "the VA National Center for PTSD's overview of guideline-recommended psychotherapies."

### 6. `bk-trauma-01` objective 1 is taught only as a boundary

"Distinguish recognition from diagnosis and diagnosis from formulation" is the course's foundational objective, but the learner is never told, even in outline, what the recognised clinical description contains. The deliberate refusal to reproduce a diagnostic checklist is the right call for a family site; the cost is that "it does not meet PTSD criteria" remains an empty token through all ten trauma units.

**Correction:** 2–3 sentences in `bk-trauma-01-concept-1`, in prose and sourced to the already-inspected `bc-bx-nimh-ptsd`: the symptom domains (re-experiencing; avoidance; changes in thinking and mood; arousal and reactivity) plus duration and functional impairment, stated explicitly as a description that cannot be self-applied and is not a screening instrument.

### 7. No distress or help-seeking signpost anywhere in the file

The only crisis-adjacent text is the disclaimer "It is not a crisis-management protocol" (`bk-therapy-dbt-relationships` → `exercise.limits`). The course handles trauma, memories of childhood abuse, dissociation, and a trial conducted in a high-suicide-risk BPD population, on a family learning website. Units repeatedly and correctly route readers to qualified assessment, and no exercise induces distress — which is why this is not a blocker — but there is no statement that the material may surface personal distress and no route to urgent help.

**Correction:** confirm that room-level signposting exists outside this file (I can only see these three files). If it does not, add one orientation bullet in both languages: the content may raise personal distress, participation requires no disclosure, and urgent concerns should go to local emergency services or a clinician — kept jurisdiction-neutral, with no numbers.

---

## Minor fixes

8. **Section-ID convention breaks in two units.** `bk-therapy-mentalizing-change` uses `mental-states`, `curiosity-and-affect`, `ambivalence`, `four-tasks`, `listening-skills`, `different-purposes`; `bk-therapy-safety-meaning-compassion` uses `different-questions`, `herman-context`, `frankl-meaning`, `neff-compassion`, `compassion-and-action`, `learning-not-treatment`. The other 22 units use `<module-id>-concept-N`. Generic IDs risk DOM-anchor collisions on any combined page and make findings harder to address. Rename to the prefixed form.

9. **Three Punjabi typography defects** — a Gurmukhi character abutting a Latin year with no space:
 - `bk-therapy-mentalizing-change` → `readings` entry for `bc-root-mi-guidance`, `purpose.pa`: "ਦੀ2019"
 - `bk-therapy-safety-meaning-compassion` → `coverage[0].note.pa`: "ਦੇ1998"
 - `bk-therapy-safety-meaning-compassion` → section `herman-context`, `paragraphs.pa[0]`: "ਦਾ1998"

 These are the only such instances in the file. The validator described in `coverage.md` checks replacement characters and placeholders but not digit/Gurmukhi spacing; add a `[Gurmukhi][0-9]` / `[0-9][Gurmukhi]` rule. Note the pattern: items 8 and 9 both land in the two units that fall outside the earlier bounded peer check — that pass deserves a focused re-read.

10. **`bk-brown-rising` → `checks[0]`.** The answer states reckoning–rumble–revolution as "recognizing emotion, examining the attached story and integrating learning into action." That gloss is derived from an author/publisher description, not the book; a learner who has read the book may find it narrower than Brown's own usage. Mark it as the course's working gloss to be compared against the book's definitions.

11. **Character names reused across units** — Ravi (`bk-trauma-04`, `bk-therapy-dbt-relationships`), Mina (`bk-brown-rising`, `bk-therapy-mentalizing-change`), and the near-collisions Nisha / Isha / Esha. Trivial individually, mildly confusing across a 24-unit sequence.

12. **`minutes` (55, or 60 for the last two units) covers the on-page unit only**, not the two assigned book chapters. Label it as such so learners don't under-plan.

13. **Forward reference in `bk-jung-persona-shadow-concept-3`:** "Daler can report resentment accurately…" names the case-study character before the case study, which renders after the sections.

---

## Specific questions you asked

**Do the ten paired-chapter trauma units offer substantive independent learning, or repetitive caveats?** Substantive, and genuinely non-redundant. Each unit carries a distinct transferable skill: 01 the four-questions distinction plus falsifiable formulation; 02 cue–prediction–response, negative reinforcement, and what imaging measures; 03 interoception and the dissociation vocabulary plus consent in attention practices; 04 internal working models, repair on a feasible timescale, and the present-safety test; 05 relative vs absolute risk, confounding/measurement/selection, and DTD vs ICD-11 CPTSD; 06 source monitoring, confidence vs accuracy, leading questions, and the debriefing recommendation; 07 observable goals, multiple outcome domains, and writing purposes; 08 whole-treatment vs ingredient, trial appraisal, and comparator logic; 09 within-group vs between-group and non-significance vs equivalence; 10 feedback loops, waitlist limits, guideline-level judgement, and matching the measured outcome to the claim. That is a real escalating curriculum in research literacy, not ten restatements. Two honest observations: the register is heavily negational ("X is not Y") and would read better with more positive exposition, and the positive-content thinness is concentrated exactly where items 5 and 6 identify it.

**Attachment** (`bk-trauma-04`): correctly framed as expectations, not destiny or types; the reliable-second-teacher counterexample and the "safety is more than feeling reassured" section are genuinely good teaching; it explicitly refuses to prescribe more vulnerability under coercion. No misattribution.

**Memory** (`bk-trauma-06`): the strongest unit. Confidence/accuracy separation, source monitoring, leading-question demonstration, the NICE debriefing recommendation, and support-without-a-verdict are handled precisely and without either credulity or dismissal. Appropriately, no memory-recovery activity exists anywhere in the file.

**Somatic work** (`bk-trauma-03`, `bk-trauma-08`): "what 'the body keeps the score' can and cannot mean" is handled exactly right — a physiological response evidences a response, not a history. No body-scan, breathwork or grounding protocol is supplied, and the yoga discussion explicitly contains no breath-retention or breath-manipulation task, consistent with `coverage.md`.

**Polyvagal claims:** entirely absent — see item 4. Nothing unsupported is asserted; the gap is in critical preparation, not accuracy.

**EMDR** (`bk-trauma-08`): correctly described as a whole clinician-delivered trauma-focused psychotherapy, not bilateral stimulation; the "tapping video erases trauma" advertisement is dismantled well; no procedural instructions. Thin against its own objective — item 5.

**Neurofeedback** (`bk-trauma-10`): the 2016 trial is described accurately (52 adults, chronic PTSD, waitlist, usual treatment continuing, results favouring neurofeedback), the 2019 Figure 2 correction is correctly not called a retraction, and the 2023 VA/DoD insufficient-evidence judgement is kept at guideline level with date and target condition attached. EEG is explicitly not a readout of memory or character. One attribution fix — item 2.

**IFS** (`bk-trauma-09`): managers, firefighters and exiles are accurately described as model roles, not literal internal people or diagnoses; Self and self-leadership are explicitly framework claims translated into observable questions; the 2026 PARTS abstract is reported correctly (60 participants, active control, both groups improved, no significant between-group difference, better attendance and satisfaction) and used to teach the acceptance / superiority / equivalence distinction rather than to claim efficacy. Compassion-for-an-impulse is explicitly separated from permission to act. Exemplary handling.

**Yoga** (`bk-trauma-08`): the 2014 trial is accurately scoped (64 women, chronic treatment-resistant PTSD, trauma-informed yoga vs supportive health education, favourable on some PTSD outcomes), explicitly not generalised to "every practice called yoga," and no "release" mechanism is inferred. The integration line declines to recast yoga as Sikh practice.

**Communal action** (`bk-trauma-10`): the participation-vs-treatment distinction is the unit's best content — enjoyment, expression and companionship are defended as legitimate chosen goals, and the "rewiring trauma" theatre advertisement is correctly shown to merge three different outcome claims.

**Future choices / the epilogue:** handled with the right discipline. The reading task assigns "Epilogue: Choices to Be Made" at p. 349 with heading and location only verified, and the prompt asks the reader to pick a claim in their own copy and separate evidence, value judgement and practical proposal — it never presumes the epilogue's argument. This is the correct pattern for an unread assignment.

**Oversimplification of Brown's frameworks:** adequately controlled. The four *Dare to Lead* skill sets, BRAVING's seven elements, reckoning–rumble–revolution and the stress/overwhelm and shame/guilt distinctions are all paraphrased accurately with original glosses, labelled as author-framework terms, and explicitly separated from efficacy evidence; `bk-brown-gifts-concept-6` is a clear-eyed account of what grounded theory can and cannot establish. The residual risk is structural and disclosed: six units teach Brown mainly from author/publisher descriptions and transcripts, so the books' actual substance (the ten guideposts, the armoury chapter, the 87-entry map) is never taught — only applied around. Item 10 is the one place that risk surfaces in a graded answer.

**Conflation of Jungian interpretation with empirical finding:** very well managed, and one of the draft's strengths. Archetypes are kept as proposals with the inherited-vs-developmental debate flagged as *debate, not confirmation*; compensation and amplification are labelled proposals; a delayed word-association response is said to establish only that the response was delayed; projection is "an attribution, not a verdict"; the circular move whereby agreement proves insight and disagreement proves denial is named and rejected; the AA connection is confined to the 1961 correspondence with four explicit non-implications. The only precision defect is item 3.

**Copyright-sensitive copying or substitute reconstruction:** none found. No chapter prose, no book case narratives, no illustrations, no worksheets, no inventory items or scoring keys, no reproduced table of contents (the TBKTS map uses original topic titles). All 22+ worked cases are original fictional scenarios in ordinary settings. The only verbatim copyrighted string is the single heading "Epilogue: Choices to Be Made," quoted to locate an assigned reading — ordinary citation practice, and explicitly disclosed in both `coverage.md` and `bc-bx-tbks-contents`. Naming framework terminology (BRAVING's seven words, IFS role names, schema coping styles, MI's four processes and OARS, Herman's three phases, Neff's three components) is standard educational practice and is paraphrased rather than copied.

**High-stakes bilingual target checks** (not a fluency judgement): the Punjabi faithfully carries the safety-critical content I sampled, including the negations, which are the part most likely to be lost. Examples: orientation bullet 4 preserves the prohibition on exposure, memory-searching, re-enactment, diagnosis and treatment with the negation intact ("…ਨਾ ਕਰੋ"); `bk-trauma-08` exercise limits render "No EMDR, yoga or breathing procedure is taught or required here" correctly; `bk-trauma-06` limits render the memory-recovery prohibition correctly; the quantities and qualifiers survive in the research passages (52 and waitlist, "correction not retraction," 323 Dutch participants and the interview-vs-self-report divergence, the ACE study's observational design and "not a diagnostic score or exact forecast"). Three spacing defects only — item 9.

## What I was able to verify positively

- **104 source records** in the JSON, matching `coverage.md`; every one of the 104 IDs is referenced by at least one unit section or reading (no orphan records), and every section/reading source ID I checked resolves to a ledger entry.
- **Section counts** for all 24 units match the `coverage.md` inventory table exactly; every unit has ≥3 answered checks with rationales, ≥2 misconceptions, a worked fictional case with analysis and a transfer question, an exercise with explicit limits, and an integration note.
- **Prerequisite graph** is acyclic and every prerequisite names an existing module ID.
- **Chapter map:** the five part boundaries stated in `coverage.md` (I: 1–3, II: 4–6, III: 7–10, IV: 11–12, V: 13–20) match the published structure of the 2015 Penguin edition as I know it, and the ten pairings align correctly with the actual subject of each chapter pair — veterans/history, neuroscience and survival anatomy, body–brain and loss of self, attachment and the costs of neglect, love and developmental trauma, traumatic memory and remembering, owning the self and language, EMDR and yoga, self-leadership (IFS) and structures (PBSP), neurofeedback and communal rhythms/theatre. This is independent corroboration of the map, from my own knowledge of the published structure; I did not inspect the book.
- **All 15 ISBN-13s in the ledger pass check-digit validation** (TBKTS 9780143127741; DBT manual 9781462556359 and handouts 9781462556342; Beck et al. 9781462525812; Manning 9781593856076; Bateman/Fonagy 9780199680375; Young/Klosko 9780452272040; Schema Therapy 9781593853723; Mind Over Mood 9781462520428; MI 4e 9781462552795; Herman 9780465098736; Man and His Symbols 9780593499993; CW 9.1 9780691018331; CW 7 9780691017822; CW 2 9780691259369). This rules out transposition typos; it does **not** confirm that any ISBN maps to the stated title or edition.
- **Exercise safety:** every one of the 24 exercises is optional, fictional or low-stakes, and carries a `limits` field. Across the whole file nothing instructs a reader to conduct exposure, memory recovery, enactment, touch, breath manipulation, diagnostic assessment, crisis management or treatment on themselves or anyone else — consistent with `coverage.md`'s claim, which I was able to confirm within the file.

## Limits requiring qualified human acceptance

- **Clinical:** qualified clinical sign-off is still needed, particularly `bk-trauma-03`, `-05`, `-06`, `-08`, `-09`, `-10` and the four therapy units. My review is not clinical approval.
- **Punjabi:** fluent review of all 24 units is still needed. I target-checked meaning preservation on safety-critical negations, quantities and prohibitions only.
- **Locators and bibliographic facts I could not open** (no network): NICE NG116 "Recommendation 1.6.5"; VA/DoD 2023 "recommendations 24 and 27"; the epilogue at printed p. 349 and preview `pPageID=17`; the Roesler report's "299 pages / PDF page 102"; `bc-linehan-preface-selected` "pp. 1–2 of a 22-page sample"; the "506-page" Beck et al.; the existence and ISBNs of the 2025 DBT Revised Edition; and the deliberately unresolved CW 2 translator metadata (correctly left unresolved and not repeated). A wrong recommendation number or ISBN would send a learner to the wrong text, so these warrant a human pass against the live sources.
- **Integrity values:** the SHA-256 and the 845,307-byte count were not recomputed — no shell was available. Treat them as unverified in this review.
