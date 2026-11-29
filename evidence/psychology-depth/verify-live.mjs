// Verify the published expansion in a new synthetic browser context.
// Usage: node evidence/psychology-depth/verify-live.mjs <tested-source-sha>
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {chromium} from 'playwright';

const sourceCommit=process.argv[2];
assert.match(sourceCommit||'',/^[a-f0-9]{40}$/,'supply the tested source commit');
const base='https://glp001-iphone-qa.github.io/glp001-iphone-test/';
const out=fileURLToPath(new URL('./',import.meta.url));
await fs.mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true});
const context=await browser.newContext({viewport:{width:390,height:844},acceptDownloads:true});
const page=await context.newPage(),errors=[];
page.on('pageerror',error=>errors.push(error.message));
const report={schema:'glp.psychology.depth-live.v1',sourceCommit,checkedAt:new Date().toISOString(),status:'RUNNING',checks:[],limits:['Fresh desktop Chromium with synthetic state; no physical Apple-device, VoiceOver, clinical or idiomatic Punjabi acceptance is claimed.']};
const check=async(name,run)=>{await run();report.checks.push({name,status:'PASS'});};
let receipt,build;
try{
 await check('Live receipt and sampled files identify the tested complete expansion',async()=>{
  const fresh='?review='+Date.now();
  const response=await context.request.get(base+'qa-verification.json'+fresh);assert.equal(response.status(),200);receipt=await response.json();
  const metadata=await context.request.get(base+'qa-build.json'+fresh);assert.equal(metadata.status(),200);build=await metadata.json();
  assert.equal(receipt.sourceCommit,sourceCommit);assert.equal(build.sourceCommit,sourceCommit);
  assert.equal(receipt.cacheAssetCount,501);assert.equal(receipt.validation.htmlPages,382);
  assert.equal(build.psychologyAddedLessons,97);assert.equal(build.psychologyStudyPaths,6);
  assert.equal(build.psychologyHtmlPages,352);report.cacheVersion=build.cacheVersion;
  const catalog=await (await context.request.get(base+'psychology/catalog.json'+fresh)).json();
  assert.equal(catalog.lessonCount,158);assert.equal(catalog.pathways.length,6);
  for(const file of ['psychology/room.js','psychology/room.css','psychology/path-aa.html','psychology/tbks-20-pa.html']){
   const actual=await context.request.get(base+file+fresh);assert.equal(actual.status(),200);
   assert.equal(createHash('sha256').update(await actual.body()).digest('hex'),receipt.publishedFilesSha256[file],file+' matches the package receipt');
  }
 });
 await check('Live entrance, expanded search and shared appearance work together',async()=>{
  await page.goto(base+'start.html');await page.waitForLoadState('load');
  assert.equal(await page.locator('.reading-collection-card:visible').count(),5);
  await page.locator('#home-theme').click();
  await page.locator('.discover-list a[href="psychology/index.html"]').click();await page.waitForLoadState('load');
  await page.waitForFunction(()=>document.querySelector('[data-theme-toggle]')?.textContent==='Night view');
  assert.equal(await page.locator('html').getAttribute('data-preview-theme'),'day');
  await page.locator('[data-search]').fill('neurofeedback');
  assert.ok(await page.locator('[data-search-row]:visible').count()>0);
  await page.locator('[data-clear-search]').click();assert.equal(await page.locator('[data-search-row]:visible').count(),158);
  await page.evaluate(()=>localStorage.setItem('glp.synthetic.preserved','Unchanged synthetic learning'));
 });
 await check('Live AA path contains every formal set and serves Concept XII',async()=>{
  await page.getByRole('link',{name:'Start with AA',exact:true}).click();await page.waitForLoadState('load');
  assert.equal(await page.locator('.path-group [data-search-row]').count(),65);
  for(const [group,prefix] of [['steps','aa-'],['traditions','aa-tradition-'],['concepts','aa-concept-'],['big-book','aa-bigbook-']])assert.equal(await page.locator('#'+group+' a[href*="'+prefix+'"]').count(),12);
  await page.locator('#concepts a[href*="aa-concept-12.html"]').click();await page.waitForLoadState('load');
  await page.locator('[data-depth="study"]').click();
  assert.equal(await page.locator('[data-depth-section="study"]').isVisible(),true);
  assert.ok((await page.locator('[data-depth-section="study"]').innerText()).length>400);
  assert.equal(await page.locator('[data-study-path="aa"]').count(),1);
 });
 await check('Live book chapters and personality paths retain bilingual depth navigation',async()=>{
  await page.goto(base+'psychology/path-body-keeps-score.html');await page.waitForLoadState('load');
  assert.equal(await page.locator('.path-group [data-search-row]').count(),21);
  assert.equal(await page.locator('.path-group a[href*="tbks-"]').count(),20);
  await page.locator('.path-group a[href*="tbks-19.html"]').click();await page.waitForLoadState('load');
  await page.locator('[data-depth="study"]').click();
  await page.locator('[data-language]').click();await page.waitForLoadState('load');
  await page.locator('.step-nav a').nth(1).click();await page.waitForLoadState('load');
  assert.ok(page.url().includes('tbks-20-pa.html'));assert.equal(await page.locator('html').getAttribute('lang'),'pa');
  assert.equal(await page.locator('[data-depth-section="study"]').isVisible(),true);
  assert.equal(await page.locator('html').getAttribute('data-preview-theme'),'day');
  await page.goto(base+'psychology/path-personality.html');assert.equal(await page.locator('.path-group [data-search-row]').count(),23);
  await page.goto(base+'psychology/paths-pa.html');assert.equal(await page.locator('.study-path-cards .card').count(),6);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  await page.screenshot({path:path.join(out,'live-paths-punjabi-phone.png'),fullPage:true});
 });
 await check('Live reflection export preserves synthetic writing without a persistent save',async()=>{
  await page.goto(base+'psychology/practice.html');await page.waitForLoadState('load');
  const before=await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
  const text='Synthetic expansion verification only.';await page.locator('[data-writing]').fill(text);
  const pending=page.waitForEvent('download');await page.locator('[data-download-json]').click();
  const download=await pending,record=JSON.parse(await fs.readFile(await download.path(),'utf8'));
  assert.equal(record.schema,'glp.psychology.reflection.v1');assert.equal(record.writing,text);
  assert.equal(await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),before);
  await page.locator('[data-clear-writing]').click();assert.equal(await page.locator('[data-writing]').inputValue(),'');
  await page.reload();assert.equal(await page.locator('[data-writing]').inputValue(),'');
 });
 await check('Active live worker caches 501 assets and serves unvisited Punjabi and preserved lessons offline',async()=>{
  await page.goto(base+'index.html');await page.waitForLoadState('load');
  await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller),null,{timeout:180000});
  const cacheName=await page.evaluate(async version=>{
   await navigator.serviceWorker.ready;
   return (await caches.keys()).find(name=>name.endsWith(':'+version));
  },build.cacheVersion);
  assert.ok(cacheName,'the active package cache exists');
  assert.equal(await page.evaluate(async name=>(await (await caches.open(name)).keys()).length,cacheName),501);
  await context.setOffline(true);
  for(const route of ['psychology/aa-concept-09-pa.html','psychology/path-body-keeps-score-pa.html','psychology/emotion-regulation.html']){
   const response=await page.goto(base+route);assert.equal(response.status(),200);assert.equal(response.fromServiceWorker(),true);
   assert.ok((await page.locator('main').innerText()).length>600);
  }
  assert.equal(await page.evaluate(()=>localStorage.getItem('glp.synthetic.preserved')),'Unchanged synthetic learning');
  await context.setOffline(false);
 });
 assert.deepEqual(errors,[]);report.status='PASS';
}catch(error){report.status='FAIL';report.error=error.stack;throw error;}
finally{
 report.consoleErrors=errors;
 const file=path.join(out,'live-'+sourceCommit.slice(0,7)+'.json');
 await fs.writeFile(file,JSON.stringify(report,null,2)+'\n');
 await context.close();await browser.close();
 console.log(JSON.stringify({status:report.status,checks:report.checks.length,report:file}));
}
