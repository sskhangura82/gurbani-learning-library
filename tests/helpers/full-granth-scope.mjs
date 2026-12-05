// Validate this extension before projecting the earlier exact application view.
// This layer removes only its own declared navigation, cache and file additions.
// Existing source/teaching/psychology guards continue to check all other bytes.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {FULL_GRANTH_ASSETS, FULL_GRANTH_DATA, FULL_GRANTH_NAVIGATION, FULL_GRANTH_VERSION, withFullGranthNavigation} from '../../tools/full-granth-inventory.mjs';
import {listenPaceScope} from './listen-pace-scope.mjs';

export {FULL_GRANTH_VERSION};
export const FULL_GRANTH_BASE = 'a3d9309997f456d23f9c07df78fa72987294acbe';
const root = fileURLToPath(new URL('../../', import.meta.url));
const git = (...args) => execFileSync('git', args, {cwd: root, maxBuffer: 128 * 1024 * 1024});
const read = name => fs.readFile(path.join(root, name));
const files = () => git('ls-files', '--cached', '--others', '--exclude-standard', '-z').toString().split('\0').filter(Boolean);
const app = name => !/^(?:\.github|docs|evidence|tests|tools)\//.test(name);
const previous = new Map();
const prior = name => {
  if (!previous.has(name)) previous.set(name, git('show', FULL_GRANTH_BASE + ':' + name));
  return Buffer.from(previous.get(name));
};
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const behavior = text => text.replace(/^const VERSION="[^"\n]+";$/m, 'VERSION').replace(/^const EXPECTED=\{[^\n]+\};$/m, 'EXPECTED');
const oldWorker = prior('sw.js').toString();
const oldVersion = oldWorker.match(/^const VERSION="([^"\n]+)";$/m)[1];
const oldAssets = JSON.parse(oldWorker.match(/^const EXPECTED=(\{[^\n]+\});$/m)[1]);
const additions = [...FULL_GRANTH_ASSETS, ...FULL_GRANTH_DATA];
const baseApps = git('ls-tree', '-r', '--name-only', FULL_GRANTH_BASE).toString().trim().split('\n').filter(app);

export function expectedFullGranthBuilder() {
  return prior('tools/build-offline.mjs').toString()
    .replace("import {PSYCHOLOGY_ASSETS} from './psychology-inventory.mjs';", "import {PSYCHOLOGY_ASSETS} from './psychology-inventory.mjs';\nimport {FULL_GRANTH_ASSETS, FULL_GRANTH_VERSION} from './full-granth-inventory.mjs';")
    .replace("additions.push(...PSYCHOLOGY_ASSETS.map(name=>'./'+name));", "additions.push(...PSYCHOLOGY_ASSETS.map(name=>'./'+name));\nadditions.push(...FULL_GRANTH_ASSETS.map(name=>'./'+name));")
    .replace("'const VERSION=\"" + oldVersion + "\";'", "'const VERSION=\"'+FULL_GRANTH_VERSION+'\";'");
}
export function expectedFullGranthPolicy() {
  return prior('tools/script-integrity/policy.mjs').toString().replace("  {page:'collections/dasam/index.html',scripts:[]},",
    "  {page:'collections/learning/index.html',scripts:[classic('learning.js',true)]},\n  {page:'collections/dasam/index.html',scripts:[]},");
}

export async function fullGranthScope({readFile = read, listFiles = files} = {}) {
  // The later keep-pace layer must pass its own current-byte boundary before this view.
  const pace = await listenPaceScope({readFile, listFiles});
  readFile = pace.readFile;
  listFiles = () => pace.files;
  const cache = new Map();
  const current = name => {
    if (!cache.has(name)) cache.set(name, Promise.resolve().then(() => readFile(name)).then(value => Buffer.from(value)));
    return cache.get(name);
  };
  const names = [...new Set(await listFiles())];
  assert.deepEqual(names.filter(app).sort(), [...baseApps, ...additions].sort(), 'no deleted prior paths or undeclared application additions');
  for (const name of Object.keys(FULL_GRANTH_NAVIGATION)) {
    assert.equal((await current(name)).toString(), withFullGranthNavigation(prior(name).toString(), name), name + ' exact current parent application bytes plus declared study navigation');
  }
  assert.equal((await current('tools/build-offline.mjs')).toString(), expectedFullGranthBuilder(), 'exact three-parent additions and version plus full-granth inventory');
  assert.equal((await current('tools/script-integrity/policy.mjs')).toString(), expectedFullGranthPolicy(), 'exact meditation page block plus full-granth script policy');
  const worker = (await current('sw.js')).toString();
  assert.equal(behavior(worker), behavior(oldWorker), 'worker behavior and private exclusions remain unchanged');
  assert.equal(worker.match(/^const VERSION="([^"\n]+)";$/m)?.[1], FULL_GRANTH_VERSION, 'exact fresh combined worker version for full-granth study');
  const assets = JSON.parse(worker.match(/^const EXPECTED=(\{[^\n]+\});$/m)[1]);
  const expectedAssets = [...new Set([...Object.keys(oldAssets), ...FULL_GRANTH_ASSETS.map(name => './' + name)])].sort();
  assert.deepEqual(Object.keys(assets).sort(), expectedAssets, 'exact 139-asset union and prior additions plus four full-granth assets');
  for (const name of expectedAssets) {
    const target = name.endsWith('/') ? name.slice(2) + 'index.html' : name.slice(2);
    // Check this layer's changes here. The earlier guard checks every retained
    // asset after projection, preserving its original failure diagnostics.
    if (FULL_GRANTH_ASSETS.includes(target) || Object.hasOwn(FULL_GRANTH_NAVIGATION, target)) {
      assert.equal(assets[name], hash(await current(target)), name + ' exact current offline bytes');
    }
  }
  const html = (await current('collections/learning/index.html')).toString();
  const script = await current('collections/learning/learning.js');
  const catalog = await current('collections/learning/catalog.json');
  assert.ok(html.includes('integrity="sha384-' + createHash('sha384').update(script).digest('base64') + '"'), 'full-granth current script pin');
  assert.ok(html.includes('data-catalog-sha256="' + hash(catalog) + '"'), 'full-granth current catalog pin');
  assert.ok(html.includes('data-catalog-bytes="' + catalog.length + '"'), 'full-granth bounded catalog bytes');
  assert.doesNotMatch(script.toString(), /\b(?:localStorage|sessionStorage|indexedDB|XMLHttpRequest|WebSocket|EventSource|eval)\b|document\.cookie|innerHTML\s*=|new Function/, 'full-granth catalog never writes personal data or executes data');
  const generatedNames = ['collections/learning/catalog.json', ...FULL_GRANTH_DATA];
  const generatedView = await Promise.all(generatedNames.map(async name => [name, await current(name)]));
  const result = JSON.parse(execFileSync('node', ['tools/build-full-granth-curriculum.mjs', '--check'], {cwd: root, encoding: 'utf8', maxBuffer: 2 * 1024 * 1024}));
  assert.equal(result.status, 'PASS', 'full-granth reproducible source inventory');
  await Promise.all(generatedView.map(async ([name, bytes]) => assert.equal(hash(bytes), hash(await read(name)), name + ' exact generator-checked current bytes')));
  for (const name of FULL_GRANTH_ASSETS.filter(name => !generatedNames.includes(name))) {
    assert.equal(hash(await current(name)), hash(await read(name)), name + ' current checked UI bytes');
  }
  // Keep unrelated injected changes visible to the original guards. Only this
  // layer's four assets and three HTML-link fingerprints are removed.
  const projectedAssets = {...assets};
  for (const name of FULL_GRANTH_ASSETS) delete projectedAssets['./' + name];
  for (const name of Object.keys(FULL_GRANTH_NAVIGATION)) {
    for (const alias of ['./' + name, name.endsWith('/index.html') ? './' + name.slice(0, -10) : null]) {
      if (alias && Object.hasOwn(projectedAssets, alias)) projectedAssets[alias] = oldAssets[alias];
    }
  }
  const projectedWorker = worker.replace(/^const VERSION="[^"\n]+";$/m, 'const VERSION="' + oldVersion + '";')
    .replace(/^const EXPECTED=\{[^\n]+\};$/m, 'const EXPECTED=' + JSON.stringify(projectedAssets) + ';');
  return {
    additions: additions.length, offlineAssets: expectedAssets.length,
    files: names.filter(name => !additions.includes(name)),
    readFile: name => name === 'sw.js' ? Promise.resolve(Buffer.from(projectedWorker))
      : Object.hasOwn(FULL_GRANTH_NAVIGATION, name) || ['tools/build-offline.mjs', 'tools/script-integrity/policy.mjs'].includes(name)
        ? Promise.resolve(prior(name)) : current(name)
  };
}
