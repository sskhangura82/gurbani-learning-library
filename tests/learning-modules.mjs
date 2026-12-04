// The learning-module registry admits exactly the registered files and
// nothing else. These checks prove the release gate still rejects
// unauthorised, missing, executable or altered module content.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {LEARNING_MODULES, LEARNING_ADDITIONS, LEARNING_PAGES, LEARNING_TOOLS} from '../tools/learning-modules.mjs';
import {mindScienceScope} from './helpers/mind-science-scope.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const listed = () => execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '-z'], {cwd: root, maxBuffer: 256 * 1024 * 1024})
  .toString().split('\0').filter(Boolean);
const read = name => fs.readFile(path.join(root, name));

test('Every registered module folder holds exactly its registered files', () => {
  const files = listed();
  for (const m of LEARNING_MODULES) {
    const inFolder = files.filter(name => name.startsWith(m.room + '/')).sort();
    assert.deepEqual(inFolder, [...m.files], m.id + ' folder matches its registration');
    const catalog = JSON.parse(execFileSync('cat', [path.join(root, m.room, 'catalog.json')]).toString());
    assert.deepEqual([...catalog.pages].sort(), [...m.pages], m.id + ' catalog pages match the registration');
  }
  assert.equal(new Set(LEARNING_ADDITIONS).size, LEARNING_ADDITIONS.length, 'no file is registered twice');
  assert.ok(LEARNING_TOOLS.every(name => files.includes(name)), 'registered tools exist');
  const preview = JSON.parse(execFileSync('cat', [path.join(root, 'tools/preview/learning-pages.json')]).toString());
  assert.deepEqual(preview, [...LEARNING_PAGES], 'the phone-preview appearance list is generated from the registry');
});

test('The gate rejects an unregistered file inside a module folder', async () => {
  await assert.rejects(() => mindScienceScope({listFiles: () => [...listed(), 'psychology/thoughtology/extra.html']}),
    /no deleted parent paths or undeclared application additions/);
  await assert.rejects(() => mindScienceScope({listFiles: () => [...listed(), 'psychology/thoughtology-calm/app.js']}),
    /no deleted parent paths or undeclared application additions/);
});

test('The gate rejects a missing registered module file', async () => {
  const target = 'psychology/thoughtology-talk/cooling-down.html';
  await assert.rejects(() => mindScienceScope({listFiles: () => listed().filter(name => name !== target)}),
    /no deleted parent paths or undeclared application additions/);
});

test('The gate rejects a module page that gains a script, a handler or a weaker policy', async () => {
  const target = LEARNING_PAGES[0];
  const original = (await read(target)).toString();
  const variants = [
    original.replace('</body>', '<script>alert(1)</script></body>'),
    original.replace('<body', '<body onload="x()"'),
    original.replace("script-src 'none'", "script-src 'self'"),
  ];
  for (const changed of variants) {
    await assert.rejects(() => mindScienceScope({readFile: name => name === target ? Buffer.from(changed) : read(name)}),
      /learning pages are script-free|exact script-free learning CSP|no embeds, handlers/);
  }
});

test('The gate rejects altered learning-module tooling', async () => {
  const target = 'tools/build-mind-ideas.py';
  await assert.rejects(() => mindScienceScope({readFile: async name => name === target ? Buffer.concat([await read(name), Buffer.from('\n# changed\n')]) : read(name)}),
    /exact reviewed learning-module tooling/);
});
