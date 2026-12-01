// Validate the Listen Along "keep pace" layer before projecting the earlier exact view.
// This layer adds one module, amends four companion files, regenerates the companion
// bundle and its pins, and gives the offline cache a fresh version. Nothing else.
// Every other byte is passed through untouched so the earlier guards still check it.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {LISTEN_PACE_VERSION, LISTEN_PACE_ADDED, LISTEN_PACE_MODIFIED, LISTEN_PACE_OFFLINE} from '../../tools/listen-pace-inventory.mjs';

export {LISTEN_PACE_VERSION};
export const LISTEN_PACE_BASE = 'b693ec81b6a9714e424f24bbc8c3e4746e45ffa6';
export const LISTEN_PACE_RECORD = 'evidence/listen-pace/change-scope.json';
const GRAPHS = 'tools/script-integrity/app-graphs.json', POLICY = 'tools/script-integrity/policy.mjs', BUILDER = 'tools/build-offline.mjs';
const ENTRY = 'collections/source-reader/read-along.mjs', PACE = 'collections/source-reader/read-along-pace.mjs';
const BUNDLE = 'collections/source-reader/read-along.bundle.mjs';
const root = fileURLToPath(new URL('../../', import.meta.url));
const git = (...args) => execFileSync('git', args, {cwd: root, maxBuffer: 128 * 1024 * 1024});
const read = name => fs.readFile(path.join(root, name));
const files = () => git('ls-files', '--cached', '--others', '--exclude-standard', '-z').toString().split('\0').filter(Boolean);
const hash = (bytes, algorithm = 'sha256', encoding = 'hex') => createHash(algorithm).update(bytes).digest(encoding);
const previous = new Map();
const prior = name => {
  if (!previous.has(name)) previous.set(name, git('show', LISTEN_PACE_BASE + ':' + name));
  return Buffer.from(previous.get(name));
};
const once = (text, old, next, label) => {
  assert.equal(text.split(old).length - 1, 1, label + ' has exactly one fixed anchor');
  return text.replace(old, next);
};
const worker = text => {
  const version = text.match(/^const VERSION="([^"\n]+)";$/m), assets = text.match(/^const EXPECTED=(\{[^\n]+\});$/m);
  assert.ok(version && assets, 'one worker version and one offline manifest');
  return {version: version[1], assets: JSON.parse(assets[1]),
    behavior: text.replace(version[0], 'VERSION').replace(assets[0], 'EXPECTED')};
};

export function expectedListenPaceBuilder() {
  let text = prior(BUILDER).toString();
  text = once(text, "import {FULL_GRANTH_ASSETS, FULL_GRANTH_VERSION} from './full-granth-inventory.mjs';",
    "import {FULL_GRANTH_ASSETS, FULL_GRANTH_VERSION} from './full-granth-inventory.mjs';\nimport {LISTEN_PACE_VERSION} from './listen-pace-inventory.mjs';", 'builder import');
  return once(text, "'const VERSION=\"'+FULL_GRANTH_VERSION+'\";'", "'const VERSION=\"'+LISTEN_PACE_VERSION+'\";'", 'builder version');
}
export function expectedListenPacePolicy(entrySha256, paceSha256) {
  const edge = name => '      [\n        "import-statement",\n        "' + name + '"\n      ]';
  let text = prior(POLICY).toString();
  text = once(text, '    "' + ENTRY + '": "' + hash(prior(ENTRY)) + '",\n',
    '    "' + ENTRY + '": "' + entrySha256 + '",\n    "' + PACE + '": "' + paceSha256 + '",\n', 'companion entry pin');
  return once(text, edge('collections/source-reader/read-along-player.mjs') + '\n    ],\n    "collections/source-reader/read-along-core.mjs": [],\n',
    edge('collections/source-reader/read-along-player.mjs') + ',\n' + edge(PACE) + '\n    ],\n    "' + PACE + '": [\n'
      + edge('collections/source-reader/read-along-core.mjs') + '\n    ],\n    "collections/source-reader/read-along-core.mjs": [],\n', 'companion import edges');
}

export async function listenPaceScope({readFile = read, listFiles = files} = {}) {
  const cache = new Map();
  const current = name => {
    if (!cache.has(name)) cache.set(name, Promise.resolve().then(() => readFile(name)).then(value => Buffer.from(value)));
    return cache.get(name);
  };
  const names = [...new Set(await listFiles())];
  const base = new Set(git('ls-tree', '-r', '--name-only', '-z', LISTEN_PACE_BASE).toString().split('\0').filter(Boolean));

  // The builder's record names every changed application byte; it approves nothing by itself.
  const record = JSON.parse(await current(LISTEN_PACE_RECORD));
  assert.equal(record.schema, 'glp.listen-pace.change-scope.v1');
  assert.equal(record.base, LISTEN_PACE_BASE);
  assert.equal(record.reviewStatus, 'BUILDER_RECORD_UNREVIEWED');
  assert.deepEqual(record.modified.map(item => item.path), LISTEN_PACE_MODIFIED, 'exact declared companion amendments');
  assert.deepEqual(record.added.map(item => item.path), LISTEN_PACE_ADDED, 'exact declared companion addition');
  for (const item of record.modified) {
    assert.ok(base.has(item.path) && names.includes(item.path), item.path + ' existed before and remains');
    assert.equal(hash(prior(item.path)), item.beforeSha256, item.path + ' exact parent bytes');
    assert.equal(hash(await current(item.path)), item.afterSha256, item.path + ' exact declared keep-pace amendment');
  }
  for (const item of record.added) {
    assert.ok(!base.has(item.path) && names.includes(item.path), item.path + ' is a new path');
    assert.equal(hash(await current(item.path)), item.sha256, item.path + ' exact declared keep-pace addition');
  }

  // Tooling: only the version source, the companion's pinned inputs and its regenerated graph record.
  assert.equal((await current(BUILDER)).toString(), expectedListenPaceBuilder(), 'offline builder changes only its cache version source');
  assert.equal((await current(POLICY)).toString(), expectedListenPacePolicy(hash(await current(ENTRY)), hash(await current(PACE))),
    'script policy changes only the companion entry pin, the added module and its two import edges');
  const graphs = JSON.parse(await current(GRAPHS)), oldGraphs = JSON.parse(prior(GRAPHS));
  const split = value => ({rest: {...value, apps: value.apps.filter(app => app.appId !== 'read-along')}, companion: value.apps.filter(app => app.appId === 'read-along')});
  const now = split(graphs), before = split(oldGraphs);
  assert.deepEqual(now.rest, before.rest, 'every other application graph is unchanged');
  assert.equal(now.companion.length, 1);
  const bundle = await current(BUNDLE), [companion] = now.companion, [oldCompanion] = before.companion;
  assert.deepEqual(companion.inputs.map(input => input.path).sort(), [...oldCompanion.inputs.map(input => input.path), PACE].sort(), 'companion gains exactly one source input');
  for (const input of companion.inputs) {
    assert.equal(input.sha256, hash(await current(input.path)), input.path + ' graph records current source bytes');
    if (![ENTRY, PACE].includes(input.path)) assert.equal(input.sha256, hash(prior(input.path)), input.path + ' unchanged companion source');
  }
  assert.deepEqual({...companion.output, bytes: 0, sha256: '', integrity: ''}, {...oldCompanion.output, bytes: 0, sha256: '', integrity: ''});
  assert.equal(companion.output.sha256, hash(bundle), 'graph records the current companion bundle');
  assert.equal(companion.output.integrity, 'sha384-' + hash(bundle, 'sha384', 'base64'));
  assert.deepEqual(companion.externalProviderScript, oldCompanion.externalProviderScript, 'provider script capability unchanged');

  // The page pins the current bundle, keeps its exact security policy, and gains one control.
  const page = (await current('listen/index.html')).toString(), oldPage = prior('listen/index.html').toString();
  const policyOf = html => html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)">/)?.[1];
  assert.ok(policyOf(oldPage), 'parent page states its content security policy');
  assert.equal(policyOf(page), policyOf(oldPage), 'page content security policy unchanged');
  assert.ok(page.includes('integrity="' + companion.output.integrity + '"'), 'page pins the current companion bundle');
  assert.equal(page.split('<script').length, oldPage.split('<script').length, 'no new script element');
  assert.equal(page.split('id="estimate-pace"').length - 1, 1, 'one keep-pace control');
  // The added module is pure arithmetic; the amended entry gains no new capability.
  assert.doesNotMatch((await current(PACE)).toString(),
    /\b(?:fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon|eval|localStorage|sessionStorage|indexedDB|document|window|navigator|import\s*\()\b|new Function/,
    'pace module has no network, storage, page or code-execution access');
  const entry = (await current(ENTRY)).toString(), oldEntry = prior(ENTRY).toString();
  for (const token of ['fetch(', 'localStorage', 'sessionStorage', 'indexedDB', 'XMLHttpRequest', 'WebSocket', 'EventSource',
    'sendBeacon', 'innerHTML', 'eval(', 'new Function', 'document.cookie', 'import(', 'postMessage', 'setInterval(', 'setTimeout(']) {
    assert.equal(entry.split(token).length, oldEntry.split(token).length, 'companion entry gains no new use of ' + token);
  }

  // Offline worker: same behaviour and asset list, fresh version, current bytes for this layer's four entries.
  const after = worker((await current('sw.js')).toString()), old = worker(prior('sw.js').toString());
  assert.equal(after.behavior, old.behavior, 'worker behavior and private exclusions remain unchanged');
  assert.equal(after.version, LISTEN_PACE_VERSION, 'exact fresh combined worker version for the keep-pace layer');
  assert.notEqual(after.version, old.version, 'offline cache must not reuse the parent version');
  assert.deepEqual(Object.keys(after.assets).sort(), Object.keys(old.assets).sort(), 'this layer adds or removes no offline asset');
  for (const [asset, target] of Object.entries(LISTEN_PACE_OFFLINE)) {
    assert.ok(Object.hasOwn(old.assets, asset), asset + ' was already an offline asset');
    assert.equal(after.assets[asset], hash(await current(target)), asset + ' exact current offline bytes');
  }
  // Projection: undo only this layer. Unrelated drift stays visible to the earlier guards.
  const projectedAssets = {...after.assets};
  for (const asset of Object.keys(LISTEN_PACE_OFFLINE)) projectedAssets[asset] = old.assets[asset];
  const source = (await current('sw.js')).toString();
  const projectedWorker = Buffer.from(source.replace(/^const VERSION="[^"\n]+";$/m, 'const VERSION="' + old.version + '";')
    .replace(/^const EXPECTED=\{[^\n]+\};$/m, 'const EXPECTED=' + JSON.stringify(projectedAssets) + ';'));
  const restored = new Set([...LISTEN_PACE_MODIFIED, BUILDER, POLICY, GRAPHS]);
  return Object.freeze({
    base: LISTEN_PACE_BASE, version: LISTEN_PACE_VERSION, additions: LISTEN_PACE_ADDED.length, amendments: LISTEN_PACE_MODIFIED.length,
    files: Object.freeze(names.filter(name => !LISTEN_PACE_ADDED.includes(name))),
    readFile: name => name === 'sw.js' ? Promise.resolve(Buffer.from(projectedWorker))
      : restored.has(name) ? Promise.resolve(prior(name)) : current(name)
  });
}
