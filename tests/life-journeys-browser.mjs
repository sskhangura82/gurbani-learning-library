// End-to-end reading, accessibility basics, privacy and candidate offline tests.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {JOURNEYS, JOURNEY_PAGES} from '../tools/learning-modules.mjs';

const require = createRequire(import.meta.url);
let playwright;
try { playwright = require('playwright'); }
catch (error) {
  if (!process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES) throw error;
  playwright = require(path.join(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES, 'playwright'));
}
const root = path.resolve(fileURLToPath(new URL('../', import.meta.url)));
const out = path.join(root, 'evidence/living-wisdom/browser');
await fs.mkdir(out, {recursive:true});
const mime = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'};
const server = http.createServer(async (req,res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    let name = decodeURIComponent(url.pathname).slice(1);
    if (!name || name.endsWith('/')) name += 'index.html';
    const target = path.resolve(root, name);
    assert.ok(target.startsWith(root + path.sep));
    res.setHeader('Content-Type', mime[path.extname(target)] || 'application/octet-stream');
    res.setHeader('Cache-Control','no-store');
    res.end(await fs.readFile(target));
  } catch { res.writeHead(404).end('Not found'); }
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const base = 'http://127.0.0.1:' + server.address().port + '/';
const launch = {headless:true, ...(process.env.PLAYWRIGHT_EXECUTABLE_PATH ? {executablePath:process.env.PLAYWRIGHT_EXECUTABLE_PATH}: {})};
const browser = await playwright.chromium.launch(launch);
const context = await browser.newContext({viewport:{width:390,height:844}, colorScheme:'dark', reducedMotion:'reduce'});
await context.addInitScript(() => {
  window.__journeyPrivacy = {storage:0,fetch:0,indexedDB:0,beacon:0};
  for (const name of ['getItem','setItem','removeItem','clear','key']) {
    const original = Storage.prototype[name];
    Storage.prototype[name] = function(...args) { window.__journeyPrivacy.storage++; return original.apply(this,args); };
  }
  const f = window.fetch;
  window.fetch = function(...args) { window.__journeyPrivacy.fetch++; return f.apply(this,args); };
  const i = indexedDB.open;
  indexedDB.open = function(...args) { window.__journeyPrivacy.indexedDB++; return i.apply(this,args); };
  const b = navigator.sendBeacon;
  navigator.sendBeacon = function(...args) { window.__journeyPrivacy.beacon++; return b.apply(this,args); };
});
const page = await context.newPage();
const errors=[], external=[], failures=[];
page.on('pageerror', e=>errors.push(e.message));
page.on('request', r=>{if(!r.url().startsWith(base))external.push(r.url());});
page.on('response', r=>{if(r.status()>=400)failures.push(r.status()+' '+r.url());});
const report={schema:'glp.life-journeys.browser.v1',status:'RUNNING',browser:browser.version(),checks:[],pages:JOURNEY_PAGES.length,limits:['Desktop Chromium at simulated sizes; no physical iPhone, Safari or screen-reader speech acceptance is claimed.','Technical checks do not establish independent clinical, spiritual or editorial approval.']};
const check=async(name,fn)=>{await fn();report.checks.push({name,status:'PASS'});};
const go=async(route)=>{const r=await page.goto(base+route);assert.equal(r.status(),200);};
const audit=async()=>{
  assert.deepEqual(await page.evaluate(()=>window.__journeyPrivacy),{storage:0,fetch:0,indexedDB:0,beacon:0});
  assert.deepEqual(await context.cookies(),[]);
};
try {
  await check('Existing question entrance reaches the new hub and a complete journey',async()=>{
    await go('psychology/start-anywhere/index.html');
    await page.locator('a[href="../living-wisdom/index.html"]').click();
    assert.ok(page.url().endsWith('/living-wisdom/index.html'));
    assert.equal(await page.locator('.lw-journey-card').count(),11);
    await page.locator('.lw-journey-card').first().getByRole('link',{name:/Begin this journey/}).click();
    assert.ok(page.url().endsWith('/anger-and-repair.html'));
    for(const id of ['situation','practice','check','next-time','continue','sources','scope'])assert.equal(await page.locator('#'+id).count(),1);
    await audit();
  });
  await check('Answers open and close with a keyboard and reading routes return to the library',async()=>{
    const answer=page.locator('#check details');
    await answer.locator('summary').focus();
    await page.keyboard.press('Enter');
    assert.notEqual(await answer.getAttribute('open'),null);
    assert.ok((await answer.innerText()).length>100);
    await page.keyboard.press('Space');
    assert.equal(await answer.getAttribute('open'),null);
    const link=page.locator('#continue a').first();
    const href=await link.getAttribute('href');
    await link.click();
    assert.ok(page.url().endsWith(href.replace(/^\.\.\//,'psychology/')) || page.url().includes(path.basename(href)));
    await page.goBack();
    await page.getByRole('link',{name:'← Choose another journey',exact:true}).click();
    assert.ok(page.url().endsWith('/living-wisdom/index.html'));
    await audit();
  });
  await check('Every Living Wisdom page reflows at phone, tablet and desktop sizes in light and dark',async()=>{
    for(const colorScheme of ['dark','light'])for(const width of [320,390,768,1280]) {
      await page.emulateMedia({colorScheme});
      await page.setViewportSize({width,height:900});
      for(const route of JOURNEY_PAGES) {
        await go(route);
        const result=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,h1:document.querySelectorAll('h1').length}));
        assert.ok(result.scroll<=result.width+1,route+' '+width+' '+colorScheme+' horizontal overflow');
        assert.equal(result.h1,1);
        await audit();
      }
    }
  });
  await check('Large text, focus visibility and reader landmarks remain usable',async()=>{
    await page.setViewportSize({width:390,height:844});
    await go(JOURNEYS.room+'/anger-and-repair.html');
    await page.evaluate(()=>{document.documentElement.style.fontSize='200%';});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    assert.equal(await page.locator('main').count(),1);
    await page.locator('.skip').focus();
    const style=await page.locator('.skip').evaluate(el=>({outline:getComputedStyle(el).outlineStyle,width:el.getBoundingClientRect().width}));
    assert.notEqual(style.outline,'none');
    assert.ok(style.width>0);
    await audit();
  });
  await check('Curriculum separates available adult journeys from future child lessons',async()=>{
    await go(JOURNEYS.room+'/curriculum.html');
    assert.equal(await page.locator('.lw-area').count(),12);
    assert.equal(await page.locator('.lw-pillars article').count(),5);
    assert.match(await page.locator('#life-stages').innerText(),/four guided journeys.*adults/);
    assert.ok(await page.locator('.lw-area details').count()>=12);
    await audit();
  });
  await check('Every internal destination and anchor from the new pages exists',async()=>{
    const targets=new Map();
    for(const route of JOURNEY_PAGES) {
      await go(route);
      const links=await page.locator('a[href]').evaluateAll(nodes=>nodes.map(n=>n.href));
      for(const url of links)if(url.startsWith(base))targets.set(url,true);
    }
    for(const url of targets.keys()) {
      const response=await context.request.get(url.split('#')[0]);
      assert.equal(response.status(),200,url);
      const anchor=new URL(url).hash.slice(1);
      if(anchor)assert.ok((await response.text()).includes('id="'+anchor+'"'),url+' anchor');
    }
    report.internalDestinations=targets.size;
  });
  await check('Reading and native answer disclosure work with JavaScript disabled',async()=>{
    const noJs=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:844}});
    const p=await noJs.newPage();
    await p.goto(base+JOURNEYS.room+'/learn-and-remember.html');
    await p.locator('#check summary').click();
    assert.notEqual(await p.locator('#check details').getAttribute('open'),null);
    assert.ok((await p.locator('main').innerText()).length>2500);
    await noJs.close();
  });
  await check('Candidate worker serves the new journeys and stylesheet offline',async()=>{
    const offline=await browser.newContext({viewport:{width:390,height:844}});
    const p=await offline.newPage();
    // Register from an existing same-origin page that permits its own worker.
    await p.goto(base+'psychology/index.html');
    await p.evaluate(async()=>{await navigator.serviceWorker.register('/sw.js');await navigator.serviceWorker.ready;});
    await p.waitForFunction(()=>Boolean(navigator.serviceWorker.controller),{},{timeout:120000});
    await offline.setOffline(true);
    const response=await p.goto(base+JOURNEYS.room+'/values-into-action.html');
    assert.equal(response.status(),200);
    assert.equal(await p.locator('h1').count(),1);
    const css=await p.locator('.lw-practice').evaluate(el=>getComputedStyle(el).borderTopStyle);
    assert.equal(css,'solid');
    await offline.close();
  });
  await page.emulateMedia({colorScheme:'dark'});
  await page.setViewportSize({width:390,height:844});
  await go(JOURNEYS.room+'/index.html');
  await page.screenshot({path:path.join(out,'living-wisdom-phone.png'),fullPage:true});
  await go(JOURNEYS.room+'/anger-and-repair.html');
  await page.screenshot({path:path.join(out,'anger-and-repair-phone.png'),fullPage:true});
  await page.setViewportSize({width:1280,height:900});
  await go(JOURNEYS.room+'/index.html');
  await page.screenshot({path:path.join(out,'living-wisdom-desktop.png'),fullPage:true});
  assert.deepEqual(errors,[],'No browser errors');
  assert.deepEqual(external,[],'No unsolicited external requests');
  assert.deepEqual(failures,[],'No failed page assets');
  report.status='PASS';
} catch(error) {
  report.status='FAIL';report.error=error.stack;process.exitCode=1;
} finally {
  await fs.writeFile(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n');
  await context.close();await browser.close();await new Promise(resolve=>server.close(resolve));
}
console.log(JSON.stringify(report,null,2));
