# Thoughtology build log

Claude's lane for GLP-001: Thoughtology, Psychology & Mind, Breathing and Yoga. English only, by the founder's decision of 4 December 2026. Gurbani content belongs to the founder and ChatGPT and is not touched here.

Status of everything below: **AI-assisted draft. Not independently reviewed. Not merged, not deployed, not linked from the app.**

## Where the work lives

- Branch: `claude/thoughtology-module1-20261204` on GitHub (pushed).
- Built on `f9fbe75` (the Mind Library Stress showpiece branch, `claude/psychology-library-showpiece-20261130`), which sits on `7c3b64a`. `main` was at `a3476ac` when this work started.
- Commits: `6c97db7` module one, `c93124e` module two, `ce05e2c` build log, then module three.
- Needs Python 3 (built with 3.13) and Node with `node --test` (built with 22). Playwright for Python is used only for phone screenshots.

## Modules

| Module | Folder | Ideas | Lab | Cards | Sources | Words |
|---|---|---|---|---|---|---|
| 1. The private mind and the shared world | `psychology/thoughtology/` | 8 | Shared reality lab | 25 | 26 | 5,391 |
| 2. Under pressure: the science of defensive thinking | `psychology/thoughtology-defense/` | 8 | Criticism lab | 26 | 28 | 4,915 |
| 3. Saying it so it lands: communication you can practise | `psychology/thoughtology-talk/` | 8 | Kitchen-table lab | 17 | 18 | 4,214 |
| 4. Calming the system: breath, heart and attention | `psychology/thoughtology-calm/` | 10 | Racing-heart lab | 21 | 24 | 5,263 |

Module one follows a plan made in one head and never said: memory source errors, the curse of knowledge, common ground, perspective taking versus getting, the self-and-other network, the slide from unmet expectation to resentment, closed-loop communication.

Module two follows one hard moment from a critical remark to an open conversation, linking each step to brain networks, stress physiology and molecules: social-evaluative threat and the pain of rejection; the salience, default mode and executive networks with the amygdala alarm and prefrontal brake; fast and slow stress chemistry and cortisol's two receptors; the α1 and D1 receptor path that opens HCN and KCNQ channels and weakens prefrontal networks; defense mechanisms and the self-serving bias; rumination and the body; affect labelling, reappraisal and suppression; lowering defensiveness through values, self-kindness and self-distancing.

Module three teaches communication through scenes with spouses, children, family, friends and colleagues: complaint versus criticism and contempt; when to be gentle and when direct; listening that shows; repair, apology and forgiveness; flooding and agreed breaks; children, parental conflict and emotion coaching; feedback and psychological safety at work; and the safety line where a problem is coercive control rather than communication.

Each module links into the existing library rather than repeating it: the brain-and-body lessons (`psychology/learn/bb-*`), topic pages, book studies, theme pages, the Stress idea pages and earlier Thoughtology modules.

## Build and test

```
python3 tools/build-mind-ideas.py --room psychology/thoughtology --check
python3 tools/build-mind-ideas.py --room psychology/thoughtology-defense --check
python3 tools/build-mind-ideas.py --room psychology/thoughtology-talk --check
python3 tools/build-mind-ideas.py --room psychology/thoughtology-defense --preview /tmp/module2.html
PYTHONDONTWRITEBYTECODE=1 node --test tests/thoughtology-modules.mjs tests/thoughtology.mjs tests/mind-ideas.mjs
```

56 tests pass with module four. Every page of all four modules was opened at phone width (390 pixels) in an emulated browser with no overflow and no console errors. No physical iPhone check has been done.

## Changes to shared code

- `tools/build-mind-ideas.py` builds any topic folder under `psychology/` (`--room`), reads topic wording from the hub record, supports topics without a book, optional thought labs (`labs.json`), and plus-signed loops. A topic may declare short scientific names containing digits (`hub.namedTerms`, for example `α1`, `D1`); they pass the number rule, and anything else with a digit still fails.
- `tools/mind-ideas-inventory.mjs` allows this lane's paths as additions. `tools/thoughtology-inventory.mjs` lists the modules; `tests/thoughtology-modules.mjs` checks each later module.
- The Stress topic still builds byte for byte as before.

## Before release

1. Independent review of each module's pages, cards and numbers (ChatGPT), recorded per module.
2. Pull request and merge decision by the founder.
3. A link from the Mind room home, and service worker and deployment manifest entries, coordinated with the Gurbani lane.
4. Declare these lanes in the repository's release inventory; its preservation tests reject undeclared additions by design.
5. Licensed anatomy illustrations; a check on a physical iPhone.

## Known limits

- Most sources were read as abstracts. Module three's two public health definitions were read on the official pages. In module two, three key reviews were read in full-text sections; four landmark works are cited without being read and carry no link.
- Diagrams marked as teaching models are drawn for this library and are not tested sequences.
- Medicines are named only to explain mechanisms, never as advice.

## CI repair and integration (4 December 2026, founder's standing engineering authorization)

- Cause: the connected Mind release gate (`tests/helpers/mind-science-scope.mjs`) compares every application file against its parent plus declared additions, so the Stress idea pages and all Thoughtology folders failed nine workflows.
- Fix (commit `cae579d`): `tools/learning-modules.mjs` registers each module once (pages by name, content, stylesheets; no wildcards). The gate accepts exactly those files, byte-pins module tooling in `tests/fixtures/learning-module-tool-digests.json`, and requires every module page to be script-free under the closed policy. `tests/learning-modules.mjs` proves an extra file, a missing file, a script, handler or weaker policy, and altered tooling are all refused. The Psychology Room workflow runs the module checks.
- To register a new module: add one `module(...)` entry in `tools/learning-modules.mjs`, add it to `TL_MODULES` in `tools/thoughtology-inventory.mjs`, and add its room to the loop in `.github/workflows/psychology-room-qa.yml`. If builder or inventory code changed, refresh the digests in `tests/fixtures/learning-module-tool-digests.json` in the same commit and say so in the message.
- Dependency: PR #103 now targets `feature/mind-science-connected-20261129` (PR #96, green). It already contains the Stress commits of PR #98, so it no longer waits on #98.
- Next integration step: Mind home navigation and offline caching. Plan: an `entry` block on `psychology/index.html` between `<!-- learning-modules:start -->` and `<!-- learning-modules:end -->` markers, generated from the registry and stripped by the gate before the parent-bytes comparison (the same pattern as the existing bridge blocks). Module assets are added to `sw.js` with a fresh learning-layer worker version, and the gate checks that version and the extra assets explicitly. Then run the browser suites (`tests/mind-room-browser.mjs`, `tests/mind-science-browser.mjs`, `tests/psychology-preview-browser.mjs`), which need Node Playwright.

## Review

Draft pull request #103 (`claude/thoughtology-module1-20261204` into `feature/mind-science-connected-20261129`) carries the Stress idea pages and modules one to four for ChatGPT's independent review. Do not merge or publish without the founder's authorisation. Review is a release gate, not a reason to stop authoring.

## Continuation point

Founder direction of 4 December 2026 (second message): build the whole interconnected library, not demonstrations; continue through batches without asking; if a session fills up, save everything to GitHub and Drive, then continue in a fresh session from this log. Governed Studio and Medical Atlas stay on hold; create no schedules; Gurbani stays with the founder and ChatGPT.

Done: modules one to four (see table above). Module four links to the guided breathing room (`breathing.html`), the meditation and breathing room (`meditation.html`), the brain-and-body lessons and the polyvagal evidence page.

Next, in order, same format and checks. Up to twelve ideas per module are supported.

4. Done: **Calming the system** (`psychology/thoughtology-calm/`), ten ideas. Original scope: sympathetic and parasympathetic systems; vagus nerve anatomy and physiology (nuclei, afferent and efferent fibres, acetylcholine at cardiac muscarinic receptors); autonomic regulation; heart rate variability and its limits; respiratory physiology, the brainstem rhythm, central and peripheral chemoreceptors and carbon dioxide; respiratory sinus arrhythmia; the baroreceptor reflex and resonance breathing; interoception and the insula; the HPA axis (link to module two and the Stress pages rather than repeat); meditation, attention, networks and neuroplasticity, including null and adverse findings; evidence for different breathing practices with safety notes. Link directly to the existing Breathing and Yoga pages. Do not overstate vagal claims, polyvagal theory, heart rate variability or meditation.
5. **Where patterns come from** (`psychology/thoughtology-roots/`), extensive: genetics, temperament and heritability; childhood development; parenting and emotional development; attachment; early experience, conditioning and reinforcement; emotional neglect and trauma; self-esteem and identity; ego and defenses (link module two); the Big Five; personality disorders (dimensional ICD-11 view, never from one behaviour); emotional intelligence and its measurement debates; psychological flexibility; personality change in adulthood; why similar childhoods lead to different outcomes (differential susceptibility, resilience); how established patterns change. May need two rooms.
6. **Growing up inside** (additional areas): emotional maturity and immaturity; self-awareness and blind spots; accountability versus defensiveness; shame, guilt and self-compassion; the need to be right; control and uncertainty; emotional reasoning; silent expectations (link module one); avoiding difficult conversations; repeating destructive patterns despite insight; cognitive rigidity and flexibility; how insight becomes behaviour change; healthy boundaries versus withdrawal; forgiveness, acceptance and reconciliation. Likely two rooms.
7. **One library**: a start-anywhere question page that routes an everyday question through psychology, brain structures, physiology, molecules, personality, communication skills, techniques, books and labs; cross-links between all modules and the existing Psychology, Breathing and Yoga pages. The founder proposed four interconnected pathways for Thoughtology; treat that as a proposal, not yet an app change.

Standards for every module: full-text sections for key mechanism claims where open access; label animal and cellular findings separately from human findings; include contradictory findings and limits; original diagrams or openly licensed anatomy art with the licence recorded; no scores, no diagnoses, no labels on people.
