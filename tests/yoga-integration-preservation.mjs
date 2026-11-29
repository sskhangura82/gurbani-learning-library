// Current-byte negative controls for the additive Yoga candidate.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {yogaIntegrationScope,yogaParentView} from './helpers/yoga-integration-scope.mjs';
import {mindIntegrationScope} from './helpers/mind-integration-scope.mjs';
import {YOGA_BASE,YOGA_VERSION,YOGA_ADDITIONS,YOGA_CHANGED_APPLICATION,YOGA_CHANGED_TOOLS,YOGA_SCOPE_RECORD} from '../tools/yoga-integration-inventory.mjs';

const root=fileURLToPath(new URL('../',import.meta.url));
const read=name=>fs.readFile(path.join(root,name));
const git=(...args)=>execFileSync('git',args,{cwd:root,maxBuffer:128*1024*1024});
const names=()=>git('ls-files','--cached','--others','--exclude-standard','-z').toString().split('\0').filter(Boolean);
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const mutate=(target,change=bytes=>Buffer.concat([bytes,Buffer.from('\nsynthetic drift\n')]))=>async name=>name===target?change(await read(name)):read(name);
function resealWorker(worker,asset,bytes){
 const text=worker.toString(),assets=JSON.parse(text.match(/^const EXPECTED=(\{[^\n]+\});$/m)[1]);
 if(asset)assets['./'+asset]=hash(bytes);
 return Buffer.from(text.replace(/^const EXPECTED=\{[^\n]+\};$/m,'const EXPECTED='+JSON.stringify(assets)+';'));
}

test('Yoga candidate binds a closed file inventory and reproduces its bundle',async()=>{
 const checked=await yogaIntegrationScope();
 assert.equal(checked.base,YOGA_BASE);assert.equal(checked.version,YOGA_VERSION);
 assert.equal(checked.added,11);
 const view=await yogaParentView();
 for(const name of [...YOGA_CHANGED_APPLICATION,...YOGA_CHANGED_TOOLS])assert.deepEqual(await view.readFile(name),git('show',YOGA_BASE+':'+name),name+' exact historical projection');
 for(const name of YOGA_ADDITIONS)assert.ok(!view.files.includes(name),'new files do not pretend to exist in the parent');
});

test('Navigation and deep-link extensions reject any other inherited executable edits',async()=>{
 for(const name of ['index.html','breathing.html','js/breathing.js','meditation.html','js/meditation.js','tools/build-offline.mjs','tools/script-integrity/policy.mjs','tools/package-device-preview.py','tools/preview/appearance_overlay.py']){
  await assert.rejects(()=>yogaIntegrationScope({readFile:mutate(name)}),/only the exact reviewed parent additions/,name);
 }
});

test('All original app paths survive and neither new app nor tool paths can be smuggled in',async()=>{
 const files=names();
 for(const name of ['simran.html','private-library/collection.enc.json','practice-data/yoga-library/breath.json'])await assert.rejects(()=>yogaIntegrationScope({listFiles:()=>files.filter(item=>item!==name)}),/no deleted prior paths or undeclared application additions/);
 await assert.rejects(()=>yogaIntegrationScope({listFiles:()=>[...files,'js/unapproved-yoga.js']}),/no deleted prior paths or undeclared application additions/);
 await assert.rejects(()=>yogaIntegrationScope({listFiles:()=>[...files,'tools/unapproved-yoga.mjs']}),/exact inherited and explicitly added tooling inventory/);
});

test('Worker version, exact public additions, private exclusions and behavior remain bounded',async()=>{
 const worker=(await read('sw.js')).toString();
 const assets=JSON.parse(worker.match(/^const EXPECTED=(\{[^\n]+\});$/m)[1]);
 const missing={...assets};delete missing['./yoga-library.html'];
 const privateAsset={...assets,'./private-library/collection.enc.json':'0'.repeat(64)};
 const sourceAsset={...assets,'./collections/source-data/sggs/chunks/c0001.json':'0'.repeat(64)};
 const cases=[
  [worker.replace(YOGA_VERSION,'unreviewed'),/exact fresh combined worker version/],
  [worker+'\n// synthetic changed behavior\n',/worker behavior and private exclusions/],
  ...[missing,privateAsset,sourceAsset].map(manifest=>[worker.replace(/^const EXPECTED=\{[^\n]+\};$/m,'const EXPECTED='+JSON.stringify(manifest)+';'),/exact Mind offline inventory plus closed Yoga additions/])
 ];
 for(const [value,error] of cases)await assert.rejects(()=>yogaIntegrationScope({readFile:name=>name==='sw.js'?Promise.resolve(Buffer.from(value)):read(name)}),error);
});

test('A resealed new stylesheet still needs its frozen review record and cannot borrow disk generation',async()=>{
 const target='css/yoga-library.css',changed=Buffer.concat([await read(target),Buffer.from('\n/* synthetic alternative */\n')]);
 const worker=resealWorker(await read('sw.js'),target,changed);
 const view=name=>name===target?Promise.resolve(changed):name==='sw.js'?Promise.resolve(worker):read(name);
 await assert.rejects(()=>yogaIntegrationScope({readFile:view}),/exact reviewed Yoga candidate bytes/);
 const record=JSON.parse(await read(YOGA_SCOPE_RECORD));record.files.find(item=>item.path===target).sha256=hash(changed);
 await assert.rejects(()=>yogaIntegrationScope({readFile:name=>name===YOGA_SCOPE_RECORD?Promise.resolve(Buffer.from(JSON.stringify(record))):view(name)}),/exact generator-checked current bytes/);
});

test('Yoga historical projection never hides changed scripture, private data or first-room content',async()=>{
 for(const name of ['collections/source-data/sggs/chunks/c0042.json','private-library/collection.enc.json','psychology/content/clinical.json'])await assert.rejects(()=>mindIntegrationScope({readFile:mutate(name)}),/exact current parent application bytes/,name);
 const target='js/simran.js',changed=Buffer.concat([await read(target),Buffer.from('\n// synthetic changed Simran script\n')]);
 const worker=resealWorker(await read('sw.js'),target,changed);
 await assert.rejects(()=>mindIntegrationScope({readFile:name=>name===target?Promise.resolve(changed):name==='sw.js'?Promise.resolve(worker):read(name)}),/exact current parent application bytes/);
});
