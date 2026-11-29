// Current combined bytes must pass before any historical branch view is exposed.
// Expectations come from immutable Git trees and three explicit mechanical merges;
// a new checksum record cannot approve unrelated application or source changes.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {breathingCompletionParentView} from './breathing-completion-scope.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
export const INTEGRATION_BASE = '68f47ffba4782271651716c71a97bc1825f96f48';
export const INTEGRATION_PARENTS = Object.freeze({
  farid: '27ac7565f8308d1f34d866bbc86c141b08eceee5',
  meditation: 'f3193ec498e7f89abff28e95aaf206c77832b71e',
  listen: 'dee066bf1e89bc3f0e0f88a52ceaae3c11b5dcfb'
});
export const INTEGRATION_VERSION = '0.35-device-preview-20261128-1';
export const INTEGRATION_MERGED_APPLICATION = Object.freeze(['index.html', 'sw.js']);
const MERGED_TOOLS = Object.freeze(['tools/build-offline.mjs', 'tools/script-integrity/policy.mjs']);
const LISTEN_TOOLS = Object.freeze(['tools/script-integrity/app-graphs.json', 'tools/script-integrity/policy.mjs']);
const read = name => fs.readFile(path.join(root, name));
const git = (...args) => execFileSync('git', args, {cwd: root, maxBuffer: 128 * 1024 * 1024});
const application = name => !/^(?:\.github|docs|evidence|tests|tools)\//.test(name);
const files = () => git('ls-files', '--cached', '--others', '--exclude-standard', '-z').toString().split('\0').filter(Boolean);
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const blobHash = bytes => createHash('sha1').update('blob ' + bytes.length + '\0').update(bytes).digest('hex');
const trees = new Map(), blobs = new Map();
function tree(ref) {
  if (!trees.has(ref)) {
    const entries = git('ls-tree', '-r', '-z', ref).toString().split('\0').filter(Boolean).map(row => {
      const match = row.match(/^(100644|100755) blob ([a-f0-9]{40})\t([\s\S]+)$/);
      assert.ok(match, ref + ' contains only ordinary file blobs');
      return [match[3], {oid: match[2], mode: match[1]}];
    });
    trees.set(ref, new Map(entries));
  }
  return trees.get(ref);
}
function at(ref, name) {
  const item = tree(ref).get(name);
  assert.ok(item, name + ' exists at the exact historical parent');
  if (!blobs.has(item.oid)) blobs.set(item.oid, git('cat-file', 'blob', item.oid));
  return Buffer.from(blobs.get(item.oid));
}
let plan;
function unionPlan() {
  if (plan) return plan;
  const base = tree(INTEGRATION_BASE), parents = Object.entries(INTEGRATION_PARENTS);
  for (const [, ref] of parents) git('merge-base', '--is-ancestor', INTEGRATION_BASE, ref);
  const names = [...new Set(parents.flatMap(([, ref]) => [...tree(ref).keys()]))].sort();
  const selected = new Map(), conflicts = [];
  for (const name of names) {
    const old = base.get(name)?.oid;
    const candidates = parents.map(([label, ref]) => ({label, item: tree(ref).get(name)})).filter(value => value.item);
    const changed = candidates.filter(value => value.item.oid !== old);
    const changedIds = new Set(changed.map(value => value.item.oid));
    if (changedIds.size > 1) conflicts.push(name);
    let choice = changed[0] ?? candidates[0];
    if (LISTEN_TOOLS.includes(name)) choice = candidates.find(value => value.label === 'listen');
    if (application(name) || name.startsWith('tools/') || name.startsWith('evidence/')) {
      assert.ok(changedIds.size <= 1 || INTEGRATION_MERGED_APPLICATION.includes(name)
        || MERGED_TOOLS.includes(name) || LISTEN_TOOLS.includes(name), name + ' has no undeclared parent conflict');
    }
    selected.set(name, choice);
  }
  assert.deepEqual(conflicts.filter(application), INTEGRATION_MERGED_APPLICATION, 'only homepage and worker need an application merge');
  const apps = names.filter(application);
  assert.equal(apps.length, 415, 'complete three-parent application union');
  for (const name of [...base.keys()].filter(application)) {
    for (const [, ref] of parents) assert.ok(tree(ref).has(name), name + ' no parent deletes an existing application path');
  }
  plan = {base, parents, names, apps, selected};
  return plan;
}
function replaceOne(text, old, next, label) {
  assert.equal(text.split(old).length - 1, 1, label + ' has exactly one fixed merge anchor');
  return text.replace(old, next);
}
function lineMatching(text, marker) {
  const lines = text.split('\n').filter(line => line.includes(marker));
  assert.equal(lines.length, 1, marker + ' has one source line');
  return lines[0];
}
export function expectedIntegratedIndex() {
  const listen = at(INTEGRATION_PARENTS.listen, 'index.html').toString();
  let result = at(INTEGRATION_PARENTS.meditation, 'index.html').toString();
  const anchor = lineMatching(result, 'id="additional-collections"');
  result = replaceOne(result, anchor + '\n', anchor + '\n' + lineMatching(listen, 'id="youtube-read-along-action"') + '\n', 'listen entrance');
  result = replaceOne(result, lineMatching(result, '<p class="small">A family learning project'),
    lineMatching(listen, '<p class="small">A family learning project'), 'YouTube disclosure');
  result = replaceOne(result, 'Open the selected 130-Salok collection. Attribution differences are recorded; explanations remain pending.',
    'Read all 130 Saloks, with Punjabi and English teaching for Saloks 1–64. Teaching for 65–130 remains in progress.', 'Farid availability');
  result = replaceOne(result, 'Open the source reader →', 'Open the Farid reader →', 'Farid entrance');
  return Buffer.from(result);
}
export function expectedIntegratedBuilder() {
  let result = at(INTEGRATION_PARENTS.meditation, 'tools/build-offline.mjs').toString();
  const old = at(INTEGRATION_BASE, 'tools/build-offline.mjs').toString();
  const farid = at(INTEGRATION_PARENTS.farid, 'tools/build-offline.mjs').toString();
  const listen = at(INTEGRATION_PARENTS.listen, 'tools/build-offline.mjs').toString();
  result = replaceOne(result, lineMatching(old, "additions.push('./salok-farid/'"),
    lineMatching(farid, "additions.push('./salok-farid/'"), 'Farid offline course');
  const start = listen.indexOf('// The optional YouTube companion shell');
  const end = listen.indexOf('// The encrypted reading room', start);
  assert.ok(start > 0 && end > start, 'exact existing listen offline addition');
  result = replaceOne(result, '// The encrypted reading room', listen.slice(start, end) + '// The encrypted reading room', 'listen offline assets');
  const versions = [...result.matchAll(/const VERSION="([^"\n]+)";/g)];
  assert.equal(versions.length, 1, 'one builder version replacement');
  return Buffer.from(result.replace(versions[0][0], 'const VERSION="' + INTEGRATION_VERSION + '";'));
}
function expectedIntegratedScriptPolicy() {
  const meditation = at(INTEGRATION_PARENTS.meditation, 'tools/script-integrity/policy.mjs').toString();
  const listen = at(INTEGRATION_PARENTS.listen, 'tools/script-integrity/policy.mjs').toString();
  const start = meditation.indexOf("  {page:'breathing.html'");
  const end = meditation.indexOf("  {page:'simran.html'", start);
  assert.ok(start > 0 && end > start, 'exact meditation page policy block');
  return Buffer.from(replaceOne(listen, lineMatching(listen, "{page:'breathing.html'") + '\n',
    meditation.slice(start, end), 'meditation script policy'));
}
function workerParts(bytes) {
  const source = bytes.toString();
  const versions = [...source.matchAll(/^const VERSION=("[^"\n]+");$/gm)];
  const manifests = [...source.matchAll(/^const EXPECTED=(\{[^\n]+\});$/gm)];
  assert.equal(versions.length, 1, 'one exact combined worker version');
  assert.equal(manifests.length, 1, 'one exact combined worker manifest');
  return {version: JSON.parse(versions[0][1]), assets: JSON.parse(manifests[0][1]),
    behavior: source.replace(versions[0][0], 'const VERSION=<VERSION>;').replace(manifests[0][0], 'const EXPECTED=<ASSETS>;')};
}
async function verifyWorker(current) {
  const before = Object.values(INTEGRATION_PARENTS).map(ref => workerParts(at(ref, 'sw.js')));
  const after = workerParts(await current('sw.js'));
  assert.equal(after.version, INTEGRATION_VERSION, 'exact fresh combined worker version');
  for (const parent of before) {
    assert.notEqual(after.version, parent.version, 'combined cache must not reuse any parent version');
    assert.equal(after.behavior, parent.behavior, 'combined worker behavior and private exclusions remain unchanged');
  }
  const assets = [...new Set(before.flatMap(parent => Object.keys(parent.assets)))].sort();
  assert.equal(assets.length, 139, 'exact parent union has 139 public offline assets');
  assert.deepEqual(Object.keys(after.assets).sort(), assets, 'exact 139-asset union without omissions or additions');
  for (const asset of assets) {
    assert.ok(asset.startsWith('./') && !asset.includes('private-library/') && !asset.includes('source-data/'), 'offline assets stay public and bounded');
    const name = asset.endsWith('/') ? asset.slice(2) + 'index.html' : asset.slice(2);
    assert.equal(after.assets[asset], hash(await current(name)), asset + ' exact current offline bytes');
  }
  return assets.length;
}
const historicalRecord = name => name.startsWith('evidence/')
  && /(?:scope\.json|source-verification\.json)$/.test(name);

export async function integrationScope({readFile = read, listFiles = files} = {}) {
  // The newer breathing-room completion verifies its own declared delta first. Only its
  // exact completion-base bytes and inventory reach the combined-preview check below.
  const completion = await breathingCompletionParentView({readFile, listFiles});
  readFile = completion.readFile; listFiles = () => completion.files;
  const expected = unionPlan(), reads = new Map();
  const current = name => {
    if (!reads.has(name)) reads.set(name, Promise.resolve().then(() => readFile(name)).then(value => Buffer.from(value)));
    return reads.get(name);
  };
  const actualNames = [...new Set(await listFiles())];
  assert.deepEqual(actualNames.filter(application).sort(), expected.apps,
    'combined inventory has no deleted prior paths or undeclared application additions');
  await Promise.all(expected.apps.filter(name => !INTEGRATION_MERGED_APPLICATION.includes(name)).map(async name => {
    assert.equal(blobHash(await current(name)), expected.selected.get(name).item.oid,
      name + ' exact current parent application bytes (no historical projection may hide drift)');
  }));
  assert.deepEqual(await current('index.html'), expectedIntegratedIndex(), 'homepage is only the exact three-parent navigation merge');
  assert.deepEqual(await current('tools/build-offline.mjs'), expectedIntegratedBuilder(), 'offline builder is only the exact three-parent additions and version');
  assert.deepEqual(await current('tools/script-integrity/policy.mjs'), expectedIntegratedScriptPolicy(), 'script policy adds only the exact meditation page block to the listen parent');
  for (const name of expected.names.filter(name => name.startsWith('tools/') && !MERGED_TOOLS.includes(name))) {
    assert.equal(blobHash(await current(name)), expected.selected.get(name).item.oid, name + ' exact inherited tooling bytes');
  }
  for (const name of expected.names.filter(historicalRecord)) {
    assert.ok(actualNames.includes(name), name + ' immutable historical scope path remains present');
    assert.equal(blobHash(await current(name)), expected.selected.get(name).item.oid, name + ' immutable historical scope record');
  }
  // These source layers have no authorized change in any parent or this integration.
  const originals = [...expected.base.keys()].filter(name => /^(?:collections\/source-data\/|nitnem\/data\/|salok-(?:farid|kabir|mahalla9)\/data\/)/.test(name)
    || ['js/japji-full-data.js', 'js/sukhmani-data.js', 'knowledge/scripture.json', 'private-library/collection.enc.json', 'simran.html', 'js/simran.js'].includes(name));
  for (const name of originals) assert.equal(blobHash(await current(name)), expected.base.get(name).oid, name + ' original source or preserved private/Simran bytes');
  const configuration = (await current('collections/source-reader/read-along-config.mjs')).toString();
  assert.match(configuration, /export const YOUTUBE_DATA_API_KEY = '';/, 'preview must not claim configured YouTube playback');
  const offlineAssets = await verifyWorker(current);
  return Object.freeze({files: Object.freeze(actualNames), applicationFiles: Object.freeze(expected.apps),
    readFile: current, base: INTEGRATION_BASE, parents: INTEGRATION_PARENTS,
    applicationCount: expected.apps.length, originalFiles: originals.length, offlineAssets});
}

export async function integratedParentView(parent, options) {
  assert.ok(Object.hasOwn(INTEGRATION_PARENTS, parent), 'only an explicitly frozen parent can be projected');
  const checked = await integrationScope(options), ref = INTEGRATION_PARENTS[parent], inventory = tree(ref);
  return Object.freeze({files: Object.freeze([...inventory.keys()]), readFile: name => {
    const item = inventory.get(name);
    if (item && (application(name) || name.startsWith('tools/'))) {
      if (!INTEGRATION_MERGED_APPLICATION.includes(name) && !MERGED_TOOLS.includes(name)
        && unionPlan().selected.get(name)?.item.oid === item.oid) return checked.readFile(name);
      return Promise.resolve(at(ref, name));
    }
    return checked.readFile(name);
  }});
}

// Call before report-writing tests and before publication. Historical reports are
// compared to their original blobs; current test outputs do not replace them.
export async function integrationArchivedEvidence({readFile = read, listFiles = files} = {}) {
  const expected = unionPlan(), present = new Set(await listFiles());
  const names = expected.names.filter(name => name.startsWith('evidence/'));
  for (const name of names) {
    assert.ok(present.has(name), name + ' historical evidence remains present');
    assert.equal(blobHash(Buffer.from(await readFile(name))), expected.selected.get(name).item.oid, name + ' exact archived evidence');
  }
  return Object.freeze({checked: names.length, base: INTEGRATION_BASE, parents: INTEGRATION_PARENTS});
}
