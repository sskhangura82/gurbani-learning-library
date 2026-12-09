// Bounded, guarded, idempotent evidence binding after the actual R2 precision review.
// Four LEZ metadata fields only. No new scan reading, teaching change, approval or admission.
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {authoringTemplate,validateDraft} from '../../../../../tools/full-granth-lesson-intake.mjs';

const base=new URL('../',import.meta.url);
const inputPath='research/dasam-akal-ustat-91-160-evidence-binding-inputs.json';
const inputRaw=await fs.readFile(new URL(inputPath,base));
const inputs=JSON.parse(inputRaw);
const sha=x=>createHash('sha256').update(x).digest('hex');
const json=x=>JSON.stringify(x,null,2)+'\n';
const paths={response:'review/claude-akal-ustat-91-160-evidence-binding-author-response.json',pack:'review/claude-akal-ustat-91-160-evidence-binding-pack.txt',validation:'review/dasam-akal-ustat-91-160-evidence-binding-validation.json',parity:'review/dasam-akal-ustat-91-160-evidence-binding-manuscript-parity.json',manuscript:'review/dasam-akal-ustat-91-160.md'};
const inspectedAt='2026-11-29T23:22:10.611Z';
assert.equal(inputs.historicalR2Inspection.completedAt,inspectedAt);
assert.equal(inputs.reviewedManuscript.sha256,'454f5315952971ee83f0ec2633f9b96dcde23d839aefb1324c919f376a57d7c6');
assert.equal(inputs.allowedFields.length,4);
const set=(obj,pointer,value)=>{const keys=pointer.slice(1).split('/');const last=keys.pop();let target=obj;for(const key of keys)target=target[key];target[last]=structuredClone(value);};
const get=(obj,pointer)=>pointer.slice(1).split('/').reduce((o,k)=>o[k],obj);
const preserved=[...inputs.historicalEvidence,...inputs.frozenSireeraag101to108];
async function verifyPreserved(){for(const f of preserved)assert.equal(sha(await fs.readFile(new URL(f.path,base))),f.sha256,'Protected evidence changed: '+f.path);}
await verifyPreserved();
const reinspection=JSON.parse(await fs.readFile(new URL(inputs.historicalR2Inspection.path,base)));
assert.equal(reinspection.completedAt,inspectedAt);
for(const historical of inputs.historicalR2Inspection.records){
 const actual=reinspection.records.find(r=>r.author==='Harbans Singh'&&r.pdfPage===historical.pdfPage);
 assert.deepEqual(actual,historical,'Historical R2 record mismatch');
 assert.equal(actual.inspectedAt,inspectedAt);
}
assert.deepEqual(inputs.historicalR2Inspection.records.map(r=>r.pdfPage),[83,84,91]);
const suffix98=` Historical bounded R2 rereading already recorded: Harbans Singh PDF pages 83–84 (printed pages 78–79), specifically chhand 98 and its continuation for the historical-response correction, completed ${inspectedAt}; see research/dasam-akal-ustat-91-160-r2-source-reinspection.json. This evidence-binding amendment reports that earlier inspection and does not claim a new scan reading. The inspectedAt field retains the earlier complete-range R1 inspection time.`;
const suffix115=` Historical bounded R2 rereading already recorded: Harbans Singh PDF page 91 (printed page 86), specifically the chhand 115 disease-removal comparison cited in chhand 110 Deep Study and its word note, completed ${inspectedAt}; see research/dasam-akal-ustat-91-160-r2-source-reinspection.json. This evidence-binding amendment reports that earlier inspection and does not claim a new scan reading. The inspectedAt field retains the earlier complete-range R1 inspection time.`;
const changes=inputs.allowedFields.map(f=>({id:'LEZ',pointer:f.pointer,before:f.before,after:Array.isArray(f.before)?[...f.before,'h-111-115']:f.before+(f.pointer==='/sources/2/locator'?suffix98:suffix115),finding:f.pointer==='/sources/2/locator'?'I-2':'I-1'}));
const entries=[];
for(const f of inputs.canonicalBefore){
 const currentRaw=await fs.readFile(new URL(f.path,base)),current=JSON.parse(currentRaw),before=structuredClone(current);
 if(f.id==='LEZ')for(const c of changes)set(before,c.pointer,c.before);
 const beforeRaw=json(before);assert.equal(sha(beforeRaw),f.beforeRawSha256,'Unexpected canonical content outside the four fields: '+f.id);
 const d=structuredClone(before);
 if(f.id==='LEZ'){
  assert.equal(d.sections[20].id,'chhand-110');assert.equal(d.wordNotes[11].term,'ਰੋਗ ਰਹਿਤਾ');
  assert.equal(d.sources[2].id,'h-96-100');assert.equal(d.sources[5].id,'h-111-115');
  for(const c of changes){assert.deepEqual(get(d,c.pointer),c.before);set(d,c.pointer,c.after);}
  const reverted=structuredClone(d);for(const c of changes)set(reverted,c.pointer,c.before);assert.deepEqual(reverted,before);
 }
 const raw=json(d),currentHash=sha(currentRaw);
 assert([f.beforeRawSha256,sha(raw)].includes(currentHash),'Unexpected current raw bytes: '+f.id);
 if(f.id!=='LEZ')assert.equal(sha(raw),f.beforeRawSha256,f.id+' must remain byte-identical');
 for(const key of ['schema','status','publicationAllowed','identity','original','title','author','reflection','review','rights'])assert.deepEqual(d[key],before[key],key+' changed');
 for(let i=0;i<d.sources.length;i++){const a={...d.sources[i]},b={...before.sources[i]};delete a.locator;delete b.locator;assert.deepEqual(a,b,'Source identity or inspection time changed');}
 assert(Object.values(d.review).every(x=>x==='PENDING'));assert.equal(d.publicationAllowed,false);
 const fresh=await authoringTemplate('dasam',f.id);assert.deepEqual(d.original,fresh.original);assert.deepEqual(d.identity,fresh.identity);
 const validation=await validateDraft(d);
 entries.push({id:f.id,d,raw,before,beforeRaw,path:f.path,currentRaw,currentHash,validation});
}

function render(entries){
let m = '# Akal Ustat — Chhands 91–160\n\n'
  + 'Original English and Punjabi teaching at Simple, Detailed and Deep levels. '
  + 'This is an AI-assisted review manuscript, separate from Gurbani. '
  + 'Independent editorial, qualified Gurbani and qualified Punjabi review remain PENDING; publication is disallowed.\n\n'
  + 'The three complete provider groups preserve 283 source rows, including three headings. '
  + 'Simple gives a passage-specific overview. Detailed follows every source row and its substantive clauses. '
  + 'Deep examines the argument, imagery, source interpretation and relevant alternatives. '
  + 'Source choices are attributed; paragraph references and exact original identities are also retained in the canonical JSON drafts.\n\n';
for (const {id,d,raw} of entries) {
  m += `## ${id} — ${d.title.en}\n\n${d.title.pa}\n\n`
    + `Canonical draft SHA-256: \`${sha(JSON.stringify(d))}\`\n\n`
    + `Original unit SHA-256: \`${d.identity.unitSha256}\`\n\n`
    + `Author: ${d.author.name}\n\n### Original Gurbani\n\n`;
  for (const row of d.original.lines) {
    m += `**${row.id} · source order ${row.order} · provider page ${row.page}**\n\n${row.text}\n\n`;
  }
  for (const s of d.sections) {
    m += `### ${s.title.en}\n\n${s.title.pa}\n\n`;
    for (const [level,label] of [['simple','Simple'],['detailed','Detailed'],['deep','Deep Study']]) {
      m += `#### ${label}\n\n`;
      for (const p of s[level]) {
        m += `${p.text.en}\n\n${p.text.pa}\n\n`
          + `*Source rows: ${p.lineIds.join(', ')}. References: ${p.sourceIds.join(', ')}.*\n\n`;
      }
    }
  }
  m += '### Word notes\n\n';
  for (const w of d.wordNotes) {
    m += `#### ${w.term} — row ${w.lineId}\n\n${w.meaning.en}\n\n${w.meaning.pa}\n\n`
      + `*References: ${w.sourceIds.join(', ')}.*\n\n`;
  }
  m += `### Reflection — educational prompt, separate from scripture\n\n${d.reflection.en}\n\n${d.reflection.pa}\n\n`
    + '### Sources and inspection declarations\n\n';
  for (const s of d.sources) {
    m += `- **${s.id}**: [${s.label}](${s.url}). ${s.locator} `
      + `Inspection: ${s.inspection}${s.inspectedAt ? ' at '+s.inspectedAt : ''}.\n`;
  }
  m += '\n';
}
m = m.trimEnd() + '\n';
return m;
}

const beforeEntries=entries.map(e=>({...e,d:e.before,raw:e.beforeRaw}));
const beforeManuscript=render(beforeEntries);assert.equal(sha(beforeManuscript),inputs.reviewedManuscript.sha256,'Historical renderer parity');
const manuscript=render(entries),oldManuscript=await fs.readFile(new URL(paths.manuscript,base));
assert([inputs.reviewedManuscript.sha256,sha(manuscript)].includes(sha(oldManuscript)),'Unexpected current manuscript');
const prose=d=>({title:d.title,author:d.author,sections:d.sections.map(s=>({id:s.id,title:s.title,simple:s.simple.map(p=>p.text),detailed:s.detailed.map(p=>p.text),deep:s.deep.map(p=>p.text)})),wordNotes:d.wordNotes.map(w=>({lineId:w.lineId,term:w.term,meaning:w.meaning})),reflection:d.reflection});
const pairCounts=new Map();let rows=0,paragraphs=0,notes=0,titleStrings=0,sourceRecords=0;
const requiredPair=(en,pa)=>{const p=`${en}\n\n${pa}`;pairCounts.set(p,(pairCounts.get(p)??0)+1);};
for(const e of entries){const d=e.d;
 assert.deepEqual(prose(d),prose(e.before),'Authored prose changed');
 assert(manuscript.includes(`Canonical draft SHA-256: \`${sha(JSON.stringify(d))}\``),'Canonical normalized header');
 assert(manuscript.includes(`Original unit SHA-256: \`${d.identity.unitSha256}\``));
 assert(manuscript.includes(`Author: ${d.author.name}`));
 for(const title of [d.title,...d.sections.map(s=>s.title)])for(const t of Object.values(title)){assert(manuscript.includes(t));titleStrings++;}
 for(const r of d.original.lines){assert(manuscript.includes(`**${r.id} · source order ${r.order} · provider page ${r.page}**\n\n${r.text}\n\n`));rows++;}
 for(const s of d.sections)for(const level of ['simple','detailed','deep'])for(const p of s[level]){requiredPair(p.text.en,p.text.pa);assert(manuscript.includes(`${p.text.en}\n\n${p.text.pa}\n\n*Source rows: ${p.lineIds.join(', ')}. References: ${p.sourceIds.join(', ')}.*`));paragraphs++;}
 for(const w of d.wordNotes){requiredPair(w.meaning.en,w.meaning.pa);assert(manuscript.includes(`#### ${w.term} — row ${w.lineId}\n\n${w.meaning.en}\n\n${w.meaning.pa}\n\n*References: ${w.sourceIds.join(', ')}.*`));notes++;}
 requiredPair(d.reflection.en,d.reflection.pa);
 for(const s of d.sources){assert(manuscript.includes(`- **${s.id}**: [${s.label}](${s.url}). ${s.locator} Inspection: ${s.inspection}${s.inspectedAt?' at '+s.inspectedAt:''}.`));sourceRecords++;}
}
for(const [pair,count] of pairCounts)assert(manuscript.split(pair).length-1>=count,'Bilingual pair multiplicity');
assert.equal(rows,283);assert.equal(paragraphs,289);assert.equal(notes,50);assert.equal(titleStrings,152);assert.equal(sourceRecords,30);
assert(!manuscript.endsWith('\n\n'));assert.equal(manuscript.split('\n').length-1,4100);
const files=entries.map(e=>({id:e.id,path:e.path,beforeRawSha256:sha(e.beforeRaw),afterRawSha256:sha(e.raw),beforeNormalizedSha256:sha(JSON.stringify(e.before)),afterNormalizedSha256:sha(JSON.stringify(e.d)),beforeBytes:Buffer.byteLength(e.beforeRaw),afterBytes:Buffer.byteLength(e.raw),changed:e.beforeRaw!==e.raw,proseBeforeSha256:sha(JSON.stringify(prose(e.before))),proseAfterSha256:sha(JSON.stringify(prose(e.d))),proseUnchanged:true,originalAndIdentityUnchanged:true}));
const validation={schema:'glp.authoring.cohort-validation.v1',amendment:'EVIDENCE_BINDING_AFTER_R2_PRECISION_REVIEW',evidenceSnapshotAt:inputs.recordedAt,status:'ALL_THREE_STRUCTURALLY_VALID_DRAFT_ONLY',results:entries.map(e=>({...e.validation,rawBytes:Buffer.byteLength(e.raw),rawSha256:sha(e.raw),originalObjectAndIdentityEqualVerifiedTemplate:true,bilingualParagraphs:e.d.sections.reduce((n,s)=>n+s.simple.length+s.detailed.length+s.deep.length,0),wordNotes:e.d.wordNotes.length,sourceReferences:e.d.sources.length})),totalSourceRows:rows,totalSections:73,totalBilingualParagraphs:paragraphs,totalWordNotes:notes,publicationAllowed:false,limits:'Strict source identity, structure and language/depth checks only. No new semantic, doctrinal, Punjabi, rights or publication approval. All gates remain PENDING.'};
const parity={schema:'glp.manuscript-parity.v1',amendment:'EVIDENCE_BINDING_AFTER_R2_PRECISION_REVIEW',evidenceSnapshotAt:inputs.recordedAt,status:'EXACT_CURRENT_DRAFT_TEXT_AND_METADATA_PARITY',sourceRows:rows,sections:73,bilingualParagraphs:paragraphs,teachingLanguageParagraphs:paragraphs*2,wordNotes:notes,reflections:3,teachingNoteReflectionStrings:paragraphs*2+notes*2+6,titleStrings,sourceRecords,bytes:Buffer.byteLength(manuscript),sha256:sha(manuscript),path:paths.manuscript,canonicalHashEncoding:'SHA-256 of UTF-8 JSON.stringify(parsed draft), distinct from raw file bytes; preserved existing manuscript convention',canonicalFiles:files,authoredProseUnchangedFromReviewedSnapshot:true,paragraphAndWordNoteReferencesChecked:true,sourceLocatorsAndInspectionTimesChecked:true,allFormalGates:'PENDING',publicationAllowed:false,limits:'Structural parity and preservation only. The actual Claude precision report reviewed the earlier manuscript snapshot; no Claude review of these amended metadata bytes is claimed.'};
const packLines=['# Akal Ustat 91–160 — evidence-binding amendment','','Scope: I-1 and I-2 only. Four LEZ metadata fields. Teaching, word-note meanings, reflections, original text, titles, identity, rights and gates are unchanged.','',`Evidence snapshot: ${inputs.recordedAt}`,`Historical R2 inspection: ${inspectedAt} (existing record; no new scan reading)`,`Reviewed manuscript SHA-256: ${inputs.reviewedManuscript.sha256}`,`Amended manuscript SHA-256: ${sha(manuscript)}`,'','The actual Claude precision review covered the earlier snapshot and targeted manuscript ranges. Its source-fidelity assessment concerns the unchanged reviewed prose, not the post-edit metadata bytes.',''];
for(const [i,c] of changes.entries())packLines.push(`## Change ${i+1} — ${c.finding} — LEZ${c.pointer}`,'','BEFORE',typeof c.before==='string'?c.before:JSON.stringify(c.before),'','AFTER',typeof c.after==='string'?c.after:JSON.stringify(c.after),'');
packLines.push('## Verification','','3/3 strict drafts; 283 exact original rows; 73 sections; 289 bilingual teaching paragraphs; 50 word notes; 3 reflections. Exact manuscript pair/reference/locator/header parity. All authored prose unchanged. GAU and TKA byte-identical.','All existing R1/R2 receipts, responses, packs, source records, validations and handoffs preserved by hash. Siree Raag 101–108 remains frozen.','All formal gates PENDING; publicationAllowed false.','');
const pack=packLines.join('\n').replace(/\n+$/u,'')+'\n';
const outputRecord=(path,raw)=>({path,sha256:sha(raw),bytes:Buffer.byteLength(raw),lines:raw.split('\n').length-1});
const response={schema:'glp.evidence-binding-author-response.v1',cohort:'dasam-akal-ustat-91-160',amendment:'EVIDENCE_BINDING_AFTER_R2_PRECISION_REVIEW',author:'ChatGPT',evidenceSnapshotAt:inputs.recordedAt,baselineCommit:inputs.baselineCommit,status:'BOUNDED_METADATA_BINDINGS_COMPLETED_NO_NEW_PROSE_REVIEW_CLAIM',precisionReview:{...inputs.precisionReview,reviewedManuscript:inputs.reviewedManuscript,readThisTask:'Complete report read to EOF, including disclosed coverage and limits.',coverage:'Actual Claude bounded R2 precision review: all fourteen prior changed fields, twelve source images and approximately 900 of 4100 manuscript lines. The reviewer explicitly did not verify hashes, canonical JSON equality or timestamps.',reviewedProseUnchanged:true,postEditMetadataBytesReviewedByClaude:false},findings:[{id:'I-1',status:'EVIDENCE_BINDING_COMPLETED',disposition:'Appended existing h-111-115 source ID to LEZ chhand 110 Deep and word note 11. Added the existing historical R2 chhand 115 comparison inspection to that source locator. No prose change.',pointers:['/sections/20/deep/0/sourceIds','/wordNotes/11/sourceIds','/sources/5/locator']},{id:'I-2',status:'EVIDENCE_BINDING_COMPLETED',disposition:'Added the existing historical R2 Harbans PDF 83–84 inspection for chhand 98 to h-96-100’s locator. Its original inspectedAt remains the complete-range R1 time.',pointers:['/sources/2/locator']}],changes,historicalR2Inspection:{...inputs.historicalR2Inspection,newScanInspectionPerformed:false,method:'Read and bound the existing R2 inspection record to the canonical references and locators; no new visual reading of scans is claimed.'},files,manuscript:{path:paths.manuscript,beforeSha256:inputs.reviewedManuscript.sha256,afterSha256:sha(manuscript),beforeBytes:inputs.reviewedManuscript.bytes,afterBytes:Buffer.byteLength(manuscript),lines:4100,exactlyOneFinalNewline:true,canonicalNormalizedHeaderUpdated:true,authoredProseUnchanged:true},artifacts:[outputRecord(paths.validation,json(validation)),outputRecord(paths.parity,json(parity)),outputRecord(paths.pack,pack)],inputs:{path:inputPath,sha256:sha(inputRaw)},script:{path:'research/rebind-akal-91-160-evidence.mjs',sha256:sha(await fs.readFile(new URL('research/rebind-akal-91-160-evidence.mjs',base)))},historicalEvidencePreserved:inputs.historicalEvidence,frozenSireeraag101to108:inputs.frozenSireeraag101to108,verification:{strictIntake:'3/3 STRUCTURALLY_VALID_DRAFT_ONLY',changedDrafts:1,changedFields:4,changedSourceIdArrays:2,changedSourceLocators:2,authoredProseFieldsChanged:0,originalRowsPreserved:rows,teachingNoteReflectionStrings:684,titleStrings,sourceRecords,allOtherCanonicalFieldsUnchanged:true,GAUAndTKAByteIdentical:true,existingInspectionTimestampsUnchanged:true,firstR1AndR2EvidencePreserved:true,globalRegistersOrManifestsEdited:false},review:{independentEditorial:'PENDING',qualifiedGurbani:'PENDING',qualifiedPunjabi:'PENDING'},publicationAllowed:false,limits:['This is an evidence-binding amendment, not a new interpretation or an additional scan inspection.','The historical R2 reading time is reported from its existing record and is not backfilled as this task’s inspection time.','The actual precision review applies to the pre-amendment snapshot and its disclosed coverage. New metadata bytes have not been reviewed by Claude.','Qualified residual questions remain for the named qualified gates. No optional style or prose cycle was undertaken.','No admissions, publication, commits, global registers or manifests are changed.']};
const outputs=[...entries.filter(e=>e.id==='LEZ').map(e=>({path:e.path,raw:e.raw,beforeSha256:sha(e.beforeRaw)})),{path:paths.manuscript,raw:manuscript,beforeSha256:inputs.reviewedManuscript.sha256},{path:paths.validation,raw:json(validation)},{path:paths.parity,raw:json(parity)},{path:paths.pack,raw:pack},{path:paths.response,raw:json(response)}];
for(const o of outputs){try{const b=await fs.readFile(new URL(o.path,base));assert([sha(o.raw),o.beforeSha256].filter(Boolean).includes(sha(b)),'Refusing unexpected output overwrite: '+o.path);}catch(e){if(e.code!=='ENOENT')throw e;assert(!o.beforeSha256,'Missing existing target: '+o.path);}}
let changedOutputs=0;
for(const o of outputs){let current;try{current=await fs.readFile(new URL(o.path,base));}catch(e){if(e.code!=='ENOENT')throw e;}if(current&&sha(current)===sha(o.raw))continue;await fs.writeFile(new URL(o.path,base),o.raw);changedOutputs++;}
await verifyPreserved();
for(const o of outputs)assert.equal(sha(await fs.readFile(new URL(o.path,base))),sha(o.raw));
console.log(JSON.stringify({status:changedOutputs?'APPLIED_FOUR_METADATA_FIELDS':'IDEMPOTENT_ALREADY_APPLIED',changedOutputs,files,manuscript:response.manuscript,validation:response.artifacts[0],parity:response.artifacts[1],pack:response.artifacts[2],response:outputRecord(paths.response,json(response)),historicalFilesPreserved:inputs.historicalEvidence.length,frozenSireeraagFiles:inputs.frozenSireeraag101to108.length,allFormalGates:'PENDING',publicationAllowed:false},null,2));
