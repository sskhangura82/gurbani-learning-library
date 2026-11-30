// Opens every idea page in a phone-sized browser and uses it the way a
// reader would: change depth, open an answer, follow a number to its source,
// travel by the map. Emulation only. It does not replace a physical iPhone.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';
import {IDEAS_ROOT, IDEAS_ORDER, IDEAS_HTML} from '../tools/mind-ideas-inventory.mjs';

const root = path.resolve(fileURLToPath(new URL('../', import.meta.url)));
const out = path.join(root, 'evidence/mind-ideas/browser');
await fs.mkdir(out, {recursive: true});
const prefix = '/ideas-review/';
const mime = {'.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml'};
const served = [];
const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    // A browser asks the site root for an icon by itself. That is not a page request.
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
const receipt = {schema: 'glp.mind.ideas.browser.v1', emulation: 'Chromium, phone-sized viewport. Not a physical iPhone.', pages: {}, checks: []};
const note = (name, detail = true) => receipt.checks.push({name, detail});

async function open(viewport, colorScheme = 'dark') {
  const context = await browser.newContext({viewport, colorScheme, isMobile: viewport.width < 700, hasTouch: true, deviceScaleFactor: 2});
  await context.addInitScript(() => {
    const p = window.__ideasPrivacy = {storage: 0, fetch: 0, indexedDB: 0, beacon: 0};
    for (const name of ['getItem', 'setItem', 'removeItem', 'clear', 'key']) { const f = Storage.prototype[name]; Storage.prototype[name] = function (...a) { p.storage++; return f.apply(this, a); }; }
    const f = window.fetch; window.fetch = function (...a) { p.fetch++; return f.apply(this, a); };
    const i = indexedDB.open; indexedDB.open = function (...a) { p.indexedDB++; return i.apply(this, a); };
    const b = navigator.sendBeacon; navigator.sendBeacon = function (...a) { p.beacon++; return b.apply(this, a); };
  });
  const page = await context.newPage();
  const problems = [], outside = [];
  page.on('console', m => { if (['error', 'warning'].includes(m.type())) problems.push(m.text()); });
  page.on('pageerror', e => problems.push(String(e)));
  page.on('request', r => { if (!r.url().startsWith(base) && new URL(r.url()).pathname !== '/favicon.ico') outside.push(r.url()); });
  return {context, page, problems, outside};
}
const shown = (page, selector) => page.evaluate(s => { const e = document.querySelector(s); return !!e && getComputedStyle(e).display !== 'none'; }, selector);
const fits = page => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
const settle = page => page.waitForTimeout(900);

// 1. Every page, at phone size: loads clean, fits the screen, asks nothing of the network or the device.
const phone = await open({width: 390, height: 844});
for (const name of IDEAS_HTML) {
  const key = path.basename(name, '.html');
  const response = await phone.page.goto(base + name, {waitUntil: 'networkidle'});
  assert.equal(response.status(), 200, name);
  assert.ok(await fits(phone.page), name + ' needs no sideways scrolling at 390px');
  const privacy = await phone.page.evaluate(() => window.__ideasPrivacy);
  assert.deepEqual(privacy, {storage: 0, fetch: 0, indexedDB: 0, beacon: 0}, name + ' stores and sends nothing');
  assert.equal(await phone.page.locator('script').count(), 0, name + ' runs no script');
  const small = await phone.page.evaluate(() => [...document.querySelectorAll('.zoom a,.deeper a,.doors a,.q-link,.ideas-page summary,.top-actions a,.pager a')]
    .filter(e => e.offsetParent !== null).map(e => ({t: e.textContent.trim().slice(0, 30), h: Math.round((e.closest('.pager span') || e).getBoundingClientRect().height)})).filter(x => x.h < 44));
  assert.deepEqual(small, [], name + ' touch targets are at least 44px tall');
  const tiny = await phone.page.evaluate(() => [...document.querySelectorAll('svg.dg text')].filter(e => e.ownerSVGElement.getBoundingClientRect().width > 0)
    .map(e => parseFloat(getComputedStyle(e).fontSize) * (e.ownerSVGElement.getBoundingClientRect().width / 360)).filter(px => px < 11).length);
  assert.equal(tiny, 0, name + ' picture labels stay readable');
  receipt.pages[key] = {heightInScreens: +(await phone.page.evaluate(() => document.documentElement.scrollHeight / innerHeight)).toFixed(1)};
}
assert.deepEqual(phone.problems, [], 'No console errors or warnings');
assert.deepEqual(phone.outside, [], 'No request leaves the app');
note('14 pages load at 390px with no errors, no sideways scroll, no script, no storage, no outside request');

// 2. Depth: Glance by default, each depth lands at its start, the back button steps out.
for (const id of IDEAS_ORDER) {
  const page = phone.page;
  await page.goto(base + IDEAS_ROOT + id + '.html', {waitUntil: 'networkidle'});
  const u = '#' + id + '--understand', s = '#' + id + '--study';
  assert.ok(!(await shown(page, u)) && !(await shown(page, s)), id + ' opens at Glance');
  assert.ok(await shown(page, '.only-1'), id + ' offers the next depth');
  const anchor = await page.evaluate(() => { const f = document.querySelector('figure.dg-anchor').getBoundingClientRect(), m = [...document.querySelectorAll('h2')].find(h => h.textContent === 'In one minute').getBoundingClientRect(); return {before: f.top < m.top, screens: f.height / innerHeight}; });
  assert.ok(anchor.before, id + ' shows its picture before its summary');
  assert.ok(anchor.screens <= 1.05, id + ' anchor picture fits about one screen, got ' + anchor.screens.toFixed(2));
  receipt.pages[id].glanceScreens = +(await page.evaluate(() => document.documentElement.scrollHeight / innerHeight)).toFixed(1);
  await page.click('.deeper.only-1 a'); await settle(page);
  assert.ok(await shown(page, u) && !(await shown(page, s)), id + ' Understand adds the middle depth only');
  const landed = await page.evaluate(sel => Math.round(document.querySelector(sel).getBoundingClientRect().top), u);
  assert.ok(landed >= 50 && landed <= 140, id + ' lands at the start of Understand, clear of the depth bar: ' + landed);
  assert.ok(!(await shown(page, '.only-1')), id + ' hides the prompt once used');
  await page.click(u + ' .checks details >> nth=0');
  assert.ok(await page.locator(u + ' .checks details >> nth=0').evaluate(e => e.open), id + ' reveals an answer on tap');
  receipt.pages[id].understandScreens = +(await page.evaluate(() => document.documentElement.scrollHeight / innerHeight)).toFixed(1);
  await page.click('.zoom .z3'); await settle(page);
  assert.ok(await shown(page, u) && await shown(page, s), id + ' Study keeps what came before and adds the evidence');
  assert.ok(await page.evaluate(() => getComputedStyle(document.querySelector('.zoom .z3')).borderTopColor !== getComputedStyle(document.querySelector('.zoom .z1')).borderTopColor), id + ' marks the current depth');
  receipt.pages[id].studyScreens = +(await page.evaluate(() => document.documentElement.scrollHeight / innerHeight)).toFixed(1);
  await page.goBack(); await settle(page);
  assert.ok(await shown(page, u) && !(await shown(page, s)), id + ' back button steps out one depth');
  await page.click('.zoom .z1'); await settle(page);
  assert.ok(!(await shown(page, u)), id + ' returns to Glance');
}
note('8 ideas: Glance by default; Understand and Study each land at their start; back steps out one depth');

// 3. A number leads to its record; the map leads to pages; the doors work.
{
  const page = phone.page;
  await page.goto(base + IDEAS_ROOT + 'recovery.html#recovery--study', {waitUntil: 'networkidle'});
  assert.ok(await shown(page, '#recovery--study'), 'A depth can be opened directly by its address');
  await page.click('#recovery--ev-fix-the-work summary');
  await page.click('#recovery--ev-fix-the-work a.fact >> nth=0');
  await page.waitForURL(/evidence\.html#evidence--fact-panagioti-scope$/); await page.waitForLoadState('networkidle'); await page.waitForTimeout(2500);
  const record = await page.evaluate(() => { const r = document.querySelector(':target').getBoundingClientRect(); return {top: Math.round(r.top), screen: innerHeight}; });
  assert.ok(record.top >= 0 && record.top < record.screen, 'The number record is on screen: ' + JSON.stringify(record));
  await page.goto(base + IDEAS_ROOT + 'map.html', {waitUntil: 'networkidle'});
  assert.equal(await page.locator('svg.dg a.dg-link').count(), 9, 'Nine boxes on the map are links');
  await page.click('svg.dg a.dg-link >> nth=5'); await settle(page);
  assert.ok(page.url().endsWith('burnout.html'), 'A map box opens its page');
  await page.goto(base + IDEAS_ROOT + 'index.html', {waitUntil: 'networkidle'});
  assert.equal(await page.locator('.doors a').count(), 4, 'Four doors');
  await page.click('.doors a >> nth=1'); await settle(page);
  assert.ok(page.url().endsWith('questions.html'));
  await page.click('.questions .q-link >> nth=0'); await settle(page);
  assert.ok(page.url().endsWith('stress-response.html'));
  note('A number opens its source record; map boxes, doors and questions all lead to idea pages');
}

// 4. Evidence labels are told apart without colour.
{
  const page = phone.page;
  await page.goto(base + IDEAS_ROOT + 'evidence.html', {waitUntil: 'networkidle'});
  const labels = await page.evaluate(() => [...document.querySelectorAll('#evidence--labels .ev-badge')].map(e => ({text: e.textContent.trim(), mark: getComputedStyle(e, '::before').backgroundImage + '|' + getComputedStyle(e, '::before').backgroundColor + '|' + getComputedStyle(e, '::before').borderRadius})));
  assert.equal(labels.length, 5);
  assert.equal(new Set(labels.map(l => l.text)).size, 5, 'Five labels in words');
  assert.equal(new Set(labels.map(l => l.mark)).size, 5, 'Five different marks');
  note('Evidence labels differ by word and by shape, not by colour alone');
}
for (const [name, target] of [['hub', 'index.html'], ['idea-glance', 'stress-pfc.html'], ['idea-understand', 'hpa-axis.html#hpa-axis--understand'], ['idea-study', 'recovery.html#recovery--study'], ['map', 'map.html'], ['book', 'book-body-keeps-the-score.html']]) {
  await phone.page.goto(base + IDEAS_ROOT + target, {waitUntil: 'networkidle'}); await settle(phone.page);
  await phone.page.screenshot({path: path.join(out, 'phone-' + name + '.png'), scale: 'css'});
}
await phone.context.close();

// 5. Small phone, tablet, and paper.
for (const [label, viewport] of [['small phone 320px', {width: 320, height: 568}], ['tablet 820px', {width: 820, height: 1180}]]) {
  const view = await open(viewport);
  for (const name of IDEAS_HTML) {
    await view.page.goto(base + name + (IDEAS_ORDER.includes(path.basename(name, '.html')) ? '#' + path.basename(name, '.html') + '--study' : ''), {waitUntil: 'networkidle'});
    assert.ok(await fits(view.page), name + ' fits ' + label);
  }
  assert.deepEqual(view.problems, [], label);
  await view.context.close();
  note('14 pages fit ' + label + ' at full depth');
}
{
  const view = await open({width: 794, height: 1123});
  await view.page.goto(base + IDEAS_ROOT + 'allostatic-load.html', {waitUntil: 'networkidle'});
  await view.page.emulateMedia({media: 'print'});
  assert.ok(await shown(view.page, '#allostatic-load--understand') && await shown(view.page, '#allostatic-load--study'), 'Paper shows every depth');
  assert.ok(!(await shown(view.page, '.zoom')), 'Paper drops the depth bar');
  await view.context.close();
  note('Print layout shows all three depths and hides navigation');
}

// 6. Without :has(), nothing is hidden: the reader gets the whole page.
{
  const view = await open({width: 390, height: 844});
  await view.page.route('**/ideas.css', async route => {
    const css = await fs.readFile(path.join(root, IDEAS_ROOT, 'ideas.css'), 'utf8');
    await route.fulfill({contentType: 'text/css', body: css.split('\n').filter(line => !line.includes(':has(')).join('\n')});
  });
  await view.page.goto(base + IDEAS_ROOT + 'burnout.html', {waitUntil: 'networkidle'});
  assert.ok(await shown(view.page, '#burnout--understand') && await shown(view.page, '#burnout--study'), 'Older browsers show every depth');
  await view.context.close();
  note('Where :has() is unsupported, all depths are visible');
}

await browser.close();
server.close();
assert.ok(served.every(rel => rel.startsWith('psychology/')), 'Only room files were requested');
receipt.status = 'PASS';
await fs.writeFile(path.join(out, 'receipt.json'), JSON.stringify(receipt, null, 2) + '\n');
console.log(JSON.stringify({status: 'PASS', checks: receipt.checks.length, pages: Object.keys(receipt.pages).length}));
