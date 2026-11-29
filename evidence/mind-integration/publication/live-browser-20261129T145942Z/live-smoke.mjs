// Focused public QA smoke; fresh synthetic headless context, no existing profile.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';
const out=fileURLToPath(new URL('.',import.meta.url));
const base='https://glp001-iphone-qa.github.io/glp001-iphone-test/';
const expected='3926dbfbc38a79639260007bc3a5412c06ee9a5b';
const browser=await chromium.launch({headless:true});
const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block',reducedMotion:'reduce'});
const page=await context.newPage();page.setDefaultTimeout(15000);
const runtimeErrors=[],consoleErrors=[],failedRequests=[],externalRequests=[];
page.on('pageerror',error=>runtimeErrors.push(error.message));
page.on('console',message=>{if(message.type()==='error')consoleErrors.push(message.text());});
page.on('requestfailed',request=>failedRequests.push({url:request.url(),error:request.failure()?.errorText}));
page.on('request',request=>{if(!request.url().startsWith(base))externalRequests.push(request.url());});
const report={schema:'glp.mind-live-browser-smoke.v1',status:'RUNNING',startedAtUtc:new Date().toISOString(),baseUrl:base,expectedSourceCommit:expected,browser:browser.version(),viewport:{width:390,height:844},freshContext:true,existingProfileUsed:false,serviceWorkers:'blocked',checks:[],routes:[],limits:['Focused live smoke only; comprehensive source, offline and packaged suites are recorded separately.','Fresh synthetic desktop Chromium at phone CSS dimensions; physical Apple-device acceptance is not claimed.','External historical-book links were inspected as href values and were not followed.']};
const check=async(name,run)=>{const evidence=await run();report.checks.push({name,status:'PASS',evidence});};
const go=async route=>{const response=await page.goto(base+route,{waitUntil:'load'});assert.equal(response?.status(),200,route);report.routes.push(route);};
try{
 await check('Published build identifies the expected source',async()=>{
  const response=await context.request.get(base+'qa-build.json?live_smoke='+Date.now());assert.equal(response.status(),200);
  const build=await response.json();assert.equal(build.sourceCommit,expected);report.sourceCommit=build.sourceCommit;report.buildId=build.buildId;return {sourceCommit:build.sourceCommit,buildId:build.buildId,preparedAtUtc:build.preparedAtUtc};
 });
 await check('Mind opens with the intended title and 171 lesson rows',async()=>{
  await go('psychology/index.html');const heading=await page.locator('h1').innerText();assert.equal(heading,'ਮਨ · The Mind');
  const rows=await page.locator('[data-search-row]').count();assert.equal(rows,171);assert.equal(await page.getByRole('link',{name:'Start with AA',exact:true}).count(),1);return {heading,lessonRows:rows};
 });
 await check('AA path retains 65 entries and all twelve Concepts',async()=>{
  await page.getByRole('link',{name:'Start with AA',exact:true}).click();assert.match(new URL(page.url()).pathname,/psychology\/path-aa\.html$/);
  const entries=await page.locator('.path-group [data-search-row]').count();const concepts=await page.locator('#concepts a[href*="aa-concept-"]').count();assert.equal(entries,65);assert.equal(concepts,12);report.routes.push('psychology/path-aa.html');return {entries,concepts};
 });
 await check('Six connection lessons are available',async()=>{
  await go('psychology/connections.html');const cards=await page.locator('.connection-cards .card').count();assert.equal(cards,6);return {cards};
 });
 await check('Punjabi connections fit a 390-pixel phone viewport',async()=>{
  await go('psychology/connections-pa.html');assert.equal(await page.locator('html').getAttribute('lang'),'pa');assert.equal(await page.locator('.connection-cards .card').count(),6);
  await page.evaluate(()=>document.fonts.ready);const layout=await page.evaluate(()=>({viewportWidth:innerWidth,documentWidth:document.documentElement.scrollWidth,bodyWidth:document.body.scrollWidth}));assert.ok(layout.documentWidth<=layout.viewportWidth+1);assert.ok(layout.bodyWidth<=layout.viewportWidth+1);
  await page.screenshot({path:path.join(out,'connections-punjabi-390.png'),fullPage:false});report.screenshot='connections-punjabi-390.png';return layout;
 });
 await check('James contains 542 pages and uses source-leaf scan links',async()=>{
  await go('psychology/library-james.html');const pages=await page.locator('.source-book-page').count();assert.equal(pages,542);
  const samples=[];for(const leaf of [17,275,550]){const href=await page.locator('#page-'+String(leaf).padStart(3,'0')+' a[rel="noreferrer"]').getAttribute('href');assert.equal(href,'https://archive.org/details/varietiesofrelig00jameuoft/page/leaf'+leaf+'/mode/1up');samples.push({leaf,href});}return {pages,samples};
 });
 await check('Breathing exposes eight distinct selectable practices',async()=>{
  await go('breathing.html');const options=await page.locator('#breathing-pattern option').evaluateAll(nodes=>nodes.map(node=>({id:node.value,label:node.textContent})));
  assert.equal(options.length,8);assert.equal(new Set(options.map(item=>item.id)).size,8);assert.equal(await page.locator('.practice-choice').count(),8);
  const selected=[];for(const option of options){await page.locator('#breathing-pattern').selectOption(option.id);const title=(await page.locator('#pattern-title').innerText()).trim();assert.ok(title.length>0);selected.push({id:option.id,title});}return {optionCount:options.length,selected};
 });
 await check('Simran companion defaults off and changes manually when enabled',async()=>{
  await go('simran.html');assert.equal(await page.locator('#companion-off').isChecked(),true);assert.equal(await page.locator('#companion-note').isVisible(),false);
  await page.locator('#sit-start').click();assert.equal(await page.locator('#companion').isVisible(),false);await page.locator('#sit-stop').click();
  await page.locator('#companion-in-out').check();await page.locator('#sit-start').click();const first=await page.locator('#companion-word').innerText();assert.equal(first,'ਵਾਹਿ');await page.locator('#companion-word').click();const second=await page.locator('#companion-word').innerText();assert.equal(second,'ਗੁਰੂ');await page.locator('#sit-stop').click();await page.locator('#companion-off').check();return {offByDefault:true,firstWord:first,wordAfterTap:second,restoredOff:true};
 });
 await check('Visited pages have no runtime or console errors',async()=>{assert.deepEqual(runtimeErrors,[]);assert.deepEqual(consoleErrors,[]);return {runtimeErrors:runtimeErrors.length,consoleErrors:consoleErrors.length};});
 report.status='PASS';
}catch(error){report.status='FAIL';report.error=error.stack;process.exitCode=1;}
finally{
 report.finishedAtUtc=new Date().toISOString();report.runtimeErrors=runtimeErrors;report.consoleErrors=consoleErrors;report.failedRequests=failedRequests;report.externalRequests=externalRequests;
 await fs.writeFile(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n');await context.close();await browser.close();console.log(JSON.stringify({status:report.status,checks:report.checks.length,sourceCommit:report.sourceCommit,report:path.join(out,'report.json'),screenshot:report.screenshot,error:report.error}));
}
