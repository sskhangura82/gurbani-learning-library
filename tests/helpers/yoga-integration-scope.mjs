// Verify actual Yoga candidate bytes before exposing the frozen PR93 parent.
// The only inherited changes are exact navigation/query/tool transforms plus
// the explicit asset manifest. All other current bytes reach their prior gates.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {
 YOGA_BASE,YOGA_VERSION,YOGA_ADDITIONS,YOGA_DATA,YOGA_CHANGED_APPLICATION,
 YOGA_CHANGED_TOOLS,YOGA_NEW_TOOLS,YOGA_OFFLINE_ADDITIONS,YOGA_SCOPE_RECORD,
 expectedYogaModification
} from '../../tools/yoga-integration-inventory.mjs';

const root=fileURLToPath(new URL('../../',import.meta.url));
const read=name=>fs.readFile(path.join(root,name));
const git=(...args)=>execFileSync('git',args,{cwd:root,maxBuffer:128*1024*1024});
const currentFiles=()=>git('ls-files','--cached','--others','--exclude-standard','-z').toString().split('\0').filter(Boolean);
const application=name=>!/^(?:\.github|docs|evidence|tests|tools)\//.test(name);
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const priorCache=new Map();
const prior=name=>{if(!priorCache.has(name))priorCache.set(name,git('show',YOGA_BASE+':'+name));return Buffer.from(priorCache.get(name));};
let priorNames;
const parentFiles=()=>priorNames||(priorNames=git('ls-tree','-r','--name-only','-z',YOGA_BASE).toString().split('\0').filter(Boolean));
const changed=new Set([...YOGA_CHANGED_APPLICATION,...YOGA_CHANGED_TOOLS]);
function parts(bytes){
 const text=bytes.toString(),versions=[...text.matchAll(/^const VERSION=("[^"\n]+");$/gm)],manifests=[...text.matchAll(/^const EXPECTED=(\{[^\n]+\});$/gm)];
 assert.equal(versions.length,1,'one exact Yoga worker version');
 assert.equal(manifests.length,1,'one exact Yoga worker inventory');
 return {version:JSON.parse(versions[0][1]),assets:JSON.parse(manifests[0][1]),behavior:text.replace(versions[0][0],'const VERSION=<VERSION>;').replace(manifests[0][0],'const EXPECTED=<ASSETS>;')};
}

export async function yogaIntegrationScope({readFile=read,listFiles=currentFiles}={}){
 const names=[...new Set(await listFiles())],base=parentFiles(),reads=new Map();
 const current=name=>{if(!reads.has(name))reads.set(name,Promise.resolve().then(()=>readFile(name)).then(value=>Buffer.from(value)));return reads.get(name);};
 assert.deepEqual(names.filter(application).sort(),[...base.filter(application),...YOGA_ADDITIONS].sort(),'combined inventory has no deleted prior paths or undeclared application additions (Yoga extension)');
 assert.deepEqual(names.filter(name=>name.startsWith('tools/')).sort(),[...base.filter(name=>name.startsWith('tools/')),...YOGA_NEW_TOOLS].sort(),'exact inherited and explicitly added tooling inventory (Yoga extension)');
 const scripts=new Map(await Promise.all(['js/breathing.js','js/meditation.js'].map(async name=>[name,await current(name)])));
 for(const name of [...YOGA_CHANGED_APPLICATION.filter(name=>name!=='sw.js'),...YOGA_CHANGED_TOOLS]){
  const expected=expectedYogaModification(name,prior(name),target=>scripts.get(target));
  assert.deepEqual(await current(name),expected,name+' exact current parent application bytes; exact inherited tooling bytes except only the exact reviewed parent additions for Yoga');
 }
 const worker=parts(await current('sw.js')),before=parts(prior('sw.js'));
 assert.equal(worker.behavior,before.behavior,'worker behavior and private exclusions remain byte-identical');
 assert.equal(worker.version,YOGA_VERSION,'exact fresh combined worker version for Yoga');
 assert.notEqual(worker.version,before.version,'the parent cache version cannot be reused');
 const expectedOffline=[...Object.keys(before.assets),...YOGA_OFFLINE_ADDITIONS].sort();
 assert.equal(new Set(expectedOffline).size,expectedOffline.length,'no duplicate Yoga offline URLs');
 assert.deepEqual(Object.keys(worker.assets).sort(),expectedOffline,'exact Mind offline inventory plus closed Yoga additions');
 const changedAssetPaths=new Set([...YOGA_ADDITIONS,...YOGA_CHANGED_APPLICATION]);
 for(const asset of expectedOffline){
  const target=asset.endsWith('/')?asset.slice(2)+'index.html':asset.slice(2);
  const expected=changedAssetPaths.has(target)?hash(await current(target)):before.assets[asset];
  // Unchanged cached entries keep the parent's exact byte binding. The Mind
  // scope validates those real current bytes and their content/script contracts
  // before it exposes any older parent. Re-sealing them here is not authorized.
  assert.equal(worker.assets[asset],expected,asset+' exact current offline bytes; exact current parent application bytes cannot drift');
 }
 const record=JSON.parse(await current(YOGA_SCOPE_RECORD));
 assert.deepEqual(Object.keys(record).sort(),['base','files','schema'],'Yoga scope record contains only declared fields');
 assert.equal(record.schema,'glp.yoga-integration-scope.v1');
 assert.equal(record.base,YOGA_BASE,'Yoga additions bind the frozen PR93 source');
 const pinned=[...YOGA_ADDITIONS,...YOGA_NEW_TOOLS].sort();
 assert.deepEqual(record.files.map(item=>item.path),pinned,'every added runtime/data/tool file is named once in the bounded review record');
 for(const item of record.files){
  assert.deepEqual(Object.keys(item).sort(),['path','sha256']);
  assert.match(item.sha256,/^[a-f0-9]{64}$/);
  assert.equal(hash(await current(item.path)),item.sha256,item.path+' exact reviewed Yoga candidate bytes');
 }
 // The local builder checks the real current bundle and pins without writing.
 // A synthetic injected/resealed view cannot borrow a passing disk check.
 const generatedInputs=[...YOGA_ADDITIONS,...YOGA_NEW_TOOLS,YOGA_SCOPE_RECORD];
 for(const name of generatedInputs)assert.equal(hash(await current(name)),hash(await read(name)),name+' exact generator-checked current bytes');
 const result=JSON.parse(execFileSync(process.execPath,['tools/build-yoga-library.mjs','--check'],{cwd:root,encoding:'utf8',maxBuffer:4*1024*1024}));
 assert.equal(result.status,'PASS','Yoga data bundle and HTML pins reproduce');
 for(const name of generatedInputs)assert.equal(hash(await current(name)),hash(await read(name)),name+' exact generator-checked current bytes after validation');
 return Object.freeze({base:YOGA_BASE,version:YOGA_VERSION,added:YOGA_ADDITIONS.length,offlineAssets:expectedOffline.length,files:Object.freeze(names),readFile:current});
}

export async function yogaParentView(options={}){
 const verified=await yogaIntegrationScope(options),excluded=new Set([...YOGA_ADDITIONS,...YOGA_NEW_TOOLS]);
 const projected=name=>changed.has(name)?Promise.resolve(prior(name)):verified.readFile(name);
 return Object.freeze({
  files:Object.freeze(verified.files.filter(name=>!excluded.has(name))),readFile:projected,
  // Re-check real current bytes around the earlier disk-only generator, then
  // expose the already validated historical transform only for declared paths.
  readDisk:async name=>{
   const bytes=await read(name);
   if(changed.has(name)){
    assert.equal(hash(bytes),hash(await verified.readFile(name)),name+' exact current Yoga bytes before historical generator projection');
    return prior(name);
   }
   return bytes;
  }
 });
}
