// Verify the actual paced-sigh candidate before exposing frozen PR81 bytes.
// All application paths and immutable baseline records are checked on every call.
// Archived reports have a separate first-step/precommit gate: existing CI tests
// generate fresh reports at historical paths after that archive check has passed.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {integratedParentView} from './integration-scope.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
export const MEDITATION_REVIEW_R3_BASE = 'e334fd33ccd83dfd3e2ef1eb1be5b5f1f0c0360f';
export const MEDITATION_REVIEW_R3_PATHS = Object.freeze([
  'breathing.html', 'css/breathing.css', 'js/breathing-core.js', 'js/breathing.js',
  'js/breathing-practices.js', 'practice-data/breathing/box.json',
  'practice-data/breathing/cyclic-sigh.json', 'practice-data/breathing/interface.json',
  'gurmat-breath.html', 'practice-data/gurmat-breath.json', 'practice-sources.html'
]);
export const MEDITATION_REVIEW_R3_RECORD = 'evidence/meditation-review-r3/change-scope.json';
export const MEDITATION_REVIEW_R3_VERSION = '0.34-meditation-paced-sigh-20261128-3';
export const MEDITATION_REVIEW_R3_BASELINE_RECORDS = Object.freeze([
  'evidence/meditation-breathing-room/change-scope.json',
  'evidence/meditation-review-r2/change-scope.json',
  'evidence/meditation-review-r2/gurmat/source-verification.json'
]);
const read = name => fs.readFile(path.join(root, name));
const git = (...args) => execFileSync('git', args, {cwd: root, maxBuffer: 64 * 1024 * 1024});
const application = name => !/^(?:\.github|docs|evidence|tests|tools)\//.test(name);
const evidence = name => name.startsWith('evidence/');
const currentFiles = () => git('ls-files', '--cached', '--others', '--exclude-standard', '-z')
  .toString().split('\0').filter(Boolean);
const hash = value => createHash('sha256').update(value).digest('hex');
const blobHash = value => createHash('sha1').update('blob ' + value.length + '\0').update(value).digest('hex');
const priorCache = new Map();
function prior(name) {
  if (!priorCache.has(name)) priorCache.set(name, git('show', MEDITATION_REVIEW_R3_BASE + ':' + name));
  return priorCache.get(name);
}
let priorInventory;
function previousFiles() {
  if (!priorInventory) priorInventory = git('ls-tree', '-r', '-z', MEDITATION_REVIEW_R3_BASE)
    .toString().split('\0').filter(Boolean).map(entry => {
      const match = entry.match(/^\d+ blob ([a-f0-9]{40})\t([\s\S]+)$/);
      assert.ok(match, 'frozen PR81 inventory contains ordinary Git blobs');
      return {path: match[2], oid: match[1]};
    });
  return priorInventory;
}
function keys(value, expected, label) {
  assert.ok(value && typeof value === 'object' && !Array.isArray(value), label + ' is an object');
  assert.deepEqual(Object.keys(value).sort(), [...expected].sort(), label + ' has only its declared fields');
}
function digest(value, label) {
  assert.match(value, /^[a-f0-9]{64}$/, label + ' is a SHA-256 digest');
}
function workerParts(bytes) {
  const text = bytes.toString();
  const versions = [...text.matchAll(/^const VERSION=("[^"\n]+");$/gm)];
  const manifests = [...text.matchAll(/^const EXPECTED=(\{[^\n]+\});$/gm)];
  assert.equal(versions.length, 1, 'one exact R3 worker version declaration');
  assert.equal(manifests.length, 1, 'one exact R3 worker manifest');
  return {
    version: JSON.parse(versions[0][1]), assets: JSON.parse(manifests[0][1]),
    behavior: text.replace(versions[0][0], 'const VERSION=<VERSION>;').replace(manifests[0][0], 'const EXPECTED=<ASSETS>;')
  };
}
async function verifyWorker(current, readFile) {
  const before = workerParts(prior('sw.js')), after = workerParts(current);
  assert.notEqual(after.version, before.version, 'R3 must not reuse the PR81 cache version');
  assert.equal(after.version, MEDITATION_REVIEW_R3_VERSION, 'the exact fresh R3 cache version');
  assert.equal(after.behavior, before.behavior, 'worker behavior and private-data exclusions remain byte-identical to PR81');
  assert.equal(Object.keys(before.assets).length, 134, 'the reviewed PR81 offline inventory contains 134 assets');
  assert.deepEqual(Object.keys(after.assets).sort(), Object.keys(before.assets).sort(),
    'R3 preserves the exact 134-asset offline inventory');
  const changed = new Set(MEDITATION_REVIEW_R3_PATHS.map(name => './' + name));
  for (const [asset, value] of Object.entries(before.assets)) {
    if (!changed.has(asset)) assert.equal(after.assets[asset], value, asset + ' earlier cached bytes stay frozen');
  }
  for (const [asset, value] of Object.entries(after.assets)) {
    assert.ok(asset.startsWith('./'), 'offline URL is local');
    const name = asset.endsWith('/') ? asset.slice(2) + 'index.html' : asset.slice(2);
    assert.equal(hash(await readFile(name)), value, asset + ' exact current cached bytes');
  }
}
async function verify({readFile = read, listFiles = currentFiles, historicalFixture} = {}) {
  const integrated = await integratedParentView('meditation', {readFile, listFiles});
  readFile = integrated.readFile;
  listFiles = () => integrated.files;
  // Old R3 negative controls may alter only this historical fixture, and only
  // after the complete real combined candidate has passed its separate gate.
  if (historicalFixture !== undefined) {
    keys(historicalFixture, ['readFile', 'listFiles'], 'R3 historical test fixture');
    assert.equal(typeof historicalFixture.readFile, 'function');
    assert.equal(typeof historicalFixture.listFiles, 'function');
    readFile = name => historicalFixture.readFile(name, integrated.readFile);
    listFiles = () => historicalFixture.listFiles(integrated.files);
  }
  // Current reads are a per-call snapshot. Only immutable Git objects are reused.
  const reads = new Map();
  const current = name => {
    if (!reads.has(name)) reads.set(name, Promise.resolve().then(() => readFile(name)).then(value => Buffer.from(value)));
    return reads.get(name);
  };
  const record = JSON.parse(await current(MEDITATION_REVIEW_R3_RECORD));
  keys(record, ['schema', 'base', 'files', 'added', 'worker'], 'R3 record');
  assert.equal(record.schema, 'glp.meditation-review-r3.change-scope.v1');
  assert.equal(record.base, MEDITATION_REVIEW_R3_BASE, 'fixed reviewed PR81 base');
  assert.ok(Array.isArray(record.files), 'R3 changed files are an array');
  assert.deepEqual(record.files.map(item => item.path), MEDITATION_REVIEW_R3_PATHS,
    'exact eleven existing application changes');
  assert.deepEqual(record.added, [], 'R3 adds no application assets');
  for (const item of record.files) {
    keys(item, ['path', 'hashMode', 'beforeSha256', 'afterSha256'], item.path);
    assert.equal(item.hashMode, 'raw-bytes', item.path + ' is checked without normalization');
    digest(item.beforeSha256, item.path + ' before'); digest(item.afterSha256, item.path + ' after');
    assert.equal(hash(prior(item.path)), item.beforeSha256, item.path + ' exact PR81 input');
    assert.equal(hash(await current(item.path)), item.afterSha256, item.path + ' exact current R3 bytes');
    assert.notEqual(item.beforeSha256, item.afterSha256, item.path + ' is an actual declared change');
  }
  keys(record.worker, ['path', 'beforeSha256', 'afterSha256', 'version'], 'R3 worker record');
  assert.equal(record.worker.path, 'sw.js');
  assert.equal(record.worker.version, MEDITATION_REVIEW_R3_VERSION);
  digest(record.worker.beforeSha256, 'worker before'); digest(record.worker.afterSha256, 'worker after');
  assert.equal(hash(prior('sw.js')), record.worker.beforeSha256, 'exact PR81 worker');
  const worker = await current('sw.js');
  assert.equal(hash(worker), record.worker.afterSha256, 'exact generated R3 worker');
  await verifyWorker(worker, current);

  const before = previousFiles().filter(item => application(item.path));
  const actual = [...new Set(await listFiles())].filter(application).sort();
  assert.equal(before.length, 379, 'R3 covers the complete reviewed PR81 application inventory');
  assert.deepEqual(actual, before.map(item => item.path).sort(),
    'no deleted prior paths or undeclared application additions');
  const amended = new Set([...MEDITATION_REVIEW_R3_PATHS, 'sw.js']);
  await Promise.all(before.filter(item => !amended.has(item.path)).map(async item => {
    assert.equal(blobHash(await current(item.path)), item.oid, item.path + ' remains the exact frozen PR81 Git blob');
  }));

  for (const name of MEDITATION_REVIEW_R3_BASELINE_RECORDS) {
    assert.deepEqual(await current(name), prior(name), name + ' immutable baseline record stays byte-identical');
  }
  return {readFile: current, files: before.map(item => item.path)};
}

export async function meditationReviewR3Scope(options) {
  await verify(options);
  return new Set(MEDITATION_REVIEW_R3_PATHS);
}

// No prior application bytes are returned until the actual candidate passes.
export async function beforeMeditationReviewR3(options) {
  const checked = await verify(options);
  return Object.freeze({
    files: Object.freeze(checked.files),
    readFile: name => MEDITATION_REVIEW_R3_PATHS.includes(name) || name === 'sw.js'
      ? Promise.resolve(Buffer.from(prior(name))) : checked.readFile(name)
  });
}

// Run before report-writing suites and again before committing. Old test runners
// may regenerate their report files during CI; those outputs are never proposed
// replacements for the frozen review archive and must not be committed in R3.
export async function verifyMeditationReviewR3ArchivedEvidence({readFile = read, listFiles = currentFiles} = {}) {
  const oldEvidence = previousFiles().filter(item => evidence(item.path));
  assert.equal(oldEvidence.length, 1145, 'all reviewed PR81 evidence snapshots are enumerated');
  const evidenceNames = new Set((await listFiles()).filter(evidence));
  for (const item of oldEvidence) {
    assert.ok(evidenceNames.has(item.path), item.path + ' prior evidence path remains present');
    assert.equal(blobHash(Buffer.from(await readFile(item.path))), item.oid, item.path + ' prior evidence stays byte-identical');
  }
  return Object.freeze({base: MEDITATION_REVIEW_R3_BASE, checked: oldEvidence.length});
}

// The caller owns writing this record after all eleven bounded changes are ready.
// This builder returns data only and never modifies any current or prior evidence.
export async function buildMeditationReviewR3Record({readFile = read} = {}) {
  const files = await Promise.all(MEDITATION_REVIEW_R3_PATHS.map(async name => {
    const beforeSha256 = hash(prior(name)), afterSha256 = hash(await readFile(name));
    assert.notEqual(beforeSha256, afterSha256, name + ' must be an actual R3 change before recording');
    return {path: name, hashMode: 'raw-bytes', beforeSha256, afterSha256};
  }));
  const worker = await readFile('sw.js');
  await verifyWorker(worker, readFile);
  return {schema: 'glp.meditation-review-r3.change-scope.v1', base: MEDITATION_REVIEW_R3_BASE,
    files, added: [], worker: {path: 'sw.js', beforeSha256: hash(prior('sw.js')),
      afterSha256: hash(worker), version: MEDITATION_REVIEW_R3_VERSION}};
}
