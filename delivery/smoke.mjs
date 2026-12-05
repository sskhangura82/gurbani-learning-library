// Smoke-test a built preview before it is delivered.
//
// Serves the built folder through Cloudflare's own local runtime with the same
// worker.mjs and wrangler.jsonc that production uses, then checks in a phone-sized
// browser that:
//   - pages and folder addresses answer exactly as they did on GitHub Pages;
//   - the library's offline worker stores every file it expects, hash-checked;
//   - reading still works with the network switched off;
//   - any pieces "added on top" open.
// This is an emulated phone on a build machine. It is not a physical iPhone test.
//
//   node delivery/smoke.mjs --site _site
import {spawn} from 'node:child_process';
import {createRequire} from 'node:module';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const {chromium} = createRequire(import.meta.url)('playwright');
const args = Object.fromEntries(process.argv.slice(2).reduce((pairs, value, index, all) =>
  value.startsWith('--') ? [...pairs, [value.slice(2), all[index + 1]]] : pairs, []));
const site = path.resolve(args.site || '_site');
const port = Number(args.port || 8788);
const base = `http://127.0.0.1:${port}`;
const receipt = JSON.parse(await fs.readFile(path.join(site, 'delivery-receipt.json'), 'utf8'));
const lanes = JSON.parse(await fs.readFile(path.join(here, 'lanes.json'), 'utf8')).lanes;
const lane = lanes.find(item => item.alias === receipt.lane);
if (!lane) throw new Error('The receipt names a lane that is not in delivery/lanes.json: ' + receipt.lane);

const checks = [];
const check = (name, pass, detail = '') => checks.push({name, pass: Boolean(pass), detail: String(detail).slice(0, 300)});
const wranglerBin = (process.env.WRANGLER_BIN || 'npx --no-install wrangler').split(' ');
const server = spawn(wranglerBin[0], [...wranglerBin.slice(1), 'dev', '--config', path.join(here, 'wrangler.jsonc'),
  '--assets', site, '--port', String(port), '--inspector-port', String(port + 1000), '--ip', '127.0.0.1', '--local'],
  {env: {...process.env, WRANGLER_SEND_METRICS: 'false', CI: '1'}, stdio: ['ignore', 'pipe', 'pipe'], detached: true});
let serverLog = '';
server.stdout.on('data', chunk => { serverLog += chunk; });
server.stderr.on('data', chunk => { serverLog += chunk; });
const stopServer = () => { try { process.kill(-server.pid, 'SIGTERM'); } catch {} };
const answer = async (address, options = {}) => fetch(base + address, {redirect: 'manual', ...options});

let status = 'FAIL', browser, worker = null, expectedFiles = null, installSeconds = null;
try {
  for (let attempt = 0; ; attempt++) {
    try { if ((await answer('/delivery-receipt.json')).ok) break; } catch {}
    if (attempt > 80) throw new Error('The local server did not start.\n' + serverLog.slice(-1500));
    await new Promise(resolve => setTimeout(resolve, 500));
  }
  // 1. Addresses behave as they did on GitHub Pages.
  const entry = lane.smoke.entry;
  const page200 = await answer('/' + entry);
  check('a page answers at its exact address, with no redirect', page200.status === 200, `${entry} -> ${page200.status}`);
  const root = await answer('/'), index = await answer('/index.html');
  check('the root address shows index.html', root.status === 200 && index.status === 200 &&
    Buffer.from(await root.arrayBuffer()).equals(Buffer.from(await index.arrayBuffer())), `${root.status}/${index.status}`);
  check('a missing page answers 404', (await answer('/no-such-page.html')).status === 404);
  check('previews tell search engines not to index them',
    /noindex/.test(page200.headers.get('x-robots-tag') || ''), page200.headers.get('x-robots-tag'));
  check('pages are re-checked for updates on every visit',
    /max-age=0|no-cache/.test(page200.headers.get('cache-control') || ''), page200.headers.get('cache-control'));

  // 2. A phone-sized browser installs the offline copy.
  browser = await chromium.launch();
  const context = await browser.newContext({viewport: {width: 393, height: 852}, deviceScaleFactor: 2, isMobile: true, hasTouch: true});
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(String(error).slice(0, 160)));
  const first = await page.goto(`${base}/${entry}`, {waitUntil: 'load'});
  check('the entrance opens', first.status() === 200, first.status());
  // The library registers its offline worker only on https. On this local address
  // the test registers the very same sw.js, so the same worker is exercised.
  await page.evaluate(async () => { if (location.protocol !== 'https:') await navigator.serviceWorker.register('./sw.js', {updateViaCache: 'none'}); });
  expectedFiles = await page.evaluate(async () => {
    const text = await (await fetch('./sw.js', {cache: 'no-store'})).text();
    const found = text.match(/const EXPECTED=(\{[^\n]+\});/);
    return found ? Object.keys(JSON.parse(found[1])).length : -1;
  });
  const started = Date.now();
  while (Date.now() - started < 180000) {
    worker = await page.evaluate(async () => {
      const registration = await navigator.serviceWorker.getRegistration();
      if (!registration) return {registered: false};
      let stored = 0;
      for (const key of await caches.keys()) stored += (await (await caches.open(key)).keys()).length;
      return {registered: true, active: Boolean(registration.active), installing: Boolean(registration.installing), stored};
    });
    if (worker.active && !worker.installing && worker.stored > 0) break;
    await new Promise(resolve => setTimeout(resolve, 1500));
  }
  installSeconds = Math.round((Date.now() - started) / 100) / 10;
  check('the offline worker is installed', worker?.active, JSON.stringify(worker));
  check('every file the worker expects is stored', worker?.stored === expectedFiles, `${worker?.stored} of ${expectedFiles}`);

  // 3. Pieces added on top open (they need a connection, so check before going offline).
  for (const overlay of receipt.overlays) {
    const shown = await page.goto(`${base}/${overlay.open}`, {waitUntil: 'load'});
    const words = await page.evaluate(() => document.body.innerText.split(/\s+/).length);
    check(`added on top: ${overlay.title}`, shown.status() === 200 && words > 20, `${overlay.open}: ${shown.status()}, ${words} words`);
  }
  if (receipt.overlays.length) {
    const shown = await page.goto(`${base}/preview-additions.html`, {waitUntil: 'load'});
    check('the "what is in this preview" page opens', shown.status() === 200);
  }

  // 3b. Listen Along loads under its integrity pin; if the YouTube key was put in, the served bundle has it.
  if ((await answer('/listen/index.html')).status === 200) {
    const blocked = [];
    const watch = message => { if (message.type() === 'error' && /integrity|digest/i.test(message.text())) blocked.push(message.text().slice(0, 120)); };
    page.on('console', watch);
    const shown = await page.goto(`${base}/listen/index.html`, {waitUntil: 'load'});
    await page.waitForTimeout(500);
    page.off('console', watch);
    check('Listen Along opens and its script passes its integrity pin', shown.status() === 200 && blocked.length === 0, blocked.join(' | '));
    if (receipt.youtube?.youtubeProviderKeyConfigured) {
      const bundle = await (await answer('/collections/source-reader/read-along.bundle.mjs')).text();
      check('the YouTube check is switched on in the served bundle', !bundle.includes('YOUTUBE_DATA_API_KEY = ""') && /YOUTUBE_DATA_API_KEY = "AIza/.test(bundle));
    }
  }
  // 3c. The newest Daily Hukamnama opens, which means the reader accepted its signature and its source.
  if (receipt.dailyHukamnama?.latest) {
    const date = receipt.dailyHukamnama.latest;
    await page.goto(`${base}/hukamnama/index.html?date=${date}`, {waitUntil: 'load'});
    let line = '';
    try {
      await page.waitForFunction(() => /Development preview/.test(document.getElementById('status')?.textContent || ''), null, {timeout: 20000});
      line = await page.locator('#status').textContent();
    } catch { line = (await page.locator('#status').textContent().catch(() => '')) || 'no status line'; }
    const lines = await page.evaluate(() => document.querySelectorAll('[data-line-id], .gurmukhi, [lang="pa"]').length);
    check(`Daily Hukamnama for ${date} opens with its source checked`, /Development preview/.test(line), line.slice(0, 140) + ` (${lines} text elements)`);
    const listed = await (await answer('/hukamnama-archive-index.json')).json().catch(() => null);
    check('the preview lists every Daily Hukamnama it serves', listed && Object.keys(listed).length === receipt.dailyHukamnama.readings &&
      Object.keys(listed).sort().at(-1) === date, JSON.stringify(listed && Object.keys(listed).slice(-3)));
    if (receipt.dailyHukamnama.todayAvailable === false)
      console.error(`Note: today's reading (${receipt.dailyHukamnama.today} in Amritsar) is not in this preview.`);
  }

  // 4. Reading continues with the network off.
  await page.goto(`${base}/${entry}`, {waitUntil: 'load'});
  await context.setOffline(true);
  for (const name of lane.smoke.offline) {
    try {
      const shown = await page.goto(`${base}/${name}`, {waitUntil: 'load', timeout: 20000});
      const words = await page.evaluate(() => document.body.innerText.split(/\s+/).length);
      check(`offline: ${name}`, shown && shown.status() === 200 && words > 20, `${shown?.status()}, ${words} words`);
    } catch (error) {
      check(`offline: ${name}`, false, String(error).split('\n')[0]);
    }
  }
  check('no page reported a script error', errors.length === 0, errors.slice(0, 3).join(' | '));
  status = checks.every(item => item.pass) ? 'PASS' : 'FAIL';
} catch (error) {
  check('the smoke test ran to the end', false, String(error).slice(0, 300));
} finally {
  await browser?.close().catch(() => {});
  stopServer();
}
const result = {status, lane: receipt.lane, commit: receipt.commit, environment: 'Chromium, 393x852 emulated phone, local Cloudflare runtime; not a physical iPhone',
  expectedFiles, worker, installSeconds, passed: checks.filter(item => item.pass).length, checks};
await fs.writeFile(path.join(path.dirname(site), 'delivery-smoke.json'), JSON.stringify(result, null, 1) + '\n');
console.log(JSON.stringify(result, null, 1));
if (process.env.GITHUB_STEP_SUMMARY) {
  await fs.appendFile(process.env.GITHUB_STEP_SUMMARY, `### ${receipt.title}: smoke test ${status}\n\n` +
    checks.map(item => `- ${item.pass ? 'PASS' : 'FAIL'} · ${item.name}${item.pass ? '' : ' · ' + item.detail}`).join('\n') + '\n\n');
}
process.exit(status === 'PASS' ? 0 : 1);
