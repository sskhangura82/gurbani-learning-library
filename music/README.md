# Music & Sikh Heritage

A source-linked learning section inside GLP-001 Gurbani Learning Library. The original scripture and existing reader data remain separate from this editorial layer.

Open `/music/index.html` through the existing library home. Use a static HTTP server for a local preview (`python3 -m http.server 8000` at the repository root); the browser needs HTTPS or localhost for content integrity and offline capabilities. Opening the HTML directly as a `file:` URL is not supported.

## What is built

- 25 original English/Punjabi lessons, each with Simple, Detailed and Deep Study, reflection questions, sources and relevant listening connections.
- 31 principal Raag orientations with sequence, Ang range, context, transliteration aliases and original study activities.
- An index of 22 scriptural Vaars and nine named Dhuni references, linked to their Raag and Ang.
- 14 instrument introductions covering strings, drone, percussion and the harmonium.
- 26 external listening entries: 14 tracks, six videos, four albums and two archive/study resources.
- 31 bilingual glossary terms, nine historical waypoints, six learning journeys and a visible remaining-work map.
- English/Punjabi switching independent of learning depth, search, browser Back/Forward, reloadable deep links, light/Amrit appearance and local Gurmukhi fonts.
- The existing root service worker caches the lessons and fonts. Opening external recordings still requires connectivity; no audio is downloaded or embedded by this module.

Every teaching entry remains an editorial draft. Raag orientations are not completed musical grammars; a Vaar index is not 22 completed Vaar studies. Provider metadata has been inspected, but none of the audio is claimed to have been auditioned or musicologically authenticated. The overview and source pages expose that remaining work.

## Routes

Examples, relative to the repository root:

- `music/index.html?view=lesson&id=structure&lang=en&level=deep`
- `music/index.html?view=lesson&id=dhadi&lang=pa&level=detailed`
- `music/index.html?view=raag&id=raag-18&lang=en`
- `music/index.html?view=vaars&lang=pa`
- `music/index.html?view=listening&id=L16&lang=en`
- `music/index.html?view=sources&lang=en`

The source registry records the publisher, type, inspection date and limitations. Short Dhuni labels are editorial navigation labels, not quotations of complete sacred headings. A recording's publisher attribution is separate from its musical accuracy. Dhadi and Kavishari historical poetry are not labeled Gurbani.

## Authoring and build

Edit the small files in `data/`, not generated `data/library.json`. Bibliography is separated into core, extended-lesson and listening registries. Existing historical catalog/manuscripts remain as the first authoring checkpoint; the runtime uses the corrected current data files.

```sh
node tools/build-music.mjs
node tools/build-offline.mjs
node tests/music-content.mjs
node tests/service-worker.mjs
```

`tools/build-music.mjs --check` verifies reproducibility without writing. The build rejects missing Punjabi/depths, unsafe links, broken relationships, unexpected authentication claims and inconsistent principal-Raag/Vaar/Dhuni structure. `manifest.json` pins the assembled content with SHA-256. Hash identity is not scholarly approval.

The browser suite uses Playwright, honors an explicit `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` if supplied, and otherwise uses Playwright's installed Chromium. It runs under GitHub Actions with pinned test dependencies:

```sh
node tests/music-browser.mjs
```

It checks mobile widths, enlarged Punjabi, keyboard navigation, Back/reload, source failure, denied storage, hostile content, no unsolicited third-party requests and a real offline lesson reload in disposable browser data. It does not claim physical iPhone, Safari or VoiceOver testing.

## Review boundaries

The next editorial work is explicit in `data/roadmap.json`: full Raag grammars and variant inventory; individual Vaar studies; primary heading/manuscript collation; listening and Taal analysis; more instrument demonstrations; oral histories and collection-specific examples. Qualified Punjabi, Gurbani, history and music review remain pending. Media embedding or rehosting needs its own rights assessment. `publicationAllowed` remains false, and the branch remains a draft; merge and deployment are separate founder decisions.

No accounts, ads, analytics, autoplay, synthetic sacred voices or devotional scoring are introduced. The music preference key is isolated from the existing saved learning. Fonts are local, with their license in `fonts/NOTICE.txt`.
