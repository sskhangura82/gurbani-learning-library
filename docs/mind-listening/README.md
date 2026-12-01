# Mind Library listening room

Built 30 November 2026 by Claude, on top of the idea pages (`claude/psychology-library-showpiece-20261130`, PR 98). It is step 1 of the listening and storytelling blueprint in the project archive ("GLP-001 — Listening and storytelling blueprint, version 1").

Status: **AI-assisted draft. Not independently reviewed. Not merged, not deployed, not linked from the app. No real voice has been heard and no physical phone has been used.**

## What it is

Eight short listening pieces, one for each idea in "Stress, burnout and recovery", and a shelf page that lists them.

A piece is not new writing. It is the idea page's own one-line summary, its one-minute version and its three check-yourself questions, cut into sentences. The listener's own device reads them aloud, one sentence at a time, and the page lights the sentence being spoken.

| What the listener gets | How |
|---|---|
| Listen, pause, resume | One button at the top and one in a bar at the bottom of the screen |
| The place is never lost | The spoken sentence is lit. Tap any sentence to start from it. Back and Skip move one sentence. |
| Slow, normal or brisk | Three speed buttons |
| A choice of voice | The English voices the device shares with the page, best first. Novelty voices are ranked last. |
| Pause and reflect | After the one-minute version the voice stops and asks one question. What is typed stays on the screen and goes nowhere. |
| Think first, then hear | Each check-yourself question is spoken, the voice waits, and the answer is spoken when the listener asks for it. |
| A light, not a face | A soft light brightens while the voice speaks. Nothing on the page looks like a person. |
| Works without a voice | With no speech feature, or a silent one, the sentences pace silently and the page says why. |

There is no recorded audio, no generated audio and no voice service. The voice is whatever the listener's phone, tablet or computer already has.

## Files

```
psychology/listening/
  listening.js             the engine: one file, no libraries
  listening.css            styles (uses ../room.css for palette and type)
  index.html               the shelf; runs no script
  <idea>.html (eight)      generated; do not edit by hand
  catalog.json             generated
tools/build-mind-listening.py     checker and builder; reads the idea content through the idea builder's own checker
tools/mind-listening-inventory.mjs
tests/mind-listening.mjs          contract tests, including six refusals
tests/mind-listening-browser.mjs  browser tests with stand-in voices
tests/fixtures/mind-listening/scripture-guard.html
evidence/mind-listening/browser/
```

## Build and test

```
python3 tools/build-mind-listening.py            # write the pages
python3 tools/build-mind-listening.py --check    # fail if a page is stale
node --test tests/mind-listening.mjs
node tests/mind-listening-browser.mjs            # needs playwright, as the other browser tests do
```

The catalog records the fingerprint of the engine and the stylesheet, so a change to either makes `--check` fail until the pages are rebuilt.

## Promises, and where each is checked

1. **The synthetic voice is never handed scripture.** The engine refuses any line that contains Gurmukhi script and any line inside an element marked `data-gurbani`. Such a line is shown, the light dims, and the voice is silent for five seconds. The browser test proves it with a fixture: an everyday Punjabi sentence, a block marked as Gurbani and a block the page declares silent. None reaches the voice. The pieces themselves hold no scripture, and the builder refuses Gurmukhi in spoken text.
2. **Nothing new is said.** Every spoken sentence is the idea page's own, in the same words and order. The contract test compares each piece with the idea content and with the built reading page.
3. **No number is spoken.** A number belongs on the reading page, beside its source. The builder refuses a spoken line that holds a digit or a number record.
4. **The voice is labelled.** Every piece says: "The voice is your device's built-in synthetic voice. Nothing is sent anywhere."
5. **Nothing is generated live.** There is no AI model, no network call and no audio file. The engine speaks only text that is already on the page; one place in the code makes speech, and it is given the page's own text.
6. **Nothing is kept.** No storage, no cookies, no network. The reflection box has no name and no form. The engine source is searched for every storage and network feature, and the browser test counts storage, fetch, database and beacon calls while a whole piece is played. All are zero.
7. **One script, its own.** A piece's content security policy allows scripts from the app itself and nothing else: no inline script, no inline style, no outside resource, no media, no connections. The shelf allows no script at all.
8. **English only**, as the idea pages are. Learning material, not diagnosis or treatment. The footer says so on every page.
9. **This lane adds files and edits one line of one existing file.** See below.

## The one existing file this lane edits

The idea lane has a test that says "this lane adds files and changes nothing that already exists". With the listening files present it would report them as files "added outside this lane". So `tests/mind-ideas.mjs` now sets aside the files the listening lane declares, in one import line and one filter. `tests/mind-listening.mjs` proves that undoing those two lines gives back the parent's file byte for byte, and checks the listening lane's own additions against its own list.

## How this differs from the idea pages' safety model

The idea pages run no script at all. A voice cannot be started without one. This lane therefore puts the script in its own folder and leaves every reading page exactly as it was: script-free. A reader who never opens the listening room never loads the script.

## Integration: what has to happen before this can join a release

1. **Base.** Built on `f9fbe75` (PR 98), which is built on `7c3b64a` (PR 96). Change `LISTENING_PARENT` in `tools/mind-listening-inventory.mjs` if the lane is moved.
2. **Existing tests are unchanged.** In the build workspace the 48 existing test files give 599 passes and 60 failures on the parent, and the same 599 and 60, test for test, with this lane added (`evidence/mind-listening/existing-tests.json`). Among those failures are the preservation tests described in `docs/mind-ideas/README.md`, which reject application files not yet declared in a release inventory. The fix is the same shared-file edit described there, and it was not made here.
3. **Preview.** To show this room in the Mind & Body preview, add `psychology/listening/` as an overlay in `delivery/lanes.json` once the delivery pull request is merged. The room needs the idea pages overlay as well, because each piece links to its reading page.
4. **Shared files to coordinate:** a link from the idea pages and the Mind room home, the service worker's offline list, and the deployment manifest. None was touched.
5. **Independent review** of the engine, the builder and the eight pieces.
6. **A physical iPhone and a human ear.** Whether the phone's shared voice is pleasant enough is the open question this step exists to answer.

## Known limits

- **No real voice was heard.** Every browser test uses a stand-in voice. Sound quality, pronunciation of terms such as "hypothalamus", and behaviour on a real iPhone are untested.
- **iPhone voices.** Web pages on recent iPhones may be offered only the plainer built-in voices, and the list a page sees can differ from the Settings app. Each piece has a "What this device's voice can do" panel that reports what the device shares, including whether it shares a Punjabi or Hindi voice. The engine does not speak Punjabi in any case.
- **Sound may stop when the screen locks or the browser goes to the background**, because this is the browser's speech feature and not an audio file. This is untested. Recorded narration (step 2 of the blueprint) would not depend on it.
- **The breathing room is not changed.** The app already has a reviewed breathing room, so this lane does not add another. The shelf links to it. Spoken cues for that room would be a change in that room's own lane.
- **Apart from button and label text, the reflection prompt is the only sentence written for this room** ("Where did this idea show up in your own week?"). It is shown, not spoken, and makes no claim.
- English teaching text inherits the idea pages' status: AI-assisted, not independently reviewed.
