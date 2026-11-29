// Builds only the assigned complete cohort; never overwrites existing canonical/review evidence.
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {authoringTemplate,validateDraft} from '../../../../../tools/full-granth-lesson-intake.mjs';
import {lessons} from './content-sireeraag-101-108.mjs';
const root=fileURLToPath(new URL('../../../../../',import.meta.url));
const base='evidence/full-granth/authoring/wave-20261129-02';
const folder=path.join(root,base);
const ids='G6Z 9BG 3V9 BFC 22S LA0 K4B 3Q1'.split(' ');
const expectedRows=[25,27,27,27,27,27,27,27];
const sha=x=>createHash('sha256').update(x).digest('hex');
const json=x=>JSON.stringify(x,null,2)+'\n';
const pair=x=>({en:x[0],pa:x[1]});
const inspections=JSON.parse(await fs.readFile(new URL('./sggs-sireeraag-101-108-sources.json',import.meta.url)));
assert.equal(lessons.length,8);assert.equal(new Set(lessons.map(x=>x.id)).size,8);
assert.deepEqual([...lessons.map(x=>x.id)].sort(),[...ids].sort());
const protectedExpected={
  "evidence/full-granth/authoring/wave-20261129/manifest.json": "cbacd8ebe5c664d7de907c0580af90c954cf390210423ba6d1c062def2502523",
  "evidence/full-granth/authoring/wave-20261129/README.md": "818f6dedd9afdca94fc66fe91c7a094e1d960afc859592f3e6d57787f812e461",
  "collections/learning/catalog.json": "e23da502bd085488dba111185dcbdd35cc60fc78a830672fec6cc75bf1479307",
  "content-intake/full-granth/batches.json": "85c08d48c537323a9c0ed5ced48baf7f46236538fd438dabba59e26abe6dab48",
  "content-intake/full-granth/alignments.json": "96e847681c358ded776cd225d3b9ad76b45a5fec09d33201acf5ecfe416cf236",
  "collections/source-data/sggs/manifest.json": "04da157b5e7ba85ce0fe35aae983baba3284bc75990be374e556ab3c52da5def",
  "evidence/full-granth/authoring/KKH/candidate.json": "92118e6e8642e56b2ea2e6ddadee8cd3f476ecbfaf141d5974c4314cadb982e3"
};
for(const [p,h] of Object.entries(protectedExpected))assert.equal(sha(await fs.readFile(path.join(root,p))),h,p+' changed');
for(const s of inspections.records){
 for(const [filename,key] of [[s.cacheHtml,'rawSha256'],[s.cacheText,'textSha256']])assert.equal(sha(await fs.readFile(path.join(inspections.privateCacheDirectory,filename))),s[key],filename+' source-cache hash');
}
const batches=JSON.parse(await fs.readFile(path.join(root,'content-intake/full-granth/batches.json'))).batches;
const alignment=JSON.parse(await fs.readFile(path.join(root,'content-intake/full-granth/alignments.json')));
const companions=alignment.matches.filter(x=>x.collectionId==='sggs'&&ids.includes(x.groupId));
assert.equal(companions.length,0,'Any aligned companion requires explicit comparison');
const drafts=[],files=[];
for(const [index,id] of ids.entries()){
 const lesson=lessons.find(x=>x.id===id),d=await authoringTemplate('sggs',id);
 assert.equal(d.original.sectionOrder,101+index);assert.equal(d.original.authorId,'NANK');assert.equal(d.original.lines.length,expectedRows[index]);
 const inspection=inspections.records.find(x=>x.page===lesson.page);assert(inspection);
 assert(inspections.completeCommentaryHostMapping[String(lesson.page)].includes(id),id+' complete commentary host');
 d.title=pair(lesson.title);
 d.author={name:'ChatGPT — original bilingual teaching; independent model and qualified review pending',method:'ORIGINAL_SOURCE_GROUNDED_EXPLANATION'};
 const sourceId='darpan-'+lesson.page;
 d.sources.push({id:sourceId,kind:'COMMENTARY',label:'Professor Sahib Singh, Sri Guru Granth Darpan; Punjabi commentary, attributed lexical, grammatical and interpretive checks',url:inspection.url,locator:lesson.locator+' Complete page text directly inspected. Exact retrieval hashes, actual inspection time and boundary scope appear in research/sggs-sireeraag-101-108-sources.json. The teaching is newly authored close reading of the pinned original.',inspection:'AUTHOR_REPORTS_INSPECTED',inspectedAt:inspection.inspectedAt});
 assert.deepEqual(lesson.sections.flatMap(s=>Array.from({length:s.to-s.from+1},(_,i)=>s.from+i)),d.original.lines.map((_,i)=>i),id+' complete ordered section ranges');
 assert.equal(lesson.sections.length,index===0?8:9);assert.equal(lesson.notes.length,2);
 d.sections=lesson.sections.map(s=>{
  const lineIds=d.original.lines.slice(s.from,s.to+1).map(r=>r.id),section={id:s.id,title:s.title,lineIds};
  for(const level of ['simple','detailed','deep']){assert.equal(s[level].length,2);assert(s[level].every(t=>typeof t==='string'&&t.trim()===t&&t.length>20));section[level]=[{text:pair(s[level]),lineIds:[...lineIds],sourceIds:['original',sourceId]}];}
  return section;
 });
 d.wordNotes=lesson.notes.map(n=>{const row=d.original.lines[n.row];assert(row.text.includes(n.term),id+' exact word-note anchor '+n.term);return {lineId:row.id,term:n.term,meaning:n.meaning,sourceIds:['original',sourceId]};});
 d.reflection=pair(lesson.reflection);
 assert(Object.values(d.review).every(x=>x==='PENDING'));assert.equal(d.publicationAllowed,false);
 const validation=await validateDraft(d),raw=json(d),rel=`drafts/sggs/${id}.json`;
 const memberships=batches.filter(x=>x.collectionId==='sggs'&&x.groupIds.includes(id)).map(x=>x.id);assert.deepEqual(memberships,[index<2?'sggs-batch-0012':'sggs-batch-0013']);
 files.push({id,file:rel,sha256:sha(raw),bytes:Buffer.byteLength(raw),lines:raw.split('\n').length-1,identity:d.identity,sectionOrder:d.original.sectionOrder,authorId:d.original.authorId,originalPages:[...new Set(d.original.lines.map(r=>r.page))],originalRows:d.original.lines.length,sections:d.sections.length,bilingualParagraphPairs:d.sections.length*3,wordNotes:d.wordNotes.length,batchIds:memberships,authorship:'NEW_ORIGINAL_ENGLISH_AND_PUNJABI_NO_COMPANION_ADAPTATION',validation});
 drafts.push({d,raw,rel});
}
const counts={groups:drafts.length,originalRows:files.reduce((n,x)=>n+x.originalRows,0),sections:files.reduce((n,x)=>n+x.sections,0),bilingualParagraphPairs:files.reduce((n,x)=>n+x.bilingualParagraphPairs,0),wordNotes:files.reduce((n,x)=>n+x.wordNotes,0),separateBilingualReflections:drafts.length};
assert.deepEqual(counts,{groups:8,originalRows:214,sections:71,bilingualParagraphPairs:213,wordNotes:16,separateBilingualReflections:8});
const lines=['# Siree Raag — provider groups 101–108','','Original bilingual teaching draft for independent review. English and Punjabi; Simple, Detailed and Deep Study.','','All formal review gates remain PENDING. Publication is disallowed. Reflections are separate educational prompts, not scripture.','',`Scope: ${counts.groups} complete Mahalla 1 / NANK provider groups; ${counts.originalRows} unchanged original rows; ${counts.sections} sections; ${counts.bilingualParagraphPairs} bilingual paragraph pairs; ${counts.wordNotes} word notes; ${counts.separateBilingualReflections} separate bilingual reflections.`,''];
for(const {d,rel,raw} of drafts){
 lines.push(`## ${d.identity.unitId} — ${d.title.en}`,'',d.title.pa,'',`Canonical draft: ${rel}`,`Canonical SHA-256: ${sha(raw)}`,`Pinned original unit SHA-256: ${d.identity.unitSha256}`,'');
 for(const s of d.sections){
  lines.push(`### ${s.id} — ${s.title.en}`,'',s.title.pa,'','#### Pinned original rows','');
  for(const lid of s.lineIds){const r=d.original.lines.find(x=>x.id===lid);lines.push(`- **${r.id} · Ang ${r.page}, line ${r.printedLine}:** ${r.text}`);}
  lines.push('');
  for(const level of ['simple','detailed','deep']){lines.push(`#### ${level==='deep'?'Deep Study':level[0].toUpperCase()+level.slice(1)}`,'');for(const p of s[level])lines.push('**English**','',p.text.en,'','**ਪੰਜਾਬੀ**','',p.text.pa,'',`Rows: ${p.lineIds.join(', ')}. Sources: ${p.sourceIds.join(', ')}.`,'');}
 }
 lines.push('### Word notes','');for(const n of d.wordNotes)lines.push(`- **${n.term} · ${n.lineId}**`,'',n.meaning.en,'',n.meaning.pa,'',`Sources: ${n.sourceIds.join(', ')}.`,'');
 lines.push('### Separate reflection','',d.reflection.en,'',d.reflection.pa,'','### Source declarations','');
 for(const s of d.sources)lines.push(`- **${s.id}: ${s.label}**`,`  Kind: ${s.kind}`,`  ${s.url}`,`  Locator: ${s.locator}`,`  Inspection: ${s.inspection}; ${s.inspectedAt??'pinned source binding'}`,'');
}
const manuscript=lines.join('\n').replace(/\n+$/u,'')+'\n';assert(!manuscript.endsWith('\n\n'));
const seen={en:new Set(),pa:new Set()};let checkedStrings=0,rowsChecked=0,sourceRecordsChecked=0,titleStringsChecked=0;
for(const {d,raw} of drafts){
 assert(manuscript.includes(`Canonical SHA-256: ${sha(raw)}`));
 for(const title of [d.title,...d.sections.map(s=>s.title)])for(const text of Object.values(title)){assert(manuscript.includes(text));titleStringsChecked++;}
 for(const source of d.sources){assert(manuscript.includes(`- **${source.id}: ${source.label}**\n  Kind: ${source.kind}\n  ${source.url}\n  Locator: ${source.locator}\n  Inspection: ${source.inspection}; ${source.inspectedAt??'pinned source binding'}`));sourceRecordsChecked++;}
 for(const s of d.sections)for(const level of ['simple','detailed','deep'])for(const p of s[level])for(const lang of ['en','pa']){const t=p.text[lang];assert(manuscript.includes(t));assert(!seen[lang].has(t),'Repeated '+lang+' teaching paragraph');seen[lang].add(t);checkedStrings++;}
 for(const n of d.wordNotes)for(const t of Object.values(n.meaning)){assert(manuscript.includes(t));checkedStrings++;}
 for(const t of Object.values(d.reflection)){assert(manuscript.includes(t));checkedStrings++;}
 for(const r of d.original.lines){assert(manuscript.includes(r.text));rowsChecked++;}
}
assert.equal(checkedStrings,474);assert.equal(rowsChecked,214);assert.equal(sourceRecordsChecked,16);assert.equal(titleStringsChecked,158);
const manuscriptPath='review/sggs-sireeraag-101-108.md',receiptPath='research/sggs-sireeraag-101-108-receipt.json';
const batchMembership=batches.filter(x=>x.collectionId==='sggs'&&x.groupIds.some(id=>ids.includes(id))).map(x=>({id:x.id,inventoryGroups:x.groups,inventorySourceRows:x.sourceRows,submittedGroups:x.groupIds.filter(id=>ids.includes(id)),otherInventoryGroups:x.groupIds.filter(id=>!ids.includes(id)),inventoryStatusUnchanged:x.status,scope:'COHORT_SUBMISSION_ONLY_NO_INVENTORY_STATUS_CHANGE'}));
const researchFiles=[];
for(const p of ['research/content-sireeraag-101-108.mjs','research/author-sireeraag-101-108.mjs','research/sggs-sireeraag-101-108-sources.json']){const b=await fs.readFile(path.join(folder,p));researchFiles.push({path:p,sha256:sha(b),bytes:b.length,lines:b.toString('utf8').split('\n').length-1});}
const reviewSensitivePoints=[
  {
    "id": "G6Z",
    "points": [
      "Complete Astpadi-headed group has seven numbered stanzas plus Rahao and ends 7/1; no eighth stanza is invented.",
      "ਨਾਈ is praise/glory in Darpan; the Persian-Arabic devotional vocabulary is retained without an invented biographical occasion.",
      "ਵਰਨਾ ਵਰਨ follows Darpan’s caste reading, and the closing gift-versus-Giver movement retains direct ਤੇਰੇ address."
    ]
  },
  {
    "id": "9BG",
    "points": [
      "The source heading is only Mahalla 1, exactly as Darpan’s note observes.",
      "ਲਾਲੀ ਮਾਨੈ ਨਾਉ follows Darpan’s servant-and-Naam-support interpretation; ਨਾਰੀ ਅੰਦਰਿ means among the soul-brides.",
      "The widowhood, burning and sleep images remain within the soul–Divine relationship; first-person ਹਉ and Guru-agent ਸਤਿਗੁਰਿ remain explicit."
    ]
  },
  {
    "id": "3V9",
    "points": [
      "The repeated ਆਪੇ identifies the Divine across praise, jewel, appraiser, value and giving.",
      "ਅਪਾਰੁ is nearer shore in its local pair with ਪਾਰੁ; the complete crossing image is preserved.",
      "The True One is the agent of gracious regard; the closing ਕਹਉ and ਦੇਖਾ remain first person and the Guru gives the seeing."
    ]
  },
  {
    "id": "BFC",
    "points": [
      "Unexpected bodily death in the refrain, spiritual death through attachment and death’s fear in later clauses are distinguished locally.",
      "ਕੀਤੇ ਕਾਰਣਿ concerns the fish’s misplaced trust, and Darpan’s net reading of ਚੁਣਿ ਸੁਟੀਅਹਿ is named.",
      "The Jam-poison image and reciprocal first-person Naam dwelling are retained; the four Hukam clauses preserve their strong denial of autonomous creaturely control."
    ]
  },
  {
    "id": "22S",
    "points": [
      "ਅਭ means water in the Shabad-cleansing image; the separate ਸਾਚਿ, ਸਬਦਿ and ਨੇਹਿ relations remain.",
      "Darpan’s ਨਿਹਾਲਿ has the soul beholding, distinct from the prior Divine gracious gaze.",
      "ਗੁਰ ਕਰਮ is Guru’s grace; the close’s ਮੈ ਭਾਵੈ condition means the Divine becomes dear to me, not a reversed subject/object relation."
    ]
  },
  {
    "id": "LA0",
    "points": [
      "ਜਪੁ retains Darpan’s local ritual-attainment sense; the critique is grounded in missing Divine remembrance and virtues.",
      "ਮੂਲੁ is the Divine source; treasure within is found through Guru-guidance and Sangat with the Divine-meeting condition retained.",
      "ਪਿਰਿ keeps the Husband as the one who draws the soul; the wandering voice is first-person and conditional."
    ]
  },
  {
    "id": "K4B",
    "points": [
      "ਅਭ ਪੀਰ is the heart’s pain; the refrain’s ਨਾਇ is bathing, distinct from closing ਹਰਿ ਨਾਇ.",
      "Darpan’s body-temple, sun-as-knowledge and moon-as-peace readings are named. The market/city/fort/chamber row remains complete and its contextual interpretation is distinguished from Darpan’s running-arth gap.",
      "Darpan gives the Creator the assaying action and supplies the named local Vyasa/Veda interpretation; dishonour imagery concerns spiritual conduct."
    ]
  },
  {
    "id": "3Q1",
    "points": [
      "The ਤਿਸੁ pronouns in stanza 2 refer to the Guru in Darpan; death without Naam is spiritual death.",
      "The blind-guide image concerns attachment and discernment; the body-wall image is kept within the passage’s discussion of distress and craving.",
      "First-person resolve and prayer remain in stanza 5; death to vice, no renewed spiritual death and repeated birth are distinguished in stanza 7.",
      "The closing Shabad-recognition continues self-recognition and ends self-praise."
    ]
  }
];
const parityPath='review/sggs-sireeraag-101-108-manuscript-parity.json';
const parity={schema:'glp.manuscript-parity.v1',recordedAt:new Date().toISOString(),status:'EXACT_CURRENT_DRAFT_TEXT_AND_METADATA_PARITY',cohort:'sggs-sireeraag-101-108',manuscript:{path:manuscriptPath,sha256:sha(manuscript),bytes:Buffer.byteLength(manuscript),lines:manuscript.split('\n').length-1},canonicalFiles:files.map(f=>({id:f.id,path:f.file,rawFileSha256:f.sha256,displayedHeaderHashKind:'SHA256_OF_RAW_UTF8_CANONICAL_FILE_BYTES'})),originalRows:rowsChecked,teachingNoteReflectionStrings:checkedStrings,titleStrings:titleStringsChecked,sourceRecordsChecked,completeSourceMetadataParity:true,originalAndIdentityMatchFreshVerifiedTemplates:true,allFormalGates:'PENDING',publicationAllowed:false,limits:'Structural parity only. Author inspection and semantic, doctrinal, Punjabi and rights judgments are not independently certified.'};
const validationPath='review/sggs-sireeraag-101-108-validation.json';
const validationReport={schema:'glp.cohort-validation.v1',recordedAt:new Date().toISOString(),cohort:'sggs-sireeraag-101-108',status:'8_OF_8_STRUCTURALLY_VALID_DRAFT_ONLY',files:files.map(f=>({id:f.id,path:f.file,rawFileSha256:f.sha256,result:f.validation})),counts,allFormalGates:'PENDING',publicationAllowed:false};
const receipt={schema:'glp.source-grounded-cohort-receipt.v1',cohort:'sggs-sireeraag-101-108',recordedAt:new Date().toISOString(),author:'ChatGPT',status:'COMPLETE_STRUCTURAL_DRAFT_READY_FOR_INDEPENDENT_MODEL_REVIEW',review:{independentEditorial:'PENDING',qualifiedGurbani:'PENDING',qualifiedPunjabi:'PENDING'},publicationAllowed:false,baselineCommit:execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim(),headAtBuild:execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim(),authoringContract:{path:'docs/FULL_GRANTH_AUTHORING_CONTRACT_20261129.md',sha256:sha(await fs.readFile(path.join(root,'docs/FULL_GRANTH_AUTHORING_CONTRACT_20261129.md'))),role:'ChatGPT writes original explanations; Claude performs subsequent independent model review; qualified gates remain separate.'},scope:{collection:'sggs',sectionId:'Y3BC',sectionTitle:'Siree Raag',sectionOrders:[101,108],ids,originalAngRange:[53,58],authorId:'NANK',heading:'Mahalla 1',levels:['simple','detailed','deep'],languages:['en','pa'],completeGroups:true,missingWithinAssignedCohort:[],adaptedPriorTeaching:false,companionAlignmentMatches:companions.length},counts,batchMembership,sourceInspections:inspections.records,sourceInspectionLimits:inspections.limits,sourceWebsiteObservations:inspections.sourceWebsiteObservations,completeCommentaryHostMapping:inspections.completeCommentaryHostMapping,boundaryContext:inspections.contextOnly,privateSourceCacheDirectory:inspections.privateCacheDirectory,authorship:{method:'ORIGINAL_SOURCE_GROUNDED_EXPLANATION',summary:'All teaching paragraphs, notes and separate reflections newly authored in English and Punjabi from exact pinned originals. Darpan was actually read in complete pages to check local vocabulary, grammar, clause progression and interpretation. No modern translation or continuous commentary is copied into the teaching.',subdivisions:'G6Z has seven complete numbered stanzas and a distinct Rahao under its Astpadi heading; the other seven groups each have eight complete numbered stanzas and a distinct Rahao. All remain in source order, with exact headings bound to opening sections.',paragraphDepth:'Simple supplies the local passage orientation; Detailed follows clauses, actors and key vocabulary; Deep develops the passage’s own progression, grammatical interpretation, images and boundaries.',notes:'Two brief anchored original-prose notes per group; substantive explanations stay within the three levels.',reflection:'One explicitly separate bilingual educational reflection per group.'},reviewSensitivePoints,verification:{strictIntake:'8/8 STRUCTURALLY_VALID_DRAFT_ONLY',originalRowsPreserved:214,manuscriptOriginalRowsChecked:rowsChecked,manuscriptTeachingNoteReflectionStringsChecked:checkedStrings,manuscriptTitleStringsChecked:titleStringsChecked,sourceRecordsChecked,canonicalRawFileHashHeadersMatch:true,repeatedEnglishTeachingParagraphs:0,repeatedPunjabiTeachingParagraphs:0,allWordNoteTermsPresentInPinnedAnchor:true,formalGatesUnchanged:true,sourceRuntimeCatalogInventoryEdits:false,firstWavePreserved:true,heldKKHPreserved:true},files,manuscript:{path:manuscriptPath,sha256:sha(manuscript),bytes:Buffer.byteLength(manuscript),lines:manuscript.split('\n').length-1,exactlyOneFinalNewline:true},researchFiles,parity:{path:parityPath,sha256:sha(json(parity)),bytes:Buffer.byteLength(json(parity))},validationReport:{path:validationPath,sha256:sha(json(validationReport)),bytes:Buffer.byteLength(json(validationReport))},protectedFiles:Object.entries(protectedExpected).map(([path,sha256])=>({path,sha256,unchanged:true})),limits:['This receipt records structural completion and author-reported source inspection, not semantic, doctrinal, Punjabi, rights or publication approval.','Independent Claude review has not yet been performed on this new cohort.','Only the named Darpan commentary is claimed inspected for these explanations; no second commentary or translator edition is invented for source count.','Darpan’s complete-shabad hosting differs from printed Ang boundaries; the exact host mapping, G6Z seven-stanza boundary and K4B local commentary gap are recorded without changing the pinned original.','Private source caches are identified by hashes; complete modern commentary is not republished in the repository.','No progress outside these eight complete groups is counted by this receipt. Batch membership does not change inventory status.','There are zero new admissions or publications. Formal review and publication gates remain unchanged.']};
const outputs=[...drafts.map(x=>[x.rel,x.raw]),[manuscriptPath,manuscript],[receiptPath,json(receipt)],[parityPath,json(parity)],[validationPath,json(validationReport)]];
for(const [rel] of outputs){try{await fs.access(path.join(folder,rel));throw Error('Refusing overwrite '+rel);}catch(e){if(e.code!=='ENOENT')throw e;}}
for(const [rel,raw] of outputs){const p=path.join(folder,rel);await fs.mkdir(path.dirname(p),{recursive:true});await fs.writeFile(p,raw,{flag:'wx'});}
for(const [p,h] of Object.entries(protectedExpected))assert.equal(sha(await fs.readFile(path.join(root,p))),h,p+' changed during build');
console.log(JSON.stringify({counts,strictValidation:receipt.verification.strictIntake,checkedStrings,manuscript:receipt.manuscript,receipt:{path:receiptPath,sha256:sha(json(receipt)),bytes:Buffer.byteLength(json(receipt)),lines:json(receipt).split('\n').length-1},files:files.map(({id,sha256,originalRows,sections,bilingualParagraphPairs})=>({id,sha256,originalRows,sections,bilingualParagraphPairs}))},null,2));
