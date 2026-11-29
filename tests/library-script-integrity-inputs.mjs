// Builder source-preservation checks. This does not grant independent or qualified approval.
import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {publicKnowledgeScope,readBeforePublicKnowledge} from './helpers/public-knowledge-scope.mjs';
import {continuationNavigationScope,readBeforeContinuationNavigation} from './helpers/continuation-navigation-scope.mjs';
import {sourceReaderNavigationScope} from './helpers/source-reader-navigation-scope.mjs';
import {FARID_TEACHING_PATHS,faridTeachingScope,readBeforeFaridTeaching} from './helpers/farid-teaching-scope.mjs';
import {readBeforeMeditationRoom} from './helpers/meditation-room-scope.mjs';
import {readBeforeBreathingCompletion} from './helpers/breathing-completion-scope.mjs';

const root=fileURLToPath(new URL('../',import.meta.url));
export const INPUT_BASE='bf744d1ac5b845d63c3324ed1f231c3fec31e40e';
const READER_BASE='e0a6cff22771d42ce3a2fe91ad96863daae214ed';
const KNOWLEDGE_BASE='a3476ac4b9be90dde350fb35dd13ce0b672c120d';
const KNOWLEDGE_TIP='b68e080043bb0b4e5cb3d17977e65c8cd62c15b3';
const git=(...args)=>execFileSync('git',args,{cwd:root,maxBuffer:64*1024*1024});
const read=name=>fs.readFile(path.join(root,name));
// The breathing-room completion is the newest layer, so it replaces the innermost current-byte read.
const readBeforeEarlierNavigation=name=>readBeforeContinuationNavigation(name,next=>readBeforeMeditationRoom(next,inner=>readBeforeBreathingCompletion(inner,readBeforePublicKnowledge)));
const readBeforeContinuation=name=>readBeforeFaridTeaching(name,readBeforeEarlierNavigation);
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const NAVIGATION_BASE='44401e35690322fb3dbc29c443bff86d73279fcb';
const EXPLORE_BASE='d1fe71f4eabf8e2fb8695e1b624880fa1a8c639a';
const names=git('ls-tree','-r','--name-only',INPUT_BASE).toString().trim().split('\n');
const loaderPages=new Set(['index.html','gurdwara.html','pauri-2-lesson.html','simran.html','breathing.html','articles/index.html','articles/article.html','knowledge/index.html']);
const nonApplication=/^(?:\.github|docs|evidence|tests|tools)\//;

// Compare every byte outside script elements. Within them only the source path and
// integrity/CORS attributes may change; type, defer, body and all other attributes remain.
function loaderComparable(html){
 return html.replace(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi,(_tag,attributes,body)=>{
  const parsed=[];
  let remainder=attributes;
  const attr=/([^\s=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s]+)))?/g;
  for(const m of attributes.matchAll(attr)){
   const name=m[1].toLowerCase();
   remainder=remainder.replace(m[0],'');
   if(name==='integrity'||name==='crossorigin')continue;
   let value=m[2]??m[3]??m[4]??null;
   if(name==='src')value=value.replace(/app\.bundle\.mjs$/,'app.mjs');
   parsed.push([name,value]);
  }
  assert.equal(remainder.trim(),'','unparsed script attributes');
  return '<script '+JSON.stringify(parsed.sort((a,b)=>a[0].localeCompare(b[0])))+'>'+body+'</script>';
 });
}

test('Complete Knowledge unit has exact provenance; no partial chain or overwritten reader input',async()=>{
 const record=JSON.parse(await read('evidence/library-script-integrity/inputs/knowledge-import.json'));
 assert.equal(record.readerBase,READER_BASE);
 assert.equal(record.knowledgeBase,KNOWLEDGE_BASE);
 assert.equal(record.knowledgeTip,KNOWLEDGE_TIP);
 const delta=git('diff','--name-status',KNOWLEDGE_BASE,KNOWLEDGE_TIP).toString().trim().split('\n').map(line=>line.split('\t'));
 assert.equal(delta.length,86);
 assert.ok(delta.every(([status])=>status==='A'),'Knowledge baseline must be wholly additive');
 assert.deepEqual(record.files.map(f=>f.path),delta.map(([,name])=>name));
 assert.equal(new Set(record.files.map(f=>f.path)).size,86);
 for(const f of record.files){
  const original=git('show',KNOWLEDGE_TIP+':'+f.path);
  assert.equal(original.length,f.bytes,f.path+' byte count');
  assert.equal(hash(original),f.sha256,f.path+' provenance digest');
  assert.deepEqual(git('show',INPUT_BASE+':'+f.path),original,f.path+' frozen combined input');
 }
});

function navigationComparable(name,bytes){
 return name==='index.html'?Buffer.from(bytes.toString().replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi,'<APPROVED_SCRIPT_LOADER>')):bytes;
}
async function navigationScope(){
 const record=JSON.parse(await read('evidence/daily-hukamnama/inputs/navigation-scope.json'));
 assert.equal(record.schema,'glp.hukamnama.navigation-scope.v1');
 assert.equal(record.base,NAVIGATION_BASE);
 assert.deepEqual(record.files.map(f=>f.path),['index.html','library/catalog.mjs']);
 for(const item of record.files){
  assert.equal(hash(navigationComparable(item.path,git('show',NAVIGATION_BASE+':'+item.path))),item.beforeSha256,item.path+' navigation baseline');
  const dailyBytes=item.path==='index.html'?git('show',EXPLORE_BASE+':'+item.path):await readBeforeContinuation(item.path);
  assert.equal(hash(navigationComparable(item.path,dailyBytes)),item.afterSha256,item.path+' exact frozen Daily entrance change');
 }
 return new Set(record.files.map(f=>f.path));
}

// New source-only collection needs a bounded shared reader extension. This records
// exact before/after files, while all older source/teaching and module closures stay frozen.
async function faridReaderScope(){
 const record=JSON.parse(await read('evidence/salok-farid/inputs/reader-scope.json'));
 assert.equal(record.schema,'glp.farid.reader-scope.v1');
 assert.equal(record.base,'4eee4f26bf7bad7ce52d4c958c06a94da1262ecb');
 assert.deepEqual(record.files.map(f=>f.path),['nitnem/reader.js','tools/refresh-reader-sri.mjs','nitnem/index.html','salok-mahalla9/index.html','salok-kabir/index.html']);
 for(const item of record.files){
  assert.equal(hash(git('show',record.base+':'+item.path)),item.beforeSha256,item.path+' Farid baseline');
  const preTeaching=await readBeforeFaridTeaching(item.path);
  assert.equal(hash(preTeaching),item.afterSha256,item.path+' exact original Farid extension before the separately verified teaching scope');
  if(item.path.endsWith('.html'))assert.equal(loaderComparable(preTeaching.toString()),loaderComparable(git('show',record.base+':'+item.path).toString()),item.path+' existing markup unchanged');
 }
 return new Set(record.files.map(f=>f.path));
}

async function journeyScope(){
 const record=JSON.parse(await read('evidence/knowledge-journey/inputs/change-scope.json'));
 assert.equal(record.schema,'glp.knowledge.journey-change-scope.v1');
 assert.equal(record.base,'7f36c3039ca95fac6e69ca28f631b9e3734c70e9');
 assert.deepEqual(record.files.map(f=>f.path),['knowledge/app.mjs','knowledge/index.html','knowledge/style.css']);
 for(const item of record.files){
  assert.equal(hash(git('show',record.base+':'+item.path)),item.beforeSha256,item.path+' exact pre-journey input');
  assert.equal(hash(await readBeforePublicKnowledge(item.path)),item.afterSha256,item.path+' exact journey input before the verified public-access amendment');
 }
 return new Set(record.files.map(f=>f.path));
}

async function exploreScope(){
 const record=JSON.parse(await read('evidence/explore-complete-passages/inputs/navigation-scope.json'));
 assert.equal(record.schema,'glp.explore.complete-passages.scope.v1');
 assert.equal(record.base,EXPLORE_BASE);
 assert.deepEqual(record.files.map(f=>f.path),['index.html','library/app.mjs','library/library.css']);
 for(const item of record.files){
  assert.equal(hash(git('show',EXPLORE_BASE+':'+item.path)),item.beforeSha256,item.path+' Explore baseline');
  assert.equal(hash(await readBeforeContinuation(item.path)),item.afterSha256,item.path+' exact complete-passage UI change before verified continuation navigation');
 }
 return new Set(record.files.map(f=>f.path));
}

test('The current public Knowledge amendment has exactly its declared before/after bytes',async()=>{
 assert.deepEqual([...await publicKnowledgeScope()],['knowledge/pilot.json','knowledge/app.mjs','knowledge/registry.mjs','knowledge/index.html']);
});

test('Continuation navigation has exact before/after bytes independently of loader pins',async()=>{
 assert.deepEqual([...await continuationNavigationScope()],['index.html','library/app.mjs','library/catalog.mjs']);
});

test('Named-edition reader navigation has exact bytes and preserves earlier review scopes',async()=>{
 assert.deepEqual([...await sourceReaderNavigationScope()],['index.html','library/catalog.mjs','collections/dasam/index.html']);
});

test('Farid teaching has exact current bytes, immutable sources, SRI-only sibling changes and one offline addition',async()=>{
 assert.deepEqual([...await faridTeachingScope()],FARID_TEACHING_PATHS);
});

test('Existing application bytes stay frozen through the exact teaching and prior Knowledge, Daily, Farid, Haumai and Explore scopes',async()=>{
 const navigation=await navigationScope(),farid=await faridReaderScope(),journey=await journeyScope(),explore=await exploreScope();
 const application=names.filter(name=>!nonApplication.test(name));
 assert.ok(application.length>90,'protection must cover the application, not a small selected sample');
 for(const name of application){
  if(name==='sw.js'||navigation.has(name)||farid.has(name)||journey.has(name)||explore.has(name))continue;
  const previous=git('show',INPUT_BASE+':'+name),current=await readBeforeContinuation(name);
  if(loaderPages.has(name)){
   assert.equal(loaderComparable(current.toString()),loaderComparable(previous.toString()),name+' changed beyond loader pins or bundle URL');
  }else assert.deepEqual(current,previous,name+' must stay byte-identical');
 }
});

test('Reader loader contract and reviewed original module closures remain exact',async()=>{
 const readerFiles=['full-japji.html','sukhmani.html','nitnem/index.html','salok-mahalla9/index.html','salok-kabir/index.html','tools/refresh-reader-sri.mjs'];
 const farid=await faridReaderScope();
 for(const name of readerFiles)if(!farid.has(name))assert.deepEqual(await read(name),git('show',READER_BASE+':'+name),name);
 const originalModules=['library/app.mjs','library/catalog.mjs','library/core.mjs','articles/app.mjs','articles/core.mjs','articles/source-contracts.mjs','knowledge/app.mjs','knowledge/registry.mjs','knowledge/source-lock.mjs','knowledge/core.mjs','knowledge/kinds.mjs','knowledge/search.mjs'];
 for(const name of originalModules){
  if(name==='library/catalog.mjs'){await navigationScope();continue;}
  if(name==='knowledge/app.mjs'){await journeyScope();continue;}
  if(name==='library/app.mjs'){await exploreScope();continue;}
  assert.deepEqual(await readBeforeContinuation(name),git('show',INPUT_BASE+':'+name),name+' original bytes before the verified continuation amendments');
 }
 const priorFoundation='fb49ef41bd890db879d7f93a861585915ef81622';
 for(const name of ['hukamnama/core.mjs','hukamnama/fixture.json','tests/hukamnama-foundation.mjs'])
  assert.deepEqual(await read(name),git('show',priorFoundation+':'+name),name+' historical foundation remains unchanged');
});
