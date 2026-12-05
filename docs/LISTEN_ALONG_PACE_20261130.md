# Listen Along: keeping pace with the recitation

Builder record, 30 November 2026. Unreviewed. Tested with a simulated player only; not yet tried with a real YouTube recording on a phone.

## What changed for the listener

Before this change the text moved only to lines the listener had marked by hand. A full Japji Sahib is several hundred lines, so in practice nobody would mark it all, and the text sat still.

Now there is one new switch on the Listen page: **Keep pace between my marks**. It starts **off**, so the page behaves exactly as it did before until the listener chooses it. (The first version of this change started it on; the independent review asked for off.)

- Mark the line being recited **once**: the text starts moving from that line, assuming the text runs to the end of the recording. This is rough, and the page says so.
- Mark a **second** line later on: the text now moves at this reciter's actual speed, measured from those two marks.
- Every further mark corrects it. If the reciter speeds up or slows down, the newest marks decide the pace.
- A line the listener marked is shown with a solid border ("Timed line"). A line the page worked out is shown with a dashed border ("Estimated line").
- With the switch off, which is how the page opens, only marked lines are shown, as before.

## Rules it keeps

1. **Marks are the only timings that are stored or exported.** An estimate is worked out again from the marks each time; it is never written into the listener's timing record, never exported, never imported.
2. **A mark always wins.** At the moment of a mark, the marked line is shown, whatever the estimate would have said.
3. **A marked pause or end only stops the text at its own time.** No line is shown during a pause the listener marked, and a pause is never read as "the reading finished here". Before the pause the text moves exactly as it would with no pause marked; a pause that follows a marked line closely belongs to that line alone. (The first version treated "one line marked, then a pause" as the whole reading fitting in between, which raced the text to its last line. The independent review caught it; a test now holds the reviewer's case.)
4. **A repeated or earlier line is the listener's decision.** If the reciter goes back, the listener marks it and the page shows exactly that. It is not smoothed over.
5. **It reads the recording's own clock.** Changing playback speed, pausing or seeking needs no correction, because the page asks the player where the recording is, not how much time has passed.
6. **No scripture text is touched.** The module only counts letters in lines the reader has already verified. It changes, reorders and stores nothing.
7. **No new network or storage access.** The module is plain arithmetic. No audio is analysed, nothing is sent anywhere, no captions or transcripts are fetched.

## How the estimate works

Each line is given a weight: the number of Gurmukhi letters in it, plus 2 for the pause at the end of the line. Vowel signs, numbers and the ॥ marks add nothing.

- **Between two marks:** the lines in between share that stretch of time in proportion to their weights.
- **After the latest mark:** the page measures time-per-weight over the listener's most recent marked stretches (up to 6) and continues at that pace until the text ends.
- **With only one mark:** the remaining text is spread over the remaining length of the recording. If the recording's length is not known, nothing is estimated.
- **Before the first mark:** nothing is shown. The page cannot know where the recitation starts in a video with an introduction.

## How well the weight rule fits a real recitation

Measured against the published track lengths of one commercial recording in which each part of Japji Sahib is recited 11 times (32 parts were available: pauris 1 to 28 and 36 to 38, and the closing Salok). Only the lengths were used. No audio, text or timing from that recording is in this repository.

| Rule | Average error per part | Worst part |
|---|---|---|
| Letters + 2 per line (shipped) | 4.4% | 13.6% |
| Characters | 4.6% | — |
| An earlier vowel-length rule | 5.2% | — |
| Counting lines only | 17.3% | — |

The test `tests/youtube-read-along-pace.mjs` repeats this measurement from `tests/fixtures/read-along-pace/japji-part-lengths.json` and fails if the fit worsens.

### What this does and does not show

- It shows the weights predict how long a **whole pauri** takes for **one sung recording**, within a few percent.
- It does **not** show line-by-line accuracy. Within a pauri a reciter can linger on one line; the estimate will drift there until the next mark.
- It does **not** cover other reciters, spoken recitation, kirtan with long musical interludes, or other banis. Musical interludes are the main known weakness: the text will run ahead during an instrumental break unless the listener marks a pause.
- Drift builds up with distance from the last mark. A mark every pauri or so keeps it small; one mark for a whole recording is only a rough guide.

## What is not built

- **Automatic following with no marks at all.** That would need the page to hear the audio. A web page cannot listen to a YouTube player, and analysing a recording elsewhere raises rights questions that are the founder's to decide.
- **Shared timings.** Each listener's marks stay on their own device. A reviewed timing for a specific recording, published for everyone, would need permission from the recording's owner.

## Files

- `collections/source-reader/read-along-pace.mjs` — the estimate (new).
- `collections/source-reader/read-along.mjs` — uses it when the switch is on.
- `listen/index.html`, `listen/read-along.css` — the switch and the dashed "estimated" style.
- `collections/source-reader/read-along.bundle.mjs`, `tools/script-integrity/*`, `sw.js` — regenerated bundle, pins and offline list.
- `tools/listen-pace-inventory.mjs`, `tools/listen-pace-record.mjs`, `tests/helpers/listen-pace-scope.mjs`, `evidence/listen-pace/change-scope.json` — the declared boundary of this change, checked before any earlier layer's guard runs.
- `tests/youtube-read-along-pace.mjs` — 13 tests of the estimate, including the reviewer's pause case.

## To check it by hand

1. Open the Listen page, choose Japji Sahib, load a recording, and turn on "Keep pace between my marks".
2. Play. When the reciter begins a line, tap that line and choose to mark it.
3. Watch the dashed line move. A minute later, mark the line being recited again. The pace now belongs to that reciter.
4. Mark a pause: the highlight stops there and the text does not jump ahead.
5. Turn "Keep pace between my marks" off: only the marked lines are shown, as before.
