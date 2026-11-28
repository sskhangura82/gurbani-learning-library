// Verify this exact teaching extension before exposing pre-extension bytes to
// historical preservation gates. This is not a source, scholarly or release approval.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {integratedParentView,INTEGRATION_PARENTS} from './integration-scope.mjs';

const root=fileURLToPath(new URL('../../',import.meta.url));
export const FARID_TEACHING_BASE='ae896d59bffe8100ffbe0313f166fa101d62d310';
export const FARID_TEACHING_SCOPE_PATH='evidence/salok-farid/inputs/teaching-reader-scope.json';
export const FARID_TEACHING_ASSET='salok-farid/learning/course.draft.json';
export const FARID_TEACHING_VERSION='0.29-farid-teaching-001-064-20261128-1';
export const FARID_TEACHING_PATHS=Object.freeze([
 'nitnem/reader.js','nitnem/learning/learning-ui.js','salok-farid/index.html',
 'nitnem/index.html','salok-mahalla9/index.html','salok-kabir/index.html',
 'sw.js','tools/build-offline.mjs'
]);
const siblings=Object.freeze(['nitnem/index.html','salok-mahalla9/index.html','salok-kabir/index.html']);
const sriScripts=Object.freeze(['nitnem/reader.js','nitnem/learning/learning-ui.js']);
const frozenInputs=Object.freeze([
 'salok-farid/data/library.json','salok-farid/data/salok-farid.json',
 'evidence/salok-farid/inputs/reader-scope.json','tools/refresh-reader-sri.mjs','js/source-integrity.js',
 'nitnem/data/library.json','nitnem/learning/course.complete.json',
 'salok-mahalla9/data/library.json','salok-mahalla9/learning/course.complete.json',
 'salok-kabir/data/library.json','salok-kabir/learning/course.complete.json',
 'research/salok-farid/selection-ledger.json','research/salok-farid/selection-summary.json',
 'research/salok-farid/secondary-display.json','research/salok-farid/heading-context-drafts.json',
 // These four batches are the explicit frozen review scope. Future batches are
 // never discovered or admitted automatically.
 ...['001-016','017-032','033-048','049-064'].flatMap(range=>[
  'research/salok-farid/teaching-'+range+'.json',
  'research/salok-farid/teaching-evidence-'+range+'.json',
  'research/salok-farid/teaching-overlap-'+range+'.json'
 ])
]);
const read=name=>fs.readFile(path.join(root,name));
const git=(...args)=>execFileSync('git',args,{cwd:root,maxBuffer:64*1024*1024});
const before=name=>git('show',FARID_TEACHING_BASE+':'+name);
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const kind=name=>siblings.includes(name)?'sri-only':name==='sw.js'?'offline-hashes-version-one-asset':name==='tools/build-offline.mjs'?'offline-version-one-asset':'exact-reviewed-application-bytes';

function oneMatch(source,expression,label){
 const matches=[...source.matchAll(expression)];
 assert.equal(matches.length,1,label+' must occur exactly once');
 return matches[0];
}
const workerVersion=source=>oneMatch(source,/const VERSION="([^"]+)";/g,'worker VERSION')[1];
const workerManifest=source=>JSON.parse(oneMatch(source,/const EXPECTED=(\{[^\n]+\});/g,'worker EXPECTED')[1]);
const workerComparable=source=>source.replace(/const VERSION="[^"]+";/,'const VERSION="<VERSION>";').replace(/const EXPECTED=\{[^\n]+\};/,'const EXPECTED=<MANIFEST>;');

// Normalize only the digest of the two changed reader scripts. Script URLs,
// algorithms, attributes, order, inline bodies and every other HTML byte stay fixed.
async function siblingComparable(name,bytes,readScript){
 const source=bytes.toString(),replacements=[];
 for(const script of sriScripts){
  const src=path.posix.relative(path.posix.dirname(name),script);
  const escaped=src.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  const tag=oneMatch(source,new RegExp('(<script src="'+escaped+'" integrity=")(sha(?:256|384|512))-([^" ]+)(" crossorigin="anonymous"></script>)','g'),name+' '+script+' loader');
  assert.equal(tag[3],createHash(tag[2]).update(await readScript(script)).digest('base64'),name+' '+script+' actual SRI');
  replacements.push([tag[0],tag[1]+tag[2]+'-<DIGEST>'+tag[4]]);
 }
 let normalized=source;
 for(const [old,next]of replacements)normalized=normalized.replace(old,next);
 return normalized;
}

function builderComparable(source,withAddedAsset){
 const version=oneMatch(source,/const VERSION="([^"\n]+)";/g,'offline-builder replacement VERSION');
 if(withAddedAsset)assert.equal(version[1],FARID_TEACHING_VERSION,'offline builder exact teaching VERSION');
 let normalized=source.replace(version[0],'const VERSION="<VERSION>";');
 if(withAddedAsset){
  const asset='./'+FARID_TEACHING_ASSET;
  assert.equal(normalized.split(asset).length-1,1,'offline builder adds exactly one course asset occurrence');
  const forms=[",'"+asset+"'",',"'+asset+'"',"additions.push('"+asset+"');\n",'additions.push("'+asset+'");\n'];
  const form=forms.find(candidate=>normalized.includes(candidate));
  assert.ok(form,'course asset must be the sole new additions entry');
  normalized=normalized.replace(form,'');
 }
 return normalized;
}

function declaration(source,name){
 return oneMatch(source,new RegExp('^const '+name+'=[^\\n;]+;','gm'),name+' frozen declaration')[0];
}

async function assertBoundaries(readCurrent=read,{historicalParent=null}={}){
 const nonApplication=/^(?:\.github|docs|evidence|tests|tools|research|content-intake)\//;
 const changed=git('diff','--name-only','-z',FARID_TEACHING_BASE,...(historicalParent?[historicalParent]:[]),'--').toString().split('\0').filter(Boolean);
 const untracked=historicalParent?[]:git('ls-files','--others','--exclude-standard','-z').toString().split('\0').filter(Boolean);
 assert.deepEqual(changed.filter(name=>!nonApplication.test(name)&&!FARID_TEACHING_PATHS.includes(name)&&name!==FARID_TEACHING_ASSET),[],'no unrelated tracked application change');
 assert.deepEqual(untracked.filter(name=>!nonApplication.test(name)&&name!==FARID_TEACHING_ASSET),[],'only the declared teaching application asset is added');
 for(const name of frozenInputs)assert.deepEqual(await readCurrent(name),before(name),name+' immutable pre-teaching input');
 const currentReader=(await readCurrent('nitnem/reader.js')).toString(),oldReader=before('nitnem/reader.js').toString();
 for(const name of ['EXPECTED_LIBRARY','EXPECTED_LEARNING','EXPECTED_SOURCE_COMMIT','RELEASE',
  'SALOK_SOURCE_MANIFEST','SALOK_TEACHING','KABIR_SOURCE_MANIFEST','KABIR_TEACHING','FARID_SOURCE_MANIFEST',
  'collectionCommit','collectionRelease'])assert.equal(declaration(currentReader,name),declaration(oldReader,name),name+' original source/manifest/release pin unchanged');
 const source=await readCurrent('salok-farid/data/salok-farid.json'),manifestBytes=await readCurrent('salok-farid/data/library.json');
 assert.equal(hash(source),'4141000d0d1b408d277163408d92fa88d530050ad5f89cc1ea1ad0330e01d643','independent Farid original pin');
 assert.equal(hash(manifestBytes),'f239e62d2e55fb54c060d827f3596b94ca85ccf3833fa4525315684788ac538c','independent Farid manifest pin');
 assert.equal(JSON.parse(manifestBytes).entries['salok-farid'].sha256,hash(source),'manifest still binds the original');
 for(const name of siblings)assert.equal(await siblingComparable(name,await readCurrent(name),readCurrent),await siblingComparable(name,before(name),before),name+' changed only the two permitted SRI digests');

 const worker=(await readCurrent('sw.js')).toString(),oldWorker=before('sw.js').toString();
 assert.equal(workerVersion(worker),FARID_TEACHING_VERSION,'exact teaching worker VERSION');
 assert.notEqual(workerVersion(worker),workerVersion(oldWorker),'new offline asset requires a new worker version');
 assert.equal(workerComparable(worker),workerComparable(oldWorker),'worker logic and private boundary unchanged');
 const expected=workerManifest(worker),oldExpected=workerManifest(oldWorker),added='./'+FARID_TEACHING_ASSET;
 assert.ok(!Object.hasOwn(oldExpected,added),'teaching course is an additive offline asset');
 assert.deepEqual(Object.keys(expected).sort(),[...Object.keys(oldExpected),added].sort(),'offline inventory adds only the course');
 const mutableAssets=new Set(FARID_TEACHING_PATHS.filter(name=>!['sw.js','tools/build-offline.mjs'].includes(name)));
 for(const [asset,digest]of Object.entries(expected)){
  const name=asset.endsWith('/')?asset.slice(2)+'index.html':asset.slice(2);
  assert.match(digest,/^[a-f0-9]{64}$/,asset+' valid SHA-256');
  assert.equal(digest,hash(await readCurrent(name)),asset+' actual offline bytes');
  if(asset!==added&&!mutableAssets.has(name))assert.equal(digest,oldExpected[asset],asset+' unrelated offline pin unchanged');
 }
 assert.equal(builderComparable((await readCurrent('tools/build-offline.mjs')).toString(),true),builderComparable(before('tools/build-offline.mjs').toString(),false),'offline builder changed only the version and one course asset');
}

async function scopeRecord(readCurrent=null){
 return {
  schema:'glp.farid.teaching-reader-scope.v1',base:FARID_TEACHING_BASE,status:readCurrent?'EXACT_BYTE_SCOPE_RECORDED':'PENDING_AFTER_HASHES',
  purpose:'Bounded independently reviewed teaching extension. Original source, original authored drafts, historical scope and prior source/teaching pins remain immutable. No human or publication approval is granted.',
  files:await Promise.all(FARID_TEACHING_PATHS.map(async name=>({path:name,changeKind:kind(name),beforeSha256:hash(before(name)),afterSha256:readCurrent?hash(await readCurrent(name)):null}))),
  addedFiles:[{path:FARID_TEACHING_ASSET,sha256:readCurrent?hash(await readCurrent(FARID_TEACHING_ASSET)):null}],
  frozenInputs:frozenInputs.map(name=>({path:name,sha256:hash(before(name))})),
  offline:{beforeVersion:workerVersion(before('sw.js').toString()),afterVersion:FARID_TEACHING_VERSION,addedAssets:['./'+FARID_TEACHING_ASSET]}
 };
}

// Preparing a newly frozen review head records before pins and invalidates all
// previous after pins. It grants no preservation pass and cannot repin inputs.
export async function makePendingFaridTeachingScopeRecord(){
 for(const name of frozenInputs)assert.deepEqual(await read(name),before(name),name+' immutable input before preparing the teaching scope');
 return scopeRecord();
}

// The refresh tool can record after hashes only when all boundaries pass.
// It cannot reseal changed source bytes, sibling markup or worker logic.
export async function makeFaridTeachingScopeRecord({readCurrent=read}={}){
 const checked=await integratedParentView('farid',{readFile:readCurrent});
 await assertBoundaries(checked.readFile,{historicalParent:INTEGRATION_PARENTS.farid});
 return scopeRecord(checked.readFile);
}

export async function faridTeachingScope(){
 const record=JSON.parse(await read(FARID_TEACHING_SCOPE_PATH));
 assert.equal(record.schema,'glp.farid.teaching-reader-scope.v1');
 assert.equal(record.base,FARID_TEACHING_BASE,'fixed frozen teaching input');
 assert.equal(record.status,'EXACT_BYTE_SCOPE_RECORDED','refresh the teaching scope only after review, SRI and offline generation');
 const actual=await makeFaridTeachingScopeRecord();
 assert.deepEqual(record.files,actual.files,'exact bounded teaching before/after files');
 assert.deepEqual(record.addedFiles,actual.addedFiles,'exact additive course bytes');
 assert.deepEqual(record.frozenInputs,actual.frozenInputs,'immutable input pins cannot be repinned');
 assert.deepEqual(record.offline,actual.offline,'exact offline version and one added asset');
 return new Set(FARID_TEACHING_PATHS);
}

export async function readBeforeFaridTeaching(name,fallback=read){
 if(!FARID_TEACHING_PATHS.includes(name))return fallback(name);
 await faridTeachingScope();
 return before(name);
}
