import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {emptyTiming, putCue, lineAt} from '../collections/source-reader/read-along-core.mjs';
import {createReadAlongSource} from '../collections/source-reader/read-along-source.mjs';
import {lineWeight, readingPace, estimateLineAt, paceNote, PACE_BASIS, PACE_WINDOW, LINE_PAUSE,
  SPARSE_STRETCH} from '../collections/source-reader/read-along-pace.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const video = 'M7lc1UVf-VE';
const bytes = name => fs.readFile(path.join(root, name));
const source = createReadAlongSource({baseURL: new URL('https://source.invalid/collections/source-reader/read-along.bundle.mjs'),
  fetcher: async url => new Response(await bytes(new URL(url).pathname.slice(1)))});
const reading = await source.japji();
const pace = readingPace(reading.lines);
const ids = reading.lines.map(line => line.id);
const marks = (...pairs) => pairs.reduce((map, [seconds, line]) =>
  putCue(map, reading, Math.round(seconds * 1000), line === null ? null : ids[line]), emptyTiming(video, reading));
const at = (map, seconds, duration) => estimateLineAt(map, pace, seconds, duration);
const between = (from, to) => pace.before[to] - pace.before[from];

test('A line weighs its Gurmukhi letters plus one fixed pause; signs, numbers and dandas add nothing', () => {
  assert.equal(lineWeight('ਸਤਿ ਨਾਮੁ'), 4 + LINE_PAUSE);
  assert.equal(lineWeight('ਸਤਿ ਨਾਮੁ ॥੧॥'), 4 + LINE_PAUSE, 'verse number and dandas are not recited');
  assert.equal(lineWeight('ੴ'), 1 + LINE_PAUSE);
  assert.equal(lineWeight(''), 1 + LINE_PAUSE, 'an empty line still takes a moment');
  assert.equal(lineWeight(null), 1 + LINE_PAUSE);
  assert.equal(lineWeight('abc 123'), 1 + LINE_PAUSE, 'no Gurmukhi letters');
  assert.ok(lineWeight(reading.lines[0].text) > lineWeight('॥ ਜਪੁ ॥'), 'the Mool Mantar outweighs the short title');
});

test('Weights follow the reading in order with running totals, and malformed readings are refused', () => {
  assert.equal(pace.ids.length, reading.lines.length);
  assert.deepEqual(pace.ids, ids);
  assert.equal(pace.before[0], 0);
  assert.equal(pace.before.at(-1), pace.weights.reduce((sum, weight) => sum + weight, 0));
  for (const [index, id] of ids.entries()) assert.equal(pace.index.get(id), index);
  assert.throws(() => readingPace([]), /PACE_LINES/);
  assert.throws(() => readingPace([{id: 'a', text: 'ਸ'}, {id: 'a', text: 'ਸ'}]), /PACE_LINES/);
  assert.throws(() => readingPace([{text: 'ਸ'}]), /PACE_LINES/);
});

test('Nothing is estimated without a mark, before the first mark, or on an unusable clock', () => {
  const empty = emptyTiming(video, reading), one = marks([30, 2]);
  assert.equal(at(empty, 10, 600), null);
  assert.equal(at(one, 29.999, 600), null, 'before the first mark nothing is known');
  for (const clock of [NaN, -1, Infinity, undefined]) assert.equal(at(one, clock, 600), null);
  assert.equal(estimateLineAt(one, null, 40, 600), null);
  assert.equal(estimateLineAt(null, pace, 40, 600), null);
});

test('Where the listener marked every line, the estimate is exactly the marked line', () => {
  let map = emptyTiming(video, reading);
  for (let line = 0; line < 12; line++) map = putCue(map, reading, 5000 + line * 4000, ids[line]);
  map = putCue(map, reading, 5000 + 12 * 4000, null);
  for (let ms = 0; ms <= 60000; ms += 250) {
    const asserted = lineAt(map, ms / 1000), estimate = at(map, ms / 1000, 900);
    assert.equal(estimate?.lineId ?? null, asserted, 'same line at ' + ms + ' ms');
    if (estimate) assert.equal(estimate.basis, PACE_BASIS.MARKED);
  }
});

test('Lines between two marks share that stretch in proportion to their weights, in order', () => {
  const map = marks([10, 0], [70, 6]);                 // lines 0..5 are recited between 10 s and 70 s
  const perUnit = 60000 / between(0, 6);
  let start = 10000;
  for (let line = 0; line < 6; line++) {
    const end = start + pace.weights[line] * perUnit, middle = (start + end) / 2000;
    const found = at(map, middle, 900);
    assert.equal(found.index, line);
    assert.equal(found.basis, line === 0 ? PACE_BASIS.MARKED : PACE_BASIS.BETWEEN_MARKS);
    assert.ok(Math.abs(found.startMs - start) <= 1 && Math.abs(found.endMs - end) <= 1);
    start = end;
  }
  assert.equal(at(map, 70, 900).index, 6, 'the second mark is honoured exactly');
  assert.equal(at(map, 69.999, 900).index, 5);
});

test('After the latest mark the text keeps the pace measured from the listener’s own marks', () => {
  const map = marks([20, 3], [50, 8]);                 // five lines took 30 s
  const perUnit = 30000 / between(3, 8);
  assert.equal(at(map, 50, 900).basis, PACE_BASIS.MARKED);
  let start = 50000;
  for (let line = 8; line < 14; line++) {
    const end = start + pace.weights[line] * perUnit;
    const found = at(map, (start + end) / 2000, 900);
    assert.equal(found.index, line);
    assert.equal(found.basis, line === 8 ? PACE_BASIS.MARKED : PACE_BASIS.MEASURED_PACE);
    assert.ok(Math.abs(found.msPerUnit - perUnit) < 1e-6);
    start = end;
  }
  // The recording's length plays no part once a pace has been measured.
  assert.deepEqual(at(map, 75, 900), at(map, 75, 99999));
  assert.deepEqual(at(map, 75, 900), at(map, 75, undefined));
});

test('A reciter who speeds up is followed: only the most recent marked stretches set the pace', () => {
  const pairs = [];
  let seconds = 0;
  for (let line = 0; line <= 20; line++) {                 // slow start, then twice as fast
    pairs.push([seconds, line]);
    seconds += pace.weights[line] * (line < 10 ? 0.4 : 0.2);
  }
  const map = marks(...pairs), last = at(map, pairs.at(-1)[0] + 0.01, 3000);
  assert.ok(PACE_WINDOW < 10);
  assert.ok(Math.abs(last.msPerUnit - 200) < 1, 'measured from the recent, faster stretch: ' + last.msPerUnit);
});

test('One mark alone gives a rough estimate to the end of the recording, and says so', () => {
  const map = marks([40, 0]);
  const share = (1240000 - 40000) / between(0, ids.length);
  const second = at(map, (40000 + pace.weights[0] * share + 1) / 1000, 1240);
  assert.equal(at(map, 40, 1240).basis, PACE_BASIS.MARKED);
  assert.equal(second.index, 1);
  assert.equal(second.basis, PACE_BASIS.TO_END_OF_RECORDING);
  assert.equal(at(map, 1239.9, 1240).index, ids.length - 1, 'the text ends with the recording');
  assert.equal(at(map, 60, undefined), null, 'no recording length, nothing to assume');
  assert.equal(at(map, 60, 30), null, 'a recording shorter than the mark cannot be used');
  assert.match(paceNote(PACE_BASIS.TO_END_OF_RECORDING), /Rough estimate/);
});

test('A marked pause only stops the text at its own time; it never implies the reading ended there', () => {
  // The reviewer's case: line 1 marked at the start and a pause ten seconds later. The text must not race to its end.
  // Before the pause the page shows exactly what it would show with no pause marked at all.
  const early = marks([0, 0], [10, null]), start = marks([0, 0]);
  for (const duration of [600, 3600, undefined]) {
    for (const seconds of [0, 5, 9, 9.999]) {
      const found = at(early, seconds, duration), free = at(start, seconds, duration);
      assert.ok(found.index <= (free?.index ?? 0), 'never further on than the pace alone at ' + seconds + ' s');
      assert.ok(found.index < 20, 'nowhere near the end of a ' + ids.length + '-line reading: line ' + (found.index + 1));
    }
    assert.equal(at(early, 10, duration), null, 'the pause shows no line');
    assert.equal(at(early, 300, duration), null);
  }
  // With a long recording, ten seconds is less than the marked line itself would take: the line simply holds.
  for (const seconds of [0, 5, 9.999]) {
    assert.equal(at(early, seconds, 3600).index, 0);
    assert.equal(at(early, seconds, 3600).basis, PACE_BASIS.MARKED);
  }
  assert.equal(at(early, 9, undefined).index, 0, 'and with no known recording length');
  // A far pause after a single mark: the rough pace from the recording's length carries on up to the pause,
  // exactly as it would with no pause marked, and the pause then stops it.
  const far = marks([15, 0], [315, null]), alone = marks([15, 0]);
  for (const seconds of [100, 200, 314.9]) assert.deepEqual({...at(far, seconds, 1215)}, {...at(alone, seconds, 1215)});
  const reached = at(far, 314.9, 1215);
  assert.equal(reached.basis, PACE_BASIS.TO_END_OF_RECORDING);
  assert.ok(reached.index > 0 && reached.index < ids.length - 1, 'the pause does not pull the text to its last line');
  assert.equal(at(far, 315, 1215), null, 'after the pause no line is shown');
  assert.equal(at(far, 1200, 1215), null);
  assert.equal(at(far, 200, undefined).index, 0, 'with no recording length the marked line simply holds until the pause');
  assert.equal(at(far, 200, undefined).basis, PACE_BASIS.MARKED);
  // A close pause after carefully marked lines belongs to the last marked line alone.
  const careful = marks([0, 0], [6, 1], [12, 2], [19, null], [40, 3]);
  assert.equal(at(careful, 18.9, 900).index, 2);
  assert.equal(at(careful, 18.9, 900).basis, PACE_BASIS.MARKED);
  assert.equal(at(careful, 30, 900), null, 'the marked pause shows no line');
  assert.equal(at(careful, 40, 900).index, 3);
  // A far pause after sparse marks: the measured pace carries the text on, up to the pause.
  const perUnit = 12000 / between(0, 2);
  const sparse = marks([0, 0], [12, 2], [12 + (SPARSE_STRETCH * pace.weights[2] * perUnit + between(2, 6) * perUnit) / 1000, null]);
  const later = at(sparse, 12 + (between(2, 4) * perUnit + 10) / 1000, 900);
  assert.equal(later.index, 4);
  assert.equal(later.basis, PACE_BASIS.MEASURED_PACE);
  // Whatever the marks, the line shown just before a pause is never further on than the pace alone would reach.
  for (const pauseAt of [20, 60, 180, 500]) {
    const map = marks([10, 0], [pauseAt, null]), before = at(map, pauseAt - 0.001, 600), free = at(marks([10, 0]), pauseAt - 0.001, 600);
    assert.ok(before.index <= free.index, 'pause at ' + pauseAt + ' s');
  }
});

test('A repeated or earlier line is the listener’s decision and is never smoothed over', () => {
  const map = marks([0, 4], [10, 5], [20, 4], [30, 5], [40, 6]);
  assert.equal(at(map, 15, 900).index, 5);
  assert.equal(at(map, 25, 900).index, 4, 'the repeat is shown as marked');
  assert.equal(at(map, 25, 900).basis, PACE_BASIS.MARKED);
  // The pace after the repeat is measured only from the forward run that follows it.
  const after = at(map, 40.01, 900);
  assert.ok(Math.abs(after.msPerUnit - 20000 / between(4, 6)) < 1e-6);
});

test('Estimates never run backwards, never leave the text, and stop when the text is finished', () => {
  const map = marks([12, 0], [48, 5]);
  let previous = -1, finished = false;
  for (let ms = 12000; ms < 4000000; ms += 500) {
    const found = at(map, ms / 1000, 4000);
    if (!found) { finished = true; continue; }
    assert.equal(finished, false, 'no line reappears after the text has finished');
    assert.ok(found.index >= previous && found.index < ids.length);
    assert.ok(found.startMs <= ms && ms < found.endMs + 1);
    assert.ok(Object.isFrozen(found));
    previous = found.index;
  }
  assert.equal(previous, ids.length - 1);
  assert.equal(finished, true);
});

test('The estimate reads the media clock only, so a changed playback speed needs no correction', () => {
  // The same media time gives the same line whatever the wall clock or playback rate did to reach it.
  const map = marks([20, 3], [50, 8]);
  assert.deepEqual(at(map, 61.25, 900), at(map, 61.25, 900));
  assert.equal(estimateLineAt.length, 4, 'no wall-clock or rate argument exists');
});

test('The weight rule tracks a real recitation: published part lengths within a few percent', async () => {
  const fixture = JSON.parse(await bytes('tests/fixtures/read-along-pace/japji-part-lengths.json'));
  const text = await bytes('js/japji-full-data.js').then(String);
  const japji = JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1));
  const rows = japji.units.filter(unit => unit.id in fixture.lengths).map(unit => {
    const [minutes, seconds] = fixture.lengths[unit.id].split(':').map(Number);
    return {seconds: minutes * 60 + seconds, weight: unit.lines.reduce((sum, line) => sum + lineWeight(line.text), 0), lines: unit.lines.length};
  });
  assert.equal(rows.length, 32);
  const error = key => {
    const scale = rows.reduce((sum, row) => sum + row[key] * row.seconds, 0) / rows.reduce((sum, row) => sum + row[key] ** 2, 0);
    const errors = rows.map(row => Math.abs(scale * row[key] - row.seconds) / row.seconds);
    return {mean: errors.reduce((a, b) => a + b) / errors.length, worst: Math.max(...errors)};
  };
  const byWeight = error('weight'), byLineCount = error('lines');
  assert.ok(byWeight.mean < 0.06, 'mean error ' + byWeight.mean);
  assert.ok(byWeight.worst < 0.16, 'worst error ' + byWeight.worst);
  assert.ok(byLineCount.mean > 2.5 * byWeight.mean, 'counting lines alone is far worse: ' + byLineCount.mean);
});
