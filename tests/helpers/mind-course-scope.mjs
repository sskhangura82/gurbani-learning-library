// Validate the actual expanded course release before exposing historical snapshots.
// Every inherited application/tool/evidence path is preserved unless named below.
import {verifiedScienceCourseParentScope} from './mind-science-scope.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {COURSE_PARENT,COURSE_VERSION,COURSE_IDS,COURSE_MODULES,COURSE_HTML,COURSE_INPUTS,COURSE_OUTPUTS,COURSE_ADDITIONS,COURSE_NEW_TOOLS,COURSE_EDITABLE_TOOLS,COURSE_EDITABLE_APPLICATION,COURSE_OFFLINE_ASSETS} from '../../tools/mind-course-inventory.mjs';
const root=fileURLToPath(new URL('../../',import.meta.url));
const read=name=>fs.readFile(path.join(root,name));
const git=(...args)=>execFileSync('git',args,{cwd:root,maxBuffer:256*1024*1024});
const files=()=>git('ls-files','--cached','--others','--exclude-standard','-z').toString().split('\0').filter(Boolean);
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const blob=bytes=>createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
const application=name=>!/^(?:\.github|docs|evidence|tests|tools)\//.test(name);
const parentTree=new Map(git('ls-tree','-r','-z',COURSE_PARENT).toString().split('\0').filter(Boolean).map(row=>{
 const m=row.match(/^(\d+) blob ([a-f0-9]+)\t([\s\S]+)$/);assert.ok(m,'Parent tree contains ordinary blobs');return[m[3],{mode:m[1],oid:m[2]}];
}));
const parentBlobs=new Map();
export function courseParentBytes(name){
 assert.ok(parentTree.has(name),name+' exists in the course parent');
 if(!parentBlobs.has(name))parentBlobs.set(name,git('show',COURSE_PARENT+':'+name));
 return Buffer.from(parentBlobs.get(name));
}
const baseWorker=workerParts(courseParentBytes('sw.js'));
function workerParts(bytes){
 const s=bytes.toString();const versions=[...s.matchAll(/^const VERSION=("[^"\n]+");$/gm)],manifests=[...s.matchAll(/^const EXPECTED=(\{[^\n]+\});$/gm)];
 assert.equal(versions.length,1,'one exact worker version');assert.equal(manifests.length,1,'one exact worker manifest');
 return{version:JSON.parse(versions[0][1]),assets:JSON.parse(manifests[0][1]),behavior:s.replace(versions[0][0],'const VERSION=<VERSION>;').replace(manifests[0][0],'const EXPECTED=<ASSETS>;')};
}
const parentApplication=[...parentTree.keys()].filter(application).sort();
const expectedApplication=[...parentApplication,...COURSE_ADDITIONS].sort();
const expectedTools=[...[...parentTree.keys()].filter(x=>x.startsWith('tools/')),...COURSE_NEW_TOOLS].sort();
const newApplication=new Set(COURSE_ADDITIONS),editableApplication=new Set(COURSE_EDITABLE_APPLICATION),editableTools=new Set(COURSE_EDITABLE_TOOLS);
const CSP="default-src 'none'; script-src 'none'; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-src 'none'";
const oldCSP=CSP.replace("script-src 'none'","script-src 'self'");
function policies(html){return [...html.matchAll(/<meta\b[^>]*>/gi)].map(m=>m[0]).filter(t=>/\shttp-equiv\s*=\s*(["'])Content-Security-Policy\1(?=\s|\/?>)/i.test(t)).map(t=>t.match(/\scontent\s*=\s*(["'])(.*?)\1/i)?.[2]);}

export async function mindCourseScope(options={}){
 return verifiedScienceCourseParentScope(options);
}

// The prior release validator remains available for its frozen historical tree.
export async function archivedMindCourseScope({readFile=read,listFiles=files}={}){
 const actual=[...new Set(await listFiles())],cache=new Map();
 const current=async name=>{if(!cache.has(name))cache.set(name,Promise.resolve(readFile(name)).then(Buffer.from));return cache.get(name);};
 assert.equal(COURSE_HTML.length,152,'Closed bilingual course pages');assert.equal(COURSE_IDS.length,3,'Three courses');
 assert.equal(Object.values(COURSE_MODULES).flat().length,70,'Exactly70 declared modules');
 assert.equal(new Set(expectedApplication).size,expectedApplication.length,'No duplicate application paths');
 assert.equal(new Set(expectedTools).size,expectedTools.length,'No duplicate tooling paths');
 assert.deepEqual(actual.filter(application).sort(),expectedApplication,'no deleted prior paths or undeclared application additions');
 assert.deepEqual(actual.filter(x=>x.startsWith('tools/')).sort(),expectedTools,'exact inherited and explicitly added tooling inventory');
 // Inspect executable policy before hashes so executable corruption is explicit.
 const oldPin='sha384-'+createHash('sha384').update(courseParentBytes('psychology/room.js')).digest('base64');
 for(const name of expectedApplication.filter(x=>x.startsWith('psychology/')&&x.endsWith('.html')&&!x.startsWith('psychology/courses/'))){
  if(['psychology/attention.html','psychology/emotion-regulation.html','psychology/intellectual-humility.html'].includes(name))continue;
  const html=(await current(name)).toString();
  assert.equal((html.match(/<script\b/gi)||[]).length,1,name+' exact current script pin');
  assert.ok(html.includes('<script src="room.js" defer integrity="'+oldPin+'" crossorigin="anonymous"></script>'),name+' exact current script pin');
  assert.deepEqual(policies(html),[oldCSP],name+' exact closed Content-Security-Policy');
 }
 for(const name of COURSE_HTML){
  const html=(await current(name)).toString();
  assert.equal((html.match(/<script\b/gi)||[]).length,0,name+' source course pages are script-free');
  assert.deepEqual(policies(html),[CSP],name+' exact script-free course CSP');
  assert.equal(/<(?:iframe|audio|video|form|input|textarea)\b|\son\w+\s*=/i.test(html),false,name+' no remote embeds or personal-data inputs');
 }
 for(const name of parentApplication){
  if(editableApplication.has(name))continue;
  assert.equal(blob(await current(name)),parentTree.get(name).oid,name+' exact current parent application bytes');
 }
 for(const name of expectedTools){
  if(editableTools.has(name)||COURSE_NEW_TOOLS.includes(name))continue;
  assert.equal(blob(await current(name)),parentTree.get(name).oid,name+' exact inherited tooling bytes');
 }
 let archives=0;
 for(const [name,item] of parentTree){
  if(!name.startsWith('evidence/'))continue;
  assert.ok(actual.includes(name),name+' historical evidence remains present');
  assert.equal(blob(await current(name)),item.oid,name+' exact archived evidence');archives++;
 }
 const pins=JSON.parse(await read('tests/fixtures/mind-course-tool-digests.json'));
 assert.deepEqual(Object.keys(pins).sort(),[...COURSE_EDITABLE_TOOLS,...COURSE_NEW_TOOLS.filter(x=>!x.endsWith('.json'))].sort(),'Exact reviewed tool-pin set');
 for(const [name,digest] of Object.entries(pins))assert.equal(sha(await current(name)),digest,name+' exact reviewed course tooling');
 const worker=workerParts(await current('sw.js'));
 assert.equal(worker.behavior,baseWorker.behavior,'worker behavior and private exclusions remain unchanged');
 assert.equal(worker.version,COURSE_VERSION,'exact fresh combined worker version');
 assert.notEqual(worker.version,baseWorker.version,'A fresh course worker version is required');
 assert.deepEqual(Object.keys(worker.assets).sort(),[...COURSE_OFFLINE_ASSETS].sort(),'exact Mind offline inventory');
 for(const asset of COURSE_OFFLINE_ASSETS){
  const name=asset.endsWith('/')?asset.slice(2)+'index.html':asset.slice(2);
  assert.ok(expectedApplication.includes(name),'Offline asset is a declared application path');
  assert.ok(!/^\.\/(?:private-library|collections\/source-data|hukamnama\/(?:events|sources|receipts))/.test(asset),'No private or on-demand corpus enters the public cache');
  assert.equal(worker.assets[asset],sha(await current(name)),asset+' exact current offline bytes');
 }
 const generated=[...COURSE_INPUTS,...COURSE_OUTPUTS,'psychology/courses/course.css',...COURSE_EDITABLE_TOOLS,...COURSE_NEW_TOOLS,...COURSE_EDITABLE_APPLICATION];
 const snapshots=await Promise.all([...new Set(generated)].map(async name=>[name,await current(name)]));
 // The disk generator cannot bless a resealed injected alternate input/output view.
 for(const [name,bytes] of snapshots)assert.equal(sha(bytes),sha(await read(name)),name+' exact generator-checked current bytes');
 for(const script of ['tools/build-psychology-room.py','tools/build-mind-courses.py']){
  const result=JSON.parse(execFileSync('python3',['-B',script,'--check'],{cwd:root,encoding:'utf8',maxBuffer:16*1024*1024}));
  assert.equal(result.status,'PASS',script+' deterministic output');assert.equal(result.mode,'check');
  assert.equal(result.htmlPages,script.includes('build-mind')?152:384);if(script==='tools/build-psychology-room.py')assert.equal(result.lessons,171,'All inherited reference lessons remain generated');assert.deepEqual(result.languages,['en','pa']);
 }
 for(const [name,bytes] of snapshots)assert.equal(sha(bytes),sha(await read(name)),name+' unchanged after generation checks');
 const catalog=JSON.parse(await current('psychology/courses/catalog.json'));
 assert.equal(catalog.moduleCount,70);assert.equal(catalog.htmlPages,152);
 assert.deepEqual(catalog.pages,COURSE_HTML);assert.deepEqual(catalog.courses.map(x=>x.id),COURSE_IDS);
 for(const c of catalog.courses)assert.deepEqual(c.modules.map(x=>x.id),COURSE_MODULES[c.id]);
 return Object.freeze({parent:COURSE_PARENT,version:COURSE_VERSION,applicationCount:expectedApplication.length,applicationFiles:Object.freeze(expectedApplication),offlineAssets:COURSE_OFFLINE_ASSETS.length,archivedEvidence:archives,moduleCount:70,htmlPages:152,files:Object.freeze(actual),readFile:async name=>Buffer.from(await current(name))});
}

export async function verifiedMindParentScope(options={}){
 const checked=await mindCourseScope(options);
 return Object.freeze({base:'086c3177d0a448fdb33adab615cfd94f6ff36f57',parents:Object.freeze({psychology:'a3d9309997f456d23f9c07df78fa72987294acbe',breathing:'bd62d26ad1117eb4401d6c9f1e5e01c3f77ab729'}),version:baseWorker.version,applicationCount:parentApplication.length,applicationFiles:Object.freeze(parentApplication),offlineAssets:Object.keys(baseWorker.assets).length,archivedEvidence:checked.archivedEvidence,files:Object.freeze([...parentTree.keys()]),readFile:async name=>courseParentBytes(name),currentRelease:checked.currentRelease});
}
