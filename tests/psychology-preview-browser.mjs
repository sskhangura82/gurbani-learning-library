// Exercise the actual packaged preview, including shared appearance and CSP/SRI.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import http from 'node:http';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';
import {LEARNING_PAGES,LEARNING_OFFLINE_ADDITIONS} from '../tools/learning-modules.mjs';
const source=fileURLToPath(new URL('../',import.meta.url));
let temporary=null;
const root=process.env.GLP_PSYCHOLOGY_PREVIEW||path.join(temporary=await fs.mkdtemp(path.join(os.tmpdir(),'psychology-preview-')),'site');
if(!process.env.GLP_PSYCHOLOGY_PREVIEW)execFileSync('python3',['-B','tools/package-device-preview.py','--source',source,'--output',root,'--guide',path.join(source,'tools/preview/guide.template'),'--local-preview','--allow-uncommitted'],{cwd:source,stdio:'pipe'});
const receipt=JSON.parse(await fs.readFile(path.join(root,'qa-verification.json'),'utf8'));
// 1,005 earlier offline assets and 830 earlier pages, plus what tools/learning-modules.json registers.
assert.equal(receipt.cacheAssetCount,1005+LEARNING_OFFLINE_ADDITIONS.length);assert.equal(receipt.validation.htmlPages,830+LEARNING_PAGES.length);
const out=path.join(source,'evidence/mind-science/regression/psychology-preview');await fs.mkdir(out,{recursive:true});
const prefix='/glp001-iphone-test/';
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.webmanifest':'application/manifest+json'};
const server=http.createServer(async(req,res)=>{try{
 const url=new URL(req.url,'http://localhost');if(!url.pathname.startsWith(prefix))throw Error('scope');
 let relative=decodeURIComponent(url.pathname.slice(prefix.length));if(!relative||relative.endsWith('/'))relative+='index.html';
 const file=path.resolve(root,relative);assert.ok(file.startsWith(path.resolve(root)+path.sep));
 const bytes=await fs.readFile(file);res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});res.end(bytes);
}catch{res.writeHead(404);res.end('Missing');}});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const base='http://127.0.0.1:'+server.address().port+prefix;
const browser=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_EXECUTABLE_PATH?{executablePath:process.env.PLAYWRIGHT_EXECUTABLE_PATH}:{})});
const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});
const page=await context.newPage(),errors=[],checks=[];
page.on('pageerror',e=>errors.push(e.message));
const check=async(name,run)=>{await run();checks.push({name,status:'PASS'});};
let failure=null;
try{
 await check('Latest visible collection cards and Psychology entry are retained',async()=>{
  await page.goto(base+'start.html');
  assert.equal(await page.locator('html').getAttribute('data-preview-theme'),'amrit');
  for(const slug of ['salok-kabir','salok-farid','salok-mahalla9'])assert.equal(await page.locator('.reading-collection-card[href*="'+slug+'"]:visible').count(),1);
  assert.equal(await page.locator('.discover-list a[href="psychology/learn/index.html"]:visible').count(),1);
  assert.match(await page.locator('.hukam-card').getAttribute('href'),/date=2026-11-27/);
  await page.evaluate(()=>localStorage.setItem('glp.synthetic.preserved','Synthetic learning remains unchanged'));
 });
 await check('One World Wisdom card on both home entrances reaches the same registered hub',async()=>{
  for(const route of ['start.html','index.html?view=today']){
   await page.goto(base+route);
   const card=page.locator('#world-wisdom-card');
   await card.waitFor({state:'visible'});
   assert.equal(await page.locator('a[href="wisdom/index.html"]').count(),1,'one home door');
   assert.equal(await card.getAttribute('href'),'wisdom/index.html');
   assert.ok(await page.locator('html').evaluate(el=>el.scrollWidth<=innerWidth+1),'no home overflow');
   await card.focus();await page.keyboard.press('Enter');
   await page.waitForURL(url=>url.pathname===prefix+'wisdom/index.html');
   assert.match(await page.locator('h1').innerText(),/World Wisdom/i);
   assert.equal(await page.evaluate(()=>localStorage.getItem('glp.synthetic.preserved')),'Synthetic learning remains unchanged');
   await page.goBack();await page.locator('#world-wisdom-card').waitFor({state:'visible'});
  }
  await page.goto(base+'start.html');
 });
 await check('Saved appearance follows into the room and stale URL appearance is canonicalized',async()=>{
  await page.locator('#home-theme').click();
  await page.locator('.discover-list a[href="psychology/learn/index.html"]').click();
  assert.equal(new URL(page.url()).pathname,prefix+'psychology/learn/index.html');
  assert.equal(await page.locator('html').getAttribute('data-preview-theme'),'day');
  assert.equal(await page.locator('[data-preview-appearance-toggle]').count(),1,'Connected learning keeps the shared appearance control');
  // The home entry now opens connected learning; its brand retains the reference room.
  await page.locator('.brand[href="../index.html"]').click();
  assert.equal(new URL(page.url()).pathname,prefix+'psychology/index.html');
  assert.equal(await page.locator('html').getAttribute('data-preview-theme'),'day');
  assert.equal(await page.locator('[data-theme-toggle]').textContent(),'Night view');
  assert.equal(await page.locator('[data-preview-appearance-toggle]').count(),0,'one native room control');
  await page.goto(base+'psychology/aa-01.html?theme=night');
  assert.equal(new URL(page.url()).searchParams.get('theme'),'day');
  await page.locator('[data-depth="detail"]').click();assert.equal(new URL(page.url()).searchParams.get('theme'),'day');
  await page.locator('[data-theme-toggle]').click();
  assert.equal(await page.evaluate(()=>localStorage.getItem('glp001.home.theme')),'amrit');
  await page.locator('[data-depth="study"]').click();await page.goBack();await page.goBack();
  await page.waitForFunction(()=>new URL(location.href).searchParams.get('theme')==='night'&&document.documentElement.dataset.previewTheme==='amrit');
  assert.equal(new URL(page.url()).searchParams.get('theme'),'night');
  assert.equal(await page.locator('html').getAttribute('data-preview-theme'),'amrit');
  await page.locator('[data-depth="detail"]').click();assert.equal(new URL(page.url()).searchParams.get('theme'),'night');
 });
 await check('Room appearance transfers to an existing reader without touching learning',async()=>{
  await page.goto(base+'salok-farid/index.html?bani=salok-farid');
  assert.equal(await page.locator('html').getAttribute('data-preview-theme'),'amrit');
  assert.equal(await page.evaluate(()=>localStorage.getItem('glp.synthetic.preserved')),'Synthetic learning remains unchanged');
  await page.goto(base+'psychology/practice.html');
  const before=await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
  await page.locator('[data-writing]').fill('Synthetic preview reflection');
  assert.equal(await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),before);
  await page.locator('[data-clear-writing]').click();
 });
 await check('Expanded paths preserve chapter depth and language under the shared appearance controller',async()=>{
  await page.goto(base+'psychology/path-aa.html');
  assert.equal(await page.locator('.path-group [data-search-row]').count(),65);
  assert.equal(await page.locator('#concepts a[href*="aa-concept-"]').count(),12);
  await page.goto(base+'psychology/tbks-19.html?depth=study');
  assert.equal(await page.locator('[data-depth-section="study"]').isVisible(),true);
  await page.locator('[data-language]').click();await page.waitForLoadState('load');
  assert.equal(await page.locator('html').getAttribute('lang'),'pa');
  await page.locator('.step-nav a').nth(1).click();await page.waitForLoadState('load');
  assert.ok(page.url().includes('tbks-20-pa.html'));
  assert.equal(await page.locator('[data-depth-section="study"]').isVisible(),true);
  assert.equal(await page.locator('html').getAttribute('data-preview-theme'),'amrit');
  assert.equal(await page.evaluate(()=>localStorage.getItem('glp.synthetic.preserved')),'Synthetic learning remains unchanged');
 });
 await check('New static courses honor explicit Day and Amrit choices on either OS scheme',async()=>{
  const before=await page.evaluate(()=>localStorage.getItem('glp.synthetic.preserved'));
  for(const scheme of ['light','dark']){
   await page.emulateMedia({colorScheme:scheme});
   await page.goto(base+'psychology/courses/aa-core-step-09.html');
   assert.equal(await page.locator('script').count(),1,'Only the pinned shared appearance script');
   assert.equal(await page.locator('[data-preview-appearance-toggle]').count(),1);
   await page.evaluate(()=>window.GLP_APPEARANCE.set('amrit'));
   assert.equal(await page.evaluate(()=>getComputedStyle(document.body).backgroundColor),'rgb(10, 20, 36)');
   await page.locator('[data-preview-appearance-toggle]').click();
   assert.equal(await page.locator('html').getAttribute('data-preview-theme'),'day');
   assert.equal(await page.evaluate(()=>getComputedStyle(document.body).backgroundColor),'rgb(246, 243, 235)');
   await page.getByRole('link',{name:'ਪੰਜਾਬੀ',exact:true}).click();
   assert.equal(await page.locator('html').getAttribute('lang'),'pa');
   assert.equal(await page.locator('html').getAttribute('data-preview-theme'),'day');
   await page.locator('#teaching-answers summary').first().click();
   assert.notEqual(await page.locator('#teaching-answers details').first().getAttribute('open'),null);
   assert.equal(await page.evaluate(()=>localStorage.getItem('glp.synthetic.preserved')),before);
  }
  await page.screenshot({path:path.join(out,'packaged-course-punjabi-day.png')});
 });
 await check('Connected learning retains appearance, topic routes and bilingual reasoning in the packaged preview',async()=>{
  const before=await page.evaluate(()=>localStorage.getItem('glp.synthetic.preserved'));
  await page.goto(base+'psychology/ego-defenses.html');
  await page.locator('#mind-connected-learning a[href="learn/topic-ego-defenses.html"]').click();
  assert.ok(await page.locator('.study-route li').count()>=5);
  await page.goto(base+'psychology/learn/bkx-defenses-function.html');
  assert.equal(await page.locator('script').count(),1,'Only the pinned shared appearance script');
  assert.equal(await page.locator('[data-preview-appearance-toggle]').count(),1);
  await page.evaluate(()=>window.GLP_APPEARANCE.set('amrit'));
  assert.equal(await page.evaluate(()=>getComputedStyle(document.body).backgroundColor),'rgb(10, 20, 36)');
  await page.locator('[data-preview-appearance-toggle]').click();
  assert.equal(await page.evaluate(()=>getComputedStyle(document.body).backgroundColor),'rgb(246, 243, 235)');
  await page.getByRole('link',{name:'ਪੰਜਾਬੀ',exact:true}).click();
  assert.equal(await page.locator('html').getAttribute('lang'),'pa');
  assert.equal(await page.locator('html').getAttribute('data-preview-theme'),'day');
  const detail=page.locator('#reasoning-checks details').first();
  await detail.locator('summary').click();assert.notEqual(await detail.getAttribute('open'),null);
  assert.ok(await page.locator('#conversation article').count()>=2);
  assert.equal(await page.evaluate(()=>localStorage.getItem('glp.synthetic.preserved')),before);
  await page.screenshot({path:path.join(out,'packaged-connected-punjabi-day.png')});
 });
 await check('Packaged banners, native controls and Punjabi fit phone and tablet',async()=>{
  for(const width of [320,390,834]){
   await page.setViewportSize({width,height:900});
   for(const file of ['start.html','psychology/index.html','psychology/index-pa.html','psychology/aa-01-pa.html','psychology/practice.html','psychology/path-body-keeps-score-pa.html','psychology/book-mentalization-treatment-pa.html','psychology/courses/index.html','psychology/courses/clinical-case-formulation-pa.html','psychology/courses/coverage.html','psychology/learn/index.html','psychology/learn/bkx-defenses-function-pa.html','psychology/learn/bb-autonomic-balance.html','psychology/learn/evidence-pa.html']){
    await page.goto(base+file);assert.equal(await page.locator('.glp-qa-banner').count(),1);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,width+' '+file);
   }
  }
  await page.setViewportSize({width:390,height:844});await page.goto(base+'psychology/index.html');await page.screenshot({path:path.join(out,'packaged-room-phone.png'),fullPage:true});
  await page.goto(base+'start.html');await page.screenshot({path:path.join(out,'packaged-entrance-phone.png'),fullPage:true});
  await page.goto(base+'psychology/courses/index.html');await page.screenshot({path:path.join(out,'packaged-courses-phone.png')});
  assert.deepEqual(errors,[]);
 });
}catch(error){failure=error.stack;throw error;}
finally{
 await fs.writeFile(path.join(out,'report.json'),JSON.stringify({schema:'glp.psychology.preview-browser.v1',status:failure?'FAIL':'PASS',checks,failure,sourceCommit:receipt.sourceCommit,limits:['Fresh synthetic desktop Chromium context. Service workers blocked here; separate real-worker suite verifies offline updates. Physical Apple-device and qualified content acceptance are not claimed.']},null,2)+'\n');
 await context.close();await browser.close();await new Promise(resolve=>server.close(resolve));if(temporary)await fs.rm(temporary,{recursive:true,force:true});
 console.log(JSON.stringify({status:failure?'FAIL':'PASS',checks:checks.length,report:'evidence/mind-science/regression/psychology-preview/report.json'}));
}