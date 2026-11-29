// Fresh synthetic browser only: exercise the combined reader and exact source text.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';
const root=fileURLToPath(new URL('../',import.meta.url));
const out=path.join(root,'evidence/mind-courses/regression/connections-browser');
await fs.mkdir(out,{recursive:true});
const prefix='/mind-review/';
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8'};
const server=http.createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,'http://localhost');
  if(!url.pathname.startsWith(prefix)){res.writeHead(404).end();return;}
  let relative=decodeURIComponent(url.pathname.slice(prefix.length));if(!relative||relative.endsWith('/'))relative+='index.html';
  const target=path.resolve(root,relative);assert.ok(target.startsWith(root));
  res.writeHead(200,{'Content-Type':mime[path.extname(target)]||'application/octet-stream','Cache-Control':'no-store'}).end(await fs.readFile(target));
 }catch{res.writeHead(404).end('Not found');}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const base='http://127.0.0.1:'+server.address().port+prefix;
const browser=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_EXECUTABLE_PATH?{executablePath:process.env.PLAYWRIGHT_EXECUTABLE_PATH}:{})});
const context=await browser.newContext({viewport:{width:390,height:844}});
await context.addInitScript(()=>{
 const counts=window.__mindPrivacy={storageReads:0,storageWrites:0,fetch:0,indexedDB:0,beacon:0};
 for(const method of ['getItem','key']){const native=Storage.prototype[method];Storage.prototype[method]=function(...args){counts.storageReads++;return native.apply(this,args);};}
 for(const method of ['setItem','removeItem','clear']){const native=Storage.prototype[method];Storage.prototype[method]=function(...args){counts.storageWrites++;return native.apply(this,args);};}
 const nativeFetch=window.fetch;window.fetch=function(...args){counts.fetch++;return nativeFetch.apply(this,args);};
 const nativeOpen=indexedDB.open;indexedDB.open=function(...args){counts.indexedDB++;return nativeOpen.apply(this,args);};
 const nativeBeacon=navigator.sendBeacon;navigator.sendBeacon=function(...args){counts.beacon++;return nativeBeacon.apply(this,args);};
});
const page=await context.newPage(),errors=[],external=[];
page.on('pageerror',error=>errors.push(error.message));
page.on('request',request=>{if(!request.url().startsWith(base))external.push(request.url());});
const report={schema:'glp.mind-room.browser.v1',status:'RUNNING',checks:[],privacyAudits:0,browser:browser.version(),limits:['Fresh synthetic desktop Chromium; physical devices, actual screen-reader speech and qualified editorial acceptance are not claimed.']};
const check=async(name,fn)=>{await fn();report.checks.push({name,status:'PASS'});};
const audit=async()=>{
 assert.deepEqual(await page.evaluate(()=>window.__mindPrivacy),{storageReads:0,storageWrites:0,fetch:0,indexedDB:0,beacon:0});
 assert.deepEqual(await context.cookies(),[]);report.privacyAudits++;
};
const readJson=async name=>JSON.parse(await fs.readFile(path.join(root,name),'utf8'));
try{
 const connections=(await readJson('psychology/content/connections.json')).lessons;
 const manifest=await readJson('collections/source-data/sggs/manifest.json');
 await check('One Mind entrance keeps AA prominent and offers three routes plus distinct practice rooms',async()=>{
  await page.goto(base+'psychology/index.html');
  assert.equal(await page.locator('h1').textContent(),'ਮਨ · The Mind');
  assert.equal(await page.locator('.room-entrances a').count(),3);
  assert.equal(await page.getByRole('link',{name:'Start with AA',exact:true}).count(),1);
  for(const target of ['../breathing.html','../simran.html','../gurmat-breath.html'])assert.equal(await page.locator('.practice-links a[href="'+target+'"]').count(),1);
  assert.equal(await page.locator('[data-search-row]').count(),171);await audit();
 });
 await check('All six comparisons are discoverable from the entrance in both languages',async()=>{
  for(const suffix of ['', '-pa']){
   await page.goto(base+'psychology/connections'+suffix+'.html');
   assert.equal(await page.locator('.connection-cards .card').count(),6);
   for(const lesson of connections)assert.equal(await page.locator('.connection-cards a[href*="'+lesson.id+suffix+'.html"]').count(),1);
   await audit();
  }
 });
 await check('Every displayed Gurbani line and complete context match the pinned source, in both views',async()=>{
  for(const lesson of connections){
   const units=new Map();
   for(const context of lesson.gurbani.contextUnits){
    const meta=manifest.units.find(unit=>unit.id===context.id),chunk=manifest.chunks.find(item=>item.id===meta.chunkId);
    const data=await readJson('collections/source-data/sggs/'+chunk.path);
    units.set(context.id,data.units.find(unit=>unit.id===context.id));
   }
   const expectedFocus=lesson.gurbani.focusGroups.flatMap(group=>units.get(group.unitId).lines.filter(line=>group.lineIds.includes(line.id)).map(line=>line.text));
   const expectedContext=lesson.gurbani.contextUnits.flatMap(item=>units.get(item.id).lines.map(line=>line.text));
   for(const suffix of ['', '-pa']){
    await page.goto(base+'psychology/'+lesson.id+suffix+'.html');
    assert.deepEqual(await page.locator('[data-original-line]').allTextContents(),expectedFocus,lesson.id+suffix+' original focus');
    assert.deepEqual(await page.locator('.gurbani-focus-label').allTextContents(),lesson.gurbani.focusGroups.map(group=>group.label[suffix?'pa':'en']),lesson.id+suffix+' selected passage labels');
    await page.locator('.source-context summary').click();
    assert.deepEqual(await page.locator('[data-context-line]').allTextContents(),expectedContext,lesson.id+suffix+' complete context');
    assert.equal(await page.locator('.gurbani-context a').getAttribute('href'),lesson.gurbani.readerHref);
    assert.equal(await page.locator('[data-context-line]:visible').count(),expectedContext.length);await audit();
   }
  }
 });
 await check('Comparison reading depth and language stay connected without losing the source',async()=>{
  await page.goto(base+'psychology/connection-suffering-trauma.html');
  await page.locator('[data-depth="study"]').click();
  assert.equal(await page.locator('#study').isVisible(),true);
  await page.locator('[data-language]').click();
  assert.equal(await page.locator('html').getAttribute('lang'),'pa');
  assert.equal(await page.locator('#study').isVisible(),true);
  assert.equal(await page.locator('.gurbani-context').isVisible(),true);await audit();
 });
 const library=await readJson('psychology/library/catalog.json');
 const james=library.books.find(book=>book.mode==='local-full-text');
 const text=await readJson(james.textPath);
 await check('Reading shelf identifies three editions and distinguishes local text from external reading',async()=>{
  for(const suffix of ['', '-pa']){
   await page.goto(base+'psychology/library'+suffix+'.html');
   assert.equal(await page.locator('.historical-book').count(),3);
   assert.equal(await page.locator('.historical-book a[href*="library-james'+suffix+'.html"]').count(),1);
   for(const book of library.books.filter(item=>item.mode==='external-full-text'))assert.equal(await page.locator('#'+book.id+' a.button-link:not(.secondary)').getAttribute('href'),book.readerUrl);
   await audit();
  }
 });
 await check('Complete historical text, every source page and contents links survive rendering',async()=>{
  await page.goto(base+'psychology/library-james.html');
  assert.equal(await page.locator('.source-book-page').count(),text.pages.length);
  assert.deepEqual(await page.locator('.source-transcript').allTextContents(),text.pages.map(item=>item.text));
  assert.deepEqual(await page.locator('.source-book-page a[rel="noreferrer"]').evaluateAll(nodes=>nodes.map(node=>node.getAttribute('href'))),text.pages.map(item=>james.sourceUrl+'/page/leaf'+item.leaf+'/mode/1up'),'every scan link uses the archive source leaf, not its display index');
  assert.equal(await page.locator('#book-contents li').count(),text.toc.length);
  await page.locator('#book-contents a').nth(3).click();
  assert.equal(new URL(page.url()).hash,'#'+text.toc[3].pageId);await audit();
 });
 await check('New pages remain readable without JavaScript',async()=>{
  const plain=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:844}});
  try{
   const p=await plain.newPage();await p.goto(base+'psychology/connection-ego-defenses.html');
   for(const id of ['simple','detail','study'])assert.equal(await p.locator('#'+id).isVisible(),true);
   await p.goto(base+'psychology/library-james-pa.html');assert.equal(await p.locator('.source-book-page').count(),text.pages.length);
  }finally{await plain.close();}
 });
 await check('Phone, tablet and desktop layouts have no horizontal overflow in either appearance',async()=>{
  for(const width of [320,390,820,1440]){
   await page.setViewportSize({width,height:900});
   for(const route of ['index.html','connections-pa.html','connection-suffering-trauma-pa.html','library.html','library-james-pa.html']){
    for(const theme of ['day','night']){
     await page.goto(base+'psychology/'+route+'?theme='+theme);
     assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),width+' '+route+' '+theme);
    }
   }
  }
  await page.setViewportSize({width:390,height:844});
  for(const [route,name] of [['index.html','mind-home-phone.png'],['connection-suffering-trauma-pa.html','comparison-punjabi-phone.png'],['library.html','historical-shelf-phone.png'],['library-james.html','james-reader-phone.png']]){
   await page.goto(base+'psychology/'+route);await page.screenshot({path:path.join(out,name),fullPage:route!=='library-james.html'});await audit();
  }
 });
 await check('New reading has no script errors, external requests, cookies or storage use',async()=>{assert.deepEqual(errors,[]);assert.deepEqual(external,[]);await audit();});
 report.status='PASS';
}catch(error){report.status='FAIL';report.error=error.stack;throw error;}
finally{
 report.runtimeErrors=errors;report.externalRequests=external;
 await fs.writeFile(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n');
 await context.close();await browser.close();await new Promise(resolve=>server.close(resolve));
 console.log(JSON.stringify({status:report.status,checks:report.checks.length,privacyAudits:report.privacyAudits,report:'evidence/mind-courses/regression/connections-browser/report.json'}));
}
