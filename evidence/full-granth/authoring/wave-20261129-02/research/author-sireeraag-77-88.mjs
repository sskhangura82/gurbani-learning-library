// Builds only the assigned complete cohort; never overwrites existing canonical/review evidence.
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {authoringTemplate,validateDraft} from '../../../../../tools/full-granth-lesson-intake.mjs';
import {lessons} from './content-sireeraag-77-88.mjs';
const root=fileURLToPath(new URL('../../../../../',import.meta.url));
const base='evidence/full-granth/authoring/wave-20261129-02';
const folder=path.join(root,base);
const ids='KEC QNL 2KY K2W UUS YYN 4FH XNX 5BC MLH MPA X4T'.split(' ');
const expectedRows=[15,15,15,15,19,15,19,15,15,15,11,19];
const sha=x=>createHash('sha256').update(x).digest('hex');
const json=x=>JSON.stringify(x,null,2)+'\n';
const pair=x=>({en:x[0],pa:x[1]});
const inspections=JSON.parse(await fs.readFile(new URL('./sggs-sireeraag-77-88-sources.json',import.meta.url)));
assert.equal(lessons.length,12);assert.equal(new Set(lessons.map(x=>x.id)).size,12);
assert.deepEqual([...lessons.map(x=>x.id)].sort(),[...ids].sort());
const protectedExpected={
 'evidence/full-granth/authoring/wave-20261129/manifest.json':'cbacd8ebe5c664d7de907c0580af90c954cf390210423ba6d1c062def2502523',
 'evidence/full-granth/authoring/wave-20261129/README.md':'818f6dedd9afdca94fc66fe91c7a094e1d960afc859592f3e6d57787f812e461',
 'collections/learning/catalog.json':'e23da502bd085488dba111185dcbdd35cc60fc78a830672fec6cc75bf1479307',
 'content-intake/full-granth/batches.json':'85c08d48c537323a9c0ed5ced48baf7f46236538fd438dabba59e26abe6dab48',
 'content-intake/full-granth/alignments.json':'96e847681c358ded776cd225d3b9ad76b45a5fec09d33201acf5ecfe416cf236',
 'evidence/full-granth/authoring/wave-20261129-02/review/sggs-sireeraag-29-40.md':'a2f34b795dcf3d9dbce49f44e1a45121cba0b5f0eb314b96ff95648efbafd265',
 'evidence/full-granth/authoring/wave-20261129-02/research/sggs-sireeraag-29-40-receipt.json':'710bdfb76a6ed38403299c4b7dab312bf218028924381bf0c532088c8c31c67e'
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
 assert.equal(d.original.sectionOrder,77+index);assert.equal(d.original.authorId,'ARJN');assert.equal(d.original.lines.length,expectedRows[index]);
 const inspection=inspections.records.find(x=>x.page===lesson.page);assert(inspection);
 assert(inspections.completeCommentaryHostMapping[String(lesson.page)].includes(id),id+' complete commentary host');
 d.title=pair(lesson.title);
 d.author={name:'ChatGPT — original bilingual teaching; independent model and qualified review pending',method:'ORIGINAL_SOURCE_GROUNDED_EXPLANATION'};
 const sourceId='darpan-'+lesson.page;
 d.sources.push({id:sourceId,kind:'COMMENTARY',label:'Professor Sahib Singh, Sri Guru Granth Darpan; Punjabi commentary, attributed lexical, grammatical and interpretive checks',url:inspection.url,locator:lesson.locator+' Complete page text directly inspected. Exact retrieval hashes, actual inspection time and boundary scope appear in research/sggs-sireeraag-77-88-sources.json. The teaching is newly authored close reading of the pinned original.',inspection:'AUTHOR_REPORTS_INSPECTED',inspectedAt:inspection.inspectedAt});
 assert.deepEqual(lesson.sections.flatMap(s=>Array.from({length:s.to-s.from+1},(_,i)=>s.from+i)),d.original.lines.map((_,i)=>i),id+' complete ordered section ranges');
 assert.equal(lesson.sections.length,5);assert.equal(lesson.notes.length,2);
 d.sections=lesson.sections.map(s=>{
  const lineIds=d.original.lines.slice(s.from,s.to+1).map(r=>r.id),section={id:s.id,title:s.title,lineIds};
  for(const level of ['simple','detailed','deep']){assert.equal(s[level].length,2);assert(s[level].every(t=>typeof t==='string'&&t.trim()===t&&t.length>20));section[level]=[{text:pair(s[level]),lineIds:[...lineIds],sourceIds:['original',sourceId]}];}
  return section;
 });
 d.wordNotes=lesson.notes.map(n=>{const row=d.original.lines[n.row];assert(row.text.includes(n.term),id+' exact word-note anchor '+n.term);return {lineId:row.id,term:n.term,meaning:n.meaning,sourceIds:['original',sourceId]};});
 d.reflection=pair(lesson.reflection);
 assert(Object.values(d.review).every(x=>x==='PENDING'));assert.equal(d.publicationAllowed,false);
 const validation=await validateDraft(d),raw=json(d),rel=`drafts/sggs/${id}.json`;
 const memberships=batches.filter(x=>x.collectionId==='sggs'&&x.groupIds.includes(id)).map(x=>x.id);assert.deepEqual(memberships,['sggs-batch-0011']);
 files.push({id,file:rel,sha256:sha(raw),bytes:Buffer.byteLength(raw),lines:raw.split('\n').length-1,identity:d.identity,sectionOrder:d.original.sectionOrder,authorId:d.original.authorId,originalPages:[...new Set(d.original.lines.map(r=>r.page))],originalRows:d.original.lines.length,sections:d.sections.length,bilingualParagraphPairs:d.sections.length*3,wordNotes:d.wordNotes.length,batchIds:memberships,authorship:'NEW_ORIGINAL_ENGLISH_AND_PUNJABI_NO_COMPANION_ADAPTATION',validation});
 drafts.push({d,raw,rel});
}
const counts={groups:drafts.length,originalRows:files.reduce((n,x)=>n+x.originalRows,0),sections:files.reduce((n,x)=>n+x.sections,0),bilingualParagraphPairs:files.reduce((n,x)=>n+x.bilingualParagraphPairs,0),wordNotes:files.reduce((n,x)=>n+x.wordNotes,0),separateBilingualReflections:drafts.length};
assert.deepEqual(counts,{groups:12,originalRows:188,sections:60,bilingualParagraphPairs:180,wordNotes:24,separateBilingualReflections:12});
const lines=['# Siree Raag — provider groups 77–88','','Original bilingual teaching draft for independent review. English and Punjabi; Simple, Detailed and Deep Study.','','All formal review gates remain PENDING. Publication is disallowed. Reflections are separate educational prompts, not scripture.','',`Scope: ${counts.groups} complete Mahalla 5 / ARJN provider groups; ${counts.originalRows} unchanged original rows; ${counts.sections} sections; ${counts.bilingualParagraphPairs} bilingual paragraph pairs; ${counts.wordNotes} word notes; ${counts.separateBilingualReflections} separate bilingual reflections.`,''];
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
 for(const s of d.sources)lines.push(`- **${s.id}: ${s.label}**`,`  ${s.url}`,`  Locator: ${s.locator}`,`  Inspection: ${s.inspection}; ${s.inspectedAt??'pinned source binding'}`,'');
}
const manuscript=lines.join('\n').replace(/\n+$/u,'')+'\n';assert(!manuscript.endsWith('\n\n'));
const seen={en:new Set(),pa:new Set()};let checkedStrings=0,rowsChecked=0;
for(const {d} of drafts){
 for(const s of d.sections)for(const level of ['simple','detailed','deep'])for(const p of s[level])for(const lang of ['en','pa']){const t=p.text[lang];assert(manuscript.includes(t));assert(!seen[lang].has(t),'Repeated '+lang+' teaching paragraph');seen[lang].add(t);checkedStrings++;}
 for(const n of d.wordNotes)for(const t of Object.values(n.meaning)){assert(manuscript.includes(t));checkedStrings++;}
 for(const t of Object.values(d.reflection)){assert(manuscript.includes(t));checkedStrings++;}
 for(const r of d.original.lines){assert(manuscript.includes(r.text));rowsChecked++;}
}
assert.equal(checkedStrings,432);assert.equal(rowsChecked,188);
const manuscriptPath='review/sggs-sireeraag-77-88.md',receiptPath='research/sggs-sireeraag-77-88-receipt.json';
const batchMembership=batches.filter(x=>x.collectionId==='sggs'&&x.groupIds.some(id=>ids.includes(id))).map(x=>({id:x.id,inventoryGroups:x.groups,inventorySourceRows:x.sourceRows,submittedGroups:x.groupIds.filter(id=>ids.includes(id)),otherInventoryGroups:x.groupIds.filter(id=>!ids.includes(id)),inventoryStatusUnchanged:x.status,scope:'COHORT_SUBMISSION_ONLY_NO_INVENTORY_STATUS_CHANGE'}));
const researchFiles=[];
for(const p of ['research/content-sireeraag-77-88.mjs','research/author-sireeraag-77-88.mjs','research/sggs-sireeraag-77-88-sources.json']){const b=await fs.readFile(path.join(folder,p));researchFiles.push({path:p,sha256:sha(b),bytes:b.length,lines:b.toString('utf8').split('\n').length-1});}
const reviewSensitivePoints=[
 {id:'KEC',points:['ਕਾਰਜੁ follows the mercy condition and is explained through Darpan as human life’s fulfilment.','The full relief-from-suffering language and Jam’s noose remain; ਵਰਨਾ ਚਿਹਨਾ is not turned into a physical portrait.']},
 {id:'QNL',points:['Naam is what is received from the complete Guru; the Divine Giver is manifest throughout the worlds.','ਆਗੈ remains the hereafter; ਸਾਧੂ is the Guru in Darpan’s local reading.','The honoured person and the Nanak-voice’s received encounter are kept explicit.']},
 {id:'2KY',points:['ਪਛਾਣੂ is friend; singular ਜੀਅ ਕਾ is distinguished from plural ਜੀਅ ਜੰਤ.','ਘਰਿ is the heart in Darpan; ਪੂਰਾ ਭਇਆ means full in qualities through the complete Guru.']},
 {id:'K2W',points:['ਪੈਧਾ retains the robe-of-honour image; ਭਉ and ਭਾਉ are distinguished.','Divine protection and will remain Divine actions; the concluding renown belongs to the remembering devotees.']},
 {id:'UUS',points:['Both ਪਛਾਨੁ occurrences are nouns in Darpan: Creator as friend and Shabad as companion.','Darpan’s desire-fulfilment explanation concerns the end of craving; ਦਾਨੁ ਇਸਨਾਨੁ is service and pure conduct.','Previous-life inscription, the Divine actor of ਮੇਲਿਆ/ਦੀਆ, and honour in both worlds remain explicit.']},
 {id:'YYN',points:['ਕਰਿ ਕਿਰਪਾ ਪ੍ਰਭ remains a direct prayer; ਵਿਸਾਹੁ means acquire, and stanza3 ਰਹਾਉ means I remain/live.','The honour of those denied honour is preserved.','Stanza4 follows Darpan’s specific protection from vice of life/senses and Naam-wealth, not a financial guarantee; all faults are removed by the Divine.']},
 {id:'4FH',points:['The mother-address, servant’s sincere disposition and Guru’s joining action remain distinct.','Agelessness belongs to the Divine; the gift-fulfilment clause is retained without weakening its stated result.','ਨਵਤਨੁ concerns ever-fresh giving; the Divine also sustains the ungrateful.']},
 {id:'XNX',points:['ਕੂੜੇ ਸਾਕ means relations that eventually part in Darpan; no blanket claim of deceitful relatives is supplied.','The animal/impurity vocabulary remains a conduct-focused rebuke, followed by prayer for all living beings.','ਪੂਰ is the boatload image for multitudes; Divine presence is not withdrawn merely because a person imagines distance.']},
 {id:'5BC',points:['The possessive opening is imagined proud speech, not biography of the Guru; family members remain inside that critique.','All-affairs-fulfilled wording remains alongside ego’s cure; ਜਾਗੁ is read as going/dying.','The Divine remains actor of both spiritual death and spiritual life in Darpan’s local reading.']},
 {id:'MLH',points:['The Guru’s mercy leads to refuge; ਅੰਦਰੁ is the heart as noun.','The praised qualities are the cutters of faults; concealed conduct is judged before the ever-present Divine.','ਅਮਰੁ means command; ਧਾਰੀਅਨੁ/ਸਿਰਜਿਓਨੁ keep the Creator as actor.']},
 {id:'MPA',points:['The wish-fulfilment language and many-birth stain remain in the explanation.','ਨਿਹਾਲਿ has the Divine as graciously seeing subject; ਤਿਨ ਹੀ is the actor who has fulfilled the disciplines.','The ritual equivalence is explained through realised love and purification, not a historical checklist.']},
 {id:'X4T',points:['Darpan supplies the Guru as ਸੋਈ and gives the Shaunaka-associated astrological-treatise reading of ਸਉਣੁ; these are named interpretations.','Spiritual death and repeated birth remain distinct; ਉਹ qualifies ਜਿੰਦੁ, and the king-of-kings predicate belongs to the devotee.','ਜਿਤੁ ਅਉਸਰਿ, the complete comparison with baths and donations, and Divine gracious regard remain explicit.','The Creator joins, cuts bonds and restores the strayed person; Darpan’s return-to-refuge context is retained.']}
];
const receipt={schema:'glp.source-grounded-cohort-receipt.v1',cohort:'sggs-sireeraag-77-88',recordedAt:new Date().toISOString(),author:'ChatGPT',status:'COMPLETE_STRUCTURAL_DRAFT_READY_FOR_INDEPENDENT_MODEL_REVIEW',review:{independentEditorial:'PENDING',qualifiedGurbani:'PENDING',qualifiedPunjabi:'PENDING'},publicationAllowed:false,baselineCommit:'1bdef1ef6d0f08b5aed04f15d5818e40802fe4b4',headAtBuild:execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim(),authoringContract:{path:'docs/FULL_GRANTH_AUTHORING_CONTRACT_20261129.md',sha256:sha(await fs.readFile(path.join(root,'docs/FULL_GRANTH_AUTHORING_CONTRACT_20261129.md'))),role:'ChatGPT writes original explanations; Claude performs subsequent independent model review; qualified gates remain separate.'},scope:{collection:'sggs',sectionId:'Y3BC',sectionTitle:'Siree Raag',sectionOrders:[77,88],ids,originalAngRange:[44,49],authorId:'ARJN',heading:'Mahalla 5',levels:['simple','detailed','deep'],languages:['en','pa'],completeGroups:true,missingWithinAssignedCohort:[],adaptedPriorTeaching:false,companionAlignmentMatches:companions.length},counts,batchMembership,sourceInspections:inspections.records,sourceInspectionLimits:inspections.limits,completeCommentaryHostMapping:inspections.completeCommentaryHostMapping,boundaryContext:inspections.contextOnly,privateSourceCacheDirectory:inspections.privateCacheDirectory,authorship:{method:'ORIGINAL_SOURCE_GROUNDED_EXPLANATION',summary:'All teaching paragraphs, notes and separate reflections newly authored in English and Punjabi from exact pinned originals. Darpan was actually read in complete pages to check local vocabulary, grammar, clause progression and interpretation. No modern translation or continuous commentary is copied into the teaching.',subdivisions:'Four complete numbered stanzas and one distinct Rahao per group, in original source order; the heading remains bound to each opening section.',paragraphDepth:'Simple supplies the local passage orientation; Detailed follows clauses, actors and key vocabulary; Deep develops the passage’s own progression, grammatical interpretation, images and boundaries.',notes:'Two brief anchored original-prose notes per group; substantive explanations stay within the three levels.',reflection:'One explicitly separate bilingual educational reflection per group.'},reviewSensitivePoints,verification:{strictIntake:'12/12 STRUCTURALLY_VALID_DRAFT_ONLY',originalRowsPreserved:188,manuscriptOriginalRowsChecked:rowsChecked,manuscriptTeachingNoteReflectionStringsChecked:checkedStrings,repeatedEnglishTeachingParagraphs:0,repeatedPunjabiTeachingParagraphs:0,allWordNoteTermsPresentInPinnedAnchor:true,formalGatesUnchanged:true,sourceRuntimeCatalogInventoryEdits:false,firstWavePreserved:true,previousCohort29to40Preserved:true},files,manuscript:{path:manuscriptPath,sha256:sha(manuscript),bytes:Buffer.byteLength(manuscript),lines:manuscript.split('\n').length-1,exactlyOneFinalNewline:true},researchFiles,protectedFiles:Object.entries(protectedExpected).map(([path,sha256])=>({path,sha256,unchanged:true})),limits:['This receipt records structural completion and author-reported source inspection, not semantic, doctrinal, Punjabi, rights or publication approval.','Independent Claude review has not yet been performed on this new cohort.','Only the named Darpan commentary is claimed inspected for these explanations; no second commentary or translator edition is invented for source count.','Darpan’s complete-shabad hosting differs from printed Ang boundaries; page49 was read as following context, while X4T’s complete commentary is on48.','Private source caches are identified by hashes; complete modern commentary is not republished in the repository.','No progress outside these twelve complete groups is counted by this receipt. Batch membership does not change inventory status.','There are zero new admissions or publications. Formal review and publication gates remain unchanged.']};
const outputs=[...drafts.map(x=>[x.rel,x.raw]),[manuscriptPath,manuscript],[receiptPath,json(receipt)]];
for(const [rel] of outputs){try{await fs.access(path.join(folder,rel));throw Error('Refusing overwrite '+rel);}catch(e){if(e.code!=='ENOENT')throw e;}}
for(const [rel,raw] of outputs){const p=path.join(folder,rel);await fs.mkdir(path.dirname(p),{recursive:true});await fs.writeFile(p,raw,{flag:'wx'});}
for(const [p,h] of Object.entries(protectedExpected))assert.equal(sha(await fs.readFile(path.join(root,p))),h,p+' changed during build');
console.log(JSON.stringify({counts,strictValidation:receipt.verification.strictIntake,checkedStrings,manuscript:receipt.manuscript,receipt:{path:receiptPath,sha256:sha(json(receipt)),bytes:Buffer.byteLength(json(receipt)),lines:json(receipt).split('\n').length-1},files:files.map(({id,sha256,originalRows,sections,bilingualParagraphPairs})=>({id,sha256,originalRows,sections,bilingualParagraphPairs}))},null,2));
