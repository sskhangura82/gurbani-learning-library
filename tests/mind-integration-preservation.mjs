// Focused controls for the combined release boundary. Synthetic reads never write files.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {
 MIND_BASE,MIND_PARENTS,MIND_VERSION,mindIntegrationScope,
 mindCommonBaseView,mindBreathingParentView,mindIntegrationArchivedEvidence,
 expectedMindBuilder
} from './helpers/mind-integration-scope.mjs';
import {
 MIND_ADDITIONS,MIND_OFFLINE_ASSETS,MIND_GENERATED_APPLICATION
} from '../tools/mind-integration-inventory.mjs';
import {PSYCHOLOGY_HTML,PSYCHOLOGY_LESSONS} from '../tools/psychology-inventory.mjs';
import {yogaParentView} from './helpers/yoga-integration-scope.mjs';
import {YOGA_VERSION} from '../tools/yoga-integration-inventory.mjs';

const root=fileURLToPath(new URL('../',import.meta.url));
const read=name=>fs.readFile(path.join(root,name));
const git=(...args)=>execFileSync('git',args,{cwd:root,maxBuffer:128*1024*1024});
const files=()=>git('ls-files','--cached','--others','--exclude-standard','-z').toString().split('\0').filter(Boolean);
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const mutation=(name,change=bytes=>Buffer.concat([bytes,Buffer.from('\nsynthetic unauthorized drift\n')]))=>
 async target=>target===name?Buffer.from(change(await read(target))):read(target);
const archivedNames=ref=>git('ls-tree','-r','--name-only','-z',ref).toString().split('\0').filter(name=>name.startsWith('evidence/'));
const archivedPsychology=archivedNames(MIND_PARENTS.psychology).find(name=>name.startsWith('evidence/psychology-depth/')&&name.endsWith('/report.json'));
const archivedBreathing='evidence/breathing-completion-review/browser/report.json';

async function resealedView(target,bytes){
 const worker=(await read('sw.js')).toString();
 const manifest=JSON.parse(worker.match(/^const EXPECTED=(\{[^\n]+\});$/m)[1]);
 assert.ok(Object.hasOwn(manifest,'./'+target),target+' is a real cache asset for this negative fixture');
 manifest['./'+target]=sha(bytes);
 const resealed=Buffer.from(worker.replace(/^const EXPECTED=\{[^\n]+\};$/m,'const EXPECTED='+JSON.stringify(manifest)+';'));
 return name=>name===target?Promise.resolve(bytes):name==='sw.js'?Promise.resolve(resealed):read(name);
}

test('Mind archives: both reviewed parents retain every inherited report and image',async()=>{
 assert.ok(archivedPsychology,'the Psychology parent has a recorded browser report');
 const result=await mindIntegrationArchivedEvidence();
 assert.deepEqual(result.parents,MIND_PARENTS);
 assert.equal(result.checked,new Set([...archivedNames(MIND_PARENTS.psychology),...archivedNames(MIND_PARENTS.breathing)]).size);
 for(const name of [archivedPsychology,archivedBreathing]){
  await assert.rejects(()=>mindIntegrationArchivedEvidence({readFile:mutation(name)}),/exact archived evidence/,name+' cannot be replaced by a fresh run');
 }
 const names=files();
 await assert.rejects(()=>mindIntegrationArchivedEvidence({listFiles:()=>names.filter(name=>name!==archivedBreathing)}),/historical evidence remains present/);
});

test('The actual Mind candidate is the declared union with complete deterministic bilingual output',async()=>{
 const result=await mindIntegrationScope();
 assert.equal(result.version,MIND_VERSION);
 assert.equal(result.offlineAssets,MIND_OFFLINE_ASSETS.length);
 assert.equal(result.applicationCount,result.applicationFiles.length);
 assert.equal(PSYCHOLOGY_LESSONS.length,171);
 assert.equal(PSYCHOLOGY_HTML.length,384);
 for(const name of MIND_ADDITIONS)assert.ok(result.applicationFiles.includes(name),name+' is present');
 // The actual Yoga extension passes its current-byte gate before Mind's
 // historical builder is exposed. Yoga has its own exact transform tests.
 assert.deepEqual(await (await yogaParentView()).readFile('tools/build-offline.mjs'),expectedMindBuilder());
 assert.equal(new Set(MIND_GENERATED_APPLICATION).size,MIND_GENERATED_APPLICATION.length);
});

test('Historical common-base and Breathing views are exact and are exposed only after current validation',async()=>{
 const common=await mindCommonBaseView();
 const breathing=await mindBreathingParentView();
 for(const [view,ref] of [[common,MIND_BASE],[breathing,MIND_PARENTS.breathing]]){
  for(const name of ['index.html','psychology/index.html','js/breathing.js','js/simran.js','tools/build-offline.mjs','sw.js'])
   assert.deepEqual(await view.readFile(name),git('show',ref+':'+name),ref+' '+name);
  assert.deepEqual([...view.files].sort(),git('ls-tree','-r','--name-only','-z',ref).toString().split('\0').filter(Boolean).sort());
  await assert.rejects(()=>view.readFile('psychology/library/catalog.json'),error=>error.code==='ENOENT');
 }
 await assert.rejects(()=>mindCommonBaseView({readFile:mutation('js/breathing.js')}),/exact current parent application bytes/);
 await assert.rejects(()=>mindBreathingParentView({readFile:mutation('psychology/room.js')}),/exact current parent application bytes|exact current offline bytes/);
});

test('Frozen application, source, private and original editorial bytes cannot disappear behind projections',async()=>{
 for(const name of [
  'index.html','js/simran.js','practice-data/breathing/humming.json',
  'psychology/room.js','psychology/content/clinical.json','psychology/content/recovery-expanded.json',
  'psychology/content/pathways.json','collections/source-data/sggs/chunks/c0042.json',
  'knowledge/scripture.json','private-library/collection.enc.json'
 ])await assert.rejects(()=>mindIntegrationScope({readFile:mutation(name)}),/exact current parent application bytes|exact current offline bytes/,name);
 await assert.rejects(()=>mindIntegrationScope({readFile:mutation('tools/build-breathing-practices.mjs')}),/exact inherited tooling bytes/);
 await assert.rejects(()=>mindIntegrationScope({readFile:mutation('tools/preview/appearance_overlay.py')}),/exact appearance inventory count update|tools\/preview\/appearance_overlay\.py exact current parent application bytes/);
});

test('The combined inventory rejects a lost parent path, lost addition and undeclared application or tooling',async()=>{
 const names=files();
 for(const target of ['simran.html','practice-data/breathing/alternate-nostril.json',MIND_ADDITIONS[0]])
  await assert.rejects(()=>mindIntegrationScope({listFiles:()=>names.filter(name=>name!==target)}),/no deleted prior paths or undeclared application additions/,target);
 await assert.rejects(()=>mindIntegrationScope({listFiles:()=>[...names,'psychology/unapproved.js']}),/no deleted prior paths or undeclared application additions/);
 await assert.rejects(()=>mindIntegrationScope({listFiles:()=>[...names,'tools/unapproved.mjs']}),/exact inherited and explicitly added tooling inventory/);
});

test('Freshly resealed workers still reject changed behavior, reused versions, omissions, private additions and wrong bytes',async()=>{
 const worker=(await read('sw.js')).toString();
 const assets=JSON.parse(worker.match(/^const EXPECTED=(\{[^\n]+\});$/m)[1]);
 const manifest=value=>worker.replace(/^const EXPECTED=\{[^\n]+\};$/m,'const EXPECTED='+JSON.stringify(value)+';');
 const missing={...assets};delete missing['./practice-data/breathing/humming.json'];
 const extra={...assets,'./private-library/index.html':'0'.repeat(64)};
 const wrong={...assets,'./psychology/aa-01.html':'0'.repeat(64)};
 const parentVersions=[MIND_BASE,...Object.values(MIND_PARENTS)].map(ref=>git('show',ref+':sw.js').toString().match(/^const VERSION="([^"\n]+)";$/m)[1]);
 const cases=[
  [worker+'\n// changed worker behavior\n',/worker behavior and private exclusions/],
  ...[...parentVersions,MIND_VERSION,'unreviewed-version'].map(version=>[worker.replace(YOGA_VERSION,version),/exact fresh combined worker version/]),
  [manifest(missing),/exact Mind offline inventory/],
  [manifest(extra),/exact Mind offline inventory/],
  [manifest(wrong),/exact current offline bytes/]
 ];
 for(const [source,error] of cases)await assert.rejects(()=>mindIntegrationScope({readFile:name=>name==='sw.js'?Promise.resolve(Buffer.from(source)):read(name)}),error);
 await assert.rejects(()=>mindIntegrationScope({readFile:mutation('tools/build-offline.mjs')}),/only the exact reviewed parent additions/);
});

test('Disk generation cannot bless a different injected stylesheet, output, editorial input or generator',async()=>{
 for(const name of ['psychology/room.css','psychology/aa-01.html']){
  const suffix=name.endsWith('.css')?'\n/* synthetic resealed view */\n':'\n<!-- synthetic resealed view -->\n';
  const bytes=Buffer.concat([await read(name),Buffer.from(suffix)]);
  // Yoga's exact historical manifest can reject a resealed parent mutation
  // earlier than Mind's disk-only generator snapshot. Either gate must reject.
  await assert.rejects(async()=>mindIntegrationScope({readFile:await resealedView(name,bytes)}),/exact generator-checked current bytes|exact current offline bytes/,name);
 }
 for(const name of ['psychology/content/connections.json','psychology/library/texts/james-1902.json','tools/build-psychology-room.py','tools/mind-integration-inventory.mjs']){
  await assert.rejects(()=>mindIntegrationScope({readFile:mutation(name,bytes=>Buffer.concat([bytes,Buffer.from('\n')]))}),/exact generator-checked current bytes/,name);
 }
});

test('A resealed page still needs the current script pin and one exact closed CSP',async()=>{
 const name='psychology/aa-01.html',html=(await read(name)).toString();
 const loader=Buffer.from(html.replace('src="room.js"','src="unapproved.js"'));
 await assert.rejects(()=>mindIntegrationScope({readFile:target=>target===name?Promise.resolve(loader):read(target)}),/exact current script pin/);
 await assert.rejects(async()=>mindIntegrationScope({readFile:await resealedView(name,loader)}),/exact current offline bytes/);
 const policy=Buffer.from(html.replace("connect-src 'none'","connect-src https:"));
 await assert.rejects(()=>mindIntegrationScope({readFile:target=>target===name?Promise.resolve(policy):read(target)}),/exact closed Content-Security-Policy/);
 await assert.rejects(async()=>mindIntegrationScope({readFile:await resealedView(name,policy)}),/exact current offline bytes/);
});
