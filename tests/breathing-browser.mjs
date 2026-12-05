// Exact-file desktop Chromium checks for the optional, silent breathing room.
// Uses an isolated localhost origin and synthetic inputs. No clinical or device acceptance claim.
// Run: CHROMIUM_PATH=/path/to/chromium node tests/breathing-browser.mjs
import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {chromium} from 'playwright';

const require=createRequire(import.meta.url);
const root=path.resolve(fileURLToPath(new URL('../',import.meta.url)));
const core=require('../js/breathing-core.js');
const outRelative='evidence/mind-science/regression/breathing';
const out=path.join(root,outRelative);
const report={startedAt:new Date().toISOString(),browser:null,checks:[],runtimeErrors:[],requestFailures:[],externalRequests:[],privacyChecks:[],accessibleDescriptions:[],screenshots:[],limitations:[
 'Desktop Chromium, including narrow viewport emulation. No physical iPhone, Safari, VoiceOver or human usability acceptance.',
 'Spoken-cue checks inspect accessibility properties and live-region text changes, not actual speech delivery or queue behavior in a screen reader.',
 'Lifecycle checks include synthetic visibility/page transition events and an emulated delayed animation frame. Real device suspension still needs acceptance.',
 'Research and traditional-context copy require independent review. Browser tests do not establish clinical efficacy, individual safety or religious authority.',
 'Links are checked for local destinations and named external source addresses. This suite does not establish continuing remote source availability.'
]};
const inputs=['breathing.html','css/breathing.css','js/breathing-practices.js','js/breathing-core.js','js/breathing.js','meditation.html','practice-sources.html','tests/breathing-browser.mjs','tools/build-breathing-practices.mjs',...['even','longer-exhale','humming','find-your-pace','cyclic-sigh','belly-breathing','box','alternate-nostril','interface'].map(id=>'practice-data/breathing/'+id+'.json')];
const contexts=new Set();let server,browser,origin;
const stage=page=>page.locator('#pacer-stage');
const phase=page=>page.locator('#phase');

async function check(name,fn){
 try{await fn();report.checks.push({name,status:'passed'});}
 catch(error){report.checks.push({name,status:'failed',error:error.stack||String(error)});}
}

async function makePage(options={}){
 const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block',...options});
 contexts.add(context);
 context.on('request',request=>{if(new URL(request.url()).origin!==origin)report.externalRequests.push({url:request.url(),method:request.method()});});
 context.on('requestfailed',request=>report.requestFailures.push({url:request.url(),error:request.failure()?.errorText}));
 await context.addInitScript(()=>{
  window.__breathingAudit={storageReads:0,storageWrites:0,fetches:0,indexedDBOpens:0,beacons:0};
  for(const method of ['getItem','key']){
   const original=Storage.prototype[method];
   Storage.prototype[method]=function(...args){window.__breathingAudit.storageReads++;return original.apply(this,args);};
  }
  for(const method of ['setItem','removeItem','clear']){
   const original=Storage.prototype[method];
   Storage.prototype[method]=function(...args){window.__breathingAudit.storageWrites++;return original.apply(this,args);};
  }
  const fetch=window.fetch;
  window.fetch=function(...args){window.__breathingAudit.fetches++;return fetch.apply(this,args);};
  const open=IDBFactory.prototype.open;
  IDBFactory.prototype.open=function(...args){window.__breathingAudit.indexedDBOpens++;return open.apply(this,args);};
  const beacon=Navigator.prototype.sendBeacon;
  if(beacon)Navigator.prototype.sendBeacon=function(...args){window.__breathingAudit.beacons++;return beacon.apply(this,args);};
 });
 const page=await context.newPage();page.setDefaultTimeout(8000);
 page.on('pageerror',error=>report.runtimeErrors.push(error.message));
 await page.goto(origin+'/breathing.html');
 await page.waitForFunction(()=>!document.getElementById('breathing-start').disabled);
 return page;
}

async function audit(page,name){
 const value=await page.evaluate(()=>window.__breathingAudit);
 const cookies=(await page.context().cookies()).length;
 report.privacyChecks.push({name,...value,cookies});
 assert.deepEqual(value,{storageReads:0,storageWrites:0,fetches:0,indexedDBOpens:0,beacons:0});
 assert.equal(cookies,0);
}

async function scenario(name,fn,options={}){
 await check(name,async()=>{
  const page=await makePage(options);
  try{await fn(page);await audit(page,name);}
  finally{contexts.delete(page.context());await page.context().close();}
 });
}

async function useClock(page){await page.clock.install();await page.clock.pauseAt(new Date());}
async function selectPattern(page,id){
 if(await page.locator('#breathing-pattern').isVisible())await page.locator('#breathing-pattern').selectOption(id);
 else await page.locator(`.practice-choice[data-pattern="${id}"]`).click();
}
async function selectTimedPattern(page,id){
 await selectPattern(page,id);
 const record=core.getPractice(id);
 if(record.mode==='manual'&&record.paces.length){
  assert.equal(await stage(page).getAttribute('data-mode'),'manual','Selecting a manual-first practice must not opt in to timing.');
  await page.locator('#sigh-follow-pace').check();
  assert.equal(await stage(page).getAttribute('data-mode'),'paced');
  await stopped(page);
 }
}
async function selectPace(page,pace){
 if(!await page.locator('#guide-settings').evaluate(element=>element.open))await page.locator('#guide-settings > summary').click();
 await page.locator('#breathing-pace').selectOption(pace);
}
async function begin(page){await page.locator('#breathing-start').click();assert.equal(await stage(page).getAttribute('data-state'),'running');}
async function stopped(page){
 assert.equal(await stage(page).getAttribute('data-state'),'ready');
 assert.equal(await stage(page).getAttribute('data-phase'),null);
 const language=await page.locator('html').getAttribute('data-language')||'en';
 assert.equal(await phase(page).textContent(),core.ui.readyPhase[language]);
 assert.equal(await page.locator('#phase-count').textContent(),'');
 assert.equal(await page.locator('#breathing-start').isVisible(),true);
 assert.equal(await page.locator('#breathing-stop').isVisible(),false);
}
async function stop(page){await page.locator('#breathing-stop').click();await stopped(page);}
async function screenshot(page,name,fullPage=true){
 await page.screenshot({path:path.join(out,name),fullPage});report.screenshots.push(outRelative+'/'+name);
}
async function fits(page){assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'The document must fit the viewport width.');}
async function reachableControl(page,selector,label){
 const bounds=await page.locator(selector).boundingBox(),viewport=page.viewportSize();
 assert.ok(bounds&&bounds.width>=44&&bounds.height>=44,label+' must have a 44px touch target.');
 assert.ok(bounds.x>=0&&bounds.y>=0&&bounds.x+bounds.width<=viewport.width+1&&bounds.y+bounds.height<=viewport.height+1,
  `${label} must be visible without scrolling: ${JSON.stringify({bounds,viewport})}`);
 const hit=await page.locator(selector).evaluate(element=>{
  const bounds=element.getBoundingClientRect();
  const hit=document.elementFromPoint(bounds.x+bounds.width/2,bounds.y+bounds.height/2);
  return hit===element||element.contains(hit);
 });
 assert.equal(hit,true,label+' must not be covered by another element.');
}
async function cueFitsStage(page){
 const bounds=await page.locator('#pacer-stage').evaluate(element=>{
  const stage=element.getBoundingClientRect(),copy=element.querySelector('.pacer-copy').getBoundingClientRect();
  return {stage:{top:stage.top,bottom:stage.bottom,left:stage.left,right:stage.right},copy:{top:copy.top,bottom:copy.bottom,left:copy.left,right:copy.right}};
 });
 assert.ok(bounds.copy.top>=bounds.stage.top-1&&bounds.copy.bottom<=bounds.stage.bottom+1,
  'The complete cue must fit the stage without overlapping the phase sequence: '+JSON.stringify(bounds));
 assert.ok(bounds.copy.left>=bounds.stage.left-1&&bounds.copy.right<=bounds.stage.right+1,
  'The complete cue must fit the stage width: '+JSON.stringify(bounds));
}

try{
 await fs.mkdir(out,{recursive:true});
 report.inputSha256={};
 for(const input of inputs)report.inputSha256[input]=createHash('sha256').update(await fs.readFile(path.join(root,input))).digest('hex');
 await check('The frozen default remains a two-phase 5:5 physiological guide without holds',()=>{
  assert.equal(core.spec.kind,'physiology-tool');assert.equal(core.spec.practice,'paced-breathing');assert.equal(core.spec.cycleMs,10000);
  assert.deepEqual(core.spec.phases.map(part=>[part.kind,part.durationMs]),[['in',5000],['out',5000]]);
  assert.ok(Object.isFrozen(core)&&Object.isFrozen(core.spec)&&Object.isFrozen(core.spec.phases)&&core.spec.phases.every(Object.isFrozen));
  assert.equal(core.spec.hasHolds,false);
  for(let time=0;time<=30000;time+=10){const value=core.frame(time);assert.ok(['in','out'].includes(value.phase));assert.ok(value.scale>=.66&&value.scale<=1);}
 });
 server=http.createServer(async(request,response)=>{
  try{
   const url=new URL(request.url,'http://localhost');
   if(url.pathname==='/favicon.ico'){response.writeHead(204);response.end();return;}
   const relative=decodeURIComponent(url.pathname).slice(1)||'breathing.html';
   const filename=path.resolve(root,relative);
   if(!filename.startsWith(root+path.sep)){response.writeHead(403);response.end();return;}
   let body=await fs.readFile(filename);
   // Negative document-boundary test only. Runtime scripts and SRI pins are always served unchanged.
   if(relative==='breathing.html'&&url.searchParams.has('wrong-layer'))body=Buffer.from(body.toString().replace('data-content-layer="physiology-tool"','data-content-layer="scripture"'));
   if(relative==='breathing.html'&&url.searchParams.has('wrong-practice'))body=Buffer.from(body.toString().replace('data-practice-kind="paced-breathing"','data-practice-kind="simran"'));
   if(relative==='breathing.html'&&url.searchParams.has('missing-catalogue'))body=Buffer.from(body.toString().replace(/<script src="js\/breathing-practices\.js"[^>]*><\/script>/u,''));
   if(relative==='breathing.html'&&url.searchParams.has('no-fallback-choices'))body=Buffer.from(body.toString()
    .replace(/(<div class="practice-choices"[^>]*>)[\s\S]*?(<\/div>)/u,'$1$2')
    .replace(/(<select id="breathing-pattern"[^>]*>)[\s\S]*?(<\/select>)/u,'$1$2'));
   const types={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.svg':'image/svg+xml'};
   response.writeHead(200,{'Content-Type':types[path.extname(filename)]||'application/octet-stream','Cache-Control':'no-store'});response.end(body);
  }catch{response.writeHead(404);response.end('Not found');}
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));origin='http://127.0.0.1:'+server.address().port;
 browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});report.browser=browser.version();

 await scenario('The guide loads idle, defaults to no holds, and states its comfort and medical limits',async page=>{
  await stopped(page);assert.equal(await page.locator('html').getAttribute('data-content-layer'),'physiology-tool');
  assert.equal(await page.locator('#breathing-pattern').inputValue(),'even');assert.equal(await page.locator('#breathing-pace').inputValue(),'standard');
  assert.equal(await page.locator('#hold-notice').isVisible(),false);assert.equal(await page.locator('#skip-holds').isVisible(),false);
  assert.match(await page.locator('#comfort').textContent(),/gentle.*without taking bigger breaths/s);
  assert.match(await page.locator('#caution').textContent(),/Stop if.*dizzy.*normal breathing.*not treatment.*does not replace medical care/s);
  assert.equal(await page.locator('audio,video,iframe').count(),0);
  assert.match(await page.locator('meta[http-equiv="Content-Security-Policy"]').getAttribute('content'),/connect-src 'none'; media-src 'none'/);
  assert.equal(await page.locator('#phase-count').getAttribute('aria-hidden'),'true');
  assert.equal(await page.locator('#phase').getAttribute('aria-live'),'polite');
  await screenshot(page,'ready-390.png');
 });

 await scenario('The validated catalogue builds all choices even when HTML fallback choices are absent',async page=>{
  await page.goto(origin+'/breathing.html?no-fallback-choices=1');await page.waitForFunction(()=>!document.getElementById('breathing-start').disabled);
  assert.deepEqual(await page.locator('#breathing-pattern option').evaluateAll(elements=>elements.map(element=>element.value)),[...core.practiceIds]);
  assert.deepEqual(await page.locator('.practice-choice').evaluateAll(elements=>elements.map(element=>element.dataset.pattern)),[...core.practiceIds]);
  for(const id of core.practiceIds){await selectPattern(page,id);assert.equal(await page.locator('#pattern-title').textContent(),core.getPractice(id).name.en);}
 });

 await scenario('Chromium exposes the box hold warning to assistive technology only when box breathing is selected',async page=>{
  const accessibility=await page.context().newCDPSession(page);
  try{
   async function startDescription(selection){
    const {nodes}=await accessibility.send('Accessibility.getFullAXTree');
    const candidates=nodes.filter(node=>!node.ignored&&node.role?.value==='button'&&node.name?.value==='Begin breathing guide');
    assert.equal(candidates.length,1,'Exactly one exposed Begin button must be present in the accessibility tree.');
    const description=candidates[0].description?.value;
    assert.equal(typeof description,'string','The Begin button must expose its safety description.');
    assert.match(description,/Keep the breath gentle/);
    assert.match(description,/does not replace medical care/);
    report.accessibleDescriptions.push({selection,description});
    return description;
   }
   assert.doesNotMatch(await startDescription('default even'),/Box breathing includes two holds|Do not strain or wait for the cue/);
   await selectPattern(page,'longer-exhale');
   assert.doesNotMatch(await startDescription('longer exhale'),/Box breathing includes two holds|Do not strain or wait for the cue/);
   await selectPattern(page,'box');
   const boxDescription=await startDescription('box');
   assert.match(boxDescription,/Box breathing includes two holds/);
   assert.match(boxDescription,/Do not strain or wait for the cue if you need to breathe/);
   await page.locator('#skip-holds').click();
   assert.equal(await page.locator('#breathing-pattern').inputValue(),'even');
   assert.doesNotMatch(await startDescription('even after switching away from holds'),/Box breathing includes two holds|Do not strain or wait for the cue/);
  }finally{await accessibility.detach();}
 });

 await scenario('The manual sigh uses the whole source-backed sequence without a prescribed clock or holds',async page=>{
  await useClock(page);await selectPattern(page,'cyclic-sigh');
  assert.equal(await stage(page).getAttribute('data-mode'),'manual');
  assert.equal(await page.locator('#breathing-pace').isDisabled(),true);
  assert.equal(await page.locator('#hold-notice').isVisible(),false);assert.equal(await page.locator('#skip-holds').isVisible(),false);
  assert.equal(await page.locator('#manual-notice').isVisible(),true);
  assert.match(await page.locator('#manual-notice').textContent(),/Breathe normally while reading.*Do not hold your breath while waiting to tap/s);
  assert.match(await page.locator('#pace-adaptation').textContent(),/did not prescribe seconds.*adaptation.*not been clinically tested/s);
  const record=core.getPractice('cyclic-sigh');
  assert.equal(await page.locator('#phase-sequence li').count(),3);
  for(let index=0;index<3;index++){
   assert.equal(await page.locator('#phase-sequence li').nth(index).isVisible(),true);
   assert.equal(await page.locator('#phase-sequence li strong').nth(index).textContent(),record.phases[index].label.en);
   assert.equal(await page.locator('#phase-sequence .manual-step-detail').nth(index).textContent(),record.phases[index].detail.en);
  }
  assert.match(await page.locator('#pattern-evidence').textContent(),/small 2023 trial.*does not establish.*promise/s);
  assert.equal(await page.locator('#practice-source-link').getAttribute('href'),'practice-sources.html#study-balban');
  await begin(page);
  assert.equal(await stage(page).getAttribute('data-phase'),'instruction');
  assert.equal(await stage(page).getAttribute('data-motion'),'off');
  assert.equal(await page.locator('#phase-count').textContent(),'');
  const before=await page.locator('#pacer-orb').evaluate(element=>getComputedStyle(element).transform);
  await page.clock.runFor(20000);
  assert.equal(await page.locator('#phase-sequence li').nth(0).getAttribute('aria-current'),'step');
  assert.equal(await page.locator('#phase-count').textContent(),'');
  assert.equal(await page.locator('#pacer-orb').evaluate(element=>getComputedStyle(element).transform),before);
  for(const index of [1,2,0]){
   await page.locator('#breathing-next').click();
   assert.equal(await page.locator('#phase-sequence li').nth(index).getAttribute('aria-current'),'step');
   assert.equal(await page.locator('#phase-sequence li[aria-current]').count(),1);
   for(const item of await page.locator('#phase-sequence li').all())assert.equal(await item.isVisible(),true);
   assert.equal(await page.locator('#phase-count').textContent(),'');
  }
  await stop(page);assert.equal(await page.locator('#breathing-next').isVisible(),false);
 });

 await scenario('Manual pause, restart and delayed-frame recovery do not advance instructions or create a hold',async page=>{
  await useClock(page);await selectPattern(page,'cyclic-sigh');await begin(page);await page.locator('#breathing-next').click();
  await page.locator('#breathing-pause').click();
  assert.equal(await phase(page).textContent(),'Breathe naturally');assert.equal(await page.locator('#breathing-next').isVisible(),false);
  await begin(page);assert.equal(await page.locator('#phase-sequence li').nth(0).getAttribute('aria-current'),'step');
  await page.clock.fastForward(5000);await stopped(page);assert.match(await page.locator('#breathing-state').textContent(),/interruption/);
  await begin(page);await page.locator('#breathing-next').click();
  await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'));});await stopped(page);
  await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:false});document.dispatchEvent(new Event('visibilitychange'));});
  await page.clock.runFor(15000);await stopped(page);
 });

 await scenario('Optional sigh pacing requires an explicit choice and a separate Start, with the correct accessible context',async page=>{
  await useClock(page);await selectPattern(page,'cyclic-sigh');await stopped(page);
  assert.equal(await page.locator('#sigh-self-paced').isChecked(),true);
  assert.equal(await page.locator('#sigh-follow-pace').isChecked(),false);
  assert.equal(await page.locator('#sigh-timing-note').isVisible(),false);
  assert.equal(await page.locator('#return-self-paced').isVisible(),false);
  await page.clock.runFor(26000);await stopped(page);
  await page.locator('#sigh-follow-pace').check();await stopped(page);
  assert.equal(await stage(page).getAttribute('data-mode'),'paced');
  assert.equal(await page.locator('#breathing-pace').isDisabled(),false);
  assert.equal(await page.locator('#sigh-timing-note').textContent(),core.ui.sighTimingNote.en);
  assert.equal(await page.locator('#pace-adaptation').textContent(),core.ui.sighTimingNote.en);
  assert.equal(await page.locator('#manual-notice').isVisible(),false);
  assert.equal(await page.locator('#hold-notice').isVisible(),false);
  assert.equal(await page.locator('#sigh-paced-notice').textContent(),core.ui.sighPacedNotice.en);
  assert.equal(await page.locator('#practice-source-link').getAttribute('href'),'practice-sources.html#study-wang');
  assert.deepEqual(await page.locator('#phase-sequence li span').allTextContents(),['4s','1s','8s']);
  assert.equal(await page.locator('#phase').getAttribute('aria-live'),'off');
  assert.equal(await page.locator('#breathing-announcement').getAttribute('aria-live'),'polite');
  const accessibility=await page.context().newCDPSession(page);
  try{
   const {nodes}=await accessibility.send('Accessibility.getFullAXTree');
   const startNode=nodes.find(node=>!node.ignored&&node.role?.value==='button'&&node.name?.value===core.ui.begin.en);
   assert.ok(startNode,'The paced-sigh Start button must be exposed.');
   const description=startNode.description?.value;assert.equal(typeof description,'string');
   assert.ok(description.includes(core.ui.sighPacedNotice.en));assert.ok(description.includes(core.ui.sighTimingNote.en));
   assert.doesNotMatch(description,/Box breathing includes two holds|Do not hold your breath while waiting to tap/);
   report.accessibleDescriptions.push({selection:'English optional paced sigh',description});
  }finally{await accessibility.detach();}
  await page.clock.runFor(26000);await stopped(page);
  await begin(page);assert.equal(await stage(page).getAttribute('data-phase'),'in');
  assert.equal(await page.locator('#phase-count').textContent(),'4');
  assert.equal(await page.locator('#breathing-next').isVisible(),false);await stop(page);
 });

 await scenario('Paced sigh announces the optional second sip with inhalation rather than queuing a one-second spoken instruction',async page=>{
  await useClock(page);await selectTimedPattern(page,'cyclic-sigh');
  await page.evaluate(()=>{
   window.__sighAnnouncements=[];
   const element=document.getElementById('breathing-announcement');
   new MutationObserver(()=>{if(element.textContent)window.__sighAnnouncements.push(element.textContent);}).observe(element,{childList:true,subtree:true,characterData:true});
  });
  await begin(page);
  assert.equal(await page.locator('#breathing-announcement').textContent(),core.ui.sighInCue.en);
  assert.equal(await page.locator('#phase-detail').textContent(),core.ui.sighInDetail.en);
  await page.clock.runFor(4100);assert.equal(await stage(page).getAttribute('data-phase'),'top-up');
  assert.equal(await page.locator('#breathing-announcement').textContent(),core.ui.sighInCue.en);
  assert.equal(await page.locator('#phase-detail').textContent(),core.ui.sighSipDetail.en);
  await page.clock.runFor(1000);assert.equal(await stage(page).getAttribute('data-phase'),'out');
  assert.equal(await page.locator('#breathing-announcement').textContent(),core.ui.sighOutCue.en);
  assert.equal(await page.locator('#phase-detail').textContent(),core.ui.sighOutDetail.en);
  await page.clock.runFor(8000);assert.equal(await stage(page).getAttribute('data-phase'),'in');
  assert.deepEqual(await page.evaluate(()=>window.__sighAnnouncements),[core.ui.sighInCue.en,core.ui.sighOutCue.en,core.ui.sighInCue.en]);
  assert.equal(await page.locator('#phase-count').getAttribute('aria-hidden'),'true');
  await stop(page);assert.equal(await page.locator('#breathing-announcement').textContent(),'');
 });

 await scenario('Shorter sigh timing uses 3–1–6 throughout a full cycle and is explicitly an untested app adaptation',async page=>{
  await useClock(page);await selectTimedPattern(page,'cyclic-sigh');await selectPace(page,'shorter');await stopped(page);
  assert.equal(await page.locator('#sigh-timing-note').textContent(),core.ui.sighShorterNote.en);
  assert.equal(await page.locator('#pace-adaptation').textContent(),core.ui.sighShorterNote.en);
  assert.deepEqual(await page.locator('#phase-sequence li span').allTextContents(),['3s','1s','6s']);
  await begin(page);
  assert.equal(await stage(page).getAttribute('data-phase'),'in');assert.equal(await page.locator('#phase-count').textContent(),'3');
  await page.clock.runFor(2968);assert.equal(await stage(page).getAttribute('data-phase'),'in');
  await page.clock.runFor(64);assert.equal(await stage(page).getAttribute('data-phase'),'top-up');assert.equal(await page.locator('#phase-count').textContent(),'1');
  await page.clock.runFor(936);assert.equal(await stage(page).getAttribute('data-phase'),'top-up');
  await page.clock.runFor(64);assert.equal(await stage(page).getAttribute('data-phase'),'out');assert.equal(await page.locator('#phase-count').textContent(),'6');
  await page.clock.runFor(5936);assert.equal(await stage(page).getAttribute('data-phase'),'out');
  await page.clock.runFor(64);assert.equal(await stage(page).getAttribute('data-phase'),'in');assert.equal(await page.locator('#phase-count').textContent(),'3');
  await stop(page);
 });

 await scenario('Returning to self-paced instructions stops the timer, and reselecting cyclic sigh restores its untimed default',async page=>{
  await useClock(page);await selectTimedPattern(page,'cyclic-sigh');await begin(page);await page.clock.runFor(5100);
  await page.locator('#return-self-paced').click();await stopped(page);
  assert.equal(await stage(page).getAttribute('data-mode'),'manual');assert.equal(await page.locator('#sigh-self-paced').isChecked(),true);
  assert.equal(await page.locator('#breathing-pace').isDisabled(),true);assert.equal(await page.locator('#return-self-paced').isVisible(),false);
  assert.equal(await page.locator('#breathing-announcement').textContent(),'');
  assert.equal(await page.locator('#breathing-start').evaluate(element=>element===document.activeElement),true);
  await page.clock.runFor(26000);await stopped(page);
  await begin(page);assert.equal(await stage(page).getAttribute('data-phase'),'instruction');
  await page.locator('#breathing-next').click();assert.equal(await page.locator('#phase-sequence li').nth(1).getAttribute('aria-current'),'step');
  await page.locator('#sigh-follow-pace').check();await stopped(page);await selectPace(page,'shorter');await begin(page);
  await selectPattern(page,'cyclic-sigh');await stopped(page);
  assert.equal(await stage(page).getAttribute('data-mode'),'manual');assert.equal(await page.locator('#sigh-self-paced').isChecked(),true);
  assert.equal(await page.locator('#breathing-pace').inputValue(),'standard');
  assert.equal(await page.locator('#phase').getAttribute('aria-live'),'polite');
  await selectTimedPattern(page,'cyclic-sigh');await selectPattern(page,'even');await selectPattern(page,'cyclic-sigh');await stopped(page);
  assert.equal(await stage(page).getAttribute('data-mode'),'manual');assert.equal(await page.locator('#sigh-follow-pace').isChecked(),false);
 });

 await scenario('Changing sigh pace or language stops its timer and requires a fresh inhale with localized counts',async page=>{
  await useClock(page);await selectTimedPattern(page,'cyclic-sigh');await begin(page);await page.clock.runFor(4100);
  await selectPace(page,'shorter');await stopped(page);
  assert.equal(await stage(page).getAttribute('data-mode'),'paced');
  await page.clock.runFor(13000);await stopped(page);
  await begin(page);assert.equal(await page.locator('#phase-count').textContent(),'3');await page.clock.runFor(3100);
  await page.locator('#breathing-language').selectOption('pa');await stopped(page);
  assert.equal(await stage(page).getAttribute('data-mode'),'paced');assert.equal(await page.locator('#sigh-follow-pace').isChecked(),true);
  assert.equal(await page.locator('#sigh-timing-note').textContent(),core.ui.sighShorterNote.pa);
  assert.equal(await page.locator('#breathing-announcement').textContent(),'');
  await page.clock.runFor(13000);await stopped(page);
  await begin(page);assert.equal(await stage(page).getAttribute('data-phase'),'in');assert.equal(await page.locator('#phase-count').textContent(),'੩');
  await selectPace(page,'standard');await stopped(page);await begin(page);assert.equal(await page.locator('#phase-count').textContent(),'੪');
  await stop(page);
 });

 await scenario('Punjabi paced-sigh phase labels, counts, timing explanation and accessible context agree',async page=>{
  await useClock(page);await page.locator('#breathing-language').selectOption('pa');await selectTimedPattern(page,'cyclic-sigh');
  assert.deepEqual(await page.locator('#phase-sequence li span').allTextContents(),['੪ ਸਕਿੰਟ','੧ ਸਕਿੰਟ','੮ ਸਕਿੰਟ']);
  assert.doesNotMatch(await page.locator('#pace-label').textContent(),/[0-9]/);
  const accessibility=await page.context().newCDPSession(page);
  try{
   const {nodes}=await accessibility.send('Accessibility.getFullAXTree');
   const startNode=nodes.find(node=>!node.ignored&&node.role?.value==='button'&&node.name?.value===core.ui.begin.pa);
   const description=startNode?.description?.value;assert.equal(typeof description,'string');
   assert.ok(description.includes(core.ui.sighPacedNotice.pa));assert.ok(description.includes(core.ui.sighTimingNote.pa));
   assert.doesNotMatch(description,/The second sip|The approximate|ਗਰਭਵਤੀ|ਟੈਪ ਕਰਨ/);
   report.accessibleDescriptions.push({selection:'Punjabi optional paced sigh',description});
  }finally{await accessibility.detach();}
  await begin(page);assert.equal(await page.locator('#phase-count').textContent(),'੪');
  assert.equal(await page.locator('#breathing-announcement').textContent(),core.ui.sighInCue.pa);
  await page.clock.runFor(4100);assert.equal(await page.locator('#phase-count').textContent(),'੧');
  assert.equal(await phase(page).textContent(),core.getPractice('cyclic-sigh').phases[1].label.pa);
  await page.clock.runFor(1000);assert.equal(await page.locator('#phase-count').textContent(),'੮');
  assert.equal(await page.locator('#breathing-announcement').textContent(),core.ui.sighOutCue.pa);await stop(page);
 });

 await scenario('Punjabi changes visible instructions and controls, stops a hold, and never persists the choice',async page=>{
  await useClock(page);await selectPattern(page,'box');await begin(page);await page.clock.runFor(4100);
  await page.locator('#breathing-language').selectOption('pa');await stopped(page);
  assert.equal(await page.locator('html').getAttribute('lang'),'pa');assert.equal(await page.locator('html').getAttribute('data-language'),'pa');
  assert.equal(await page.locator('#pattern-title').textContent(),core.getPractice('box').name.pa);
  assert.equal(await page.locator('#breathing-start').textContent(),core.ui.begin.pa);
  assert.equal(await page.locator('#breathing-stop').textContent(),core.ui.stop.pa);
  assert.equal(await page.locator('#breathing-pace option[value="shorter"]').textContent(),core.ui.shorterPace.pa);
  assert.equal(await page.locator('#page-title [data-lang="en"]').isVisible(),false);
  assert.equal(await page.locator('#page-title [data-lang="pa"]').isVisible(),true);
  await begin(page);assert.equal(await phase(page).textContent(),core.getPattern('box').phases[0].labels.pa);
  await page.clock.runFor(4100);assert.equal(await phase(page).textContent(),core.getPattern('box').phases[1].labels.pa);
  await stop(page);await page.reload();await page.waitForFunction(()=>!document.getElementById('breathing-start').disabled);
  assert.equal(await page.locator('html').getAttribute('lang'),'en');assert.equal(await page.locator('#breathing-language').inputValue(),'en');
 });

 await scenario('Punjabi manual instructions all remain visible and language changes reset their emphasis',async page=>{
  await useClock(page);await page.locator('#breathing-language').selectOption('pa');await selectPattern(page,'cyclic-sigh');
  const record=core.getPractice('cyclic-sigh');
  for(let index=0;index<3;index++)assert.equal(await page.locator('#phase-sequence .manual-step-detail').nth(index).textContent(),record.phases[index].detail.pa);
  await begin(page);assert.equal(await page.locator('#breathing-next').textContent(),core.ui.nextInstruction.pa);
  await page.locator('#breathing-next').click();assert.equal(await page.locator('#phase-detail').textContent(),record.phases[1].label.pa);
  await page.locator('#breathing-language').selectOption('en');await stopped(page);
  assert.equal(await page.locator('#phase-sequence li[aria-current]').count(),0);
  await begin(page);assert.equal(await page.locator('#phase-sequence li').nth(0).getAttribute('aria-current'),'step');await stop(page);
 });

 await scenario('Actual Punjabi accessible descriptions contain the chosen-language warning only for the relevant practice',async page=>{
  await page.locator('#breathing-language').selectOption('pa');
  const accessibility=await page.context().newCDPSession(page);
  try{
   async function descriptionFor(id){
    await selectPattern(page,id);
    const {nodes}=await accessibility.send('Accessibility.getFullAXTree');
    const startNode=nodes.find(node=>!node.ignored&&node.role?.value==='button'&&node.name?.value===core.ui.begin.pa);
    assert.ok(startNode,'The translated Start button must be exposed.');
    const value=startNode.description?.value;assert.equal(typeof value,'string');assert.match(value,/[\u0a00-\u0a7f]/u);
    assert.doesNotMatch(value,/Keep the breath gentle|Box breathing includes two holds|Breathe normally while reading/);
    report.accessibleDescriptions.push({selection:'Punjabi '+id,description:value});return value;
   }
   assert.doesNotMatch(await descriptionFor('even'),/ਗਰਭਵਤੀ|ਟੈਪ ਕਰਨ/);
   assert.match(await descriptionFor('box'),/ਗਰਭਵਤੀ/);
   const manual=await descriptionFor('cyclic-sigh');assert.match(manual,/ਟੈਪ ਕਰਨ/);assert.doesNotMatch(manual,/ਗਰਭਵਤੀ/);
  }finally{await accessibility.detach();}
 });

 await scenario('An invalid language cannot start a session and a supported language restores the guide',async page=>{
  await begin(page);
  await page.locator('#breathing-language').evaluate(element=>{element.value='unsupported';element.dispatchEvent(new Event('change',{bubbles:true}));});
  await stopped(page);assert.equal(await page.locator('#breathing-start').isDisabled(),true);
  await page.locator('#breathing-language').selectOption('pa');await stopped(page);assert.equal(await page.locator('#breathing-start').isDisabled(),false);
 });

 await scenario('Allowlisted language links open Punjabi without storage and preserve the return-language choice',async page=>{
  await page.goto(origin+'/breathing.html?lang=pa');await page.waitForFunction(()=>!document.getElementById('breathing-start').disabled);
  assert.equal(await page.locator('html').getAttribute('lang'),'pa');assert.equal(await page.locator('#breathing-language').inputValue(),'pa');
  assert.equal(await page.locator('#breathing-start').textContent(),core.ui.begin.pa);
  const returns=page.locator('a[href^="meditation.html"]');assert.ok(await returns.count()>0);
  for(const href of await returns.evaluateAll(elements=>elements.map(element=>element.getAttribute('href'))))assert.equal(new URL(href,locationOrigin()).searchParams.get('lang'),'pa');
  await page.locator('#breathing-language').selectOption('en');
  for(const href of await returns.evaluateAll(elements=>elements.map(element=>element.getAttribute('href'))))assert.equal(new URL(href,locationOrigin()).searchParams.has('lang'),false);
  await page.goto(origin+'/breathing.html?lang=unsupported');await page.waitForFunction(()=>!document.getElementById('breathing-start').disabled);
  assert.equal(await page.locator('html').getAttribute('lang'),'en');
  function locationOrigin(){return origin+'/breathing.html';}
 });

 for(const id of core.ids){
  await scenario(`Standard ${id}: all phase boundaries, labels and current-step indicators follow the actual browser clock`,async page=>{
   await useClock(page);await selectTimedPattern(page,id);const pattern=core.getPattern(id);
   if(id==='box'){
    assert.equal(await page.locator('#hold-notice').isVisible(),true);
    assert.match(await page.locator('#hold-notice').textContent(),/Do not strain|need to breathe/);
    assert.equal(await page.locator('.box-track').isVisible(),true);
    assert.equal(await page.locator('#phase-sequence li').count(),4);
   }
   await page.locator('#breathing-start').focus();await page.keyboard.press('Enter');
   assert.equal(await page.locator('#breathing-stop').evaluate(element=>element===document.activeElement),true);
   let elapsed=0,offset=0;
   async function advanceTo(target){await page.clock.runFor(target-elapsed);elapsed=target;}
   for(let index=0;index<pattern.phases.length;index++){
    const part=pattern.phases[index];
    assert.equal(await stage(page).getAttribute('data-phase'),part.kind);
    assert.equal(await phase(page).textContent(),part.label);
    assert.equal(await page.locator('#phase-sequence li[aria-current="step"]').count(),1);
    assert.equal(await page.locator('#phase-sequence li').nth(index).getAttribute('aria-current'),'step');
    await advanceTo(offset+part.durationMs-32);
    assert.equal(await stage(page).getAttribute('data-phase'),part.kind);
    assert.equal(await page.locator('#phase-count').textContent(),'1');
    await advanceTo(offset+part.durationMs+32);
    assert.equal(await stage(page).getAttribute('data-phase'),pattern.phases[(index+1)%pattern.phases.length].kind);
    offset+=part.durationMs;
   }
   await stop(page);await page.clock.runFor(20000);await stopped(page);
  });
 }

 for(const id of ['even','box']){
  await scenario(`Shorter ${id}: adapted timings are labelled and used in the pacer`,async page=>{
   await useClock(page);await selectPattern(page,id);await selectPace(page,'shorter');
   assert.match(await page.locator('#pace-adaptation').textContent(),/comfort adaptation.*not the exact timing/s);
   const pattern=core.getPattern(id,'shorter');
   assert.match(await page.locator('#pace-label').textContent(),new RegExp(pattern.phases[0].durationMs/1000+' seconds in'));
   await begin(page);await page.clock.runFor(pattern.phases[0].durationMs-32);assert.equal(await stage(page).getAttribute('data-phase'),'in');
   await page.clock.runFor(64);assert.equal(await stage(page).getAttribute('data-phase'),pattern.phases[1].kind);await stop(page);
  });
 }

 await scenario('The box marker follows its sides while the circle stays fixed during a hold',async page=>{
  await useClock(page);await selectPattern(page,'box');await begin(page);
  await page.clock.runFor(2000);
  let marker=await page.locator('#box-dot').evaluate(element=>({x:Number(element.getAttribute('cx')),y:Number(element.getAttribute('cy'))}));
  assert.ok(Math.abs(marker.x-50)<1.5);assert.equal(marker.y,7);
  await page.clock.runFor(2100);assert.equal(await stage(page).getAttribute('data-phase'),'hold-in');
  const held=await page.locator('#pacer-orb').evaluate(element=>getComputedStyle(element).transform);
  await page.clock.runFor(1900);
  assert.equal(await page.locator('#pacer-orb').evaluate(element=>getComputedStyle(element).transform),held);
  marker=await page.locator('#box-dot').evaluate(element=>({x:Number(element.getAttribute('cx')),y:Number(element.getAttribute('cy'))}));
  assert.equal(marker.x,93);assert.ok(Math.abs(marker.y-50)<1.5);await stop(page);
 });

 await scenario('Pausing during a hold gives a neutral cue; restart begins a fresh inhale',async page=>{
  await useClock(page);await selectPattern(page,'box');await begin(page);await page.clock.runFor(4100);
  assert.equal(await stage(page).getAttribute('data-phase'),'hold-in');await page.locator('#breathing-pause').click();
  assert.equal(await stage(page).getAttribute('data-state'),'paused');assert.equal(await stage(page).getAttribute('data-phase'),null);
  assert.equal(await phase(page).textContent(),'Breathe naturally');assert.equal(await page.locator('#phase-count').textContent(),'');
  assert.equal(await page.locator('#phase-sequence li[aria-current]').count(),0);
  assert.equal(await page.locator('#breathing-start').evaluate(element=>element===document.activeElement),true);
  await page.clock.runFor(9000);assert.equal(await phase(page).textContent(),'Breathe naturally');
  await begin(page);assert.equal(await stage(page).getAttribute('data-phase'),'in');assert.equal(await page.locator('#phase-count').textContent(),'4');
  await page.clock.runFor(3500);assert.equal(await stage(page).getAttribute('data-phase'),'in');await stop(page);
 });

 await scenario('Switching away from holds selects 4:4, stops, and requires a fresh Start',async page=>{
  await useClock(page);await selectPattern(page,'box');await begin(page);await page.clock.runFor(4100);
  await page.locator('#skip-holds').click();await stopped(page);
  assert.equal(await page.locator('#breathing-pattern').inputValue(),'even');assert.equal(await page.locator('#breathing-pace').inputValue(),'shorter');
  assert.equal(await page.locator('#hold-notice').isVisible(),false);assert.equal(await page.locator('#skip-holds').isVisible(),false);
  assert.match(await page.locator('#pace-label').textContent(),/4 seconds in.*4 seconds out.*No holds/);
  await page.clock.runFor(16000);await stopped(page);await begin(page);assert.equal(await stage(page).getAttribute('data-phase'),'in');await stop(page);
 });

 await scenario('Changing a pattern or pace stops a running guide instead of inheriting its clock',async page=>{
  await useClock(page);await begin(page);await page.clock.runFor(3000);await selectPattern(page,'longer-exhale');await stopped(page);
  await begin(page);await page.clock.runFor(5000);assert.equal(await stage(page).getAttribute('data-phase'),'out');
  await selectPace(page,'shorter');await stopped(page);await page.clock.runFor(12000);await stopped(page);
  await begin(page);assert.equal(await stage(page).getAttribute('data-phase'),'in');assert.equal(await page.locator('#phase-count').textContent(),'3');await stop(page);
 });

 await scenario('Invalid pattern and pace selections fail closed and can recover through a valid choice',async page=>{
  await begin(page);
  await page.locator('#breathing-pattern').evaluate(element=>{element.value='unsupported';element.dispatchEvent(new Event('change',{bubbles:true}));});
  await stopped(page);assert.equal(await page.locator('#breathing-start').isDisabled(),true);
  await page.locator('#breathing-start').evaluate(element=>element.click());await stopped(page);
  await selectPattern(page,'even');assert.equal(await page.locator('#breathing-start').isDisabled(),false);await begin(page);
  await page.locator('#breathing-pace').evaluate(element=>{element.value='unsupported';element.dispatchEvent(new Event('change',{bubbles:true}));});
  await stopped(page);assert.equal(await page.locator('#breathing-start').isDisabled(),true);
  await selectPace(page,'standard');assert.equal(await page.locator('#breathing-start').isDisabled(),false);await stopped(page);
 });

 await scenario('Escape stops a hold, exits focus view, and restores Start focus',async page=>{
  await useClock(page);await selectPattern(page,'box');await page.locator('#focus-guide').click();await begin(page);await page.clock.runFor(4100);
  await page.keyboard.press('Escape');await stopped(page);assert.equal(await page.locator('html').getAttribute('data-focus-guide'),'off');
  assert.equal(await page.locator('#focus-guide').getAttribute('aria-pressed'),'false');
  assert.equal(await page.locator('#breathing-start').evaluate(element=>element===document.activeElement),true);await page.clock.runFor(10000);await stopped(page);
 });

 for(const initialState of ['running','paused']){
  await scenario(`Hiding a ${initialState} guide stops it; becoming visible does not resume it`,async page=>{
   await useClock(page);await begin(page);if(initialState==='paused')await page.locator('#breathing-pause').click();
   await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'));});await stopped(page);
   await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:false});document.dispatchEvent(new Event('visibilitychange'));});
   await page.clock.runFor(12000);await stopped(page);
  });
 }

 await scenario('Page exit and a persisted page return leave an active guide stopped',async page=>{
  await useClock(page);await begin(page);
  await page.evaluate(()=>window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true})));await stopped(page);
  await page.evaluate(()=>window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true})));await page.clock.runFor(15000);await stopped(page);
 });

 await scenario('A delayed animation frame stops instead of jumping into a missed hold',async page=>{
  await useClock(page);await selectPattern(page,'box');await begin(page);await page.clock.runFor(1000);
  await page.clock.fastForward(5000);await stopped(page);
  assert.match(await page.locator('#breathing-state').textContent(),/interruption/);
  await page.clock.runFor(20000);await stopped(page);
 });

 for(const initialState of ['running','paused']){
  await scenario(`Hiding a ${initialState} paced sigh cancels its clock and spoken cue without resuming`,async page=>{
   await useClock(page);await selectTimedPattern(page,'cyclic-sigh');await begin(page);await page.clock.runFor(4100);
   if(initialState==='paused')await page.locator('#breathing-pause').click();
   await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'));});await stopped(page);
   assert.equal(await page.locator('#breathing-announcement').textContent(),'');
   await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:false});document.dispatchEvent(new Event('visibilitychange'));});
   await page.clock.runFor(26000);await stopped(page);
   assert.equal(await stage(page).getAttribute('data-mode'),'paced','Visibility changes do not silently replace the chosen mode.');
   await begin(page);assert.equal(await stage(page).getAttribute('data-phase'),'in');assert.equal(await page.locator('#phase-count').textContent(),'4');await stop(page);
  });
 }

 await scenario('Escape and page transitions cancel paced-sigh cues and do not resume a partial breath',async page=>{
  await useClock(page);await selectTimedPattern(page,'cyclic-sigh');await page.locator('#focus-guide').click();await begin(page);await page.clock.runFor(4100);
  await page.keyboard.press('Escape');await stopped(page);
  assert.equal(await page.locator('#breathing-announcement').textContent(),'');assert.equal(await page.locator('html').getAttribute('data-focus-guide'),'off');
  assert.equal(await page.locator('#breathing-start').evaluate(element=>element===document.activeElement),true);
  await begin(page);await page.clock.runFor(5100);
  await page.evaluate(()=>window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true})));await stopped(page);
  await page.evaluate(()=>window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true})));await page.clock.runFor(26000);await stopped(page);
  assert.equal(await page.locator('#breathing-announcement').textContent(),'');
 });

 await scenario('A frame delayed longer than the one-second sigh cue stops instead of skipping into the next phase',async page=>{
  await useClock(page);await selectTimedPattern(page,'cyclic-sigh');await begin(page);await page.clock.runFor(3000);
  await page.clock.fastForward(1250);await stopped(page);
  assert.match(await page.locator('#breathing-state').textContent(),/interruption/);
  assert.equal(await page.locator('#breathing-announcement').textContent(),'');
  await page.clock.runFor(26000);await stopped(page);
 });

 await scenario('Actual scrolling away from the visual guide stops it and returning does not restart it',async page=>{
  await begin(page);
  await page.evaluate(()=>window.scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'}));
  await page.waitForFunction(()=>document.getElementById('pacer-stage').getBoundingClientRect().bottom<=0);
  await page.waitForFunction(()=>document.getElementById('pacer-stage').dataset.state==='ready');
  assert.match(await page.locator('#breathing-state').textContent(),/off screen/);
  await page.locator('#pacer-card').scrollIntoViewIfNeeded();await stopped(page);
 });

 await scenario('A manual still guide keeps text cues moving without moving the orb or box marker',async page=>{
  await useClock(page);await selectPattern(page,'box');await page.locator('#guide-settings > summary').click();await page.locator('#show-motion').uncheck();
  await begin(page);
  const before=await page.locator('#pacer-stage').evaluate(element=>({orb:getComputedStyle(element.querySelector('#pacer-orb')).transform,x:element.querySelector('#box-dot').getAttribute('cx'),y:element.querySelector('#box-dot').getAttribute('cy')}));
  await page.clock.runFor(4100);assert.equal(await stage(page).getAttribute('data-phase'),'hold-in');
  const after=await page.locator('#pacer-stage').evaluate(element=>({orb:getComputedStyle(element.querySelector('#pacer-orb')).transform,x:element.querySelector('#box-dot').getAttribute('cx'),y:element.querySelector('#box-dot').getAttribute('cy')}));
  assert.deepEqual(after,before);assert.equal(await stage(page).getAttribute('data-motion'),'off');await stop(page);
 });

 await scenario('Reduced motion starts still, cannot accidentally be overridden, and retains phase guidance',async page=>{
  await useClock(page);await page.locator('#guide-settings > summary').click();
  assert.equal(await page.locator('#show-motion').isChecked(),false);assert.equal(await page.locator('#show-motion').isDisabled(),true);
  assert.equal(await page.locator('#motion-note').isVisible(),true);assert.equal(await stage(page).getAttribute('data-motion'),'off');
  await begin(page);const before=await page.locator('#pacer-orb').evaluate(element=>getComputedStyle(element).transform);
  await page.clock.runFor(5100);assert.equal(await phase(page).textContent(),'Breathe out');
  assert.equal(await page.locator('#pacer-orb').evaluate(element=>getComputedStyle(element).transform),before);
  await screenshot(page,'reduced-motion-390.png',false);await stop(page);
 },{reducedMotion:'reduce'});

 await scenario('Reduced-motion paced sigh keeps its three visual cues and exit controls without moving the orb',async page=>{
  await useClock(page);await selectTimedPattern(page,'cyclic-sigh');
  assert.equal(await page.locator('#show-motion').isChecked(),false);assert.equal(await page.locator('#show-motion').isDisabled(),true);
  assert.equal(await stage(page).getAttribute('data-motion'),'off');
  await begin(page);const before=await page.locator('#pacer-orb').evaluate(element=>getComputedStyle(element).transform);
  await page.clock.runFor(4100);assert.equal(await stage(page).getAttribute('data-phase'),'top-up');
  assert.equal(await page.locator('#pacer-orb').evaluate(element=>getComputedStyle(element).transform),before);
  await page.clock.runFor(1000);assert.equal(await stage(page).getAttribute('data-phase'),'out');
  assert.equal(await page.locator('#pacer-orb').evaluate(element=>getComputedStyle(element).transform),before);
  await reachableControl(page,'#breathing-stop','Stop');await reachableControl(page,'#return-self-paced','Return to self-paced instructions');await cueFitsStage(page);
  await screenshot(page,'paced-sigh-reduced-motion-390.png',false);await stop(page);
 },{reducedMotion:'reduce'});

 await scenario('A live reduced-motion preference change stops visual motion without stopping text guidance',async page=>{
  await useClock(page);await begin(page);await page.clock.runFor(1000);await page.emulateMedia({reducedMotion:'reduce'});
  await page.waitForFunction(()=>document.getElementById('show-motion').disabled);
  assert.equal(await stage(page).getAttribute('data-motion'),'off');
  const before=await page.locator('#pacer-orb').evaluate(element=>getComputedStyle(element).transform);
  await page.clock.runFor(4100);assert.equal(await phase(page).textContent(),'Breathe out');
  assert.equal(await page.locator('#pacer-orb').evaluate(element=>getComputedStyle(element).transform),before);
  await page.emulateMedia({reducedMotion:'no-preference'});await page.waitForFunction(()=>!document.getElementById('show-motion').disabled);
  assert.equal(await page.locator('#show-motion').isChecked(),false);assert.equal(await stage(page).getAttribute('data-motion'),'off');await stop(page);
 });

 for(const viewport of [{width:320,height:568},{width:390,height:844}]){
  for(const mode of ['normal','focus']){
   for(const id of ['even','box']){
    await scenario(`${mode} view at ${viewport.width}×${viewport.height}, ${id}: keyboard access and reachable exit controls`,async page=>{
     await useClock(page);await selectPattern(page,id);await fits(page);
     if(mode==='focus'){
      await page.locator('#focus-guide').focus();await page.keyboard.press('Enter');
      assert.equal(await page.locator('html').getAttribute('data-focus-guide'),'on');
      assert.equal(await page.locator('#focus-guide').getAttribute('aria-pressed'),'true');
     }
     await page.locator('#breathing-start').focus();await page.keyboard.press('Enter');
     // Measure immediately after the app's own positioning; no locator action may scroll the controls into view first.
     await reachableControl(page,'#breathing-stop','Stop');
     if(id==='box')await reachableControl(page,'#skip-holds','Switch to no holds');
     await fits(page);
     if(mode==='focus'&&viewport.width===390&&id==='box')await screenshot(page,'box-focus-390.png',false);
     if(mode==='focus'&&viewport.width===320&&id==='even')await screenshot(page,'focus-320.png',false);
     if(mode==='normal'&&viewport.width===320&&id==='box')await screenshot(page,'box-active-320.png',false);
     await page.keyboard.press('Enter');await stopped(page);
     if(mode==='focus'){await page.locator('#focus-guide').click();assert.equal(await page.locator('html').getAttribute('data-focus-guide'),'off');}
    },{viewport});
   }
  }
 }

 for(const language of ['en','pa']){
  for(const mode of ['normal','focus']){
   await scenario(`${language} manual ${mode} view at 320×568: Stop and Next remain reachable`,async page=>{
    await useClock(page);await page.locator('#breathing-language').selectOption(language);await selectPattern(page,'cyclic-sigh');
    if(mode==='focus')await page.locator('#focus-guide').click();
    await begin(page);
    await reachableControl(page,'#breathing-stop','Stop');await reachableControl(page,'#breathing-next','Next instruction');await fits(page);
    assert.equal(await page.locator('#phase-sequence li').count(),3);
    await screenshot(page,`manual-${language}-${mode}-320.png`,false);
    await stop(page);
   },{viewport:{width:320,height:568}});
  }
 }

 for(const viewport of [{width:320,height:568},{width:390,height:844},{width:667,height:375},{width:844,height:390}]){
  for(const language of ['en','pa']){
   for(const mode of ['normal','focus']){
    await scenario(`${language} paced sigh ${mode} at ${viewport.width}×${viewport.height}: complete cues, Stop and self-paced exit fit`,async page=>{
     await useClock(page);await page.locator('#breathing-language').selectOption(language);await selectTimedPattern(page,'cyclic-sigh');
     if(mode==='focus')await page.locator('#focus-guide').click();
     await page.locator('#breathing-start').focus();await page.keyboard.press('Enter');
     assert.equal(await stage(page).getAttribute('data-state'),'running');
     assert.equal(await page.locator('#breathing-stop').evaluate(element=>element===document.activeElement),true);
     // These measurements occur before any locator action can scroll a control into view.
     for(const elapsed of [0,4100,1000]){
      if(elapsed)await page.clock.runFor(elapsed);
      await reachableControl(page,'#breathing-stop','Stop');
      await reachableControl(page,'#return-self-paced','Return to self-paced instructions');
      await cueFitsStage(page);await fits(page);
     }
     await screenshot(page,`paced-sigh-${language}-${mode}-${viewport.width}.png`,false);
     await page.locator('#return-self-paced').click();await stopped(page);
     assert.equal(await stage(page).getAttribute('data-mode'),'manual');
     await fits(page);
    },{viewport});
   }
  }
 }

 for(const mode of ['normal','focus']){
  await scenario(`Punjabi box ${mode} view at 320×568: Stop and switching away from holds remain reachable`,async page=>{
   await useClock(page);await page.locator('#breathing-language').selectOption('pa');await selectPattern(page,'box');
   if(mode==='focus')await page.locator('#focus-guide').click();
   await begin(page);
   await reachableControl(page,'#breathing-stop','Stop');await reachableControl(page,'#skip-holds','Switch to no holds');await fits(page);
   if(mode==='focus')await screenshot(page,'box-pa-focus-320.png',false);
   await stop(page);
  },{viewport:{width:320,height:568}});
 }


 // ---- Breathing-room completion: new practices, session ending, device options and the check-in. ----
 async function withDevices(page,{wake=true,vibrate=true}={}){
  await page.addInitScript(({wake,vibrate})=>{
   const audit=window.__deviceAudit={wakeRequests:0,wakeReleases:0,contexts:0,closed:0,tones:[],vibrations:[]};
   Object.defineProperty(Navigator.prototype,'wakeLock',{configurable:true,get(){
    return wake?{request:()=>{audit.wakeRequests++;return Promise.resolve({release(){audit.wakeReleases++;return Promise.resolve();}});}}:undefined;
   }});
   class Context{
    constructor(){audit.contexts++;this.state='running';this.currentTime=0;this.destination={};}
    createOscillator(){const oscillator={type:'',frequency:{value:0},connect(){},start(){audit.tones.push(oscillator.frequency.value);},stop(){}};return oscillator;}
    createGain(){return {gain:{setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){}};}
    resume(){return Promise.resolve();}
    close(){this.state='closed';audit.closed++;return Promise.resolve();}
   }
   window.AudioContext=Context;window.webkitAudioContext=undefined;
   if(vibrate)Navigator.prototype.vibrate=function(pattern){audit.vibrations.push(pattern);return true;};
   else delete Navigator.prototype.vibrate;
  },{wake,vibrate});
  await page.reload();await page.waitForFunction(()=>!document.getElementById('breathing-start').disabled);
 }
 const devices=page=>page.evaluate(()=>structuredClone(window.__deviceAudit));
 async function openSettings(page){if(!await page.locator('#guide-settings').evaluate(element=>element.open))await page.locator('#guide-settings > summary').click();}

 await scenario('Each new practice names its origin, a specific caution and a real evidence section in both languages',async page=>{
  for(const id of ['humming','find-your-pace','belly-breathing','alternate-nostril']){
   const record=core.getPractice(id);
   await selectPattern(page,id);
   assert.equal(await page.locator('#pattern-title').textContent(),record.name.en);
   assert.equal(await page.locator('#pattern-caution').textContent(),record.caution.en);
   assert.equal(await page.locator('#pattern-origin').textContent(),record.origin.en);
   assert.equal(await page.locator('#pattern-evidence').textContent(),record.evidence.en);
   assert.equal(await page.locator('#practice-source-link').getAttribute('href'),'practice-sources.html#'+record.sourceIds[0]);
   assert.match(await page.locator('#breathing-start').getAttribute('aria-describedby'),/pattern-caution/);
  }
  await page.locator('#breathing-language').selectOption('pa');
  for(const id of ['humming','alternate-nostril']){
   await selectPattern(page,id);
   assert.equal(await page.locator('#pattern-origin').textContent(),core.getPractice(id).origin.pa);
   assert.match(await page.locator('#pattern-caution').textContent(),/[਀-੿]/u);
  }
  assert.match(await page.locator('#pattern-origin').textContent(),/ਹਠ ਯੋਗ ਪ੍ਰਦੀਪਿਕਾ/);
  const groups=await page.locator('#breathing-pattern optgroup').evaluateAll(elements=>elements.map(element=>[element.label,[...element.children].map(option=>option.value)]));
  assert.deepEqual(groups,[[core.ui.coreGroup.pa,['even','longer-exhale','humming','find-your-pace','cyclic-sigh','belly-breathing']],[core.ui.moreGroup.pa,['box','alternate-nostril']]]);
 });

 await scenario('Find your pace lists six named slow rates, starts at six a minute and paces the chosen rate',async page=>{
  await useClock(page);await selectPattern(page,'find-your-pace');await openSettings(page);
  assert.deepEqual(await page.locator('#breathing-pace option').evaluateAll(options=>options.map(option=>[option.value,option.textContent])),
   core.pacesFor('find-your-pace').map(pace=>[pace,core.getPattern('find-your-pace',pace).breathsPerMinute+' breaths a minute']));
  assert.equal(await page.locator('#breathing-pace').inputValue(),'bpm-6');
  assert.equal(await page.locator('#pace-select-label').textContent(),core.ui.bpmLabel.en);
  assert.match(await page.locator('#pace-adaptation').textContent(),/does not measure you/);
  await page.locator('#breathing-pace').selectOption('bpm-4-5');
  assert.match(await page.locator('#pace-label').textContent(),/^4\.5 breaths a minute · 6\.7 seconds in · 6\.7 seconds out · No holds$/);
  await begin(page);
  await page.clock.runFor(6667-40);assert.equal(await phase(page).textContent(),'Breathe in');
  await page.clock.runFor(80);assert.equal(await phase(page).textContent(),'Breathe out');
  await page.clock.runFor(6667);assert.equal(await phase(page).textContent(),'Breathe in');
  await stop(page);
  await selectPattern(page,'even');await openSettings(page);
  assert.deepEqual(await page.locator('#breathing-pace option').evaluateAll(options=>options.map(option=>option.value)),['standard','shorter']);
  assert.equal(await page.locator('#pace-select-label').textContent(),core.ui.phaseLengthLabel.en);
 });

 for(const language of ['en','pa']){
  await scenario(`Alternate-nostril cues name the side at each change and keep Stop reachable at 320×568 (${language})`,async page=>{
   await useClock(page);if(language==='pa')await page.locator('#breathing-language').selectOption('pa');
   await selectPattern(page,'alternate-nostril');
   assert.equal(await page.locator('#pace-label').textContent(),language==='pa'?'ਹਰ ਪਾਸੇ ੪ ਸਕਿੰਟ · ਸਾਹ ਰੋਕਣਾ ਨਹੀਂ':'4 seconds each side · No holds');
   await begin(page);
   const labels=core.getPractice('alternate-nostril').phases.map(part=>part.label[language]);
   for(const [index,label] of labels.entries()){
    if(index)await page.clock.runFor(4000);else await page.clock.runFor(64);
    assert.equal(await phase(page).textContent(),label);
    assert.equal(await page.locator('#phase-sequence li[aria-current="step"]').evaluate(element=>[...element.parentElement.children].indexOf(element)),index);
   }
   await reachableControl(page,'#breathing-stop','Stop');await fits(page);await cueFitsStage(page);
   await screenshot(page,`alternate-nostril-${language}-320.png`,false);
   await stop(page);
  },{viewport:{width:320,height:568}});
 }

 await scenario('The belly-breathing lesson is read at its own pace, with no timer, tones or session length',async page=>{
  await useClock(page);await selectPattern(page,'belly-breathing');
  assert.equal(await page.locator('#session-row').isVisible(),false);assert.equal(await page.locator('#breathing-pace').isDisabled(),true);
  assert.equal(await page.locator('#breathing-start').textContent(),core.ui.beginLesson.en);
  assert.equal(await page.locator('#manual-notice').textContent(),core.ui.lessonNotice.en);
  assert.equal(await page.locator('#phase-sequence li').count(),5);
  assert.equal(await page.locator('#phase-sequence').getAttribute('aria-label'),core.ui.lessonSequence.en);
  await page.locator('#breathing-start').click();assert.equal(await stage(page).getAttribute('data-state'),'running');
  assert.equal(await phase(page).textContent(),'Step 1 of 5');assert.equal(await page.locator('#phase-count').textContent(),'');
  await page.clock.runFor(1000);await page.clock.runFor(1000);
  assert.equal(await phase(page).textContent(),'Step 1 of 5','A lesson never advances by itself.');
  for(let step=2;step<=5;step++){await page.locator('#breathing-next').click();assert.equal(await phase(page).textContent(),`Step ${step} of 5`);}
  assert.equal(await page.locator('#breathing-next').textContent(),core.ui.firstStep.en);
  assert.equal(await page.locator('#phase-detail').textContent(),core.getPractice('belly-breathing').phases[4].label.en);
  await screenshot(page,'lesson-390.png',false);
  await page.locator('#breathing-next').click();assert.equal(await phase(page).textContent(),'Step 1 of 5');
  await page.locator('#breathing-pause').click();
  assert.equal(await page.locator('#breathing-state').textContent(),core.ui.lessonPausedStatus.en);
  assert.equal(await page.locator('#breathing-start').textContent(),core.ui.restartLesson.en);
  await page.locator('#breathing-stop').click();await stopped(page);
 });

 for(const [id,cycle] of [['humming',10000],['alternate-nostril',16000]]){
  await scenario(`A one-minute ${id} session ends on a whole round, breathes normally, then completes quietly`,async page=>{
   await useClock(page);await selectPattern(page,id);
   assert.equal(await page.locator('#session-length').inputValue(),'3');
   await page.locator('#session-length').selectOption('1');
   await begin(page);await page.clock.runFor(64);
   assert.equal(await page.locator('#session-row').isVisible(),false);
   assert.equal(await page.locator('#session-remaining').textContent(),core.ui.remainingUnderMinute.en);
   const end=Math.ceil(60000/cycle)*cycle;
   await page.clock.runFor(60000-64+200);
   assert.equal(await page.locator('#session-remaining').textContent(),end>60000?core.ui.finishingBreath.en:core.ui.remainingUnderMinute.en);
   assert.equal(await stage(page).getAttribute('data-state'),end>60000?'running':'closing');
   await page.clock.runFor(end-60200+200);
   assert.equal(await stage(page).getAttribute('data-state'),'closing');
   assert.equal(await phase(page).textContent(),core.ui.closingPhase.en);
   assert.equal(await page.locator('#breathing-state').textContent(),core.ui.closingStatus.en);
   assert.equal(await page.locator('#breathing-pause').isVisible(),false);assert.equal(await page.locator('#breathing-stop').isVisible(),true);
   assert.equal(await page.locator('#phase-sequence li[aria-current]').count(),0);
   if(id==='humming')await screenshot(page,'closing-390.png',false);
   await page.clock.runFor(18000);assert.equal(await stage(page).getAttribute('data-state'),'closing');
   await page.clock.runFor(2500);
   await stopped(page);assert.equal(await page.locator('#breathing-state').textContent(),core.ui.completeStatus.en);
   assert.equal(await page.locator('#session-row').isVisible(),true);
  });
 }

 await scenario('Until I stop keeps a guide running past the three-minute default, and paced sighs suggest five minutes',async page=>{
  await useClock(page);await selectPattern(page,'longer-exhale');await page.locator('#session-length').selectOption('0');
  await begin(page);await page.clock.runFor(200000);
  assert.equal(await stage(page).getAttribute('data-state'),'running');assert.equal(await page.locator('#session-remaining').isVisible(),false);
  await stop(page);
  const fresh=await makePage();
  try{
   await selectTimedPattern(fresh,'cyclic-sigh');assert.equal(await fresh.locator('#session-length').inputValue(),'5');
   await selectPattern(fresh,'even');assert.equal(await fresh.locator('#session-length').inputValue(),'3');
   await fresh.locator('#session-length').selectOption('10');await selectPattern(fresh,'humming');
   assert.equal(await fresh.locator('#session-length').inputValue(),'10','A length the person chose is kept.');
   await audit(fresh,'session length defaults');
  }finally{await fresh.context().close();}
 });

 await scenario('Screen wake is requested on Begin and released on every exit; an unsupported browser is told plainly',async page=>{
  await withDevices(page);await useClock(page);
  await begin(page);await page.clock.runFor(64);assert.deepEqual([(await devices(page)).wakeRequests,(await devices(page)).wakeReleases],[1,0]);
  await stop(page);assert.equal((await devices(page)).wakeReleases,1);
  await begin(page);await page.clock.runFor(64);await page.locator('#breathing-pause').click();assert.equal((await devices(page)).wakeReleases,2);
  await page.locator('#breathing-stop').click();
  await openSettings(page);await page.locator('#keep-awake').uncheck();
  await begin(page);await page.clock.runFor(64);assert.equal((await devices(page)).wakeRequests,2);assert.equal(await page.locator('#device-note').isVisible(),false);
  await stop(page);
  const unsupported=await makePage();
  try{
   await withDevices(unsupported,{wake:false});await begin(unsupported);
   assert.equal(await unsupported.locator('#device-note').textContent(),core.ui.wakeUnsupported.en);
   await unsupported.locator('#breathing-stop').click();assert.equal(await unsupported.locator('#device-note').isVisible(),false);
   await audit(unsupported,'wake unsupported');
  }finally{await unsupported.context().close();}
 });

 await scenario('Tones and vibration stay off until chosen, then mark each change and close with the guide',async page=>{
  await withDevices(page);await useClock(page);
  await begin(page);await page.clock.runFor(10500);
  assert.deepEqual(await devices(page).then(value=>[value.contexts,value.tones.length,value.vibrations.length]),[0,0,0]);
  await stop(page);
  await openSettings(page);assert.equal(await page.locator('#vibration-choice').isVisible(),true);
  await page.locator('#soft-tones').check();await page.locator('#gentle-vibration').check();
  await begin(page);await page.clock.runFor(10500);
  const running=await devices(page);
  assert.equal(running.contexts,1);assert.deepEqual(running.tones,[392,330,392]);assert.deepEqual(running.vibrations,[30,[30,60,30],30]);
  await stop(page);assert.equal((await devices(page)).closed,1);
  await selectPattern(page,'cyclic-sigh');await page.locator('#breathing-start').click();await page.clock.runFor(2000);
  assert.equal((await devices(page)).contexts,1,'Untimed instructions never create a tone context.');
  await page.locator('#breathing-stop').click();
  const noVibration=await makePage();
  try{
   await withDevices(noVibration,{vibrate:false});await openSettings(noVibration);
   assert.equal(await noVibration.locator('#vibration-choice').isVisible(),false);
   await audit(noVibration,'vibration unsupported');
  }finally{await noVibration.context().close();}
 });

 await scenario('The optional check-in is off by default, shown before and after, then forgotten',async page=>{
  await useClock(page);
  await begin(page);assert.equal(await page.locator('#feeling-panel').isVisible(),false);await stop(page);
  assert.equal(await page.locator('#feeling-panel').isVisible(),false,'No check-in appears unless chosen.');
  await openSettings(page);await page.locator('#feeling-check').check();
  await page.locator('#breathing-start').click();
  assert.equal(await page.locator('#feeling-panel').isVisible(),true);assert.equal(await stage(page).getAttribute('data-state'),'ready');
  assert.equal(await page.locator('#feeling-title').textContent(),core.ui.feelingBeforeTitle.en);
  assert.equal(await page.locator('#breathing-start').isVisible(),false);
  assert.equal(await page.locator('.feeling-value').count(),11);
  assert.equal(await page.locator('.feeling-value[data-value="3"]').getAttribute('aria-label'),'3 out of 10');
  await screenshot(page,'check-in-before-390.png',false);
  await page.locator('.feeling-value[data-value="3"]').click();
  assert.equal(await stage(page).getAttribute('data-state'),'running');
  await page.clock.runFor(2000);await page.locator('#breathing-stop').click();
  assert.equal(await page.locator('#feeling-title').textContent(),core.ui.feelingAfterTitle.en);
  await page.locator('.feeling-value[data-value="7"]').click();
  assert.equal(await page.locator('#feeling-result').textContent(),'Before 3 · After 7. '+core.ui.feelingNotSaved.en);
  assert.doesNotMatch(await page.locator('#feeling-result').textContent(),/improv|better|worse|calmer|score|progress/i);
  await page.locator('#breathing-language').selectOption('pa');
  assert.equal(await page.locator('#feeling-result').textContent(),'ਪਹਿਲਾਂ ੩ · ਮਗਰੋਂ ੭. '+core.ui.feelingNotSaved.pa);
  await page.locator('#breathing-language').selectOption('en');
  await page.locator('#breathing-start').click();
  assert.equal(await page.locator('#feeling-result').isVisible(),false,'A new beginning clears the previous numbers.');
  await page.locator('#feeling-skip').click();assert.equal(await stage(page).getAttribute('data-state'),'running');
  await page.keyboard.press('Escape');await stopped(page);assert.equal(await page.locator('#feeling-panel').isVisible(),false);
  await page.locator('#breathing-start').click();await page.locator('.feeling-value[data-value="5"]').click();
  await page.locator('#breathing-stop').click();await page.locator('#feeling-skip').click();
  assert.equal(await page.locator('#feeling-result').textContent(),'Before 5. '+core.ui.feelingNotSaved.en);
  await page.evaluate(()=>window.dispatchEvent(new PageTransitionEvent('pagehide')));
  assert.equal(await page.locator('#feeling-result').isVisible(),false,'Leaving the page forgets the numbers.');
 });



 for(const language of ['en','pa']){
  await scenario('Each untimed lesson step announces its title and complete instruction ('+language+')',async page=>{
   await useClock(page);
   if(language==='pa')await page.locator('#breathing-language').selectOption('pa');
   await selectPattern(page,'belly-breathing');
   await begin(page);
   assert.equal(await phase(page).getAttribute('aria-live'),'off','There must be one coherent lesson announcement, not competing live regions.');
   assert.equal(await page.locator('#breathing-announcement').getAttribute('aria-live'),'polite');
   const steps=core.getPractice('belly-breathing').phases;
   for(let index=0;index<steps.length;index++){
    if(index)await page.locator('#breathing-next').click();
    const announced=await page.locator('#breathing-announcement').textContent();
    assert.ok(announced.includes(steps[index].label[language]));
    assert.ok(announced.includes(steps[index].detail[language]));
    assert.equal(await page.locator('#phase-count').textContent(),'');
   }
   await stop(page);
  });
 }

 await scenario('The before-and-after result receives accessible focus when it is shown',async page=>{
  await useClock(page);await openSettings(page);await page.locator('#feeling-check').check();
  await page.locator('#breathing-start').click();await page.locator('.feeling-value[data-value="4"]').click();
  await page.locator('#breathing-stop').click();await page.locator('.feeling-value[data-value="6"]').click();
  assert.equal(await page.locator('#feeling-result').evaluate(element=>element===document.activeElement),true);
  assert.match(await page.locator('#feeling-result').textContent(),/^Before 4 · After 6\./);
  await page.locator('#breathing-start').click();await page.locator('#feeling-skip').click();
  await page.locator('#breathing-stop').click();await page.locator('#feeling-skip').click();
  assert.equal(await page.locator('#feeling-result').isVisible(),false);
  assert.equal(await page.locator('#breathing-start').evaluate(element=>element===document.activeElement),true);
 });
 // Independent review regressions: cancellation, live opt-outs and delayed closing.
 for(const language of ['en','pa']){
  await scenario('Cancelling a pending before check restores Begin without starting a session ('+language+')',async page=>{
   await useClock(page);
   if(language==='pa')await page.locator('#breathing-language').selectOption('pa');
   await openSettings(page);await page.locator('#feeling-check').check();
   await page.locator('#breathing-start').click();
   assert.equal(await page.locator('#feeling-panel').isVisible(),true);
   assert.equal(await page.locator('#breathing-start').isVisible(),false);
   await openSettings(page);await page.locator('#feeling-check').uncheck();
   assert.equal(await page.locator('#feeling-panel').isVisible(),false);
   assert.equal(await page.locator('#feeling-result').isVisible(),false);
   await stopped(page);
   assert.equal(await page.locator('#breathing-start').evaluate(element=>element===document.activeElement),true);
   await begin(page);await stop(page);
  });
 }

 await scenario('Turning off tones and screen wake during a session takes effect immediately',async page=>{
  await withDevices(page);await useClock(page);
  await openSettings(page);await page.locator('#soft-tones').check();
  await begin(page);await page.clock.runFor(64);
  assert.deepEqual(await devices(page).then(x=>[x.contexts,x.closed,x.wakeRequests,x.wakeReleases]),[1,0,1,0]);
  await openSettings(page);
  assert.equal(await stage(page).getAttribute('data-state'),'running');
  await page.locator('#soft-tones').uncheck();await page.locator('#keep-awake').uncheck();
  const quiet=await devices(page);
  assert.equal(quiet.closed,1,'Opting out closes the existing tone context immediately.');
  assert.equal(quiet.wakeReleases,1,'Opting out releases the current screen lock immediately.');
  await page.clock.runFor(6000);
  assert.equal(await stage(page).getAttribute('data-state'),'running');
  assert.equal((await devices(page)).tones.length,quiet.tones.length,'No later phase makes a tone after opt-out.');
  await page.locator('#soft-tones').check();await page.locator('#keep-awake').check();
  await page.clock.runFor(6000);
  const resumed=await devices(page);
  assert.equal(resumed.contexts,2);assert.equal(resumed.wakeRequests,2);
  assert.ok(resumed.tones.length>quiet.tones.length);
  await stop(page);
  assert.equal((await devices(page)).closed,2);assert.equal((await devices(page)).wakeReleases,2);
 },{viewport:{width:1440,height:1800}});

 await scenario('Opting out cancels a pending vibration pulse',async page=>{
  await withDevices(page);await useClock(page);
  await openSettings(page);await page.locator('#gentle-vibration').check();
  await begin(page);await page.clock.runFor(5050);
  await openSettings(page);await page.locator('#gentle-vibration').uncheck();
  const optedOut=await devices(page);
  assert.equal(optedOut.vibrations.at(-1),0);
  await page.clock.runFor(6000);
  assert.equal((await devices(page)).vibrations.length,optedOut.vibrations.length);
  await stop(page);
 },{viewport:{width:1440,height:1800}});

 await scenario('A screen-lock request resolved after opt-out is released without becoming active',async page=>{
  await page.addInitScript(()=>{
   window.__pendingWake={requests:0,releases:0,resolve:null};
   Object.defineProperty(Navigator.prototype,'wakeLock',{configurable:true,get(){return {request(){
    window.__pendingWake.requests++;
    return new Promise(resolve=>{window.__pendingWake.resolve=()=>resolve({release(){window.__pendingWake.releases++;return Promise.resolve();}});});
   }};}});
  });
  await page.reload();await useClock(page);
  await begin(page);await openSettings(page);await page.locator('#keep-awake').uncheck();
  await page.evaluate(()=>window.__pendingWake.resolve());
  assert.deepEqual(await page.evaluate(()=>[window.__pendingWake.requests,window.__pendingWake.releases]),[1,1]);
  await stop(page);
  assert.equal(await page.evaluate(()=>window.__pendingWake.releases),1,'The stale request is released exactly once.');
 },{viewport:{width:1440,height:1800}});

 await scenario('A short delayed frame during normal breathing does not shorten the twenty-second ending',async page=>{
  await useClock(page);await selectPattern(page,'humming');
  await page.locator('#session-length').selectOption('1');await begin(page);
  await page.clock.runFor(60200);
  assert.equal(await stage(page).getAttribute('data-state'),'closing');
  await page.clock.fastForward(2500);
  assert.equal(await stage(page).getAttribute('data-state'),'closing','A missed paced cue cannot prematurely complete an untimed closing period.');
  assert.equal(await phase(page).textContent(),core.ui.closingPhase.en);
  await page.clock.runFor(16500);
  assert.equal(await stage(page).getAttribute('data-state'),'closing');
  await page.clock.runFor(1200);
  await stopped(page);assert.equal(await page.locator('#breathing-state').textContent(),core.ui.completeStatus.en);
 });

 for(const [id,language] of [['humming','en'],['find-your-pace','en'],['humming','pa'],['belly-breathing','pa']]){
  await scenario(`Phone capture: ${id} (${language}) at 390×844 is readable and fits`,async page=>{
   await useClock(page);if(language==='pa')await page.locator('#breathing-language').selectOption('pa');
   await selectPattern(page,id);await fits(page);
   await page.locator('#breathing-start').click();await page.clock.runFor(1500);
   await reachableControl(page,'#breathing-stop','Stop');
   if(core.getPractice(id).mode==='paced')await cueFitsStage(page);
   await screenshot(page,`${id}-${language}-390.png`,false);
   await page.locator('#breathing-stop').click();await stopped(page);
  });
 }

 await scenario('The desktop catalogue selects a pattern, mirrors the mobile selector, and fits wide layouts',async page=>{
  await fits(page);await screenshot(page,'ready-1440.png');await selectPattern(page,'longer-exhale');
  assert.equal(await page.locator('#breathing-pattern').inputValue(),'longer-exhale');
  assert.equal(await page.locator('.practice-choice[aria-pressed="true"]').getAttribute('data-pattern'),'longer-exhale');
  await begin(page);await stop(page);
  for(const width of [820,390,320]){await page.setViewportSize({width,height:900});await fits(page);}
 },{viewport:{width:1440,height:1000}});

 await scenario('The narrow active guide is captured with readable cues and an enabled Stop',async page=>{
  await useClock(page);await begin(page);await page.clock.runFor(1800);
  assert.equal(await phase(page).textContent(),'Breathe in');assert.equal(await page.locator('#breathing-stop').isEnabled(),true);
  await screenshot(page,'active-390.png',false);await stop(page);
 });

 await scenario('Research copy names its limits and local source links resolve to actual sections',async page=>{
  assert.match(await page.locator('#pattern-evidence').textContent(),/do not guarantee/);
  await selectPattern(page,'longer-exhale');assert.match(await page.locator('#pattern-evidence').textContent(),/not a requirement|promise/);
  await selectPattern(page,'box');assert.match(await page.locator('#pattern-evidence').textContent(),/small 2026 laboratory trial.*does not establish lasting benefits.*ideal pattern/s);
  assert.match(await page.locator('section.practice-evidence[aria-labelledby="evidence-title"]').innerText(),/Even, longer-exhale and box rhythms.*2025.*Cyclic sighing.*2023 and 2026.*adaptations/s);
  assert.doesNotMatch(await page.locator('main').textContent(),/scientifically proven|cures? anxiety|reset your nervous system/i);
  const links=await page.locator('a[href]').evaluateAll(elements=>elements.map(element=>element.getAttribute('href')));
  for(const href of links){
   const url=new URL(href,origin+'/breathing.html');
   if(url.origin!==origin){assert.equal(url.protocol,'https:');continue;}
   const filename=path.resolve(root,'.'+url.pathname);
   assert.ok(filename.startsWith(root+path.sep));const html=await fs.readFile(filename,'utf8');
   if(url.hash){
    const id=decodeURIComponent(url.hash.slice(1));
    assert.equal(await page.evaluate(({html,id})=>[...new DOMParser().parseFromString(html,'text/html').querySelectorAll('[id]')].filter(element=>element.id===id).length,{html,id}),1,href);
   }
  }
  const sourceHTML=await fs.readFile(path.join(root,'practice-sources.html'),'utf8');
  assert.match(sourceHTML,/has not been clinically validated/);
  assert.match(sourceHTML,/no meaningful mood or blood-pressure improvement/);
  for(const source of ['s10484-025-09688-z','s41598-023-49279-8','PMC9873947','PMC13321280','PMC13759461','breathing-exercises-for-stress'])assert.ok(sourceHTML.includes(source),source);
 });

 for(const parameter of ['wrong-layer','wrong-practice','missing-catalogue']){
  await scenario(`An incorrect document boundary (${parameter}) cannot activate the controller`,async page=>{
   await page.goto(origin+'/breathing.html?'+parameter+'=1');await page.waitForLoadState('load');
   assert.equal(await page.locator('#breathing-start').isDisabled(),true);assert.equal(await page.locator('#breathing-pattern').isDisabled(),true);
   assert.equal(await stage(page).getAttribute('data-state'),'ready');
  });
 }

 await check('No runtime errors, failed requests, external requests, storage access or cookies occurred',()=>{
  assert.deepEqual(report.runtimeErrors,[]);assert.deepEqual(report.requestFailures,[]);assert.deepEqual(report.externalRequests,[]);
  assert.ok(report.privacyChecks.length>20,'Privacy checks must have run across the interactive scenarios.');
  for(const {name,...value} of report.privacyChecks)assert.deepEqual(value,{storageReads:0,storageWrites:0,fetches:0,indexedDBOpens:0,beacons:0,cookies:0},name);
 });
}catch(error){report.checks.push({name:'Harness setup/completion',status:'failed',error:error.stack||String(error)});}
finally{
 for(const context of contexts)await context.close().catch(()=>{});await browser?.close();
 if(server)await new Promise(resolve=>server.close(resolve));
 report.finishedAt=new Date().toISOString();report.passed=report.checks.filter(item=>item.status==='passed').length;report.failed=report.checks.filter(item=>item.status==='failed').length;
 await fs.mkdir(out,{recursive:true});await fs.writeFile(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n');
 console.log(JSON.stringify({passed:report.passed,failed:report.failed,failures:report.checks.filter(item=>item.status==='failed'),report:outRelative+'/report.json'}));
 if(report.failed)process.exitCode=1;
}
