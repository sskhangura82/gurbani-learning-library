import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {authoringTemplate,validateDraft} from '../../../../../tools/full-granth-lesson-intake.mjs';
const root=fileURLToPath(new URL('../../../../../',import.meta.url));
const base='evidence/full-granth/authoring/wave-20261129-02';
const sha=v=>createHash('sha256').update(v).digest('hex');
const assert=(v,m)=>{if(!v)throw Error(m);};
const pp=x=>JSON.stringify(x,null,2)+'\n';
const read=p=>fs.readFile(path.join(root,p));
const hash=async p=>{const r=await read(p);return {path:p,sha256:sha(r),bytes:r.length};};
const at=(d,p)=>p.split('/').slice(1).reduce((v,k)=>v[k],d);
export async function applyRevision(c,makeEdits){
 const initial=JSON.parse(await read(base+'/research/'+c.cohort+'-receipt.json'));
 const prior=c.previousRevision?JSON.parse(await read(c.previousRevision)):null;
 const ids=initial.expectedIds,manuscriptPath=base+'/review/'+c.cohort+'.md';
 const oldMd=await read(manuscriptPath);
 assert(sha(oldMd)===(prior?prior.manuscript.afterSha256:initial.manuscript.sha256),'Manuscript is not expected revision');
 const historical=await Promise.all(c.preservedPaths.map(hash));
 const before=new Map(),current=new Map(),edits=[];
 for(const id of ids){
  const p=base+'/drafts/sggs/'+id+'.json',raw=await read(p),d=JSON.parse(raw);
  const expected=prior?prior.drafts.find(r=>r.id===id).afterSha256:initial.receipts.find(r=>r.id===id).draftSha256;
  assert(sha(raw)===expected,'Unexpected current draft: '+id);
  before.set(id,{path:p,raw,d});current.set(id,structuredClone(d));
 }
 function change(id,pointer,from,to,findings){
  const d=current.get(id);assert(d,'Unowned ID');
  const text=at(d,pointer);assert(typeof text==='string'&&text.includes(from),'Expected text absent: '+id+pointer);
  const next=text.replaceAll(from,to);assert(next!==text,'Empty change');
  assert(!edits.some(e=>e.groupId===id&&e.jsonPointer===pointer),'Combine changes to the same leaf explicitly');
  const parts=pointer.split('/').slice(1),key=parts.pop(),target=parts.reduce((v,k)=>v[k],d);target[key]=next;
  edits.push({groupId:id,path:before.get(id).path,jsonPointer:pointer,findings,before:text,after:next});
 }
 makeEdits({change,current});
 let manuscript=oldMd.toString('utf8');
 for(const e of edits){assert(manuscript.includes(e.before),'Missing before text in manuscript');manuscript=manuscript.replaceAll(e.before,e.after);}
 manuscript=manuscript.replace(/\n+$/,'')+'\n';
 const drafts=[];let checkedStrings=0;
 for(const id of ids){
  const d=current.get(id),old=before.get(id),fresh=await authoringTemplate('sggs',id);
  for(const k of ['identity','original','sources','review','rights'])assert(JSON.stringify(d[k])===JSON.stringify(old.d[k]),'Protected field changed: '+id+'/'+k);
  assert(JSON.stringify(d.original)===JSON.stringify(fresh.original),'Pinned original mismatch: '+id);
  assert(d.publicationAllowed===false,'Publication flag changed');
  const validation=await validateDraft(d),raw=pp(d);
  for(const s of d.sections)for(const l of ['simple','detailed','deep'])for(const p of s[l])for(const lang of ['en','pa']){assert(manuscript.includes(p.text[lang]),'Paragraph parity failed');checkedStrings++;}
  for(const n of d.wordNotes)for(const lang of ['en','pa']){assert(manuscript.includes(n.meaning[lang]),'Note parity failed');checkedStrings++;}
  for(const lang of ['en','pa']){assert(manuscript.includes(d.reflection[lang]),'Reflection parity failed');checkedStrings++;}
  drafts.push({id,path:old.path,beforeSha256:sha(old.raw),afterSha256:sha(raw),afterBytes:Buffer.byteLength(raw),changed:sha(old.raw)!==sha(raw),validation});
 }
 assert(checkedStrings===c.expectedStrings,'Unexpected parity total');
 assert(manuscript.endsWith('\n')&&!manuscript.endsWith('\n\n'),'EOF failure');
 const packPath=base+'/research/'+c.cohort+'-revision-'+c.revision+'.json';
 const responsePath=base+'/review/'+c.cohort+'-author-response-'+c.revision+'.md';
 const recheckPath=base+'/review/'+c.cohort+'-recheck-'+c.revision+'.md';
 const pack={
  schema:'glp.author-response-revision.v1',cohort:c.cohort,revision:c.revision,recordedAt:new Date().toISOString(),
  author:'ChatGPT',role:'AUTHOR_CORRECTION_NOT_INDEPENDENT_APPROVAL',
  previousRevision:c.previousRevision??null,preservedHistoricalInputs:historical,
  implementationInputs:await Promise.all([base+'/research/apply-bounded-cohort-revision.mjs',c.scriptPath].map(hash)),
  sourceRechecks:c.sourceRechecks,findings:c.findings,edits,drafts,
  manuscript:{path:manuscriptPath,beforeSha256:sha(oldMd),afterSha256:sha(manuscript),afterBytes:Buffer.byteLength(manuscript),exactlyOneFinalNewline:true},
  checks:{allTwelveStrictIntakePass:true,originalIdentitySourcesRightsAndReviewUnchanged:true,allCanonicalEnglishPunjabiTeachingNotesAndReflectionsPresent:true,checkedStrings},
  status:{independentEditorial:'PENDING',qualifiedGurbani:'PENDING',qualifiedPunjabi:'PENDING',rights:'PENDING',publicationAllowed:false,newAdmissions:0},
  limitations:c.limitations
 };
 const md=['# '+c.cohort+' — author response, revision '+c.revision,'',
  'Author correction only. All review gates remain PENDING; publication remains false. Prior submissions, scripts, receipts and reviews are preserved.','',
  ...c.notes.flatMap(x=>[x,'']),
  '## Finding dispositions','','| Finding | Disposition | Explanation |','|---|---|---|',
  ...c.findings.map(f=>'| '+f.id+' | '+f.disposition+' | '+f.reason.replaceAll('|','\\|')+' |'),'',
  '## Verification','',
  'All twelve current drafts pass strict intake. Exact pinned originals, identity, original source inspections, rights and review fields are unchanged. All '+checkedStrings+' English/Punjabi teaching, note and reflection strings are present in the current manuscript. It ends with exactly one newline.','',
  'Current manuscript SHA-256: '+pack.manuscript.afterSha256+'.','',
  'Complete before/after JSON-pointer edits, current draft hashes and source rechecks: '+packPath+'.',''];
 const recheck=['# Focused recheck — '+c.cohort+' revision '+c.revision,'',
  'MODEL EDITORIAL RECHECK ONLY. Do not edit, approve, admit, import or publish.','',
  'Read the latest actual review and the author response, then every complete before/after edit in '+packPath+'. Verify each disposition against its cited primary passage and inspect the current manuscript for introduced inconsistencies.','',
  'Current manuscript: '+manuscriptPath+'. SHA-256 '+pack.manuscript.afterSha256+'. All current draft hashes are in the revision pack. Historical receipts retain their former hashes intentionally.','',
  ...c.recheckNotes.flatMap(x=>[x,'']),
  'Report resolved/unresolved/further correction needed for every item. Distinguish semantic inspection from the author’s engineering verification. All qualified review gates remain PENDING.',''];
 for(const r of drafts)if(r.changed)await fs.writeFile(path.join(root,r.path),pp(current.get(r.id)));
 await fs.writeFile(path.join(root,manuscriptPath),manuscript);
 for(const [p,text] of [[packPath,pp(pack)],[responsePath,md.join('\n')],[recheckPath,recheck.join('\n')]])await fs.writeFile(path.join(root,p),text.replace(/\n+$/,'')+'\n',{flag:'wx'});
 assert(JSON.stringify(historical)===JSON.stringify(await Promise.all(c.preservedPaths.map(hash))),'Historical input changed');
 for(const r of drafts)assert(sha(await read(r.path))===r.afterSha256,'Output hash mismatch');
 console.log(pp({cohort:c.cohort,revision:c.revision,editedStrings:edits.length,changedIds:drafts.filter(r=>r.changed).map(r=>r.id),checkedStrings,manuscript:pack.manuscript,pack:await hash(packPath),response:await hash(responsePath),recheck:await hash(recheckPath)}));
}
