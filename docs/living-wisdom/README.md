# Living Wisdom foundation

Built on 5 December 2026 for GLP-001, following the founder's instruction:

> I agree let's build this. Once the foundation is built we will hand it over to Claude.

## What is working

The foundation is a guided route from an everyday question into the existing
library. It adds eight static pages under `psychology/living-wisdom/`:

| Page | Purpose |
| --- | --- |
| `index.html` | Four starting situations and a short explanation of the learning approach |
| `anger-and-repair.html` | Observation, interpretation, a clear opening and a possible next step |
| `thinking-in-circles.html` | Known information, uncertainty, useful questions and available action |
| `values-into-action.html` | Qualities of action, desired outcomes, limits and a realistic commitment |
| `learn-and-remember.html` | Recall, correction, a new example and later review |
| `curriculum.html` | Five pillars, twelve development areas and six life-stage contexts |
| `sources.html` | Five inspected sources, access scope, limits and attribution |
| `method.html` | How the journeys work, privacy and the separation of source checking from review |

Each journey has an original fictional example, five learning steps, an optional
practice, a question with a keyboard-accessible explanation, a next-action prompt,
scope notes and links to deeper existing lessons. New psychological teaching is
English, consistent with the current Mind workstream. Existing Punjabi assets
remain available through their original rooms.

The twelve areas are life stages; relationships; consciousness; thinking; Living
Wisdom; children and families; the art of living; mind and body; learning labs;
reflection; Gurbani study skills; and learning how to learn. Their records distinguish
existing teaching, the first guided journeys, and work still planned. The child
curriculum and consciousness curriculum are not represented as finished courses.

## How it fits the existing app

Base: `bf47bb56cc9272b03c7cb0b02cb640af2bb01e41`, the World Wisdom branch in PR #105,
which is itself stacked on Thoughtology PR #103. The current branch is
`feature/living-wisdom-foundation-20261205`.

There is one new generated doorway after the hero on
`psychology/start-anywhere/index.html`. Its removal recovers the exact inherited
page bytes. All 125 existing questions and 635 route links remain.

`tools/learning-modules.json` owns the exact new inventory. The eight pages join
the existing script-free page checks and preview list. Nine runtime assets
(eight HTML pages and one stylesheet) enter the candidate worker; the three
source JSON inputs do not. The new candidate worker version is
`0.42-living-wisdom-foundation-20261205-2`, with 1,202 total assets.

World Wisdom remains a separate draft integration. Its pages exist in this branch
but are deliberately outside the device-preview package. The new journeys link
only to available destinations; connecting World Wisdom is explicit continuation
work in the handoff. The builder checks the packager's inclusion policy as well as
file and anchor existence.

This is a draft branch checkpoint. It has not been merged or deployed. Adding
files to a candidate worker is not publication of those files to the family site.
The new pages reuse the existing reflection room and its tab-only writing with
explicit download controls. They add no account, tracking, input collection,
browser storage, reminder or scheduling mechanism.

## Authoring ownership

`psychology/living-wisdom/content/foundation.json` holds the map, development
criteria and responsible workstream. `journeys.json` holds the original teaching.
`sources.json` records source witnesses for the new explanations. Deeper linked
lessons retain their own source registries; the foundation does not copy their
quotation corpus or replace canonical scripture identities.

`tools/build-life-journeys.py` is the only writer of these HTML pages. It validates
record shapes, references, routes and anchors, source status, rights scope and
pending independent review. It escapes prose and uses native HTML `details` for
answers. A source being checked never marks a lesson or release approved.

No scriptural text, attributed quotation, copyrighted worksheet or book chapter
is copied into this layer. Connections lead to the original room. New authors,
books, traditions and practices should continue using their owning registries.

## Verification

The focused content, integration, script-integrity, preservation and existing
content and device-packaging suites passed 105 tests in total. Eight browser scenarios passed in
Chromium 151 on the founder's Mac, using an isolated checkout and synthetic
browser state. They cover the working doorway, keyboard disclosure, all eight
pages at 320/390/768/1280 pixels in both appearances, large text, all 86 internal
destinations and anchors, JavaScript-disabled reading and candidate offline use.

The final UI wording was rechecked with the new content tests, shared registry
and script-integrity suites, and the complete new browser suite. The browser
test's local server path was normalized after an initial test-harness failure;
no product assertion was removed.

The first GitHub packaging run caught three premature links into World Wisdom.
They were deferred without broadening the package, and a regression now rejects
an existing but unpackaged destination. All seven device-packaging tests, the
twelve foundation tests, twenty-six shared registry/script checks and eight
browser scenarios passed after the correction. The preview validator is unchanged.

An independent model reviewer inspected all four journeys and the implementation,
ran the new content tests and shared registry tests, and found no remaining blocker
for this draft checkpoint. This is not qualified clinical, Sikh-specialist or
publication approval. Physical iPhone, Safari and screen-reader speech acceptance
remain outstanding.

Evidence: `evidence/living-wisdom/verification.json`,
`evidence/living-wisdom/independent-review.md`, and `evidence/living-wisdom/browser/`.

## Reproduce the checks

Run from the repository root with full ancestry available for preservation tests:

```sh
python3 -B tools/build-life-journeys.py --check
python3 -B tests/life-journeys.py
python3 -B tools/build-start-anywhere.py --check
node --test tests/learning-modules.mjs tests/library-script-integrity.mjs
node --test tests/mind-integration-preservation.mjs tests/mind-ideas.mjs tests/wisdom.mjs
python3 -B tests/preview-package.py
node tests/life-journeys-browser.mjs
```

The script-integrity checks use the pinned dependencies in `tools/script-integrity/`.
The browser checks use Playwright and Chromium. Their evidence must be described
as desktop browser simulation, even when the host is a Mac.

## Combined branch update (5 December 2026, Claude)

On the combined wisdom branch (`claude/wisdom-integration-20261205`, draft PR #107):

- Three relationship journeys added, following the handoff's first priority: **Raising a subject you have been avoiding** (raising a hard subject and listening without assuming agreement), **Repairing after you got it wrong** (apology without demanding forgiveness, with a parent–teenager example written for adults), and **When family expectations pull in different directions** (generational expectations and boundaries, with one clearly fictional diaspora family). Seven journeys in all; the relationships area is now marked as having first journeys.
- Four new checked sources: the Gottman Institute on soft start-up, Ohio State's release on Lewicki, Polin and Lount's apology experiments, the Greater Good Science Center's definition of forgiveness, and Lui's 2015 meta-analysis of intergenerational cultural conflict (PubMed abstract). Each records what it cannot show.
- World Wisdom is now delivered with the app, so journeys link into it and into the Wisdom Traditions courses. The unshipped-destination test now uses a repository test page.
- Every journey keeps the ordinary-conflict versus coercion boundary; the new ones also link to the library's help page.

Next, in order: boundaries at work and in friendship, repair after a long silence, and adult-facing repair with young children; then the thinking area (evidence, bias, uncertainty).

### Later the same day: the Gurmat guide and four more journeys

- **Gurmat guide reconciled.** ChatGPT's bilingual Gurmat guide from PR #106 (`bbebb01`: twenty English and Punjabi pages, `gurmat.css`, its content, docs and evidence) is merged into the combined branch without changing a Gurbani-lane byte. Its builder still regenerates the guide and its output hashes; its own source, technical and browser checks pass here. Gurbani wording, passage bindings and Punjabi review remain with the Gurbani lane.
- **Preservation test rewritten, not weakened.** The old byte-for-byte comparison against `93918b3` cannot hold once journeys are added, so `tests/learning-modules.mjs` now proves that every Living Wisdom file #106 changed arrives here exactly as #106 left it, and that `bbebb01` is an ancestor of the combined branch.
- **Four journeys added, eleven in all:** **Receiving a correction without becoming defensive** (Kluger and DeNisi 1996; Epton and colleagues 2015; Leary and colleagues 2017; links to the Gurmat guide's lesson on the mind and haumai as a related spiritual study, not a source), **Saying no at work and with friends** (WHO ICD-11 burn-out page; Givi and Kirk 2024), **Reaching out after a long silence** (Liu and colleagues 2023; Kardas, Kumar and Epley 2022), and **After you lose your temper with a young child**, written for parents and carers (AAP 2018 policy statement on discipline; Tronick and Cohn 1989). Each source record says what the source cannot show; every source here was read at abstract or web-page level.
- **Boundaries kept separate.** A no-contact request is respected; retaliation, harassment and control at work are routed to support; hitting, badly frightening a child or fearing you might hurt one is routed to the child's doctor, parenting support or emergency services, not to a better apology.
- **Known gap.** The library's help page gives general urgent guidance only. A reviewed, region-aware child-safety entry is recorded as next work in the curriculum map rather than improvised here.

Next, in order: talking with an ageing parent about care; friendship changes after marriage, parenthood or a move; sibling conflict and co-parenting conversations for parents; then the thinking area (evidence, bias, uncertainty).

For continuation, read `CLAUDE_HANDOFF.md` in this directory.

### Evening of 5 December: structure review and later-life journeys

- **Structure review of the first twelve journeys.** Every journey has five teaching steps with one reflection prompt each, an original fictional example, an optional exercise of three or four steps, a check, a next-time prompt, two scope notes and at least five links into the existing catalog; every source cited by a journey is used by at least one of its steps. One inconsistency was fixed: *Reaching out after a long silence* had a shorter time estimate than journeys of similar length. The shared structure is kept for new journeys. The *After a slip* journey (twelfth) is described in `evidence/living-wisdom/integration-2026-12-05/README.md`.
- **Talking with an ageing parent about care** (thirteenth journey). It separates an urgent change from a worry, opens by asking what matters to the parent, introduces advance care planning, shares the work of caring with the parent at the table, and expects more than one conversation. Sources: National Institute on Aging pages on noticing when an older adult needs help, on advance directives (read in search excerpts; the full page would not open from the workspace, and the source record says so) and on sharing caregiving; Detering and colleagues' 2010 randomised trial of facilitated advance care planning (full text); Sörensen, Pinquart and Duberstein's 2002 meta-analysis of caregiver interventions (abstract); and the WHO fact sheet on abuse of older people.
- **Boundaries.** A parent who can make decisions keeps the right to make them; capacity is for clinicians, not a family argument. Suspected abuse, neglect or financial exploitation of an older person is routed to doctors, adult protection services or the police and is never presented as a family disagreement. Legal documents differ between countries and states. Caring is not described as a measure of love, duty or faith. The link to the Gurmat guide's *Seva, Sangat and shared life* is labelled as a related spiritual study written in the Gurbani workstream, not a source.
- **When someone you love starts drinking or using again** (fourteenth journey), written for family members, alongside *After a slip*, which is written for the person who slipped. Safety comes first (falling tolerance, opioids with alcohol or sedatives, naloxone at home, violence); a return to use is framed as part of a chronic illness rather than the end of recovery (McLellan and colleagues, JAMA 2000, abstract); calm, specific requests at a sober moment draw on community reinforcement and family training (Roozen and colleagues' 2010 meta-analysis, abstract; Meyers, Roozen and Smith's 2011 review, full text), with the stated limit that those trials involved loved ones refusing treatment; limits are set on one's own actions; and family members are pointed to support for themselves (Timko and colleagues' 2016 Al-Anon newcomer study, abstract, described as observational). The fictional family is deliberately not Punjabi, because the recovery room's examples already are, and addiction should not read as one community's story.
- **Friendship after marriage, a baby or a move** (fifteenth journey). Friendships thinning at transitions is presented as common (Wrzus and colleagues' 2013 meta-analysis; Kalmijn 2012, using only the abstract's findings on parenthood because its sentence on marriage is cut off in the record read), contact is fitted to the stage of life (Roberts and Dunbar 2015, full text), and new local friendships are given time (Hall's hours estimates, from the University of Kansas release because the journal page would not open). The scope notes allow friendships that involved control or harm to fade, flag a partner who cuts someone off from friends, and point lasting low mood, including after a birth, to a doctor, midwife or health visitor.
- **Connection titles corrected.** Twelve links in earlier journeys used titles that no longer matched their destination (for example the naloxone page, which the Thoughtology session retitled *Naloxone: responding to an opioid overdose*). They now use the destination's own title; shortened titles that are an exact prefix were kept.

Next, in order: a journey on supporting someone through grief; sibling conflict and co-parenting conversations for parents; then the thinking area (evidence, bias, uncertainty).

### Corrections from ChatGPT's checkpoint D review (5 December 2026)

Review: GLP-001 — Checkpoint D ownership and priority Living Wisdom review (ChatGPT), in the Project Archive. This session is the Living Wisdom owner and the designated integrator for PR107. New journeys are on hold while review is under way.

- **Emergency panel.** The builder now accepts one optional safety panel per journey, shown before the example and never collapsed. *After a slip* and *When someone you love starts drinking or using again* carry identical overdose steps, aligned with the recovery room's naloxone lesson and sourced to three CDC pages (signs; call 911 and give naloxone as the pack directs, no training needed for nasal spray; wait two to three minutes before another dose; side and stay; naloxone reverses only the opioid part and wears off). *After you lose your temper with a young child* has a panel for a caregiver afraid of hurting a child, linking to the new child-safety section. A test checks that the two recovery panels are identical and come before the example.
- **Journey 11:** a pause only when the child is safe and supervised, no required breathing technique; the child names their own feelings; no request for comfort, forgiveness or contact; "this example is not a validated intervention"; a fair limit stays and an unfair one is changed; apology is not enough for repeated frightening behaviour or harm.
- **Journey 12:** withdrawal risk explained by dependence, earlier withdrawals, illness, age and other substances (ASAM guideline, read in search excerpts only); contact the treating clinician today or as soon as possible; no medicine changes without medical advice; the relapse-prevention model labelled as a model; the Cochrane finding limited to adults with alcohol use disorder and structured twelve-step facilitation at twelve months; disclosure optional and safety-aware.
- **Journey 13:** urgent signs separated from those needing a prompt check (the fictional fall now needs a doctor); decision-making ability is decision-specific and can change, and age, disability, communication difficulty or disagreement do not by themselves remove it; advance directives and proxies depend on the decision, the document and local law; relatives need not give hands-on care; consent before sharing health or money details; suspected abuse goes to emergency services or adult protection, not a family meeting; the Detering trial supports facilitated planning, not every informal conversation.
- **Journey 14:** the same emergency panel; naloxone kept where adults can reach it and young children cannot; no delay to identify the substance; a return to use is a reason to contact the treatment team, with prescribed medicine unchanged without the prescriber; the family-training trials described as untested in this situation; limits never remove food, shelter, medicine, naloxone or medical help; no child watches over an adult.
- **Journey 15:** network findings described as averages that cannot explain one friendship; Roberts and Dunbar described as a small school-leaver cohort with associations, not rules for men and women; both people must want contact; Hall's hours removed from the teaching in favour of the qualitative finding, and the source record now names the journal article and says it was not opened here.
- **Child-safety help section (P0).** The shared help page (built by `tools/build-mind-science.py`) gains one bilingual section, `#child-safety`: immediate danger to 911; a caregiver who fears hurting a child; United States contacts checked on 5 December 2026 against the Child Welfare Information Gateway and Childhelp (Childhelp call or text, described as support and referral, not an emergency service; state reporting lines via the Gateway's list); privacy rules vary by service; words for children and teenagers; a manual choice of "Another country" that lists no unverified numbers. Every relationship and family journey links to it from its scope notes. The two help pages are declared exactly in the preservation gates, and a test proves that removing the section gives back the earlier page byte for byte. Clinical cross-review and fluent Punjabi review are still needed.
