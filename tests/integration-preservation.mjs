// Synthetic mutations only. No provider requests, audio, saved notes or application writes.
import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs/promises';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {integrationScope, integratedParentView, integrationArchivedEvidence,
  INTEGRATION_BASE, INTEGRATION_PARENTS, INTEGRATION_VERSION,
  INTEGRATION_MERGED_APPLICATION} from './helpers/integration-scope.mjs';
import {meditationReviewR3Scope} from './helpers/meditation-review-r3-scope.mjs';
import {readAlongScope} from './helpers/youtube-read-along-scope.mjs';
import {CURRENT_WORKER_VERSION} from '../tools/learning-modules.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = name => fs.readFile(path.join(root, name));
const git = (...args) => execFileSync('git', args, {cwd: root, maxBuffer: 64 * 1024 * 1024});
const files = () => git('ls-files', '--cached', '--others', '--exclude-standard', '-z').toString().split('\0').filter(Boolean);
const mutation = (target, transform = value => Buffer.concat([value, Buffer.from('\nsynthetic unauthorized drift\n')])) =>
  async name => name === target ? transform(await read(name)) : read(name);

test('Combined preview is the complete fixed three-parent union with unchanged originals and exact offline inventory', async () => {
  assert.equal(INTEGRATION_BASE, '68f47ffba4782271651716c71a97bc1825f96f48');
  assert.deepEqual(INTEGRATION_PARENTS, {
    farid: '27ac7565f8308d1f34d866bbc86c141b08eceee5',
    meditation: 'f3193ec498e7f89abff28e95aaf206c77832b71e',
    listen: 'dee066bf1e89bc3f0e0f88a52ceaae3c11b5dcfb'
  });
  assert.deepEqual(INTEGRATION_MERGED_APPLICATION, ['index.html', 'sw.js']);
  assert.equal(INTEGRATION_VERSION, '0.35-device-preview-20261128-1');
  const checked = await integrationScope();
  assert.equal(checked.applicationCount, 415);
  assert.equal(checked.originalFiles, 176);
  assert.equal(checked.offlineAssets, 139);
});

test('All 1,307 historical evidence artifacts retain their exact parent bytes', async () => {
  assert.equal((await integrationArchivedEvidence()).checked, 1307);
});

test('Each historical branch view is exact and available only after checking the actual combined application', async () => {
  const samples = ['index.html', 'sw.js', 'nitnem/reader.js', 'simran.html'];
  for (const [parent, ref] of Object.entries(INTEGRATION_PARENTS)) {
    const view = await integratedParentView(parent);
    for (const name of samples) assert.deepEqual(await view.readFile(name), git('show', ref + ':' + name));
  }
  await assert.rejects(() => integratedParentView('HEAD'), /explicitly frozen parent/);
});

test('Current changes in any feature, original source or encrypted pack cannot disappear behind historical projections', async () => {
  for (const name of ['js/breathing.js', 'nitnem/reader.js', 'collections/source-reader/read-along-player.mjs',
    'collections/source-data/sggs/chunks/c0042.json', 'salok-farid/data/salok-farid.json',
    'private-library/collection.enc.json', 'js/simran.js']) {
    await assert.rejects(() => integratedParentView('meditation', {readFile: mutation(name)}), /exact current parent application bytes/);
  }
  await assert.rejects(() => meditationReviewR3Scope({readFile: mutation('collections/source-reader/read-along-player.mjs')}), /exact current parent application bytes/);
  await assert.rejects(() => readAlongScope({readFile: mutation('js/breathing.js')}), /exact current parent application bytes/);
});

test('Inventories reject a removed old asset and an undeclared new application file', async () => {
  const current = files();
  for (const listFiles of [() => current.filter(name => name !== 'simran.html'), () => [...current, 'unexpected-preview.js']]) {
    await assert.rejects(() => integratedParentView('farid', {listFiles}), /no deleted parent paths or undeclared application additions/);
  }
  await assert.rejects(() => integrationScope({readFile: name => {
    if (name === 'private-library/app.mjs') throw Error('synthetic missing private code');
    return read(name);
  }}), /synthetic missing private code/);
});

test('Homepage, offline builder and script policy admit only their exact mechanical merges', async () => {
  for (const [name, reason] of [['index.html', /exact current parent application bytes/],
    ['tools/build-offline.mjs', /tools\/build-offline\.mjs exact reviewed connected tooling/],
    ['tools/script-integrity/policy.mjs', /tools\/script-integrity\/policy\.mjs exact reviewed connected tooling/]]) {
    await assert.rejects(() => integrationScope({readFile: mutation(name)}), reason);
  }
});

// The generated worker now belongs to the connected science layer, which checks it before
// projecting the combined-preview worker; the same five repinning attempts must still be refused.
test('Worker behavior, version, assets and current-byte bindings cannot be repinned into a different release', async () => {
  const original = (await read('sw.js')).toString();
  const versionLine = 'const VERSION=' + JSON.stringify(CURRENT_WORKER_VERSION) + ';';
  assert.equal(original.split(versionLine).length - 1, 1, 'Worker declares the current release version exactly once');
  const assets = JSON.parse(original.match(/^const EXPECTED=(\{[^\n]+\});$/m)[1]);
  const missing = {...assets}; delete missing['./listen/index.html'];
  const extra = {...assets, './private-library/index.html': '0'.repeat(64)};
  const wrongHash = {...assets, './js/simran.js': '0'.repeat(64)};
  const manifest = values => original.replace(/^const EXPECTED=\{[^\n]+\};$/m, 'const EXPECTED=' + JSON.stringify(values) + ';');
  for (const [worker, reason] of [
    [original + '\n// changed worker behavior\n', /worker behavior and private exclusions/],
    [original.replace(versionLine, 'const VERSION="old-version";'), /exact fresh connected worker version/],
    [manifest(missing), /exact connected offline inventory/], [manifest(extra), /exact connected offline inventory/],
    [manifest(wrongHash), /\.\/js\/simran\.js exact current offline bytes/]
  ]) {
    assert.notEqual(worker, original, 'Each worker mutation changes the candidate bytes');
    await assert.rejects(() => integrationScope({readFile: name => name === 'sw.js' ? Buffer.from(worker) : read(name)}), reason);
  }
});

test('Historical records and provider configuration are preserved rather than silently resealed or enabled', async () => {
  for (const name of ['evidence/meditation-review-r3/change-scope.json',
    'evidence/youtube-read-along/change-scope.json', 'evidence/salok-farid/inputs/teaching-reader-scope.json']) {
    await assert.rejects(() => integrationScope({readFile: mutation(name)}), /exact archived evidence/);
  }
  await assert.rejects(() => integrationScope({readFile: mutation('collections/source-reader/read-along-config.mjs',
    value => Buffer.from(value.toString().replace("= ''", "= 'SYNTHETIC_NOT_A_KEY'")))}), /exact current parent application bytes/);
});

test('Historical negative-test fixtures cannot suppress verification of actual combined bytes', async () => {
  let usedFixture = false;
  await assert.rejects(() => meditationReviewR3Scope({
    readFile: mutation('nitnem/reader.js'),
    historicalFixture: {
      readFile: name => {usedFixture = true; return read(name);},
      listFiles: current => {usedFixture = true; return current;}
    }
  }), /exact current parent application bytes/);
  assert.equal(usedFixture, false);
});
