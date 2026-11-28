// Frozen R3 contracts after the complete actual integration passes. Adversarial
// current-candidate tests are in integration-preservation.mjs; these retain R3's
// original 379-file and 134-cache assertions without changing historical records.
import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {
  meditationReviewR3Scope as currentThenR3Scope, beforeMeditationReviewR3 as currentThenBeforeR3,
  buildMeditationReviewR3Record as buildFrozenR3Record,
  MEDITATION_REVIEW_R3_BASE, MEDITATION_REVIEW_R3_PATHS,
  MEDITATION_REVIEW_R3_RECORD, MEDITATION_REVIEW_R3_VERSION, MEDITATION_REVIEW_R3_BASELINE_RECORDS
} from './helpers/meditation-review-r3-scope.mjs';
import {meditationReviewR2Scope as currentThenR2Scope, beforeMeditationReviewR2 as currentThenBeforeR2} from './helpers/meditation-review-r2-scope.mjs';
import {meditationRoomScope as currentThenRoomScope} from './helpers/meditation-room-scope.mjs';
import {integratedParentView} from './helpers/integration-scope.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
let fixture;
const historical = () => fixture ??= integratedParentView('meditation');
const read = async name => (await historical()).readFile(name);
const git = (...args) => execFileSync('git', args, {cwd: root, maxBuffer: 64 * 1024 * 1024});
const application = name => !/^(?:\.github|docs|evidence|tests|tools)\//.test(name);
const files = async () => (await historical()).files;
const fixtureOptions = ({readFile = read, listFiles = files} = {}) => ({readFile, listFiles});
const meditationReviewR3Scope = options => currentThenR3Scope({historicalFixture: fixtureOptions(options)});
const beforeMeditationReviewR3 = options => currentThenBeforeR3({historicalFixture: fixtureOptions(options)});
const meditationReviewR2Scope = (options = {}) => currentThenR2Scope({
  historicalR3Fixture: fixtureOptions(options), historicalFixture: options.historicalFixture
});
const beforeMeditationReviewR2 = options => currentThenBeforeR2({historicalR3Fixture: fixtureOptions(options)});
const meditationRoomScope = options => currentThenRoomScope({historicalR3Fixture: fixtureOptions(options)});
const buildMeditationReviewR3Record = () => buildFrozenR3Record({readFile: read});
const prior = name => git('show', MEDITATION_REVIEW_R3_BASE + ':' + name);
const hash = value => createHash('sha256').update(value).digest('hex');
async function changedRecord(change) {
  const record = JSON.parse(await read(MEDITATION_REVIEW_R3_RECORD)); change(record);
  return Buffer.from(JSON.stringify(record));
}
async function readWithRecord(change) {
  const record = await changedRecord(change);
  return name => name === MEDITATION_REVIEW_R3_RECORD ? Promise.resolve(record) : read(name);
}
async function readWithWorker(worker, extra = {}) {
  const record = await changedRecord(value => {value.worker.afterSha256 = hash(worker);});
  return name => name === 'sw.js' ? Promise.resolve(Buffer.from(worker))
    : name === MEDITATION_REVIEW_R3_RECORD ? Promise.resolve(record)
    : Object.hasOwn(extra, name) ? Promise.resolve(Buffer.from(extra[name])) : read(name);
}

test('R3 fixes eleven existing paths, no additions, the reviewed PR81 base and one fresh worker version', async () => {
  assert.equal(MEDITATION_REVIEW_R3_BASE, 'e334fd33ccd83dfd3e2ef1eb1be5b5f1f0c0360f');
  assert.deepEqual(MEDITATION_REVIEW_R3_PATHS, [
    'breathing.html', 'css/breathing.css', 'js/breathing-core.js', 'js/breathing.js',
    'js/breathing-practices.js', 'practice-data/breathing/box.json',
    'practice-data/breathing/cyclic-sigh.json', 'practice-data/breathing/interface.json',
    'gurmat-breath.html', 'practice-data/gurmat-breath.json', 'practice-sources.html'
  ]);
  assert.equal(MEDITATION_REVIEW_R3_VERSION, '0.34-meditation-paced-sigh-20261128-3');
  assert.deepEqual([...await meditationReviewR3Scope()], MEDITATION_REVIEW_R3_PATHS);
  assert.deepEqual(JSON.parse(await read(MEDITATION_REVIEW_R3_RECORD)), await buildMeditationReviewR3Record(),
    'the committed record is reproduced from exact current and frozen bytes');
});

test('All 379 application paths stay present; only the eleven paths and worker differ', async () => {
  await meditationReviewR3Scope();
  const previous = git('ls-tree', '-r', '--name-only', MEDITATION_REVIEW_R3_BASE).toString().trim().split('\n');
  assert.equal(previous.filter(application).length, 379);
  assert.deepEqual([...new Set((await files()).filter(application))].sort(), previous.filter(application).sort());
  const amended = new Set([...MEDITATION_REVIEW_R3_PATHS, 'sw.js']);
  for (const name of ['simran.html', 'js/simran.js', 'private-library/app.mjs', 'private-library/collection.enc.json',
    'collections/source-data/sggs/manifest.json', 'collections/source-data/sggs/chunks/c0042.json',
    ...MEDITATION_REVIEW_R3_BASELINE_RECORDS]) {
    assert.ok(!amended.has(name));
    assert.deepEqual(await read(name), prior(name), name + ' remains byte-identical');
  }
});

test('The R2 fixed declarations and worker-verification algorithm remain byte-identical to the reviewed code', async () => {
  const name = 'tests/helpers/meditation-review-r2-scope.mjs';
  const current = (await read(name)).toString(), previous = prior(name).toString();
  const constants = value => value.slice(value.indexOf('export const MEDITATION_REVIEW_R2_BASE'), value.indexOf('const read ='));
  const worker = value => value.slice(value.indexOf('function workerParts('), value.indexOf('async function verify('));
  assert.ok(constants(previous).length > 900); assert.ok(worker(previous).length > 1500);
  assert.equal(constants(current), constants(previous), 'the original R2 scope cannot expand');
  assert.equal(worker(current), worker(previous), 'the original R2 worker checks cannot weaken');
});

test('A frozen PR81 view is available only after the actual R3 gate and substitutes exactly the eleven paths plus worker', async () => {
  const view = await beforeMeditationReviewR3();
  const previous = git('ls-tree', '-r', '--name-only', MEDITATION_REVIEW_R3_BASE)
    .toString().trim().split('\n').filter(application);
  assert.deepEqual([...view.files].sort(), previous.sort());
  for (const name of [...MEDITATION_REVIEW_R3_PATHS, 'sw.js']) assert.deepEqual(await view.readFile(name), prior(name));
  for (const name of ['meditation.html', 'index.html', 'js/simran.js', 'practice-data/breathing/even.json']) {
    assert.deepEqual(await view.readFile(name), await read(name), name + ' receives no historical substitution');
  }
  await assert.rejects(() => beforeMeditationReviewR3({readFile: async name => name === 'js/breathing.js'
    ? Buffer.concat([await read(name), Buffer.from('\n// synthetic drift\n')]) : read(name)}), /exact current R3 bytes/);
});

test('R3 rejects stale changed-file hashes and refuses a changed declared path even when the earlier R2 gate is called', async () => {
  for (const name of ['js/breathing.js', 'practice-data/breathing/cyclic-sigh.json', 'gurmat-breath.html']) {
    const readFile = async requested => requested === name
      ? Buffer.concat([await read(requested), Buffer.from('\n')]) : read(requested);
    await assert.rejects(() => meditationReviewR3Scope({readFile}), /exact current R3 bytes/);
    await assert.rejects(() => meditationReviewR2Scope({readFile}), /exact current R3 bytes/);
  }
});

test('Source scripture, Simran and private-code drift or deletion cannot be hidden behind a historical view', async () => {
  for (const name of ['collections/source-data/sggs/chunks/c0042.json', 'js/simran.js',
    'private-library/app.mjs', 'private-library/collection.enc.json']) {
    const readFile = async requested => requested === name
      ? Buffer.concat([await read(requested), Buffer.from('\n// undeclared drift\n')]) : read(requested);
    await assert.rejects(() => beforeMeditationReviewR3({readFile}), /exact current cached bytes|exact frozen PR81 Git blob/);
  }
  await assert.rejects(() => meditationReviewR3Scope({readFile: name => {
    if (name === 'private-library/app.mjs') throw Error('synthetic deleted prior private asset');
    return read(name);
  }}), /synthetic deleted prior private asset/);
});

test('R3 rejects widened, narrowed or reordered declarations, unknown fields, normalization and forged frozen inputs', async () => {
  const cases = [
    value => value.files.push({...value.files[0], path: 'js/simran.js'}),
    value => value.files.pop(),
    value => value.files.reverse(),
    value => value.added.push({path: 'unexpected-app.js', sha256: '0'.repeat(64)}),
    value => {value.exempt = ['private-library/app.mjs'];},
    value => {value.base = 'HEAD';},
    value => {value.files[0].hashMode = 'script-loader-normalized';},
    value => {value.files[0].beforeSha256 = '0'.repeat(64);},
    value => {value.files[0].unreviewed = true;},
    value => {value.worker.beforeSha256 = '0'.repeat(64);}
  ];
  for (const change of cases) await assert.rejects(() => readWithRecord(change).then(readFile => meditationReviewR3Scope({readFile})));
});

test('The complete actual inventory rejects deleted or extra application paths, including through R2', async () => {
  const current = await files();
  for (const listFiles of [() => current.filter(name => name !== 'simran.html'), () => [...current, 'unexpected-app.js']]) {
    await assert.rejects(() => meditationReviewR3Scope({listFiles}), /no deleted prior paths or undeclared application additions/);
    await assert.rejects(() => beforeMeditationReviewR2({listFiles}), /no deleted prior paths or undeclared application additions/);
  }
});

test('Repinning the R3 record cannot approve new worker behavior, a reused version, cache additions or omissions', async () => {
  const source = (await read('sw.js')).toString();
  const oldVersion = prior('sw.js').toString().match(/^const VERSION=("[^"\n]+");$/m)[1];
  const assets = JSON.parse(source.match(/^const EXPECTED=(\{[^\n]+\});$/m)[1]);
  const manifest = value => source.replace(/^const EXPECTED=\{[^\n]+\};$/m, 'const EXPECTED=' + JSON.stringify(value) + ';');
  const missing = {...assets}; delete missing['./gurmat-breath.html'];
  const extra = {...assets, './private-library/index.html': hash(await read('private-library/index.html'))};
  const changedPrior = {...assets, './simran.html': '0'.repeat(64)};
  const mutations = [
    [source + '\n// synthetic changed worker behavior\n', /worker behavior/],
    [source.replace(/^const VERSION="[^"\n]+";$/m, 'const VERSION=' + oldVersion + ';'), /must not reuse/],
    [source.replace(/^const VERSION="[^"\n]+";$/m, 'const VERSION="unreviewed-cache-version";'), /exact fresh R3/],
    [manifest(missing), /exact 134-asset offline inventory/],
    [manifest(extra), /exact 134-asset offline inventory/],
    [manifest(changedPrior), /earlier cached bytes stay frozen/],
    [source + '\nconst VERSION="duplicate-version";\n', /one exact R3 worker version/],
    [source + '\nconst EXPECTED={"./unexpected.js":"wrong"};\n', /one exact R3 worker manifest/]
  ];
  for (const [worker, reason] of mutations) {
    await assert.rejects(() => readWithWorker(worker).then(readFile => meditationReviewR3Scope({readFile})), reason);
  }
  const changedSimran = Buffer.concat([await read('simran.html'), Buffer.from('\n<!-- drift -->\n')]);
  const repinned = manifest({...assets, './simran.html': hash(changedSimran)});
  await assert.rejects(() => readWithWorker(repinned, {'simran.html': changedSimran})
    .then(readFile => meditationReviewR3Scope({readFile})), /earlier cached bytes stay frozen/);
});

test('Baseline scope and source-verification records cannot drift between current or historical gates', async () => {
  assert.deepEqual(MEDITATION_REVIEW_R3_BASELINE_RECORDS, [
    'evidence/meditation-breathing-room/change-scope.json',
    'evidence/meditation-review-r2/change-scope.json',
    'evidence/meditation-review-r2/gurmat/source-verification.json'
  ]);
  for (const name of MEDITATION_REVIEW_R3_BASELINE_RECORDS) {
    await assert.rejects(() => meditationReviewR3Scope({readFile: async requested => requested === name
      ? Buffer.concat([await read(requested), Buffer.from('\n')]) : read(requested)}), /immutable baseline record stays byte-identical/);
  }
});

test('Historical R2 test fixtures cannot suppress verification of the actual R3 candidate', async () => {
  let usedFixture = false;
  const options = {
    readFile: async name => name === 'js/breathing-core.js'
      ? Buffer.concat([await read(name), Buffer.from('\n// drift before historical fixture\n')]) : read(name),
    historicalFixture: {
      readFile: name => {usedFixture = true; return Promise.resolve(prior(name));},
      listFiles: current => {usedFixture = true; return current;}
    }
  };
  await assert.rejects(() => meditationReviewR2Scope(options), /exact current R3 bytes/);
  assert.equal(usedFixture, false, 'no historical fixture is read before actual verification succeeds');
  await assert.rejects(() => meditationRoomScope({readFile: options.readFile}), /exact current R3 bytes/);
});
