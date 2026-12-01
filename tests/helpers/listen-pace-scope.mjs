// Validate the Listen Along "keep pace" layer before projecting the earlier exact view.
// This layer adds one module, amends four companion files, regenerates the companion
// bundle and its pins, and gives the offline cache a fresh version. It checks only those
// bytes and undoes only those edits; everything else reaches the earlier guards untouched.
import assert from 'node:assert/strict';
import {LISTEN_PACE_VERSION, LISTEN_PACE_ADDED, LISTEN_PACE_MODIFIED, LISTEN_PACE_OFFLINE} from '../../tools/listen-pace-inventory.mjs';
import {BUILDER, GRAPHS, POLICY, cached, checkRecord, files, hash, priorAt, projectGraphs, projectWorker, read, sameCapabilities, swapOnce} from './declared-layer.mjs';
import {hukamnamaMarkSpacingScope} from './hukamnama-mark-spacing-scope.mjs';

export {LISTEN_PACE_VERSION};
export const LISTEN_PACE_BASE = 'b693ec81b6a9714e424f24bbc8c3e4746e45ffa6';
export const LISTEN_PACE_RECORD = 'evidence/listen-pace/change-scope.json';
const ENTRY = 'collections/source-reader/read-along.mjs', PACE = 'collections/source-reader/read-along-pace.mjs';
const BUNDLE = 'collections/source-reader/read-along.bundle.mjs', PAGE = 'listen/index.html';
const prior = priorAt(LISTEN_PACE_BASE);
const IMPORT_BEFORE = "import {FULL_GRANTH_ASSETS, FULL_GRANTH_VERSION} from './full-granth-inventory.mjs';";
const IMPORT_AFTER = IMPORT_BEFORE + "\nimport {LISTEN_PACE_VERSION} from './listen-pace-inventory.mjs';";
const VERSION_BEFORE = "'const VERSION=\"'+FULL_GRANTH_VERSION+'\";'", VERSION_AFTER = "'const VERSION=\"'+LISTEN_PACE_VERSION+'\";'";
const edge = name => '      [\n        "import-statement",\n        "' + name + '"\n      ]';
const EDGES_BEFORE = edge('collections/source-reader/read-along-player.mjs') + '\n    ],\n    "collections/source-reader/read-along-core.mjs": [],\n';
const EDGES_AFTER = edge('collections/source-reader/read-along-player.mjs') + ',\n' + edge(PACE) + '\n    ],\n    "' + PACE + '": [\n'
  + edge('collections/source-reader/read-along-core.mjs') + '\n    ],\n    "collections/source-reader/read-along-core.mjs": [],\n';

export async function listenPaceScope({readFile = read, listFiles = files} = {}) {
  // The later Daily Hukamnama layer must pass its own current-byte boundary before this view.
  const daily = await hukamnamaMarkSpacingScope({readFile, listFiles});
  readFile = daily.readFile;
  listFiles = () => daily.files;
  const current = cached(readFile), names = [...new Set(await listFiles())];
  await checkRecord({record: JSON.parse(await current(LISTEN_PACE_RECORD)), schema: 'glp.listen-pace.change-scope.v1', base: LISTEN_PACE_BASE,
    groups: [['modified', LISTEN_PACE_MODIFIED, 'exact current parent application bytes'], ['added', LISTEN_PACE_ADDED, '']],
    current, prior, names, label: 'keep-pace'});

  // Shared tooling: undo this layer's own edits in the current text. Any other difference stays for the earlier guards.
  let builder = (await current(BUILDER)).toString();
  builder = swapOnce(builder, IMPORT_AFTER, IMPORT_BEFORE, 'exact three-parent additions and version plus the keep-pace version import');
  builder = swapOnce(builder, VERSION_AFTER, VERSION_BEFORE, 'exact three-parent additions and version plus the keep-pace version source');
  assert.ok(!builder.includes('LISTEN_PACE'), 'offline builder uses the keep-pace inventory only for its cache version');
  let policy = (await current(POLICY)).toString();
  policy = swapOnce(policy, '    "' + ENTRY + '": "' + hash(await current(ENTRY)) + '",\n    "' + PACE + '": "' + hash(await current(PACE)) + '",\n',
    '    "' + ENTRY + '": "' + hash(prior(ENTRY)) + '",\n', 'exact meditation page block plus the keep-pace companion pins');
  policy = swapOnce(policy, EDGES_AFTER, EDGES_BEFORE, 'exact meditation page block plus the keep-pace import edges');
  assert.ok(!policy.includes('read-along-pace'), 'script policy names the keep-pace module only as a companion source');
  const graphs = await projectGraphs({current, prior, appId: 'read-along', owned: [ENTRY, PACE], bundle: BUNDLE, label: 'companion'});

  // The page keeps its exact security policy, pins the current bundle and gains one control and no script.
  const page = (await current(PAGE)).toString(), oldPage = prior(PAGE).toString();
  const policyOf = html => html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)">/)?.[1];
  assert.ok(policyOf(oldPage), 'parent page states its content security policy');
  assert.equal(policyOf(page), policyOf(oldPage), 'page content security policy unchanged');
  assert.ok(page.includes('integrity="' + graphs.app.output.integrity + '"'), 'page pins the current companion bundle');
  assert.equal(page.split('<script').length, oldPage.split('<script').length, 'no new script element');
  assert.equal(page.split('id="estimate-pace"').length - 1, 1, 'one keep-pace control');
  // The added module is pure arithmetic; the amended entry gains no new capability.
  assert.doesNotMatch((await current(PACE)).toString(),
    /\b(?:fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon|eval|localStorage|sessionStorage|indexedDB|document|window|navigator|import\s*\()\b|new Function/,
    'pace module has no network, storage, page or code-execution access');
  sameCapabilities((await current(ENTRY)).toString(), prior(ENTRY).toString(), ['fetch(', 'localStorage', 'sessionStorage', 'indexedDB', 'XMLHttpRequest',
    'WebSocket', 'EventSource', 'sendBeacon', 'innerHTML', 'eval(', 'new Function', 'document.cookie', 'import(', 'postMessage', 'setInterval(', 'setTimeout('], ENTRY);

  const worker = await projectWorker({current, prior, version: LISTEN_PACE_VERSION, offline: LISTEN_PACE_OFFLINE, label: 'keep-pace'});
  const projected = new Map([['sw.js', worker], [BUILDER, Buffer.from(builder)], [POLICY, Buffer.from(policy)], [GRAPHS, graphs.bytes]]);
  return Object.freeze({
    base: LISTEN_PACE_BASE, version: LISTEN_PACE_VERSION, additions: LISTEN_PACE_ADDED.length, amendments: LISTEN_PACE_MODIFIED.length,
    files: Object.freeze(names.filter(name => !LISTEN_PACE_ADDED.includes(name))),
    readFile: name => projected.has(name) ? Promise.resolve(Buffer.from(projected.get(name)))
      : LISTEN_PACE_MODIFIED.includes(name) ? Promise.resolve(prior(name)) : current(name)
  });
}
