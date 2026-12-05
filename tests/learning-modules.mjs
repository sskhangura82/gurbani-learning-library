// The learning-module registry admits exactly the registered files and
// nothing else. These checks prove the release gate still rejects
// unauthorised, missing, executable or altered module content.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {execFileSync,spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {LEARNING_MODULES, LEARNING_LIBRARY, LEARNING_PRACTICE_PAGES, learningBacklinkPages, HELP_PAGE_CHANGES, withoutChildSafety, withoutRegionalHelp, withoutDeclaredHelpSections, REGIONAL_HELP_BEGIN, REGIONAL_HELP_REGIONS, LEARNING_ADDITIONS, LEARNING_PAGES, LEARNING_TOOLS, LEARNING_ENTRY_PAGES, LEARNING_OFFLINE_ADDITIONS, CURRENT_WORKER_VERSION, JOURNEYS, JOURNEY_PAGES, GURMAT, GURMAT_PAGES, GURMAT_HOME_PAGES, GURMAT_HOME_BEGIN, GURMAT_HOME_END, gurmatHomeBlock, gurmatHomePage, WORLD_WISDOM_HOME_BEGIN, WORLD_WISDOM_HOME_END, worldWisdomHomeBlock, worldWisdomHomePage, learningHomePage} from '../tools/learning-modules.mjs';
import {SCIENCE_VERSION} from '../tools/mind-science-inventory.mjs';
import {mindScienceScope, scienceParentBytes} from './helpers/mind-science-scope.mjs';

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

// Mind home entry: generated from the registry, only on the declared pages,
// directly after the connected-learning bridge.
const entryFor = name => execFileSync('python3', ['-B', '-c',
  'import sys;sys.path.insert(0,"tools");from learning_nav import learning_block;print(learning_block(".",sys.argv[1]),end="")', name],
  {cwd: root, encoding: 'utf8', env: {...process.env, PYTHONDONTWRITEBYTECODE: '1'}});
const escaped = text => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#x27;');
const hubHref = m => path.posix.relative('psychology', m.room) + '/index.html';

test('The Mind home carries one generated, draft-labelled entry to every registered module', async () => {
  assert.deepEqual([...LEARNING_ENTRY_PAGES], ['psychology/index-pa.html', 'psychology/index.html']);
  for (const page of LEARNING_ENTRY_PAGES) {
    const html = (await read(page)).toString(), entry = entryFor(page);
    assert.equal(html.split(entry).length - 1, 1, page + ' holds the exact generated entry once');
    assert.ok(html.indexOf(entry) === html.indexOf('<!-- mind-connected-learning:end -->') + '<!-- mind-connected-learning:end -->'.length, page + ' entry directly follows the bridge');
    for (const m of LEARNING_MODULES) {
      assert.equal(entry.split('href="' + hubHref(m) + '"').length - 1, 1, page + ' links ' + m.id + ' exactly once');
      assert.ok(entry.includes(escaped(m.question)), page + ' starts ' + m.id + ' from its everyday question');
    }
    assert.match(entry, page.endsWith('-pa.html') ? /ਡ੍ਰਾਫਟ/ : /DRAFT · INDEPENDENT REVIEW PENDING/, page + ' labels the modules as drafts');
  }
  assert.ok(entryFor('psychology/index-pa.html').includes('<ul lang="en">'), 'English module titles are marked as English on the Punjabi home');
  assert.equal(entryFor('psychology/aa-01.html'), '', 'no other page receives an entry');
});

test('The gate rejects a hand-edited, moved or undeclared learning entry', async () => {
  const home = 'psychology/index.html', html = (await read(home)).toString(), entry = entryFor(home);
  const edited = html.replace('href="' + hubHref(LEARNING_MODULES[0]) + '"', 'href="' + LEARNING_MODULES[0].room.slice('psychology/'.length) + '/map.html"');
  const withoutEntry = html.replace(entry, ''), pathway = withoutEntry.indexOf('</section>', withoutEntry.indexOf('<section class="pathway"')) + '</section>'.length;
  const moved = withoutEntry.slice(0, pathway) + entry + withoutEntry.slice(pathway);
  const lesson = 'psychology/aa-01.html', lessonHtml = (await read(lesson)).toString(), end = '<!-- mind-connected-learning:end -->';
  const undeclared = lessonHtml.replace(end, end + entry);
  for (const [target, changed, error] of [
    [home, edited, /exact generated learning entry/],
    [home, moved, /learning entry directly follows the bridge/],
    [lesson, undeclared, /no undeclared learning entry/],
  ]) {
    assert.notEqual(changed, target === home ? html : lessonHtml, 'each mutation changes the page');
    await assert.rejects(() => mindScienceScope({readFile: name => name === target ? Buffer.from(changed) : read(name)}), error);
  }
});

test('The worker is the fresh learning release and caches every module page, but no build input', async () => {
  const worker = (await read('sw.js')).toString();
  const assets = JSON.parse(worker.match(/^const EXPECTED=(\{[^\n]+\});$/m)[1]);
  assert.equal(worker.split('const VERSION=' + JSON.stringify(CURRENT_WORKER_VERSION) + ';').length - 1, 1, 'current release version');
  assert.notEqual(CURRENT_WORKER_VERSION, SCIENCE_VERSION, 'the learning layer never reuses the connected release version');
  for (const page of LEARNING_PAGES) assert.ok(Object.hasOwn(assets, './' + page), page + ' available offline');
  assert.ok(LEARNING_OFFLINE_ADDITIONS.every(name => Object.hasOwn(assets, name)), 'every registered runtime file is cached');
  assert.equal(Object.keys(assets).filter(name => LEARNING_MODULES.some(m => name.startsWith('./' + m.room + '/') && /\/content\/|catalog\.json$/.test(name))).length, 0, 'content JSON and catalogs stay out of the cache');
  const manifest = value => worker.replace(/^const EXPECTED=\{[^\n]+\};$/m, 'const EXPECTED=' + JSON.stringify(value) + ';');
  const missing = {...assets}; delete missing[LEARNING_OFFLINE_ADDITIONS[0]];
  const extra = {...assets, ['./' + LEARNING_MODULES[0].room + '/catalog.json']: '0'.repeat(64)};
  const wrong = {...assets, [LEARNING_OFFLINE_ADDITIONS[0]]: '0'.repeat(64)};
  const reused = worker.replace('const VERSION=' + JSON.stringify(CURRENT_WORKER_VERSION) + ';', 'const VERSION=' + JSON.stringify(SCIENCE_VERSION) + ';');
  for (const [source, error] of [
    [manifest(missing), /exact connected offline inventory/],
    [manifest(extra), /exact connected offline inventory/],
    [manifest(wrong), /exact current offline bytes/],
    [reused, /exact fresh connected worker version/],
  ]) await assert.rejects(() => mindScienceScope({readFile: name => name === 'sw.js' ? Buffer.from(source) : read(name)}), error);
});

test('The registry refuses a module without its question, a reused worker version or a non-stylesheet extra file', async () => {
  const temporary = await fs.mkdtemp(path.join(os.tmpdir(), 'learning-registry-'));
  try {
    await fs.mkdir(path.join(temporary, 'tools'));
    for (const name of ['learning-modules.mjs', 'mind-ideas-inventory.mjs', 'mind-science-inventory.mjs', 'mind-course-inventory.mjs', 'mind-integration-inventory.mjs', 'psychology-inventory.mjs'])
      await fs.copyFile(path.join(root, 'tools', name), path.join(temporary, 'tools', name));
    const original = JSON.parse(await fs.readFile(path.join(root, 'tools/learning-modules.json'), 'utf8'));
    const load = async manifest => {
      await fs.writeFile(path.join(temporary, 'tools/learning-modules.json'), JSON.stringify(manifest));
      return spawnSync('node', ['--input-type=module', '-e', "await import('./tools/learning-modules.mjs')"], {cwd: temporary, encoding: 'utf8'});
    };
    assert.equal((await load(original)).status, 0, 'the real manifest loads');
    const variants = [
      m => { delete m.modules[0].question; },
      m => { m.workerVersion = m.workerParentVersion; },
      m => { m.modules[1].extraFiles = ['app.js']; },
      m => { m.modules[2].room = m.modules[1].room; },
      m => { m.modules[3].extraPages = ['index']; },
      m => { m.journeys.room = 'psychology/../private-library'; },
      m => { m.journeys.pages.push('index'); },
      m => { m.journeys.pages[1] = '../outside'; },
      m => { m.journeys.content.push('unregistered'); },
      m => { m.journeys.extraFiles.push('app.js'); },
      m => { m.journeys.door.label = 'Independently approved'; },
      m => { m.journeys.door.title = '<script>alert(1)</script>'; },
      m => { m.gurmat.room = 'psychology/gurmat'; },
      m => { m.gurmat.pages.push('unregistered'); },
      m => { m.gurmat.pages.splice(1, 1); },
      m => { m.gurmat.content.push('private-notes'); },
      m => { m.gurmat.extraFiles.push('app.js'); },
    ];
    for (const change of variants) {
      const manifest = structuredClone(original); change(manifest);
      const result = await load(manifest);
      assert.notEqual(result.status, 0, 'a broken registration is refused');
      assert.match(result.stderr, /tools\/learning-modules\.json: /);
    }
  } finally { await fs.rm(temporary, {recursive: true, force: true}); }
});

// The start page: one library of every module's everyday questions.
const startTool = path.join(root, 'tools/build-start-anywhere.py');
const runStart = (...args) => spawnSync('python3', ['-B', startTool, ...args], {cwd: root, encoding: 'utf8', env: {...process.env, PYTHONDONTWRITEBYTECODE: '1'}});

test('Living Wisdom has an exact registered runtime and no source JSON in the cache', () => {
  const inFolder = listed().filter(name => name.startsWith(JOURNEYS.room + '/')).sort();
  assert.deepEqual(inFolder, [...JOURNEYS.files], 'every journey file is explicitly registered');
  assert.equal(JOURNEY_PAGES.length, 19, 'fifteen journeys plus the entrance, curriculum, sources and method pages');
  assert.ok(JOURNEY_PAGES.every(name => LEARNING_PAGES.includes(name)), 'every journey page receives safety and preview checks');
  assert.deepEqual(LEARNING_OFFLINE_ADDITIONS.filter(name => name.startsWith('./' + JOURNEYS.room + '/')),
    JOURNEYS.runtime.map(name => './' + name), 'exact journey HTML and CSS runtime');
  assert.equal(LEARNING_OFFLINE_ADDITIONS.some(name => name.startsWith('./' + JOURNEYS.room + '/content/')), false,
    'source JSON is not a runtime cache asset');
});

test('The Living Wisdom door is the sole change to the inherited start page', async () => {
  const name = 'psychology/start-anywhere/index.html';
  // The inherited page is the same routes built with the door switched off. (The base branch keeps adding
  // modules, so a fixed historical commit is no longer the inherited page once branches are combined.)
  const withoutDoor = [
    'import importlib.util, sys',
    "spec = importlib.util.spec_from_file_location('sa', 'tools/build-start-anywhere.py')",
    'sa = importlib.util.module_from_spec(spec); spec.loader.exec_module(sa)',
    "sa.journey_door = lambda: ''",
    "manifest = sa.load(sa.ROOT / 'tools/learning-modules.json')",
    "outputs = sa.build(sa.ROOT / manifest['library']['room'] / 'content')[1]",
    "sys.stdout.buffer.write(outputs['" + name + "'])",
  ].join('\n');
  const original = execFileSync('python3', ['-B', '-c', withoutDoor], {cwd: root, encoding: 'utf8'});
  const page = (await read(name)).toString();
  const begin = '<!-- living-wisdom-door:start -->', end = '<!-- living-wisdom-door:end -->';
  assert.equal(page.split(begin).length - 1, 1, 'one journey entrance');
  assert.equal(page.split(end).length - 1, 1, 'one journey entrance end');
  const start = page.indexOf(begin), finish = page.indexOf(end) + end.length;
  const block = page.slice(start, finish);
  assert.match(block, /DRAFT · INDEPENDENT REVIEW PENDING/);
  assert.equal(block.split('href="../living-wisdom/index.html"').length - 1, 1, 'canonical registered destination');
  assert.equal(page.slice(0, start) + page.slice(finish), original, 'all existing question routes and teaching are byte-preserved');
  assert.equal(page.slice(0, start).endsWith('</header>'), true, 'the door directly follows the existing hero');
});

test('Gurmat has one exact bilingual runtime and the preview admits exactly its registered files', () => {
  assert.deepEqual(listed().filter(name => name.startsWith('gurmat/')).sort(), [...GURMAT.files]);
  assert.equal(GURMAT_PAGES.length, 20);
  assert.equal(GURMAT_PAGES.filter(name => name.endsWith('-pa.html')).length, 10);
  assert.ok(GURMAT_PAGES.every(name => LEARNING_PAGES.includes(name)));
  assert.deepEqual(LEARNING_OFFLINE_ADDITIONS.filter(name => name.startsWith('./gurmat/')), GURMAT.runtime.map(name => './' + name));
  assert.equal(LEARNING_OFFLINE_ADDITIONS.some(name => name.startsWith('./gurmat/content/')), false, 'teaching inputs are not cache assets');
  const preview = JSON.parse(execFileSync('python3', ['-B', '-c',
    'import importlib.util,json; from pathlib import Path; spec=importlib.util.spec_from_file_location("pack",Path("tools/package-device-preview.py")); m=importlib.util.module_from_spec(spec); spec.loader.exec_module(m); print(json.dumps({"files":sorted(m.GURMAT_FILES),"extra":m.included("gurmat/extra.html"),"script":m.included("gurmat/app.js")}))'], {cwd: root, encoding:'utf8'}));
  assert.deepEqual(preview.files, [...GURMAT.files], 'packager and source registry agree on the exact file set');
  assert.equal(preview.extra, false);
  assert.equal(preview.script, false);
});

test('The source and preview homes add only their exact generated Gurmat and World Wisdom doorways', async () => {
  for (const name of GURMAT_HOME_PAGES) {
    const original = execFileSync('git', ['show', '93918b35256e84a9204e68dd138773d99988d25f:' + name], {cwd: root, encoding:'utf8'});
    const page = (await read(name)).toString(), block = gurmatHomeBlock(name), wisdomBlock = worldWisdomHomeBlock(name);
    assert.equal(page, learningHomePage(name, original), name + ' exact inherited page plus both generated doors');
    assert.equal(page.replace(wisdomBlock, ''), gurmatHomePage(name, original), name + ' existing Gurmat doorway and inherited bytes preserved');
    assert.equal(page.split(WORLD_WISDOM_HOME_BEGIN).length - 1, 1);
    assert.equal(page.split(WORLD_WISDOM_HOME_END).length - 1, 1);
    assert.equal(page.split('href="wisdom/index.html"').length - 1, 1, name + ' exactly one canonical World Wisdom door');
    assert.ok(wisdomBlock.includes('lang="pa"'));
    assert.match(wisdomBlock,/independent review/i);
    assert.equal(worldWisdomHomePage(name,page),page,name+' World Wisdom generation is idempotent');
    assert.equal(learningHomePage(name,page),page,name+' combined generation is idempotent');
    assert.equal(page.split(GURMAT_HOME_BEGIN).length - 1, 1);
    assert.equal(page.split(GURMAT_HOME_END).length - 1, 1);
    assert.equal(page.replace(block, '').replace(wisdomBlock, ''), original, name + ' every older byte retained');
    assert.equal(gurmatHomePage(name, page), page, name + ' generation is idempotent');
    for (const target of ['gurmat/index.html', 'gurmat/index-pa.html']) assert.ok(block.includes('href="' + target + '"'));
  }
  assert.throws(() => gurmatHomeBlock('simran.html'), /undeclared Gurmat doorway/);
  assert.throws(() => worldWisdomHomeBlock('simran.html'), /undeclared World Wisdom doorway/);
});

test('The gate rejects edited, moved, duplicated and undeclared Gurmat doorways', async () => {
  const home = 'index.html', page = (await read(home)).toString(), block = gurmatHomeBlock(home), bare = page.replace(block, '');
  const variants = [
    page.replace('href="gurmat/index.html"', 'href="gurmat/five-thieves.html"'),
    bare.replace('</main>', block + '</main>'),
    page.replace(block, block + block),
    page.replace('A moment with <em>Gurbani.</em>', 'Unrelated changed home heading'),
  ];
  for (const changed of variants) {
    assert.notEqual(changed, page);
    await assert.rejects(() => mindScienceScope({readFile: name => name === home ? Buffer.from(changed) : read(name)}), /exact current parent application bytes plus generated Gurmat doorway/);
  }
  const target = 'simran.html', source = (await read(target)).toString();
  await assert.rejects(() => mindScienceScope({readFile: name => name === target ? Buffer.from(source.replace('</body>', block + '</body>')) : read(name)}), /no undeclared Gurmat doorway/);
});

test('The gate rejects missing, edited, moved, duplicated or undeclared World Wisdom home cards', async () => {
  const home='index.html', page=(await read(home)).toString(), block=worldWisdomHomeBlock(home), bare=page.replace(block,'');
  const variants=[
    bare,
    page.replace('href="wisdom/index.html"','href="wisdom/books.html"'),
    bare.replace('</main>',block+'</main>'),
    page.replace(block,block+block),
  ];
  for(const changed of variants){
    assert.notEqual(changed,page);
    await assert.rejects(()=>mindScienceScope({readFile:name=>name===home?Buffer.from(changed):read(name)}),/exact current parent application bytes plus generated Gurmat doorway and World Wisdom doorway/);
  }
  const target='simran.html', source=(await read(target)).toString();
  await assert.rejects(()=>mindScienceScope({readFile:name=>name===target?Buffer.from(source.replace('</body>',block+'</body>')):read(name)}),/no undeclared World Wisdom doorway/);
  for(const name of GURMAT_HOME_PAGES){
    const raw=(await read(name)).toString(), card=worldWisdomHomeBlock(name);
    assert.throws(()=>worldWisdomHomePage(name,raw.replace(card,card+card)),/exact generated block/);
    assert.throws(()=>worldWisdomHomePage(name,raw.replace('href="wisdom/index.html"','href="wisdom/books.html"')),/exact generated block/);
  }
  assert.ok(LEARNING_PAGES.includes('wisdom/index.html'));
  assert.ok(LEARNING_OFFLINE_ADDITIONS.includes('./wisdom/index.html'));
});

test('The Gurmat addition preserves every existing Living Wisdom source and page byte', async () => {
  // The Gurbani workstream's guide commit left every Living Wisdom file it inherited unchanged. Later
  // Living Wisdom work (Claude's journeys on the combined branch) is checked by its own builder and tests.
  const before = '93918b35256e84a9204e68dd138773d99988d25f', guide = 'bbebb01413e1f4bdee3e315ea06fd53a4558b26a';
  const inherited = execFileSync('git', ['ls-tree', '-r', '--name-only', before, '--', JOURNEYS.room + '/'], {cwd: root, encoding: 'utf8'}).trim().split('\n');
  assert.ok(inherited.length >= 11, 'the first Living Wisdom checkpoint is available');
  for (const name of inherited) {
    const original = execFileSync('git', ['show', before + ':' + name], {cwd: root});
    assert.deepEqual(execFileSync('git', ['show', guide + ':' + name], {cwd: root}), original, name + ' unchanged by the Gurbani workstream');
  }
  assert.ok(execFileSync('git', ['merge-base', '--is-ancestor', guide, 'HEAD'], {cwd: root, stdio: 'pipe'}) !== undefined, 'the guide commit is part of this candidate');
});

test('The start page folder holds exactly its registered files and is current', () => {
  const inFolder = listed().filter(name => name.startsWith(LEARNING_LIBRARY.room + '/')).sort();
  assert.deepEqual(inFolder, [...LEARNING_LIBRARY.files], 'start page folder matches its registration');
  assert.ok(LEARNING_PAGES.includes(LEARNING_LIBRARY.room + '/index.html'), 'the start page gets the page-safety checks');
  assert.ok(LEARNING_OFFLINE_ADDITIONS.includes('./' + LEARNING_LIBRARY.room + '/index.html'), 'the start page is cached offline');
  assert.ok(!LEARNING_OFFLINE_ADDITIONS.some(name => name.startsWith('./' + LEARNING_LIBRARY.room + '/content/')), 'routes stay out of the cache');
  const result = runStart('--check');
  assert.equal(result.status, 0, result.stdout + result.stderr);
});

test('The start page routes every module question exactly once, to pages that exist', async () => {
  const routes = JSON.parse((await read(LEARNING_LIBRARY.room + '/content/routes.json')).toString());
  const listedRefs = routes.themes.flatMap(t => t.questions);
  const every = [];
  for (const m of LEARNING_MODULES) {
    const questions = JSON.parse((await read(m.room + '/content/questions.json')).toString()).questions;
    for (const q of questions) every.push(m.id + ':' + q.id);
  }
  assert.deepEqual([...listedRefs].sort(), every.sort(), 'each question once, none invented');
  const page = (await read(LEARNING_LIBRARY.room + '/index.html')).toString();
  for (const ref of every) assert.equal(page.split('id="' + ref.replace(':', '--') + '"').length - 1, 1, 'one route for ' + ref);
  for (const href of page.match(/href="[^"#]+/g).map(h => h.slice(6))) {
    await fs.access(path.join(root, LEARNING_LIBRARY.room, href));
  }
  for (const name of LEARNING_ENTRY_PAGES) {
    assert.ok((await read(name)).toString().includes('href="start-anywhere/index.html"'), name + ' links the start page from the home entry');
  }
});

test('The start page builder refuses a dropped, doubled or invented question and an unmapped link kind', async () => {
  const original = JSON.parse((await read(LEARNING_LIBRARY.room + '/content/routes.json')).toString());
  const variants = {
    dropped: r => { r.themes[0].questions.pop(); },
    doubled: r => { r.themes[1].questions.push(r.themes[0].questions[0]); },
    invented: r => { r.themes[0].questions.push('thoughtology-1:q-not-real'); },
    unmapped: r => { r.layers = r.layers.filter(l => l.id !== 'books'); },
    numbers: r => { r.themes[0].intro = 'Seven out of 10 people'; },
  };
  for (const [name, change] of Object.entries(variants)) {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'start-anywhere-'));
    const copy = structuredClone(original); change(copy);
    await fs.writeFile(path.join(dir, 'routes.json'), JSON.stringify(copy));
    const result = runStart('--dry-run', '--content', dir);
    assert.notEqual(result.status, 0, name + ' must be refused');
    assert.match(result.stdout, /"status": "FAIL"/, name + ' reports a failure');
    await fs.rm(dir, {recursive: true, force: true});
  }
});

test('Connected lessons that modules link to list those idea pages back, and no other lesson changes', async () => {
  const {SCIENCE_HTML} = await import('../tools/mind-science-inventory.mjs');
  const LEARNING_BACKLINK_PAGES = learningBacklinkPages();
  const carrying = [];
  for (const name of SCIENCE_HTML) if ((await read(name)).toString().includes('id="thoughtology-links"')) carrying.push(name);
  assert.deepEqual(carrying.sort(), [...LEARNING_BACKLINK_PAGES], 'the generated return links sit exactly on the linked lessons');
  assert.ok(LEARNING_BACKLINK_PAGES.includes('psychology/learn/bb-breath-heart.html') && LEARNING_BACKLINK_PAGES.includes('psychology/learn/bb-breath-heart-pa.html'));
  const page = (await read('psychology/learn/bb-breath-heart.html')).toString();
  assert.ok(page.includes('href="../thoughtology-calm/heart-rate-variability.html"'), 'breath and heart lesson links back to module four');
  const changed = execFileSync('git', ['diff', '--name-only', '7c3b64aeb5f9e3519fed5c1d76d1d3347fb9ea59', '--', 'psychology/learn/'], {cwd: root, encoding: 'utf8'}).split('\n').filter(Boolean);
  assert.deepEqual(changed.filter(n => n.endsWith('.html')).sort(), [...LEARNING_BACKLINK_PAGES, ...HELP_PAGE_CHANGES].sort(), 'no other lesson page changed');
  for (const name of HELP_PAGE_CHANGES) {
    const before = execFileSync('git', ['show', '7c3b64aeb5f9e3519fed5c1d76d1d3347fb9ea59:' + name], {cwd: root, encoding: 'utf8'});
    assert.equal(withoutDeclaredHelpSections((await read(name)).toString()), before, name + ' changes only by its declared child-safety and regional help sections');
  }
  const result = spawnSync('python3', ['-B', 'tools/build-mind-science.py', '--check'], {cwd: root, encoding: 'utf8', env: {...process.env, PYTHONDONTWRITEBYTECODE: '1'}});
  assert.equal(result.status, 0, result.stdout + result.stderr);
});

// Reviewed practice pages: one generated "what science tells us" block each.
const PRACTICE_BEGIN = '<!-- mind-learning-practice:start -->', PRACTICE_END = '<!-- mind-learning-practice:end -->';
const withoutBlock = text => text.slice(0, text.indexOf(PRACTICE_BEGIN)) + text.slice(text.indexOf(PRACTICE_END) + PRACTICE_END.length);

test('Each practice page is its reviewed parent plus one generated science-links block; Gurmat pages are untouched', async () => {
  assert.deepEqual([...LEARNING_PRACTICE_PAGES], ['breathing.html', 'meditation.html', 'practice-sources.html']);
  const check = spawnSync('python3', ['-B', 'tools/learning_nav.py', '--check'], {cwd: root, encoding: 'utf8', env: {...process.env, PYTHONDONTWRITEBYTECODE: '1'}});
  assert.equal(check.status, 0, check.stdout + check.stderr);
  for (const name of LEARNING_PRACTICE_PAGES) {
    const text = (await read(name)).toString();
    assert.equal(text.split(PRACTICE_BEGIN).length - 1, 1, name + ' one block');
    assert.deepEqual(Buffer.from(withoutBlock(text)), scienceParentBytes(name), name + ' minus its block is the reviewed page');
    assert.ok(text.includes('href="psychology/thoughtology-calm/breathing-practices.html"') || text.includes('href="psychology/thoughtology-calm/meditation-brain.html"'), name + ' links to module four');
  }
  for (const name of ['gurmat-breath.html', 'simran.html', 'practice-data/gurmat-breath.json'])
    assert.deepEqual(await read(name), scienceParentBytes(name), name + ' is byte-identical to the reviewed page');
});

test('The gate rejects an altered, moved, missing or misplaced practice block and any other edit to a practice page', async () => {
  const name = 'breathing.html', text = (await read(name)).toString();
  const block = text.slice(text.indexOf(PRACTICE_BEGIN), text.indexOf(PRACTICE_END) + PRACTICE_END.length);
  const variants = [
    text.replace('thoughtology-calm/rsa-and-baroreflex.html', 'thoughtology-calm/calm-toolkit.html'),
    withoutBlock(text).replace('</main>', block + '</main>'),
    withoutBlock(text),
    text.replace('</main>', '<p>synthetic unreviewed teaching</p></main>'),
  ];
  for (const changed of variants) {
    await assert.rejects(() => mindScienceScope({readFile: p => p === name ? Promise.resolve(Buffer.from(changed)) : read(p)}),
      /exact practice block|exact reviewed practice page/);
  }
  const gurmat = (await read('gurmat-breath.html')).toString().replace('</main>', block + '</main>');
  await assert.rejects(() => mindScienceScope({readFile: p => p === 'gurmat-breath.html' ? Promise.resolve(Buffer.from(gurmat)) : read(p)}),
    /no undeclared practice block/);
});

test('Practice blocks say "What science tells us" in both languages, link real study summaries, and module four no longer overclaims', async () => {
  const sources = (await read('practice-sources.html')).toString();
  for (const name of LEARNING_PRACTICE_PAGES) {
    const text = (await read(name)).toString();
    const block = text.slice(text.indexOf(PRACTICE_BEGIN), text.indexOf(PRACTICE_END));
    assert.match(block, /what science tells us/i, name + ' English heading');
    assert.ok(block.includes('ਵਿਗਿਆਨ ਕੀ ਦੱਸਦਾ ਹੈ'), name + ' Punjabi heading');
    assert.doesNotMatch(block, /why it works|ਇਹ ਕਿਵੇਂ ਕੰਮ ਕਰਦਾ ਹੈ/i, name + ' old heading gone');
    const items = block.split('<li>').slice(1);
    assert.ok(items.length >= 3 && items.every(li => /lang="pa"/.test(li)), name + ' every practice is named in Punjabi too');
    for (const [, id] of block.matchAll(/href="(?:practice-sources\.html)?#(study-[a-z0-9-]+)"/g))
      assert.ok(sources.includes('<li id="' + id + '"><h3>'), name + ' links a real study summary: ' + id);
  }
  const page = (await read('breathing.html')).toString(), breathing = page.slice(page.indexOf(PRACTICE_BEGIN), page.indexOf(PRACTICE_END));
  for (const [practice, study] of [['Humming breath', 'study-weitzberg'], ['Alternate-nostril breathing', 'study-nam']]) {
    const li = breathing.split('<li>').find(x => x.includes('>' + practice + '<'));
    assert.ok(li && li.includes('practice-sources.html#' + study), practice + ' links its specific study');
  }
  const calm = (await Promise.all(['ideas', 'questions', 'labs', 'links', 'evidence'].map(n => fs.readFile(path.join(root, 'psychology/thoughtology-calm/content', n + '.json'), 'utf8')))).join('\n');
  assert.doesNotMatch(calm, /best (calming )?(evidence|support)|calming practice with the best/i, 'No breathing pattern is called the best-supported');
  assert.doesNotMatch(calm, /about as well as other active|similar to other active|are not better than other active/i, 'No advantage is not presented as equivalence');
  assert.ok(calm.includes('"ev-exhale-ratio"') && calm.includes('s-birdee-2023'), 'The exhale-ratio trial is cited');
  const practice = (await Promise.all(['ideas', 'evidence', 'facts'].map(n => fs.readFile(path.join(root, 'psychology/thoughtology-practice/content', n + '.json'), 'utf8')))).join('\n');
  assert.ok(practice.includes('{{fact:f-ekers-sensitivity}}') && /no longer statistically significant/.test(practice), 'Behavioural activation states the sensitivity analysis against medication');
  assert.ok(/tolerance falls/.test(practice) && /withdrawal/.test(practice) && /emergency services/.test(practice), 'Setbacks separate substance-use relapse, with overdose, withdrawal and emergency help');
});

test('The shared help page lists help by region, labelled, after urgent help and before child safety', async () => {
  for (const name of HELP_PAGE_CHANGES) {
    const page = (await read(name)).toString();
    const start = page.indexOf(REGIONAL_HELP_BEGIN), end = page.indexOf('</section>', start);
    assert.ok(page.indexOf('id="urgent-help"') < start && start < page.indexOf('id="child-safety"'), name + ' regional section sits between urgent help and child safety');
    const block = page.slice(start, end);
    for (const id of REGIONAL_HELP_REGIONS) {
      assert.equal(block.split('id="' + id + '"').length - 1, 1, name + ' one heading for ' + id);
      assert.ok(block.includes('href="#' + id + '"'), name + ' region chooser links to ' + id);
    }
    for (const tel of ['tel:911', 'tel:988', 'tel:18006624357', 'tel:18007997233', 'tel:18002221222', 'tel:999', 'tel:111', 'tel:116123', 'tel:112', 'tel:14416']) {
      assert.ok(block.includes('href="' + tel + '"'), name + ' lists ' + tel);
    }
    assert.ok(block.includes('href="#child-safety"'), name + ' points to the child-safety section');
    assert.ok(block.includes('5 December 2026') || block.includes('5 ਦਸੰਬਰ 2026'), name + ' states when contacts were checked');
    assert.ok(/class="source-note"/.test(block), name + ' cites the official pages checked');
    assert.equal(/<(?:script|iframe|form|input|img)\b|\son\w+\s*=|javascript:/i.test(block), false, name + ' no scripts, forms or images in the section');
    // Negative checks: the declaration refuses a missing, duplicated or nested section.
    assert.throws(() => withoutRegionalHelp(page.replace(REGIONAL_HELP_BEGIN, '<section id="other">')), /exactly one regional/);
    assert.throws(() => withoutRegionalHelp(page + REGIONAL_HELP_BEGIN + '</section>'), /exactly one regional/);
    assert.throws(() => withoutRegionalHelp(page.replace(REGIONAL_HELP_BEGIN, REGIONAL_HELP_BEGIN + '<section>')), /must not nest/);
    // Removing only the regional section still leaves the child-safety section and nothing else changed.
    assert.ok(withoutRegionalHelp(page).includes('id="child-safety"'));
  }
});
