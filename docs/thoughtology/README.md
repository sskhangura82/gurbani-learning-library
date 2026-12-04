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

51 tests pass with module three. Every page of all three modules was opened at phone width (390 pixels) in an emulated browser with no overflow and no console errors. No physical iPhone check has been done.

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

## Continuation point

Next in order, using the same format and checks. Module four is the next build:

3. Done: module three, **Saying it so it lands** (`psychology/thoughtology-talk/`).
4. **Calming the system** (`psychology/thoughtology-calm/`): breathing, heart rate variability and the vagus, interoception, attention training and meditation research, contemplative neuroscience and its limits, linked to the existing Breathing and Yoga content.
5. **Where patterns come from** (`psychology/thoughtology-roots/`): temperament and heritability, attachment, childhood experiences and learned behaviour, personality development and change, and how personality disorders are actually assessed, linked to the existing personality and disorder pages.
6. Integration pages that connect all modules to the existing Psychology, Breathing and Yoga libraries.
