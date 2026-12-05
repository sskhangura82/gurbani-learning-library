// Estimated pace for Listen Along.
//
// The listener's own marks stay the only asserted timings (read-along-core
// `lineAt`). This module fills the lines the listener did not mark:
//   - between two marks, the lines in between share that stretch of the recording
//     in proportion to how long each line takes to recite;
//   - after the latest mark, the text keeps moving at the pace measured from the
//     listener's recent marks, so it follows this reciter's speed;
//   - after a single mark, with nothing yet to measure, it assumes the remaining
//     text runs to the end of the recording, and says so.
// A marked pause or end only stops the text at its own time; it is never read as
// "the reading finished here".
// It reads only the media clock handed to it. It never reads wall-clock time,
// never writes a mark, and returns null whenever it has nothing to go on. Every
// result names its basis so the page can label it as an estimate.
import {mediaTimeMs} from './read-along-core.mjs';

export const PACE_BASIS = Object.freeze({
  MARKED: 'MARKED',                       // the same answer the listener's marks assert
  BETWEEN_MARKS: 'BETWEEN_MARKS',         // shared out between two of the listener's marks
  MEASURED_PACE: 'MEASURED_PACE',         // carried forward at the pace of recent marks
  TO_END_OF_RECORDING: 'TO_END_OF_RECORDING' // one mark only: assumes the text ends with the recording
});

// How many of the latest marked stretches set the measured pace. Recent ones
// only, so the estimate follows a reciter who speeds up or slows down.
export const PACE_WINDOW = 6;

// A line's recitation weight: its Gurmukhi letters, plus a fixed allowance for
// the pause at the line's end. Vowel signs, verse numbers and dandas add nothing.
//
// Why so simple: checked against one real recitation's published per-pauri
// lengths (32 parts of Japji Sahib), this rule predicted each part's length to
// within 4.4% on average (worst 13.6%). Counting lines alone was off by 17%.
// Finer rules (long vowels, nasal signs, numbers) did no better, so they were
// left out. That check is at pauri level on one sung recording; it is not a
// line-by-line measurement, and other reciters will differ.
// See docs/LISTEN_ALONG_PACE_20261130.md.
export const LINE_PAUSE = 2;
const isLetter = code => (code >= 0x0A05 && code <= 0x0A39) || (code >= 0x0A59 && code <= 0x0A5E)
  || code === 0x0A72 || code === 0x0A73 || code === 0x0A74;
export function lineWeight(text) {
  if (typeof text !== 'string') return 1 + LINE_PAUSE;
  let letters = 0;
  for (const character of text.normalize('NFC')) if (isLetter(character.codePointAt(0))) letters++;
  return Math.max(1, letters) + LINE_PAUSE;
}

// One weight per line of a reading, in reading order, with running totals so a
// stretch of lines can be summed in constant time.
export function readingPace(lines) {
  if (!Array.isArray(lines) || !lines.length || lines.length > 2048) throw new Error('PACE_LINES');
  const ids = [], weights = [], before = [0], index = new Map();
  for (const line of lines) {
    if (!line || typeof line.id !== 'string' || index.has(line.id)) throw new Error('PACE_LINES');
    index.set(line.id, ids.length); ids.push(line.id);
    const weight = lineWeight(line.text); weights.push(weight);
    before.push(before[before.length - 1] + weight);
  }
  return Object.freeze({ids: Object.freeze(ids), weights: Object.freeze(weights), before: Object.freeze(before), index});
}

const span = (pace, from, to) => pace.before[to] - pace.before[from]; // weight of lines from..to-1

// Walk forward from line `from` at `msPerUnit`, starting at `startMs`, and
// return the line being recited at `time`, or null once the text has run out.
function walk(pace, from, limit, startMs, msPerUnit, time) {
  let begin = startMs;
  for (let line = from; line < limit; line++) {
    const end = begin + pace.weights[line] * msPerUnit;
    if (time < end) return {index: line, startMs: Math.round(begin), endMs: Math.round(end)};
    begin = end;
  }
  return null;
}

// The pace, in milliseconds per unit of weight, measured from the marked
// stretches that end at cue `last`: consecutive line marks moving forward
// through the text, the most recent PACE_WINDOW of them. Null if there is
// nothing to measure.
function measuredPace(cues, pace, last) {
  let time = 0, weight = 0, used = 0;
  for (let cue = last; cue > 0 && used < PACE_WINDOW; cue--) {
    const to = cues[cue], from = cues[cue - 1];
    if (to.lineId === null || from.lineId === null) break;
    const a = pace.index.get(from.lineId), b = pace.index.get(to.lineId);
    if (a === undefined || b === undefined || b <= a) break; // a repeat or a jump back ends the run
    time += to.at - from.at; weight += span(pace, a, b); used++;
  }
  return used && weight > 0 && time > 0 ? time / weight : null;
}

// When a pause or end mark follows a line mark, the stretch is that one line if
// its length is plausible for one line. If it is more than this many times
// longer than the line should take at the measured pace, the listener marked
// sparsely and the text is carried on through the stretch.
export const SPARSE_STRETCH = 2.5;

// The estimated line at a point on the media clock, or null.
// `map` is a validated timing map; `pace` comes from readingPace(reading.lines).
// A line whose start the listener marked is reported as MARKED, even where its
// end is estimated; every other line carries the basis of its estimate.
export function estimateLineAt(map, pace, mediaSeconds, durationSeconds) {
  const time = mediaTimeMs(mediaSeconds);
  const cues = map?.cues;
  if (time === null || !Array.isArray(cues) || !cues.length || !pace?.index) return null;
  let left = 0, right = cues.length;
  while (left < right) { const middle = (left + right) >>> 1; if (cues[middle].at <= time) left = middle + 1; else right = middle; }
  const at = left - 1;
  if (at < 0) return null;                       // before the first mark: nothing is known yet
  const cue = cues[at];
  if (cue.lineId === null) return null;          // the listener marked a pause or the end here
  const a = pace.index.get(cue.lineId);
  if (a === undefined) return null;
  const total = pace.ids.length;
  const answer = (found, basis, msPerUnit = null) => found && Object.freeze({
    lineId: pace.ids[found.index], index: found.index, basis: found.index === a ? PACE_BASIS.MARKED : basis,
    startMs: found.startMs, endMs: found.endMs, msPerUnit});
  const marked = endMs => answer({index: a, startMs: cue.at, endMs}, PACE_BASIS.MARKED);
  const next = cues[at + 1];
  if (next) {
    const b = next.lineId === null ? null : pace.index.get(next.lineId);
    if (b !== null && b !== undefined && b > a + 1) {
      // Unmarked lines lie between two marks: share the stretch out by weight.
      const msPerUnit = (next.at - cue.at) / span(pace, a, b);
      return answer(walk(pace, a, b, cue.at, msPerUnit, time), PACE_BASIS.BETWEEN_MARKS, msPerUnit);
    }
    if (b === null && a < total - 1) {
      // A marked pause only stops the text at its own time. It says nothing about how far the
      // reciter got, so it never sets the pace. Before it, the pace comes from the listener's
      // marks, or failing that from the recording's length; a pause close after the marked line
      // belongs to that line alone.
      const stretch = next.at - cue.at, measured = measuredPace(cues, pace, at), durationMs = mediaTimeMs(durationSeconds);
      const rough = measured === null && durationMs !== null && durationMs > cue.at ? (durationMs - cue.at) / span(pace, a, total) : null;
      const msPerUnit = measured ?? rough;
      if (msPerUnit !== null && stretch > SPARSE_STRETCH * pace.weights[a] * msPerUnit) {
        return answer(walk(pace, a, total, cue.at, msPerUnit, time), measured !== null ? PACE_BASIS.MEASURED_PACE : PACE_BASIS.TO_END_OF_RECORDING, msPerUnit);
      }
    }
    // The next line, a repeat, an earlier line or a close pause follows: this stretch is the marked line.
    return marked(next.at);
  }
  // After the latest mark.
  const msPerUnit = measuredPace(cues, pace, at);
  if (msPerUnit !== null) return answer(walk(pace, a, total, cue.at, msPerUnit, time), PACE_BASIS.MEASURED_PACE, msPerUnit);
  const durationMs = mediaTimeMs(durationSeconds);
  if (durationMs !== null && durationMs > cue.at) {
    const share = (durationMs - cue.at) / span(pace, a, total);
    return answer(walk(pace, a, total, cue.at, share, time), PACE_BASIS.TO_END_OF_RECORDING, share);
  }
  return null;
}

// A short, honest sentence for the page about where an estimate comes from.
export function paceNote(basis) {
  if (basis === PACE_BASIS.BETWEEN_MARKS) return 'Estimated between your marks';
  if (basis === PACE_BASIS.MEASURED_PACE) return 'Estimated from the pace of your marks';
  if (basis === PACE_BASIS.TO_END_OF_RECORDING) return 'Rough estimate from one mark. Mark another line to match this reciter’s pace';
  return '';
}
