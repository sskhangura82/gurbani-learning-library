# Mind Library idea pages

First topic: **Stress, burnout and recovery**. Built 30 November 2026 by Claude as the showpiece for the Psychology & Mind Library (GLP-001). English only, by the founder's decision.

Status: **AI-assisted draft. Not independently reviewed. Not merged, not deployed, not linked from the app.**

## What it is

Eight ideas, each with one home page, one anchor picture and named links to its neighbours, reached through four doors.

| Door | Page |
|---|---|
| By topic | `psychology/ideas/index.html` |
| By question | `psychology/ideas/questions.html` |
| By map | `psychology/ideas/map.html` |
| By book | `psychology/ideas/book-body-keeps-the-score.html` |

Idea pages, in order: `stress-response`, `hpa-axis`, `autonomic-ns`, `stress-pfc`, `allostatic-load`, `burnout`, `creativity-art`, `recovery`. Two reference pages: `evidence.html` (every claim, every number, the scoreboard) and `sources.html`.

Each idea page is one explanation at three depths:

- **Glance**: the picture, one line, a one-minute summary.
- **Understand**: how it works, a made-up example, where it shows up, common mix-ups, three check-yourself questions.
- **Study**: evidence cards, different lenses, limits, sources.

Depth is cumulative. The depth bar is three links to three places on the page, and the address fragment says how deep the reader is (`burnout.html#burnout--study`). So a depth can be bookmarked, the back button steps out one level, and each link lands at the start of its part. There is no script. Where a browser lacks `:has()`, every depth simply shows.

## Files

```
psychology/ideas/
  content/ideas.json       the eight ideas
  content/diagrams.json    picture label files
  content/evidence.json    39 evidence cards
  content/facts.json       42 number records
  content/sources.json     49 sources, with how much of each was read
  content/links.json       the closed list of link words, and 40 links
  content/externals.json   existing app pages that idea pages point to
  content/questions.json   the question door
  content/book-maps.json   the book door
  ideas.css                styles (uses ../room.css for palette and type)
  preview.css              only for the one-file preview
  *.html, catalog.json     generated; do not edit by hand
tools/build-mind-ideas.py  checker and builder
tools/mind_diagrams.py     picture renderers
tools/mind-ideas-inventory.mjs
tests/mind-ideas.mjs       contract tests, including 17 refusal tests
tests/mind-ideas-browser.mjs
evidence/mind-ideas/browser/
```

## Build and test

```
python3 tools/build-mind-ideas.py            # write the pages
python3 tools/build-mind-ideas.py --check    # fail if a page is stale
python3 tools/build-mind-ideas.py --preview /tmp/preview.html   # one-file preview
node --test tests/mind-ideas.mjs
node tests/mind-ideas-browser.mjs            # needs playwright, as the other browser tests do
```

## Promises the checker enforces

The builder refuses to write pages if any of these is broken. `tests/mind-ideas.mjs` breaks each one on purpose and confirms the refusal.

1. **Numbers.** No number may be typed into teaching text. Every number is a record in `facts.json` with what it measures, who, how, limits, source and date, and is inserted with `{{fact:id}}`. Years and "ICD-11" are the only exceptions.
2. **Numbers stay with their source.** An evidence card or page cannot show a number from a source it does not cite. Charts are drawn only from numeric records.
3. **Evidence cards** must state a category, a kind of knowledge, a kind of inference, who was studied, what was done, what was found, what it cannot tell us, and at least one registered source.
4. **Evidence categories are words, not scores:** established; supported, with limits; promising; contested; not established. Each has its own shape as well as its own colour.
5. **Link words** come from a closed list of 20. A link that makes a claim (contributes to, goes with, eased by, increases the risk of, contradicts, interpreted by, open question and the rest) must name an evidence card that one of the two pages shows.
6. **No minimum number of links.** Ideas with no links are reported; links are never invented to meet a count.
7. **The map** may draw only links that are recorded in `links.json`.
8. **Pictures** must be one of ten types and carry a text twin. A picture belongs to one page.
9. **Anatomy** is never drawn. The `anatomy` type refuses to render without a registry record giving the illustration's source, licence and credit. No such illustration is registered yet, so nine of the ten types are in use.
10. **Examples** must begin "Fictional example:".
11. **English only.** Gurmukhi in new psychology content is refused.
12. **Sources** carry an access level: abstract, selected sections, official page, inherited from an existing lesson, or citation only. A source that was not read carries no link.
13. **Book maps** list every chapter once, in order, and check that each companion page still exists with the same title. Chapters with no real connection stay unlinked.
14. **Existing pages** that idea pages point to must exist and keep their titles.
15. **Nothing unused:** every picture, card, number and source must be used somewhere.

## Picture types

SVG, drawn 360 units wide so nothing scrolls sideways on a phone: `process`, `loop`, `curve`, `map`, `chart`, `anatomy`. Semantic HTML: `comparison`, `timeline`, `classification`, `layers`.

All colour and size comes from classes in `ideas.css`, because the pages forbid inline style.

## How this meets the existing safety model

- Same content security policy as the Mind Science pages: no script, no inline style, no network, no storage.
- Nothing existing is changed or deleted. This lane only adds files; `tests/mind-ideas.mjs` checks that against the parent commit.
- It is not registered in the service worker, the navigation, or any deployment manifest. Those are shared contracts and wait for coordination.
- Existing long lessons stay where they are. Idea pages point to them under "Go deeper". Their content will be folded into idea pages only after the format is approved, with nothing removed.
- Whole topic: about 360 KB of HTML and 19 KB of CSS for 14 pages.

## Integration: what has to happen before this can join a release

1. **Base.** Built on `7c3b64a` (`feature/mind-science-connected-20261129`, PR 96), the newest Mind branch on GitHub. The book-study checkpoint `6d21c83` exists only on the founder's Mac and could not be read from this session. Because this lane only adds files, moving it onto that checkpoint should be a clean replay. Change `IDEAS_PARENT` in `tools/mind-ideas-inventory.mjs` when that is done.
2. **Preservation tests.** The existing tests reject any application file that is not declared in a lane inventory ("no deleted parent paths or undeclared application additions"). With these pages present and undeclared, 25 assertions fail in five existing test files, all for that one reason. On the untouched base they all pass. The fix is to declare `IDEAS_APPLICATION` in the release inventory on top of the book-study lane. That edit touches shared files, so it was not made here.
3. **Shared files to coordinate with the Gurbani lane:** a link from the Mind room home, the service worker's offline list (recommended: do not precache; let a reader download a topic on request), and the deployment manifest.
4. **Independent review** of all eight pages, 39 cards and 42 numbers by someone other than the author.
5. **A physical iPhone.** Everything so far is browser emulation.

## Known limits

- No source was read in full. 24 were read as abstracts, 4 as selected sections, 1 as an official page; 12 are inherited from existing lessons; 8 are historical landmarks cited without being read.
- The book map links chapters by the subject of the existing companion pages. No chapter text was inspected for it.
- No anatomy illustration yet. Brain and body pictures need licensed, credited art.
- The interactive neuroscience atlas is not started.
