// Frozen PR81/R2 contracts and their original negative controls, after actual R3 verification.
// The new R3 preservation suite separately tests the actual current candidate.
import assert from 'node:assert/strict';
import test from 'node:test';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {
  meditationReviewR2Scope as currentThenR2Scope, beforeMeditationReviewR2 as currentThenBeforeR2,
  MEDITATION_REVIEW_R2_BASE, MEDITATION_REVIEW_R2_PATHS, MEDITATION_REVIEW_R2_ADDITIONS,
  MEDITATION_REVIEW_R2_RECORD, MEDITATION_REVIEW_R2_VERSION
} from './helpers/meditation-review-r2-scope.mjs';
import {beforeMeditationReviewR3} from './helpers/meditation-review-r3-scope.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
// Capture the historical fixture once; each public R2 call still rechecks actual R3.
let fixture;
const historical = () => fixture ??= beforeMeditationReviewR3();
const read = async name => (await historical()).readFile(name);
const git = (...args) => execFileSync('git', args, {cwd: root, maxBuffer: 64 * 1024 * 1024});
const application = name => !/^(?:\.github|docs|evidence|tests|tools)\//.test(name);
const files = async () => (await historical()).files;
const fixtureOptions = ({readFile = read, listFiles = files} = {}) => ({
  historicalFixture: {readFile, listFiles}
});
const meditationReviewR2Scope = options => currentThenR2Scope(fixtureOptions(options));
const beforeMeditationReviewR2 = options => currentThenBeforeR2(fixtureOptions(options));
const prior = name => git('show', MEDITATION_REVIEW_R2_BASE + ':' + name);
const hash = value => createHash('sha256').update(value).digest('hex');
const oldRecord = 'evidence/meditation-breathing-room/change-scope.json';
async function changedRecord(change) {
  const record = JSON.parse(await read(MEDITATION_REVIEW_R2_RECORD)); change(record);
  return Buffer.from(JSON.stringify(record));
}
async function readWithRecord(change) {
  const record = await changedRecord(change);
  return name => name === MEDITATION_REVIEW_R2_RECORD ? Promise.resolve(record) : read(name);
}
async function readWithWorker(worker) {
  const record = await changedRecord(value => {value.worker.afterSha256 = hash(worker);});
  return name => name === 'sw.js' ? Promise.resolve(Buffer.from(worker))
    : name === MEDITATION_REVIEW_R2_RECORD ? Promise.resolve(record) : read(name);
}

test('R2 fixes its eight existing paths, nine additions, frozen PR80 base and exact fresh worker version', async () => {
  assert.equal(MEDITATION_REVIEW_R2_BASE, 'c21278102b1fa090d7013693211099e7eedde1ea');
  assert.deepEqual(MEDITATION_REVIEW_R2_PATHS, [
    'breathing.html', 'css/breathing.css', 'js/breathing-core.js', 'js/breathing.js',
    'meditation.html', 'css/meditation.css', 'js/meditation.js', 'practice-sources.html'
  ]);
  assert.deepEqual(MEDITATION_REVIEW_R2_ADDITIONS, [
    'js/breathing-practices.js',
    'practice-data/breathing/even.json', 'practice-data/breathing/longer-exhale.json',
    'practice-data/breathing/box.json', 'practice-data/breathing/cyclic-sigh.json',
    'practice-data/breathing/interface.json',
    'gurmat-breath.html', 'css/gurmat-breath.css', 'practice-data/gurmat-breath.json'
  ]);
  assert.equal(MEDITATION_REVIEW_R2_VERSION, '0.33-meditation-gurmat-20261128-1');
  assert.deepEqual([...await meditationReviewR2Scope()], MEDITATION_REVIEW_R2_PATHS);
});

test('Every verified historical PR81 file outside R2 retains its original PR80 preservation contract', async () => {
  await meditationReviewR2Scope();
  const previous = git('ls-tree', '-r', '--name-only', MEDITATION_REVIEW_R2_BASE)
    .toString().trim().split('\n').filter(application);
  assert.ok(previous.length > 300, 'the whole application inventory is checked');
  assert.deepEqual([...new Set(await files())].sort(), [...previous, ...MEDITATION_REVIEW_R2_ADDITIONS].sort());
  const amended = new Set([...MEDITATION_REVIEW_R2_PATHS, 'sw.js']);
  for (const name of previous) {
    if (!amended.has(name)) assert.deepEqual(await read(name), prior(name), name + ' verified PR81 bytes preserved');
  }
});

test('The PR80 record and original scope constants and worker verification algorithm are unchanged', async () => {
  assert.deepEqual(await read(oldRecord), prior(oldRecord));
  const name = 'tests/helpers/meditation-room-scope.mjs';
  const current = (await read(name)).toString(), previous = prior(name).toString();
  const constants = value => value.slice(value.indexOf('export const MEDITATION_ROOM_BASE'), value.indexOf('const read ='));
  const worker = value => value.slice(value.indexOf('function workerParts('), value.indexOf('export async function meditationRoomScope('));
  assert.ok(constants(previous).length > 300); assert.ok(worker(previous).length > 1500);
  assert.equal(constants(current), constants(previous), 'original fixed scope declarations remain exact');
  assert.equal(worker(current), worker(previous), 'original worker verification remains exact');
});

test('A historical PR80 view follows actual R3 verification and the full original R2 checks', async () => {
  const view = await beforeMeditationReviewR2();
  const previous = git('ls-tree', '-r', '--name-only', MEDITATION_REVIEW_R2_BASE)
    .toString().trim().split('\n').filter(application);
  assert.deepEqual([...view.files].sort(), previous.sort());
  for (const name of [...MEDITATION_REVIEW_R2_PATHS, 'sw.js']) assert.deepEqual(await view.readFile(name), prior(name));
  for (const name of [...MEDITATION_REVIEW_R2_ADDITIONS, 'index.html', 'js/simran.js']) {
    assert.deepEqual(await view.readFile(name), await read(name), name + ' receives no historical substitution');
  }
  await assert.rejects(() => beforeMeditationReviewR2({readFile: async name => name === 'js/breathing.js'
    ? Buffer.concat([await read(name), Buffer.from('\n// drift\n')]) : read(name)}), /exact current R2 bytes/);
});

test('R2 rejects altered current files and additions, a deleted prior asset, and drift outside its allowed changes', async () => {
  for (const name of ['js/breathing.js', 'practice-data/breathing/cyclic-sigh.json']) {
    await assert.rejects(() => meditationReviewR2Scope({readFile: async requested => requested === name
      ? Buffer.concat([await read(requested), Buffer.from('\n')]) : read(requested)}), /exact (?:current R2 bytes|new R2 asset)/);
  }
  await assert.rejects(() => meditationReviewR2Scope({readFile: name => {
    if (name === 'simran.html') throw Error('synthetic deleted prior asset');
    return read(name);
  }}), /synthetic deleted prior asset/);
  await assert.rejects(() => meditationReviewR2Scope({readFile: async name => name === 'library/catalog.mjs'
    ? Buffer.concat([await read(name), Buffer.from('\n// undeclared drift\n')]) : read(name)}), /exact current cached bytes|exact frozen PR80 Git blob/);
  await assert.rejects(() => meditationReviewR2Scope({readFile: async name => name === oldRecord
    ? Buffer.concat([await read(name), Buffer.from('\n')]) : read(name)}), /entire PR80 scope record/);
});

test('R2 rejects broadened or narrowed declarations, unknown fields, changed base, normalized hashes and forged prior hashes', async () => {
  const cases = [
    value => value.files.push({...value.files[0], path: 'js/simran.js'}),
    value => value.files.pop(),
    value => value.added.push({...value.added[0], path: 'unexpected-app.js'}),
    value => value.added.pop(),
    value => {value.exempt = ['simran.html'];},
    value => {value.base = 'HEAD';},
    value => {value.files[0].hashMode = 'script-loader-normalized';},
    value => {value.files[0].beforeSha256 = '0'.repeat(64);}
  ];
  for (const change of cases) await assert.rejects(() => readWithRecord(change).then(readFile => meditationReviewR2Scope({readFile})));
});

test('The R2 historical inventory cannot hide a deleted path or add an undeclared application file', async () => {
  const current = await files();
  await assert.rejects(() => meditationReviewR2Scope({listFiles: () => current.filter(name => name !== 'simran.html')}), /no deleted prior paths/);
  await assert.rejects(() => meditationReviewR2Scope({listFiles: () => [...current, 'unexpected-app.js']}), /undeclared application additions/);
});

test('Repinning the R2 manifest cannot approve changed worker behavior, reused versions, missing assets or extra assets', async () => {
  const source = (await read('sw.js')).toString();
  const oldVersion = prior('sw.js').toString().match(/^const VERSION=("[^"\n]+");$/m)[1];
  const assets = JSON.parse(source.match(/^const EXPECTED=(\{[^\n]+\});$/m)[1]);
  const manifest = value => source.replace(/^const EXPECTED=\{[^\n]+\};$/m, 'const EXPECTED=' + JSON.stringify(value) + ';');
  const noPrior = {...assets}; delete noPrior['./simran.html'];
  const noNew = {...assets}; delete noNew['./gurmat-breath.html'];
  const extra = {...assets, './private-library/index.html': hash(await read('private-library/index.html'))};
  const changedPrior = {...assets, './simran.html': '0'.repeat(64)};
  const mutations = [
    [source + '\n// synthetic changed worker behavior\n', /worker behavior/],
    [source.replace(/^const VERSION="[^"\n]+";$/m, 'const VERSION=' + oldVersion + ';'), /must not reuse/],
    [source.replace(/^const VERSION="[^"\n]+";$/m, 'const VERSION="unreviewed-cache-version";'), /exact fresh R2/],
    [manifest(noPrior), /exactly nine R2 assets/],
    [manifest(noNew), /exactly nine R2 assets/],
    [manifest(extra), /exactly nine R2 assets/],
    [manifest(changedPrior), /earlier cached bytes stay frozen/],
    [source + '\nconst VERSION="duplicate-version";\n', /one exact R2 worker version/]
  ];
  for (const [worker, reason] of mutations) {
    await assert.rejects(() => readWithWorker(worker).then(readFile => meditationReviewR2Scope({readFile})), reason);
  }
});
