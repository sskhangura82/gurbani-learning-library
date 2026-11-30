import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';
const root=fileURLToPath(new URL('../',import.meta.url));
const out=path.join(root,'evidence/mind-science/regression/courses-browser');await fs.mkdir(out,{recursive:true});
const prefix='/course-review/';
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.webmanifest':'application/manifest+json'};
const server=http.createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,'http://localhost');if(!url.pathname.startsWith(prefix)){res.writeHead(404).end();return;}
  let relative=decodeURIComponent(url.pathname.slice(prefix.length));if(!relative||relative.endsWith('/'))relative+='index.html';
  const target=path.resolve(root,relative);assert.ok(target.startsWith(root));
  res.setHeader('Content-Type',mime[path.extname(target)]||'application/octet-stream');res.setHeader('Cache-Control','no-store');res.end(await fs.readFile(target));
 }catch{res.writeHead(404).end('Not found');}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port+prefix;
const browser=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_EXECUTABLE_PATH?{executablePath:process.env.PLAYWRIGHT_EXECUTABLE_PATH}:{})});
const context=await browser.newContext({viewport:{width:390,height:844},colorScheme:'dark'});
await context.addInitScript(()=>{
 const p=window.__coursePrivacy={reads:0,writes:0,fetch:0,indexedDB:0,beacon:0};
 for(const m of ['getItem','key']){const f=Storage.prototype[m];Storage.prototype[m]=function(...a){p.reads++;return f.apply(this,a);};}
 for(const m of ['setItem','removeItem','clear']){const f=Storage.prototype[m];Storage.prototype[m]=function(...a){p.writes++;return f.apply(this,a);};}
 const f=window.fetch;window.fetch=function(...a){p.fetch++;return f.apply(this,a);};
 const op=indexedDB.open;indexedDB.open=function(...a){p.indexedDB++;return op.apply(this,a);};
 const b=navigator.sendBeacon;navigator.sendBeacon=function(...a){p.beacon++;return b.apply(this,a);};
});
const page=await context.newPage(),errors=[],external=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(!r.url().startsWith(base))external.push(r.url());});
const report={schema:'glp.mind.courses.browser.v1',status:'RUNNING',checks:[],privacyAudits:0,browser:browser.version(),limits:['Synthetic desktop Chromium at phone and desktop viewport sizes; no physical-device, screen-reader speech, clinical competency or fluent-Punjabi approval claim.']};
const check=async(name,fn)=>{await fn();report.checks.push({name,status:'PASS'});};
const audit=async()=>{assert.deepEqual(await page.evaluate(()=>window.__coursePrivacy),{reads:0,writes:0,fetch:0,indexedDB:0,beacon:0});assert.deepEqual(await context.cookies(),[]);report.privacyAudits++;};
const goto=async name=>{await page.goto(base+'psychology/courses/'+name+'.html');assert.equal(await page.locator('h1').count(),1);assert.equal(await page.locator('script').count(),0);await audit();};
const captureReading=async lang=>{
 await page.locator('.teaching-section').first().screenshot({path:path.join(out,'clinical-reading-mobile-'+lang+'.png')});
 const answer=page.locator('#teaching-answers .teaching-check').first(),summary=answer.locator('summary');
 await summary.click();await answer.screenshot({path:path.join(out,'clinical-answer-mobile-'+lang+'.png')});await summary.click();
};
try{
 await check('The existing room has a visible entrance into all70 learning units',async()=>{
  await page.goto(base+'psychology/index.html');await page.getByRole('link',{name:'Open the learning courses',exact:true}).click();
  assert.equal(await page.locator('.course-cards article').count(),3);assert.equal(await page.locator('.course-directory .module-list li').count(),70);await audit();
  await page.screenshot({path:path.join(out,'courses-mobile.png')});
 });
 await check('Three course contents expose26,20 and24 real modules',async()=>{
  for(const [id,n] of [['aa-core-course',26],['clinical-foundations',20],['books-course',24]]){await goto(id);assert.equal(await page.locator('.module-list li').count(),n);}
 });
 await check('Worked cases, explanations and keyboard-operated teaching answers are usable',async()=>{
  for(const id of ['aa-core-step-09','clinical-case-formulation','bk-trauma-06']){
   await goto(id);assert.ok(await page.locator('.teaching-section').count()>=5);assert.equal(await page.locator('#worked-case').count(),1);
   const details=page.locator('#teaching-answers details').first(),summary=details.locator('summary');
   assert.equal(await details.getAttribute('open'),null);await summary.focus();await page.keyboard.press('Space');assert.notEqual(await details.getAttribute('open'),null);
   assert.ok((await details.innerText()).length>150);await page.keyboard.press('Space');assert.equal(await details.getAttribute('open'),null);await audit();
  }
 });
 await check('Punjabi lessons retain the complete teaching structure and source access notes',async()=>{
  for(const id of ['aa-core-step-04','clinical-relationship-rupture','bk-brown-atlas']){
   await goto(id);const sections=await page.locator('.teaching-section').count();if(id==='clinical-relationship-rupture')await captureReading('en');await page.getByRole('link',{name:'ਪੰਜਾਬੀ',exact:true}).click();
   assert.equal(await page.locator('html').getAttribute('lang'),'pa');assert.equal(await page.locator('.teaching-section').count(),sections);assert.ok(await page.locator('#teaching-answers details').count()>=3);if(id==='clinical-relationship-rupture')await captureReading('pa');await audit();
  }
  await page.screenshot({path:path.join(out,'punjabi-mobile.png')});
 });
 await check('Long-form reading reflows at320,390 and1280 pixels with system light and dark appearance',async()=>{
  for(const scheme of ['light','dark'])for(const width of [320,390,1280]){
   await page.emulateMedia({colorScheme:scheme});await page.setViewportSize({width,height:900});await goto('clinical-professions-education');
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),scheme+' '+width+' no page overflow');
   assert.equal(await page.evaluate(()=>getComputedStyle(document.body).backgroundColor),scheme==='light'?'rgb(246, 243, 235)':'rgb(10, 20, 36)',scheme+' source room palette');
  }
  await page.screenshot({path:path.join(out,'clinical-desktop.png')});
  await page.evaluate(()=>document.documentElement.style.fontSize='200%');assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'200% font reflow');
 });
 await check('Coverage explicitly routes every core chapter and distinguishes assigned sources',async()=>{
  await goto('coverage');assert.equal(await page.locator('table tbody tr').count(),13);assert.equal(await page.locator('.coverage-list article').count(),70);
  assert.ok((await page.locator('main').innerText()).includes('supervision'));
  await goto('sources');assert.ok(await page.locator('.source-list li').count()>50);assert.ok((await page.locator('main').innerText()).includes('Access inspected:'));
  assert.equal(await page.locator('iframe,audio,video,input,textarea,form').count(),0);await audit();
 });
 await check('All course interactions make no tracking, account or external media requests',async()=>{await audit();assert.deepEqual(errors,[]);assert.deepEqual(external,[]);});
 await check('Previously unvisited lessons, teaching answers and urgent-help routes work fully offline',async()=>{
  const offline=await browser.newContext(),p=await offline.newPage();
  try{
   await p.goto(base+'index.html');
   await p.evaluate(async url=>{const r=await navigator.serviceWorker.register(url,{scope:'./'});await navigator.serviceWorker.ready;return r.scope;},base+'sw.js');
   await p.waitForFunction(()=>!!navigator.serviceWorker.controller,undefined,{timeout:60000});
   await offline.setOffline(true);
   for(const id of ['aa-core-step-12','clinical-risk-referral','bk-jung-symbols']){
    await p.goto(base+'psychology/courses/'+id+'.html');assert.equal(await p.locator('h1').count(),1);assert.ok((await p.locator('.course-reading').innerText()).length>5000);
    const d=p.locator('#teaching-answers details').first();await d.locator('summary').click();assert.notEqual(await d.getAttribute('open'),null);
   }
   for(const [suffix,lang] of [['','en'],['-pa','pa']]){
    await p.goto(base+'psychology/courses/clinical-risk-referral'+suffix+'.html');
    const help=p.locator('#help-now a[href="../about'+suffix+'.html#urgent-help"]');
    assert.equal(await help.count(),1);await help.click();
    assert.equal(await p.locator('html').getAttribute('lang'),lang);
    assert.ok(await p.locator('#urgent-help').isVisible(),'Offline help route '+lang);
   }
  }finally{await offline.close();}
 });
 report.status='PASS';console.log(JSON.stringify({status:report.status,checks:report.checks.length,privacyAudits:report.privacyAudits}));
}catch(error){report.status='FAIL';report.error=error.stack;throw error;}
finally{await fs.writeFile(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n');await browser.close();await new Promise(r=>server.close(r));}
