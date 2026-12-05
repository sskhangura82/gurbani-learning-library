// Builds this cohort only. Refuses to replace canonical drafts or review evidence.
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {authoringTemplate,validateDraft} from '../../../../../tools/full-granth-lesson-intake.mjs';
import {lessons} from './content-sireeraag-29-40.mjs';

const root=fileURLToPath(new URL('../../../../../',import.meta.url));
const base='evidence/full-granth/authoring/wave-20261129-02';
const folder=path.join(root,base);
const ids='FKC AD1 A4F GKL 63C TUL 2Z3 NFW 3HE LEC 32L 1V7'.split(' ');
const sha=x=>createHash('sha256').update(x).digest('hex');
const json=x=>JSON.stringify(x,null,2)+'\n';
const pair=x=>({en:x[0],pa:x[1]});
const inspections=JSON.parse(await fs.readFile(new URL('./sggs-sireeraag-29-40-sources.json',import.meta.url)));
assert.equal(lessons.length,12);assert.equal(new Set(lessons.map(x=>x.id)).size,12);
assert.deepEqual([...lessons.map(x=>x.id)].sort(),[...ids].sort());
const protectedExpected={
 'evidence/full-granth/authoring/wave-20261129/manifest.json':'cbacd8ebe5c664d7de907c0580af90c954cf390210423ba6d1c062def2502523',
 'evidence/full-granth/authoring/wave-20261129/README.md':'818f6dedd9afdca94fc66fe91c7a094e1d960afc859592f3e6d57787f812e461',
 'collections/learning/catalog.json':'e23da502bd085488dba111185dcbdd35cc60fc78a830672fec6cc75bf1479307',
 'content-intake/full-granth/batches.json':'85c08d48c537323a9c0ed5ced48baf7f46236538fd438dabba59e26abe6dab48',
 'content-intake/full-granth/alignments.json':'96e847681c358ded776cd225d3b9ad76b45a5fec09d33201acf5ecfe416cf236'
};
for(const [p,h] of Object.entries(protectedExpected))assert.equal(sha(await fs.readFile(path.join(root,p))),h,p+' changed');
const batches=JSON.parse(await fs.readFile(path.join(root,'content-intake/full-granth/batches.json'))).batches;
const alignment=JSON.parse(await fs.readFile(path.join(root,'content-intake/full-granth/alignments.json')));
const companions=alignment.matches.filter(x=>x.collectionId==='sggs'&&ids.includes(x.groupId));
assert.equal(companions.length,0,'An existing companion requires explicit comparison before adaptation');
const drafts=[],files=[];
for(const id of ids){
 const lesson=lessons.find(x=>x.id===id);
 const d=await authoringTemplate('sggs',id);
 assert.equal(d.original.sectionOrder,29+ids.indexOf(id));
 const inspection=inspections.records.find(x=>x.page===lesson.page);
 assert(inspection,id+' commentary source');
 d.title=pair(lesson.title);
 d.author={name:'ChatGPT — original bilingual teaching; independent model and qualified review pending',method:'ORIGINAL_SOURCE_GROUNDED_EXPLANATION'};
 const sourceId='darpan-'+lesson.page;
 d.sources.push({id:sourceId,kind:'COMMENTARY',label:'Professor Sahib Singh, Sri Guru Granth Darpan; Punjabi commentary, attributed lexical and interpretive checks',url:inspection.url,locator:lesson.locator+' Complete page text directly inspected; source retrieval hashes and exact inspection scope are recorded in research/sggs-sireeraag-29-40-sources.json. Main teaching is original close reading of the pinned Gurbani.',inspection:'AUTHOR_REPORTS_INSPECTED',inspectedAt:inspection.inspectedAt});
 if(lesson.comparison){
  for(const [author,sid] of [['Bhai Manmohan Singh','manmohan-25'],['Dr. Sant Singh Khalsa','sant-singh-khalsa-25']]){
   const x=inspections.records.find(x=>x.author===author);
   d.sources.push({id:sid,kind:'COMMENTARY',label:author+'; English translation mediated through SriGranth.org, translator selector directly checked',url:x.url,locator:x.scope+' Named alternatives are paraphrased briefly, not copied as the lesson. The raw HTML hash and selected-option witness are in research/sggs-sireeraag-29-40-sources.json.',inspection:'AUTHOR_REPORTS_INSPECTED',inspectedAt:x.inspectedAt});
  }
 }
 const allIndices=lesson.sections.flatMap(s=>Array.from({length:s.to-s.from+1},(_,i)=>s.from+i));
 assert.deepEqual(allIndices,d.original.lines.map((_,i)=>i),id+' complete ordered ranges');
 d.sections=lesson.sections.map(s=>{
  const lineIds=d.original.lines.slice(s.from,s.to+1).map(x=>x.id);
  const section={id:s.id,title:s.title,lineIds};
  for(const level of ['simple','detailed','deep']){
   assert.equal(s[level].length,2,id+' '+s.id+' '+level);
   const sourceIds=['original',sourceId];
   if(lesson.comparison&&level==='deep'&&['stanza-1','stanza-2'].includes(s.id))sourceIds.push('manmohan-25','sant-singh-khalsa-25');
   section[level]=[{text:pair(s[level]),lineIds:[...lineIds],sourceIds}];
  }
  return section;
 });
 d.wordNotes=lesson.notes.map(n=>({lineId:d.original.lines[n.row].id,term:n.term,meaning:n.meaning,sourceIds:lesson.comparison&&n.term==='ਅਛਲ'?['original',sourceId,'manmohan-25','sant-singh-khalsa-25']:['original',sourceId]}));
 d.reflection=pair(lesson.reflection);
 const validation=await validateDraft(d);
 const raw=json(d),rel=`drafts/sggs/${id}.json`;
 const memberships=batches.filter(x=>x.collectionId==='sggs'&&x.groupIds.includes(id)).map(x=>x.id);
 assert.equal(memberships.length,1);
 files.push({id,file:rel,sha256:sha(raw),bytes:Buffer.byteLength(raw),identity:d.identity,sectionOrder:d.original.sectionOrder,originalPages:[...new Set(d.original.lines.map(x=>x.page))],originalRows:d.original.lines.length,sections:d.sections.length,bilingualParagraphPairs:d.sections.length*3,wordNotes:d.wordNotes.length,batchIds:memberships,authorship:'NEW_ORIGINAL_ENGLISH_AND_PUNJABI_NO_COMPANION_ADAPTATION',validation});
 drafts.push({d,raw,rel});
}
const counts={groups:drafts.length,originalRows:files.reduce((n,x)=>n+x.originalRows,0),sections:files.reduce((n,x)=>n+x.sections,0),bilingualParagraphPairs:files.reduce((n,x)=>n+x.bilingualParagraphPairs,0),wordNotes:files.reduce((n,x)=>n+x.wordNotes,0)};
assert.equal(counts.originalRows,210);assert.equal(counts.sections,63);assert.equal(counts.bilingualParagraphPairs,189);assert.equal(counts.wordNotes,24);
const lines=['# Siree Raag — provider groups 29–40','','Original bilingual teaching draft for independent review. English and Punjabi; Simple, Detailed and Deep Study.','','All formal review gates remain PENDING. Publication is disallowed. Reflections are separate educational prompts, not scripture.','',`Scope: ${counts.groups} complete provider groups; ${counts.originalRows} unchanged original rows; ${counts.sections} sections; ${counts.bilingualParagraphPairs} bilingual paragraph pairs; ${counts.wordNotes} word notes.`,''];
for(const {d,rel,raw} of drafts){
 lines.push(`## ${d.identity.unitId} — ${d.title.en}`, '',d.title.pa,'',`Canonical draft: ${rel}`,`Canonical SHA-256: ${sha(raw)}`,`Pinned original unit SHA-256: ${d.identity.unitSha256}`,'');
 for(const s of d.sections){
  lines.push(`### ${s.id} — ${s.title.en}`,'',s.title.pa,'','#### Pinned original rows','');
  for(const id of s.lineIds){const row=d.original.lines.find(x=>x.id===id);lines.push(`- **${row.id} · Ang ${row.page}, line ${row.printedLine}:** ${row.text}`);}
  lines.push('');
  for(const level of ['simple','detailed','deep']){
   lines.push(`#### ${level==='deep'?'Deep Study':level[0].toUpperCase()+level.slice(1)}`,'');
   for(const p of s[level])lines.push('**English**', '',p.text.en,'','**ਪੰਜਾਬੀ**','',p.text.pa,'',`Rows: ${p.lineIds.join(', ')}. Sources: ${p.sourceIds.join(', ')}.`,'');
  }
 }
 lines.push('### Word notes','');
 for(const n of d.wordNotes)lines.push(`- **${n.term} · ${n.lineId}**`,'',n.meaning.en,'',n.meaning.pa,'',`Sources: ${n.sourceIds.join(', ')}.`,'');
 lines.push('### Separate reflection','',d.reflection.en,'',d.reflection.pa,'','### Source declarations','');
 for(const s of d.sources)lines.push(`- **${s.id}: ${s.label}**`, `  ${s.url}`,`  Locator: ${s.locator}`,`  Inspection: ${s.inspection}; ${s.inspectedAt??'pinned source binding'}`,'');
}
const manuscript=lines.join('\n').replace(/\n+$/u,'')+'\n';
let checkedStrings=0;const seenEnglish=new Set();
for(const {d} of drafts){
 for(const section of d.sections)for(const level of ['simple','detailed','deep'])for(const p of section[level]){
  assert(!seenEnglish.has(p.text.en),'Repeated English teaching paragraph');seenEnglish.add(p.text.en);
  for(const t of Object.values(p.text)){assert(manuscript.includes(t));checkedStrings++;}
 }
 for(const n of d.wordNotes)for(const t of Object.values(n.meaning)){assert(manuscript.includes(t));checkedStrings++;}
 for(const t of Object.values(d.reflection)){assert(manuscript.includes(t));checkedStrings++;}
 for(const row of d.original.lines)assert(manuscript.includes(row.text));
}
const manuscriptPath='review/sggs-sireeraag-29-40.md';
const receiptPath='research/sggs-sireeraag-29-40-receipt.json';
const batchMembership=batches.filter(x=>x.collectionId==='sggs'&&x.groupIds.some(id=>ids.includes(id))).map(x=>({id:x.id,inventoryGroups:x.groups,inventorySourceRows:x.sourceRows,submittedGroups:x.groupIds.filter(id=>ids.includes(id)),otherInventoryGroups:x.groupIds.filter(id=>!ids.includes(id)),inventoryStatusUnchanged:x.status,scope:'COHORT_SUBMISSION_ONLY_NO_INVENTORY_STATUS_CHANGE'}));
const researchFiles=['research/content-sireeraag-29-40.mjs','research/author-sireeraag-29-40.mjs','research/sggs-sireeraag-29-40-sources.json'];
const researchHashes=[];for(const p of researchFiles){const raw=await fs.readFile(path.join(folder,p));researchHashes.push({path:p,sha256:sha(raw),bytes:raw.length});}
const receipt={schema:'glp.source-grounded-cohort-receipt.v1',cohort:'sggs-sireeraag-29-40',recordedAt:new Date().toISOString(),author:'ChatGPT',status:'COMPLETE_STRUCTURAL_DRAFT_READY_FOR_INDEPENDENT_MODEL_REVIEW',review:{independentEditorial:'PENDING',qualifiedGurbani:'PENDING',qualifiedPunjabi:'PENDING'},publicationAllowed:false,baselineCommit:'1bdef1ef6d0f08b5aed04f15d5818e40802fe4b4',headAtBuild:execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim(),authoringContract:{path:'docs/FULL_GRANTH_AUTHORING_CONTRACT_20261129.md',sha256:sha(await fs.readFile(path.join(root,'docs/FULL_GRANTH_AUTHORING_CONTRACT_20261129.md'))),role:'ChatGPT writes original explanations; Claude performs subsequent independent model review; qualified gates remain separate.'},scope:{collection:'sggs',sectionId:'Y3BC',sectionTitle:'Siree Raag',sectionOrders:[29,40],ids,originalAngRange:[24,29],levels:['simple','detailed','deep'],languages:['en','pa'],completeGroups:true,missingWithinAssignedCohort:[],adaptedPriorTeaching:false,companionAlignmentMatches:companions.length},counts,batchMembership,sourceInspections:inspections.records,sourceInspectionLimits:inspections.limits,authorship:{method:'ORIGINAL_SOURCE_GROUNDED_EXPLANATION',summary:'All English and Punjabi teaching and reflections newly authored from the pinned original passages. Commentary was actually read to check local vocabulary, grammar, progression and interpretation; no modern translation or running commentary was copied as the teaching.',subdivisions:'Complete numbered stanzas and distinct Rahao passages; original headings and invocation remain bound to the opening section. 63C preserves both question and answer Rahao passages.',paragraphDepth:'Simple gives passage-specific orientation; Detailed follows clauses, vocabulary and progression; Deep examines the passage structure, source-specific interpretations and their limits.',notes:'Two brief anchored notes per group; fuller interpretation stays within the teaching.',reflection:'One explicitly separate bilingual educational reflection per group.'},reviewSensitivePoints:[{id:'FKC',points:['ਧਾਣਕ is identified through Darpan’s Sānsī gloss; caste-associated vocabulary remains within the first-person confession, with no judgement of birth/community worth.','Poetic first-person confession is not asserted as historical criminal autobiography.']},{id:'AD1',points:['ਲੇਵੈ ਦੇਵੈ is read with the opening God-given awareness, following Darpan.','The anger question retains conditional grammar and the reciprocal belonging clauses; conduct remains consequential.']},{id:'A4F',points:['ਮੇਉ is fisher/boatman; no named social enemy is supplied.','Metrical spelling note is explained without editing ਮਿਆਨੋੁ/ਜਹਾਨੋੁ/ਪਰਵਾਨੋੁ.']},{id:'GKL',points:['ਰਾਜੁ is the mason/mind in Darpan’s local reading, not political rule.','Seed and fruit retain responsibility alongside the Giver’s sovereignty.']},{id:'63C',points:['ਅਛਲ has a supplied referent: Darpan and Manmohan use Maya/mammon, while Sant Singh Khalsa uses Divine wording. All names and alternatives survive in Punjabi.','ਪੋਥੀ ਪੁਰਾਣ ਕਮਾਈਐ has practice versus reading/recitation emphases; the draft follows Darpan’s practice emphasis and names the alternatives.','Both Rahao passages are separately preserved as question and answer.']},{id:'TUL',points:['The opening invocation is covered at each depth.','Wish-fulfilment language is read through the stanza’s specific instruction to ask for Naam; household non-attachment remains household life.']},{id:'2Z3',points:['The sexual/royal hyperbole targets acquisitive desire, not women’s worth.','Extraordinary powers are part of a literary statement whose point is lack of craving, not a promised technique.']},{id:'NFW',points:['ਸਿਰੁ ਦੀਜੈ is read with the adjoining ਆਪੁ ਗਵਾਇ.','ਪਾਰਸੁ ਹੋਇ means becoming paras in the image, not merely acquiring gold.','The hunger address is to the mind; the traditional 84-lakh number is not presented as modern biological enumeration.']},{id:'3HE',points:['ਨਦਰਿ ਕਰਿ in stanza 2 has human attention as agent; stanza 4’s ਨਦਰਿ is Divine grace.','ਬਾਣੀ ਸਦਾ ਸਚੁ is explained through continuing praise, not personal infallibility.']},{id:'LEC',points:['The Guru is identified as the Rahao’s cleansing agent according to Darpan.','Family uplift and the mother’s honour are retained without assigning spiritual rank by birth.']},{id:'32L',points:['ਦੁਬਿਧਾ ਬੋਲੁ has the local hypocrisy reading; ਰਲਾਇਆ ਨਾ ਰਲੈ concerns resistance to that pretence.','ਧਨੁ means blessed here, and ਕਰਮਿ means grace in the closing stanza.']},{id:'1V7',points:['ਅੰਦਰੁ is the noun, distinguished from ਅੰਦਰਿ.','ਸਾਚੇ refers to the True One in the first clause; moral stain and ignorance remain the local explanatory frame.']}],verification:{strictIntake:'12/12 STRUCTURALLY_VALID_DRAFT_ONLY',originalRowsPreserved:210,manuscriptOriginalRowsChecked:210,manuscriptTeachingNoteReflectionStringsChecked:checkedStrings,repeatedEnglishTeachingParagraphs:0,formalGatesUnchanged:true,sourceRuntimeCatalogInventoryEdits:false,firstWavePreserved:true},files,manuscript:{path:manuscriptPath,sha256:sha(manuscript),bytes:Buffer.byteLength(manuscript),lines:manuscript.split('\n').length-1},researchFiles:researchHashes,protectedFiles:Object.entries(protectedExpected).map(([path,sha256])=>({path,sha256,unchanged:true})),limits:['This receipt records structural completion and author-reported source inspection, not semantic, doctrinal, Punjabi, rights or publication approval.','Independent Claude review has not yet been performed on this new cohort.','Direct translator inspection is limited to the explicitly recorded Ang 25 comparison; the complete translator editions were not reviewed.','Darpan commentary pagination follows complete shabads and sometimes includes original rows printed on the adjacent Ang.','No authoring progress outside these twelve complete groups is claimed. No batch inventory, catalog or runtime admission is changed.']};
// Verify all outputs are new before any canonical write.
const outputs=[...drafts.map(x=>[x.rel,x.raw]),[manuscriptPath,manuscript],[receiptPath,json(receipt)]];
for(const [rel] of outputs){try{await fs.access(path.join(folder,rel));throw Error('Refusing to overwrite '+rel);}catch(e){if(e.code!=='ENOENT')throw e;}}
for(const [rel,raw] of outputs){const p=path.join(folder,rel);await fs.mkdir(path.dirname(p),{recursive:true});await fs.writeFile(p,raw,{flag:'wx'});}
for(const [p,h] of Object.entries(protectedExpected))assert.equal(sha(await fs.readFile(path.join(root,p))),h,p+' changed during build');
console.log(JSON.stringify({counts,strictValidation:receipt.verification.strictIntake,checkedStrings,manuscript:receipt.manuscript,receipt:receiptPath},null,2));
