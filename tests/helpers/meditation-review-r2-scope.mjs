// Verify R3 first, then the complete frozen PR81 view before exposing PR80 bytes.
// The reviewed PR80 record, scope constants and worker behavior remain unchanged.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {beforeMeditationReviewR3} from './meditation-review-r3-scope.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
export const MEDITATION_REVIEW_R2_BASE = 'c21278102b1fa090d7013693211099e7eedde1ea';
export const MEDITATION_REVIEW_R2_PATHS = Object.freeze([
  'breathing.html', 'css/breathing.css', 'js/breathing-core.js', 'js/breathing.js',
  'meditation.html', 'css/meditation.css', 'js/meditation.js', 'practice-sources.html'
]);
export const MEDITATION_REVIEW_R2_ADDITIONS = Object.freeze([
  'js/breathing-practices.js',
  'practice-data/breathing/even.json', 'practice-data/breathing/longer-exhale.json',
  'practice-data/breathing/box.json', 'practice-data/breathing/cyclic-sigh.json',
  'practice-data/breathing/interface.json',
  'gurmat-breath.html', 'css/gurmat-breath.css', 'practice-data/gurmat-breath.json'
]);
export const MEDITATION_REVIEW_R2_RECORD = 'evidence/meditation-review-r2/change-scope.json';
export const MEDITATION_REVIEW_R2_VERSION = '0.33-meditation-gurmat-20261128-1';
const previousRecord = 'evidence/meditation-breathing-room/change-scope.json';
const read = name => fs.readFile(path.join(root, name));
const git = (...args) => execFileSync('git', args, {cwd: root, maxBuffer: 64 * 1024 * 1024});
const application = name => !/^(?:\.github|docs|evidence|tests|tools)\//.test(name);
const currentFiles = () => git('ls-files', '--cached', '--others', '--exclude-standard', '-z')
  .toString().split('\0').filter(Boolean);
const hash = value => createHash('sha256').update(value).digest('hex');
const blobHash = value => createHash('sha1').update('blob ' + value.length + '\0').update(value).digest('hex');
const priorCache = new Map();
function prior(name) {
  if (!priorCache.has(name)) priorCache.set(name, git('show', MEDITATION_REVIEW_R2_BASE + ':' + name));
  return priorCache.get(name);
}
let priorInventory;
function previousFiles() {
  if (!priorInventory) priorInventory = git('ls-tree', '-r', '-z', MEDITATION_REVIEW_R2_BASE)
    .toString().split('\0').filter(Boolean).map(entry => {
      const match = entry.match(/^\d+ blob ([a-f0-9]{40})\t([\s\S]+)$/);
      assert.ok(match, 'frozen inventory contains ordinary Git blobs');
      return {path: match[2], oid: match[1]};
    }).filter(item => application(item.path));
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
  assert.equal(versions.length, 1, 'one exact R2 worker version declaration');
  assert.equal(manifests.length, 1, 'one exact R2 worker manifest');
  return {
    version: JSON.parse(versions[0][1]),
    assets: JSON.parse(manifests[0][1]),
    behavior: text.replace(versions[0][0], 'const VERSION=<VERSION>;').replace(manifests[0][0], 'const EXPECTED=<ASSETS>;')
  };
}
async function verifyWorker(current, readFile) {
  const before = workerParts(prior('sw.js')), after = workerParts(current);
  assert.notEqual(after.version, before.version, 'R2 must not reuse the PR80 cache version');
  assert.equal(after.version, MEDITATION_REVIEW_R2_VERSION, 'the exact fresh R2 cache version');
  assert.equal(after.behavior, before.behavior, 'worker behavior and private-data exclusions remain byte-identical to PR80');
  assert.deepEqual(Object.keys(after.assets).sort(), [
    ...Object.keys(before.assets), ...MEDITATION_REVIEW_R2_ADDITIONS.map(name => './' + name)
  ].sort(), 'offline inventory adds exactly nine R2 assets and removes nothing');
  const changed = new Set(MEDITATION_REVIEW_R2_PATHS.map(name => './' + name));
  for (const [asset, value] of Object.entries(before.assets)) {
    if (!changed.has(asset)) assert.equal(after.assets[asset], value, asset + ' earlier cached bytes stay frozen');
  }
  for (const [asset, value] of Object.entries(after.assets)) {
    assert.ok(asset.startsWith('./'), 'offline URL is local');
    const name = asset.endsWith('/') ? asset.slice(2) + 'index.html' : asset.slice(2);
    assert.equal(hash(await readFile(name)), value, asset + ' exact current cached bytes');
  }
}
async function verify({readFile = read, listFiles = currentFiles, historicalFixture, historicalR3Fixture} = {}) {
  const verified = await beforeMeditationReviewR3({readFile, listFiles, historicalFixture: historicalR3Fixture});
  readFile = verified.readFile;
  listFiles = () => verified.files;
  // Negative controls may mutate a historical test fixture only after the actual
  // R3 bytes and inventories have passed. This never skips current verification.
  // Normal callers' readFile/listFiles still describe the actual candidate.
  if (historicalFixture !== undefined) {
    keys(historicalFixture, ['readFile', 'listFiles'], 'R2 historical test fixture');
    assert.equal(typeof historicalFixture.readFile, 'function');
    assert.equal(typeof historicalFixture.listFiles, 'function');
    readFile = name => historicalFixture.readFile(name, verified.readFile);
    listFiles = () => historicalFixture.listFiles(verified.files);
  }
  // Cache only this verification's reads, never the result of a current-file check.
  // Immutable Git objects may be cached; every call rechecks the actual candidate.
  const reads = new Map();
  const current = name => {
    if (!reads.has(name)) reads.set(name, Promise.resolve().then(() => readFile(name)).then(value => Buffer.from(value)));
    return reads.get(name);
  };
  assert.deepEqual(await current(previousRecord), prior(previousRecord), 'the entire PR80 scope record remains byte-identical');
  const record = JSON.parse(await current(MEDITATION_REVIEW_R2_RECORD));
  keys(record, ['schema', 'base', 'files', 'added', 'worker'], 'R2 record');
  assert.equal(record.schema, 'glp.meditation-review-r2.change-scope.v1');
  assert.equal(record.base, MEDITATION_REVIEW_R2_BASE, 'fixed reviewed PR80 base');
  assert.ok(Array.isArray(record.files), 'R2 changed files are an array');
  assert.ok(Array.isArray(record.added), 'R2 additions are an array');
  assert.deepEqual(record.files.map(item => item.path), MEDITATION_REVIEW_R2_PATHS, 'exact eight existing application changes');
  assert.deepEqual(record.added.map(item => item.path), MEDITATION_REVIEW_R2_ADDITIONS, 'exact nine new application assets');
  for (const item of record.files) {
    keys(item, ['path', 'hashMode', 'beforeSha256', 'afterSha256'], item.path);
    assert.equal(item.hashMode, 'raw-bytes', item.path + ' is checked without normalization');
    digest(item.beforeSha256, item.path + ' before'); digest(item.afterSha256, item.path + ' after');
    assert.equal(hash(prior(item.path)), item.beforeSha256, item.path + ' exact PR80 input');
    assert.equal(hash(await current(item.path)), item.afterSha256, item.path + ' exact current R2 bytes');
    assert.notEqual(item.beforeSha256, item.afterSha256, item.path + ' is an actual declared change');
  }
  for (const item of record.added) {
    keys(item, ['path', 'sha256'], item.path); digest(item.sha256, item.path);
    assert.equal(hash(await current(item.path)), item.sha256, item.path + ' exact new R2 asset');
  }
  keys(record.worker, ['path', 'beforeSha256', 'afterSha256', 'version'], 'R2 worker record');
  assert.equal(record.worker.path, 'sw.js');
  assert.equal(record.worker.version, MEDITATION_REVIEW_R2_VERSION);
  digest(record.worker.beforeSha256, 'worker before'); digest(record.worker.afterSha256, 'worker after');
  assert.equal(hash(prior('sw.js')), record.worker.beforeSha256, 'exact PR80 worker');
  const worker = await current('sw.js');
  assert.equal(hash(worker), record.worker.afterSha256, 'exact generated R2 worker');
  await verifyWorker(worker, current);

  const before = previousFiles(), actual = [...new Set(await listFiles())].filter(application).sort();
  assert.ok(before.length > 300, 'R2 covers the complete application, scripture and private-library inventory');
  assert.deepEqual(actual, [...before.map(item => item.path), ...MEDITATION_REVIEW_R2_ADDITIONS].sort(),
    'no deleted prior paths or undeclared application additions');
  const amended = new Set([...MEDITATION_REVIEW_R2_PATHS, 'sw.js']);
  await Promise.all(before.filter(item => !amended.has(item.path)).map(async item => {
    assert.equal(blobHash(await current(item.path)), item.oid, item.path + ' remains the exact frozen PR80 Git blob');
  }));
  return {readFile: current, files: before.map(item => item.path)};
}

export async function meditationReviewR2Scope(options) {
  await verify(options);
  return new Set(MEDITATION_REVIEW_R2_PATHS);
}

// This view is available only after current bytes and the complete inventory pass.
// It has the actual PR80 inventory, not an unverified filter over current paths.
export async function beforeMeditationReviewR2(options) {
  const checked = await verify(options);
  return Object.freeze({
    files: Object.freeze(checked.files),
    readFile: name => MEDITATION_REVIEW_R2_PATHS.includes(name) || name === 'sw.js'
      ? Promise.resolve(Buffer.from(prior(name))) : checked.readFile(name)
  });
}
