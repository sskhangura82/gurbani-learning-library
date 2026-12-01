// Contract tests for the Mind Library listening room. Each promise in
// docs/mind-listening/README.md is checked here, and the builder's refusals
// are provoked on purpose.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import {execFileSync, spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {IDEAS_ROOT, IDEAS_CONTENT} from '../tools/mind-ideas-inventory.mjs';
import {
  LISTENING_PARENT, LISTENING_ROOT, LISTENING_PIECES, LISTENING_PIECE_HTML, LISTENING_SHELF, LISTENING_HTML, LISTENING_ENGINE, LISTENING_STYLE,
  LISTENING_SCRIPTS, LISTENING_REGISTER, LISTENING_APPLICATION, LISTENING_ALLOWED_ADDITIONS, LISTENING_MODIFIED, LISTENING_CSP_PIECE, LISTENING_CSP_SHELF,
} from '../tools/mind-listening-inventory.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = name => fs.readFile(path.join(root, name), 'utf8');
const env = {...process.env, PYTHONDONTWRITEBYTECODE: '1'};
const builder = (...args) => spawnSync('python3', ['tools/build-mind-listening.py', ...args], {cwd: root, env, encoding: 'utf8'});
const git = (...args) => execFileSync('git', args, {cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024});
const sha = value => createHash('sha256').update(value).digest('hex');
const plain = value => value.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#x27;/g, "'");
const text = html => plain(html.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
const pageLines = html => [...html.matchAll(/<p class="ls-line[^"]*" data-step="say" data-line="(\d+)">([^<]*)<\/p>/g)].map(m => ({n: Number(m[1]), text: plain(m[2])}));
const scriptLines = script => script.sections.flatMap(s => s.kind === 'say' ? s.lines : s.kind === 'check' ? [...s.question, ...s.answer] : []);
const registerOf = source => { const window = {}; vm.runInNewContext(source, {window, Object}); return window.GLP_SPOKEN_SCRIPTS; };

const ideas = JSON.parse(await read(IDEAS_ROOT + 'content/ideas.json'));
const idea = Object.fromEntries(ideas.ideas.map(i => [i.id, i]));
const catalog = JSON.parse(await read(LISTENING_ROOT + 'catalog.json'));
const pages = Object.fromEntries(await Promise.all(LISTENING_HTML.map(async name => [name, await read(name)])));
const scripts = Object.fromEntries(await Promise.all(LISTENING_PIECES.map(async id => [id, JSON.parse(await read(LISTENING_ROOT + 'scripts/' + id + '.json'))])));
const registerSource = await read(LISTENING_REGISTER);
const register = registerOf(registerSource);
const engine = await read(LISTENING_ENGINE);

test('The files on disk are exactly what the narration scripts build', async () => {
  const result = builder('--check');
  assert.equal(result.status, 0, result.stdout + result.stderr);
  const report = JSON.parse(result.stdout);
  assert.equal(report.status, 'PASS');
  assert.equal(report.pieces, 8);
  assert.deepEqual(catalog.pages, LISTENING_HTML);
  assert.deepEqual(catalog.pieces.map(p => p.id), LISTENING_PIECES);
  assert.equal(catalog.engineSha256, sha(await fs.readFile(path.join(root, LISTENING_ENGINE))), 'The catalog names the engine that is on disk');
  assert.equal(catalog.styleSha256, sha(await fs.readFile(path.join(root, LISTENING_STYLE))), 'The catalog names the stylesheet that is on disk');
  assert.equal(catalog.registerSha256, sha(await fs.readFile(path.join(root, LISTENING_REGISTER))), 'The catalog names the register that is on disk');
  for (const piece of catalog.pieces) {
    assert.equal(piece.scriptSha256, sha(await fs.readFile(path.join(root, piece.script))), piece.id + ' catalog names the script that is on disk');
    assert.equal(piece.independentlyReviewed, piece.scriptStatus === 'approved', piece.id + ' claims no review it has not had');
  }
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

test('A piece runs two scripts, both its own. The shelf runs none. Nothing comes from outside', async () => {
  for (const [name, html] of Object.entries(pages)) {
    const piece = name !== LISTENING_SHELF;
    assert.ok(html.includes('<meta http-equiv="Content-Security-Policy" content="' + (piece ? LISTENING_CSP_PIECE : LISTENING_CSP_SHELF) + '">'), name + ' keeps its strict policy');
    assert.ok(html.startsWith('<!doctype html>\n<html lang="en">'), name + ' is an English document');
    const tags = [...html.matchAll(/<script[^>]*>/g)].map(m => m[0]);
    assert.deepEqual(tags, piece ? ['<script src="spoken-scripts.js" defer>', '<script src="listening.js" defer>'] : [], name + ' script tags');
    if (piece) assert.ok(html.endsWith('<script src="spoken-scripts.js" defer></script><script src="listening.js" defer></script></body></html>\n'), name + ' loads the register, then the engine, with nothing inside either tag');
    for (const banned of [/\sstyle="/i, /<style/i, /\son[a-z]+="/i, /<iframe/i, /<form/i, /<img/i, /<audio/i, /<video/i, /<object/i, /<embed/i, /javascript:/i, /https?:/i, /\sname="(?!viewport|referrer|color-scheme|description)/i, /<link(?![^>]*rel="stylesheet")/i, /\stabindex=/i, /\srole="button"/i])
      assert.ok(!banned.test(html), name + ' must not contain ' + banned);
    assert.deepEqual([...html.matchAll(/<input[^>]*>/g)].map(m => m[0]), piece ? ['<input type="checkbox" id="ls-light-on" checked>'] : [], name + ' has no input but the switch for the light');
    assert.deepEqual([...html.matchAll(/<link rel="stylesheet" href="([^"]+)">/g)].map(m => m[1]), ['../room.css', 'listening.css'], name + ' loads only the room and listening styles');
    assert.ok(!/[\u0A00-\u0A7F]/.test(html.replace(/ਮਨ · The Mind/g, '')), name + ' has no Punjabi text beyond the room name');
    for (const [, href] of html.matchAll(/href="([^"#]+)(?:#[^"]*)?"/g)) {
      const target = path.posix.normalize(path.posix.join(path.posix.dirname(name), href));
      assert.ok(!target.startsWith('..'), name + ' links inside the app: ' + href);
      await assert.doesNotReject(fs.access(path.join(root, target)), name + ' links to a page that exists: ' + href);
    }
  }
});

test('The voice reads from versioned scripts: script, register and page agree line for line', () => {
  assert.deepEqual(Object.keys(register).sort(), [...LISTENING_PIECES].sort(), 'The register holds exactly the eight scripts');
  assert.ok(Object.isFrozen(register), 'The register cannot be changed by a page');
  assert.deepEqual(LISTENING_SCRIPTS, LISTENING_PIECES.map(id => LISTENING_ROOT + 'scripts/' + id + '.json'));
  for (const id of LISTENING_PIECES) {
    const script = scripts[id], lines = scriptLines(script), html = pages[LISTENING_ROOT + id + '.html'], shown = pageLines(html);
    assert.ok(Number.isInteger(script.version) && script.version >= 1, id + ' has a version number');
    assert.equal(script.containsScripture, false, id + ' is recorded as holding no scripture');
    assert.equal(script.linesSha256, sha(lines.join('\n')), id + ' fingerprint covers exactly its spoken lines');
    assert.ok(Object.isFrozen(register[id]) && Object.isFrozen(register[id].lines), id + ' register entry cannot be changed by a page');
    assert.deepEqual({version: register[id].version, status: register[id].status, lines: [...register[id].lines]}, {version: script.version, status: script.approval.status, lines}, id + ' register is the script');
    assert.equal([...html.matchAll(/data-script="([^"]+)" data-script-version="(\d+)"/g)].map(m => m[1] + '@' + m[2]).join(), id + '@' + script.version, id + ' page names its script and version once');
    assert.deepEqual(shown.map(l => l.n), lines.map((_, n) => n), id + ' page numbers every spoken line in order');
    assert.deepEqual(shown.map(l => l.text), lines, id + ' page shows exactly the script’s words');
    assert.ok(!/<button[^>]*ls-line/.test(html) && !/data-step="say"(?! data-line=)/.test(html), id + ' sentences are numbered plain text, not buttons');
    assert.ok(text(html).includes(script.approval.status === 'approved' ? 'Narration script version ' + script.version + '. Approved by ' : 'Narration script version ' + script.version + '. Draft, not yet reviewed or approved.'), id + ' page states its script version and approval');
  }
});

test('A draft names no approver, and a release with drafts is refused', () => {
  for (const id of LISTENING_PIECES) {
    const a = scripts[id].approval;
    if (a.status === 'draft') assert.deepEqual([a.approvedBy, a.approvedOn, a.approvedSha256], [null, null, null], id + ' draft names no approver');
    else assert.ok(a.approvedBy && !/claude/i.test(a.approvedBy) && /^\d{4}-\d{2}-\d{2}$/.test(a.approvedOn) && a.approvedSha256 === scripts[id].linesSha256, id + ' approval is complete and is not the author’s own');
  }
  const drafts = LISTENING_PIECES.filter(id => scripts[id].approval.status === 'draft');
  const release = builder('--release-check');
  if (drafts.length) {
    assert.equal(release.status, 1, 'A release with draft scripts is refused');
    assert.match(JSON.parse(release.stdout).reason, /Not releasable\. These narration scripts are still drafts: /);
    for (const id of drafts) assert.ok(JSON.parse(release.stdout).reason.includes(id));
  } else assert.equal(release.status, 0);
});

test('Every script says only what its reading page says, in the same words and order', async () => {
  for (const id of LISTENING_PIECES) {
    const lines = scriptLines(scripts[id]);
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
    assert.equal(entry.scriptVersion, scripts[id].version);
  }
});

test('Each piece says whose voice it is, pauses for the listener, and keeps nothing', () => {
  for (const name of LISTENING_PIECE_HTML) {
    const html = pages[name], words = text(html);
    assert.ok(words.includes('The voice is one of your device’s own built-in synthetic voices. This page uses only voices your browser reports as on-device, and the page itself sends nothing.'), name + ' labels the voice as synthetic and says only what it can stand behind');
    assert.ok(!/Nothing is sent anywhere/.test(words), name + ' makes no promise about what the device’s voice does');
    assert.ok(words.includes('Using a screen reader? You do not need Listen. This page reads as ordinary text.'), name + ' tells screen-reader users they do not need the voice');
    assert.ok(words.includes('This stays on your screen. It is not saved or sent anywhere.'), name + ' says the reflection is not kept');
    assert.ok(words.includes('For learning, not for diagnosis or treatment.') && words.includes('nothing you open, type or answer is stored'), name + ' keeps the room’s footer promise');
    assert.equal([...html.matchAll(/data-step="wait"/g)].length, 4, name + ' has one reflection and three think-first pauses');
    assert.equal([...html.matchAll(/<textarea id="ls-reflection" autocomplete="off"><\/textarea>/g)].length, 1, name + ' has one reflection box with no name and no form');
    assert.ok(!/data-gurbani|data-step="quiet"/.test(html), name + ' holds no scripture');
    assert.ok(html.includes('<div class="ls-light" id="ls-light" aria-hidden="true"></div>') && html.includes('<span class="ls-status" id="ls-status" role="status">Ready</span>'), name + ' hides the light from screen readers and states what is happening in words');
  }
  const shelf = text(pages[LISTENING_SHELF]);
  for (const rule of ['A light, not a face.', 'Only voices the browser reports as on-device are used.', 'Anything that is not in the script is refused.', 'It never reads scripture.', 'Nothing you type or tap is stored.'])
    assert.ok(shelf.includes(rule), 'The shelf states: ' + rule);
});

test('The engine speaks only from the register, uses only on-device voices, and cannot store, send or fetch', () => {
  for (const banned of [/localStorage/, /sessionStorage/, /indexedDB/, /\.cookie/, /\bfetch\s*\(/, /XMLHttpRequest/, /WebSocket/, /EventSource/, /sendBeacon/, /\bimport\s*\(/, /importScripts/, /\beval\s*\(/, /\bFunction\s*\(/,
    /innerHTML/, /outerHTML/, /insertAdjacentHTML/, /document\.write/, /postMessage/, /serviceWorker/, /\.src\s*=/, /location\.(?:href|assign|replace)/, /window\.open/, /https?:/, /new\s+(?:Audio|Image)\b/, /MediaRecorder|getUserMedia|SpeechRecognition/, /Device default/])
    assert.ok(!banned.test(engine), 'The engine must not use ' + banned);
  // One place makes speech, one place calls it, and what it is given comes from the register.
  assert.equal([...engine.matchAll(/SpeechSynthesisUtterance\(/g)].length, 1, 'One place makes speech');
  assert.ok(engine.includes('var u = new window.SpeechSynthesisUtterance(text);'));
  assert.equal([...engine.matchAll(/(?<![.\w])speak\(/g)].length, 2, 'speak is defined once and called once');
  assert.ok(/var text = scripture \? null : approvedText\(el\);[\s\S]*?if \(text === null\) \{ quiet\([^)]*\); return; \}[\s\S]*?speak\(text, advance\);/.test(engine), 'A line is refused before any speech, and only an approved line is spoken');
  assert.ok(engine.includes('var register = window.GLP_SPOKEN_SCRIPTS || null;') && engine.includes('var text = entry.lines[n];') && engine.includes('textOf(el) !== text'), 'Spoken words come from the register, and the page must show the same words');
  assert.ok(engine.includes('entry.version !== scriptVersion'), 'A page naming another version is refused');
  assert.ok(engine.includes('var GURMUKHI = /[\\u0A00-\\u0A7F]/;') && engine.includes("el.closest('[data-gurbani]')") && engine.includes('if (isScripture(el, text)) { return null; }'), 'Gurmukhi and marked scripture are refused even inside a script');
  // On-device voices only.
  assert.ok(engine.includes('function isLocal(v) { return !!v && v.localService === true; }'), 'A voice counts only when the browser reports it as on-device');
  assert.ok(engine.includes("var local = all.filter(function (v) { return langIs(v, 'en') && isLocal(v); });"), 'Only on-device voices are listed');
  assert.ok(engine.includes('u.voice = state.voice;') && engine.includes("if (!state.voice) { goSilent(NO_LOCAL, text, 'no-local-voice'); return; }"), 'Speech always names an on-device voice, and without one the page stays silent');
  assert.ok(!/u\.lang = 'en-US'/.test(engine), 'The browser’s default voice, which may be online, is never used');
});

test('The builder refuses a script or an idea that would break a promise', async t => {
  const scratch = await fs.mkdtemp(path.join(os.tmpdir(), 'mind-listening-'));
  t.after(() => fs.rm(scratch, {recursive: true, force: true}));
  let n = 0;
  const attempt = async ({idea: changeIdea, script: changeScript, extra}) => {
    const dir = path.join(scratch, 'case-' + (++n)), content = path.join(dir, 'content'), folder = path.join(dir, 'scripts');
    await fs.mkdir(content, {recursive: true});
    await fs.mkdir(folder);
    for (const name of IDEAS_CONTENT) await fs.copyFile(path.join(root, name), path.join(content, path.basename(name)));
    for (const id of LISTENING_PIECES) await fs.copyFile(path.join(root, LISTENING_ROOT + 'scripts/' + id + '.json'), path.join(folder, id + '.json'));
    if (changeIdea) {
      const copy = JSON.parse(await fs.readFile(path.join(content, 'ideas.json'), 'utf8'));
      changeIdea(copy.ideas.find(i => i.id === 'stress-response'));
      await fs.writeFile(path.join(content, 'ideas.json'), JSON.stringify(copy, null, 2) + '\n');
    }
    if (changeScript) {
      const copy = JSON.parse(await fs.readFile(path.join(folder, 'stress-response.json'), 'utf8'));
      changeScript(copy);
      await fs.writeFile(path.join(folder, 'stress-response.json'), JSON.stringify(copy, null, 2) + '\n');
    }
    if (extra) await fs.writeFile(path.join(folder, extra), '{}\n');
    return builder('--dry-run', '--content', content, '--scripts', folder);
  };
  const refused = async (change, reason) => {
    const result = await attempt(change);
    assert.equal(result.status, 1, 'Should be refused: ' + reason + '\n' + result.stdout + result.stderr);
    const report = JSON.parse(result.stdout);
    assert.equal(report.status, 'FAIL');
    assert.match(report.reason, reason);
  };
  const say = s => s.sections[1].lines;
  // The idea changes and the script does not: the old script may not be spoken for the new words.
  await refused({idea: i => { i.glance = i.glance + ' It is useful.'; }}, /version 1 no longer matches its source idea, word for word/);
  // The script changes and the idea does not.
  await refused({script: s => { say(s)[0] = say(s)[0].replace('normal', 'ordinary'); }}, /no longer matches its source idea, word for word/);
  await refused({script: s => { say(s)[0] = 'Hans Selye described it in 1936.'; }}, /would speak a number/);
  await refused({script: s => { say(s)[0] = say(s)[0].replace(/\.$/, ''); }}, /not a whole sentence/);
  await refused({script: s => { say(s)[1] = say(s)[0]; }}, /same sentence twice/);
  await refused({script: s => { say(s)[0] = 'The stress response is normal and useful, ' + 'and it moves energy and attention and blood to where a demand needs them, '.repeat(4) + 'again and again.'; }}, /longer than 240 characters/);
  await refused({script: s => { say(s)[0] = 'ਇਹ ਪੰਜਾਬੀ ਵਿੱਚ ਲਿਖੀ ਆਮ ਗੱਲ ਹੈ.'; }}, /would hand Gurmukhi to a synthetic voice/);
  await refused({script: s => { s.containsScripture = true; }}, /marked as containing scripture/);
  await refused({script: s => { s.version = 0; }}, /needs a whole version number/);
  await refused({script: s => { s.linesSha256 = '0'.repeat(64); }}, /fingerprint that is not the fingerprint of its lines/);
  // Approval must be honest.
  await refused({script: s => { s.approval.status = 'approved'; }}, /marked approved but names no approver/);
  await refused({script: s => { s.approval = {...s.approval, status: 'approved', approvedBy: 'Claude (author)', approvedOn: '2026-12-01', approvedSha256: s.linesSha256}; }}, /cannot be approved by its own author/);
  await refused({script: s => { s.approval = {...s.approval, status: 'approved', approvedBy: 'Independent reviewer', approvedOn: 'today', approvedSha256: s.linesSha256}; }}, /gives no date/);
  await refused({script: s => { s.approval = {...s.approval, status: 'approved', approvedBy: 'Independent reviewer', approvedOn: '2026-12-01', approvedSha256: '0'.repeat(64)}; }}, /approved for different words/);
  await refused({script: s => { s.approval.approvedBy = 'Independent reviewer'; }}, /is a draft, so it cannot name an approver/);
  await refused({extra: 'unlisted.json'}, /exactly one script for each idea/);
  // A complete approval by someone other than the author is accepted.
  const approved = await attempt({script: s => { s.approval = {...s.approval, status: 'approved', approvedBy: 'Independent reviewer', approvedOn: '2026-12-01', approvedSha256: s.linesSha256}; }});
  assert.equal(approved.status, 0, 'A complete approval builds: ' + approved.stdout);
  assert.equal(JSON.parse(approved.stdout).drafts, 7);
  const untouched = await attempt({});
  assert.equal(untouched.status, 0, 'The real scripts and content build: ' + untouched.stdout);
});
