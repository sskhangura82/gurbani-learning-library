// The current Mind candidate must pass before either reviewed parent is projected.
// Parent references and the closed release inventory are independent of sw.js.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {yogaParentView} from './yoga-integration-scope.mjs';
import {
 MIND_VERSION, MIND_ADDITIONS, MIND_GENERATED_APPLICATION,
 MIND_GENERATOR_INPUTS, MIND_GENERATOR_OUTPUTS, MIND_EDITABLE_APPLICATION,
 MIND_EDITABLE_TOOLS, MIND_OFFLINE_ASSETS
} from '../../tools/mind-integration-inventory.mjs';
import {
 PSYCHOLOGY_HTML, PSYCHOLOGY_LESSONS, PSYCHOLOGY_CONTENT_LANES,
 PSYCHOLOGY_PATHWAYS
} from '../../tools/psychology-inventory.mjs';

const root=fileURLToPath(new URL('../../',import.meta.url));
export const MIND_BASE='086c3177d0a448fdb33adab615cfd94f6ff36f57';
export const MIND_PARENTS=Object.freeze({
 psychology:'a3d9309997f456d23f9c07df78fa72987294acbe',
 breathing:'bd62d26ad1117eb4401d6c9f1e5e01c3f77ab729'
});
export {MIND_VERSION};
const INVENTORY='tools/mind-integration-inventory.mjs';
const NEW_TOOLS=Object.freeze([INVENTORY,'tools/mind_room_pages.py']);
const ALLOWED_EDITABLE_TOOLS=new Set([
 'tools/build-psychology-room.py','tools/psychology-inventory.mjs',
 'tools/build-offline.mjs','tools/package-device-preview.py',
 'tools/preview/psychology-pages.json','tools/preview/routes.json','tools/preview/guide.template'
]);
const FROZEN_CONTENT=Object.freeze([
 ...['clinical','recovery','authors','recovery-expanded','books-expanded','personality-expanded']
  .map(lane=>'psychology/content/'+lane+'.json'),
 'psychology/content/pathways.json'
]);
const CSP="default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-src 'none'";
const application=name=>!/^(?:\.github|docs|evidence|tests|tools)\//.test(name);
const read=name=>fs.readFile(path.join(root,name));
const git=(...args)=>execFileSync('git',args,{cwd:root,maxBuffer:128*1024*1024});
const listCurrent=()=>git('ls-files','--cached','--others','--exclude-standard','-z').toString().split('\0').filter(Boolean);
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const blob=bytes=>createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
const trees=new Map(),blobs=new Map();
function tree(ref){
 if(!trees.has(ref)){
  trees.set(ref,new Map(git('ls-tree','-r','-z',ref).toString().split('\0').filter(Boolean).map(row=>{
   const match=row.match(/^(\d+) blob ([a-f0-9]+)\t([\s\S]+)$/);
   assert.ok(match,'reviewed parent contains only ordinary tracked blobs');
   return [match[3],{mode:match[1],oid:match[2],ref}];
  })));
 }
 return trees.get(ref);
}
function at(ref,name){
 const key=ref+':'+name;
 if(!blobs.has(key))blobs.set(key,git('show',key));
 return Buffer.from(blobs.get(key));
}
let union;
function parentUnion(){
 if(union)return union;
 const base=tree(MIND_BASE),a=tree(MIND_PARENTS.psychology),b=tree(MIND_PARENTS.breathing);
 const selected=new Map(),conflicts=[];
 for(const name of [...new Set([...a.keys(),...b.keys()])].sort()){
  const before=base.get(name),left=a.get(name),right=b.get(name);
  if(before&&application(name))assert.ok(left&&right,name+' is retained by both reviewed parents');
  let value;
  if(!left)value=right;
  else if(!right)value=left;
  else if(left.oid===right.oid)value=left;
  else if(left.oid===before?.oid)value=right;
  else if(right.oid===before?.oid)value=left;
  else {conflicts.push(name);value=left;}
  selected.set(name,value);
 }
 assert.deepEqual(conflicts.filter(application),['sw.js'],'only the parent worker requires an application union');
 assert.deepEqual(conflicts.filter(name=>name.startsWith('tools/')),['tools/build-offline.mjs'],'only the offline builder requires a tool union');
 assert.deepEqual(conflicts.filter(name=>name.startsWith('evidence/')),[],'reviewed parent archives have no conflicting bytes');
 const breathingRecord=JSON.parse(at(MIND_PARENTS.breathing,'evidence/breathing-room-completion/change-scope.json'));
 const breathingPaths=[...breathingRecord.files.map(item=>item.path),...breathingRecord.added.map(item=>item.path)];
 union={base,a,b,selected,conflicts,breathingPaths};
 return union;
}
function closedPaths(value,label){
 assert.ok(Array.isArray(value),label+' is an explicit array');
 assert.equal(new Set(value).size,value.length,label+' contains no duplicate paths');
 for(const name of value)assert.ok(typeof name==='string'&&name&&!name.startsWith('/')&&!name.includes('\\')&&!name.includes('\0')&&!name.split('/').some(part=>!part||part==='.'||part==='..'),label+' has only bounded relative file paths');
 return new Set(value);
}
function workerParts(bytes){
 const text=bytes.toString();
 const versions=[...text.matchAll(/^const VERSION=("[^"\n]+");$/gm)];
 const manifests=[...text.matchAll(/^const EXPECTED=(\{[^\n]+\});$/gm)];
 assert.equal(versions.length,1,'one exact Mind worker version declaration');
 assert.equal(manifests.length,1,'one exact Mind worker manifest');
 return {version:JSON.parse(versions[0][1]),assets:JSON.parse(manifests[0][1]),
  behavior:text.replace(versions[0][0],'const VERSION=<VERSION>;').replace(manifests[0][0],'const EXPECTED=<ASSETS>;')};
}
export function expectedMindBuilder(){
 const before=at(MIND_PARENTS.psychology,'tools/build-offline.mjs').toString();
 const anchor=" './gurmat-breath.html','./css/gurmat-breath.css','./practice-data/gurmat-breath.json');\n";
 const addition="// Completed breathing room: humming, pace chooser, belly-breathing lesson and alternate-nostril records.\n"
  +"additions.push('./practice-data/breathing/humming.json','./practice-data/breathing/find-your-pace.json',\n"
  +" './practice-data/breathing/belly-breathing.json','./practice-data/breathing/alternate-nostril.json');\n";
 const breathing=at(MIND_PARENTS.breathing,'tools/build-offline.mjs').toString();
 assert.equal(before.split(anchor).length-1,1,'one frozen Psychology builder insertion anchor');
 assert.equal(breathing.split(anchor+addition).length-1,1,'the four-record insertion is exact frozen Breathing tooling');
 const versions=[...before.matchAll(/const VERSION="([^"\n]+)";/g)];
 assert.equal(versions.length,1,'one exact Mind builder version replacement');
 return Buffer.from(before.replace(anchor,anchor+addition).replace(versions[0][0],'const VERSION="'+MIND_VERSION+'";'));
}
function releasePlan(){
 const parents=parentUnion();
 const additions=closedPaths(MIND_ADDITIONS,'Mind additions');
 const generated=closedPaths(MIND_GENERATED_APPLICATION,'generated application inventory');
 const inputs=closedPaths(MIND_GENERATOR_INPUTS,'generator input inventory');
 const outputs=closedPaths(MIND_GENERATOR_OUTPUTS,'generator output inventory');
 const editable=closedPaths(MIND_EDITABLE_APPLICATION,'handwritten application inventory');
 const tools=closedPaths(MIND_EDITABLE_TOOLS,'editable tooling inventory');
 assert.deepEqual([...editable],['psychology/room.css'],'only the reviewed room stylesheet is a handwritten application change');
 for(const name of tools)assert.ok(ALLOWED_EDITABLE_TOOLS.has(name),name+' is an explicitly authorized tooling change');
 assert.deepEqual([...generated].sort(),[...PSYCHOLOGY_HTML,'psychology/catalog.json'].sort(),'exact generated Mind application inventory');
 assert.deepEqual([...outputs].sort(),[...generated,'tools/preview/psychology-pages.json'].sort(),'exact generator output inventory');
 for(const name of additions){
  assert.ok(application(name),name+' is an application addition');
  assert.ok(!parents.selected.has(name),name+' is a genuine addition beyond both reviewed parents');
  assert.ok(generated.has(name)||inputs.has(name),name+' is generated or an explicit generator input');
 }
 for(const name of generated)assert.ok(parents.selected.has(name)||additions.has(name),name+' is retained or explicitly added');
 for(const name of [...FROZEN_CONTENT,...parents.breathingPaths,'index.html','psychology/room.js']){
  assert.ok(!editable.has(name)&&!generated.has(name),name+' cannot enter the editable application scope');
 }
 for(const name of [...FROZEN_CONTENT,INVENTORY,'tools/build-psychology-room.py','tools/mind_room_pages.py','tools/psychology-inventory.mjs','psychology/room.js','psychology/room.css'])
  assert.ok(inputs.has(name),name+' is bound to the deterministic generator');
 assert.ok(inputs.has('psychology/content/connections.json')&&inputs.has('psychology/content/evidence-history.json'),'both new editorial lanes are explicit generator inputs');
 const applicationFiles=[...parents.selected.keys()].filter(application).concat([...additions]).sort();
 assert.equal(new Set(applicationFiles).size,applicationFiles.length,'the combined application inventory has no duplicate paths');
 const toolFiles=[...new Set([...parents.selected.keys()].filter(name=>name.startsWith('tools/')).concat(NEW_TOOLS))].sort();
 assert.equal(new Set(MIND_OFFLINE_ASSETS).size,MIND_OFFLINE_ASSETS.length,'exact public offline inventory has no duplicate URLs');
 const inherited=new Set(Object.keys(workerParts(at(MIND_PARENTS.psychology,'sw.js')).assets).concat(Object.keys(workerParts(at(MIND_PARENTS.breathing,'sw.js')).assets)));
 const expectedOffline=[...new Set([...inherited,...PSYCHOLOGY_HTML.map(name=>'./'+name)])].sort();
 assert.deepEqual([...MIND_OFFLINE_ASSETS].sort(),expectedOffline,'exact reviewed parent union plus declared generated Mind HTML inventory');
 for(const asset of expectedOffline){
  assert.ok(asset.startsWith('./')&&!asset.includes('\\')&&!asset.includes('?')&&!asset.includes('#'),'public asset URLs are bounded');
  const url=new URL(asset,'https://mind.invalid/');
  assert.equal(url.origin,'https://mind.invalid');
  assert.ok(!/^\/(?:private-library(?:\/|$)|collections\/source-data(?:\/|$)|hukamnama\/(?:events|sources|receipts)(?:\/|$))/.test(decodeURIComponent(url.pathname)),'public assets exclude private and on-demand corpora');
  assert.ok(!/reflection.*\.json/i.test(asset),'personal reflection files are never public cache assets');
  const target=asset.endsWith('/')?asset.slice(2)+'index.html':asset.slice(2);
  assert.ok(applicationFiles.includes(target),asset+' points to a declared application file');
 }
 return {...parents,additions,generated,inputs,outputs,editable,tools,applicationFiles,toolFiles,expectedOffline};
}
function assertFrozen(bytes,item,name,label='exact current parent application bytes'){
 assert.ok(item,name+' exists in its reviewed parent');
 assert.equal(blob(bytes),item.oid,name+' '+label);
}
async function verifyArchives({readFile=read,listFiles=listCurrent}={}){
 const plan=parentUnion(),names=new Set(await listFiles());
 const archives=[...plan.selected].filter(([name])=>name.startsWith('evidence/'));
 // Every inherited report and image is checked, not only scope JSON records.
 for(const [name,item] of archives){
  assert.ok(names.has(name),name+' historical evidence remains present');
  assertFrozen(Buffer.from(await readFile(name)),item,name,'exact archived evidence');
 }
 return Object.freeze({checked:archives.length,base:MIND_BASE,parents:MIND_PARENTS});
}
export async function mindIntegrationArchivedEvidence(options={}){
 return verifyArchives(options);
}
export async function mindIntegrationScope({readFile=read,listFiles=listCurrent}={}){
 const yoga=await yogaParentView({readFile,listFiles});
 readFile=yoga.readFile;
 listFiles=()=>yoga.files;
 const plan=releasePlan(),reads=new Map();
 const current=name=>{
  if(!reads.has(name))reads.set(name,Promise.resolve().then(()=>readFile(name)).then(bytes=>Buffer.from(bytes)));
  return reads.get(name);
 };
 const actual=[...new Set(await listFiles())];
 assert.deepEqual(actual.filter(application).sort(),plan.applicationFiles,'combined inventory has no deleted prior paths or undeclared application additions');
 assert.deepEqual(actual.filter(name=>name.startsWith('tools/')).sort(),plan.toolFiles,'exact inherited and explicitly added tooling inventory');
 const allowedApplication=new Set([...plan.generated,...plan.editable,'sw.js']);
 for(const name of plan.applicationFiles){
  if(plan.additions.has(name)||allowedApplication.has(name))continue;
  assertFrozen(await current(name),plan.selected.get(name),name);
 }
 for(const name of FROZEN_CONTENT)assertFrozen(await current(name),plan.a.get(name),name,'first-room and expanded editorial sources remain byte-identical');
 for(const name of plan.breathingPaths)assertFrozen(await current(name),plan.b.get(name),name);
 for(const name of plan.toolFiles){
  if(name==='tools/preview/appearance_overlay.py'){
   const prior=at(MIND_PARENTS.psychology,name).toString();
   const anchor='if len(PSYCHOLOGY_PAGES) != 352 or len(set(PSYCHOLOGY_PAGES)) != 352:';
   assert.equal(prior.split(anchor).length,2,'appearance inventory has one frozen count anchor');
   assert.deepEqual(await current(name),Buffer.from(prior.replace(anchor,anchor.replaceAll('352','384'))),name+' exact appearance inventory count update');
   continue;
  }
  if(plan.tools.has(name)||NEW_TOOLS.includes(name))continue;
  assertFrozen(await current(name),plan.selected.get(name),name,'exact inherited tooling bytes');
 }
 assert.deepEqual(await current('tools/build-offline.mjs'),expectedMindBuilder(),'offline builder is only the exact reviewed parent additions and fresh Mind version');
 const pin='sha384-'+createHash('sha384').update(await current('psychology/room.js')).digest('base64');
 for(const name of PSYCHOLOGY_HTML){
  const html=(await current(name)).toString();
  assert.equal((html.match(/<script\b/g)||[]).length,1,name+' single closed room script');
  assert.ok(html.includes('<script src="room.js" defer integrity="'+pin+'" crossorigin="anonymous"></script>'),name+' exact current script pin');
  const policies=[...html.matchAll(/<meta\b[^>]*>/gi)].map(match=>match[0])
   .filter(tag=>/\shttp-equiv\s*=\s*(["'])Content-Security-Policy\1(?=\s|\/?>)/i.test(tag))
   .map(tag=>tag.match(/\scontent\s*=\s*(["'])(.*?)\1/i)?.[2]);
  assert.deepEqual(policies,[CSP],name+' exact closed Content-Security-Policy');
 }
 const catalog=JSON.parse(await current('psychology/catalog.json'));
 assert.equal(catalog.lessonCount,PSYCHOLOGY_LESSONS.length,'all declared Mind lessons are catalogued');
 assert.deepEqual(catalog.pages,PSYCHOLOGY_HTML,'exact generated Mind page inventory');
 assert.deepEqual(catalog.lessons.map(item=>item.id),PSYCHOLOGY_LESSONS,'exact Mind lesson order');
 assert.deepEqual(catalog.pathways.map(item=>item.id),PSYCHOLOGY_PATHWAYS,'existing study paths remain available');
 const lessons=[];
 for(const lane of PSYCHOLOGY_CONTENT_LANES)lessons.push(...JSON.parse(await current('psychology/content/'+lane+'.json')).lessons);
 assert.deepEqual(lessons.map(item=>item.id).sort(),[...PSYCHOLOGY_LESSONS].sort(),'every declared lesson has one editorial record');
 for(const lesson of lessons)for(const language of ['en','pa']){
  assert.ok(lesson.title[language]&&lesson.summary[language]&&lesson.simple[language].length&&lesson.detail[language].length>=2&&lesson.study[language].length>=2&&lesson.example[language]&&lesson.practice[language].length&&lesson.limits[language],lesson.id+' substantive bilingual fields');
 }
 const after=workerParts(await current('sw.js'));
 for(const ref of [MIND_BASE,...Object.values(MIND_PARENTS)]){
  const before=workerParts(at(ref,'sw.js'));
  assert.equal(after.behavior,before.behavior,'worker behavior and private exclusions remain unchanged');
  assert.notEqual(after.version,before.version,'exact fresh combined worker version cannot reuse a reviewed parent');
 }
 assert.equal(after.version,MIND_VERSION,'exact fresh combined worker version for Mind');
 assert.deepEqual(Object.keys(after.assets).sort(),plan.expectedOffline,'exact Mind offline inventory from the reviewed union and declared additions');
 for(const asset of plan.expectedOffline){
  const target=asset.endsWith('/')?asset.slice(2)+'index.html':asset.slice(2);
  assert.equal(after.assets[asset],sha(await current(target)),asset+' exact current offline bytes');
 }
 // A disk-only generator must never bless an injected or self-resealed alternate view.
 const generatedFiles=[...new Set([...plan.inputs,...plan.outputs,...plan.editable,...plan.tools,...NEW_TOOLS])];
 const snapshot=await Promise.all(generatedFiles.map(async name=>[name,await current(name)]));
 for(const [name,bytes] of snapshot)assert.equal(sha(bytes),sha(await yoga.readDisk(name)),name+' exact generator-checked current bytes');
 const generated=JSON.parse(execFileSync('python3',['-B','tools/build-psychology-room.py','--check'],{cwd:root,encoding:'utf8',maxBuffer:16*1024*1024}));
 assert.equal(generated.status,'PASS','Mind deterministic generator passed');
 assert.equal(generated.mode,'check','Mind generator runs without writing');
 assert.equal(generated.htmlPages,PSYCHOLOGY_HTML.length,'complete generated bilingual HTML inventory');
 assert.equal(generated.lessons,PSYCHOLOGY_LESSONS.length,'complete generated lesson inventory');
 assert.deepEqual(generated.languages,['en','pa'],'complete generated language inventory');
 for(const [name,bytes] of snapshot)assert.equal(sha(bytes),sha(await yoga.readDisk(name)),name+' exact generator-checked current bytes after validation');
 const archives=await verifyArchives({readFile:current,listFiles:()=>actual});
 return Object.freeze({
  base:MIND_BASE,parents:MIND_PARENTS,version:MIND_VERSION,
  applicationCount:plan.applicationFiles.length,offlineAssets:plan.expectedOffline.length,
  archivedEvidence:archives.checked,files:Object.freeze(actual),applicationFiles:Object.freeze(plan.applicationFiles),
  readFile:async name=>Buffer.from(await current(name))
 });
}
async function projectedView(ref,options){
 const checked=await mindIntegrationScope(options),inventory=tree(ref);
 return Object.freeze({
  base:ref,parents:MIND_PARENTS,applicationCount:checked.applicationCount,offlineAssets:checked.offlineAssets,
  files:Object.freeze([...inventory.keys()]),
  readFile:async name=>{
   const item=inventory.get(name);
   if(!item)throw Object.assign(new Error(name+' is not part of the reviewed Mind parent'),{code:'ENOENT'});
   // The verified snapshot can satisfy an identical parent blob without another Git read.
   const bytes=await checked.readFile(name).catch(()=>null);
   return bytes&&blob(bytes)===item.oid?Buffer.from(bytes):at(ref,name);
  }
 });
}
export async function mindCommonBaseView(options={}){
 return projectedView(MIND_BASE,options);
}
export async function mindBreathingParentView(options={}){
 return projectedView(MIND_PARENTS.breathing,options);
}
