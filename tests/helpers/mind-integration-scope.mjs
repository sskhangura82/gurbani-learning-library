// The current Mind candidate must pass before either reviewed parent is projected.
// Parent references and the closed release inventory are independent of sw.js.
import {verifiedMindParentScope} from './mind-course-scope.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {MIND_VERSION} from '../../tools/mind-integration-inventory.mjs';

const root=fileURLToPath(new URL('../../',import.meta.url));
export const MIND_BASE='086c3177d0a448fdb33adab615cfd94f6ff36f57';
export const MIND_PARENTS=Object.freeze({
 psychology:'a3d9309997f456d23f9c07df78fa72987294acbe',
 breathing:'bd62d26ad1117eb4401d6c9f1e5e01c3f77ab729'
});
export {MIND_VERSION};
const application=name=>!/^(?:\.github|docs|evidence|tests|tools)\//.test(name);
const read=name=>fs.readFile(path.join(root,name));
const git=(...args)=>execFileSync('git',args,{cwd:root,maxBuffer:128*1024*1024});
const listCurrent=()=>git('ls-files','--cached','--others','--exclude-standard','-z').toString().split('\0').filter(Boolean);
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
export async function mindIntegrationScope(options={}){
 // The expanded course candidate is checked in full before its immutable Mind parent is exposed.
 return verifiedMindParentScope(options);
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
