import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {TL_ROOT, TL_CONTENT, TL_ORDER, TL_HTML, TL_APPLICATION, TL_STYLESHEETS} from '../tools/thoughtology-inventory.mjs';
import {IDEAS_CSP} from '../tools/mind-ideas-inventory.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = name => fs.readFile(path.join(root, name), 'utf8');
const env = {...process.env, PYTHONDONTWRITEBYTECODE: '1'};
const builder = (...args) => spawnSync('python3', ['tools/build-mind-ideas.py', ...args], {cwd: root, env, encoding: 'utf8'});
const pages = Object.fromEntries(await Promise.all(TL_HTML.map(async name => [name, await read(name)])));
const catalog = JSON.parse(await read(TL_ROOT + 'catalog.json'));
const ids = html => new Set([...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]));

test('Thoughtology pages on disk are exactly what the checked content builds', () => {
  const result = builder('--room', 'psychology/thoughtology', '--check');
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.equal(JSON.parse(result.stdout).ideas, 8);
  assert.deepEqual(catalog.pages, TL_HTML);
  assert.deepEqual(catalog.ideas.map(i => i.id), TL_ORDER);
});

test('Generalising the builder left the Stress topic byte for byte unchanged', () => {
  const result = builder('--check');
  assert.equal(result.status, 0, result.stdout + result.stderr);
});

test('Every file in the Thoughtology folder is declared', async () => {
  const walk = async dir => (await fs.readdir(path.join(root, dir), {withFileTypes: true}))
    .flatMap(e => e.isDirectory() ? [walk(dir + e.name + '/')] : [dir + e.name]);
  const flat = async list => (await Promise.all(list.map(async x => typeof x === 'string' ? [x] : flat(await x)))).flat();
  assert.deepEqual((await flat(await walk(TL_ROOT))).sort(), TL_APPLICATION);
});

test('Pages carry no script, no form, no input and no outside resource', async () => {
  const sources = JSON.parse(await read(TL_ROOT + 'content/sources.json')).sources;
  const hosts = new Set(sources.filter(s => s.url).map(s => new URL(s.url).host));
  for (const [name, html] of Object.entries(pages)) {
    assert.ok(html.includes('<meta http-equiv="Content-Security-Policy" content="' + IDEAS_CSP + '">'), name + ' keeps the strict policy');
    for (const banned of [/<script/i, /\sstyle="/i, /<style/i, /\son[a-z]+="/i, /<iframe/i, /<form/i, /<input/i, /<img/i, /javascript:/i])
      assert.ok(!banned.test(html), name + ' must not contain ' + banned);
    assert.deepEqual([...html.matchAll(/<link rel="stylesheet" href="([^"]+)">/g)].map(m => m[1]), TL_STYLESHEETS, name + ' loads only the shared styles');
    for (const [, url] of html.matchAll(/href="(https?:[^"]+)"/g))
      assert.ok(hosts.has(new URL(url.replace(/&amp;/g, '&')).host), name + ' links only to a registered source: ' + url);
    assert.ok(!/[਀-੿]/.test(html.replace(/ਮਨ · The Mind/g, '')), name + ' is English beyond the room name');
  }
});

test('Every internal link leads to a real page and a real place on it', async () => {
  let checked = 0;
  for (const [name, html] of Object.entries(pages)) {
    for (const [, href] of html.matchAll(/href="([^"]+)"/g)) {
      if (/^https?:/.test(href)) continue;
      const [file, fragment] = href.split('#');
      const target = file ? path.posix.normalize(path.posix.join(path.posix.dirname(name), file)) : name;
      const body = pages[target] ?? await read(target).catch(() => assert.fail(name + ' links to a missing file: ' + href));
      if (fragment) assert.ok(ids(body).has(fragment), name + ' links to a missing place: ' + href);
      checked += 1;
    }
  }
  assert.ok(checked > 300, 'found ' + checked + ' links');
});

test('The thought lab scores nothing, stores nothing and labels no one', () => {
  const lab = pages[TL_ROOT + 'lab-shared-reality.html'];
  assert.ok(/learning exercise, not an assessment/i.test(lab));
  assert.ok(!/score|diagnos|you (have|are) [a-z]+ personality/i.test(lab.replace(/Evidence and scoreboard|saved, scored or sent|not for diagnosis or treatment|no scoring, and nothing you open/g, '')));
  assert.ok((lab.match(/<details class="lab-choice/g) || []).length >= 8);
});

async function refuse(mutate, expected) {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'tl-'));
  for (const name of TL_CONTENT) await fs.copyFile(path.join(root, name), path.join(dir, path.basename(name)));
  const file = path.join(dir, mutate.file + '.json');
  const data = JSON.parse(await fs.readFile(file, 'utf8'));
  mutate.change(data);
  await fs.writeFile(file, JSON.stringify(data));
  const result = builder('--room', 'psychology/thoughtology', '--content', dir, '--dry-run');
  assert.notEqual(result.status, 0, 'the builder should have refused');
  assert.match(result.stdout, expected);
}

test('The builder refuses a number typed into teaching text', () =>
  refuse({file: 'ideas', change: d => { d.ideas[0].minute[0] += ' About 40 per cent of couples do this.'; }}, /number typed into the text/));
test('The builder refuses a lab that scores the reader', () =>
  refuse({file: 'labs', change: d => { d.labs[0].steps[0].choices[0].score = 2; }}, /no scores and no labels/));
test('The builder refuses a lab scenario not marked fictional', () =>
  refuse({file: 'labs', change: d => { d.labs[0].scenario = d.labs[0].scenario.replace('Fictional example: ', ''); }}, /labelled as fictional/));
test('The builder refuses Punjabi text in English psychology content', () =>
  refuse({file: 'ideas', change: d => { d.ideas[1].glance = 'ਮਨ ' + d.ideas[1].glance; }}, /must be English/));
test('The builder refuses a claim link without evidence', () =>
  refuse({file: 'links', change: d => { delete d.links.find(l => l.rel === 'leads-to').evidence; }}, /must name its evidence/));
test('The builder refuses a lab choice pointing at a missing idea', () =>
  refuse({file: 'labs', change: d => { d.labs[0].steps[0].choices[0].idea = 'no-such-idea'; }}, /unknown idea/));
