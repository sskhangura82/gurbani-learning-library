// Existing guided-practice deep links, tested on an isolated local origin.
// Browser emulation does not establish physical iPhone or clinical acceptance.
import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';

const root=fileURLToPath(new URL('../',import.meta.url));
const output=path.join(root,'evidence/yoga-library-integration/browser-links');
const inputs=['breathing.html','css/breathing.css','js/breathing-practices.js','js/breathing-core.js','js/breathing.js','meditation.html','css/meditation.css','js/meditation.js','tests/yoga-guide-links-browser.mjs'];
const report={startedAt:new Date().toISOString(),checks:[],errors:[],externalRequests:[],inputHashes:{},limitations:['Desktop Chromium with 390px viewport. No physical iPhone, Safari or VoiceOver acceptance.','Wake Lock is instrumented with a synthetic API before navigation. This checks when the controller requests/releases it, not physical screen-sleep behavior.']};
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.mjs':'application/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.png':'image/png'};
let browser;
const server=http.createServer(async(req,res)=>{
 try{
  const relative=decodeURIComponent(new URL(req.url,'http://local.invalid').pathname).replace(/^\//,'')||'index.html';
  const name=path.resolve(root,relative);
  if(!name.startsWith(root)){res.writeHead(403).end();return;}
  const bytes=await fs.readFile(name);res.writeHead(200,{'Content-Type':mime[path.extname(name)]||'application/octet-stream','Cache-Control':'no-store'}).end(bytes);
 }catch{res.writeHead(404).end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const origin='http://127.0.0.1:'+server.address().port;
async function check(name,fn){try{await fn();report.checks.push({name,status:'PASS'});}catch(error){report.checks.push({name,status:'FAIL',error:error.stack||String(error)});}}
try{
 for(const name of inputs)report.inputHashes[name]=createHash('sha256').update(await fs.readFile(path.join(root,name))).digest('hex');
 browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
 report.browser=browser.version();
 const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});
 await context.addInitScript(()=>{
  // A checked preference is not an active wake-lock request. Observe the
  // controller's calls without acquiring a device capability during this test.
  window.__guideWakeAudit={requests:[],active:0,releases:0};
  Object.defineProperty(navigator,'wakeLock',{configurable:true,value:{
   request:async type=>{
    const audit=window.__guideWakeAudit;
    audit.requests.push(type);audit.active++;
    return {released:false,release:async function(){
     if(!this.released){this.released=true;audit.active--;audit.releases++;}
    }};
   }
  }});
 });
 context.on('request',req=>{if(new URL(req.url()).origin!==origin)report.externalRequests.push(req.url());});
 const page=await context.newPage();page.setDefaultTimeout(8000);
 page.on('pageerror',error=>report.errors.push(error.message));
 const selected=()=>page.locator('#pacer-stage').getAttribute('data-pattern');
 async function open(query){await page.goto(origin+'/breathing.html?'+query);await page.waitForFunction(()=>!document.getElementById('breathing-start').disabled);}
 async function ready(id,lang='en',{wakeRequests=0}={}){
  assert.equal(await selected(),id);
  assert.equal(await page.locator('#breathing-pattern').inputValue(),id);
  assert.equal(await page.locator('html').getAttribute('lang'),lang);
  assert.equal(await page.locator('#pacer-stage').getAttribute('data-state'),'ready');
  assert.equal(await page.locator('#breathing-start').isVisible(),true);
  assert.equal(await page.locator('#breathing-stop').isVisible(),false);
  assert.equal(await page.locator('#soft-tones').isChecked(),false);
  assert.equal(await page.locator('#gentle-vibration').isChecked(),false);
  assert.equal(await page.locator('#keep-awake').isChecked(),true,'The existing checked screen-awake preference is preserved.');
  assert.deepEqual(await page.evaluate(()=>window.__guideWakeAudit),{requests:Array(wakeRequests).fill('screen'),active:0,releases:wakeRequests},'A ready guide holds no wake lock; following a link never requests one.');
 }
 for(const lang of ['en','pa'])for(const id of ['belly-breathing','even','longer-exhale','box','find-your-pace','cyclic-sigh','alternate-nostril','humming']){
  await check(id+' link opens deliberately in '+lang,async()=>{
   await open('practice='+id+'&lang='+lang);await ready(id,lang);
   if(id==='cyclic-sigh'){
    assert.equal(await page.locator('#pacer-stage').getAttribute('data-mode'),'manual');
    assert.equal(await page.locator('#sigh-self-paced').isChecked(),true);
   }
   assert.equal(await page.locator('a[href^="yoga-library.html"]').getAttribute('href'),lang==='pa'?'yoga-library.html?lang=pa':'yoga-library.html');
  });
 }
 for(const query of ['practice=thirumoolar','practice=invalid','practice=box&practice=even','practice=%3Cscript%3Ebad%3C%2Fscript%3E','practice=&lang=unknown']){
  await check('Unknown or ambiguous selection refuses: '+query,async()=>{await open(query);await ready('even');});
 }
 await check('Box link preserves the explicit no-holds exit and user-controlled start/stop',async()=>{
  await open('practice=box');await ready('box');
  assert.equal(await page.locator('#hold-notice').isVisible(),true);
  await page.locator('#skip-holds').click();await ready('even');
  await page.locator('#breathing-start').click();
  assert.equal(await page.locator('#pacer-stage').getAttribute('data-state'),'running');
  assert.deepEqual(await page.evaluate(()=>window.__guideWakeAudit),{requests:['screen'],active:1,releases:0},'The checked preference requests a screen wake lock only after explicit Start.');
  await page.locator('#breathing-stop').click();await ready('even','en',{wakeRequests:1});
 });
 await check('Language switch updates the return link and does not start a guide',async()=>{
  await open('practice=humming');await page.locator('#breathing-language').selectOption('pa');await ready('humming','pa');
  assert.equal(await page.locator('a[href^="yoga-library.html"]').getAttribute('href'),'yoga-library.html?lang=pa');
 });
 await check('Meditation room discovers the library in the selected language',async()=>{
  await page.goto(origin+'/meditation.html?lang=pa');
  await page.waitForFunction(()=>!document.getElementById('meditation-language').disabled);
  assert.equal(await page.locator('a[href^="yoga-library.html"]').getAttribute('href'),'yoga-library.html?lang=pa');
  await page.locator('#meditation-language').selectOption('en');
  assert.equal(await page.locator('a[href^="yoga-library.html"]').getAttribute('href'),'yoga-library.html');
 });
 await check('No external request or script error occurred',()=>{assert.deepEqual(report.errors,[]);assert.deepEqual(report.externalRequests,[]);});
 await context.close();
}catch(error){
 report.checks.push({name:'Browser harness setup/completion',status:'FAIL',error:error.stack||String(error)});
}finally{
 await browser?.close();await new Promise(resolve=>server.close(resolve));
 report.finishedAt=new Date().toISOString();report.passed=report.checks.filter(item=>item.status==='PASS').length;report.failed=report.checks.filter(item=>item.status==='FAIL').length;
 await fs.mkdir(output,{recursive:true});await fs.writeFile(path.join(output,'report.json'),JSON.stringify(report,null,2)+'\n');
 console.log(JSON.stringify({passed:report.passed,failed:report.failed,failures:report.checks.filter(item=>item.status==='FAIL'),report:'evidence/yoga-library-integration/browser-links/report.json'}));
 if(report.failed)process.exitCode=1;
}
