// Verify the breathing-room completion before any older layer sees its parent bytes.
// This layer checks only its own declared delta: fourteen application files, four new
// practice records, two build tools and the regenerated worker. Every other file is
// passed through unchanged, so the older layers keep verifying the rest exactly.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {mindBreathingParentView} from './mind-integration-scope.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
export const BREATHING_COMPLETION_BASE = '086c3177d0a448fdb33adab615cfd94f6ff36f57';
export const BREATHING_COMPLETION_PATHS = Object.freeze([
  'breathing.html', 'css/breathing.css', 'js/breathing-core.js', 'js/breathing-practices.js', 'js/breathing.js',
  'practice-data/breathing/box.json', 'practice-data/breathing/cyclic-sigh.json', 'practice-data/breathing/even.json',
  'practice-data/breathing/interface.json', 'practice-data/breathing/longer-exhale.json',
  'practice-sources.html', 'simran.html', 'js/simran.js', 'css/simran.css'
]);
export const BREATHING_COMPLETION_ADDITIONS = Object.freeze([
  'practice-data/breathing/alternate-nostril.json', 'practice-data/breathing/belly-breathing.json',
  'practice-data/breathing/find-your-pace.json', 'practice-data/breathing/humming.json'
]);
export const BREATHING_COMPLETION_TOOLS = Object.freeze(['tools/build-breathing-practices.mjs', 'tools/build-offline.mjs']);
export const BREATHING_COMPLETION_RECORD = 'evidence/breathing-room-completion/change-scope.json';
export const BREATHING_COMPLETION_VERSION = '0.36-breathing-completion-20261129-2';
const BUILDER_ANCHOR = " './gurmat-breath.html','./css/gurmat-breath.css','./practice-data/gurmat-breath.json');\n";
const BUILDER_ADDITION = "// Completed breathing room: humming, pace chooser, belly-breathing lesson and alternate-nostril records.\n"
  + "additions.push('./practice-data/breathing/humming.json','./practice-data/breathing/find-your-pace.json',\n"
  + " './practice-data/breathing/belly-breathing.json','./practice-data/breathing/alternate-nostril.json');\n";
const read = name => fs.readFile(path.join(root, name));
const git = (...args) => execFileSync('git', args, {cwd: root, maxBuffer: 128 * 1024 * 1024});
const application = name => !/^(?:\.github|docs|evidence|tests|tools)\//.test(name);
const currentFiles = () => git('ls-files', '--cached', '--others', '--exclude-standard', '-z').toString().split('\0').filter(Boolean);
const hash = value => createHash('sha256').update(value).digest('hex');
const priorCache = new Map();
function prior(name) {
  if (!priorCache.has(name)) priorCache.set(name, git('show', BREATHING_COMPLETION_BASE + ':' + name));
  return Buffer.from(priorCache.get(name));
}
let baseInventory;
function baseFiles() {
  if (!baseInventory) baseInventory = git('ls-tree', '-r', '--name-only', '-z', BREATHING_COMPLETION_BASE).toString().split('\0').filter(Boolean);
  return baseInventory;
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
  assert.equal(versions.length, 1, 'one exact completion worker version declaration');
  assert.equal(manifests.length, 1, 'one exact completion worker manifest');
  return {version: JSON.parse(versions[0][1]), assets: JSON.parse(manifests[0][1]),
    behavior: text.replace(versions[0][0], 'const VERSION=<VERSION>;').replace(manifests[0][0], 'const EXPECTED=<ASSETS>;')};
}
export function expectedCompletionBuilder() {
  const before = prior('tools/build-offline.mjs').toString();
  assert.equal(before.split(BUILDER_ANCHOR).length - 1, 1, 'the offline builder has one fixed completion anchor');
  const versions = [...before.matchAll(/const VERSION="([^"\n]+)";/g)];
  assert.equal(versions.length, 1, 'one builder version replacement');
  return Buffer.from(before.replace(BUILDER_ANCHOR, BUILDER_ANCHOR + BUILDER_ADDITION)
    .replace(versions[0][0], 'const VERSION="' + BREATHING_COMPLETION_VERSION + '";'));
}
async function verifyWorker(current) {
  const before = workerParts(prior('sw.js')), after = workerParts(await current('sw.js'));
  assert.notEqual(after.version, before.version, 'exact fresh combined worker version: the completion must not reuse the previous cache');
  assert.equal(after.version, BREATHING_COMPLETION_VERSION, 'exact fresh combined worker version for the completion release');
  assert.equal(after.behavior, before.behavior, 'worker behavior and private exclusions remain unchanged');
  const expected = [...Object.keys(before.assets), ...BREATHING_COMPLETION_ADDITIONS.map(name => './' + name)].sort();
  assert.equal(expected.length, 143, 'the completion inventory adds exactly four records to 139 assets');
  assert.deepEqual(Object.keys(after.assets).sort(), expected, 'exact 143-asset completion inventory without omissions or additions');
  const changed = new Set([...BREATHING_COMPLETION_PATHS, ...BREATHING_COMPLETION_ADDITIONS].map(name => './' + name));
  for (const [asset, value] of Object.entries(before.assets)) {
    if (!changed.has(asset)) assert.equal(after.assets[asset], value, asset + ' earlier cached bytes stay frozen');
  }
  // Unchanged assets keep their earlier hashes above; the older layer binds those to current bytes.
  for (const [asset, value] of Object.entries(after.assets)) {
    assert.ok(asset.startsWith('./') && !asset.includes('private-library/'), 'offline assets stay public and bounded');
    if (!changed.has(asset)) continue;
    assert.equal(value, hash(await current(asset.slice(2))), asset + ' exact current offline bytes');
  }
}
function checkRecordFile(item, label) {
  keys(item, ['path', 'hashMode', 'beforeSha256', 'afterSha256'], label);
  assert.equal(item.hashMode, 'raw-bytes', label + ' is checked without normalization');
  digest(item.beforeSha256, label + ' before'); digest(item.afterSha256, label + ' after');
  assert.notEqual(item.beforeSha256, item.afterSha256, label + ' is an actual declared change');
}
async function verify({readFile = read, listFiles = currentFiles} = {}) {
  // Validate the actual combined candidate before checking the unchanged frozen
  // Breathing scope. Injected reads pass through the outer validation first.
  const incomingFiles = [...new Set(await listFiles())];
  if (incomingFiles.includes('psychology/content/connections.json')) {
    const reviewed = await mindBreathingParentView({readFile, listFiles: () => incomingFiles});
    readFile = reviewed.readFile; listFiles = () => reviewed.files;
  }
  // Current reads are a per-call snapshot. Only immutable Git objects are cached.
  const reads = new Map();
  const current = name => {
    if (!reads.has(name)) reads.set(name, Promise.resolve().then(() => readFile(name)).then(value => Buffer.from(value)));
    return reads.get(name);
  };
  const record = JSON.parse(await current(BREATHING_COMPLETION_RECORD));
  keys(record, ['schema', 'base', 'files', 'added', 'tools', 'worker'], 'completion record');
  assert.equal(record.schema, 'glp.breathing-completion.change-scope.v1');
  assert.equal(record.base, BREATHING_COMPLETION_BASE, 'fixed reviewed completion base');
  assert.ok(Array.isArray(record.files) && Array.isArray(record.added) && Array.isArray(record.tools), 'completion lists are arrays');
  assert.deepEqual(record.files.map(item => item.path), BREATHING_COMPLETION_PATHS, 'exact fourteen existing application changes');
  for (const item of record.files) {
    checkRecordFile(item, item.path);
    assert.equal(hash(prior(item.path)), item.beforeSha256, item.path + ' exact completion-base input');
    assert.equal(hash(await current(item.path)), item.afterSha256, item.path + ' declared completion change has the exact current parent application bytes');
  }
  const base = new Set(baseFiles());
  assert.deepEqual(record.added.map(item => item.path), BREATHING_COMPLETION_ADDITIONS, 'exact four new practice records');
  for (const item of record.added) {
    keys(item, ['path', 'sha256'], item.path);
    digest(item.sha256, item.path);
    assert.ok(!base.has(item.path), item.path + ' is a genuine addition');
    assert.equal(hash(await current(item.path)), item.sha256, item.path + ' exact current added bytes');
  }
  assert.deepEqual(await current('tools/build-offline.mjs'), expectedCompletionBuilder(),
    'offline builder is only the exact three-parent additions and version, plus the declared completion records and version');
  assert.deepEqual(record.tools.map(item => item.path), BREATHING_COMPLETION_TOOLS, 'exact two build-tool changes');
  for (const item of record.tools) {
    checkRecordFile(item, item.path);
    assert.equal(hash(prior(item.path)), item.beforeSha256, item.path + ' exact completion-base tool');
    assert.equal(hash(await current(item.path)), item.afterSha256, item.path + ' exact current tool bytes');
  }
  keys(record.worker, ['path', 'beforeSha256', 'afterSha256', 'version'], 'completion worker record');
  assert.equal(record.worker.path, 'sw.js');
  assert.equal(record.worker.version, BREATHING_COMPLETION_VERSION);
  digest(record.worker.beforeSha256, 'worker before'); digest(record.worker.afterSha256, 'worker after');
  assert.equal(hash(prior('sw.js')), record.worker.beforeSha256, 'exact completion-base worker');
  await verifyWorker(current);
  assert.equal(hash(await current('sw.js')), record.worker.afterSha256, 'exact generated completion worker');

  const actual = [...new Set(await listFiles())];
  const expectedApplications = [...baseFiles().filter(application), ...BREATHING_COMPLETION_ADDITIONS].sort();
  assert.deepEqual(actual.filter(application).sort(), expectedApplications,
    'combined inventory has no deleted prior paths or undeclared application additions');
  return {files: actual, readFile: current};
}

const projected = new Set([...BREATHING_COMPLETION_PATHS, ...BREATHING_COMPLETION_TOOLS, 'sw.js']);

export async function breathingCompletionScope(options) {
  await verify(options);
  return new Set(BREATHING_COMPLETION_PATHS);
}

// No completion-base bytes are returned until the actual candidate passes. The four
// additions disappear from the parent inventory; all other files pass through untouched.
export async function breathingCompletionParentView({readFile = read, listFiles = currentFiles} = {}) {
  const checked = await verify({readFile, listFiles});
  const additions = new Set(BREATHING_COMPLETION_ADDITIONS);
  return Object.freeze({
    files: Object.freeze(checked.files.filter(name => !additions.has(name))),
    readFile: name => {
      if (additions.has(name)) return Promise.reject(Object.assign(new Error(name + ' is not part of the completion parent'), {code: 'ENOENT'}));
      return projected.has(name) ? Promise.resolve(prior(name)) : checked.readFile(name);
    }
  });
}

// The caller owns writing the record after every bounded change is ready.
export async function buildBreathingCompletionRecord({readFile = read} = {}) {
  const entry = async name => {
    const beforeSha256 = hash(prior(name)), afterSha256 = hash(await readFile(name));
    assert.notEqual(beforeSha256, afterSha256, name + ' must be an actual completion change before recording');
    return {path: name, hashMode: 'raw-bytes', beforeSha256, afterSha256};
  };
  const files = await Promise.all(BREATHING_COMPLETION_PATHS.map(entry));
  const tools = await Promise.all(BREATHING_COMPLETION_TOOLS.map(entry));
  const added = await Promise.all(BREATHING_COMPLETION_ADDITIONS.map(async name => ({path: name, sha256: hash(await readFile(name))})));
  const worker = await readFile('sw.js');
  await verifyWorker(name => Promise.resolve(readFile(name)).then(value => Buffer.from(value)));
  return {schema: 'glp.breathing-completion.change-scope.v1', base: BREATHING_COMPLETION_BASE, files, added, tools,
    worker: {path: 'sw.js', beforeSha256: hash(prior('sw.js')), afterSha256: hash(worker), version: BREATHING_COMPLETION_VERSION}};
}

// For older historical read chains: replaces their innermost "current bytes" read.
// Declared completion paths return completion-base bytes only after the candidate passes.
export async function readBeforeBreathingCompletion(name, fallback = read) {
  if (BREATHING_COMPLETION_ADDITIONS.includes(name)) throw Object.assign(new Error(name + ' is not part of the completion parent'), {code: 'ENOENT'});
  if (!projected.has(name)) return fallback(name);
  await verify();
  return prior(name);
}
