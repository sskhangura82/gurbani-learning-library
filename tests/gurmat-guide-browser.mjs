// Actual reading/navigation, bilingual layout, privacy and candidate offline use.
// Fresh desktop Chromium contexts only; no owner browser profile or personal data.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {GURMAT, GURMAT_PAGES, GURMAT_STEMS} from '../tools/learning-modules.mjs';

const require = createRequire(import.meta.url);
let playwright;
try { playwright = require('playwright'); }
catch (error) {
  if (!process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES) throw error;
  playwright = require(path.join(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES, 'playwright'));
}
const root = path.resolve(fileURLToPath(new URL('../', import.meta.url)));
const started = new Date().toISOString();
const out = path.join(root, 'evidence/gurmat-guide/browser', started.replace(/[:.]/g, '-'));
await fs.mkdir(out, {recursive:true});
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const git = (...args) => execFileSync('git', args, {cwd:root, encoding:'utf8', maxBuffer:16*1024*1024}).trim();
const report = {
  schema:'glp.gurmat-guide.browser.v1', status:'RUNNING', started,
  gitHead:git('rev-parse','HEAD'), workingTreeChanges:git('status','--porcelain').split('\n').filter(Boolean),
  checks:[], pages:GURMAT_PAGES.length, runtimeSha256:{}, screenshots:[],
  limits:[
    'Fresh desktop Chromium at simulated sizes; no physical iPhone, Safari or screen-reader speech acceptance is claimed.',
    'Navigation and layout tests do not establish qualified Sikh/Punjabi review, printed source collation or release approval.',
    'Guide pages and their stylesheet are tested offline. Full SGGS source chunks remain on demand and are not claimed available offline.',
  ],
};
for (const name of [...GURMAT.runtime, 'index.html', 'tools/preview/guide.template', 'sw.js'])
  report.runtimeSha256[name] = sha(await fs.readFile(path.join(root,name)));

const sources = JSON.parse(await fs.readFile(path.join(root,'gurmat/content/sources.json'),'utf8'));
const bySource = new Map(sources.records.map(record => [record.id,record]));
const words = JSON.parse(await fs.readFile(path.join(root,'gurmat/content/words-in-context.json'),'utf8'));
const byWord = new Map(words.words.map(word => [word.id,word]));
const manifestBytes = await fs.readFile(path.join(root,sources.sourceBinding.manifestPath));
assert.equal(manifestBytes.length,sources.sourceBinding.bytes);
assert.equal(sha(manifestBytes),sources.sourceBinding.sha256);
const manifest = JSON.parse(manifestBytes);
const units = new Map();
const unitFor = async record => {
  if (units.has(record.unitId)) return units.get(record.unitId);
  const descriptor = manifest.units.find(unit => unit.id === record.unitId);
  assert.ok(descriptor,'Known canonical source unit');
  const chunk = manifest.chunks.find(value => value.id === descriptor.chunkId);
  const bytes = await fs.readFile(path.join(root,'collections/source-data/sggs',chunk.path));
  assert.equal(bytes.length,chunk.bytes); assert.equal(sha(bytes),chunk.sha256);
  const unit = JSON.parse(bytes).units.find(value => value.id === record.unitId);
  assert.ok(unit); assert.equal(sha(JSON.stringify(unit)),record.unitSha256);
  units.set(record.unitId,unit);
  return unit;
};

const mime = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'};
const server = http.createServer(async (req,res) => {
  try {
    const url = new URL(req.url,'http://localhost');
    let name = decodeURIComponent(url.pathname).slice(1);
    if (!name || name.endsWith('/')) name += 'index.html';
    const target = path.resolve(root,name);
    assert.ok(target.startsWith(root + path.sep),'Static server path stays inside fixture');
    // Read first: a missing file must not try to send headers twice.
    const bytes = await fs.readFile(target);
    res.writeHead(200,{'Content-Type':mime[path.extname(target)] || 'application/octet-stream','Cache-Control':'no-store'});
    res.end(bytes);
  } catch { res.writeHead(404).end('Not found'); }
});
await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
const base = 'http://127.0.0.1:' + server.address().port + '/';
let browser, context;
const errors=[], external=[], failures=[];
const check = async (name,fn) => {
  await fn(); report.checks.push({name,status:'PASS'}); console.log('PASS ' + name);
};
try {
  browser = await playwright.chromium.launch({headless:true,
    ...(process.env.PLAYWRIGHT_EXECUTABLE_PATH ? {executablePath:process.env.PLAYWRIGHT_EXECUTABLE_PATH} : {})});
  report.browser = browser.version();
  context = await browser.newContext({viewport:{width:390,height:844},colorScheme:'dark',reducedMotion:'reduce',serviceWorkers:'block'});
  await context.addInitScript(() => {
    window.__gurmatPrivacy = {storage:0,fetch:0,indexedDB:0,beacon:0};
    for (const name of ['getItem','setItem','removeItem','clear','key']) {
      const original = Storage.prototype[name];
      Storage.prototype[name] = function(...args) { window.__gurmatPrivacy.storage++; return original.apply(this,args); };
    }
    const fetch = window.fetch, open = indexedDB.open, beacon = navigator.sendBeacon;
    window.fetch = function(...args) { window.__gurmatPrivacy.fetch++; return fetch.apply(this,args); };
    indexedDB.open = function(...args) { window.__gurmatPrivacy.indexedDB++; return open.apply(this,args); };
    navigator.sendBeacon = function(...args) { window.__gurmatPrivacy.beacon++; return beacon.apply(this,args); };
  });
  const page = await context.newPage();
  page.on('pageerror',error => errors.push(error.message));
  page.on('request',request => { if (!request.url().startsWith(base)) external.push(request.url()); });
  page.on('response',response => { if (response.status() >= 400) failures.push(response.status() + ' ' + response.url()); });
  const go = async route => { const response=await page.goto(base+route); assert.equal(response.status(),200,route); };
  const audit = async () => {
    assert.equal(await page.locator('script,iframe,form,input,textarea,audio,video,object,embed').count(),0,'Guide has no executable, embed or personal-data input');
    assert.deepEqual(await page.evaluate(() => window.__gurmatPrivacy),{storage:0,fetch:0,indexedDB:0,beacon:0});
    assert.deepEqual(await context.cookies(),[]);
  };
  const reflow = async label => {
    const layout = await page.evaluate(() => ({width:innerWidth,scroll:document.documentElement.scrollWidth,h1:document.querySelectorAll('#main h1').length,main:document.querySelectorAll('main').length}));
    assert.ok(layout.scroll <= layout.width + 1,label+' horizontal overflow');
    assert.equal(layout.h1,1,label+' one main heading'); assert.equal(layout.main,1,label+' one main landmark');
  };

  await check('Today reaches the guide, a complete lesson and its exact original source passage',async () => {
    await go('index.html?view=today');
    await page.locator('a[href="gurmat/index.html"]').click();
    assert.ok(page.url().endsWith('/gurmat/index.html'));
    assert.equal(await page.locator('#study-path').count(),1);
    assert.equal(await page.locator('#daily-door').count(),1);
    await audit();
    await page.locator('#study-path a[href="mind-and-haumai.html"]').first().click();
    assert.equal(await page.locator('body').getAttribute('data-guide-page'),'mind-and-haumai');
    for (const id of ['practice','check']) assert.equal(await page.locator('#'+id).count(),1);
    await audit();
    const record=bySource.get('haumai'); assert.ok(record);
    const link=page.locator('a[data-source-id="haumai"]').first();
    const route=new URL(await link.getAttribute('href'),page.url());
    assert.equal(route.pathname,'/collections/sggs/index.html');
    assert.equal(route.searchParams.get('page'),String(record.page));
    assert.equal(route.searchParams.get('unit'),record.unitId);
    assert.equal(route.searchParams.get('line'),record.lineId);
    const unit=await unitFor(record);
    await link.click();
    await page.waitForSelector('html[data-source-state="ready"]');
    const original=page.locator('[data-group-id="'+record.unitId+'"] [data-source-line-id]');
    assert.deepEqual(await original.evaluateAll(nodes => nodes.map(node => ({id:node.dataset.sourceLineId,text:node.textContent,page:Number(node.dataset.sourcePage)}))),
      unit.lines.map(line => ({id:line.id,text:line.text,page:line.page})), 'Complete canonical group reaches the reader unchanged');
    assert.equal(await page.evaluate(() => document.activeElement?.dataset.sourceLineId),record.lineId,'Exact cited source line receives focus');
    await page.goBack();
    await page.waitForSelector('body[data-guide-page="mind-and-haumai"]');
    await audit();
    report.canonicalPassage={sourceId:record.id,unitId:record.unitId,lineId:record.lineId,lines:unit.lines.length};
  });

  await check('Each English page switches to its corresponding Punjabi page and back',async () => {
    for (const stem of GURMAT_STEMS) {
      await go('gurmat/'+stem+'.html');
      const before=await page.locator('h1').innerText();
      await page.locator('nav[aria-label="Language"] a[href="'+stem+'-pa.html"]').click();
      assert.equal(new URL(page.url()).pathname,'/gurmat/'+stem+'-pa.html');
      assert.match(await page.locator('html').getAttribute('lang'),/^pa(?:-|$)/);
      assert.notEqual(await page.locator('h1').innerText(),before);
      assert.match(await page.locator('#main').innerText(),/[\u0A00-\u0A7F]/);
      await audit();
      await page.locator('nav[aria-label="Language"] a[href="'+stem+'.html"]').click();
      assert.equal(await page.locator('html').getAttribute('lang'),'en');
      assert.equal(await page.locator('h1').innerText(),before);
      await audit();
    }
  });

  await check('Understanding checks and word context open with the keyboard',async () => {
    await go('gurmat/mind-and-haumai.html');
    const answer=page.locator('#check details').first();
    await answer.locator('summary').focus(); await page.keyboard.press('Enter');
    assert.notEqual(await answer.getAttribute('open'),null);
    assert.ok((await answer.innerText()).length>100);
    await page.keyboard.press('Space'); assert.equal(await answer.getAttribute('open'),null);
    await page.locator('a[href="#main"]').first().focus();
    assert.notEqual(await page.locator('a[href="#main"]').first().evaluate(el => getComputedStyle(el).outlineStyle),'none');
    await go('gurmat/words-in-context.html');
    const word=page.locator('[id^="word-"] details').first();
    assert.ok(await page.locator('[id^="word-"]').count()>0);
    await word.locator('summary').focus(); await page.keyboard.press('Enter');
    assert.notEqual(await word.getAttribute('open'),null);
    assert.ok((await word.innerText()).length>40);
    await audit();
  });

  await check('All twenty pages reflow across four widths and both appearances with visible draft status',async () => {
    for (const colorScheme of ['dark','light']) for (const width of [320,390,768,1280]) {
      await page.emulateMedia({colorScheme}); await page.setViewportSize({width,height:900});
      for (const route of GURMAT_PAGES) {
        await go(route); await reflow(route+' '+width+' '+colorScheme);
        assert.match(await page.locator('footer').innerText(),/draft|ਡ੍ਰਾਫਟ|ਸਮੀਖਿਆ/i,route+' editorial status');
        await audit();
      }
    }
    await page.setViewportSize({width:390,height:844});
    for (const route of GURMAT_PAGES) {
      await go(route);
      await page.evaluate(() => { document.documentElement.style.fontSize=(parseFloat(getComputedStyle(document.documentElement).fontSize)*2)+'px'; });
      await reflow(route+' 200% text'); await audit();
    }
    report.layoutCases=GURMAT_PAGES.length*8;
    report.largeTextPages=GURMAT_PAGES.length;
  });

  await check('All guide links reach delivered local destinations and citations retain exact passage identities',async () => {
    const targets=new Set(), citationRoutes=new Set();
    for (const route of GURMAT_PAGES) {
      await go(route);
      for (const href of await page.locator('a[href]').evaluateAll(nodes => nodes.map(node => node.href)))
        if (href.startsWith(base)) targets.add(href);
      for (const item of await page.locator('a[data-source-id]').evaluateAll(nodes => nodes.map(node => ({
        id:node.dataset.sourceId,href:node.href,vocabularyLine:node.dataset.vocabularyLine || null,
        wordId:node.closest('[id^="word-"]')?.id.slice(5) || null,
        original:node.closest('[id^="word-"]')?.querySelector('blockquote.original')?.textContent || null,
      })))) {
        const record=bySource.get(item.id); assert.ok(record,route+' known source record '+item.id);
        let lineId=record.lineId, sourcePage=record.page;
        if (item.vocabularyLine) {
          const word=byWord.get(item.wordId); assert.ok(word,route+' declared vocabulary card');
          assert.equal(word.sourceId,record.id); assert.equal(word.lineId,item.vocabularyLine);
          const unit=await unitFor(record), line=unit.lines.find(value => value.id===word.lineId);
          assert.ok(line,route+' vocabulary line belongs to the complete source unit');
          assert.ok(line.text.match(/[\u0a00-\u0a7f]+/gu).includes(word.form),route+' word is an exact original token');
          assert.equal(item.original,line.text,route+' displayed vocabulary quotation preserves exact source text');
          lineId=line.id; sourcePage=line.page;
        } else assert.equal(item.wordId,null,'Vocabulary cards must declare their own line identity');
        const url=new URL(item.href);
        assert.equal(url.pathname,'/collections/sggs/index.html');
        assert.equal(url.searchParams.get('page'),String(sourcePage));
        assert.equal(url.searchParams.get('unit'),record.unitId);
        assert.equal(url.searchParams.get('line'),lineId);
        citationRoutes.add(item.href);
      }
    }
    for (const href of targets) {
      const url=new URL(href), response=await context.request.get(url.href.split('#')[0]);
      assert.equal(response.status(),200,href);
      if (url.hash) {
        const anchor=decodeURIComponent(url.hash.slice(1));
        assert.ok((await response.text()).includes('id="'+anchor+'"'),href+' existing static anchor');
      }
    }
    for (const language of ['','-pa']) {
      await go('gurmat/sources'+language+'.html');
      for (const record of sources.records) assert.equal(await page.locator('[id="'+record.id+'"]').count(),1,'Source card '+record.id);
    }
    report.internalDestinations=targets.size; report.canonicalCitationRoutes=citationRoutes.size;
  });

  await check('The guide and native disclosures remain readable with JavaScript disabled',async () => {
    const noJs=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:844},serviceWorkers:'block'});
    try {
      const p=await noJs.newPage(); await p.goto(base+'gurmat/five-thieves.html');
      assert.ok((await p.locator('#main').innerText()).length>1500);
      await p.locator('#check details summary').first().click();
      assert.notEqual(await p.locator('#check details').first().getAttribute('open'),null);
      await p.locator('nav[aria-label="Language"] a[href="five-thieves-pa.html"]').click();
      assert.match(await p.locator('#main').innerText(),/[\u0A00-\u0A7F]/);
      assert.equal(await p.locator('script').count(),0);
    } finally { await noJs.close(); }
  });

  await check('The candidate worker serves both guide languages and World Wisdom navigation offline',async () => {
    const offline=await browser.newContext({viewport:{width:390,height:844},colorScheme:'dark'});
    try {
      const p=await offline.newPage(); await p.goto(base+'psychology/index.html');
      await p.evaluate(async () => { await navigator.serviceWorker.register('/sw.js'); await navigator.serviceWorker.ready; });
      await p.waitForFunction(() => Boolean(navigator.serviceWorker.controller),{},{timeout:120000});
      await offline.setOffline(true);
      for (const route of ['gurmat/daily-path.html','gurmat/daily-path-pa.html']) {
        const response=await p.goto(base+route); assert.equal(response.status(),200);
        assert.equal(await p.locator('#main h1').count(),1);
        assert.ok(await p.evaluate(() => [...document.styleSheets].some(sheet => sheet.href?.endsWith('/gurmat/gurmat.css') && sheet.cssRules.length>0)),'Actual guide stylesheet is available offline');
      }
      const home=await p.goto(base+'index.html?view=today');
      assert.equal(home.status(),200,'The main home is cached');
      const card=p.locator('#world-wisdom-card');
      await card.waitFor({state:'visible'});
      assert.equal(await card.getAttribute('href'),'wisdom/index.html');
      await card.click();
      await p.waitForURL(url=>url.pathname==='/wisdom/index.html');
      assert.match(await p.locator('h1').innerText(),/World Wisdom/i);
      assert.ok(await p.evaluate(() => [...document.styleSheets].some(sheet => sheet.href?.endsWith('/wisdom/wisdom.css') && sheet.cssRules.length>0)),'Actual World Wisdom stylesheet is available offline');
      const cacheKeys=await p.evaluate(() => caches.keys());
      const keys=await p.evaluate(async names => {
        const all=[]; for (const name of names) for (const request of await (await caches.open(name)).keys()) all.push(new URL(request.url).pathname); return all;
      },cacheKeys);
      assert.equal(keys.some(name => name.startsWith('/collections/source-data/')),false,'No full-corpus offline promise or corpus cache widening');
      assert.equal(keys.some(name => name.startsWith('/gurmat/content/')),false,'Authoring JSON is outside the offline runtime');
      assert.equal(keys.some(name => name.startsWith('/wisdom/registry/')||name.startsWith('/wisdom/content/')),false,'World Wisdom authoring inputs are outside the offline runtime');
    } finally { await offline.close(); }
  });

  const shots=[
    ['index-phone-light.png','gurmat/index.html',390,'light'],
    ['haumai-phone-dark.png','gurmat/mind-and-haumai.html',390,'dark'],
    ['punjabi-phone-dark.png','gurmat/mind-and-haumai-pa.html',390,'dark'],
    ['index-desktop-light.png','gurmat/index.html',1280,'light'],
  ];
  for (const [name,route,width,colorScheme] of shots) {
    await page.setViewportSize({width,height:900}); await page.emulateMedia({colorScheme}); await go(route);
    await page.screenshot({path:path.join(out,name),fullPage:true});
    report.screenshots.push({path:path.relative(root,path.join(out,name)),sha256:sha(await fs.readFile(path.join(out,name)))});
  }
  assert.deepEqual(errors,[],'No browser exceptions'); assert.deepEqual(external,[],'No unsolicited external requests'); assert.deepEqual(failures,[],'No failed assets');
  for (const [name,digest] of Object.entries(report.runtimeSha256)) assert.equal(sha(await fs.readFile(path.join(root,name))),digest,name+' remained unchanged throughout the run');
  report.status='PASS';
} catch (error) {
  report.status='FAIL'; report.error=error.stack; process.exitCode=1;
} finally {
  report.finished=new Date().toISOString(); report.errors=errors; report.externalRequests=external; report.failedResponses=failures;
  await fs.writeFile(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n');
  await context?.close(); await browser?.close(); await new Promise(resolve => server.close(resolve));
}
console.log(JSON.stringify({status:report.status,browser:report.browser,checks:report.checks.length,report:path.relative(root,path.join(out,'report.json')),error:report.error},null,2));
