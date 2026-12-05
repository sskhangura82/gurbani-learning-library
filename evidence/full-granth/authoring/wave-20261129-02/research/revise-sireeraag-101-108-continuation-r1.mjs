// Explicit continuation correction. Initial receipts and historical authoring remain intact.
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {validateDraft,authoringTemplate} from '../../../../../tools/full-granth-lesson-intake.mjs';
const root=fileURLToPath(new URL('../../../../../',import.meta.url));
const base=fileURLToPath(new URL('../',import.meta.url));
const project=path.dirname(root.replace(/\/$/,''));
const sha=x=>createHash('sha256').update(x).digest('hex');
const json=x=>JSON.stringify(x,null,2)+'\n';
const read=rel=>fs.readFile(path.join(base,rel));
const stem='claude-sireeraag-101-108-continuation-r1';
const input=JSON.parse(await read('research/sireeraag-101-108-continuation-r1-input.json'));
const ids='G6Z 9BG 3V9 BFC 22S LA0 K4B 3Q1'.split(' ');
const responsePath='review/'+stem+'-author-response.json';
await assertAbsent(responsePath);
async function assertAbsent(rel){try{await fs.access(path.join(base,rel));throw Error('Refusing overwrite '+rel);}catch(e){if(e.code!=='ENOENT')throw e;}}
const originalReceipt=JSON.parse(await read('research/sggs-sireeraag-101-108-receipt.json'));
for(const x of originalReceipt.protectedFiles)assert.equal(sha(await fs.readFile(path.join(root,x.path))),x.sha256,'Protected input '+x.path);
const initialReviewPath=path.join(project,'wave02-claude-sireeraag-101-108-result.json');
const initialReviewBytes=await fs.readFile(initialReviewPath);
const initialReview=JSON.parse(initialReviewBytes);
assert.equal(initialReview.is_error,false);
assert(initialReview.result.includes('A1.')&&initialReview.result.includes('A8.')&&initialReview.result.includes('NOT APPROVED'));
const oldManuscript=await read('review/sggs-sireeraag-101-108.md');
const drafts=[];
for(const id of ids){
 const rel='drafts/sggs/'+id+'.json',old=await read(rel);
 assert.equal(sha(old),input.expectedRawHashes[id],id+' moved before correction');
 const before=JSON.parse(old),d=structuredClone(before);
 for(const c of input.changes.filter(c=>c.unitId===id)){
  const parts=c.pointer.split('/').slice(1);let t=d;
  for(const k of parts.slice(0,-1))t=t[k];
  const key=parts.at(-1);assert.equal(t[key],c.before,id+c.pointer+' before mismatch');
  assert(!c.after.includes('\uFFFD'));t[key]=c.after;
 }
 for(const k of ['identity','original','review','rights','status','publicationAllowed'])assert.deepEqual(d[k],before[k],id+' protected field '+k);
 const fresh=await authoringTemplate('sggs',id);
 assert.deepEqual(d.identity,fresh.identity);assert.deepEqual(d.original,fresh.original);
 assert(Object.values(d.review).every(v=>v==='PENDING'));assert.equal(d.publicationAllowed,false);
 const validation=await validateDraft(d);
 const changed=input.changes.some(c=>c.unitId===id),raw=changed?Buffer.from(json(d)):old;
 assert(!raw.toString().includes('\uFFFD'));
 drafts.push({id,rel,old,d,raw,changed,validation});
}
// Targeted regression for the diagnosed inline-citation error.
const bfc=drafts.find(x=>x.id==='BFC').d;
const anchor=bfc.original.lines.find(x=>x.id==='0365').text;
assert(anchor.includes('\u0a28\u0a3e\u0a09 \u0a35\u0a38\u0a48'));
for(const lang of ['en','pa']){
 assert(bfc.sections[5].detailed[0].text[lang].includes('\u0a28\u0a3e\u0a09 \u0a35\u0a38\u0a48'));
 assert(!bfc.sections[5].detailed[0].text[lang].includes('\u0a28\u0a3e\u0a2e\u0a41 \u0a35\u0a38\u0a48'));
}
const lines=['# Siree Raag \u2014 provider groups 101\u2013108','','Original bilingual teaching draft for independent review. English and Punjabi; Simple, Detailed and Deep Study.','','All formal review gates remain PENDING. Publication is disallowed. Reflections are separate educational prompts, not scripture.','','Scope: 8 complete Mahalla 1 / NANK provider groups; 214 unchanged original rows; 71 sections; 213 bilingual paragraph pairs; 16 word notes; 8 separate bilingual reflections.','','Current revision: continuation R1. The author response preserves every before/after change and source-reading limit. Hashes below are author-generated identifiers; structural checks and actual model-review scope are recorded separately.',''];
for(const {d,rel,raw} of drafts){
 lines.push('## '+d.identity.unitId+' \u2014 '+d.title.en,'',d.title.pa,'','Canonical draft: '+rel,'Canonical SHA-256: '+sha(raw),'Pinned original unit SHA-256: '+d.identity.unitSha256,'');
 for(const s of d.sections){
  lines.push('### '+s.id+' \u2014 '+s.title.en,'',s.title.pa,'','#### Pinned original rows','');
  for(const lid of s.lineIds){const r=d.original.lines.find(x=>x.id===lid);lines.push('- **'+r.id+' \u00b7 Ang '+r.page+', line '+r.printedLine+':** '+r.text);}
  lines.push('');
  for(const level of ['simple','detailed','deep']){
   lines.push('#### '+(level==='deep'?'Deep Study':level[0].toUpperCase()+level.slice(1)),'');
   for(const p of s[level])lines.push('**English**','',p.text.en,'','**\u0a2a\u0a70\u0a1c\u0a3e\u0a2c\u0a40**','',p.text.pa,'','Rows: '+p.lineIds.join(', ')+'. Sources: '+p.sourceIds.join(', ')+'.','');
  }
 }
 lines.push('### Word notes','');
 for(const n of d.wordNotes)lines.push('- **'+n.term+' \u00b7 '+n.lineId+'**','',n.meaning.en,'',n.meaning.pa,'','Sources: '+n.sourceIds.join(', ')+'.','');
 lines.push('### Separate reflection','',d.reflection.en,'',d.reflection.pa,'','### Source declarations','');
 for(const s of d.sources)lines.push('- **'+s.id+': '+s.label+'**','  Kind: '+s.kind,'  '+s.url,'  Locator: '+s.locator,'  Inspection: '+s.inspection+'; '+(s.inspectedAt??'pinned source binding'),'');
}
const manuscript=lines.join('\n').replace(/\n+$/u,'')+'\n';
const seen={en:new Set(),pa:new Set()};let strings=0,rows=0,sources=0,titles=0;
for(const {d,raw} of drafts){
 assert(manuscript.includes('Canonical SHA-256: '+sha(raw)));
 for(const title of [d.title,...d.sections.map(s=>s.title)])for(const t of Object.values(title)){assert(manuscript.includes(t));titles++;}
 for(const s of d.sources){assert(manuscript.includes('- **'+s.id+': '+s.label+'**\n  Kind: '+s.kind+'\n  '+s.url+'\n  Locator: '+s.locator+'\n  Inspection: '+s.inspection+'; '+(s.inspectedAt??'pinned source binding')));sources++;}
 for(const s of d.sections)for(const level of ['simple','detailed','deep'])for(const p of s[level]){
  for(const lang of ['en','pa']){const t=p.text[lang];assert(manuscript.includes(t));assert(!seen[lang].has(t));seen[lang].add(t);strings++;}
  assert(manuscript.includes('Rows: '+p.lineIds.join(', ')+'. Sources: '+p.sourceIds.join(', ')+'.'));
 }
 for(const n of d.wordNotes){assert(d.original.lines.find(r=>r.id===n.lineId).text.includes(n.term));for(const t of Object.values(n.meaning)){assert(manuscript.includes(t));strings++;}}
 for(const t of Object.values(d.reflection)){assert(manuscript.includes(t));strings++;}
 for(const r of d.original.lines){assert(manuscript.includes(r.text));rows++;}
}
assert.equal(strings,474);assert.equal(rows,214);assert.equal(sources,16);assert.equal(titles,158);
const timestamp=new Date().toISOString();
const records=[];
for(const [page,scope] of [[53,input.sourceScopes.G6Z],[54,input.sourceScopes['9BG']],[55,input.sourceScopes.BFC],[56,input.sourceScopes['22S']],[57,input.sourceScopes.K4B],[58,input.sourceScopes['3Q1']]]){
 const filename='darpan-'+String(page).padStart(4,'0')+'.txt',p=path.join(project,'review-sources',filename),b=await fs.readFile(p);
 records.push({page,url:'https://gurugranthdarpan.net/'+String(page).padStart(4,'0')+'.html',localTextPath:p,textSha256:sha(b),textBytes:b.length,inspectedAt:input.inspectedAt,scope,limits:'Cached extracted text read; no fresh URL retrieval or HTML-markup review claimed.'});
}
const files=drafts.map(x=>({id:x.id,path:x.rel,beforeSha256:sha(x.old),sha256:sha(x.raw),bytes:x.raw.length,changed:x.changed,validation:x.validation}));
const manuscriptInfo={path:'review/sggs-sireeraag-101-108.md',beforeSha256:sha(oldManuscript),sha256:sha(manuscript),bytes:Buffer.byteLength(manuscript),lines:manuscript.split('\n').length-1};
const verification={strictValidDrafts:8,unchangedPinnedOriginalsAndIdentities:8,originalRows:rows,teachingNoteReflectionStrings:strings,titleStrings:titles,sourceRecords:sources,allCurrentCanonicalHashHeaders:true,fullCanonicalManuscriptParity:true,inlineCitationNauVasaiMatchesPinnedRow0365:true,wordNoteAnchorsExact:true,duplicateTeachingParagraphs:0};
const response={schema:'glp.authoring.claude-review-response.v1',cohort:'Siree Raag101\u2013108',revision:'CONTINUATION_R1',author:input.author,recordedAt:timestamp,inputReview:{path:'review/claude-sireeraag-101-108-result.json',sha256:sha(initialReviewBytes),modelReview:true,status:'ACTUAL_INITIAL_REVIEW_NOT_APPROVAL'},scope:{changedCanonicalFields:input.changes.length,changedProseStrings:input.changes.filter(x=>x.pointer.startsWith('/sections')).length,changedDrafts:files.filter(x=>x.changed).length,unchangedDrafts:files.filter(x=>!x.changed).length},sourceReinspections:records,findingDispositions:input.findingDispositions,qualifiedQuestions:input.preservedQuestions,changes:input.changes,files,manuscript:manuscriptInfo,verification,actualFocusedModelRecheck:{status:'BLOCKED_QUOTA',attemptedByThisLane:false,reason:'Root reported actual Claude CLI weekly quota HTTP429 from another lane during this session and instructed no retry. No date or successful follow-up is invented.'},review:drafts[0].d.review,publicationAllowed:false,limits:input.limits};
const pack=['# Siree Raag101\u2013108 continuation R1 revision pack','','This is an author correction, not an independent review. All formal gates remain PENDING and publicationAllowed=false. Actual focused Claude recheck is BLOCKED_QUOTA and was not attempted by this lane.',''];
for(const [i,c]of input.changes.entries())pack.push('## '+(i+1)+' '+c.finding+' '+c.unitId+c.pointer,'','BEFORE',c.before,'','AFTER',c.after,'');
pack.push('## Preserved qualified/editorial questions','',...input.preservedQuestions.map(x=>'- '+x),'','## Exact source reinspection scopes','',json(records));
const parity={schema:'glp.manuscript-parity.v1',recordedAt:timestamp,status:'EXACT_CURRENT_DRAFT_TEXT_AND_METADATA_PARITY',cohort:'sggs-sireeraag-101-108',revision:'CONTINUATION_R1',manuscript:manuscriptInfo,canonicalFiles:files,...verification,allFormalGates:'PENDING',publicationAllowed:false,limits:'Author-run mechanical evidence only; not independent, qualified, rights or publication approval.'};
const outputs=[
 ...drafts.filter(x=>x.changed).map(x=>[x.rel,x.raw]),
 ['review/sggs-sireeraag-101-108.md',manuscript],
 [responsePath,json(response)],
 ['review/'+stem+'-revision-pack.txt',pack.join('\n').replace(/\n+$/,'')+'\n'],
 ['review/sggs-sireeraag-101-108-continuation-r1-manuscript-parity.json',json(parity)],
 ['review/sggs-sireeraag-101-108-continuation-r1-validation.json',json({schema:'glp.cohort-validation.v1',recordedAt:timestamp,cohort:'sggs-sireeraag-101-108',status:'8_OF_8_STRUCTURALLY_VALID_DRAFT_ONLY',files,verification,allFormalGates:'PENDING',publicationAllowed:false})]
];
for(const [rel]of outputs.filter(([rel])=>rel.includes('continuation-r1')))await assertAbsent(rel);
for(const [rel,bytes]of [['review/claude-sireeraag-101-108-result.json',initialReviewBytes],['review/claude-sireeraag-101-108-findings.md',initialReview.result.replace(/\n+$/,'')+'\n']]){
 try{const existing=await read(rel);assert.equal(sha(existing),sha(bytes),'Existing actual report differs '+rel);}
 catch(e){if(e.code!=='ENOENT')throw e;outputs.push([rel,bytes]);}
}
for(const [rel,bytes] of outputs)await fs.writeFile(path.join(base,rel),bytes);
for(const x of originalReceipt.protectedFiles)assert.equal(sha(await fs.readFile(path.join(root,x.path))),x.sha256,'Protected input after writes '+x.path);
console.log(json({status:'AUTHOR_CORRECTIONS_VALIDATED_ACTUAL_RECHECK_BLOCKED_QUOTA',fields:input.changes.length,files,manuscript:manuscriptInfo,verification,outputs:outputs.map(x=>x[0])}));
