# Breathing room completion — handoff (28 November 2026)

Base: `origin/quiet` at `086c3177d0a448fdb33adab615cfd94f6ff36f57`. Branch: `claude/breathing-room-completion-20261128`. Delivered as a patch because this session has no push access.

## What the founder approved

Asked "Is the breathing room complete?", the founder chose:

- Four more practices: humming breath, find your pace, a belly-breathing lesson and alternate-nostril breathing.
- An optional ਵਾਹਿ / ਗੁਰੂ word companion in the Simran Room, off by default.
- Soft tones (off by default), keeping the screen awake, and a session length with a gentle ending.
- A 0–10 feeling check that is shown, then forgotten.

## What changed

### Practices (8 in total)

| Practice | Group | How it runs | Evidence named | What it does not claim |
| --- | --- | --- | --- | --- |
| Even breathing, longer exhale | Start here | Timed, standard or shorter | Marchant 2025; Fincham 2023 | Unchanged timings |
| Humming breath (new) | Start here | 4 s in, 6 s hum; shorter 3/5 | Weitzberg & Lundberg 2002; Hatha Yoga Pradipika 2.68 | No calming or treatment claim; no breath retention |
| Find your pace (new) | Start here | 7, 6.5, 6, 5.5, 5 or 4.5 breaths a minute, equal halves, starts at 6 | Shaffer & Meehan 2020; Fincham 2023 | Does not measure anyone or find a resonance rate |
| Cyclic sighing | Start here | Unchanged: self-paced first, optional 4–1–8 | Balban 2023; Wang 2026 | Unchanged |
| Belly breathing lesson (new) | Start here | Five steps read at your own pace; no timer | Hopper 2019 (three studies only) | No stress-benefit promise |
| Box breathing | More practices | Unchanged | Marchant 2025; McAllister 2026 | Unchanged |
| Alternate-nostril breathing (new) | More practices | Left in, right out, right in, left out; 4 s each, shorter 3 s | Nam 2024; Hatha Yoga Pradipika 2.7–2.10 | Not a blood-pressure treatment; no retention |

Every record now has a `group`, a `paceChoice`, a bilingual `origin` ("where this comes from") and a bilingual practice-specific `caution`. The schemas moved to v2 because the record shape changed. The validator:

- Requires at least one `study-*` research summary for every practice.
- Allows traditional texts as `text-*` anchors, used only by `tradition-adaptation` standard paces.
- Keeps holds out of the "Start here" list.
- Accepts breaths-per-minute choices only as the six fixed equal-half rates, labelled `comfort-choice`.
- Accepts lessons only as 2–6 untimed `step` records with no pace.

### Room features (all off the record; nothing is stored or sent)

- **Session length.** Until I stop, 1, 2, 3 (default), 5 or 10 minutes. A paced cyclic sigh suggests 5 minutes until the person picks a length.
  - The guide finishes the current whole round.
  - It then shows "Breathe normally" for about 20 seconds, then a quiet completion message.
  - A small line says roughly how much time is left. There is no clock.
- **Keep the screen awake.** On by default. Uses the Screen Wake Lock API, requested on Begin and released on every exit. An unsupported browser is told plainly. The existing safe stop on a dimmed or hidden screen is unchanged.
- **Soft tones.** Off by default. Generated sine tones are made inside the Begin gesture: higher for in, lower for out, softer for holds, and a low closing tone. There are no recordings or voices. The tone context closes with the guide. Untimed practices never create one.
- **Gentle vibration.** Off by default. Offered only where the browser supports it (Android, not iPhone).
- **Check in before and after.** Off by default.
  - Before Begin: 0–10 buttons and Skip. After completion or Stop: the same.
  - Shows "Before X · After Y. Shown here only…" with no interpretation, trend or score.
  - Kept in memory only. Cleared on a new beginning, when the check-in is turned off, or when the page is left.
- **Grouped catalogue.** A "More practices" heading on desktop and option groups in the phone selector.
- **Desktop choice symbols.** A pre-existing overlap of the ◯ symbol with practice names on desktop is fixed.

### Simran Room word companion

The companion is off by default. The options are:

- Off.
- ਵਾਹਿ with the in-breath · ਗੁਰੂ with the out-breath.
- The reverse.

During the sitting, the word changes only when tapped, or with the space bar when focus is not on a control. There is no timer, count or sound. Pausing hides it. The note says:

- The Naam and the way to practise it are given by the Panj Pyare at Amrit Sanchar.
- Some teach the words the other way round.
- Many remember Waheguru without linking it to the breath.

The room's text no longer says "no prescribed technique" without qualification. It now says no technique is prescribed and the companion stays off unless chosen.

### Sources page

- Four research summaries added, each with Punjabi summaries: `study-shaffer`, `study-weitzberg`, `study-nam` and `study-hopper`.
- A Hatha Yoga Pradipika note (`text-hatha-yoga-pradipika`) added in the yoga section. It links Pancham Sinh's 1914 translation and states plainly that these settings borrow only the gentle outer shape, with no claim to the text's spiritual aims or to Gurmat.
- Four new table rows added.
- The "research catalogue" paragraph updated. 4–7–8 is still not offered.

## Preservation

- **New layer.** `tests/helpers/breathing-completion-scope.mjs` with `evidence/breathing-room-completion/change-scope.json`. It verifies exactly:
  - 14 changed application files.
  - 4 added records.
  - 2 tools.
  - The worker: same behaviour, new cache version `0.36-breathing-completion-20261128-1`, 139 → 143 assets.
- **How it hands off.** It then hands the older layers the exact base bytes and inventory. Everything outside its delta passes through untouched, so the older layers keep checking it.
- **Integration scope.** `tests/helpers/integration-scope.mjs` now calls this layer first.
- **Historical read chain.** The chain in `tests/library-script-integrity-inputs.mjs` uses it as its innermost "current bytes" read.
- **Earlier Simran check.** The earlier "Simran untouched" check (`tests/meditation-preservation.mjs`) now reads Simran through the verified completion parent.
- **Worker repinning tests.** In `tests/integration-preservation.mjs` these now target the completion worker, whose layer owns it.
- **Unchanged.** No earlier evidence or historical scope record was rewritten.

## Local results (desktop Chromium 153, emulated phone sizes)

| Check | Result |
| --- | --- |
| All 41 `node:test` files | 580 pass, 1 fail. The failure needs the external `GLP_SGGS_INDEX` packet and also fails at the base. 23 skipped. |
| `tests/breathing-core.mjs` | 55 pass, including new checks for rates, lessons, alternating sides, origins/cautions and placeholders |
| `tests/breathing-browser.mjs` | 97 pass, 0 fail, 98 privacy audits with zero storage, fetch, IndexedDB, beacon or cookie use (`evidence/breathing-room-completion/browser/report.json`) |
| `tests/simran-session-browser.mjs` | 10 pass, including the companion (`evidence/breathing-room-completion/simran/report.json`) |
| `tests/meditation-room.mjs` | 16 pass |
| `tests/learning-practice-offline.mjs` | PASS (12 checks) |
| `tests/library-script-integrity-offline.mjs` | PASS (7 checks), with the four declared additions |
| `tests/service-worker.mjs` | 9 PASS |
| `tools/refresh-app-sri.mjs --check`, `tools/build-app-bundles.mjs --check`, `tools/build-breathing-practices.mjs` | PASS |

Six standalone scripts also fail at the base in this environment (Chromium path or packet inputs), so they are not regressions. They are `knowledge-search-review-rerun`, `build-sw`, `hukamnama-foundation`, `r7-offline`, `r7-lifecycle` and `r7-browser`.

## Not done / needs a person

- No physical iPhone, Android, Safari or VoiceOver testing. Wake lock, tones on the silent switch, and vibration are browser-emulated only.
- The Punjabi wording for the new practices, messages and sources needs a fluent reviewer.
- Independent review of the evidence wording, the Hatha Yoga Pradipika framing and the Simran companion note.

## Reproduce

```sh
node tools/build-breathing-practices.mjs
node --test tests/breathing-core.mjs tests/meditation-preservation.mjs tests/meditation-review-r2-preservation.mjs tests/meditation-review-r3-preservation.mjs tests/gurmat-breath.mjs tests/gurbani-learning-inputs.mjs tests/integration-preservation.mjs tests/library-script-integrity-inputs.mjs
node tests/service-worker.mjs
CHROMIUM_PATH=/path/to/chromium node tests/breathing-browser.mjs
CHROMIUM_PATH=/path/to/chromium node tests/simran-session-browser.mjs
```
