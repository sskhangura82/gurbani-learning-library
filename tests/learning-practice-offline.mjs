// Real service worker and offline navigation; desktop Chromium, synthetic origin.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';
const root=fileURLToPath(new URL('../',import.meta.url)),prefix='/glp-review/';
const out=path.join(root,'evidence/breathing-completion-review/offline');
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8',
 '.mjs':'application/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.png':'image/png','.webmanifest':'application/manifest+json'};
const report={checkedAt:new Date().toISOString(),engine:'Desktop Chromium',checks:[],runtimeErrors:[],
 limitations:['Network emulation, not physical airplane-mode acceptance. No iPhone or VoiceOver testing.']};
const server=http.createServer(async(req,res)=>{
 try{
  const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  if(!pathname.startsWith(prefix)){res.writeHead(404).end();return;}
  let relative=pathname.slice(prefix.length);if(!relative||relative.endsWith('/'))relative+='index.html';
  const file=path.resolve(root,relative);
  if(!file.startsWith(path.resolve(root)+path.sep)){res.writeHead(403).end();return;}
  res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'}).end(await fs.readFile(file));
 }catch{res.writeHead(404).end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const origin='http://127.0.0.1:'+server.address().port;
let browser,context;
async function verifiedReleaseCache(page){
 const worker=await fs.readFile(path.join(root,'sw.js'),'utf8');
 const expected=JSON.parse(worker.match(/const EXPECTED=(\{[^\n]+\});/)[1]);
 const version=worker.match(/const VERSION="([^"]+)";/)[1];
 // Required new graph and complete Nitnem sources must not disappear merely
 // because a regenerated manifest omits them. Existing surface-specific checks remain below.
 for(const asset of [
  './library/app.bundle.mjs','./articles/app.bundle.mjs','./knowledge/','./knowledge/index.html',
  './knowledge/style.css','./knowledge/app.bundle.mjs','./knowledge/scripture.json','./knowledge/pilot.json',
  './js/breathing-practices.js','./gurmat-breath.html','./css/gurmat-breath.css','./practice-data/gurmat-breath.json',
  ...['even','longer-exhale','box','cyclic-sigh','interface'].map(name=>'./practice-data/breathing/'+name+'.json'),
  ...['jaap','savaiye','chaupai','anand','rehras','sohila'].map(name=>'./nitnem/data/'+name+'.json')
 ])assert.ok(Object.hasOwn(expected,asset),'Required offline asset: '+asset);
 const rows=[];
 for(const [asset,digest]of Object.entries(expected)){
  const filename=path.join(root,asset.endsWith('/')?asset+'index.html':asset);
  assert.equal(createHash('sha256').update(await fs.readFile(filename)).digest('hex'),digest,'Manifest must match actual release bytes: '+asset);
  const url=new URL(asset,origin+prefix+'sw.js');url.searchParams.set('glp_release',version);
  rows.push({url:url.href,sha256:digest});
 }
 rows.sort((a,b)=>a.url.localeCompare(b.url));
 const cache=await page.evaluate(async()=>{
  const names=await caches.keys(),cache=await caches.open(names[0]),keys=await cache.keys();
  const rows=await Promise.all(keys.map(async request=>{
   const response=await cache.match(request),digest=await crypto.subtle.digest('SHA-256',await response.arrayBuffer());
   return {url:request.url,sha256:Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('')};
  }));
  return {names,paths:keys.map(request=>new URL(request.url).pathname),rows:rows.sort((a,b)=>a.url.localeCompare(b.url))};
 });
 assert.deepEqual(cache.names,['glp-static:'+origin+prefix+':'+version]);
 assert.deepEqual(cache.rows,rows,'Every cache URL, release query and response body must match the current release');
 return cache;
}

try{
 browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
 report.browserVersion=browser.version();
 context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'allow'});
 const page=await context.newPage();page.setDefaultTimeout(20000);
 page.on('pageerror',error=>report.runtimeErrors.push(error.message));
 await page.goto(origin+prefix);
 await page.waitForFunction(()=>navigator.serviceWorker.controller!==null&&document.documentElement.dataset.libraryState==='ready');
 const cache=await verifiedReleaseCache(page);
 for(const asset of ['breathing.html','css/breathing.css','js/breathing-core.js','js/breathing.js','simran.html','js/simran.js','meditation.html','css/meditation.css','js/meditation.js','practice-sources.html'])assert.ok(cache.paths.includes(prefix+asset));
 report.checks.push({name:'Home installs the complete hashed candidate shell including both separate practice pages',status:'PASS'});
 assert.equal(await page.locator('.today-quiet a[href="breathing.html"]').count(),1);
 assert.equal(await page.locator('#reader-list a[href="breathing.html"]').count(),0);
 for(const width of [320,390,820,1440]){
  await page.setViewportSize({width,height:844});
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 }
 await page.setViewportSize({width:390,height:844});
 // Chromium 158 on this Mac repeated the top compositor tile in a full-page
 // image after successive viewport resizes. Use a fresh fixed-size context and
 // real scrolled viewport captures, and verify the DOM contains one page only.
 await fs.mkdir(out,{recursive:true});
 const visualContext=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block',reducedMotion:'reduce'});
 try{
  const visual=await visualContext.newPage();await visual.goto(origin+prefix);
  await visual.evaluate(()=>document.fonts.ready);
  const counts={header:await visual.locator('.home-header').count(),hero:await visual.locator('.today-hero').count(),tools:await visual.locator('.today-quiet').count()};
  assert.deepEqual(counts,{header:1,hero:1,tools:1});
  await visual.screenshot({path:path.join(out,'home-390.png'),fullPage:false});
  await visual.locator('.today-quiet').evaluate(node=>node.scrollIntoView({block:'center',behavior:'instant'}));
  await visual.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  const position=await visual.locator('.today-quiet').evaluate(node=>{const r=node.getBoundingClientRect();return {scrollY,top:r.top,bottom:r.bottom,viewport:innerHeight};});
  assert.ok(position.scrollY>0&&position.top>=0&&position.bottom<=position.viewport,'The actual optional tool section is visible after scrolling');
  await visual.screenshot({path:path.join(out,'home-tools-390.png'),fullPage:false});
  report.homeVisuals={capture:'Fresh fixed-width desktop context; viewport captures before and after actual scrolling',counts,toolsPosition:position,files:['home-390.png','home-tools-390.png']};
 }finally{await visualContext.close();}
 report.checks.push({name:'The home link stays in a distinct optional personal-tools section at narrow and wide sizes',status:'PASS'});
 const priorStorage=await page.evaluate(()=>Object.fromEntries(Object.keys(localStorage).map(k=>[k,localStorage.getItem(k)])));
 await context.setOffline(true);
 const [response]=await Promise.all([page.waitForResponse(r=>new URL(r.url()).pathname===prefix+'breathing.html'),page.locator('.today-quiet a[href="breathing.html"]').click()]);
 assert.equal(response.fromServiceWorker(),true);
 await page.locator('#breathing-start').click();
 assert.equal(await page.locator('#pacer-stage').getAttribute('data-state'),'running');
 await page.locator('#breathing-stop').click();
 assert.equal(await page.locator('#pacer-stage').getAttribute('data-state'),'ready');
 report.checks.push({name:'Breathing opens from its cached home link and starts/stops with the network unavailable',status:'PASS'});
 await page.locator('#breathing-language').selectOption('pa');
 await page.locator('#breathing-pattern').selectOption('cyclic-sigh');
 await page.locator('#breathing-start').click();
 assert.equal(await page.locator('#pacer-stage').getAttribute('data-mode'),'manual');
 assert.equal(await page.locator('#phase-count').textContent(),'');
 assert.equal(await page.locator('#phase-sequence li').count(),3);
 assert.match(await page.locator('#phase-sequence').textContent(),/[\u0a00-\u0a7f]/);
 await page.locator('#breathing-next').click();
 assert.equal(await page.locator('#breathing-stop').isVisible(),true);
 await page.screenshot({path:path.join(out,'cyclic-offline-punjabi-390.png'),fullPage:false});
 await page.locator('#breathing-stop').click();
 await page.locator('#breathing-language').selectOption('en');
 report.checks.push({name:'The generated catalogue and self-paced cyclic-sigh guide work in Punjabi offline without a countdown',status:'PASS'});
 await page.locator('#breathing-language').selectOption('pa');
 await page.locator('#sigh-follow-pace').check();
 assert.equal(await page.locator('#pacer-stage').getAttribute('data-state'),'ready');
 assert.equal(await page.locator('#pacer-stage').getAttribute('data-mode'),'paced');
 assert.equal(await page.locator('#practice-source-link').getAttribute('href'),'practice-sources.html#study-wang');
 for(const pace of ['standard','shorter']){
  await page.locator('#guide-settings').evaluate(node=>{node.open=true;});
  await page.locator('#breathing-pace').selectOption(pace);
  await page.locator('#breathing-start').click();
  assert.equal(await page.locator('#pacer-stage').getAttribute('data-state'),'running');
  assert.equal(await page.locator('#pacer-stage').getAttribute('data-phase'),'in');
  assert.match(await page.locator('#phase-count').textContent(),/^[੦-੯]+$/);
  assert.equal(await page.locator('#breathing-next').isVisible(),false);
  assert.equal(await page.locator('#hold-notice').isVisible(),false);
  await page.locator('#breathing-stop').click();
 }
 await page.locator('#return-self-paced').click();
 assert.equal(await page.locator('#pacer-stage').getAttribute('data-mode'),'manual');
 assert.equal(await page.locator('#pacer-stage').getAttribute('data-state'),'ready');
 assert.equal(await page.locator('#phase-count').textContent(),'');
 await page.locator('#breathing-language').selectOption('en');
 report.checks.push({name:'Both optional sigh timings work in Punjabi offline and returning to own pace stops the timer',status:'PASS'});
 const [roomResponse]=await Promise.all([page.waitForResponse(r=>new URL(r.url()).pathname===prefix+'meditation.html'),page.locator('.tool-header a[href="meditation.html"]').click()]);
 assert.equal(roomResponse.fromServiceWorker(),true);
 await page.locator('#attention-start').click();
 assert.equal(await page.locator('#natural-attention').getAttribute('data-state'),'active');
 await page.locator('#attention-next').click();
 assert.match(await page.locator('#attention-instruction').textContent(),/own pace/);
 await page.locator('#attention-end').click();
 assert.equal(await page.locator('#natural-attention').getAttribute('data-state'),'idle');
 report.checks.push({name:'The new room and manually advanced attention guide work offline',status:'PASS'});
 await page.locator('#meditation-language').selectOption('pa');
 await page.locator('#attention-start').click();
 await page.locator('#attention-next').click();
 assert.match(await page.locator('#attention-instruction').textContent(),/[\u0a00-\u0a7f]/);
 await page.locator('#attention-end').click();
 report.checks.push({name:'Punjabi attention instructions and stopping work with the network unavailable',status:'PASS'});
 const [gurmatResponse]=await Promise.all([page.waitForResponse(r=>new URL(r.url()).pathname===prefix+'gurmat-breath.html'),page.locator('.gurmat-foundation a').click()]);
 assert.equal(gurmatResponse.fromServiceWorker(),true);
 assert.equal(await page.locator('script').count(),0);
 assert.equal(await page.locator('.lesson-section').count(),5);
 assert.ok(await page.locator('.gurbani-line').count()>115);
 assert.match(await page.locator('#remembrance').textContent(),/ਸਾਸਿ ਸਾਸਿ/);
 assert.equal(await page.locator('#rahao [data-quote-kind=focus] [data-line-id=KDKN]').count(),1);
 assert.equal(await page.locator('#rahao [data-quote-kind=focus] [data-line-id=NP4K]').count(),1);
 for(const context of await page.locator('.full-context').all())await context.locator('summary').click();
 assert.equal(await page.locator('[data-quote-kind=context] .gurbani-line').count(),115);
 assert.match(await page.locator('#concordance').textContent(),/23/);
 await page.screenshot({path:path.join(out,'gurmat-offline-390.png'),fullPage:false});
 report.checks.push({name:'All five bilingual Gurmat lessons,115 exact context rows,both Rahao lines and23references remain readable offline',status:'PASS'});
 await page.locator('.lesson-header a[href="meditation.html"]').click();
 const [sourcesResponse]=await Promise.all([page.waitForResponse(r=>new URL(r.url()).pathname===prefix+'practice-sources.html'),page.locator('.room-header a[href="practice-sources.html"]').click()]);
 assert.equal(sourcesResponse.fromServiceWorker(),true);
 for(const id of ['study-marchant','study-mcallister','traditions','natural-attention'])assert.equal(await page.locator('#'+id).count(),1);
 report.checks.push({name:'Evidence and traditional-context summaries are readable offline',status:'PASS'});
 await page.locator('.tool-header a[href="meditation.html"]').click();
 const [simranResponse]=await Promise.all([page.waitForResponse(r=>new URL(r.url()).pathname===prefix+'simran.html'),page.locator('.entrance-simran a[href="simran.html"]').click()]);
 assert.equal(simranResponse.fromServiceWorker(),true);
 await page.locator('#sit-start').click();assert.equal(await page.locator('#sit-setup').isVisible(),false);
 await page.locator('#sit-stop').click();assert.equal(await page.locator('#sit-setup').isVisible(),true);
 report.checks.push({name:'The refined Simran Room also opens and runs offline without a visible countdown',status:'PASS'});
 assert.deepEqual(await page.evaluate(()=>Object.fromEntries(Object.keys(localStorage).map(k=>[k,localStorage.getItem(k)]))),priorStorage);
 report.checks.push({name:'Neither offline tool creates practice records or changes existing local storage',status:'PASS'});
 assert.deepEqual(report.runtimeErrors,[]);
 report.checks.push({name:'Offline practice navigation produces no runtime errors',status:'PASS'});
}catch(error){report.failure=error.stack||String(error);process.exitCode=1;}
finally{
 if(context)await context.close();if(browser)await browser.close();await new Promise(resolve=>server.close(resolve));
 await fs.mkdir(out,{recursive:true});
 report.workerSHA256=createHash('sha256').update(await fs.readFile(path.join(root,'sw.js'))).digest('hex');
 await fs.writeFile(path.join(out,'offline.json'),JSON.stringify(report,null,2)+'\n');
 console.log(JSON.stringify({status:report.failure?'FAIL':'PASS',checks:report.checks.length,failure:report.failure}));
}
