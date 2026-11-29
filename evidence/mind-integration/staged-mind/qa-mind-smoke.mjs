import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import {chromium} from './source/node_modules/playwright/index.mjs';
const root=path.resolve('qa'),out=path.resolve('source/evidence/mind-integration/staged-mind');
await fs.mkdir(out,{recursive:true});
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.webmanifest':'application/manifest+json'};
const prefix='/glp001-iphone-test/';
const server=http.createServer(async(req,res)=>{try{
 const u=new URL(req.url,'http://127.0.0.1');assert.ok(u.pathname.startsWith(prefix));
 let rel=decodeURIComponent(u.pathname.slice(prefix.length));if(!rel||rel.endsWith('/'))rel+='index.html';
 const file=path.resolve(root,rel);assert.ok(file.startsWith(root+path.sep));
 res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'}).end(await fs.readFile(file));
}catch{res.writeHead(404).end('Missing');}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+server.address().port+prefix;
const browser=await chromium.launch({headless:true}),context=await browser.newContext({viewport:{width:390,height:844}});
const page=await context.newPage(),errors=[],checks=[];
page.on('pageerror',e=>errors.push(e.message));
const check=async(name,fn)=>{await fn();checks.push({name,status:'PASS'});};
let failure=null;
try{
 await page.goto(base+'psychology/index.html');
 await page.evaluate(()=>localStorage.setItem('glp.synthetic.mind-kept','Synthetic existing learning'));
 await check('New packaged pages retain shared appearance, source panels and fitting layouts',async()=>{
  for(const width of [320,390,834]){
   await page.setViewportSize({width,height:844});
   for(const file of ['connections.html','connection-suffering-trauma-pa.html','library.html','library-james-pa.html']){
    await page.goto(base+'psychology/'+file);
    assert.equal(await page.locator('.glp-qa-banner').count(),1);
    for(const appearance of ['day','amrit']){
     await page.evaluate(a=>window.GLP_APPEARANCE.set(a),appearance);
     assert.equal(await page.locator('html').getAttribute('data-preview-theme'),appearance);
     assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,width+' '+file+' '+appearance);
    }
    if(file==='connection-suffering-trauma-pa.html'){
     assert.equal(await page.locator('[data-original-line]').count(),3);
     await page.locator('.gurbani-context details').first().evaluate(e=>e.open=true);
     assert.ok(await page.locator('[data-context-line]').count()>3);
    }
   }
  }
 });
 await check('Entire James reader and source-bound comparisons remain available through the real offline shell',async()=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto(base+'psychology/library-james.html');
  await page.evaluate(async()=>{await navigator.serviceWorker.register('../sw.js');await navigator.serviceWorker.ready;});
  await page.waitForFunction(()=>navigator.serviceWorker.controller,{timeout:60000});
  await page.screenshot({path:path.join(out,'james-staged-phone.png')});
  await context.setOffline(true);
  for(const file of ['psychology/index.html','psychology/connections.html','psychology/connection-suffering-trauma-pa.html','psychology/library-james.html','breathing.html','simran.html']){
   await page.goto(base+file);assert.equal(await page.locator('h1').count(),1);
   assert.equal(await page.evaluate(()=>localStorage.getItem('glp.synthetic.mind-kept')),'Synthetic existing learning');
  }
  await page.goto(base+'psychology/library-james.html');
  assert.equal(await page.locator('.source-book-page').count(),542);
  assert.equal(await page.locator('#book-contents a').count(),19);
  const original=JSON.parse(await fs.readFile(path.join(root,'psychology/library/texts/james-1902.json'),'utf8'));
  assert.deepEqual(await page.locator('.source-book-page a[rel="noreferrer"]').evaluateAll(nodes=>nodes.map(node=>node.getAttribute('href'))),original.pages.map(p=>'https://archive.org/details/varietiesofrelig00jameuoft/page/leaf'+p.leaf+'/mode/1up'));
  await context.setOffline(false);
 });
 assert.deepEqual(errors,[]);
}catch(e){failure=e.stack;}
const report={status:failure?'FAIL':'PASS',sourceCommit:JSON.parse(await fs.readFile(path.join(root,'qa-build.json'),'utf8')).sourceCommit,checks,errors,failure,limits:'Fresh desktop Chromium against the exact staged QA folder; emulated offline, no physical phone or screen reader acceptance.'};
await fs.writeFile(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n');
await context.close();await browser.close();await new Promise(r=>server.close(r));
console.log(JSON.stringify(report));if(failure)process.exitCode=1;
