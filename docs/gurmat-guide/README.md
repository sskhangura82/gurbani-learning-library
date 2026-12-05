# Gurmat guide: a connected study and daily-living foundation

Built on 5 December 2026 as an additive continuation of draft PR106, whose previous
checkpoint is `93918b35256e84a9204e68dd138773d99988d25f`. This is the Gurbani
workstream. Claude retains the separate psychology, breathing/yoga and broader
wisdom expansion workstream.

## What a reader can do

The Today page and the existing phone-preview entrance each have one new
English/Punjabi doorway. The guide has ten destinations in each language:

| Destination | Learning purpose |
| --- | --- |
| `gurmat/index.html` | Choose a question or enter the daily path |
| `gurmat/mind-and-haumai.html` | Read the mind, Jot, Haumai and its remedy in context |
| `gurmat/five-thieves.html` | Examine kaam, krodh, lobh, moh and ahankar without diagnosing or shaming people |
| `gurmat/naam-and-attention.html` | Keep Naam, Guru, grace and Sehaj visible alongside questions about attention |
| `gurmat/hukam-and-responsibility.html` | Read Japji Pauri 2 and consider responsible conduct without claiming control over outcomes |
| `gurmat/virtues-in-life.html` | Study qualities through their passages, without inventing a fixed matching list of five |
| `gurmat/seva-and-sangat.html` | Read devotion, earned livelihood, sharing and holy company in their distinct contexts |
| `gurmat/daily-path.html` | Connect morning reading, daytime conduct, evening Rehras and night Sohila |
| `gurmat/words-in-context.html` | Study thirteen exact words in their original lines, with contextual glosses and recall questions |
| `gurmat/sources.html` | Inspect twelve complete-source-group references, commentary scope and the limited Rehat Maryada article check |

Each has a corresponding `-pa.html` page. The language switch stays on the same
lesson. Seven substantive teaching pages include a learning aim, connected
sections, clearly identified fictional example, optional original application
and an understanding check. Native disclosure controls work without JavaScript.

The daily page links to existing readers and the Simran room. It does not create
an alternative Hukamnama selection, prescribe a shortened Nitnem, or replace
Ardas. Its references distinguish the official date-bound Hukamnama from the
guide's original learning invitations. It offers no completion marks, streaks,
account, timer or new answer storage.

The word page is a contextual vocabulary foundation. It is not a complete
word-by-word Gurbani curriculum, dictionary, pronunciation course or automated
spaced-review system. The thirteen words are: ਮਨ, ਹਉਮੈ, ਸਬਦੁ, ਕਿਰਪਾ, ਹੁਕਮਿ,
ਨਾਉ, ਸਹਜਿ, ਸੰਤੋਖੁ, ਦਇਆ, ਸਤੁ, ਨੀਵੀ, ਸੰਗਿ and ਘਾਲਿ. Each has an exact source
line, an original English/Punjabi gloss and an explanation of what the context
adds. Return-and-recall is a reader-controlled invitation, without stored scores.

## Source and editorial design

The builder uses the already admitted `shabados-5.0.0-next.0-SGGS-SSA2` edition.
It imports the existing corpus verifier and reader route functions. The manifest,
every source chunk, selected complete-unit digest, line ownership and Ang are
checked before rendering. Vocabulary quotations are generated directly from the
verified line text; the author never retypes or normalizes them.

The source ledger binds twelve exact selections. It states their actual extent:
for example, the Jot link opens the complete 62-line chhant, while the Sangat link
opens one complete stanza of Sukhmani's seventh Ashtpadi, with a separate route
to the complete Sukhmani reader. Commentary-page inspection is recorded separately
from reading the complete local original. The SGPC publication was available as
indexed Article III–IV excerpts; no full-PDF inspection is claimed.

Original scripture, original editorial explanation and contemporary applications
are visibly distinct. Technical agreement with a digital edition is not printed
collation or qualified Sikh/Punjabi approval. The displayed review status remains
honest. It does not create a new permission request or a release authorization.

See [source review](SOURCE_REVIEW.md) and [peer editorial review](EDITORIAL_REVIEW.md).
The peer reviewed the six root-authored inputs; the parent independently inspected
the three peer-authored lessons. These are model-assisted reviews, not human
scholarly endorsement.

## Privacy and existing learning

The guide is static: no runtime script, form, note store, tracking or unsolicited
external request. Its source-policy headers are the existing closed static-page
policy. The full SGGS source reader saves a place but does not have a reflection
editor. Copy now identifies the actual note-supporting readers: Japji, Sukhmani,
Nitnem and Daily Hukamnama. Their existing exports remain the backup mechanism.

No old Haumai lesson, version-bound reflection or saved-learning identity was
replaced. The earlier Knowledge journey still has its documented draft limitation;
this is a separate source-bound lesson and does not silently rebind those notes.
Every inherited scripture, reader and private-learning file remains unchanged.

## Engineering and delivery

- Source JSON lives in the exact `gurmat/content/` registration.
- `tools/build-gurmat-guide.mjs` generates all twenty pages, the source receipt,
  the two entrance blocks and the combined static preview page list.
- `gurmat/gurmat.css` is the only new runtime stylesheet.
- The shared registry admits exactly 31 Gurmat application files: 20 HTML pages,
  10 JSON authoring inputs and one stylesheet.
- The preview packager accepts those exact paths, without a new directory wildcard.
- Candidate worker `0.43-gurmat-guide-20261205-1` has 1,223 assets. It adds the
  twenty pages and stylesheet; authoring JSON and full-source chunks stay outside
  the offline cache. Worker logic and private-data exclusions are preserved.
- Removing each exact generated doorway restores all inherited bytes of the
  Today page and preview entrance. Existing Living Wisdom pages and teaching
  inputs remain byte-identical to the prior checkpoint.

Offline guide availability follows installation of the candidate library update.
Opening a full original-text reader requires a connection; its source chunks are
not downloaded by this guide. Existing complete Bani readers retain their separate
offline coverage. The copy says this explicitly.

## Build and verify

```sh
node tools/build-gurmat-guide.mjs --write
node tools/build-offline.mjs
node tools/build-gurmat-guide.mjs --check
node --test tests/gurmat-guide.mjs tests/learning-modules.mjs tests/library-script-integrity.mjs
node --test tests/mind-integration-preservation.mjs tests/mind-ideas.mjs tests/wisdom.mjs tests/integration-preservation.mjs tests/service-worker.mjs tests/private-offline-boundary.mjs
python3 -B tests/preview-package.py
node tests/preview-appearance.mjs
node tests/gurmat-guide-browser.mjs
```

Use `PLAYWRIGHT_EXECUTABLE_PATH` when using an existing Chromium installation.
The browser harness creates fresh contexts and writes each run to its own
timestamped folder in `evidence/gurmat-guide/browser/`. It checks actual source
navigation, every language pair, keyboard disclosures, normal and enlarged text,
all local destinations, JavaScript-disabled use and candidate offline delivery.

Verification results and any resolved failures are recorded in
`evidence/gurmat-guide/verification.json`. Physical iPhone, Safari and screen-reader
speech acceptance remain outside this build's verified scope.

## Release and continuation

The app foundation remains in draft PR106; it is not the family production site.
The separate PR97 delivery repairs are saved in that existing draft at
`233ad771cc2d36c6a51c88f9a8c1fb3624a8065c`. Missing/malformed live reading indexes
now fail closed, and receipts describe the actual verified archive. Eleven new
regressions and the unchanged delivery checks pass locally.

PR97 still needs an explicitly reviewed integration candidate: its current Mind
branch patterns do not select PR103, PR105 or PR106. Hosting authentication,
environment settings and a real deployment were not changed here. PR104 is still
a separate sibling whose comparative teaching needs its own review. Updating
these drafts does not merge a branch or start an automation.

The next responsibilities and acceptance criteria are in
[the Claude continuation handoff](CLAUDE_HANDOFF.md).
