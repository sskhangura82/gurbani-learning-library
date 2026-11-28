# Psychology Room authoring contract

The founder explicitly requested the full Psychology Room implementation on 28 November 2026. Base: `086c3177d0a448fdb33adab615cfd94f6ff36f57`, the quiet integrated preview. New editorial material remains clearly marked AI-assisted draft until the actual reviewer approves the exact text. No invented clinical, Punjabi, scholarly or Claude review. This contract is for the current build.

## Common content format

Each lane writes ONLY its assigned JSON in `psychology/content/`. Top-level:

```json
{"schema":"glp.psychology.content.v1","lane":"clinical","sources":[{"id":"c-source-id","title":"Source title","url":"https://official.example/resource","kind":"clinical-guidance","checked":"2026-11-28","note":"Scope actually inspected"}],"lessons":[{"id":"clinical-psychology","section":"mind","title":{"en":"How clinical psychology works","pa":"ਮਨੋਵਿਗਿਆਨ ਕਿਵੇਂ ਕੰਮ ਕਰਦਾ ਹੈ"},"summary":{"en":"Plain short summary","pa":"ਪੰਜਾਬੀ ਸਾਰ"},"tags":["assessment","mind"],"kind":"clinical-education","simple":{"en":["Paragraph"],"pa":["ਪੈਰਾ"]},"detail":{"en":[{"heading":"Heading","body":["Paragraph"]}],"pa":[{"heading":"ਸਿਰਲੇਖ","body":["ਪੈਰਾ"]}]},"study":{"en":[{"heading":"Study questions","body":["Question and explanation"]}],"pa":[{"heading":"ਅਧਿਐਨ","body":["ਪੈਰਾ"]}]},"example":{"en":"An original made-up everyday example","pa":"ਮਿਸਾਲ"},"practice":{"en":["Optional original prompt"],"pa":["ਸਵਾਲ"]},"limits":{"en":"Precise scope and limitations","pa":"ਹੱਦਾਂ"},"sources":["c-source-id"],"related":["ego-defenses","aa-01"],"step":1}]}
```

`step` is optional and only for the twelve numbered AA lessons. Sections: `mind`, `personality`, `trauma`, `recovery`, `books`, `themes`. Kinds: `clinical-education`, `research`, `author-perspective`, `recovery-tradition`, `original-reflection`. All content fields need meaningful English and Punjabi. Do not put raw HTML or Markdown inside strings. Source URLs must be http(s), preferably authoritative primary sources, with accurate titles. `detail` and `study` require at least two substantive blocks each. Sources are rendered beside lesson content and study blocks; no unsupported numbered reference tokens needed inside prose.

Aim for substantive self-contained teaching: approximately 250–400 English words plus matching Punjabi per lesson, spread over the three levels, the example and practice. Deep study combines explanation with directed source reading and questions; do not claim a 45-minute authored text when it is a shorter guided study. Give distinct content to every lesson. No placeholders, empty sections, generic repeated filler or undisclosed invented case histories. Do not copy diagnostic criteria, Steps, book chapters, questionnaires or proprietary worksheets. Original questions are not validated therapy. No diagnosis of the reader or third parties, no trauma-memory excavation, no unsupervised exposure/EMDR, no medical dosing or detox instructions.

Clinical claims must have sources specific enough to support them. A source describing an author's ideas is not efficacy evidence. Keep source-derived wording within per-source browsing limits; develop original educational examples and reflection questions. Use several relevant original sources across the lane. Search/inspect current primary sources where needed. Mark theories as theories. No claim that all symptoms result from trauma or ego. AA is a meaningful recovery tradition with evidence for specific AA/TSF interventions, distinct from medical treatment. Amends must respect harm, consent and boundaries. Preserve original religious context without imposing a belief. Gurbani comparisons will use reviewed existing destinations only; do not generate scripture or new spiritual interpretations.

## Assigned lanes and exact lesson identities

Clinical file `clinical.json`:
`clinical-psychology`, `assessment-and-diagnosis`, `thoughts-learning-habits`, `emotions-regulation`, `ego-defenses`, `therapy-approaches`, `mental-health-atlas`, `personality-foundations`, `pd-paranoid`, `pd-schizoid`, `pd-schizotypal`, `pd-antisocial`, `pd-borderline`, `pd-histrionic`, `pd-narcissistic`, `pd-avoidant`, `pd-dependent`, `pd-ocpd`.

Recovery file `recovery.json`:
`aa-overview`, `aa-01` through `aa-12`, `meetings-sponsorship`, `traditions-anonymity`, `returning-to-support`, `clinical-recovery-care`, `understanding-trauma`, `body-and-memory`, `trauma-treatment`, `safety-grounding`, `trauma-relationships`.

Authors file `authors.json`:
`book-body-keeps-score`, `author-brene-brown`, `author-carl-jung`, `author-judith-herman`, `author-viktor-frankl`, `book-motivational-interviewing`, `author-kristin-neff`, `book-mind-over-mood`, `author-marsha-linehan`, `theme-defensiveness`, `theme-shame-guilt`, `theme-perfectionism`, `theme-anger-resentment`, `theme-fear-avoidance`, `theme-attachment`, `theme-boundaries-repair`, `theme-loneliness-grief`, `theme-craving-control`, `theme-acceptance-help`, `theme-self-compassion`, `theme-meaning-service`.

Clinical `mental-health-atlas` must substantively orient readers to depression, anxiety, OCD, PTSD/complex PTSD, bipolar, substance use, eating disorders, psychotic disorders and neurodevelopmental differences, without performing assessment. The therapy comparison must cover all modalities in the brief, with claims appropriately bounded. The personality foundation includes DSM-5-TR and ICD-11 severity/traits. Brown's collection includes all four requested books. Jung's includes the documented AA correspondence with historical limitations. All named authors need selected ideas, limits and original application, not merely a bibliography.

## Responsibilities

Agents own only their JSON. Root owns HTML generation, CSS, search, language/depth navigation, temporary reflection notebook, import/export, topic links, accessible navigation, offline integration, regression checks, source preservation, QA publication and the final handoff. Do not edit runtime or build files from a content lane. Report coverage and source-inspection limitations honestly.
