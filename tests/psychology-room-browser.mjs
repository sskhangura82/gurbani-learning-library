// Fresh browser context, synthetic writing only; no user browser or account state.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';
const root=fileURLToPath(new URL('../',import.meta.url));
const out=path.join(root,'evidence/mind-science/regression/psychology/browser');await fs.mkdir(out,{recursive:true});
const prefix='/psychology-review/';
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8'};
const server=http.createServer(async(req,res)=>{
 try{const url=new URL(req.url,'http://localhost');if(!url.pathname.startsWith(prefix)){res.writeHead(404);res.end();return;}
  let relative=decodeURIComponent(url.pathname.slice(prefix.length));if(!relative||relative.endsWith('/'))relative+='index.html';
  const file=path.resolve(root,relative);assert.ok(file.startsWith(root));
  const bytes=await fs.readFile(file);res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});res.end(bytes);
 }catch{res.writeHead(404);res.end('Not found');}
});await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const base='http://127.0.0.1:'+server.address().port+prefix;
const browser=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_EXECUTABLE_PATH?{executablePath:process.env.PLAYWRIGHT_EXECUTABLE_PATH}:{})});
const report={schema:'glp.psychology.browser.v1',status:'RUNNING',checks:[],limitations:['Desktop Chromium in fresh synthetic contexts; no claim of physical iPhone, iPad, Safari, VoiceOver or qualified content review.']};
const check=async(name,fn)=>{await fn();report.checks.push({name,status:'PASS'});};
let context;
try{
 context=await browser.newContext({viewport:{width:390,height:844},acceptDownloads:true});
 const page=await context.newPage(),errors=[],requests=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>requests.push(r.url()));
 await check('Homepage, bilingual search, empty state and keyboard access',async()=>{
  await page.goto(base+'psychology/index.html');await page.locator('[data-theme-toggle]').waitFor();
  assert.equal(await page.locator('.cards .card').count(),6);
  await page.locator('[data-search]').fill('Jung');assert.ok(await page.locator('[data-search-row]:visible').count()>=1);
  assert.equal(await page.locator('[data-directory]').getAttribute('open'),'');
  await page.locator('[data-search]').fill('zzzz-no-such-topic');assert.equal(await page.locator('[data-search-row]:visible').count(),0);assert.match(await page.locator('[data-search-status]').textContent(),/No matching/);
  await page.locator('[data-clear-search]').click();assert.equal(await page.locator('[data-search-row]:visible').count(),171);
  assert.equal(await page.locator('[data-search]').evaluate(e=>document.activeElement===e),true);
  await page.locator('[data-search]').fill('ਸ਼ਰਮ');assert.ok(await page.locator('[data-search-row]:visible').count()>0);
  await page.locator('[data-clear-search]').click();await page.locator('[data-directory]').evaluate(e=>{e.open=false;});
  await page.screenshot({path:path.join(out,'home-phone.png'),fullPage:true});
 });
 await check('Three distinct depths, back navigation, language switching and day/night view',async()=>{
  await page.goto(base+'psychology/theme-defensiveness.html');
  assert.equal(await page.locator('[data-depth-section="simple"]').isVisible(),true);assert.equal(await page.locator('[data-depth-section="study"]').isVisible(),false);
  await page.locator('[data-depth="detail"]').click();assert.equal(await page.locator('[data-depth-section="detail"]').isVisible(),true);
  await page.locator('[data-depth="study"]').click();assert.equal(await page.locator('[data-depth-section="study"]').isVisible(),true);
  assert.equal(await page.locator('[data-depth-status]').textContent(),'Deeper study selected.');
  await page.goBack();assert.equal(await page.locator('[data-depth-section="detail"]').isVisible(),true);
  await page.locator('[data-theme-toggle]').click();assert.equal(await page.locator('html').getAttribute('data-theme'),'day');
  await page.locator('[data-depth="study"]').click();await page.goBack();await page.goBack();
  assert.equal(await page.locator('html').getAttribute('data-theme'),'night');
  await page.locator('[data-depth="detail"]').click();assert.notEqual(new URL(page.url()).searchParams.get('theme'),'day');
  await page.locator('[data-theme-toggle]').click();
  await page.locator('[data-language]').click();assert.equal(await page.locator('html').getAttribute('lang'),'pa');
  assert.equal(await page.locator('[data-depth-section="detail"]').isVisible(),true);assert.equal(await page.locator('html').getAttribute('data-theme'),'day');
  await page.locator('[data-theme-toggle]').click();await page.screenshot({path:path.join(out,'lesson-punjabi-phone.png'),fullPage:true});
 });
 await check('AA path includes all twelve steps and forward/backward routes',async()=>{
  await page.goto(base+'psychology/section-recovery.html');assert.equal(await page.locator('.chapter-links a').count(),12);
  await page.goto(base+'psychology/aa-01.html');assert.equal(await page.locator('.step-nav a').nth(1).getAttribute('href').then(x=>x.split('?')[0]),'/psychology-review/psychology/aa-02.html');
  await page.locator('.step-nav a').nth(1).click();assert.ok(page.url().includes('aa-02.html'));
  await page.goto(base+'psychology/aa-12.html');assert.ok((await page.locator('.step-nav a').nth(1).getAttribute('href')).includes('meetings-sponsorship.html'));
 });
 await check('Reflection export, import, replace/cancel, undo and safe untrusted text',async()=>{
  await page.goto(base+'psychology/practice.html');
  await page.evaluate(()=>localStorage.setItem('glp.synthetic.preserved','unchanged synthetic seed'));
  const before=await page.evaluate(()=>JSON.stringify(Object.entries(localStorage)));
  const writing=page.locator('[data-writing]'),literal='Synthetic reflection <img src=x onerror="window.__injected=true">';
  await writing.fill(literal);await page.selectOption('[data-prompt-select]','1');
  const originalPrompt=await page.locator('[data-prompt-text]').textContent();
  const downloadPromise=page.waitForEvent('download');await page.locator('[data-download-json]').click();const downloaded=await downloadPromise;
  const record=JSON.parse(await fs.readFile(await downloaded.path(),'utf8'));assert.equal(record.writing,literal);assert.equal(record.schema,'glp.psychology.reflection.v1');
  await page.locator('[data-clear-writing]').click();assert.equal(await writing.inputValue(),'');await page.locator('[data-undo]').click();assert.equal(await writing.inputValue(),literal);
  const imported={schema:'glp.psychology.reflection.v1',createdAt:'2026-11-28',language:'pa',prompt:'Synthetic prompt <script>bad()</script>',writing:'Imported synthetic writing <script>window.__injected=true</script>'};
  await page.locator('[data-import]').setInputFiles({name:'synthetic.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(imported))});await page.locator('[data-import-dialog]').waitFor({state:'visible'});
  await page.locator('[data-import-cancel]').click();assert.equal(await writing.inputValue(),literal);
  await page.locator('[data-import]').setInputFiles({name:'synthetic.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(imported))});await page.locator('[data-import-confirm]').click();assert.equal(await writing.inputValue(),imported.writing);
  await page.locator('[data-undo]').click();assert.equal(await writing.inputValue(),literal);assert.equal(await page.locator('[data-prompt-text]').textContent(),originalPrompt);
  const undoDownload=page.waitForEvent('download');await page.locator('[data-download-json]').click();const restoredFile=await undoDownload;
  const restored=JSON.parse(await fs.readFile(await restoredFile.path(),'utf8'));assert.equal(restored.prompt,originalPrompt);assert.equal(restored.writing,literal);assert.equal(restored.createdAt,record.createdAt);assert.equal(restored.language,record.language);assert.notEqual(restoredFile.suggestedFilename(),downloaded.suggestedFilename());
  await page.locator('[data-import]').setInputFiles({name:'synthetic.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(imported))});await page.locator('[data-import-confirm]').click();
  const roundTripPromise=page.waitForEvent('download');await page.locator('[data-download-json]').click();const roundTripFile=await roundTripPromise;
  assert.deepEqual(JSON.parse(await fs.readFile(await roundTripFile.path(),'utf8')),imported,'opening a Punjabi reflection in English preserves its creation metadata');
  await writing.fill(imported.writing+' edited');
  const editedPromise=page.waitForEvent('download');await page.locator('[data-download-json]').click();const editedFile=await editedPromise;
  const edited=JSON.parse(await fs.readFile(await editedFile.path(),'utf8'));assert.equal(edited.createdAt,imported.createdAt);assert.equal(edited.language,'pa');assert.ok(Number.isFinite(Date.parse(edited.updatedAt)));assert.equal(edited.writing,imported.writing+' edited');
  await page.locator('[data-import]').setInputFiles({name:'edited.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(edited))});await page.locator('[data-import-confirm]').click();
  assert.equal(await page.evaluate(()=>window.__injected),undefined);assert.equal(await page.locator('[data-prompt-text] script').count(),0);
  await page.locator('[data-import]').setInputFiles({name:'invalid.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(imported).slice(0,-1)+',"__proto__":{"polluted":true}}')});await page.waitForFunction(()=>document.querySelector('[data-practice-status]').textContent.includes('could not be opened'));assert.match(await page.locator('[data-practice-status]').textContent(),/could not be opened/);assert.equal(await writing.inputValue(),edited.writing);
  await page.locator('[data-import]').setInputFiles({name:'oversize.json',mimeType:'application/json',buffer:Buffer.alloc(200001,32)});assert.match(await page.locator('[data-practice-status]').textContent(),/could not be opened/);
  assert.equal(await page.evaluate(()=>JSON.stringify(Object.entries(localStorage))),before);
  assert.equal((await context.cookies()).length,0);assert.deepEqual(await page.evaluate(()=>indexedDB.databases()),[]);
  await page.screenshot({path:path.join(out,'reflection-phone.png'),fullPage:true});
  await page.reload();assert.equal(await page.locator('[data-writing]').inputValue(),'');
 });
 await check('Complete study paths expose AA principles, all book chapter topics and sequential bilingual reading',async()=>{
  await page.goto(base+'psychology/index.html');await page.getByRole('link',{name:'Start with AA',exact:true}).click();
  assert.ok(page.url().includes('courses/aa-core-course.html'));
  assert.equal(await page.locator('.module-list li').count(),26);
  await page.goto(base+'psychology/path-aa.html');
  assert.equal(await page.locator('.path-group [data-search-row]').count(),65);
  for(const [group,prefix,count] of [['steps','aa-',12],['traditions','aa-tradition-',12],['concepts','aa-concept-',12],['big-book','aa-bigbook-',12]])assert.equal(await page.locator('#'+group+' a[href*="'+prefix+'"]').count(),count);
  await page.goto(base+'psychology/path-body-keeps-score.html');assert.equal(await page.locator('.path-group [data-search-row]').count(),21);
  assert.equal(await page.locator('.path-group a[href*="tbks-"]').count(),20);
  await page.locator('.path-group a[href*="tbks-15.html"]').click();await page.waitForLoadState('load');
  assert.equal(await page.locator('[data-study-path="body-keeps-score"]').count(),1);
  assert.ok((await page.locator('.step-nav a').nth(1).getAttribute('href')).includes('tbks-16.html'));
  await page.locator('[data-depth="study"]').click();await page.locator('[data-language]').click();
  assert.equal(await page.locator('html').getAttribute('lang'),'pa');assert.equal(await page.locator('[data-depth-section="study"]').isVisible(),true);
  await page.locator('.step-nav a').nth(1).click();assert.ok(page.url().includes('tbks-16-pa.html'));
  assert.equal(await page.locator('[data-depth-section="study"]').isVisible(),true,'chosen depth follows the next chapter');
  await page.goto(base+'psychology/path-personality.html');assert.equal(await page.locator('.path-group [data-search-row]').count(),23);
  await page.goto(base+'psychology/paths-pa.html');assert.equal(await page.locator('.study-path-cards .card').count(),6);
  await page.screenshot({path:path.join(out,'study-paths-punjabi-phone.png'),fullPage:true});
 });
 await check('Responsive pages fit 320px, phone, tablet and desktop widths',async()=>{
  for(const width of [320,390,768,1280]){
   await page.setViewportSize({width,height:900});
   for(const route of ['index.html','index-pa.html','pd-borderline-pa.html','sources.html','practice-pa.html','path-aa.html','path-body-keeps-score-pa.html','book-mentalization-treatment-pa.html']){
    await page.goto(base+'psychology/'+route);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,width+' '+route+' no horizontal overflow');
   }
  }
  await page.goto(base+'psychology/index.html');await page.screenshot({path:path.join(out,'home-desktop.png'),fullPage:true});
 });
 await check('No script errors and no third-party runtime requests',async()=>{
  assert.deepEqual(errors,[]);assert.ok(requests.every(u=>u.startsWith(base)||u.startsWith('blob:')));
 });
 const nojs=await browser.newContext({javaScriptEnabled:false,viewport:{width:320,height:850}}),plain=await nojs.newPage();
 await check('All three reading depths and both languages work without JavaScript',async()=>{
  for(const file of ['aa-01.html','author-carl-jung-pa.html','pd-ocpd.html']){
   await plain.goto(base+'psychology/'+file);assert.equal(await plain.locator('[data-depth-section]:visible').count(),3);assert.ok((await plain.locator('main').innerText()).length>1500);assert.equal(await plain.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  }
  await plain.goto(base+'psychology/index.html');await plain.locator('[data-directory] summary').click();assert.equal(await plain.locator('[data-search-row]:visible').count(),171);
  await plain.goto(base+'psychology/path-aa.html');assert.equal(await plain.locator('#concepts a[href*="aa-concept-"]:visible').count(),12);
 });await nojs.close();
 report.status='PASS';
}catch(error){report.status='FAIL';report.error=error.stack;throw error;}
finally{await fs.writeFile(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n');await context?.close();await browser.close();await new Promise(resolve=>server.close(resolve));console.log(JSON.stringify({status:report.status,checks:report.checks.length,report:'evidence/mind-science/regression/psychology/browser/report.json'}));}
