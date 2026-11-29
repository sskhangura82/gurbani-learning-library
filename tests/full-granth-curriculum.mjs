import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {run} from '../tools/build-full-granth-curriculum.mjs';
import {LEVELS, LANGUAGES, pauseProjection, buildCandidateIndex, findCandidates} from '../tools/full-granth-model.mjs';

const read = async name => JSON.parse(await fs.readFile(new URL('../' + name, import.meta.url)));
const catalog = await read('collections/learning/catalog.json');
const alignment = await read('content-intake/full-granth/alignments.json');
const intake = await read('content-intake/full-granth/batches.json');
const sha = text => createHash('sha256').update(text).digest('hex');

test('The inventory regenerates from all verified source chunks without drift', async () => {
  const result = await run({check: true});
  assert.equal(result.originalGroups, 11019);
  assert.equal(result.originalRows, 128313);
  assert.equal(result.catalogBytes < 10 * 1024 * 1024, true);
});

test('Only the two admitted full-reader opening drafts have three-depth coverage', () => {
  assert.equal(catalog.status, 'INCOMPLETE_TEACHING');
  assert.deepEqual(catalog.collections.map(collection => [collection.id, collection.counts.units,
    collection.counts.lines, collection.counts.pages]), [['sggs', 5549, 60555, 1430], ['dasam', 5470, 67758, 1428]]);
  const admitted = [];
  for (const collection of catalog.collections) for (const group of collection.groups) {
    assert.equal(group.lineCount, group.lineIds.length);
    assert.equal(new Set(group.lineIds).size, group.lineIds.length);
    if (group.lessonId) admitted.push(collection.id + ':' + group.id);
    for (const language of LANGUAGES) for (const level of LEVELS)
      assert.equal(group.levels[language][level], group.lessonId ? 'DRAFT' : 'MISSING');
    assert.equal(group.review.qualified, 'PENDING');
  }
  assert.deepEqual(admitted, ['sggs:DMP', 'sggs:LLL']);
  assert.equal(catalog.summary.qualifiedApprovedGroups, 0);
});

test('Every missing group belongs once to a bounded whole-group batch in source order', () => {
  const expected = catalog.collections.flatMap(collection => collection.groups.filter(group => !group.lessonId)
    .map(group => collection.id + ':' + group.id));
  const actual = [];
  for (const batch of intake.batches) {
    const collection = catalog.collections.find(item => item.id === batch.collectionId);
    const groups = batch.groupIds.map(id => collection.groups.find(group => group.id === id));
    assert.equal(batch.status, 'NOT_AUTHORED');
    assert.equal(batch.assignedTo, null);
    assert.equal(batch.groups, groups.length);
    assert.equal(batch.groups <= 24, true);
    assert.equal(batch.sourceRows, groups.reduce((sum, group) => sum + group.lineCount, 0));
    assert.equal(batch.sourceRows <= 240 || groups.length === 1, true);
    assert.deepEqual(batch.groupHashes, groups.map(group => group.unitSha256));
    assert.equal(batch.manifestSha256, collection.manifest.sha256);
    for (const group of groups) {
      assert.equal(group.sectionId, batch.sectionId);
      assert.equal(group.batchId, batch.id);
      actual.push(collection.id + ':' + group.id);
    }
  }
  assert.deepEqual(actual, expected);
  assert.equal(new Set(actual).size, 11017);
  assert.equal(intake.status, 'NOT_LAUNCHED');
});

test('Candidate matching removes only declared ASCII pause marks and whitespace', () => {
  assert.equal(pauseProjection('  ਨਾਮੁ, ਸਦਾ; ਸਚੁ.  ॥੧॥ '), 'ਨਾਮੁ ਸਦਾ ਸਚੁ ॥੧॥');
  for (const [left, right] of [['ਨਾਮੁ', 'ਨਾਮ'], ['ਸਚੁ ॥੧॥', 'ਸਚੁ ॥੨॥'],
    ['ਸਚੁ ॥', 'ਸਚੁ'], ['ਸਚੁ :', 'ਸਚੁ'], ['ਸਚੁ ।', 'ਸਚੁ ॥']]) {
    assert.notEqual(pauseProjection(left), pauseProjection(right));
  }
  const group = (id, rows) => ({id, lines: rows.map((text, index) => ({id: id + index, text}))});
  const groups = [group('A', ['ਮੰਗਲੁ ॥', 'ਨਾਮੁ; ਸਚੁ ॥']), group('B', ['ਮੰਗਲੁ ॥', 'ਹੋਰੁ ॥'])];
  const before = JSON.stringify(groups), index = buildCandidateIndex(groups);
  assert.equal(findCandidates([{text: 'ਮੰਗਲੁ ॥'}], index).length, 2);
  assert.equal(findCandidates([{text: 'ਨਾਮੁ ਸਚੁ ॥'}], index)[0].relation, 'PAUSE_MARK_PROJECTION');
  assert.equal(findCandidates([{text: 'ਨਾਮੁ; ਸਚੁ ॥'}], index)[0].scope, 'PARTIAL_GROUP');
  assert.equal(findCandidates([{text: 'ਨਾਮ ਸਚੁ ॥'}], index).length, 0);
  assert.equal(JSON.stringify(groups), before);
});

test('Companions retain raw differences and never claim teaching admission', () => {
  assert.equal(alignment.matches.length, 835);
  assert.equal(alignment.ambiguous.length, 1);
  assert.equal(alignment.ambiguous[0].sourceUnitId, 'mool');
  assert.equal(alignment.unmatched.length, 114);
  const companions = catalog.collections.flatMap(collection => collection.groups.flatMap(group => group.companions));
  assert.equal(companions.length, alignment.matches.length);
  assert.equal(new Set(companions.map(item => item.id)).size, companions.length);
  for (const entry of alignment.matches) {
    assert.equal(entry.status, 'COMPANION_ONLY');
    assert.equal(companions.some(item => item.id === entry.id), true);
    assert.equal(entry.fullReaderLineIds.length, entry.sourceLineIds.length);
    if (entry.relation === 'RAW_EXACT_SEQUENCE') assert.equal(entry.differences.length, 0);
    else assert.equal(entry.differences.length > 0, true);
    for (const difference of entry.differences) {
      assert.notEqual(difference.sourceText, difference.fullReaderText);
      assert.equal(pauseProjection(difference.sourceText), pauseProjection(difference.fullReaderText));
      assert.equal(sha(difference.sourceText), difference.sourceSha256);
      assert.equal(sha(difference.fullReaderText), difference.fullReaderSha256);
    }
  }
  assert.equal(companions.some(item => item.id === 'japji:mool'), false);
});

test('Actual Punjabi fields are counted separately from English and from complete new lessons', () => {
  assert.equal(catalog.summary.existingAuthoredStudies, 950);
  assert.equal(catalog.summary.existingLineMeaningPairs, 4514);
  const jaap = catalog.companionCourses.find(course => course.id === 'jaap');
  assert.deepEqual(jaap.fieldCoverage.closeReading, {en: 199, pa: 79});
  const anand = catalog.companionCourses.find(course => course.id === 'anand');
  assert.deepEqual(anand.fieldCoverage.closeReading, {en: 40, pa: 1});
  const farid = catalog.companionCourses.find(course => course.id === 'salok-farid');
  assert.equal(farid.authoredStudies, 64);
  assert.equal(farid.sourceUnits, 130);
  assert.equal(farid.lineMeaningPairs, 141);
  const sukhmani = catalog.companionCourses.find(course => course.id === 'sukhmani');
  assert.equal(sukhmani.authoredStudies, 217);
  assert.equal(sukhmani.alignment.unique, 217);
});

test('Every Japji companion opens the preserved reader with explicit Contents guidance', async () => {
  const source = (await fs.readFile(new URL('../js/japji-full-data.js', import.meta.url))).toString();
  const data = JSON.parse(source.slice(source.indexOf('=') + 1).trim().replace(/;$/, ''));
  const titles = new Map(data.units.map(unit => ['japji:' + unit.id, unit.title]));
  const companions = catalog.collections.flatMap(collection => collection.groups.flatMap(group => group.companions));
  const japji = companions.filter(companion => companion.courseId === 'japji');
  assert.equal(japji.length, 41);
  for (const companion of japji) {
    assert.equal(companion.readerPath, '../../full-japji.html');
    assert.equal(companion.entryMode, 'CHOOSE_PASSAGE_IN_READER');
    assert.equal(companion.title, titles.get(companion.id));
    assert.equal(companion.navigationNote, 'Open Contents in the Japji reader and choose ' + titles.get(companion.id) + '.');
  }
  assert.equal(catalog.companionCourses.find(course => course.id === 'japji').readerPath, '../../full-japji.html');
  for (const companion of companions.filter(companion => companion.courseId !== 'japji')) {
    assert.equal(companion.entryMode, undefined);
    assert.equal(companion.navigationNote, undefined);
  }
});

