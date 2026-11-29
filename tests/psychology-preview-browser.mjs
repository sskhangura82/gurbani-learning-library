// Exercise the actual packaged preview, including shared appearance and CSP/SRI.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import http from 'node:http';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';
const source=fileURLToPath(new URL('../',import.meta.url));
let temporary=null;
const root=process.env.GLP_PSYCHOLOGY_PREVIEW||path.join(temporary=await fs.mkdtemp(path.join(os.tmpdir(),'psychology-preview-')),'site');
if(!process.env.GLP_PSYCHOLOGY_PREVIEW)execFileSync('python3',['-B','tools/package-device-preview.py','--source',source,'--output',root,'--guide',path.join(source,'tools/preview/guide.template'),'--local-preview','--allow-uncommitted'],{cwd:source,stdio:'pipe'});
const receipt=JSON.parse(await fs.readFile(path.join(root,'qa-verification.json'),'utf8'));
const inputNames=['tests/psychology-preview-browser.mjs','tools/package-device-preview.py','tools/yoga-integration-inventory.mjs','tools/preview/appearance_overlay.py','tools/preview/appearance.js','tools/preview/appearance.css','evidence/yoga-library-integration/change-scope.json','yoga-library.html','css/yoga-library.css','js/yoga-library.js','js/yoga-library-data.js','sw.js'];
const inputHashes=Object.fromEntries(await Promise.all(inputNames.map(async name=>[name,createHash('sha256').update(await fs.readFile(path.join(source,name))).digest('hex')])));
const packagedNames=['yoga-library.html','css/yoga-library.css','js/yoga-library.js','js/yoga-library-data.js','qa-appearance.js','qa-appearance.css','sw.js'];
const packagedHashes=Object.fromEntries(await Promise.all(packagedNames.map(async name=>[name,createHash('sha256').update(await fs.readFile(path.join(root,name))).digest('hex')])));
// Frozen Mind preview (528 source assets + 9 QA assets; 411 source pages + 3
// entrances) plus 11 declared Yoga assets, including exactly one HTML page.
assert.equal(receipt.sourceOfflineAssets,539);assert.equal(receipt.cacheAssetCount,548);assert.equal(receipt.validation.htmlPages,415);
const out=path.join(source,'evidence/yoga-library-integration/psychology-preview');await fs.mkdir(out,{recursive:true});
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
  assert.equal(await page.locator('.discover-list a[href="psychology/index.html"]:visible').count(),1);
  assert.match(await page.locator('.hukam-card').getAttribute('href'),/date=2026-11-27/);
  await page.evaluate(()=>localStorage.setItem('glp.synthetic.preserved','Synthetic learning remains unchanged'));
 });
 await check('Saved appearance follows into the room and stale URL appearance is canonicalized',async()=>{
  await page.locator('#home-theme').click();
  await page.locator('.discover-list a[href="psychology/index.html"]').click();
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
 await check('Packaged banners, native controls and Punjabi fit phone and tablet',async()=>{
  for(const width of [320,390,834]){
   await page.setViewportSize({width,height:900});
   for(const file of ['start.html','psychology/index.html','psychology/index-pa.html','psychology/aa-01-pa.html','psychology/practice.html','psychology/path-body-keeps-score-pa.html','psychology/book-mentalization-treatment-pa.html']){
    await page.goto(base+file);assert.equal(await page.locator('.glp-qa-banner').count(),1);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,width+' '+file);
   }
  }
  await page.setViewportSize({width:390,height:844});await page.goto(base+'psychology/index.html');await page.screenshot({path:path.join(out,'packaged-room-phone.png'),fullPage:true});
  await page.goto(base+'start.html');await page.screenshot({path:path.join(out,'packaged-entrance-phone.png'),fullPage:true});
  assert.deepEqual(errors,[]);
 });
 for(const width of [320,390])for(const language of ['en','pa'])await check('Packaged Yoga '+language+' preserves both appearance choices at '+width+'px',async()=>{
  await page.setViewportSize({width,height:844});
  // Force an opposing OS preference to prove the packaged page follows the
  // shared saved choice while preserving the exact native Yoga palette.
  await page.emulateMedia({colorScheme:'dark'});
  await page.goto(base+'yoga-library.html?lang='+language);
  assert.equal(await page.locator('html').getAttribute('lang'),language);
  assert.equal(await page.locator('html').getAttribute('data-preview-page'),'yoga-library');
  assert.equal(await page.locator('.glp-qa-banner').count(),1);
  assert.equal(await page.locator('[data-preview-appearance-toggle]').count(),1);
  assert.equal(await page.locator('.practice-card').count(),31);
  await page.locator('.practice-card > summary').first().click();
  for(const theme of ['day','amrit']){
   if(await page.locator('html').getAttribute('data-preview-theme')!==theme)await page.locator('[data-preview-appearance-toggle]').click();
   assert.equal(await page.locator('html').getAttribute('data-preview-theme'),theme);
   assert.equal(await page.evaluate(()=>getComputedStyle(document.body).backgroundColor),theme==='day'?'rgb(245, 243, 238)':'rgb(24, 39, 37)');
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,width+' '+language+' '+theme);
   assert.equal(await page.locator('.practice-card[open]').count(),1);
   await page.screenshot({path:path.join(out,'packaged-yoga-'+language+'-'+width+'-'+theme+'.png'),fullPage:true});
  }
  assert.equal(await page.evaluate(()=>localStorage.getItem('glp.synthetic.preserved')),'Synthetic learning remains unchanged');
  assert.deepEqual(errors,[]);
 });
}catch(error){failure=error.stack;throw error;}
finally{
 await fs.writeFile(path.join(out,'report.json'),JSON.stringify({schema:'glp.psychology.preview-browser.v1',status:failure?'FAIL':'PASS',checks,failure,sourceCommit:receipt.sourceCommit,inputHashes,packagedHashes,runtime:{node:process.version,platform:process.platform,arch:process.arch,browser:browser.version()},counts:{sourceOfflineAssets:receipt.sourceOfflineAssets,cacheAssets:receipt.cacheAssetCount,htmlPages:receipt.validation.htmlPages},limits:['Fresh synthetic desktop Chromium context. Service workers blocked here; separate real-worker suite verifies offline updates. Physical Apple-device and qualified content acceptance are not claimed.']},null,2)+'\n');
 await context.close();await browser.close();await new Promise(resolve=>server.close(resolve));if(temporary)await fs.rm(temporary,{recursive:true,force:true});
 console.log(JSON.stringify({status:failure?'FAIL':'PASS',checks:checks.length,report:'evidence/yoga-library-integration/psychology-preview/report.json'}));
}
