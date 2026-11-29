// Actual QA8-to-QA9 service-worker update, using a fresh synthetic HTTPS origin.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import https from 'node:https';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';
const root=fileURLToPath(new URL('../../',import.meta.url));
const qa=path.resolve(process.env.GLP_PSYCHOLOGY_PREVIEW||path.join(root,'../qa'));
const predecessor='3c7191649319d727cf6266533ad0b4cf56700a70';
const build=JSON.parse(await fs.readFile(path.join(qa,'qa-build.json'),'utf8'));
const report={schema:'glp.psychology.depth-upgrade.v1',fromQaCommit:predecessor,toSourceCommit:build.sourceCommit,toCacheVersion:build.cacheVersion,status:'RUNNING',checks:[],limits:['Desktop Chromium on a temporary local HTTPS origin; synthetic state only. No physical-device acceptance is claimed.']};
const out=fileURLToPath(new URL('./',import.meta.url)),temporary=await fs.mkdtemp(path.join(os.tmpdir(),'glp-depth-upgrade-'));
let active='old',browser,context,server;
const check=async(name,run)=>{await run();report.checks.push({name,status:'PASS'});};
const errors=[];
try{
 execFileSync('openssl',['req','-x509','-newkey','rsa:2048','-nodes','-days','1','-subj','/CN=localhost','-keyout',path.join(temporary,'key.pem'),'-out',path.join(temporary,'cert.pem')],{stdio:'ignore'});
 const prefix='/glp001-iphone-test/';
 const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.png':'image/png'};
 server=https.createServer({key:await fs.readFile(path.join(temporary,'key.pem')),cert:await fs.readFile(path.join(temporary,'cert.pem'))},async(req,res)=>{
  try{
   const url=new URL(req.url,'https://localhost');assert.ok(url.pathname.startsWith(prefix));
   let relative=decodeURIComponent(url.pathname.slice(prefix.length));if(!relative||relative.endsWith('/'))relative+='index.html';
   assert.ok(!relative.split('/').includes('..'));
   const bytes=active==='old'?execFileSync('git',['-C',qa,'show',predecessor+':'+relative],{maxBuffer:16*1024*1024,stdio:['ignore','pipe','pipe']}):await fs.readFile(path.join(qa,relative));
   res.writeHead(200,{'Content-Type':types[path.extname(relative)]||'application/octet-stream','Cache-Control':'no-store'});res.end(bytes);
  }catch{res.writeHead(404);res.end('Missing');}
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const base='https://127.0.0.1:'+server.address().port+prefix;
 browser=await chromium.launch({headless:true,args:['--ignore-certificate-errors']});
 context=await browser.newContext({ignoreHTTPSErrors:true,viewport:{width:390,height:844}});
 const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
 await check('The real QA8 shell installs and shows the original 61-lesson room',async()=>{
  await page.goto(base+'index.html');await page.waitForLoadState('load');
  await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller),null,{timeout:90000});
  const cachesBefore=await page.evaluate(async()=>{const names=await caches.keys();return Promise.all(names.map(async name=>({name,count:(await (await caches.open(name)).keys()).length})));});
  assert.equal(cachesBefore.filter(x=>x.name.startsWith('glp-static:')).length,1);assert.equal(cachesBefore.find(x=>x.name.startsWith('glp-static:')).count,293);
  await page.goto(base+'start.html');await page.waitForLoadState('load');await page.locator('#home-theme').click();
  await page.evaluate(()=>localStorage.setItem('glp.synthetic.depth-upgrade','Preserved synthetic learning'));
  await page.goto(base+'psychology/index.html');await page.waitForLoadState('load');
  await page.locator('[data-directory] summary').click();assert.equal(await page.locator('[data-search-row]:visible').count(),61);
  assert.equal(await page.evaluate(()=>localStorage.getItem('glp001.home.theme')),'day');
 });
 await check('Existing visible update controls install QA9 without clearing saved state',async()=>{
  active='new';await page.goto(base+'index.html');await page.waitForLoadState('load');
  await page.locator('#library-offline-help summary').click();
  await page.locator('#check-update').click();
  await page.waitForFunction(async()=>Boolean((await navigator.serviceWorker.getRegistration())?.waiting),null,{timeout:90000});
  await page.locator('#check-update').click();await page.locator('#apply-update').waitFor({state:'visible'});
  await Promise.all([page.waitForNavigation({waitUntil:'load'}),page.locator('#apply-update').click()]);
  await page.waitForFunction(async version=>(await caches.keys()).some(name=>name.endsWith(':'+version)),build.cacheVersion,{timeout:30000});
  const after=await page.evaluate(async()=>{const names=(await caches.keys()).filter(n=>n.startsWith('glp-static:'));return Promise.all(names.map(async name=>({name,count:(await (await caches.open(name)).keys()).length})));});
  assert.equal(after.length,1);assert.ok(after[0].name.endsWith(':'+build.cacheVersion));assert.equal(after[0].count,501);
  assert.equal(await page.evaluate(()=>localStorage.getItem('glp.synthetic.depth-upgrade')),'Preserved synthetic learning');
  assert.equal(await page.evaluate(()=>localStorage.getItem('glp001.home.theme')),'day');
 });
 await check('The upgraded worker serves expanded scripts, paths and an unvisited Punjabi chapter offline',async()=>{
  await page.goto(base+'psychology/index.html');await page.waitForLoadState('load');
  await page.locator('[data-directory] summary').click();assert.equal(await page.locator('[data-search-row]:visible').count(),158);
  assert.equal(await page.locator('[data-theme-toggle]').textContent(),'Night view');
  await page.getByRole('link',{name:'Start with AA',exact:true}).click();await page.waitForLoadState('load');
  assert.equal(await page.locator('.path-group [data-search-row]').count(),65);
  await context.setOffline(true);
  const response=await page.goto(base+'psychology/tbks-17-pa.html?depth=study');assert.equal(response.fromServiceWorker(),true);await page.waitForLoadState('load');
  assert.equal(await page.locator('html').getAttribute('lang'),'pa');assert.equal(await page.locator('[data-depth-section="study"]').isVisible(),true);
  assert.equal(await page.locator('[data-study-path="body-keeps-score"]').count(),1);
  assert.equal(await page.evaluate(()=>localStorage.getItem('glp.synthetic.depth-upgrade')),'Preserved synthetic learning');
 });
 assert.deepEqual(errors,[]);report.status='PASS';
}catch(error){report.status='FAIL';report.error=error.stack;throw error;}
finally{
 report.consoleErrors=errors;await fs.mkdir(out,{recursive:true});
 await fs.writeFile(path.join(out,'upgrade-'+build.sourceCommit.slice(0,7)+'.json'),JSON.stringify(report,null,2)+'\n');
 await context?.close();await browser?.close();if(server)await new Promise(resolve=>server.close(resolve));await fs.rm(temporary,{recursive:true,force:true});
 console.log(JSON.stringify({status:report.status,checks:report.checks.length}));
}
