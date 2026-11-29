import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {validateDraft} from '../../../../../tools/full-granth-lesson-intake.mjs';

const here=path.dirname(fileURLToPath(import.meta.url)), wave=path.dirname(here), root=path.resolve(here,'../../../../../');
const base='evidence/full-granth/authoring/wave-20261129-02/';
const inputCommit='bc13656dfc383b344dec7d9f79557878511ca3b9';
const ids=['BQ8','ES9','YW5','P3F'];
const sha=s=>createHash('sha256').update(s).digest('hex');
const before={},drafts={},changes=new Map();
for(const id of ids){
 const rel='drafts/sggs/'+id+'.json';
 before[id]=execFileSync('git',['show',inputCommit+':'+base+rel],{cwd:root,encoding:'utf8'});
 if(await fs.readFile(path.join(wave,rel),'utf8')!==before[id])throw Error('Input changed: '+id);
 drafts[id]=JSON.parse(before[id]);
}
const manuscriptRel='review/sggs-sireeraag-53-56.md';
const manuscriptBefore=execFileSync('git',['show',inputCommit+':'+base+manuscriptRel],{cwd:root,encoding:'utf8'});
if(await fs.readFile(path.join(wave,manuscriptRel),'utf8')!==manuscriptBefore)throw Error('Manuscript input changed');
function edit(id,pointer,findingIds,fn){
 const keys=pointer.split('/').slice(1);let obj=drafts[id];
 for(const key of keys.slice(0,-1))obj=obj[key];
 const key=keys.at(-1),prev=obj[key],next=fn(prev);
 if(typeof prev!=='string'||typeof next!=='string'||prev===next)throw Error('No string change '+id+pointer);
 const mapKey=id+pointer,record=changes.get(mapKey)??{id,pointer,findingIds:[],before:prev};
 record.findingIds=[...new Set([...record.findingIds,...findingIds])];record.after=next;changes.set(mapKey,record);obj[key]=next;
}
const para=(id,section,level,lang,findingIds,fn)=>edit(id,`/sections/${section}/${level}/0/text/${lang}`,findingIds,fn);
const rep=(oldText,newText)=>s=>{if(!s.includes(oldText))throw Error('Missing exact text '+oldText);return s.replace(oldText,newText);};
para('BQ8',2,'detailed','en',['N1'],rep('the sovereign whose rule cannot be overturned.','the sovereign whose command no being can transgress.'));
para('BQ8',0,'deep','en',['N2'],rep('Sahib Singh explains this estrangement through people’s arrogant turning away from the Guru.','Sahib Singh explains ਫਿਟਕਿਆ as people’s arrogant turning away from the Guru.'));
para('BQ8',0,'deep','pa',['N2'],rep('ਸਾਹਿਬ ਸਿੰਘ ਇਸ ਵਾਕ ਨੂੰ','ਸਾਹਿਬ ਸਿੰਘ ਫਿਟਕਿਆ ਵਾਲੇ ਵਾਕ ਨੂੰ'));
para('ES9',4,'detailed','en',['N6'],rep('the Divine’s all-encompassing agency','the Divine’s ability to do everything'));
para('ES9',4,'detailed','pa',['N6'],rep('ਪ੍ਰਭੂ ਦੇ ਆਪ ਹੀ ਸਭ ਕੁਝ ਕਰਨ ਦਾ ਬੋਧ','ਪ੍ਰਭੂ ਦੇ ਆਪ ਹੀ ਸਭ ਕੁਝ ਕਰਨ ਦੇ ਸਮਰੱਥ ਹੋਣ ਦਾ ਬੋਧ'));
para('BQ8',4,'simple','pa',['N3'],rep('ਗੁਰੂ ਦੀ ਸਿੱਖਿਆ ਨਾਲ ਹਉਮੈ','ਗੁਰੂ ਦੀ ਸਿੱਖਿਆ ਰਾਹੀਂ ਹਉਮੈ'));
para('YW5',0,'simple','en',['N5'],rep('it happens at no time.','devotion happens at no time.'));
const findings=[
 ['N1','AMENDED','Aligned command/transgress with the selected commentary and the current Punjabi.'],
 ['N2','ACCEPTED','Named the original phrase ਫਿਟਕਿਆ explicitly while retaining the corrected human agent.'],
 ['N3','ACCEPTED','Removed the doubled Punjabi ਨਾਲ as a bounded readability improvement.'],
 ['N4','NOT_ADOPTED','The added local reading is followed by distinct structural analysis; removing it would weaken the explanation of the material correction. No new semantic defect was identified.'],
 ['N5','AMENDED','Made the noun explicit for clarity. The previous sentence already contained devotion, so this is not recorded as a source error.'],
 ['N6','AMENDED','Aligned the Detailed capacity wording with the Simple source gloss without adopting a doctrinal diagnosis of the prior wording.'],
 ['N7','NOT_ADOPTED','The source-faithful passage needs no additional unsourced scheduling caveat.'],
 ['N8','DEFERRED_OPTIONAL','The correctly attributed enduring renown remains clear. Further surface-grammar and worldwide-scope enrichment is optional and is not required to resolve M1.'],
 ['N9','DEFERRED_QUALIFIED','The Punjabi genitive ਗੁਰੂ ਦੇ ਅਤੁੱਟ ਪ੍ਰੇਮ and the English love of the Guru retain a possible relational ambiguity. The reviewer’s assertion about sole direction of love is not established by the inspected genitive alone. Preserve the wording for qualified review rather than settle it by model assertion.'],
 ['N10','NOT_ADOPTED','The selected interpretation is explicitly attributed in Detailed and Deep with source links at every level. The suggestion was optional; not every Simple paraphrase needs the commentator’s name repeated.']
].map(([id,disposition,reason])=>({id,disposition,reason,edits:[...changes.values()].filter(c=>c.findingIds.includes(id)).map(c=>({groupId:c.id,pointer:c.pointer}))}));


const validations=[];let verifiedTeachingStrings=0;
let manuscript=manuscriptBefore;
for(const change of [...changes.values()].sort((a,b)=>b.before.length-a.before.length)){
 if(!manuscript.includes(change.before))throw Error('Old manuscript passage missing '+change.id+change.pointer);
 manuscript=manuscript.replaceAll(change.before,change.after);
}
for(const id of ids){
 const d=drafts[id],old=JSON.parse(before[id]);
 for(const key of ['identity','original','review','rights','sources'])if(JSON.stringify(d[key])!==JSON.stringify(old[key]))throw Error('Protected object changed '+id+' '+key);
 if(d.publicationAllowed!==false||Object.values(d.review).some(x=>x!=='PENDING'))throw Error('Gate changed');
 const result=await validateDraft(d);if(result.status!=='STRUCTURALLY_VALID_DRAFT_ONLY')throw Error('Validation failed '+id);
 for(const s of d.sections){
  for(const lang of ['en','pa'])if(!manuscript.includes(s.title[lang]))throw Error('Missing current title');
  for(const level of ['simple','detailed','deep'])for(const p of s[level])for(const lang of ['en','pa']){if(!manuscript.includes(p.text[lang]))throw Error('Missing current teaching');verifiedTeachingStrings++;}
 }
 for(const n of d.wordNotes)for(const lang of ['en','pa']){if(!manuscript.includes(n.meaning[lang]))throw Error('Missing note');verifiedTeachingStrings++;}
 for(const lang of ['en','pa']){if(!manuscript.includes(d.reflection[lang]))throw Error('Missing reflection');verifiedTeachingStrings++;}
 const raw=JSON.stringify(d,null,2)+'\n';
 validations.push({groupId:id,path:'drafts/sggs/'+id+'.json',beforeSha256:sha(before[id]),afterSha256:sha(raw),bytes:Buffer.byteLength(raw),validation:result});
}
const response={schema:'glp.model-review-author-response.v1',createdAt:new Date().toISOString(),status:'MATERIAL_FINDINGS_RECHECKED_RESOLVED_BOUNDED_PRECISION_RECHECK_PENDING',publicationAllowed:false,inputCommit,reviewInput:'review/claude-sireeraag-53-56-focused-result.json',scope:{ids,sourceRows:80,changedStringFields:changes.size},sourceReinspection:{completedAt:'2026-11-29T21:15:18.000Z',method:'Complete pages34/35 were read at20:57:31. Root rechecked page34 lines6,14,33 directly in an untruncated output for the bounded phrase/command/capacity changes. N3/N5 are purely prose clarifications, not new source readings.',commentary:'Sahib Singh only'},findings,changes:[...changes.values()],files:validations,manuscript:{path:manuscriptRel,beforeSha256:sha(manuscriptBefore),afterSha256:sha(manuscript),bytes:Buffer.byteLength(manuscript),verifiedTeachingNoteReflectionStrings:verifiedTeachingStrings},integrity:{unchangedOriginalsIdentitySourcesAndRights:true,allFormalGates:'PENDING',previousReceiptsResponsesAndReportsUnchanged:true},limits:['No new material issue was found by the second model review.','Current seven-field precision changes are queued for bounded recheck; this response is not approval.','Optional N8 and relational ambiguity N9 are recorded for later qualified/editorial assessment.']};
for(const id of ids)await fs.writeFile(path.join(wave,'drafts/sggs/'+id+'.json'),JSON.stringify(drafts[id],null,2)+'\n');
await fs.writeFile(path.join(wave,manuscriptRel),manuscript);
await fs.writeFile(path.join(here,'claude-sireeraag-53-56-author-response-2.json'),JSON.stringify(response,null,2)+'\n');
await fs.writeFile(path.join(here,'claude-sireeraag-53-56-revision-pack-2.txt'),'# Bounded precision response after material closure\n\nAll formal gates PENDING. Only seven changed string fields; no source or original changes.\n\n'+JSON.stringify(response,null,2)+'\n');
console.log(JSON.stringify({changedStrings:changes.size,validated:validations.length,manuscript:response.manuscript},null,2));
