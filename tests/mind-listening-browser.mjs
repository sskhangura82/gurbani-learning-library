// Opens the listening room in a phone-sized browser and uses it the way a
// listener would, with stand-in voices that behave the ways a phone can: it
// speaks, it has no speech, it accepts speech but stays silent, it speaks
// without sending signals, it offers only online voices, and its voices
// arrive late. Emulation only. No real voice was heard, nothing here proves
// what a real device's voice does with the words, and this does not replace
// a physical iPhone.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';
import {LISTENING_ROOT, LISTENING_PIECES, LISTENING_HTML, LISTENING_SHELF} from '../tools/mind-listening-inventory.mjs';

const root = path.resolve(fileURLToPath(new URL('../', import.meta.url)));
const out = path.join(root, 'evidence/mind-listening/browser');
await fs.mkdir(out, {recursive: true});
const prefix = '/listening-review/';
const mime = {'.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8'};
const served = [];
const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname === '/favicon.ico') { res.writeHead(204).end(); return; }
    if (!url.pathname.startsWith(prefix)) { res.writeHead(404).end(); return; }
    const rel = decodeURIComponent(url.pathname.slice(prefix.length));
    const target = path.resolve(root, rel);
    assert.ok(target.startsWith(root + path.sep));
    served.push(rel);
    res.setHeader('Content-Type', mime[path.extname(target)] || 'application/octet-stream');
    res.setHeader('Cache-Control', 'no-store');
    res.end(await fs.readFile(target));
  } catch { res.writeHead(404).end('Not found'); }
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const base = 'http://127.0.0.1:' + server.address().port + prefix;
const browser = await chromium.launch({headless: true, ...(process.env.PLAYWRIGHT_EXECUTABLE_PATH ? {executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH} : {})});
const receipt = {schema: 'glp.mind.listening.browser.v2', emulation: 'Chromium, phone-sized viewport, stand-in voices. No real voice was heard. Not a physical iPhone. Whether a real on-device voice works offline was not tested.', checks: []};
const note = (name, detail = true) => receipt.checks.push({name, detail});
const sleep = ms => new Promise(r => setTimeout(r, ms));

// Stand-in voices. Each replaces the browser's speech feature before the page loads.
const voices = {
  speaks: () => {
    window.__spoken = [];
    window.SpeechSynthesisUtterance = function (t) { this.text = t; this.rate = 1; };
    const synth = {
      speaking: false, pending: false,
      list: [
        {name: 'Albert', lang: 'en-US', voiceURI: 'novelty', localService: true},
        {name: 'Online Natural Voice (Premium)', lang: 'en-US', voiceURI: 'online', localService: false, default: true},
        {name: 'Samantha (Enhanced)', lang: 'en-US', voiceURI: 'good', localService: true},
        {name: 'Stand-in Punjabi', lang: 'pa-IN', voiceURI: 'pa', localService: true},
      ],
      getVoices() { return this.list; }, addEventListener() {},
      cancel() { this.speaking = false; clearTimeout(this.a); clearTimeout(this.b); },
      speak(u) {
        window.__spoken.push({text: u.text, voice: u.voice && u.voice.voiceURI, local: u.voice && u.voice.localService, lang: u.lang, rate: u.rate});
        this.speaking = true;
        this.a = setTimeout(() => { if (u.onstart) u.onstart({}); }, 20);
        this.b = setTimeout(() => { this.speaking = false; if (u.onend) u.onend({}); }, 120);
      },
    };
    Object.defineProperty(window, 'speechSynthesis', {value: synth, configurable: true});
  },
  none: () => {
    try { delete Window.prototype.speechSynthesis; } catch (e) { /* older engines */ }
    Object.defineProperty(window, 'speechSynthesis', {value: undefined, configurable: true});
    window.SpeechSynthesisUtterance = undefined;
  },
  silent: () => {
    window.SpeechSynthesisUtterance = function (t) { this.text = t; };
    const list = [{name: 'Local', lang: 'en-US', voiceURI: 'local', localService: true}];
    Object.defineProperty(window, 'speechSynthesis', {value: {speaking: false, pending: false, getVoices() { return list; }, cancel() {}, speak() {}}, configurable: true});
  },
  noSignals: () => {
    window.__count = 0;
    window.SpeechSynthesisUtterance = function (t) { this.text = t; };
    const list = [{name: 'Local', lang: 'en-US', voiceURI: 'local', localService: true}];
    Object.defineProperty(window, 'speechSynthesis', {value: {speaking: false, pending: false, getVoices() { return list; }, cancel() { this.speaking = false; }, speak() { window.__count++; this.speaking = true; }}, configurable: true});
  },
  onlineOnly: () => {
    window.__spoken = [];
    window.SpeechSynthesisUtterance = function (t) { this.text = t; };
    const list = [{name: 'Online Natural Voice (Premium)', lang: 'en-US', voiceURI: 'online', localService: false, default: true}, {name: 'Unlabelled voice', lang: 'en-GB', voiceURI: 'unknown'}];
    Object.defineProperty(window, 'speechSynthesis', {value: {speaking: false, pending: false, getVoices() { return list; }, addEventListener() {}, cancel() {}, speak(u) { window.__spoken.push(u.text); }}, configurable: true});
  },
  late: () => {
    window.__spoken = [];
    window.SpeechSynthesisUtterance = function (t) { this.text = t; };
    const synth = {
      speaking: false, pending: false, list: [], heard: [],
      getVoices() { return this.list; }, addEventListener(name, fn) { this.heard.push(fn); },
      cancel() { this.speaking = false; clearTimeout(this.a); clearTimeout(this.b); },
      speak(u) {
        window.__spoken.push(u.text);
        this.speaking = true;
        this.a = setTimeout(() => { if (u.onstart) u.onstart({}); }, 20);
        this.b = setTimeout(() => { this.speaking = false; if (u.onend) u.onend({}); }, 120);
      },
    };
    window.__arrive = () => { synth.list = [{name: 'Late local voice', lang: 'en-US', voiceURI: 'late', localService: true}]; synth.heard.forEach(fn => fn()); };
    Object.defineProperty(window, 'speechSynthesis', {value: synth, configurable: true});
  },
};

async function open(voice, viewport = {width: 390, height: 844}, extra = {}) {
  const context = await browser.newContext({viewport, colorScheme: 'dark', isMobile: true, hasTouch: true, deviceScaleFactor: 2, ...extra});
  await context.addInitScript(() => {
    const p = window.__privacy = {storage: 0, fetch: 0, indexedDB: 0, beacon: 0, xhr: 0};
    for (const name of ['getItem', 'setItem', 'removeItem', 'clear', 'key']) { const f = Storage.prototype[name]; Storage.prototype[name] = function (...a) { p.storage++; return f.apply(this, a); }; }
    const f = window.fetch; window.fetch = function (...a) { p.fetch++; return f.apply(this, a); };
    const i = indexedDB.open; indexedDB.open = function (...a) { p.indexedDB++; return i.apply(this, a); };
    const b = navigator.sendBeacon; navigator.sendBeacon = function (...a) { p.beacon++; return b.apply(this, a); };
    const x = XMLHttpRequest.prototype.open; XMLHttpRequest.prototype.open = function (...a) { p.xhr++; return x.apply(this, a); };
  });
  if (voice) await context.addInitScript(voices[voice]);
  const page = await context.newPage();
  const problems = [], outside = [];
  page.on('console', m => { if (['error', 'warning'].includes(m.type())) problems.push(m.text()); });
  page.on('pageerror', e => problems.push(String(e)));
  page.on('request', r => { if (!r.url().startsWith(base) && new URL(r.url()).pathname !== '/favicon.ico') outside.push(r.url()); });
  return {context, page, problems, outside};
}
const status = page => page.textContent('#ls-status');
const fits = page => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
const privacy = page => page.evaluate(() => window.__privacy);
const clean = p => Object.values(p).every(n => n === 0);
async function until(page, test, ms, what) {
  const end = Date.now() + ms;
  while (Date.now() < end) { if (await test()) return; await sleep(60); }
  assert.fail('Timed out waiting for: ' + what + ' (status: ' + await status(page).catch(() => '?') + ')');
}
const piece = id => base + LISTENING_ROOT + id + '.html';
const fixture = name => base + 'tests/fixtures/mind-listening/' + name + '.html';

// 1. A phone that speaks: one whole piece, start to finish, from the script.
{
  const view = await open('speaks');
  const {page} = view;
  await page.goto(piece('stress-response'), {waitUntil: 'networkidle'});
  const lines = await page.$$eval('[data-step="say"]', els => els.map(e => e.textContent.replace(/\s+/g, ' ').trim()));
  const script = await page.evaluate(() => [...window.GLP_SPOKEN_SCRIPTS['stress-response'].lines]);
  assert.deepEqual(lines, script, 'The page shows the script’s words');
  const beforeReflection = await page.$$eval('[data-step]', els => els.findIndex(e => e.getAttribute('data-step') === 'wait'));
  assert.equal(await status(page), 'Ready');
  assert.ok(await fits(page), 'The piece fits a 390px screen');
  assert.deepEqual(await page.$$eval('#ls-voice option', els => els.map(e => e.value)), ['good', 'novelty'], 'Only on-device voices are offered, the better one first; the online voice is not listed');
  assert.equal(await page.inputValue('#ls-voice'), 'good', 'The better on-device voice is chosen, not the online default');
  assert.equal(await page.evaluate(() => document.documentElement.classList.contains('ls-ready')), true);
  assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('.ls-needs-script')).display), 'none', 'The no-script note is hidden once the engine runs');
  assert.deepEqual(await page.$$eval('.ls-line', els => [...new Set(els.map(e => e.tagName + ':' + e.tabIndex + ':' + (e.getAttribute('role') || '')))]), ['P:-1:'], 'Sentences are plain paragraphs: not buttons, not in the tab order');
  await page.screenshot({path: path.join(out, 'phone-piece-ready.png'), scale: 'css'});
  await page.click('#ls-toggle');
  await sleep(60);
  assert.equal(await page.$$eval('.ls-line.ls-now', e => e.length), 1, 'One sentence is marked');
  assert.equal(await page.$$eval('[aria-current="true"]', e => e.length), 1, 'The marked sentence is exposed as current, not by colour alone');
  assert.notEqual(await page.$eval('.ls-line.ls-now', e => getComputedStyle(e).boxShadow), 'none', 'The marked sentence carries a bar as well as a colour');
  assert.equal(await page.textContent('#ls-toggle-bar'), 'Pause');
  assert.ok(await page.$eval('#ls-light', e => e.classList.contains('ls-speaking')), 'The light brightens while the voice speaks');
  await until(page, async () => (await status(page)) === 'Your turn', 8000, 'the reflection pause');
  assert.equal((await page.evaluate(() => window.__spoken)).length, beforeReflection, 'Every sentence before the pause was spoken, and no more');
  await sleep(900);
  assert.equal((await page.evaluate(() => window.__spoken)).length, beforeReflection, 'The voice waits for the listener');
  await page.screenshot({path: path.join(out, 'phone-piece-pause.png'), scale: 'css'});
  await page.fill('#ls-reflection', 'the Monday clinic');
  // Three think-first pauses follow: question, pause, answer.
  for (let n = 0; n < 4; n++) {
    await page.click('.ls-card.ls-now [data-continue]');
    if (n < 3) await until(page, async () => (await status(page)) === 'Your turn', 8000, 'think-first pause ' + (n + 1));
  }
  await until(page, async () => (await status(page)) === 'Finished', 8000, 'the end of the piece');
  const spoken = await page.evaluate(() => window.__spoken);
  assert.deepEqual(spoken.map(s => s.text), script, 'The voice said every line of the script, in order, and nothing else');
  assert.ok(spoken.every(s => s.voice === 'good' && s.local === true && s.lang === 'en-US' && s.rate === 1), 'Every sentence named the chosen on-device voice');
  assert.equal(await page.$$eval('[data-refused]', e => e.length), 0, 'Nothing in a real piece was refused');
  assert.equal(await page.$$eval('.ls-answer', els => els.every(e => e.open)), true, 'Each answer opened when its turn came');
  assert.equal(await page.inputValue('#ls-reflection'), 'the Monday clinic', 'The reflection stays on the screen');
  assert.equal(await page.textContent('#ls-toggle'), 'Listen again');
  // Tap a sentence to start there, then change speed.
  await page.click('[data-step="say"] >> nth=2');
  await sleep(40);
  assert.equal((await page.evaluate(() => window.__spoken)).at(-1).text, script[2], 'Tapping a sentence starts from it');
  await page.click('#ls-speed-slow');
  await sleep(400);
  assert.equal((await page.evaluate(() => window.__spoken)).at(-1).rate, 0.85, 'A speed change restarts the sentence at the new speed');
  await page.click('#ls-toggle-bar');
  assert.equal(await status(page), 'Paused');
  // Keyboard: Skip and Listen do what a tap on a sentence does.
  await page.focus('#ls-next');
  await page.keyboard.press('Enter');
  await page.focus('#ls-toggle-bar');
  await page.keyboard.press('Enter');
  await sleep(60);
  assert.equal((await page.evaluate(() => window.__spoken)).at(-1).text, script[3], 'Skip and Listen work from the keyboard');
  await page.click('#ls-toggle-bar');
  await page.click('#ls-check summary');
  assert.equal(await page.textContent('#ls-c-heard'), 'Yes');
  assert.equal(await page.textContent('#ls-c-en'), 'Albert (en-US), Samantha (Enhanced) (en-US)', 'The voice check lists the on-device voices in the device’s own order');
  assert.equal(await page.textContent('#ls-c-remote'), 'Online Natural Voice (Premium) (en-US)', 'The online voice is reported, and reported as never used');
  assert.equal(await page.textContent('#ls-c-pa'), 'Stand-in Punjabi (pa-IN, on-device)', 'The voice check reports a Punjabi voice when the device shares one');
  assert.ok(clean(await privacy(page)), 'Nothing was stored, fetched or sent by the page: ' + JSON.stringify(await privacy(page)));
  assert.deepEqual(view.outside, [], 'No request left the app');
  assert.deepEqual(view.problems, [], 'No console errors or warnings');
  await view.context.close();
  note('A speaking phone: all ' + script.length + ' lines of the narration script spoken in order with the on-device voice, four pauses that wait for the listener');
  note('The online voice was offered by the stand-in device and was neither listed nor used');
  note('The page itself stored, fetched and sent nothing while listening and typing a reflection');
  note('Sentences are plain paragraphs; the marked sentence has a bar and aria-current; the light can be switched off while playback is still stated in words');
}

// 2. Every piece and the shelf: loads clean, fits a small phone, runs only its own two scripts.
{
  const view = await open('speaks', {width: 320, height: 640});
  for (const name of LISTENING_HTML) {
    await view.page.goto(base + name, {waitUntil: 'networkidle'});
    assert.ok(await fits(view.page), name + ' fits a 320px screen');
    const scripts = await view.page.$$eval('script', els => els.map(e => e.getAttribute('src')));
    assert.deepEqual(scripts, name === LISTENING_SHELF ? [] : ['spoken-scripts.js', 'listening.js'], name + ' scripts');
    if (name !== LISTENING_SHELF) assert.ok(await view.page.isHidden('#ls-note'), name + ' finds its script in the register');
  }
  assert.ok(clean(await privacy(view.page)));
  assert.deepEqual(view.outside, []);
  assert.deepEqual(view.problems, []);
  await view.page.goto(base + LISTENING_SHELF, {waitUntil: 'networkidle'});
  assert.deepEqual(await view.page.$$eval('.ls-shelf a', els => els.map(e => e.getAttribute('href'))), LISTENING_PIECES.map(id => id + '.html'), 'The shelf lists the eight pieces in order');
  await view.context.close();
  const wide = await open('speaks');
  await wide.page.goto(base + LISTENING_SHELF, {waitUntil: 'networkidle'});
  await wide.page.screenshot({path: path.join(out, 'phone-shelf.png'), scale: 'css'});
  await wide.context.close();
  note('All ' + LISTENING_HTML.length + ' pages load clean and fit a 320px screen; the shelf runs no script');
}

// 3. No speech feature at all: says so plainly and paces silently.
{
  const view = await open('none');
  await view.page.goto(piece('burnout'), {waitUntil: 'networkidle'});
  assert.match(await view.page.textContent('#ls-note'), /no speech feature/);
  await view.page.click('#ls-toggle');
  await sleep(100);
  assert.equal(await status(view.page), 'Pacing silently');
  await until(view.page, async () => (await view.page.$$eval('.ls-line.ls-done', e => e.length)) >= 2, 15000, 'silent pacing to move on');
  assert.deepEqual(view.problems, []);
  await view.context.close();
  note('No speech feature: the page says so and the sentences pace silently');
}

// 4. Speech is accepted but nothing is heard: waits, then explains and paces silently.
{
  const view = await open('silent');
  await view.page.goto(piece('recovery'), {waitUntil: 'networkidle'});
  await view.page.click('#ls-toggle');
  await sleep(1200);
  assert.ok(await view.page.isHidden('#ls-note'), 'It does not give up at once');
  await until(view.page, () => view.page.isVisible('#ls-note'), 7000, 'the silent-voice note');
  assert.match(await view.page.textContent('#ls-note'), /No voice started/);
  await until(view.page, async () => (await view.page.$$eval('.ls-line.ls-done', e => e.length)) >= 1, 15000, 'pacing after the fallback');
  assert.deepEqual(view.problems, []);
  await view.context.close();
  note('A silent voice: after a short wait the page explains and paces silently');
}

// 5. Speaks but sends no signals (a known Safari behaviour): keeps time by the clock, does not go silent.
{
  const view = await open('noSignals');
  await view.page.goto(piece('hpa-axis'), {waitUntil: 'networkidle'});
  await view.page.click('#ls-toggle');
  // The light is optional, and is never the only sign of playback. (Checked here because each sentence lasts seconds.)
  await view.page.uncheck('#ls-light-on');
  assert.ok(await view.page.isHidden('#ls-light'), 'The light can be switched off');
  assert.equal(await view.page.textContent('#ls-toggle'), 'Pause', 'Playback is still stated in words on the button');
  assert.equal(await view.page.$$eval('.ls-line.ls-now[aria-current="true"]', e => e.length), 1, 'and by the marked sentence');
  await view.page.check('#ls-light-on');
  assert.ok(await view.page.isVisible('#ls-light'));
  await until(view.page, async () => (await view.page.evaluate(() => window.__count)) >= 2, 12000, 'the second sentence by the clock');
  assert.ok(await view.page.isHidden('#ls-note'), 'A voice that is speaking is not cut off');
  await view.page.click('#ls-toggle-bar');
  await view.page.click('#ls-check summary');
  assert.equal(await view.page.textContent('#ls-c-heard'), 'The phone did not confirm it.');
  assert.deepEqual(view.problems, []);
  await view.context.close();
  note('A voice with no signals: the page keeps time by the clock and does not cut it off');
}

// 6. Only online voices, or voices that do not say where they run: the words are never handed over.
{
  const view = await open('onlineOnly');
  await view.page.goto(piece('autonomic-ns'), {waitUntil: 'networkidle'});
  assert.deepEqual(await view.page.$$eval('#ls-voice option', els => els.map(e => e.textContent)), ['No on-device English voice']);
  await view.page.click('#ls-toggle');
  await sleep(150);
  assert.match(await view.page.textContent('#ls-note'), /no on-device English voice\. The page stays silent rather than send the words to an online voice/);
  assert.equal(await status(view.page), 'Pacing silently');
  await until(view.page, async () => (await view.page.$$eval('.ls-line.ls-done', e => e.length)) >= 2, 15000, 'silent pacing with online voices only');
  assert.deepEqual(await view.page.evaluate(() => window.__spoken), [], 'No sentence was handed to an online or unlabelled voice');
  await view.page.click('#ls-toggle-bar');
  await view.page.click('#ls-check summary');
  assert.equal(await view.page.textContent('#ls-c-en'), 'None shared with this page');
  assert.equal(await view.page.textContent('#ls-c-remote'), 'Online Natural Voice (Premium) (en-US), Unlabelled voice (en-GB)');
  assert.equal(await view.page.textContent('#ls-c-heard'), 'Not tried yet. Tap Listen.', 'Staying silent by choice is not reported as a voice failure');
  assert.deepEqual(view.problems, []);
  await view.context.close();
  note('Only online or unlabelled voices: the page stays silent and hands them nothing');
}

// 7. Voices that arrive late: silent at first, then the on-device voice is used.
{
  const view = await open('late');
  await view.page.goto(piece('stress-pfc'), {waitUntil: 'domcontentloaded'});
  await view.page.click('#ls-toggle');
  await sleep(80);
  assert.match(await view.page.textContent('#ls-note'), /no on-device English voice/);
  assert.deepEqual(await view.page.evaluate(() => window.__spoken), []);
  await view.page.evaluate(() => window.__arrive());
  await until(view.page, async () => (await view.page.evaluate(() => window.__spoken.length)) >= 1, 8000, 'speech once the voice arrived');
  assert.ok(await view.page.isHidden('#ls-note'), 'The note clears when an on-device voice arrives');
  assert.deepEqual(view.problems, []);
  await view.context.close();
  note('Late voices: silent until an on-device voice arrives, then spoken');
}

// 8. Refusals. Only what the register holds for this script may be spoken, and scripture never.
{
  const view = await open('speaks');
  await view.page.goto(fixture('scripture-guard'), {waitUntil: 'networkidle'});
  await view.page.click('#ls-toggle');
  const seen = new Set();
  const end = Date.now() + 70000;
  while (Date.now() < end && (await status(view.page)) !== 'Finished') { seen.add(await status(view.page)); await sleep(80); }
  assert.equal(await status(view.page), 'Finished');
  assert.ok(seen.has('The voice is silent here') && seen.has('Not in the approved script, so not spoken'), 'The page says why it is silent');
  assert.deepEqual((await view.page.evaluate(() => window.__spoken)).map(s => s.text), ['This sentence may be spoken.', 'This sentence may be spoken too.'], 'Only the two approved, ordinary sentences reached the voice');
  const refused = await view.page.$$eval('[data-refused]', els => Object.fromEntries(els.map(e => [e.id, e.getAttribute('data-refused')])));
  assert.deepEqual(refused, {'guard-gurmukhi': 'silent', 'guard-marked': 'silent', 'guard-declared': 'silent', 'guard-changed': 'unknown', 'guard-unknown': 'unknown', 'guard-unnumbered': 'unknown', 'guard-borrowed': 'unknown'});
  assert.deepEqual(view.problems, []);
  await view.context.close();
  note('Refused and shown in silence: Gurmukhi script and a block marked as Gurbani even though a script held them, a declared silent block, a sentence changed on the page, an unknown line number, an unnumbered sentence, and a sentence borrowing an approved number');
}
for (const name of ['unknown-script', 'stale-version', 'no-register']) {
  const view = await open('speaks');
  await view.page.goto(fixture(name), {waitUntil: 'networkidle'});
  assert.match(await view.page.textContent('#ls-note'), /does not name a narration script this room may speak, so the voice stays silent/);
  await view.page.click('#ls-toggle');
  await until(view.page, async () => (await status(view.page)) === 'Finished', 15000, name + ' to finish silently');
  assert.deepEqual(await view.page.evaluate(() => window.__spoken), [], name + ': the voice was never used');
  assert.deepEqual(view.problems, []);
  await view.context.close();
}
note('A page naming an unknown script, another version, or loading no register at all: the voice is never used');

// 9. Reduced motion, and scripts refused by the browser.
{
  const calm = await open('speaks', {width: 390, height: 844}, {reducedMotion: 'reduce'});
  await calm.page.goto(piece('allostatic-load'), {waitUntil: 'networkidle'});
  await calm.page.click('#ls-toggle');
  await sleep(60);
  assert.equal(await calm.page.$eval('#ls-light', e => getComputedStyle(e).animationName), 'none', 'The light does not pulse when reduced motion is asked for');
  assert.equal(await calm.page.textContent('#ls-toggle-bar'), 'Pause');
  await calm.context.close();
  const view = await open(null, {width: 390, height: 844}, {javaScriptEnabled: false});
  await view.page.goto(piece('creativity-art'), {waitUntil: 'networkidle'});
  assert.ok(await view.page.isVisible('.ls-needs-script'), 'The page says listening needs scripts');
  assert.ok(await view.page.isHidden('.ls-bar'), 'The dead transport bar is not shown');
  assert.ok((await view.page.$$('.ls-line')).length > 10 && await view.page.isVisible('.ls-line >> nth=0'), 'The words can still be read');
  await view.context.close();
  note('Reduced motion: the light does not pulse. Without scripts: every sentence is readable and the page says why Listen does nothing');
}

await browser.close();
server.close();
assert.ok(served.every(rel => rel.startsWith('psychology/') || rel.startsWith('tests/fixtures/mind-listening/')), 'Only room files and the fixtures were requested');
receipt.status = 'PASS';
await fs.writeFile(path.join(out, 'receipt.json'), JSON.stringify(receipt, null, 2) + '\n');
console.log(JSON.stringify({status: 'PASS', checks: receipt.checks.length}));
