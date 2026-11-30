# Mind Room — reviewer curriculum crosswalk

**Inventory checked: 29 November 2026 (Pacific).** The assembled curriculum is organised as **eight connected study paths with 178 learning units**: **70 inherited units plus 108 additions**. English and Punjabi versions are two presentations of each unit, not two units. These are curriculum and coverage counts, not a statement that deployment, clinical approval or a final Claude release review has occurred.

## The eight study paths

| Study path | Units | Relationship to the rest of the room |
|---|---:|---|
| **AA core study** — inherited `aa-core-course` | **26** | The core Big Book teaching route, an individual unit for each Step, family/work/service applications, spiritual experience, Traditions, Concepts and the Joe and Charlie study companion. Connects recovery language with addiction science, responsibility, shame and relationships. |
| **Clinical psychology foundations** — inherited `clinical-foundations` | **20** | The therapist-facing educational spine: professions and education, research, statistics and measurement, biology, learning, development, culture, differential assessment, formulation, therapeutic relationships, therapy models, ethics, risk/referral and supervision. The new science and condition units deepen this spine; it is educational study, not a professional qualification. |
| **Books in depth** — inherited `books-course` | **24** | Ten sustained *The Body Keeps the Score* units, six Brené Brown units, four Jung units and four units connecting clinical books and approaches. Provides the existing trauma, author and therapy-model study routes. |
| **Brain, body and mind: foundations** — new `brain-body` | **29** | Nervous-system organisation, signals, networks, cognition, regulation, trauma and addiction. Its final six units cover heritability, DNA studies, epigenetics, addiction, other conditions, and insight/agency; those six are already included in 29. |
| **Body systems, development and mental health** — new `brain-body-deeper` | **16** | Chemical signalling, medicines, immunity, gut–brain communication, hormones, sleep, pain and lifespan development, with connections to clinical and book claims. |
| **Personality: traits, change and difficulties** — new `personality-science` | **15** | Big Five and HEXACO, measurement, genetic influences, stability and change, predictive limits, diagnostic models, personality-disorder course and treatment, and stigma. Connects to the existing pattern pages and clinical formulation teaching. |
| **Mental health: conditions, evidence and care** — new `mental-health-conditions` | **24** | Twelve general units on classification, population evidence, clustering, culture, treatment and recovery, followed by twelve condition or care-topic dossiers. The count is not a claim of 24 distinct diagnoses. |
| **Books in conversation** — new `books-connections` | **24** | Sustained original companions on defenses, habits, addiction, shame, values, judgment, relationships, boundaries, trauma, compassion and meaning. Each brings the relevant author perspective into contact with studies, clinical reasoning and adjacent learning. |

The new science expansion is **29 + 16 + 15 + 24 = 84 units**. Adding the **24 new book companions** gives **108 additions**. The two book-focused paths contain **48 learning units**, with many-to-many relationships between units and source books. The existing reference atlas, historical readers, topic hubs and support pages are additional navigation or reference layers; they are not counted as extra study units here.

## How the cross-talk works: ego and defenses

The shared **“Ego, defenses and honest self-understanding”** topic begins with an observable situation: someone changes the subject after criticism. The learner compares explanations before assigning a label.

| Connected lesson | Contribution to the same question |
|---|---|
| `bkx-defenses-function` | Cramer and McWilliams supply a vocabulary for a pattern’s function, flexibility and cost. Defense-measurement research raises separate questions about observation, rater agreement and validity; agreement does not grant direct access to an unconscious motive. |
| `clinical-psychodynamic-relational` | Places the hypothesis inside a clinical formulation and relationship, including alternative explanations and revision. |
| `bkx-kahneman-judgment` | Adds evidence selection, confidence and cognitive error. A bias, a defense and deliberate deception are not interchangeable explanations. |
| `aa-core-step-04` | Brings inventory and examination of repeated conduct into the discussion, while keeping AA’s spiritual recovery purpose distinct from diagnosis or experimental measurement. |
| `bk-jung-persona-shadow` | Adds interpretive questions about persona, shadow and projection without treating a Jungian interpretation as an established mechanism. |
| `bb-how-we-know` | Tests the strength of the inference: what was observed, measured, compared or experimentally changed, and which alternatives remain? |

This is an actual route in the topic data, not a proposed extra course. Twelve shared topics organise similar connections across trauma/memory, shame/compassion, habits/addiction, personality change, attachment, meaning, emotion regulation, brain/body, clinical care, evidence, and sleep/stress. Within lessons, worked cases, source-backed perspective comparisons, misconceptions and reasoned answers carry the connections. Empirical numbers resolve to their population, method and limitations. AA, clinical science, author interpretation and Gurbani retain their distinct meanings and authority; a shared word such as “ego” does not establish equivalence.

## Resource counts and what “included” means

The checked resource ledger contains **55 records**:

- **52 book entries:** 46 entries labelled `book`, three `official-recovery-book` entries (*Alcoholics Anonymous*, *Twelve Steps and Twelve Traditions*, and *Living Sober*), and three `historical-book` entries.
- **Two AA text collections:** the short/long forms of the Twelve Traditions, and the Twelve Concepts for World Service with the General Warranties.
- **One audio-series entry:** *The Original Joe & Charlie: Big Book Comes Alive*, identified as the 1990 Lafayette collection.

An indexed book can connect to several units, and a unit can compare several books. An entry is not a claim that the complete book has been reproduced, fully read, or given a dedicated course. The modern-book companions are substantial original bilingual teaching with source links, examples, questions and study analysis. Their coverage notes and access limits must remain visible.

The AA source ledger records direct reading of the official main-chapter PDFs covering **printed pages 1–164**, with separate Doctor’s Opinion and spiritual-experience appendix records. The core route addresses the instructional material and all Steps; later personal-story collections are outside that route. Complete Traditions and Concepts form texts were inspected, but the full set of *Twelve and Twelve* essays and every Service Manual essay were not read. The Joe and Charlie entry supplies lawful listening links and a study method: **the audio was not listened to, transcribed, embedded or rehosted, and complete tape-content coverage is not claimed**.

For modern books, access varies between official descriptions, contents, authorised excerpts and selected passages; a related intervention study is not automatically a trial of the book. Some study records are abstract-only and explicitly say so. The historical library separately records James as local archival OCR, with Jung and Freud available through external edition-specific readers; it does not imply proofread modern editions or worldwide reuse clearance.

## Verification basis and review status

Counts were read from the current files, without new research or another test run:

- `source/tools/mind-course-inventory.mjs` and the three `source/psychology/courses/content/*.json` files: inherited **26 + 20 + 24 = 70**.
- `source/tools/mind-science-inventory.mjs`: the five new path inventories, **108 units**, and **12 topic IDs**.
- `inputs/course-headers.json` and `source/psychology/learn/content/topics.json`: path purposes and the actual ego/defenses route.
- `authoring/books/books.json`: **55 resource records**, their formats, coverage and access limits.
- `source/psychology/courses/content/recovery-course.json` and `source/psychology/library/catalog.json`: AA source-access records and the three historical-reader modes.

This crosswalk describes the checked curriculum boundary. It does **not** certify exhaustive coverage of all psychology or every source book, confer clinical approval, substitute for fluent human Punjabi review, or supply the blocked final actual-Claude release approval. Those statuses remain separate from content authorship, independent model review and successful technical checks.
