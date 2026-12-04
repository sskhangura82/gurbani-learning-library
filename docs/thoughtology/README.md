# Thoughtology, module one: The private mind and the shared world

Built 4 December 2026 by Claude for GLP-001, in the Mind & Body Library lane. English only, by the founder's decision of 4 December 2026.

Status: **AI-assisted draft. Not independently reviewed. Not merged, not deployed, not linked from the app.**

## What it is

The first worked module of Thoughtology. It follows one everyday case from start to finish: Person A makes a plan in their head, never says it, and later expects Person B to have carried it out.

| Order | Page | Covers |
|---|---|---|
| 1 | `private-plan` | The whole case as a six-step chain (a teaching model) |
| 2 | `thought-or-said` | Source and reality monitoring, imagination inflation, prospective memory, honest error versus lying |
| 3 | `feels-obvious` | Curse of knowledge, illusion of transparency, egocentric anchoring, e-mail overconfidence |
| 4 | `common-ground` | Grounding, mutual knowledge, speaker overestimation, egocentric listening |
| 5 | `taking-vs-getting` | Theory of mind, mentalizing, hypermentalizing, perspective taking versus getting, both directions of mind reading |
| 6 | `mind-network` | The core theory-of-mind network, overlap with autobiographical memory, the amygdala as a separate alarm, stress and prefrontal control |
| 7 | `expectation-resentment` | Kinds of expectation, attributions, emotional reasoning, rejection sensitivity, demand-withdraw, the slide from event to character label |
| 8 | `closing-loop` | Closed-loop communication and check-back, responsiveness, repair phrases, safety limits |

Doors: by topic (`index`), by question (`questions`), by map (`map`) and a thought lab (`lab-shared-reality`), a branching scenario built from `<details>`: no script, no score, nothing stored. Reference pages: `evidence` and `sources`.

Numbers at build time: 5,391 English teaching words; 25 evidence cards (4 established, 18 supported with limits, 1 promising, 2 common beliefs marked not established); 10 number records; 26 sources (19 abstracts, 2 selected sections, 1 official page, 4 landmarks cited without being read); 14 pictures in seven types; 31 links, every claim link naming its evidence.

## Build and test

```
python3 tools/build-mind-ideas.py --room psychology/thoughtology
python3 tools/build-mind-ideas.py --room psychology/thoughtology --check
python3 tools/build-mind-ideas.py --room psychology/thoughtology --preview /tmp/thoughtology.html
node --test tests/thoughtology.mjs tests/mind-ideas.mjs
```

## What changed in shared code

The idea-page builder now builds any topic folder under `psychology/` (`--room`). Topic-specific wording that was fixed in code (timeline id, door text, the "What is not here" list, stylesheets) is read from the topic's hub record, with the old values as defaults. A topic without a book gets no book door. A new optional `labs.json` adds thought-lab pages, with checks that refuse scores, diagnostic labels and non-fictional scenarios. Loop pictures accept `"sign": "+"` for loops that feed themselves.

The Stress topic builds byte for byte as before: `--check` passes, its one-file preview has the same hash, and its 29 tests pass. `tools/mind-ideas-inventory.mjs` now allows this lane's paths as additions.

## Before it can join a release

1. Independent review of all eight pages, 25 cards and 10 numbers by someone other than the author (ChatGPT, under the 30 November seat split).
2. Push to a branch and pull request: this session could read the repository but was not permitted to push.
3. A link from the Mind room home, and a decision on the service worker and deployment manifest, coordinated with the Gurbani lane.
4. The repository's preservation tests reject undeclared additions by design, as they already do for the Stress idea pages; declare both lanes together in the release inventory.
5. Licensed anatomy illustrations for the brain pages, and a check on a physical iPhone.

## Known limits

- No source was read in full. Most were read as abstracts.
- The six-step chain, the resentment loop and the kinds of expectation are teaching models drawn for this library, labelled as such on the pages.
- Use of closed-loop communication at home is an application of clinical practice, not a tested intervention, and the pages say so.
- No Gurbani connections yet. They will be prepared separately and reviewed by the Gurbani lane before publication.
