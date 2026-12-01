// Shared mechanics for a small declared layer on top of the exact chain.
// A layer built with these checks ONLY the bytes it owns, then undoes ONLY its own
// edits in the current files. Anything else, including a change injected by a negative
// test, is handed inward untouched so the earlier guards report it in their own words.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

export const GRAPHS = 'tools/script-integrity/app-graphs.json', POLICY = 'tools/script-integrity/policy.mjs', BUILDER = 'tools/build-offline.mjs';
const root = fileURLToPath(new URL('../../', import.meta.url));
const git = (...args) => execFileSync('git', args, {cwd: root, maxBuffer: 128 * 1024 * 1024});
export const read = name => fs.readFile(path.join(root, name));
export const files = () => git('ls-files', '--cached', '--others', '--exclude-standard', '-z').toString().split('\0').filter(Boolean);
export const hash = (bytes, algorithm = 'sha256', encoding = 'hex') => createHash(algorithm).update(bytes).digest(encoding);

/** Replace `from` with `to` where `from` occurs exactly once: states a layer's edit, or undoes it. */
export function swapOnce(text, from, to, label) {
  assert.equal(text.split(from).length - 1, 1, label);
  return text.replace(from, to);
}
/** Exact bytes at the layer's parent commit. */
export function priorAt(base) {
  const blobs = new Map(), names = new Set(git('ls-tree', '-r', '--name-only', '-z', base).toString().split('\0').filter(Boolean));
  const prior = name => { if (!blobs.has(name)) blobs.set(name, git('show', base + ':' + name)); return Buffer.from(blobs.get(name)); };
  prior.has = name => names.has(name);
  return prior;
}
export function cached(readFile) {
  const cache = new Map();
  return name => {
    if (!cache.has(name)) cache.set(name, Promise.resolve().then(() => readFile(name)).then(value => Buffer.from(value)));
    return cache.get(name);
  };
}
/** The builder's record lists this layer's exact bytes. It approves nothing by itself. */
export async function checkRecord({record, schema, base, groups, current, prior, names, label}) {
  assert.equal(record.schema, schema);
  assert.equal(record.base, base);
  assert.equal(record.reviewStatus, 'BUILDER_RECORD_UNREVIEWED');
  for (const [field, expected, phrase] of groups) {
    assert.deepEqual((record[field] ?? []).map(item => item.path), [...expected], 'exact declared ' + label + ' ' + field + ' list');
    for (const item of record[field] ?? []) {
      if (field === 'added') {
        assert.ok(!prior.has(item.path) && names.includes(item.path), item.path + ' is a new path');
        assert.equal(hash(await current(item.path)), item.sha256, item.path + ' exact declared ' + label + ' addition');
      } else {
        assert.ok(prior.has(item.path) && names.includes(item.path), item.path + ' existed before and remains');
        assert.equal(hash(prior(item.path)), item.beforeSha256, item.path + ' exact parent bytes');
        assert.equal(hash(await current(item.path)), item.afterSha256, item.path + ' ' + phrase + ' plus the declared ' + label + ' amendment');
      }
    }
  }
}
const VERSION = /^const VERSION="([^"\n]+)";$/m, EXPECTED = /^const EXPECTED=(\{[^\n]+\});$/m;
/** Check this layer's cache version and its own offline entries, then restore exactly those in the current worker text. */
export async function projectWorker({current, prior, version, offline, label}) {
  const text = (await current('sw.js')).toString(), old = prior('sw.js').toString();
  const now = text.match(VERSION), listed = text.match(EXPECTED), before = old.match(VERSION), beforeListed = old.match(EXPECTED);
  assert.ok(before && beforeListed, 'parent worker has one version and one offline list');
  if (!now || !listed) return Buffer.from(text);        // unreadable here: the earlier guard reports it
  assert.equal(now[1], version, 'exact fresh combined worker version for the ' + label + ' layer');
  assert.notEqual(version, before[1], 'offline cache must not reuse the parent version');
  const assets = JSON.parse(listed[1]), oldAssets = JSON.parse(beforeListed[1]);
  for (const [asset, target] of Object.entries(offline)) {
    assert.ok(Object.hasOwn(oldAssets, asset), asset + ' was already an offline asset');
    if (!Object.hasOwn(assets, asset)) continue;        // a removed entry is the earlier guard's finding
    assert.equal(assets[asset], hash(await current(target)), asset + ' exact current offline bytes');
    assets[asset] = oldAssets[asset];
  }
  return Buffer.from(text.replace(now[0], before[0]).replace(listed[0], 'const EXPECTED=' + JSON.stringify(assets) + ';'));
}
/** Check this layer's own application record in the generated graph file, then put the parent's record back. */
export async function projectGraphs({current, prior, appId, owned, bundle, label}) {
  const text = (await current(GRAPHS)).toString(), oldGraphs = JSON.parse(prior(GRAPHS));
  let graphs;
  try { graphs = JSON.parse(text); } catch { return {bytes: Buffer.from(text)}; }
  const index = Array.isArray(graphs.apps) ? graphs.apps.findIndex(app => app.appId === appId) : -1;
  const old = oldGraphs.apps.find(app => app.appId === appId);
  assert.ok(index >= 0 && old, appId + ' is a recorded application');
  const app = graphs.apps[index], data = await current(bundle);
  for (const name of owned) {
    const input = app.inputs.find(item => item.path === name);
    assert.ok(input, name + ' is a recorded source of ' + appId);
    assert.equal(input.sha256, hash(await current(name)), name + ' graph records the current ' + label + ' source');
  }
  // Every source this layer does not own is recorded exactly as the parent recorded it, so restoring the parent's record hides nothing.
  const others = record => record.inputs.filter(item => !owned.includes(item.path));
  assert.deepEqual(others(app), others(old), appId + ' graph keeps every other recorded source exactly');
  assert.deepEqual({...app, inputs: 0, output: 0}, {...old, inputs: 0, output: 0}, appId + ' graph keeps its entry, mode and provider record');
  assert.deepEqual({...app.output, bytes: 0, sha256: '', integrity: ''}, {...old.output, bytes: 0, sha256: '', integrity: ''});
  assert.equal(app.output.sha256, hash(data), 'graph records the current ' + label + ' bundle');
  assert.equal(app.output.integrity, 'sha384-' + hash(data, 'sha384', 'base64'), 'graph pins the current ' + label + ' bundle');
  const restored = {...graphs, apps: graphs.apps.map((item, position) => position === index ? old : item)};
  return {bytes: Buffer.from(JSON.stringify(restored, null, 2) + '\n'), app, old};
}
/** A file gains no new use of any listed capability token. */
export function sameCapabilities(text, old, tokens, name) {
  for (const token of tokens) assert.equal(text.split(token).length, old.split(token).length, name + ' gains no new use of ' + token);
}
