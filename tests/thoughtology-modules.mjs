// Checks every later Thoughtology module the same way module one is checked:
// the pages are exactly what the checked content builds, every file is
// declared, pages stay script-free and English, links resolve, and thought
// labs never score anyone.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {TL_MODULES, TL_MODULE_STYLESHEETS, TL_MODULE_CONTENT} from '../tools/thoughtology-inventory.mjs';
import {IDEAS_CSP} from '../tools/mind-ideas-inventory.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = name => fs.readFile(path.join(root, name), 'utf8');
const env = {...process.env, PYTHONDONTWRITEBYTECODE: '1'};
const builder = (...args) => spawnSync('python3', ['tools/build-mind-ideas.py', ...args], {cwd: root, env, encoding: 'utf8'});
const ids = html => new Set([...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]));

for (const mod of TL_MODULES) {
  const base = mod.room + '/';
  const content = JSON.parse(await read(base + 'content/ideas.json'));
  const labs = JSON.parse(await read(base + 'content/labs.json')).labs;
  const order = content.ideas.map(i => i.id);
  const doors = ['index', 'questions', 'map', ...labs.map(l => l.id), 'evidence', 'sources'];
  const html = [...order, ...doors].map(k => base + k + '.html').sort();
  const pages = Object.fromEntries(await Promise.all(html.map(async n => [n, await read(n)])));

  test(mod.room + ': pages on disk are exactly what the checked content builds', async () => {
    const result = builder('--room', mod.room, '--check');
    assert.equal(result.status, 0, result.stdout + result.stderr);
    assert.equal(JSON.parse(result.stdout).ideas, mod.ideas);
    const catalog = JSON.parse(await read(base + 'catalog.json'));
    assert.deepEqual(catalog.pages, html);
    assert.equal(content.hub.title, mod.title);
    assert.equal(content.language, 'en');
  });

  test(mod.room + ': every file in the folder is declared', async () => {
    const walk = async dir => (await Promise.all((await fs.readdir(path.join(root, dir), {withFileTypes: true}))
      .map(e => e.isDirectory() ? walk(dir + e.name + '/') : [dir + e.name]))).flat();
    const expected = [...html, ...TL_MODULE_CONTENT.map(n => base + 'content/' + n + '.json'), base + 'catalog.json'].sort();
    assert.deepEqual((await walk(base)).sort(), expected);
  });

  test(mod.room + ': pages carry no script, no form, no input and no outside resource', async () => {
    const sources = JSON.parse(await read(base + 'content/sources.json')).sources;
    const hosts = new Set(sources.filter(s => s.url).map(s => new URL(s.url).host));
    for (const [name, page] of Object.entries(pages)) {
      assert.ok(page.includes('<meta http-equiv="Content-Security-Policy" content="' + IDEAS_CSP + '">'), name + ' keeps the strict policy');
      for (const banned of [/<script/i, /\sstyle="/i, /<style/i, /\son[a-z]+="/i, /<iframe/i, /<form/i, /<input/i, /<img/i, /javascript:/i])
        assert.ok(!banned.test(page), name + ' must not contain ' + banned);
      assert.deepEqual([...page.matchAll(/<link rel="stylesheet" href="([^"]+)">/g)].map(m => m[1]), TL_MODULE_STYLESHEETS, name + ' loads only the shared styles');
      for (const [, url] of page.matchAll(/href="(https?:[^"]+)"/g))
        assert.ok(hosts.has(new URL(url.replace(/&amp;/g, '&')).host), name + ' links only to a registered source: ' + url);
      assert.ok(!/[਀-੿]/.test(page.replace(/ਮਨ · The Mind/g, '')), name + ' is English beyond the room name');
    }
  });

  test(mod.room + ': every internal link leads to a real page and a real place on it', async () => {
    let checked = 0;
    for (const [name, page] of Object.entries(pages)) {
      for (const [, href] of page.matchAll(/href="([^"]+)"/g)) {
        if (/^https?:/.test(href)) continue;
        const [file, fragment] = href.split('#');
        const target = file ? path.posix.normalize(path.posix.join(path.posix.dirname(name), file)) : name;
        const body = pages[target] ?? await read(target).catch(() => assert.fail(name + ' links to a missing file: ' + href));
        if (fragment) assert.ok(ids(body).has(fragment), name + ' links to a missing place: ' + href);
        checked += 1;
      }
    }
    assert.ok(checked > 300, 'checked ' + checked + ' links');
  });

  test(mod.room + ': thought labs score nothing and label no one', () => {
    for (const lab of labs) {
      const page = pages[base + lab.id + '.html'];
      const plain = page.replace(/<[^>]+>/g, ' ').replace(/Evidence and scoreboard|saved, scored or sent|not for diagnosis or treatment|no scoring, and nothing you open/g, '');
      assert.ok(!/\bscor(?:e|es|ed|ing)\b|diagnos/i.test(plain), lab.id + ' must not score or diagnose');
      assert.ok(lab.scenario.startsWith('Fictional example:'));
    }
  });
}
