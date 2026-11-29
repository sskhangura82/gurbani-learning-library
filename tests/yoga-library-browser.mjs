// Browser acceptance of the local bilingual wellbeing library, using synthetic state only.
// CHROMIUM_PATH may select an installed Chrome/Chromium executable. This is not physical iPhone acceptance.
import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';

const root = path.resolve(fileURLToPath(new URL('../', import.meta.url)));
const output = path.join(root, 'evidence/yoga-library-integration/browser');
const files = ['yoga-library.html', 'css/yoga-library.css', 'js/yoga-library.js', 'js/yoga-library-data.js', 'tests/yoga-library-browser.mjs'];
const report = {startedAt: new Date().toISOString(), checks: [], screenshots: [], runtimeErrors: [], failedRequests: [], externalRequests: [], inputHashes: {}, limitations: [
  'Desktop Chromium with narrow viewport emulation. No physical iPhone, Safari, VoiceOver, or clinical acceptance.',
  'Source links are verified as rendered citations; this suite does not fetch remote sources or establish their continued availability.',
  'No real reflections, saved learning, account data, or production service worker are used.'
]};
const records = (await Promise.all(['breath', 'postures', 'topics', 'sequences'].map(async name => JSON.parse(await fs.readFile(path.join(root, `practice-data/yoga-library/${name}.json`), 'utf8')).items))).flat();
const byId = new Map(records.map(record => [record.id, record]));
const mime = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.png': 'image/png'};
let browser, server, origin;
const contexts = new Set();
async function check(name, action) {
  try {await action(); report.checks.push({name, status: 'PASS'});} catch (error) {report.checks.push({name, status: 'FAIL', error: error.stack || String(error)});}
}
async function pageFor(options = {}, suffix = '') {
  const context = await browser.newContext({viewport: {width: 390, height: 844}, serviceWorkers: 'block', ...options});
  contexts.add(context);
  await context.addInitScript(() => {
    window.__yogaAudit = {storageReads: 0, storageWrites: 0, fetches: 0, beacons: 0, databaseOpens: 0};
    for (const method of ['getItem', 'key']) {const prior = Storage.prototype[method]; Storage.prototype[method] = function (...args) {window.__yogaAudit.storageReads++; return prior.apply(this, args);};}
    for (const method of ['setItem', 'removeItem', 'clear']) {const prior = Storage.prototype[method]; Storage.prototype[method] = function (...args) {window.__yogaAudit.storageWrites++; return prior.apply(this, args);};}
    const fetch = window.fetch; window.fetch = function (...args) {window.__yogaAudit.fetches++; return fetch.apply(this, args);};
    const send = Navigator.prototype.sendBeacon; if (send) Navigator.prototype.sendBeacon = function (...args) {window.__yogaAudit.beacons++; return send.apply(this, args);};
    const open = IDBFactory.prototype.open; IDBFactory.prototype.open = function (...args) {window.__yogaAudit.databaseOpens++; return open.apply(this, args);};
  });
  context.on('request', request => {if (new URL(request.url()).origin !== origin) report.externalRequests.push(request.url());});
  context.on('requestfailed', request => report.failedRequests.push({url: request.url(), failure: request.failure()?.errorText}));
  const page = await context.newPage(); page.setDefaultTimeout(9000);
  page.on('pageerror', error => report.runtimeErrors.push(error.message));
  await page.goto(origin + '/yoga-library.html' + suffix);
  await page.waitForFunction(() => !document.getElementById('library-language').disabled);
  return page;
}
async function closePage(page) {contexts.delete(page.context()); await page.context().close();}
async function noOverflow(page) {
  const dimensions = await page.evaluate(() => ({view: innerWidth, body: document.body.scrollWidth, html: document.documentElement.scrollWidth}));
  assert.ok(dimensions.body <= dimensions.view + 1 && dimensions.html <= dimensions.view + 1, JSON.stringify(dimensions));
}
async function privacy(page) {
  assert.deepEqual(await page.evaluate(() => window.__yogaAudit), {storageReads: 0, storageWrites: 0, fetches: 0, beacons: 0, databaseOpens: 0});
  assert.equal((await page.context().cookies()).length, 0);
}
async function screenshot(page, name) {
  const filename = name + '.png';
  await page.screenshot({path: path.join(output, filename), fullPage: false});
  report.screenshots.push('evidence/yoga-library-integration/browser/' + filename);
}
try {
  await fs.mkdir(output, {recursive: true});
  for (const file of files) report.inputHashes[file] = createHash('sha256').update(await fs.readFile(path.join(root, file))).digest('hex');
  server = http.createServer(async (request, response) => {
    try {
      const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
      const resolved = path.resolve(root, '.' + (pathname.endsWith('/') ? pathname + 'index.html' : pathname));
      if (!resolved.startsWith(root + path.sep)) {response.writeHead(403).end(); return;}
      response.writeHead(200, {'Content-Type': mime[path.extname(resolved)] || 'application/octet-stream', 'Cache-Control': 'no-store'});
      response.end(await fs.readFile(resolved));
    } catch {response.writeHead(404).end('Not found');}
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  origin = 'http://127.0.0.1:' + server.address().port;
  browser = await chromium.launch({headless: true, ...(process.env.CHROMIUM_PATH ? {executablePath: process.env.CHROMIUM_PATH} : {}), args: ['--no-sandbox']});
  report.browser = browser.version();
  await check('English and Punjabi, every section and expanded card remain within a 320px viewport', async () => {
    const page = await pageFor({viewport: {width: 320, height: 740}});
    for (const lang of ['en', 'pa']) {
      await page.locator('#library-language').selectOption(lang);
      assert.equal(await page.locator('html').getAttribute('lang'), lang);
      for (const section of ['breath', 'posture', 'topic', 'sequence', 'books', 'sources']) {
        await page.locator(`.tab[data-section="${section}"]`).click();
        await page.locator('.practice-card').evaluateAll(cards => cards.forEach(card => {card.open = true;}));
        await noOverflow(page);
        if (['breath', 'posture', 'topic', 'sequence'].includes(section)) assert.equal(await page.locator('.practice-card').count(), records.filter(record => record.kind === section).length);
      }
    }
    await privacy(page); await closePage(page);
  });
  await check('Cautions precede instructions; read-only cards offer no practice or guide; hold badges are explicit', async () => {
    const page = await pageFor();
    for (const kind of ['breath', 'posture']) {
      await page.locator(`.tab[data-section="${kind}"]`).click();
      for (const item of records.filter(record => record.kind === kind)) {
        const card = page.locator('#card-' + item.id);
        await card.evaluate(node => {node.open = true;});
        assert.ok((await card.locator('.caution').innerText()).includes(item.skipIf.en));
        if (item.level === 'read-only') {
          assert.equal(await card.locator('.practice-instructions, [data-guide-practice]').count(), 0);
          assert.equal(await card.locator('.read-only-notice').isVisible(), true);
        } else assert.equal(await card.evaluate(node => Boolean(node.querySelector('.caution').compareDocumentPosition(node.querySelector('.practice-instructions')) & Node.DOCUMENT_POSITION_FOLLOWING)), true);
        assert.equal(await card.locator('.holds-badge').count(), item.hasIntentionalHolds ? 1 : 0);
      }
    }
    await closePage(page);
  });
  await check('Search, empty results, category and no-intentional-holds filters work in both languages', async () => {
    const page = await pageFor();
    await page.locator('#library-search').fill('zzzzzz-synthetic-no-match');
    assert.equal(await page.locator('.practice-card').count(), 0);
    await page.locator('#clear-filters').click();
    await page.locator('#library-level').selectOption('no-holds');
    const expected = records.filter(record => record.kind === 'breath' && !record.hasIntentionalHolds && record.level !== 'read-only');
    assert.equal(await page.locator('.practice-card').count(), expected.length);
    assert.equal(await page.locator('.holds-badge').count(), 0);
    await page.locator('#clear-filters').click();
    await page.locator('#library-language').selectOption('pa');
    await page.locator('#library-search').fill(byId.get('bee-breath').name.pa);
    assert.equal(await page.locator('#card-bee-breath').count(), 1);
    await page.locator('.tab[data-section="posture"]').click();
    await page.locator('#library-group').selectOption('chair');
    assert.equal(await page.locator('.practice-card').count(), records.filter(record => record.kind === 'posture' && record.group === 'chair').length);
    await privacy(page); await closePage(page);
  });
  await check('Deep links, keyboard expansion, related entries and history navigation work', async () => {
    const page = await pageFor({}, '?lang=pa&item=bee-breath');
    assert.equal(await page.locator('#card-bee-breath').evaluate(node => node.open), true);
    await page.locator('#library-language').selectOption('en');
    assert.equal(await page.locator('#card-bee-breath').evaluate(node => node.open), true);
    const link = page.locator('#card-bee-breath .related-link').first();
    const id = new URL(await link.getAttribute('href'), origin).searchParams.get('item');
    await link.click();
    assert.equal(await page.locator('#card-' + id).evaluate(node => node.open), true);
    await page.goBack();
    assert.equal(await page.locator('#card-bee-breath').evaluate(node => node.open), true);
    await page.locator('#card-bee-breath > summary').focus();
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('#card-bee-breath').evaluate(node => node.open), false);
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('#card-bee-breath').evaluate(node => node.open), true);
    await closePage(page);
  });
  await check('Routines expose component cautions, source evidence, and linked practice navigation', async () => {
    const page = await pageFor({}, '?item=morning');
    const card = page.locator('#card-morning');
    assert.equal(await card.locator('.routine-cautions').isVisible(), true);
    assert.ok(await card.locator('.routine-cautions .caution-list li').count() >= 6);
    const step = card.locator('.routine-steps .jump-link').first();
    const id = new URL(await step.getAttribute('href'), origin).searchParams.get('item');
    await step.click();
    assert.equal(await page.locator('#card-' + id).evaluate(node => node.open), true);
    await page.goto(origin + '/yoga-library.html?item=thirumoolar');
    const research = page.locator('#card-thirumoolar .research-details').first();
    await research.locator('summary').click();
    assert.ok((await research.innerText()).includes(byId.get('thirumoolar').evidence.en));
    assert.equal(await research.locator('.scope-note').isVisible(), true);
    assert.ok(await research.locator('.source-list a[target="_blank"]').count() > 0);
    await closePage(page);
  });
  await check('Matching guide links preserve language and never add autoplay requests', async () => {
    const page = await pageFor({}, '?lang=pa');
    for (const item of records.filter(record => record.relatedPracticeId && record.level !== 'read-only')) {
      const link = page.locator('#card-' + item.id + ' [data-guide-practice]');
      assert.equal(await link.count(), 1);
      const url = new URL(await link.getAttribute('href'), origin);
      assert.equal(url.pathname, '/breathing.html');
      assert.equal(url.searchParams.get('practice'), item.relatedPracticeId);
      assert.equal(url.searchParams.get('lang'), 'pa');
      assert.deepEqual([...url.searchParams.keys()].sort(), ['lang', 'practice']);
    }
    await privacy(page); await closePage(page);
  });
  await check('Book coverage exposes pending source pages and stays navigable', async () => {
    const page = await pageFor({}, '?section=books');
    assert.equal(await page.locator('.coverage-notice').isVisible(), true);
    const pending = JSON.parse(await fs.readFile(path.join(root, 'practice-data/yoga-library/book-coverage.json'), 'utf8')).books.flatMap(book => book.topics).filter(topic => topic.status === 'pending-book-photos').length;
    assert.equal(await page.locator('.coverage-row.pending').count(), pending);
    assert.ok((await page.locator('.coverage-notice').innerText()).includes('has not yet been verified'));
    await page.locator('#library-language').selectOption('pa');
    assert.equal(await page.locator('.coverage-row.pending').count(), pending);
    await closePage(page);
  });
  await check('Invalid and malformed entry links leave the library usable', async () => {
    for (const suffix of ['?item=nonexistent-synthetic', '#card-%E0%A4%A']) {
      const page = await pageFor({}, suffix);
      assert.equal(await page.locator('.practice-card').count(), 31);
      assert.ok((await page.locator('#navigation-status').innerText()).length > 0);
      await closePage(page);
    }
  });
  await check('Desktop, phone, Punjabi and dark reduced-motion previews render', async () => {
    const desktop = await pageFor({viewport: {width: 1280, height: 900}}); await noOverflow(desktop); await screenshot(desktop, 'desktop-library'); await closePage(desktop);
    const phone = await pageFor(); await screenshot(phone, 'phone-english');
    await phone.locator('#library-language').selectOption('pa'); await noOverflow(phone); await screenshot(phone, 'phone-punjabi');
    await phone.goto(origin + '/yoga-library.html?lang=pa&item=gentle-chair'); await noOverflow(phone); await screenshot(phone, 'phone-chair-cautions'); await closePage(phone);
    const dark = await pageFor({colorScheme: 'dark', reducedMotion: 'reduce'}, '?item=bee-breath'); await noOverflow(dark); await screenshot(dark, 'phone-dark-practice'); await closePage(dark);
  });
  await check('No unexpected runtime failures or external requests', async () => {
    assert.deepEqual(report.runtimeErrors, []); assert.deepEqual(report.failedRequests, []); assert.deepEqual(report.externalRequests, []);
  });
} catch (error) {
  report.checks.push({name: 'Browser harness setup', status: 'FAIL', error: error.stack || String(error)});
} finally {
  for (const context of contexts) await context.close().catch(() => {});
  await browser?.close();
  if (server?.listening) await new Promise(resolve => server.close(resolve));
  report.finishedAt = new Date().toISOString();
  report.status = report.checks.length && report.checks.every(check => check.status === 'PASS') ? 'PASS' : 'FAIL';
  await fs.mkdir(output, {recursive: true});
  await fs.writeFile(path.join(output, 'results.json'), JSON.stringify(report, null, 2) + '\n');
  console.log(JSON.stringify({status: report.status, checks: report.checks.map(({name, status, error}) => ({name, status, error})), screenshots: report.screenshots}));
  process.exitCode = report.status === 'PASS' ? 0 : 1;
}
