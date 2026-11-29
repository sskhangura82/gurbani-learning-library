# Psychology Room — deeper AA and book study

## Authorized purpose

After trying the first room, the founder asked for the AA material to cover every core concept and for fuller psychology-book and personality-disorder teaching, especially The Body Keeps the Score. This expansion starts from source `558327dfe0d74a2aa3583038d10bcbe8e0d8f75e`, whose application runtime was published as isolated QA commit `3c7191649319d727cf6266533ad0b4cf56700a70`.

The work stays in the separate preview. Existing scripture, saved-learning code, private ciphertext, original room content JSON and the three older psychology studies are preserved. The first delivery and its reviews remain historical records; this document describes the later expansion.

## Closed content scope

The room grows from 61 to **158 original bilingual lessons**. Every added lesson has distinct Simple, More detail and Deeper study bodies, an original fictional example, voluntary reflection, limits, sources and related lessons. The original 61 lesson records remain byte-identical.

| Addition | Lessons | Required coverage |
|---|---:|---|
| AA expansion | 48 | Every Tradition (12); every Concept for World Service (12); Doctor’s Opinion and eleven core Big Book chapter topics (12); practical recovery topics (12) |
| Book/author expansion | 31 | All twenty chapter topics of The Body Keeps the Score; six Brené Brown books; five Jung topic studies |
| Personality/book expansion | 18 | Twelve deeper personality, assessment and treatment topics; six relevant book guides |

The six new study paths are deliberately explicit:

| Path | Lessons | Organization |
|---|---:|---|
| AA | 65 | Foundations; twelve Steps; daily practice and support; Big Book topic companions; twelve Traditions; twelve service Concepts |
| The Body Keeps the Score | 21 | Original overview plus twenty chapter-topic companions, grouped in the verified five-part sequence |
| Personality, relationships and care | 23 | Foundations and assessment; all ten familiar diagnostic categories; care, relationships and therapeutic models |
| Brené Brown | 7 | Original author introduction plus six separate book guides |
| Jung | 6 | Original introduction plus persona/shadow, complexes/projection, individuation, archetypes/dreams and types/limits |
| Therapy, relationships and meaning | 12 | Accessible books, broader approaches to change and professional manuals, with intended audiences distinguished |

All 97 additions belong to one primary study path. The other existing mind, trauma and everyday-theme lessons remain available through their areas, the directory, search and related links. The source-linked glossary expands to 40 terms.

## Editorial design

AA’s three numbered frameworks serve different purposes: Steps concern personal recovery, Traditions concern the fellowship, and Concepts concern its service structure. This distinction is visible in the path and each lesson. The core map includes the complete numbered sets; it does not claim that a finite room reproduces every publication or every possible AA interpretation.

The Big Book pages are original topic companions to the Doctor’s Opinion and eleven core chapters. Historical language and case narratives are identified as such. Current clinical guidance governs medical claims. The lessons preserve choice, safe amends, medication boundaries and access to professional or other recovery support.

The Body Keeps the Score companions follow the 20-chapter structure verified in the authorized publisher preview of the 2015 paperback. They teach the chapter topics through original explanation and independent clinical sources. They do not reconstruct uninspected chapters or claim that the author’s entire book was read. Source notes record the actual publisher descriptions, contents, excerpts, guidelines or research inspected. The book’s framing, current evidence and original reflection remain distinct.

The personality path teaches traits, severity, self/interpersonal functioning, assessment, formulation, differential diagnosis, course and treatment models. It does not provide a diagnostic questionnaire or a method to label relatives. CBT, schema therapy, DBT and mentalization are explained as distinct approaches. Professional manuals are clearly identified and their licensed worksheets are not reproduced.

Clinical and idiomatic Punjabi review remain pending. New writing is labelled an AI-assisted editorial draft. Software tests, source inspection and independent model review are separate kinds of evidence.

## Implementation

- Canonical additions: `psychology/content/recovery-expanded.json`, `books-expanded.json`, `personality-expanded.json`.
- Path definitions: `psychology/content/pathways.json`; six fixed path IDs and complete lesson sequences.
- Closed inventory: `tools/psychology-inventory.mjs`, with the original 61 and each expansion set enumerated separately.
- Static renderer: `tools/build-psychology-room.py`; generates bilingual path directories and previous/next navigation for 134 guided lessons. Reading and path navigation work without JavaScript.
- The reflection controls and data behavior are preserved. Reading links now carry the selected depth through the study path in the URL. No accounts, progress scores, persistent tracking or remote conversations are added.
- Expected totals: 352 generated room HTML routes, 379 source HTML pages, 492 source cached assets; 382 packaged HTML pages and 501 packaged cached assets.

The public cache contains static teaching pages only. The clinical and book source JSON files are authoring inputs, not personal records. Personal reflection remains in the open tab until explicitly downloaded.

## Verification scope

The room tests require all 158 lesson IDs, substantive bilingual bodies, exact formal AA sequences, all twenty chapter-topic IDs in their correct groups, the six Brown guides, all ten disorder introductions and every expansion lesson’s path membership. The existing generator, link, script/CSP, cache and preservation checks remain required.

The browser suite adds actual path traversal, chapter-to-chapter reading, language/depth continuity, long Punjabi titles and no-JavaScript path access. The final package and live site must be checked separately. Actual review and publication outcomes belong in the expansion delivery record; this design document does not predeclare those outcomes.

The QA9 packager initially pins predecessor `3c7191649319d727cf6266533ad0b4cf56700a70`. If another authorized task changes that preview, inspect and integrate its changes before updating this pin. No force push or reset of shared runtime is authorized.
