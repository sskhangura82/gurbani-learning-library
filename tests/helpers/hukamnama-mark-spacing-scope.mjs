// Validate the Daily Hukamnama mark-spacing layer before projecting the earlier exact view.
// This layer amends the reader's admission rule and status line, regenerates the reader
// bundle and its pin, amends six pipeline tools, and gives the offline cache a fresh
// version. It adds no application file. It checks only those bytes and undoes only those
// edits; everything else reaches the earlier guards untouched.
import assert from 'node:assert/strict';
import {HUKAMNAMA_MARK_SPACING_VERSION, HUKAMNAMA_MARK_SPACING_MODIFIED, HUKAMNAMA_MARK_SPACING_TOOLS,
  HUKAMNAMA_MARK_SPACING_OFFLINE} from '../../tools/hukamnama-mark-spacing-inventory.mjs';
import {BUILDER, GRAPHS, POLICY, cached, checkRecord, files, hash, priorAt, projectGraphs, projectWorker, read, sameCapabilities, swapOnce} from './declared-layer.mjs';

export {HUKAMNAMA_MARK_SPACING_VERSION};
export const HUKAMNAMA_MARK_SPACING_BASE = '8adc0a633bccaf10778824cdf9c0205f3e6d0f6b';
export const HUKAMNAMA_MARK_SPACING_RECORD = 'evidence/hukamnama-mark-spacing/change-scope.json';
const SOURCES = ['hukamnama/delivery.mjs', 'hukamnama/reader.mjs'], BUNDLE = 'hukamnama/reader.bundle.mjs', PAGE = 'hukamnama/index.html';
const prior = priorAt(HUKAMNAMA_MARK_SPACING_BASE);
const IMPORT_BEFORE = "import {LISTEN_PACE_VERSION} from './listen-pace-inventory.mjs';";
const IMPORT_AFTER = IMPORT_BEFORE + "\nimport {HUKAMNAMA_MARK_SPACING_VERSION} from './hukamnama-mark-spacing-inventory.mjs';";
const VERSION_BEFORE = "'const VERSION=\"'+LISTEN_PACE_VERSION+'\";'", VERSION_AFTER = "'const VERSION=\"'+HUKAMNAMA_MARK_SPACING_VERSION+'\";'";

export async function hukamnamaMarkSpacingScope({readFile = read, listFiles = files} = {}) {
  const current = cached(readFile), names = [...new Set(await listFiles())];
  const record = JSON.parse(await current(HUKAMNAMA_MARK_SPACING_RECORD));
  assert.deepEqual(record.added, [], 'this layer adds no application file');
  await checkRecord({record, schema: 'glp.hukamnama-mark-spacing.change-scope.v1', base: HUKAMNAMA_MARK_SPACING_BASE,
    groups: [['modified', HUKAMNAMA_MARK_SPACING_MODIFIED, 'exact current parent application bytes'],
      ['tooling', HUKAMNAMA_MARK_SPACING_TOOLS, 'exact inherited tooling bytes']],
    current, prior, names, label: 'mark-spacing'});

  // Shared tooling: undo this layer's own edits in the current text. Any other difference stays for the earlier guards.
  let builder = (await current(BUILDER)).toString();
  builder = swapOnce(builder, IMPORT_AFTER, IMPORT_BEFORE, 'exact three-parent additions and version plus the mark-spacing version import');
  builder = swapOnce(builder, VERSION_AFTER, VERSION_BEFORE, 'exact three-parent additions and version plus the mark-spacing version source');
  assert.ok(!builder.includes('HUKAMNAMA_MARK_SPACING'), 'offline builder uses the mark-spacing inventory only for its cache version');
  let policy = (await current(POLICY)).toString();
  for (const name of SOURCES) policy = swapOnce(policy, '"' + name + '": "' + hash(await current(name)) + '"',
    '"' + name + '": "' + hash(prior(name)) + '"', 'exact meditation page block plus the mark-spacing reader pin for ' + name);
  const graphs = await projectGraphs({current, prior, appId: 'hukamnama', owned: SOURCES, bundle: BUNDLE, label: 'reader'});

  // The page changes only the pin of its regenerated bundle; the reader gains no capability.
  assert.equal((await current(PAGE)).toString(), swapOnce(prior(PAGE).toString(), graphs.old.output.integrity, graphs.app.output.integrity, 'reader bundle pin'),
    'page changes only its bundle pin');
  for (const name of SOURCES) sameCapabilities((await current(name)).toString(), prior(name).toString(), ['fetch', 'localStorage', 'sessionStorage',
    'indexedDB', 'XMLHttpRequest', 'WebSocket', 'EventSource', 'sendBeacon', 'innerHTML', 'eval(', 'new Function', 'document.cookie', 'import(',
    'postMessage', 'caches', 'importKey', 'PUBLICATION_KEY', 'KEY_ID'], name);

  const worker = await projectWorker({current, prior, version: HUKAMNAMA_MARK_SPACING_VERSION, offline: HUKAMNAMA_MARK_SPACING_OFFLINE, label: 'mark-spacing'});
  const projected = new Map([['sw.js', worker], [BUILDER, Buffer.from(builder)], [POLICY, Buffer.from(policy)], [GRAPHS, graphs.bytes]]);
  const restored = new Set([...HUKAMNAMA_MARK_SPACING_MODIFIED, ...HUKAMNAMA_MARK_SPACING_TOOLS]);
  return Object.freeze({
    base: HUKAMNAMA_MARK_SPACING_BASE, version: HUKAMNAMA_MARK_SPACING_VERSION, amendments: HUKAMNAMA_MARK_SPACING_MODIFIED.length,
    tools: HUKAMNAMA_MARK_SPACING_TOOLS.length, files: Object.freeze(names),
    readFile: name => projected.has(name) ? Promise.resolve(Buffer.from(projected.get(name)))
      : restored.has(name) ? Promise.resolve(prior(name)) : current(name)
  });
}
