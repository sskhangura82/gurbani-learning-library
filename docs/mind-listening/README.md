# Mind Library listening room

Built 30 November 2026 by Claude, on top of the idea pages (`claude/psychology-library-showpiece-20261130`, PR 98). Revised 1 December 2026 after ChatGPT's review of the blueprint. It is step 1 of the listening and storytelling blueprint in the project archive.

Status: **AI-assisted draft. Not independently reviewed. Not merged, not deployed, not linked from the app. No real voice has been heard and no physical phone has been used.**

## What it is

Eight short listening pieces, one for each idea in "Stress, burnout and recovery", and a shelf page that lists them.

The voice does not read pages. It reads **narration scripts**: one file per piece, with a version number, its exact spoken lines and a record of who approved those words. A script is not new writing. It must match its idea page word for word: the one-line summary, the one-minute version and the three check-yourself questions, cut into sentences. The listener's own device speaks them one sentence at a time, and the page marks the sentence being spoken.

| What the listener gets | How |
|---|---|
| Listen, pause, resume | One button at the top and one in a bar at the bottom of the screen |
| The place is never lost | The spoken sentence is marked with a bar and a glow. Tap any sentence to start from it. Back and Skip move one sentence. |
| Slow, normal or brisk | Three speed buttons |
| A choice of voice | The on-device English voices the device shares with the page, best first. Novelty voices are ranked last. Online voices are never listed. |
| Pause and reflect | After the one-minute version the voice stops and asks one question. What is typed stays on the screen and goes nowhere. |
| Think first, then hear | Each check-yourself question is spoken, the voice waits, and the answer is spoken when the listener asks for it. |
| A light, not a face | A soft light brightens while the voice speaks. It can be switched off. Nothing on the page looks like a person. |
| Works without a voice | With no speech feature, a silent one, or only online voices, the sentences pace silently and the page says why. |

There is no recorded audio, no generated audio and no voice service chosen by this app.

## Files

```
psychology/listening/
  scripts/<idea>.json (eight)  the narration scripts: versioned, with an approval record. The only source of spoken words.
  spoken-scripts.js            generated register of those scripts. The only place the engine takes words from.
  listening.js                 the engine: one file, no libraries
  listening.css                styles (uses ../room.css for palette and type)
  index.html                   the shelf; runs no script
  <idea>.html (eight)          generated; do not edit by hand
  catalog.json                 generated
tools/build-mind-listening.py     checker and builder
tools/mind-listening-inventory.mjs
tests/mind-listening.mjs          contract tests, including seventeen refusals
tests/mind-listening-browser.mjs  browser tests with stand-in voices
tests/fixtures/mind-listening/    refusal fixtures
evidence/mind-listening/
```

## Build and test

```
python3 tools/build-mind-listening.py                  # write pages and register from the scripts
python3 tools/build-mind-listening.py --check          # fail if anything is stale
python3 tools/build-mind-listening.py --draft-scripts  # write a version 1 draft for an idea that has no script; never overwrites
python3 tools/build-mind-listening.py --release-check  # fail while any script is still a draft
node --test tests/mind-listening.mjs
node tests/mind-listening-browser.mjs                  # needs playwright, as the other browser tests do
```

The catalog records the fingerprint of the engine, the stylesheet, the register and every script, so a change to any of them makes `--check` fail until the pages are rebuilt.

## How a script is approved

A script starts as a draft: `approval.status` is `draft` and it names no approver. Every page says so: "Narration script version 1. Draft, not yet reviewed or approved."

To approve a script, a reviewer who is not its author sets, in a reviewed commit:

```
"approval": { "status": "approved", "approvedBy": "<name>", "approvedOn": "YYYY-MM-DD", "approvedSha256": "<the script's linesSha256>", "note": "..." }
```

The builder refuses an approval with no name, no date, the author's own name, or a fingerprint that is not the fingerprint of exactly these lines. Approval covers one set of words. If the idea page changes, the old script no longer matches it and the builder stops until a new version of the script is written and reviewed. `--release-check` fails while any script is still a draft, so a release cannot ship draft narration by accident.

All eight scripts are drafts today.

## Promises, and where each is checked

1. **The voice reads from approved, versioned scripts, never from the page.** The engine speaks a line only when the page names a script and version that the register holds, the line's number is in that script, and the page shows exactly the script's words. The words spoken are the register's. Anything else is refused and shown in silence: a sentence changed on the page, an unknown line number, a sentence with no number, a sentence borrowing an approved number, a page naming an unknown script or another version, and a page with no register at all. Browser test 8 provokes every one.
2. **Scripture is never handed to a synthetic voice.** A script marked as containing scripture is refused by the builder. The builder refuses Gurmukhi in a script. At run time the engine refuses Gurmukhi script and anything inside an element marked `data-gurbani`, even when a script holds the line. Because only script lines can be spoken, romanized Gurbani or a translated quotation could be spoken only if a script held it. Every script records `containsScripture: false`, and approving a script means confirming that.
3. **Nothing new is said.** Every script matches its idea page word for word, and the builder refuses a script that does not.
4. **No number is spoken.** A number belongs on the reading page, beside its source. The builder refuses a spoken line that holds a digit or a number record.
5. **Only on-device voices are used.** A browser marks each voice as supplied by a local or a remote speech service (`localService`). The engine lists and uses only voices marked local, never the browser's unnamed default, and stays silent rather than hand the words to an online or unlabelled voice. The page says exactly that and no more: "This page uses only voices your browser reports as on-device, and the page itself sends nothing." See the limits below for what this does not prove.
6. **Nothing is generated live.** There is no AI model, no network call and no audio file.
7. **The page keeps nothing.** No storage, no cookies, no network. The reflection box has no name and no form. The engine source is searched for every storage and network feature, and the browser test counts storage, fetch, database, beacon and XHR calls while a whole piece is played. All are zero.
8. **Two scripts, both the app's own.** A piece's content security policy allows scripts from the app itself and nothing else: no inline script, no inline style, no outside resource, no media, no connections. The shelf allows no script at all.
9. **A screen reader gets an ordinary page.** Sentences are plain paragraphs, not buttons, and are not in the tab order. The page tells screen-reader users they do not need Listen. The narration engine does not try to be a screen reader. The light is hidden from assistive technology, can be switched off, does not pulse when reduced motion is asked for, and is never the only sign of playback: the button label, the status line, and a bar and `aria-current` on the spoken sentence say the same thing.
10. **English only**, as the idea pages are. Learning material, not diagnosis or treatment. The footer says so on every page.
11. **This lane adds files and edits one line of one existing file.** See below.

## The one existing file this lane edits

The idea lane has a test that says "this lane adds files and changes nothing that already exists". With the listening files present it would report them as files "added outside this lane". So `tests/mind-ideas.mjs` now sets aside the files the listening lane declares, in one import line and one filter. `tests/mind-listening.mjs` proves that undoing those two lines gives back the parent's file byte for byte, and checks the listening lane's own additions against its own list.

## How this differs from the idea pages' safety model

The idea pages run no script at all. A voice cannot be started without one. This lane therefore puts its two scripts in its own folder and leaves every reading page exactly as it was: script-free. A reader who never opens the listening room never loads them.

## Integration: what has to happen before this can join a release

1. **Base.** Built on `f9fbe75` (PR 98), which is built on `7c3b64a` (PR 96). Change `LISTENING_PARENT` in `tools/mind-listening-inventory.mjs` if the lane is moved.
2. **Existing tests are unchanged.** In the build workspace the 48 existing test files give 599 passes and 60 failures on the parent, and the same 599 and 60, test for test, with this lane added (`evidence/mind-listening/existing-tests.json`). Among those failures are the preservation tests described in `docs/mind-ideas/README.md`, which reject application files not yet declared in a release inventory. The fix is the same shared-file edit described there, and it was not made here.
3. **Approval.** Every script must be approved by someone other than its author, and `--release-check` must pass.
4. **Preview.** To show this room in the Mind & Body preview, add `psychology/listening/` as an overlay in `delivery/lanes.json` once the delivery pull request is merged. The room needs the idea pages overlay as well, because each piece links to its reading page.
5. **Shared files to coordinate:** a link from the idea pages and the Mind room home, the service worker's offline list, and the deployment manifest. None was touched.
6. **Independent review** of the engine, the builder and the eight scripts.
7. **A physical iPhone, a human ear, and an offline test.** See the limits.

## Known limits

- **No real voice was heard.** Every browser test uses a stand-in voice. Sound quality, pronunciation of terms such as "hypothalamus", and behaviour on a real iPhone are untested.
- **"On-device" is the browser's word, not a measurement.** The engine trusts the `localService` flag. It cannot see what a device's speech service does with the words. This has not been tested on a real phone with the network off. The test is simple and has not been done: turn on airplane mode, open a piece, tap Listen. Until it is done, the page claims only what the engine itself does.
- **Some browsers may mark no voice as local**, in which case this room stays silent on them by design.
- **iPhone voices.** Web pages on recent iPhones may be offered only the plainer built-in voices, and the list a page sees can differ from the Settings app. Each piece has a "What this device's voice can do" panel that reports the on-device voices, any online voices (never used), and whether the device shares a Punjabi or Hindi voice. The engine does not speak Punjabi in any case.
- **This is not the audiobook player.** A browser's speech feature may stop when the screen locks or the browser goes to the background, cannot be controlled from the lock screen or a car, and cannot be downloaded. Those need recorded or pre-made audio files and a different player. That player is the next piece of work in the blueprint, and this room is the free read-aloud beside it.
- **The breathing room is not changed.** The app already has a reviewed breathing room, so this lane does not add another. The shelf links to it.
- **Apart from button and label text, the reflection prompt is the only sentence written for this room** ("Where did this idea show up in your own week?"). It is part of each script, it is shown and not spoken, and it makes no claim.
- English teaching text inherits the idea pages' status: AI-assisted, not independently reviewed.
