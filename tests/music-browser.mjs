// Disposable Chromium checks for the Music & Sikh Heritage learning experience.
// No user profiles, actual learning records or external media are opened.
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';

const require=createRequire(import.meta.url);
let playwright;
try { playwright=require('playwright'); }
catch { playwright=require(require.resolve('playwright',{paths:[process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES||'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules']})); }
const root=path.resolve(fileURLToPath(new URL('../',import.meta.url)));
const evidence=path.join(root,'evidence/gurmat-sangeet/build');
fs.mkdirSync(evidence,{recursive:true});
const libraryBytes=fs.readFileSync(path.join(root,'music/data/library.json'));
const library=JSON.parse(libraryBytes);
const firstLesson=library.lessons[0], firstRaag=library.raags[0];
const workerSource=fs.readFileSync(path.join(root,'sw.js'),'utf8');
const expectedAssets=JSON.parse(workerSource.match(/const EXPECTED=(\{.*?\});/s)[1]);
const expectedCacheEntries=Object.keys(expectedAssets).length;
const checks=[],pageErrors=[],outbound=[];
let passed=false,failure=null,browserLaunchBlocked=false;
let workerMode='current';
// Disposable pre-music worker: one old page, no music cache or status protocol.
const legacyWorker=`
const CACHE='glp-static:'+self.registration.scope+':legacy-before-music';
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.put(new URL('./legacy-upgrade.html',self.location.href),new Response('<!doctype html><title>Legacy reader</title><h1>Legacy reader</h1>',{headers:{'Content-Type':'text/html; charset=utf-8'}})))));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{if(event.request.method!=='GET'||new URL(event.request.url).origin!==self.location.origin)return;event.respondWith(caches.open(CACHE).then(async cache=>await cache.match(event.request)||fetch(event.request)));});
self.addEventListener('message',event=>{if(event.data?.type==='GLP_TEST_LEGACY_STATUS')event.ports[0]?.postMessage({legacy:true});});
`;
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.ttf':'font/ttf','.png':'image/png','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'};
const server=http.createServer((req,res)=>{
  try {
    const u=new URL(req.url,'http://localhost');
    if(u.pathname==='/gurbani/sw.js'&&workerMode==='legacy'){res.writeHead(200,{'Content-Type':'text/javascript; charset=utf-8','Cache-Control':'no-store'});res.end(legacyWorker);return;}
    if(u.pathname==='/gurbani/legacy-upgrade.html'){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});res.end('<!doctype html><title>Legacy reader</title><h1>Legacy reader</h1>');return;}
    let relative=decodeURIComponent(u.pathname).replace(/^\/gurbani\//,'');
    if(relative.startsWith('/')){res.writeHead(404);res.end();return;}
    if(!relative||relative.endsWith('/'))relative+='index.html';
    const target=path.resolve(root,relative);
    if(!target.startsWith(root+path.sep)||!fs.statSync(target).isFile()){res.writeHead(404);res.end();return;}
    res.writeHead(200,{'Content-Type':mime[path.extname(target)]||'application/octet-stream','Cache-Control':'no-store'});res.end(fs.readFileSync(target));
  }catch{res.writeHead(404);res.end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const origin=`http://127.0.0.1:${server.address().port}`;
const base=origin+'/gurbani/music/index.html';
const executable=process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH||undefined;
let browser;
function record(name,detail){checks.push({name,status:'PASS',...(detail?{detail}:{})});}
async function ready(page,expected='true'){await page.waitForFunction(value=>document.body.dataset.ready===value,expected,{timeout:15000});}
async function go(page,params={}){await page.goto(base+'?'+new URLSearchParams({view:'explore',lang:'en',level:'simple',...params}));await ready(page);}
async function noOverflow(page,label){const dims=await page.evaluate(()=>({scroll:document.documentElement.scrollWidth,width:window.innerWidth}));assert.ok(dims.scroll<=dims.width+1,`${label}: ${dims.scroll} > ${dims.width}`);}
async function context(options={}){const c=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block',...options});c.on('page',p=>p.on('pageerror',e=>pageErrors.push(e.message)));c.on('request',r=>{if(/^https?:/.test(r.url())&&new URL(r.url()).origin!==origin)outbound.push(r.url());});return c;}
async function installFixture(c,data,{mismatch=false}={}){
  const text=JSON.stringify(data),sha256=crypto.createHash('sha256').update(text).digest('hex');
  await c.route('**/music/manifest.json',route=>route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({sha256:mismatch?'0'.repeat(64):sha256})}));
  await c.route('**/music/data/library.json',route=>route.fulfill({status:200,contentType:'application/json',body:text}));
}
async function rejectFixture(name,mutate){const data=structuredClone(library);mutate(data);const c=await context();try{await installFixture(c,data);const p=await c.newPage();await p.goto(base);await ready(p,'error');assert.equal(await p.locator('#lesson-body,.entry-card,.raag-card,.term').count(),0);record(name);}finally{await c.close();}}
async function legacyController(page){return page.evaluate(()=>new Promise(resolve=>{const channel=new MessageChannel();const timer=setTimeout(()=>{channel.port1.close();resolve(false);},1500);channel.port1.onmessage=event=>{clearTimeout(timer);channel.port1.close();resolve(event.data?.legacy===true);};navigator.serviceWorker.controller?.postMessage({type:'GLP_TEST_LEGACY_STATUS'},[channel.port2]);}));}

try {
  await Promise.all(Object.entries(expectedAssets).map(async([asset,expectedHash])=>{
    const url=new URL(asset,origin+'/gurbani/sw.js');url.searchParams.set('glp_release','fixture-check');
    const response=await fetch(url,{signal:AbortSignal.timeout(10000)});
    assert.equal(response.status,200,`Fixture asset ${asset} returned HTTP ${response.status}`);
    const actualHash=crypto.createHash('sha256').update(Buffer.from(await response.arrayBuffer())).digest('hex');
    assert.equal(actualHash,expectedHash,`Fixture asset ${asset} does not match the root worker's integrity pin`);
  }));
  record('Local fixture serves every root-worker asset with its expected SHA-256 digest',{assets:expectedCacheEntries});
  try{browser=await playwright.chromium.launch({...(executable?{executablePath:executable}:{}),headless:true,args:['--no-sandbox']});}catch(error){browserLaunchBlocked=true;throw error;}
  const c=await context(), page=await c.newPage();
  await go(page);
  assert.equal(await page.locator('.area-card').count(),6);
  assert.equal(await page.locator('.main-nav a').count(),7);
  record('Six learning areas and collection navigation render from real data');
  await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(()=>document.activeElement.className),'skip-link');
  await page.keyboard.press('Enter');
  assert.equal(await page.evaluate(()=>document.activeElement.id),'content');
  record('Keyboard skip link moves directly to the learning content');

  for(const width of [320,390,1280]){
    await page.setViewportSize({width,height:900});
    for(const view of ['explore','lessons','raags','vaars','instruments','listen','glossary','timeline','journeys','sources']){await go(page,{view});await noOverflow(page,`${view} at ${width}px`);}
    await go(page,{view:'lesson',id:firstLesson.id});await noOverflow(page,`lesson at ${width}px`);
    if(process.env.MUSIC_SCREENSHOTS==='1'&&width!==320){await go(page,{view:'explore'});await page.screenshot({path:path.join(evidence,`music-${width}.png`),fullPage:false});}
  }
  record('All collections and lesson layout fit at 320, 390 and 1280 pixels');
  await page.setViewportSize({width:390,height:844});
  await go(page,{view:'lessons'});
  await page.locator('#search').fill('ZZZ-no-match-85219');
  await page.waitForSelector('.empty-state');
  assert.match(await page.locator('.result-count').textContent(),/^0 /);
  await page.getByRole('button',{name:'Clear',exact:true}).click();
  assert.equal(await page.locator('.lesson-grid .entry-card').count(),library.lessons.length);
  await page.locator('#search').fill(firstLesson.title.pa);
  assert.ok(await page.locator('.lesson-grid .entry-card').count()>=1);
  assert.ok((await page.url()).includes('q='));
  await page.reload();await ready(page);
  assert.equal(await page.locator('#search').inputValue(),firstLesson.title.pa);
  record('English/Gurmukhi search, empty state, clear and reload retain honest results');

  await go(page,{view:'lesson',id:firstLesson.id});
  await page.locator('[data-level=deep]').click();
  assert.equal(await page.locator('[data-level=deep]').getAttribute('aria-pressed'),'true');
  assert.equal(await page.locator('#lesson-body p').first().textContent(),firstLesson.levels.deep.en[0]);
  await page.locator('#language-pa').focus();await page.keyboard.press('Enter');
  assert.equal(await page.locator('html').getAttribute('lang'),'pa');
  assert.equal(await page.locator('[data-level=deep]').getAttribute('aria-pressed'),'true');
  assert.equal(await page.locator('#lesson-body p').first().textContent(),firstLesson.levels.deep.pa[0]);
  await page.reload();await ready(page);
  assert.equal(await page.locator('#lesson-body p').first().textContent(),firstLesson.levels.deep.pa[0]);
  record('Language and depth are independent, keyboard accessible and URL-persistent');
  if(process.env.MUSIC_SCREENSHOTS==='1')await page.screenshot({path:path.join(evidence,'music-punjabi-390.png'),fullPage:false});
  await page.evaluate(()=>{document.querySelectorAll('#lesson-body p').forEach(p=>{p.style.fontSize='36px';p.style.lineHeight='2.1';});});
  assert.equal(await page.locator('#lesson-body p').first().evaluate(e=>getComputedStyle(e).fontSize),'36px');
  await noOverflow(page,'Punjabi lesson at 36px');
  assert.equal(await page.evaluate(()=>document.fonts.check('19px MusicGurmukhi')) ,true);
  record('Local Gurmukhi font loads and 36px Punjabi teaching stays within a phone viewport');

  await go(page,{view:'raags'});
  assert.equal(await page.locator('.raag-card').count(),library.raags.length);
  if(firstRaag.aliases.length){await page.locator('#search').fill(firstRaag.aliases[0]);assert.ok(await page.locator('.raag-card').count()>0);await page.getByRole('button',{name:'Clear',exact:true}).click();}
  await page.locator('.raag-card').first().click();
  assert.ok((await page.url()).includes(`id=${firstRaag.id}`));
  await page.goBack();await ready(page);
  assert.equal(await page.locator('body').getAttribute('data-view'),'raags');
  await page.goForward();await ready(page);
  assert.equal(await page.locator('h1').textContent(),firstRaag.title.en);
  record('Raag profile navigation, browser Back and Forward retain the selected route');

  for(const [view,items]of[['instrument',library.instruments],['listening',library.listening],['dhuni',library.dhunis],['journey',library.journeys]]){
    if(!items.length)continue;await go(page,{view,id:items[0].id});assert.ok((await page.locator('h1').textContent()).length>0);await noOverflow(page,view);
  }
  await go(page,{view:'listening',id:library.listening[0].id});
  assert.ok((await page.locator('.listening-callout').textContent()).includes('Audio not auditioned here'));
  const target=page.locator('.listening-callout > a.external-link');
  assert.equal(await target.getAttribute('target'),'_blank');
  assert.equal(await target.getAttribute('rel'),'noopener noreferrer');
  assert.equal(await page.locator('audio,video,iframe').count(),0);
  record('Instrument, listening, Dhuni and journey details render with deliberate external-only listening');

  await go(page,{view:'lesson',id:'does-not-exist'});
  assert.ok((await page.locator('h1').textContent()).includes('could not be found'));
  await page.locator('.error-panel a').click();
  assert.equal(await page.locator('body').getAttribute('data-view'),'explore');
  await go(page,{view:'not-a-real-view'});
  assert.equal(await page.locator('body').getAttribute('data-view'),'explore');
  assert.ok((await page.locator('.quiet-note').first().textContent()).includes('not available'));
  record('Unknown entry and view links recover to the library without crashing');
  await go(page);const before=await page.locator('html').getAttribute('data-theme');await page.locator('#theme-toggle').click();const after=await page.locator('html').getAttribute('data-theme');assert.notEqual(before,after);await page.reload();await ready(page);assert.equal(await page.locator('html').getAttribute('data-theme'),after);
  await page.emulateMedia({reducedMotion:'reduce'});
  assert.equal(await page.locator('.area-card').first().evaluate(e=>getComputedStyle(e).transitionDuration),'0s');
  record('Appearance preference survives reload and reduced-motion removes transitions');
  await c.close();

  const denied=await context();await denied.addInitScript(()=>{Object.defineProperty(window,'localStorage',{get(){throw new DOMException('Blocked','SecurityError');}});});const dp=await denied.newPage();await go(dp,{view:'lesson',id:firstLesson.id});await dp.locator('#language-pa').click();await dp.locator('#theme-toggle').click();assert.equal(await dp.locator('html').getAttribute('lang'),'pa');assert.ok(await dp.locator('#lesson-body').isVisible());await denied.close();record('Reading and controls continue when storage access is denied');

  const mismatched=await context();await installFixture(mismatched,library,{mismatch:true});const mp=await mismatched.newPage();await mp.goto(base);await ready(mp,'error');assert.equal(await mp.locator('#lesson-body,.entry-card,.raag-card').count(),0);assert.ok(await mp.getByRole('button',{name:'Reload page'}).isVisible());await mismatched.close();record('Hash mismatch fails closed without partial teaching');

  const incomplete=structuredClone(library);delete incomplete.lessons[0].levels.deep.pa;const ic=await context();await installFixture(ic,incomplete);const ip=await ic.newPage();await ip.goto(base);await ready(ip,'error');await ic.close();record('Missing Punjabi depth fails closed even with a matching content hash');

  await rejectFixture('Empty required collections fail closed with a matching content hash',data=>{for(const name of ['sources','lessons','raags','vaars','dhunis','instruments','listening','glossary','timeline','journeys','roadmap'])data[name]=[];});
  await rejectFixture('An empty instrument collection cannot render as a complete library',data=>{data.instruments=[];});
  await rejectFixture('A string in questions.pa fails closed with a matching content hash',data=>{data.lessons[0].questions.pa='placeholder';});
  await rejectFixture('Empty reflection arrays fail closed',data=>{data.lessons[0].questions.en=[];});
  for(const name of ['raags','vaars','dhunis'])await rejectFixture(`An unexpected ${name} inventory count fails closed`,data=>{const extra=structuredClone(data[name][0]);extra.id+='-extra';if(name==='raags')extra.sequence=data.raags.length+1;if(name==='vaars')delete extra.dhuniId;data[name].push(extra);});
  for(const [name,field]of [['lessons','status'],['raags','status'],['dhunis','status'],['dhunis','melodyStatus']])await rejectFixture(`Unsupported ${name}.${field} cannot be presented as reviewed`,data=>{data[name][0][field]='approved';});

  const unsafe=structuredClone(library);unsafe.sources[0].url='javascript:alert(1)';const uc=await context();await installFixture(uc,unsafe);const up=await uc.newPage();await up.goto(base);await ready(up,'error');assert.equal(await up.locator('.source-link').count(),0);await uc.close();record('Unsafe source URLs are rejected before rendering');

  const brokenSources=structuredClone(library);brokenSources.lessons[0].sourceIds=['missing-source'];const bc=await context();await installFixture(bc,brokenSources);const bp=await bc.newPage();await bp.goto(base);await ready(bp,'error');assert.equal(await bp.locator('#lesson-body,.source-link').count(),0);await bc.close();record('Unresolved source attribution fails closed with a matching hash');

  const unavailable=await context();await unavailable.route('**/music/manifest.json',route=>route.fulfill({status:503,body:'Temporarily unavailable'}));const np=await unavailable.newPage();await np.goto(base);await ready(np,'error');assert.equal(await np.locator('.area-card').count(),0);await np.locator('#language-pa').click();assert.equal(await np.locator('html').getAttribute('lang'),'pa');assert.ok(await np.getByRole('button',{name:'ਪੰਨਾ ਮੁੜ ਖੋਲ੍ਹੋ'}).isVisible());await unavailable.close();record('Missing local content shows a bilingual recovery screen');

  const hostile=structuredClone(library),payload='<img src="https://example.invalid/tracker" onerror="window.injected=true">';hostile.lessons[0].title.en=payload;hostile.lessons[0].levels.simple.en[0]=payload;const hc=await context();await installFixture(hc,hostile);const hp=await hc.newPage();await go(hp,{view:'lesson',id:firstLesson.id});assert.equal(await hp.locator('h1').textContent(),payload);assert.equal(await hp.locator('#lesson-body img,script:not([src])').count(),0);assert.equal(await hp.evaluate(()=>window.injected),undefined);await hc.close();record('Markup-like title and teaching content render only as text');

  const offline=await context({serviceWorkers:'allow'}),op=await offline.newPage();
  await go(op,{view:'lesson',id:firstLesson.id,lang:'pa',level:'deep'});
  await op.evaluate(()=>Promise.race([navigator.serviceWorker.ready.then(()=>true),new Promise((_,reject)=>setTimeout(()=>reject(new Error('Offline installation did not become ready')),30000))]));
  await op.waitForFunction(async({prefix,count})=>{for(const name of await caches.keys()){if(!name.startsWith(prefix))continue;const cache=await caches.open(name);if((await cache.keys()).length===count)return true;}return false;},{prefix:`glp-static:${origin}/gurbani/:`,count:expectedCacheEntries},{timeout:30000});
  await op.reload();await ready(op);
  assert.equal(await op.evaluate(()=>Boolean(navigator.serviceWorker.controller)),true);
  await offline.setOffline(true);await op.reload();await ready(op);
  assert.equal(await op.locator('html').getAttribute('lang'),'pa');
  assert.equal(await op.locator('[data-level=deep]').getAttribute('aria-pressed'),'true');
  assert.equal(await op.locator('#lesson-body p').first().textContent(),firstLesson.levels.deep.pa[0]);
  assert.equal(await op.locator('audio,video,iframe').count(),0);
  await offline.close();record('A controlled deep Punjabi lesson reloads with the actual complete root cache while offline',{cachedEntries:expectedCacheEntries});

  workerMode='legacy';
  const upgrade=await context({serviceWorkers:'allow'});
  try{
    await upgrade.addInitScript(()=>{window.__musicOfflineStates=[];new MutationObserver(records=>{for(const entry of records)if(entry.target.id==='music-offline-status'){if(entry.oldValue)window.__musicOfflineStates.push(entry.oldValue);if(entry.target.dataset.state)window.__musicOfflineStates.push(entry.target.dataset.state);}}).observe(document,{subtree:true,attributes:true,attributeFilter:['data-state'],attributeOldValue:true});});
    const up=await upgrade.newPage();await up.goto(origin+'/gurbani/legacy-upgrade.html');
    await up.evaluate(()=>Promise.race([(async()=>{await navigator.serviceWorker.register('/gurbani/sw.js',{scope:'/gurbani/',updateViaCache:'none'});await navigator.serviceWorker.ready;return true;})(),new Promise((_,reject)=>setTimeout(()=>reject(new Error('Legacy worker installation did not become ready')),30000))]));
    await up.reload();assert.equal(await legacyController(up),true);
    const legacyCaches=await up.evaluate(async()=>{const result=[];for(const name of await caches.keys())result.push({name,urls:(await(await caches.open(name)).keys()).map(request=>request.url)});return result;});
    assert.equal(legacyCaches.length,1);assert.equal(legacyCaches[0].urls.length,1);assert.equal(legacyCaches[0].urls.some(url=>url.includes('/music/')),false);
    await go(up,{view:'lesson',id:firstLesson.id,lang:'pa',level:'deep'});
    await up.waitForFunction(()=>document.getElementById('music-offline-status').dataset.state==='unsaved',null,{timeout:10000});
    assert.equal(await legacyController(up),true);assert.equal(await up.evaluate(()=>window.__musicOfflineStates.includes('ready')),false);
    workerMode='current';await up.locator('#music-offline-check').click();
    await up.waitForFunction(()=>document.getElementById('music-offline-status').dataset.state==='waiting',null,{timeout:30000});
    assert.equal(await up.locator('#music-offline-apply').isVisible(),true);
    assert.equal(await legacyController(up),true);assert.equal(await up.evaluate(()=>window.__musicOfflineStates.includes('ready')),false);
    record('An active pre-music worker and a waiting update never claim music is saved before explicit activation');
    const activated=up.waitForNavigation({waitUntil:'load',timeout:30000});await up.locator('#music-offline-apply').click();await activated;await ready(up);
    await up.waitForFunction(()=>document.getElementById('music-offline-status').dataset.state==='ready',null,{timeout:15000});
    assert.equal(await up.evaluate(()=>Boolean(navigator.serviceWorker.controller)),true);
    await upgrade.setOffline(true);await up.reload();await ready(up);
    assert.equal(await up.locator('html').getAttribute('lang'),'pa');assert.equal(await up.locator('[data-level=deep]').getAttribute('aria-pressed'),'true');
    assert.equal(await up.locator('#lesson-body p').first().textContent(),firstLesson.levels.deep.pa[0]);
    await up.waitForFunction(()=>document.getElementById('music-offline-status').dataset.state==='ready',null,{timeout:15000});
    record('Explicit legacy-worker upgrade enables an actual offline deep Punjabi lesson reload');
  }finally{workerMode='current';await upgrade.close();}

  assert.deepEqual(outbound,[]);record('No external requests, thumbnails, embeds or media start during browsing');
  assert.deepEqual(pageErrors,[]);record('No uncaught browser errors across ordinary, degraded and hostile-content cases');
  passed=true;
} catch(error) { failure=error.message; throw error; } finally {
  if(browser)await browser.close();await new Promise(resolve=>server.close(resolve));
  fs.writeFileSync(path.join(evidence,'browser.json'),JSON.stringify({status:passed?'PASS':browserLaunchBlocked?'BLOCKED':'FAIL',failure,environment:'Local HTTP fixture checks plus disposable headless Chromium; desktop browser at phone widths, not physical iPhone/Safari/VoiceOver',createdAt:new Date().toISOString(),checks,outboundRequests:outbound,uncaughtErrors:pageErrors},null,2)+'\n');
}
console.log(JSON.stringify({suite:'Music & Sikh Heritage browser',checks:checks.length,status:'PASS',evidence:'evidence/gurmat-sangeet/build/browser.json'}));
