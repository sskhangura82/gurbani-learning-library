// Validate the actual connected release before exposing any historical view.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {SCIENCE_PARENT,SCIENCE_VERSION,SCIENCE_MODULES,SCIENCE_COURSES,SCIENCE_TOPICS,SCIENCE_HTML,SCIENCE_FIGURES,SCIENCE_INPUTS,SCIENCE_OUTPUTS,SCIENCE_ADDITIONS,SCIENCE_NEW_TOOLS,SCIENCE_EDITABLE_TOOLS,SCIENCE_OFFLINE_ASSETS} from '../../tools/mind-science-inventory.mjs';
import {COURSE_VERSION,COURSE_PARENT,COURSE_HTML,COURSE_OFFLINE_ASSETS} from '../../tools/mind-course-inventory.mjs';
// Draft learning modules registered once in tools/learning-modules.mjs.
import {LEARNING_ADDITIONS,LEARNING_PAGES,WISDOM_PAGES,LEARNING_TOOLS,LEARNING_CSP,LEARNING_ENTRY_PAGES,LEARNING_PRACTICE_PAGES,CURRENT_WORKER_VERSION,CURRENT_OFFLINE_ASSETS,GURMAT_HOME_BEGIN,GURMAT_HOME_END,WORLD_WISDOM_HOME_BEGIN,WORLD_WISDOM_HOME_END,learningHomePage} from '../../tools/learning-modules.mjs';
const root=fileURLToPath(new URL('../../',import.meta.url));
const read=name=>fs.readFile(path.join(root,name));
const git=(...args)=>execFileSync('git',args,{cwd:root,maxBuffer:256*1024*1024});
const files=()=>git('ls-files','--cached','--others','--exclude-standard','-z').toString().split('\0').filter(Boolean);
const sha=b=>createHash('sha256').update(b).digest('hex');
const blob=b=>createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
const application=name=>!/^(?:\.github|docs|evidence|tests|tools)\//.test(name);
const tree=new Map(git('ls-tree','-r','-z',SCIENCE_PARENT).toString().split('\0').filter(Boolean).map(row=>{const m=row.match(/^(\d+) blob ([a-f0-9]+)\t([\s\S]+)$/);assert.ok(m&&['100644','100755'].includes(m[1]),'Ordinary parent files');return[m[3],{mode:m[1],oid:m[2]}];}));
const parentBlobs=new Map();
export function scienceParentBytes(name){
 assert.ok(tree.has(name),'Declared course parent path: '+name);
 if(!parentBlobs.has(name))parentBlobs.set(name,git('show',SCIENCE_PARENT+':'+name));
 return Buffer.from(parentBlobs.get(name));
}
const parentApplication=[...tree.keys()].filter(application).sort();
const expectedApplication=[...parentApplication,...SCIENCE_ADDITIONS,...LEARNING_ADDITIONS].sort();
const expectedTools=[...[...tree.keys()].filter(x=>x.startsWith('tools/')),...SCIENCE_NEW_TOOLS,...LEARNING_TOOLS].sort();
const editableTools=new Set(SCIENCE_EDITABLE_TOOLS);
const CSP="default-src 'none'; script-src 'none'; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-src 'none'";
const BEGIN='<!-- mind-connected-learning:start -->',END='<!-- mind-connected-learning:end -->';
const LEARNING_BEGIN='<!-- mind-learning-modules:start -->',LEARNING_END='<!-- mind-learning-modules:end -->';
const PRACTICE_BEGIN='<!-- mind-learning-practice:start -->',PRACTICE_END='<!-- mind-learning-practice:end -->';
function workerParts(bytes){
 const s=bytes.toString(),v=[...s.matchAll(/^const VERSION=("[^"\n]+");$/gm)],m=[...s.matchAll(/^const EXPECTED=(\{[^\n]+\});$/gm)];
 assert.equal(v.length,1,'one exact worker version');assert.equal(m.length,1,'one exact worker manifest');
 return{version:JSON.parse(v[0][1]),assets:JSON.parse(m[0][1]),behavior:s.replace(v[0][0],'const VERSION=<VERSION>;').replace(m[0][0],'const EXPECTED=<ASSETS>;')};
}
const parentWorker=workerParts(scienceParentBytes('sw.js'));
function policies(html){return [...html.matchAll(/<meta\b[^>]*>/gi)].map(x=>x[0]).filter(t=>/\shttp-equiv\s*=\s*(["'])Content-Security-Policy\1(?=\s|\/?>)/i.test(t)).map(t=>t.match(/\scontent\s*=\s*(["'])(.*?)\1/i)?.[2]);}
function count(s,fragment){return s.split(fragment).length-1;}

export async function mindScienceScope({readFile=read,listFiles=files}={}){
 const actual=[...new Set(await listFiles())],cache=new Map();
 const current=async name=>{if(!cache.has(name))cache.set(name,Promise.resolve(readFile(name)).then(Buffer.from));return cache.get(name);};
 assert.equal(Object.values(SCIENCE_MODULES).flat().length,108,'Exactly108 connected lessons');assert.equal(SCIENCE_COURSES.length,5,'Exactly5 added courses');assert.equal(SCIENCE_TOPICS.length,12,'Exactly12 shared topics');assert.equal(SCIENCE_HTML.length,264,'Exactly264 bilingual pages');assert.equal(SCIENCE_FIGURES.length,50,'Exactly25 bilingual diagrams');
 assert.equal(new Set(expectedApplication).size,expectedApplication.length,'No release path collision');
 assert.deepEqual(actual.filter(application).sort(),expectedApplication,'no deleted parent paths or undeclared application additions');
 assert.deepEqual(actual.filter(x=>x.startsWith('tools/')).sort(),expectedTools,'exact inherited and added tooling inventory');
 // Verify local executable tooling before calling the pure bridge renderer or
 // any build check. An injected reader must match the same pinned disk bytes.
 const pins=JSON.parse(await read('tests/fixtures/mind-science-tool-digests.json'));
 const pinned=[...SCIENCE_EDITABLE_TOOLS,...SCIENCE_NEW_TOOLS.filter(x=>!x.endsWith('.json')),'psychology/learn/learn.css'].sort();
 assert.deepEqual(Object.keys(pins).sort(),pinned,'Exact reviewed connected tool/style pin set');
 for(const [name,digest] of Object.entries(pins)){
  assert.equal(sha(await current(name)),digest,name+' exact reviewed connected tooling');
  assert.equal(sha(await read(name)),digest,name+' exact reviewed on-disk connected tooling');
 }
 // Registered learning modules: their tooling is byte-pinned, and every page
 // is script-free under the same closed policy, with no embeds or inputs.
 const learningPins=JSON.parse(await read('tests/fixtures/learning-module-tool-digests.json'));
 assert.deepEqual(Object.keys(learningPins).sort(),[...LEARNING_TOOLS],'Exact reviewed learning-module tool pin set');
 for(const [name,digest] of Object.entries(learningPins)){
  assert.equal(sha(await current(name)),digest,name+' exact reviewed learning-module tooling');
  assert.equal(sha(await read(name)),digest,name+' exact reviewed on-disk learning-module tooling');
 }
 for(const name of new Set([...LEARNING_PAGES,...WISDOM_PAGES])){
  const s=(await current(name)).toString();
  assert.equal((s.match(/<script\b/gi)||[]).length,0,name+' learning pages are script-free');
  assert.deepEqual(policies(s),[LEARNING_CSP],name+' exact script-free learning CSP');
  assert.equal(s.includes(WORLD_WISDOM_HOME_BEGIN)||s.includes(WORLD_WISDOM_HOME_END),false,name+' no undeclared World Wisdom doorway');
  assert.equal(/<(?:iframe|audio|video|form|input|textarea|foreignObject|object|embed)\b|\son\w+\s*=|javascript:/i.test(s),false,name+' no embeds, handlers or personal-data inputs');
 }
 for(const name of COURSE_HTML){
  const s=(await current(name)).toString();
  assert.equal((s.match(/<script\b/gi)||[]).length,0,name+' source course pages are script-free');
  assert.deepEqual(policies(s),[CSP],name+' exact script-free course CSP');
 }
 const connections=JSON.parse(await current('psychology/learn/content/connections.json'));
 assert.equal(Object.keys(connections).length,488,'Exact existing lesson/home bridge inventory');
 assert.ok(Object.keys(connections).every(n=>parentApplication.includes(n)),'Every declared bridge targets an inherited application page');
 assert.deepEqual(sha(await current('psychology/learn/content/connections.json')),sha(await read('psychology/learn/content/connections.json')),'exact current bridge inputs');
 // The blocks are generated by a pinned pure function. No inherited paragraph,
 // script or policy is made mutable merely because its page has new navigation.
 const generatedBlocks=JSON.parse(execFileSync('python3',['-B','-c',String.raw`import json,sys
from pathlib import Path
sys.path.insert(0,str(Path.cwd()/'tools'))
from mind_connections import connection_block
from learning_nav import learning_block,practice_specs,practice_page
import subprocess
c=json.loads((Path.cwd()/'psychology/learn/content/connections.json').read_text())
practice={p:practice_page(Path.cwd(),p,subprocess.check_output(['git','show',sys.argv[1]+':'+p]).decode('utf-8')) for p in practice_specs(Path.cwd())}
print(json.dumps({'bridges':{p:connection_block(Path.cwd(),p) for p in c},'entries':{p:learning_block(Path.cwd(),p) for p in c},'practice':practice},ensure_ascii=False))`,SCIENCE_PARENT],{cwd:root,encoding:'utf8',maxBuffer:32*1024*1024}));
 const blocks=generatedBlocks.bridges,entries=generatedBlocks.entries,practice=generatedBlocks.practice;
 // Reviewed practice pages may carry one generated science-links block each,
 // at its declared place; with that block removed they must be the parent bytes.
 assert.deepEqual(Object.keys(practice).sort(),[...LEARNING_PRACTICE_PAGES],'Exact declared practice pages');
 assert.ok(Object.keys(practice).every(n=>parentApplication.includes(n)&&!Object.hasOwn(connections,n)),'Practice links sit only on inherited non-Mind practice pages');
 // The learning entry is declared once in tools/learning-modules.json and only
 // ever sits on the Mind home pages, directly after their bridge.
 assert.deepEqual(Object.keys(entries).filter(n=>entries[n]).sort(),[...LEARNING_ENTRY_PAGES],'Exact declared learning entry pages');
 for(const name of parentApplication){
  const stat=await fs.lstat(path.join(root,name));
  assert.ok(stat.isFile()&&!stat.isSymbolicLink(),name+' ordinary inherited application file');
  assert.equal(Boolean(stat.mode&0o111),tree.get(name).mode==='100755',name+' inherited executable mode');
  if(name==='sw.js')continue;
  let bytes=await current(name);
  // The two explicitly declared home doorways are the only new home markup.
  // Compare the whole page against the frozen parent plus both exact blocks
  // before projecting the unchanged parent into older preservation checks.
  if(name==='index.html'){
   const original=scienceParentBytes(name);
   assert.equal(bytes.toString(),learningHomePage(name,original.toString()),name+' exact current parent application bytes plus generated Gurmat doorway and World Wisdom doorway at their declared anchors');
   bytes=original;
  }else if(name.endsWith('.html')){
   assert.equal(bytes.includes(Buffer.from(GURMAT_HOME_BEGIN))||bytes.includes(Buffer.from(GURMAT_HOME_END)),false,name+' no undeclared Gurmat doorway');
   assert.equal(bytes.includes(Buffer.from(WORLD_WISDOM_HOME_BEGIN))||bytes.includes(Buffer.from(WORLD_WISDOM_HOME_END)),false,name+' no undeclared World Wisdom doorway');
  }
  if(Object.hasOwn(practice,name)){
   const s=bytes.toString();assert.equal(count(s,PRACTICE_BEGIN),1,name+' exact practice block start');assert.equal(count(s,PRACTICE_END),1,name+' exact practice block end');
   assert.equal(s,practice[name],name+' exact reviewed practice page plus only its generated science links, in its declared place');
   bytes=Buffer.from(s.slice(0,s.indexOf(PRACTICE_BEGIN))+s.slice(s.indexOf(PRACTICE_END)+PRACTICE_END.length));
  }else if(name.endsWith('.html'))assert.equal(bytes.includes(Buffer.from(PRACTICE_BEGIN))||bytes.includes(Buffer.from(PRACTICE_END)),false,name+' no undeclared practice block');
  if(Object.hasOwn(connections,name)){
   assert.ok(name.endsWith('.html')&&name.startsWith('psychology/'),'Only declared Mind pages receive bridges');
   const s=bytes.toString();assert.equal(count(s,BEGIN),1,name+' exact bridge start');assert.equal(count(s,END),1,name+' exact bridge end');assert.equal(count(s,blocks[name]),1,name+' exact generated bridge');
   assert.ok(s.indexOf('<h1')>=0&&s.indexOf('<h1')<s.indexOf(BEGIN),name+' title precedes related learning');
   let rest=s.replace(blocks[name],'');
   if(entries[name]){
    assert.equal(count(s,LEARNING_BEGIN),1,name+' exact learning entry start');assert.equal(count(s,LEARNING_END),1,name+' exact learning entry end');assert.equal(count(s,entries[name]),1,name+' exact generated learning entry');
    assert.equal(s.indexOf(entries[name]),s.indexOf(blocks[name])+blocks[name].length,name+' learning entry directly follows the bridge');
    rest=rest.replace(entries[name],'');
   }else assert.equal(s.includes(LEARNING_BEGIN)||s.includes(LEARNING_END),false,name+' no undeclared learning entry');
   bytes=Buffer.from(rest);
  }else if(name.endsWith('.html'))assert.equal(bytes.includes(Buffer.from(BEGIN))||bytes.includes(Buffer.from(END))||bytes.includes(Buffer.from(LEARNING_BEGIN))||bytes.includes(Buffer.from(LEARNING_END)),false,name+' no undeclared bridge or learning entry');
  assert.equal(blob(bytes),tree.get(name).oid,name+' exact current parent application bytes after removing only its bridge and declared learning entry');
 }
 for(const name of expectedTools){
  if(tree.has(name)){
   const stat=await fs.lstat(path.join(root,name));
   assert.ok(stat.isFile()&&!stat.isSymbolicLink(),name+' ordinary inherited tool file');
   assert.equal(Boolean(stat.mode&0o111),tree.get(name).mode==='100755',name+' inherited tool executable mode');
  }
  if(editableTools.has(name)||SCIENCE_NEW_TOOLS.includes(name)||LEARNING_TOOLS.includes(name))continue;
  assert.equal(blob(await current(name)),tree.get(name).oid,name+' exact inherited tooling bytes');
 }
 let archives=0;
 for(const [name,item] of tree){
  if(!name.startsWith('evidence/'))continue;
  assert.ok(actual.includes(name),name+' historical evidence remains present');assert.equal(blob(await current(name)),item.oid,name+' exact archived evidence');archives++;
 }
 for(const name of SCIENCE_HTML){
  const s=(await current(name)).toString();assert.equal((s.match(/<script\b/gi)||[]).length,0,name+' source pages are script-free');assert.deepEqual(policies(s),[CSP],name+' closed script-free CSP');
  assert.equal(/<(?:iframe|audio|video|form|input|textarea|foreignObject)\b|\son\w+\s*=/i.test(s),false,name+' no embeds, handlers or personal-data inputs');
  assert.ok(s.includes('href="help'+(name.endsWith('-pa.html')?'-pa':'')+'.html"'),name+' localized help');
  assert.equal(/\{\{fact:/.test(s),false,name+' no unresolved facts');
  assert.equal(/oai_link_source|href="(?:tel|sms):[^"]*\?/.test(s),false,name+' standard contact URIs without referral parameters');
 }
 for(const name of SCIENCE_FIGURES){
  const s=(await current(name)).toString();assert.ok(s.includes('<title ')&&s.includes('<desc '),name+' accessible title and description');
  assert.equal(/<script|foreignObject|\son\w+\s*=|(?:href|src)\s*=|style\s*=/i.test(s),false,name+' declarative local diagram only');
 }
 const worker=workerParts(await current('sw.js'));
 assert.equal(worker.behavior,parentWorker.behavior,'worker behavior and private exclusions remain unchanged');
 assert.equal(worker.version,CURRENT_WORKER_VERSION,'exact fresh connected worker version');assert.notEqual(worker.version,parentWorker.version,'fresh release worker version');assert.notEqual(worker.version,SCIENCE_VERSION,'fresh learning-layer worker version');
 assert.deepEqual(Object.keys(worker.assets).sort(),[...CURRENT_OFFLINE_ASSETS],'exact connected offline inventory');
 for(const asset of CURRENT_OFFLINE_ASSETS){
  const name=asset.endsWith('/')?asset.slice(2)+'index.html':asset.slice(2);
  assert.ok(expectedApplication.includes(name),'Only declared public runtime assets');assert.ok(!/^\.\/(?:private-library|collections\/source-data|hukamnama\/(?:events|sources|receipts))/.test(asset),'No private or on-demand corpus cache additions');
  assert.equal(worker.assets[asset],sha(await current(name)),asset+' exact current offline bytes');
 }
 const generated=[...new Set([...SCIENCE_INPUTS,...SCIENCE_OUTPUTS,...SCIENCE_EDITABLE_TOOLS,...SCIENCE_NEW_TOOLS,...Object.keys(connections),'psychology/learn/learn.css','sw.js'])];
 const snapshots=await Promise.all(generated.map(async name=>[name,await current(name)]));
 for(const [name,bytes] of snapshots)assert.equal(sha(bytes),sha(await read(name)),name+' exact generator-checked current bytes');
 for(const script of ['tools/build-psychology-room.py','tools/build-mind-courses.py','tools/build-mind-science.py']){
  const r=JSON.parse(execFileSync('python3',['-B',script,'--check'],{cwd:root,encoding:'utf8',maxBuffer:16*1024*1024}));
  assert.equal(r.status,'PASS',script+' deterministic output');assert.equal(r.mode,'check');assert.deepEqual(r.languages,['en','pa']);
  assert.equal(r.htmlPages,script.includes('science')?264:script.includes('courses')?152:384);
 }
 for(const [name,bytes] of snapshots)assert.equal(sha(bytes),sha(await read(name)),name+' unchanged after checks');
 const catalog=JSON.parse(await current('psychology/learn/catalog.json'));
 assert.equal(catalog.moduleCount,108);assert.equal(catalog.scienceModules,84);assert.equal(catalog.bookModules,24);assert.equal(catalog.topicCount,12);assert.equal(catalog.figureCount,25);assert.deepEqual(catalog.pages,SCIENCE_HTML);
 for(const c of catalog.courses)assert.deepEqual(c.modules.map(m=>m.id),SCIENCE_MODULES[c.id]);
 return Object.freeze({parent:SCIENCE_PARENT,version:CURRENT_WORKER_VERSION,scienceVersion:SCIENCE_VERSION,applicationCount:expectedApplication.length,applicationFiles:Object.freeze(expectedApplication),offlineAssets:CURRENT_OFFLINE_ASSETS.length,archivedEvidence:archives,moduleCount:108,htmlPages:264,files:Object.freeze(actual),readFile:async name=>Buffer.from(await current(name))});
}

export async function verifiedScienceCourseParentScope(options={}){
 const checked=await mindScienceScope(options);
 return Object.freeze({parent:COURSE_PARENT,version:COURSE_VERSION,applicationCount:parentApplication.length,applicationFiles:Object.freeze(parentApplication),offlineAssets:COURSE_OFFLINE_ASSETS.length,archivedEvidence:checked.archivedEvidence,moduleCount:70,htmlPages:152,files:Object.freeze([...tree.keys()]),readFile:async name=>scienceParentBytes(name),currentRelease:Object.freeze({version:checked.version,moduleCount:checked.moduleCount,offlineAssets:checked.offlineAssets})});
}
