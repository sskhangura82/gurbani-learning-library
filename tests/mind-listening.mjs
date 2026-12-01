// Contract tests for the Mind Library listening room. Each promise in
// docs/mind-listening/README.md is checked here, and the builder's refusals
// are provoked on purpose.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {execFileSync, spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {IDEAS_ROOT, IDEAS_CONTENT} from '../tools/mind-ideas-inventory.mjs';
import {
  LISTENING_PARENT, LISTENING_ROOT, LISTENING_PIECES, LISTENING_PIECE_HTML, LISTENING_SHELF, LISTENING_HTML, LISTENING_ENGINE, LISTENING_STYLE,
  LISTENING_APPLICATION, LISTENING_ALLOWED_ADDITIONS, LISTENING_MODIFIED, LISTENING_CSP_PIECE, LISTENING_CSP_SHELF,
} from '../tools/mind-listening-inventory.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = name => fs.readFile(path.join(root, name), 'utf8');
const env = {...process.env, PYTHONDONTWRITEBYTECODE: '1'};
const builder = (...args) => spawnSync('python3', ['tools/build-mind-listening.py', ...args], {cwd: root, env, encoding: 'utf8'});
const git = (...args) => execFileSync('git', args, {cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024});
const sha = value => createHash('sha256').update(value).digest('hex');
const plain = value => value.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#x27;/g, "'");
const text = html => plain(html.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
const spokenLines = html => [...html.matchAll(/<button type="button" class="ls-line[^"]*" data-step="say">([^<]*)<\/button>/g)].map(m => plain(m[1]));

const ideas = JSON.parse(await read(IDEAS_ROOT + 'content/ideas.json'));
const idea = Object.fromEntries(ideas.ideas.map(i => [i.id, i]));
const catalog = JSON.parse(await read(LISTENING_ROOT + 'catalog.json'));
const pages = Object.fromEntries(await Promise.all(LISTENING_HTML.map(async name => [name, await read(name)])));
const engine = await read(LISTENING_ENGINE);

test('The pages on disk are exactly what the checked idea content builds', async () => {
  const result = builder('--check');
  assert.equal(result.status, 0, result.stdout + result.stderr);
  const report = JSON.parse(result.stdout);
  assert.equal(report.status, 'PASS');
  assert.equal(report.pieces, 8);
  assert.deepEqual(catalog.pages, LISTENING_HTML);
  assert.deepEqual(catalog.pieces.map(p => p.id), LISTENING_PIECES);
  assert.equal(catalog.engineSha256, sha(await fs.readFile(path.join(root, LISTENING_ENGINE))), 'The catalog names the engine that is on disk');
  assert.equal(catalog.styleSha256, sha(await fs.readFile(path.join(root, LISTENING_STYLE))), 'The catalog names the stylesheet that is on disk');
  assert.ok(catalog.pieces.every(p => p.independentlyReviewed === false), 'No piece claims a review it has not had');
});

test('This lane adds files and edits exactly one existing file', () => {
  const changed = git('diff', '--name-status', LISTENING_PARENT, '--').split('\n').filter(Boolean).map(row => row.split('\t'));
  const untracked = git('ls-files', '--others', '--exclude-standard').split('\n').filter(Boolean).map(name => ['A', name]);
  const edited = [];
  for (const [status, name] of [...changed, ...untracked]) {
    if (status === 'M') { edited.push(name); continue; }
    assert.equal(status, 'A', 'An existing file was removed or renamed: ' + name);
    assert.ok(LISTENING_ALLOWED_ADDITIONS.some(rule => rule.test(name)), 'A file was added outside this lane: ' + name);
  }
  assert.deepEqual(edited.sort(), [...LISTENING_MODIFIED].sort(), 'Only the declared existing file is edited');
  const present = new Set([...changed, ...untracked].map(row => row[1]));
  for (const name of LISTENING_APPLICATION) assert.ok(present.has(name), 'Declared file is missing: ' + name);
  assert.deepEqual([...present].filter(name => name.startsWith(LISTENING_ROOT)).sort(), LISTENING_APPLICATION, 'Every file in the listening folder is declared');
});

test('Undoing the one edit gives back the idea lane’s own test, byte for byte', async () => {
  const swap = (source, from, to) => { assert.equal(source.split(from).length, 2, 'The edit appears exactly once: ' + from.trim()); return source.replace(from, to); };
  let now = await read('tests/mind-ideas.mjs');
  now = swap(now, "import {listeningOwns} from '../tools/mind-listening-inventory.mjs';\n", '');
  now = swap(now, '  for (const [status, name] of [...changed, ...untracked].filter(row => !listeningOwns(row[1]))) {\n', '  for (const [status, name] of [...changed, ...untracked]) {\n');
  assert.equal(now, git('show', LISTENING_PARENT + ':tests/mind-ideas.mjs'));
});

test('A piece runs one script, its own. The shelf runs none. Nothing comes from outside', async () => {
  for (const [name, html] of Object.entries(pages)) {
    const piece = name !== LISTENING_SHELF;
    assert.ok(html.includes('<meta http-equiv="Content-Security-Policy" content="' + (piece ? LISTENING_CSP_PIECE : LISTENING_CSP_SHELF) + '">'), name + ' keeps its strict policy');
    assert.ok(html.startsWith('<!doctype html>\n<html lang="en">'), name + ' is an English document');
    const scripts = [...html.matchAll(/<script[^>]*>/g)].map(m => m[0]);
    assert.deepEqual(scripts, piece ? ['<script src="listening.js" defer>'] : [], name + ' script tags');
    if (piece) assert.ok(html.endsWith('<script src="listening.js" defer></script></body></html>\n'), name + ' loads the engine last, with nothing inside the tag');
    for (const banned of [/\sstyle="/i, /<style/i, /\son[a-z]+="/i, /<iframe/i, /<form/i, /<input/i, /<img/i, /<audio/i, /<video/i, /<object/i, /<embed/i, /javascript:/i, /https?:/i, /\sname="(?!viewport|referrer|color-scheme|description)/i, /<link(?![^>]*rel="stylesheet")/i])
      assert.ok(!banned.test(html), name + ' must not contain ' + banned);
    assert.deepEqual([...html.matchAll(/<link rel="stylesheet" href="([^"]+)">/g)].map(m => m[1]), ['../room.css', 'listening.css'], name + ' loads only the room and listening styles');
    assert.ok(!/[\u0A00-\u0A7F]/.test(html.replace(/ਮਨ · The Mind/g, '')), name + ' has no Punjabi text beyond the room name');
    for (const [, href] of html.matchAll(/href="([^"#]+)(?:#[^"]*)?"/g)) {
      const target = path.posix.normalize(path.posix.join(path.posix.dirname(name), href));
      assert.ok(!target.startsWith('..'), name + ' links inside the app: ' + href);
      await assert.doesNotReject(fs.access(path.join(root, target)), name + ' links to a page that exists: ' + href);
    }
  }
});

test('Every spoken sentence is already on the reading page, in the same words and order', async () => {
  for (const id of LISTENING_PIECES) {
    const lines = spokenLines(pages[LISTENING_ROOT + id + '.html']);
    const source = [idea[id].glance, ...idea[id].minute, ...idea[id].checks.flatMap(c => [c.q, c.a])];
    assert.equal(lines.join(' '), source.join(' ').replace(/\s+/g, ' '), id + ' speaks the idea’s own one line, one-minute version and checks, nothing else');
    const reading = text(await read(IDEAS_ROOT + id + '.html'));
    for (const line of lines) {
      assert.ok(reading.includes(line), id + ' reading page shows: ' + line);
      assert.ok(!/\d/.test(line), id + ' speaks no number: ' + line);
      assert.ok(/[.!?]$/.test(line) && line.length <= 240, id + ' speaks one short sentence at a time: ' + line);
    }
    const entry = catalog.pieces.find(p => p.id === id);
    assert.equal(entry.spokenSentences, lines.length);
    assert.equal(entry.spokenWords, lines.reduce((n, line) => n + line.split(' ').length, 0));
  }
});

test('Each piece says whose voice it is, pauses for the listener, and keeps nothing', () => {
  for (const name of LISTENING_PIECE_HTML) {
    const html = pages[name];
    assert.ok(text(html).includes('The voice is your device’s built-in synthetic voice. Nothing is sent anywhere.'), name + ' labels the voice as synthetic');
    assert.ok(text(html).includes('This stays on your screen. It is not saved or sent anywhere.'), name + ' says the reflection is not kept');
    assert.ok(text(html).includes('For learning, not for diagnosis or treatment.') && text(html).includes('nothing you open, type or answer is stored'), name + ' keeps the room’s footer promise');
    assert.equal([...html.matchAll(/data-step="wait"/g)].length, 4, name + ' has one reflection and three think-first pauses');
    assert.equal([...html.matchAll(/<textarea id="ls-reflection" autocomplete="off"><\/textarea>/g)].length, 1, name + ' has one reflection box with no name and no form');
    assert.ok(!/data-gurbani|data-step="quiet"/.test(html), name + ' holds no scripture');
  }
  const shelf = text(pages[LISTENING_SHELF]);
  assert.ok(shelf.includes('A light, not a face.') && shelf.includes('It never reads scripture.') && shelf.includes('Nothing you type or tap is stored.'), 'The shelf states the room’s rules');
});

test('The engine cannot store, send or fetch anything, and it guards scripture', () => {
  for (const banned of [/localStorage/, /sessionStorage/, /indexedDB/, /\.cookie/, /\bfetch\s*\(/, /XMLHttpRequest/, /WebSocket/, /EventSource/, /sendBeacon/, /\bimport\s*\(/, /importScripts/, /\beval\s*\(/, /\bFunction\s*\(/,
    /innerHTML/, /outerHTML/, /insertAdjacentHTML/, /document\.write/, /postMessage/, /serviceWorker/, /\.src\s*=/, /location\.(?:href|assign|replace)/, /window\.open/, /https?:/, /new\s+(?:Audio|Image)\b/, /MediaRecorder|getUserMedia|SpeechRecognition/])
    assert.ok(!banned.test(engine), 'The engine must not use ' + banned);
  assert.equal([...engine.matchAll(/SpeechSynthesisUtterance\(/g)].length, 1, 'One place makes speech');
  assert.ok(engine.includes('var u = new window.SpeechSynthesisUtterance(text);'), 'and it speaks the page’s own text');
  assert.ok(engine.includes('var GURMUKHI = /[\\u0A00-\\u0A7F]/;') && engine.includes("el.closest('[data-gurbani]')"), 'Gurmukhi and marked scripture are refused');
  assert.ok(/var allowed = kind === 'say' && mayBeSpoken\(el, text\);\s+if \(!allowed\) \{ el\.setAttribute\('data-step', 'quiet'\); \}/.test(engine), 'A refused line is shown in silence');
  assert.ok(/if \(!allowed\) \{ quiet\(\); return; \}\s+if \(state\.mode === 'voice'\) \{ speak\(text, advance\); \}/.test(engine), 'and the refusal comes before any speech');
});

test('The builder refuses a piece that would break a promise', async t => {
  const scratch = await fs.mkdtemp(path.join(os.tmpdir(), 'mind-listening-'));
  t.after(() => fs.rm(scratch, {recursive: true, force: true}));
  let n = 0;
  const refused = async (change, reason) => {
    const dir = path.join(scratch, 'case-' + (++n));
    await fs.mkdir(dir);
    for (const name of IDEAS_CONTENT) await fs.copyFile(path.join(root, name), path.join(dir, path.basename(name)));
    const copy = JSON.parse(await fs.readFile(path.join(dir, 'ideas.json'), 'utf8'));
    change(copy.ideas.find(i => i.id === 'stress-response'), copy);
    await fs.writeFile(path.join(dir, 'ideas.json'), JSON.stringify(copy, null, 2) + '\n');
    const result = builder('--dry-run', '--content', dir);
    assert.equal(result.status, 1, 'Should be refused: ' + reason + '\n' + result.stdout + result.stderr);
    const report = JSON.parse(result.stdout);
    assert.equal(report.status, 'FAIL');
    assert.match(report.reason, reason);
  };
  await refused(i => { i.glance = i.glance + ' Hans Selye described it in 1936.'; }, /would speak a number/);
  await refused(i => { i.glance = i.glance.replace(/\.$/, ''); }, /not a whole sentence/);
  await refused(i => { i.checks[0].a = i.glance; }, /same sentence twice/);
  await refused(i => { i.minute[0] = 'The stress response is normal and useful, ' + 'and it moves energy and attention and blood to where a demand needs them, '.repeat(4) + 'again and again.'; }, /longer than 240 characters/);
  await refused(i => { i.minute[1] = i.minute[1] + ' ਇਹ ਪੰਜਾਬੀ ਵਿੱਚ ਹੈ।'; }, /must be English/);
  // The idea checker refuses Punjabi before this builder sees it. This builder's own guard is checked directly.
  const own = spawnSync('python3', ['-c', "import importlib.util,sys\nspec=importlib.util.spec_from_file_location('b','tools/build-mind-listening.py')\nb=importlib.util.module_from_spec(spec)\nspec.loader.exec_module(b)\ntry:\n    b.sentences(sys.argv[1],'fixture')\nexcept ValueError as e:\n    print(e)", 'An ordinary remark. ਇਹ ਆਮ ਗੱਲ ਹੈ।'], {cwd: root, env, encoding: 'utf8'});
  assert.match(own.stdout, /would hand Gurmukhi to a synthetic voice/, own.stdout + own.stderr);
  const untouched = builder('--dry-run');
  assert.equal(untouched.status, 0, 'The real content still builds: ' + untouched.stdout);
});
