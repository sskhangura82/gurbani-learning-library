import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';
const root=path.resolve(fileURLToPath(new URL('../',import.meta.url)));
const out=path.join(root,'evidence/mind-science/browser');await fs.mkdir(out,{recursive:true});
const prefix='/connected-review/';
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'};
const server=http.createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,'http://localhost');if(!url.pathname.startsWith(prefix)){res.writeHead(404).end();return;}
  let rel=decodeURIComponent(url.pathname.slice(prefix.length));if(!rel||rel.endsWith('/'))rel+='index.html';
  const target=path.resolve(root,rel);assert.ok(target.startsWith(root+path.sep));
  res.setHeader('Content-Type',mime[path.extname(target)]||'application/octet-stream');res.setHeader('Cache-Control','no-store');res.end(await fs.readFile(target));
 }catch{res.writeHead(404).end('Not found');}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port+prefix;
const browser=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_EXECUTABLE_PATH?{executablePath:process.env.PLAYWRIGHT_EXECUTABLE_PATH}:{})});
const context=await browser.newContext({viewport:{width:390,height:844},colorScheme:'dark'});
await context.addInitScript(()=>{
 const p=window.__connectedPrivacy={reads:0,writes:0,fetch:0,indexedDB:0,beacon:0};
 for(const name of ['getItem','key']){const f=Storage.prototype[name];Storage.prototype[name]=function(...args){p.reads++;return f.apply(this,args);};}
 for(const name of ['setItem','removeItem','clear']){const f=Storage.prototype[name];Storage.prototype[name]=function(...args){p.writes++;return f.apply(this,args);};}
 const f=window.fetch;window.fetch=function(...args){p.fetch++;return f.apply(this,args);};
 const i=indexedDB.open;indexedDB.open=function(...args){p.indexedDB++;return i.apply(this,args);};
 const b=navigator.sendBeacon;navigator.sendBeacon=function(...args){p.beacon++;return b.apply(this,args);};
});
const page=await context.newPage(),errors=[],external=[],failures=[];
page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(!r.url().startsWith(base))external.push(r.url());});page.on('response',r=>{if(r.status()>=400)failures.push(r.url()+' '+r.status());});
const report={schema:'glp.mind.connected.browser.v1',status:'RUNNING',checks:[],privacyAudits:0,browser:browser.version(),limits:['Desktop Chromium at simulated phone/tablet/desktop sizes. No physical-device, screen-reader speech, clinical approval or fluent-Punjabi approval claim.']};
const check=async(name,fn)=>{await fn();report.checks.push({name,status:'PASS'});};
const audit=async()=>{assert.deepEqual(await page.evaluate(()=>window.__connectedPrivacy),{reads:0,writes:0,fetch:0,indexedDB:0,beacon:0});assert.deepEqual(await context.cookies(),[]);report.privacyAudits++;};
const go=async id=>{const response=await page.goto(base+'psychology/learn/'+id+'.html');assert.equal(response.status(),200);assert.equal(await page.locator('h1').count(),1);assert.equal(await page.locator('script').count(),0);await audit();};
try{
 await check('The inherited room and course pages expose the new shared topics',async()=>{
  await page.goto(base+'psychology/ego-defenses.html');const bridge=page.locator('#mind-connected-learning');assert.equal(await bridge.count(),1);
  await bridge.locator('a[href="learn/topic-ego-defenses.html"]').click();assert.equal(await page.locator('.topic-dialogue .lens-grid article').count(),3);assert.ok(await page.locator('.study-route li').count()>=5);await audit();
  await page.goto(base+'psychology/courses/aa-core-step-04.html');assert.equal(await page.locator('#mind-connected-learning').count(),1);await audit();
 });
 await check('Twelve question-led topics and five complete paths expose all108 new lessons',async()=>{
  await go('index');assert.equal(await page.locator('.topic-grid article').count(),12);assert.equal(await page.locator('.course-cards article').count(),8);
  for(const [id,count] of [['brain-body',29],['brain-body-deeper',16],['personality-science',15],['mental-health-conditions',24],['books-connections',24]]){await go(id);assert.equal(await page.locator('.study-route>li').count(),count);}
 });
 await check('Defenses are taught through books, research, clinical reasoning and AA inside one unit',async()=>{
  await go('bkx-defenses-function');assert.ok(await page.locator('.teaching-body section').count()>=6);assert.ok(await page.locator('#conversation .lens-grid article').count()>=2);
  assert.ok((await page.locator('#conversation').innerText()).length>1200);assert.equal(await page.locator('#read').count(),1);assert.equal(await page.locator('#deep-study').count(),1);
  await page.locator('#conversation').screenshot({path:path.join(out,'defenses-conversation-mobile.png')});
  const d=page.locator('#reasoning-checks details').first();await d.locator('summary').focus();await page.keyboard.press('Space');assert.notEqual(await d.getAttribute('open'),null);assert.ok((await d.innerText()).length>150);await page.keyboard.press('Space');assert.equal(await d.getAttribute('open'),null);await audit();
 });
 await check('Every study figure has a useful title, description and keyboard-operated explanations',async()=>{
  for(const id of ['bb-nervous-system-map','bb-autonomic-balance','bb-hypothalamus-hpa','ps-pd-three-models']){
   await go(id);const fig=page.locator('.learning-figure').first();assert.equal(await fig.count(),1);assert.ok((await fig.locator('svg title').textContent()).length>8);assert.ok((await fig.locator('svg desc').textContent()).length>20);
   const d=fig.locator('details').first();await d.locator('summary').focus();await page.keyboard.press('Enter');assert.notEqual(await d.getAttribute('open'),null);await audit();
  }
  await page.locator('.learning-figure').first().screenshot({path:path.join(out,'personality-models-mobile.png')});
 });
 await check('Punjabi preserves the teaching structure, science comparisons and study references',async()=>{
  for(const id of ['bkx-defenses-function','bb-heritability-basics','mh-depression']){
   await go(id);const n=await page.locator('.teaching-body section').count(),v=await page.locator('#conversation article').count();await page.getByRole('link',{name:'ਪੰਜਾਬੀ',exact:true}).click();
   assert.equal(await page.locator('html').getAttribute('lang'),'pa');assert.equal(await page.locator('.teaching-body section').count(),n);assert.equal(await page.locator('#conversation article').count(),v);assert.ok((await page.locator('main').innerText()).match(/[\u0a00-\u0a7f]/g).length>3000);await audit();
  }
  await page.locator('.read-layer').screenshot({path:path.join(out,'depression-read-punjabi.png')});
 });
 await check('Numeric links open denominator, method, uncertainty and routes back to the teaching',async()=>{
  await go('bb-heritability-basics');const a=page.locator('a.fact').first();assert.ok(await a.count());const href=await a.getAttribute('href');await a.click();assert.ok(page.url().includes('/evidence.html#'));const target=page.locator('#'+href.split('#')[1]);assert.equal(await target.count(),1);assert.ok((await target.innerText()).includes('Who was studied'));assert.ok(await target.locator('.study-route a').count()>0);await audit();
 });
 await check('Reading, figures and navigation reflow at phone, tablet and desktop widths in both appearances',async()=>{
  for(const colorScheme of ['dark','light'])for(const width of [320,390,768,1280]){
   await page.emulateMedia({colorScheme});await page.setViewportSize({width,height:900});await go(width===768?'bb-autonomic-balance':'bkx-defenses-function');
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),colorScheme+' '+width+' page reflow');
   assert.equal(await page.evaluate(()=>getComputedStyle(document.body).backgroundColor),colorScheme==='light'?'rgb(246, 243, 235)':'rgb(10, 20, 36)','inherited source palette');
  }
  await page.screenshot({path:path.join(out,'defenses-desktop.png')});await page.evaluate(()=>document.documentElement.style.fontSize='200%');assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'200percent text reflow');
 });
 await check('Help is localized and the verified US contact is labelled by country',async()=>{
  for(const [id,lang] of [['help','en'],['help-pa','pa']]){
   await go(id);assert.equal(await page.locator('html').getAttribute('lang'),lang);assert.equal(await page.locator('#urgent-help a[href="tel:988"]').count(),1);assert.equal(await page.locator('#urgent-help').count(),1);
   // The declared regional section (help-by-region) lists 988 once for the United States and 9-8-8 once for Canada, each under its own country heading; nowhere else.
   assert.equal(await page.locator('#help-by-region a[href="tel:988"]').count(),2);assert.equal(await page.locator('a[href="tel:988"]').count(),3);
   assert.deepEqual(await page.locator('#help-by-region a[href="tel:988"]').evaluateAll(as=>as.map(a=>{let h=a.closest('ul')?.previousElementSibling;return h&&h.tagName==='H3'?h.id:null;})),['help-us','help-canada']);await audit();
  }
 });
 await check('The complete book index has source and access limits without embeds or reader data fields',async()=>{
  await go('books');assert.equal(await page.locator('.book-grid article').count(),55);assert.ok((await page.locator('main').innerText()).includes('The Body Keeps the Score'));assert.equal(await page.locator('iframe,audio,video,input,textarea,form').count(),0);await audit();
 });
 await check('Reading and native reasoning disclosures work with JavaScript disabled',async()=>{
  const plain=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:844}}),p=await plain.newPage();
  try{
   for(const id of ['bkx-defenses-function','mh-depression-pa']){
    const response=await p.goto(base+'psychology/learn/'+id+'.html');assert.equal(response.status(),200);assert.equal(await p.locator('h1').count(),1);
    const d=p.locator('#reasoning-checks details').first();await d.locator('summary').click();assert.notEqual(await d.getAttribute('open'),null);
   }
   assert.deepEqual(await plain.cookies(),[]);
  }finally{await plain.close();}
 });
 await check('Print keeps closed explanation and reasoning content available',async()=>{
  await go('bkx-defenses-function');await page.emulateMedia({media:'print'});
  const d=page.locator('#reasoning-checks details').first();assert.equal(await d.getAttribute('open'),null);
  assert.equal(await d.evaluate(e=>getComputedStyle(e,'::details-content').contentVisibility),'visible');
  assert.ok(await d.locator('p').first().isVisible());await page.emulateMedia({media:'screen'});
 });
 await check('All source learning interactions are private and request only local runtime assets',async()=>{await audit();assert.deepEqual(errors,[]);assert.deepEqual(external,[]);assert.deepEqual(failures,[]);});
 await check('Previously unvisited learning, diagrams, facts and urgent help remain usable offline',async()=>{
  const offline=await browser.newContext(),p=await offline.newPage();
  try{
   await p.goto(base+'index.html');await p.evaluate(async url=>{await navigator.serviceWorker.register(url,{scope:'./'});await navigator.serviceWorker.ready;},base+'sw.js');await p.waitForFunction(()=>!!navigator.serviceWorker.controller,undefined,{timeout:60000});await offline.setOffline(true);
   for(const id of ['ps-pd-course','bb-hypothalamus-hpa','bkx-harris-values','mh-ocd-pa','help-pa','evidence']){await p.goto(base+'psychology/learn/'+id+'.html');assert.equal(await p.locator('h1').count(),1);}
   await p.goto(base+'psychology/learn/bb-hypothalamus-hpa.html');const d=p.locator('.learning-figure details').first();await d.locator('summary').click();assert.notEqual(await d.getAttribute('open'),null);
  }finally{await offline.close();}
 });
 report.status='PASS';
}catch(e){report.status='FAIL';report.error=e.stack;throw e;}
finally{await fs.writeFile(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n');await browser.close();await new Promise(r=>server.close(r));console.log(JSON.stringify({status:report.status,checks:report.checks.length,privacyAudits:report.privacyAudits,browser:report.browser}));}
