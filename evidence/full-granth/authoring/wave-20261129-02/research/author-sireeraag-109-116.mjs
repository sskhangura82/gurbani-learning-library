// Builds only eight complete assigned drafts. Existing canonical/review outputs are never overwritten.
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {authoringTemplate,validateDraft} from '../../../../../tools/full-granth-lesson-intake.mjs';
import {lessons as a} from './content-sireeraag-109-110.mjs';
import {lessons as b} from './content-sireeraag-111-112.mjs';
import {lessons as c} from './content-sireeraag-113-114.mjs';
import {lessons as e} from './content-sireeraag-115-116.mjs';

const lessons=[...a,...b,...c,...e];
const root=fileURLToPath(new URL('../../../../../',import.meta.url));
const base='evidence/full-granth/authoring/wave-20261129-02';
const folder=path.join(root,base);
const ids='4CR EN1 W2T N2K UY9 8EC AGB LDR'.split(' ');
const rows=[27,27,33,27,30,27,27,27];
const sectionCounts=[9,9,11,9,10,9,9,9];
const expectedUnitHashes=[
 '16025fcd4f0c17a3d26af4b0f75a7c91619f6ebfd853b287c60a1668c57d028b',
 '3fdf434808c4e7f0dbe275bd80ff8dffd57420ae90929da34a88905678552d24',
 '42dc88752701e731b49a9fd5a2c05cda6435f88b6406c499a252a11b88caf4e3',
 '8ef392278f39730ce861307049025033a928e3b4a9f74d867bbedc548d6ab30d',
 '95e25c30b6e7ebfa82ba3804480e20a27d5d8ec9cfac5eea15172a0b22902bb8',
 '92860fb60782bc718315566601dc1fee2a972f504ae5045068eb6881a1949c14',
 '8362cd1c4df607a1e259010de17478956ff8964a7f8ea2e0440cb129527a470a',
 '01eac94c209315693d263fc4c015b2794f956f8b223535d56404ce972c7edf24'
];
const sha=x=>createHash('sha256').update(x).digest('hex');
const json=x=>JSON.stringify(x,null,2)+'\n';
const pair=x=>({en:x[0],pa:x[1]});
const inspections=JSON.parse(await fs.readFile(new URL('./sggs-sireeraag-109-116-sources.json',import.meta.url)));
assert.deepEqual(lessons.map(x=>x.id),ids);
const protectedExpected={
 'collections/learning/catalog.json':'e23da502bd085488dba111185dcbdd35cc60fc78a830672fec6cc75bf1479307',
 'content-intake/full-granth/batches.json':'85c08d48c537323a9c0ed5ced48baf7f46236538fd438dabba59e26abe6dab48',
 'content-intake/full-granth/alignments.json':'96e847681c358ded776cd225d3b9ad76b45a5fec09d33201acf5ecfe416cf236',
 [base+'/drafts/dasam/LEZ.json']:'5e35951216a2d312a01c68d4e8caa5bb1df1345313a41a4443a8efce01cef14c',
 [base+'/drafts/dasam/GAU.json']:'38a9ef445320814a8b7ff1bc3c4918f3a2d48413317e320fbcf251fa6b0e843f',
 [base+'/drafts/dasam/TKA.json']:'7d67d9047d64c001fc5a397692dabeafe3fb670fb0617db0c77af0996a7d004f',
 [base+'/review/dasam-akal-ustat-91-160.md']:'454f5315952971ee83f0ec2633f9b96dcde23d839aefb1324c919f376a57d7c6'
};
for(const rel of ['evidence/full-granth/authoring/wave-20261129/manifest.json','evidence/full-granth/authoring/wave-20261129/README.md','collections/source-data/sggs/manifest.json','collections/source-reader/source-lock.mjs','docs/FULL_GRANTH_AUTHORING_CONTRACT_20261129.md'])protectedExpected[rel]=sha(await fs.readFile(path.join(root,rel)));
for(const [rel,h] of Object.entries(protectedExpected))assert.equal(sha(await fs.readFile(path.join(root,rel))),h,rel+' protected input changed');
for(const s of inspections.records){
 for(const [filename,key] of [[s.cacheHtml,'rawSha256'],[s.cacheText,'textSha256']])assert.equal(sha(await fs.readFile(path.join(inspections.privateCacheDirectory,filename))),s[key],filename+' cache hash');
 assert.match(s.inspectedAt,/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
}
const batches=JSON.parse(await fs.readFile(path.join(root,'content-intake/full-granth/batches.json'))).batches;
const alignments=JSON.parse(await fs.readFile(path.join(root,'content-intake/full-granth/alignments.json')));
const companions=alignments.matches.filter(x=>x.collectionId==='sggs'&&ids.includes(x.groupId));
assert.equal(companions.length,0,'A companion requires separate full-passage comparison');
const drafts=[],files=[];
for(const [index,id] of ids.entries()){
 const lesson=lessons[index],d=await authoringTemplate('sggs',id),pristine=JSON.stringify(d.original),identity=JSON.stringify(d.identity);
 assert.equal(d.original.sectionId,'Y3BC');
 assert.equal(d.original.sectionOrder,109+index);assert.equal(d.original.authorId,'NANK');
 assert.equal(d.original.lines.length,rows[index]);assert.equal(d.identity.unitSha256,expectedUnitHashes[index]);
 assert.equal(lesson.sections.length,sectionCounts[index]);assert.equal(lesson.notes.length,3);
 const inspection=inspections.records.find(x=>x.page===lesson.page);assert(inspection);
 assert(inspections.completeCommentaryHostMapping[String(lesson.page)].includes(id));
 d.title=pair(lesson.title);
 d.author={name:'ChatGPT — original bilingual teaching; independent model and qualified review pending',method:'ORIGINAL_SOURCE_GROUNDED_EXPLANATION'};
 const usedSources=[{page:lesson.page,locator:lesson.locator},...(lesson.crossReferences??[])];
 assert.equal(new Set(usedSources.map(s=>s.page)).size,usedSources.length);
 for(const src of usedSources){
  const read=inspections.records.find(x=>x.page===src.page);assert(read);
  d.sources.push({id:'darpan-'+src.page,kind:'COMMENTARY',label:'Professor Sahib Singh, Sri Guru Granth Darpan; directly inspected Punjabi commentary, named local lexical and interpretive readings',url:read.url,locator:src.locator+' Complete page text directly inspected. Retrieval hashes, actual inspection time and precise boundary scope are recorded in research/sggs-sireeraag-109-116-sources.json. Teaching prose is newly authored from the pinned original.',inspection:'AUTHOR_REPORTS_INSPECTED',inspectedAt:read.inspectedAt});
 }
 assert.deepEqual(lesson.sections.flatMap(s=>Array.from({length:s.to-s.from+1},(_,i)=>s.from+i)),d.original.lines.map((_,i)=>i),id+' complete section coverage');
 d.sections=lesson.sections.map(s=>{
  const lineIds=d.original.lines.slice(s.from,s.to+1).map(r=>r.id),section={id:s.id,title:pair(s.title),lineIds};
  for(const level of ['simple','detailed','deep']){
   assert.equal(s[level].length,2);assert(s[level].every(t=>typeof t==='string'&&t.trim()===t&&t.length>20));
   const sourceIds=['original','darpan-'+lesson.page,...(level==='deep'?(s.deepSourcePages??[]).map(p=>'darpan-'+p):[])];
   assert(sourceIds.every(sid=>d.sources.some(source=>source.id===sid)));
   section[level]=[{text:pair(s[level]),lineIds:[...lineIds],sourceIds}];
  }
  return section;
 });
 d.wordNotes=lesson.notes.map(n=>{const row=d.original.lines[n.row];assert(row.text.includes(n.term),id+' exact word anchor '+n.term);return {lineId:row.id,term:n.term,meaning:n.meaning,sourceIds:['original','darpan-'+lesson.page]};});
 d.reflection=pair(lesson.reflection);
 assert.equal(JSON.stringify(d.original),pristine);assert.equal(JSON.stringify(d.identity),identity);
 assert(Object.values(d.review).every(x=>x==='PENDING'));assert.equal(d.publicationAllowed,false);
 const validation=await validateDraft(d),raw=json(d),rel=`drafts/sggs/${id}.json`;
 const memberships=batches.filter(x=>x.collectionId==='sggs'&&x.groupIds.includes(id)).map(x=>x.id);
 assert.deepEqual(memberships,[index<2?'sggs-batch-0013':'sggs-batch-0014']);
 files.push({id,file:rel,sha256:sha(raw),normalizedSha256:validation.draftSha256,bytes:Buffer.byteLength(raw),lines:raw.split('\n').length-1,identity:d.identity,sectionOrder:d.original.sectionOrder,authorId:d.original.authorId,originalPages:[...new Set(d.original.lines.map(r=>r.page))],originalRows:d.original.lines.length,sections:d.sections.length,bilingualParagraphPairs:d.sections.length*3,wordNotes:d.wordNotes.length,batchIds:memberships,authorship:'NEW_ORIGINAL_ENGLISH_AND_PUNJABI_NO_COMPANION_ADAPTATION',validation});
 drafts.push({d,raw,rel});
}
const counts={groups:drafts.length,originalRows:files.reduce((n,x)=>n+x.originalRows,0),sections:files.reduce((n,x)=>n+x.sections,0),bilingualParagraphPairs:files.reduce((n,x)=>n+x.bilingualParagraphPairs,0),wordNotes:files.reduce((n,x)=>n+x.wordNotes,0),separateBilingualReflections:drafts.length};
assert.deepEqual(counts,{groups:8,originalRows:225,sections:75,bilingualParagraphPairs:225,wordNotes:24,separateBilingualReflections:8});
const lines=['# Siree Raag — provider groups109–116','','Original bilingual teaching draft for independent review. English and Punjabi; Simple, Detailed and Deep Study.','','All formal review gates remain PENDING. Publication is disallowed. Reflections are separate educational prompts, not scripture.','',`Scope: ${counts.groups} complete Mahalla1 / NANK provider groups; ${counts.originalRows} unchanged original rows; ${counts.sections} sections; ${counts.bilingualParagraphPairs} bilingual teaching paragraph pairs; ${counts.wordNotes} word notes; ${counts.separateBilingualReflections} separate bilingual reflections.`,''];
for(const {d,rel,raw} of drafts){
 lines.push(`## ${d.identity.unitId} — ${d.title.en}`,'',d.title.pa,'',`Canonical draft: ${rel}`,`Canonical raw SHA-256: ${sha(raw)}`,`Canonical normalized SHA-256: ${sha(JSON.stringify(d))}`,`Pinned original unit SHA-256: ${d.identity.unitSha256}`,`Author: ${d.author.name}`,'');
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
const manuscript=lines.join('\n').replace(/\n+$/u,'')+'\n';
const seen={en:new Set(),pa:new Set()};let checkedStrings=0,rowsChecked=0,sourceRecordsChecked=0,paragraphReferencesChecked=0;
for(const {d,raw} of drafts){
 assert(manuscript.includes(`Canonical raw SHA-256: ${sha(raw)}`));assert(manuscript.includes(`Canonical normalized SHA-256: ${sha(JSON.stringify(d))}`));
 assert(manuscript.includes(`Pinned original unit SHA-256: ${d.identity.unitSha256}`));
 for(const s of d.sections)for(const level of ['simple','detailed','deep'])for(const p of s[level]){
  for(const lang of ['en','pa']){const t=p.text[lang];assert(manuscript.includes(t));assert(!seen[lang].has(t),'Repeated '+lang+' teaching paragraph');seen[lang].add(t);checkedStrings++;}
  assert(manuscript.includes(`**English**\n\n${p.text.en}\n\n**ਪੰਜਾਬੀ**\n\n${p.text.pa}\n\nRows: ${p.lineIds.join(', ')}. Sources: ${p.sourceIds.join(', ')}.`));paragraphReferencesChecked++;
 }
 for(const n of d.wordNotes){for(const t of Object.values(n.meaning)){assert(manuscript.includes(t));checkedStrings++;}assert(manuscript.includes(`- **${n.term} · ${n.lineId}**\n\n${n.meaning.en}\n\n${n.meaning.pa}\n\nSources: ${n.sourceIds.join(', ')}.`));}
 for(const t of Object.values(d.reflection)){assert(manuscript.includes(t));checkedStrings++;}
 for(const r of d.original.lines){assert(manuscript.includes(`- **${r.id} · Ang ${r.page}, line ${r.printedLine}:** ${r.text}`));rowsChecked++;}
 for(const s of d.sources){assert(manuscript.includes(`- **${s.id}: ${s.label}**\n  ${s.url}\n  Locator: ${s.locator}\n  Inspection: ${s.inspection}; ${s.inspectedAt??'pinned source binding'}`));sourceRecordsChecked++;}
}
assert.equal(checkedStrings,514);assert.equal(rowsChecked,225);assert.equal(paragraphReferencesChecked,225);assert.equal(sourceRecordsChecked,18);
assert(!manuscript.includes('\ufffd'));assert(!manuscript.endsWith('\n\n'));
const manuscriptPath='review/sggs-sireeraag-109-116.md',receiptPath='research/sggs-sireeraag-109-116-receipt.json';
const batchMembership=batches.filter(x=>x.collectionId==='sggs'&&x.groupIds.some(id=>ids.includes(id))).map(x=>({id:x.id,inventoryGroups:x.groups,inventorySourceRows:x.sourceRows,submittedGroups:x.groupIds.filter(id=>ids.includes(id)),otherInventoryGroups:x.groupIds.filter(id=>!ids.includes(id)),inventoryStatusUnchanged:x.status,scope:'COHORT_SUBMISSION_ONLY_NO_INVENTORY_STATUS_CHANGE'}));
const researchFiles=[];
for(const rel of ['research/content-sireeraag-109-110.mjs','research/content-sireeraag-111-112.mjs','research/content-sireeraag-113-114.mjs','research/content-sireeraag-115-116.mjs','research/author-sireeraag-109-116.mjs','research/sggs-sireeraag-109-116-sources.json']){const raw=await fs.readFile(path.join(folder,rel));researchFiles.push({path:rel,sha256:sha(raw),bytes:raw.length,lines:raw.toString('utf8').split('\n').length-1});}
const reviewSensitivePoints=[
 {id:'4CR',points:['The bride language concerns spiritual relation, not social valuation by marital status.','Darpan58 arth’s apparent ਮਨਮੁਖ typo is named against the original ਗੁਰਮੁਖਿ; no original text is altered.','The greed-free subject in stanza6 is the Guru. The scale in stanza7 measures human life while the Divine remains ਅਤੁਲੁ.','ਮਨੂਆ concerns the limited mind, and ਸੋਚ in stanza8 is bodily purity.']},
 {id:'EN1',points:['ਸਰਬ ਪਿਆਰੁ is the all-loving Divine in Sahib Singh’s local reading.','The two ਸੋਇ references in stanza2 point to Guru and Divine respectively.','ਪਾਰੁ/ਪਾਰਿ retain the source’s noun/adverb distinction; future death and Jam imagery remain explicit.','The tongue-burning rebuke is explained as devotional rhetoric, and the final burning wish names ego/greed.','Past-action impressions, Divine will and release through Naam remain together.']},
 {id:'W2T',points:['The lotus image is dependence on water; no unrelated dry-lotus interpretation is imported.','The rainbird’s Swati-drop setting is identified as traditional poetic imagery; ਕਰਮਿ/grace and ਕਿਰਤੁ/prior action are distinct.','Water bears heat in the milk image; the chakvi is paired with the sun, not the moon.','ਗਣਤ ਗਣਾਵਣੀ is self-praise, and ਤ੍ਰਿਭਵਣ ਸੋਝੀ is awareness of Divine presence.','Sahib Singh’s qualified ਸੋਹੰ reading tests whether one’s disposition accords with the Divine; it is explicitly named.']},
 {id:'N2K',points:['The renunciation/travel critique addresses carried pride and inner wandering.','The Guru joins; the Divine receives the stanza3 prayer.','ਘਰ ਹੀ is the inward home, ਆਪੁ is self-importance, and stanza7 ਆਪਿ is personal effort.','ਅਭੁਲੁ is explained in the local field of being misled by Maya; the text’s Guru/Creator attribution remains.']},
 {id:'UY9',points:['The speaker’s ਹਉ ਮੁਈ confession remains; family members themselves are not labelled cheats.','ਖੋਟਾ ਖਰਾ ਨ ਕੋਇ follows Sahib Singh’s explicit qualification about personal effort without cancelling moral distinctions.','ਅਸਟ ਧਾਤੁ remains a traditional bodily expression, not a modern chemical claim; ਹਾਥ is depth.','ਸਾਖੁ remains in the original. Darpan61 prints ਸਾਥੁ in pad-arth while its stanza has ਸਾਖੁ; its companion interpretation is named and the spelling/gloss relation is explicitly reserved for qualified Punjabi review.','ਆਸਾ is local craving and the closing cosmic statement remains a prayer for remembrance.']},
 {id:'8EC',points:['Violent bodily ordeals are conditional practices being rejected as substitutes for Naam; prose is explanatory, not instructional.','The three-depth reading of ਸਚੁ ਆਚਾਰੁ follows Sahib Singh’s named Naam-remembrance interpretation and requires qualified contextual review; no unargued alternative is silently attributed.','Everyone’s dignity and one Divine light remain explicit immediately after criticism of rituals.','ਸਾਧੁ/ਸਾਧੂ ਜਨੈ are read through gurmukh fellowship; ਪੈਧਾ keeps the robe-of-honour image.','ਕਿੰਗੁਰੀ is interpreted through Divine life-current, not a physical-audio promise.']},
 {id:'AGB',points:['ਅੰਦਰੁ is the heart noun; the mansion image is applied inwardly.','ਆਗੈ is the hereafter; the Guru and Divine giving/helping remain explicit.','Parental bodily language is named as traditional; ਪਿਰਾਣੁ means remember and ਪਵਣੈ supplies breath.','The severe life/death assessment is explained in its spiritual register without devaluing human dignity.','The dream concerns attachment and mine/yours; stanza8’s infant fire is hunger.','The verified lotus/fish cross-reference to the earlier Mahalla1 shabad has its own inspected Darpan60 source and paragraph reference.']},
 {id:'LDR',points:['The mountain is the difficult spiritual ascent in Sahib Singh’s reading; the Guru joins and ferries.','ਸਚੈ ਥਾਨਿ is satsang, ਪਾਖਰੇ are saddles, and ਅਸਾਰ is lack of understanding.','ਦੋਹੀ is proclamation, ਖੇਲਸੀ completes life’s play, ਕਾਨੁ is reed, and ਭਾਹਿ is craving.','ਵੇਸਾਹੁ follows the local capital gloss; closing remembrance is prayer.','The complete8/16 boundary and separate following composition were checked on full Darpan64; the reference is explicitly scoped to boundary context.']}
];
const parity={status:'EXACT_CANONICAL_PROSE_ORIGINAL_REFERENCES_SOURCE_METADATA_AND_HASH_PARITY',originalRows:rowsChecked,teachingParagraphPairs:paragraphReferencesChecked,teachingNoteReflectionStrings:checkedStrings,sourceRecords:sourceRecordsChecked,manuscriptRawSha256:sha(manuscript),manuscriptBytes:Buffer.byteLength(manuscript),canonicalRawAndNormalizedHashesVerified:8,repeatedEnglishTeachingParagraphs:0,repeatedPunjabiTeachingParagraphs:0,publicationAllowed:false};
const receipt={schema:'glp.source-grounded-cohort-receipt.v1',cohort:'sggs-sireeraag-109-116',recordedAt:new Date().toISOString(),author:'ChatGPT',status:'COMPLETE_STRUCTURAL_DRAFT_READY_FOR_INDEPENDENT_MODEL_REVIEW',review:{independentEditorial:'PENDING',qualifiedGurbani:'PENDING',qualifiedPunjabi:'PENDING'},publicationAllowed:false,headAtBuild:execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim(),authoringContract:{path:'docs/FULL_GRANTH_AUTHORING_CONTRACT_20261129.md',sha256:protectedExpected['docs/FULL_GRANTH_AUTHORING_CONTRACT_20261129.md'],role:'ChatGPT authors source-bound bilingual teaching; actual Claude review follows separately; qualified review gates remain independent.'},scope:{collection:'sggs',sectionId:'Y3BC',sectionTitle:'Siree Raag',sectionOrders:[109,116],ids,originalAngRange:[58,64],authorId:'NANK',heading:'Mahalla1',levels:['simple','detailed','deep'],languages:['en','pa'],completeGroups:true,missingWithinAssignedCohort:[],adaptedPriorTeaching:false,companionAlignmentMatches:0},counts,batchMembership,sourceInspections:inspections.records,sourceInspectionLimits:inspections.limits,completeCommentaryHostMapping:inspections.completeCommentaryHostMapping,boundaryContext:inspections.contextOnly,privateSourceCacheDirectory:inspections.privateCacheDirectory,authorship:{method:'ORIGINAL_SOURCE_GROUNDED_EXPLANATION',summary:'All teaching, notes and separate reflections newly authored in English and Punjabi after reading all225pinned rows and the complete Darpan57–64page texts. Darpan supplies named local lexical and interpretive checks; the prose follows the original stanza progression and develops fresh educational close reading. No continuous modern commentary is reproduced.',subdivisions:'Each numbered stanza and Rahao is kept distinct in source order; the heading stays with the opening stanza. W2T has10numbered stanzas, UY9 has9, and the remaining six have8.',notes:'Three exact anchored original-prose word notes per group.',reflection:'One separate bilingual educational reflection per group.',crossReferences:'Only AGB stanza8’s lotus/fish comparison and LDR stanza8’s next-composition boundary receive separately scoped inspected page references.'},reviewSensitivePoints,verification:{strictIntake:'8/8 STRUCTURALLY_VALID_DRAFT_ONLY',allOriginalObjectsAndIdentityEqualVerifiedTemplates:true,allWordTermsPresentInExactPinnedRows:true,formalGatesUnchanged:true,sourceRuntimeCatalogInventoryEdits:false,Akal91to160R2Preserved:true,firstWaveControlFilesPreserved:true,manuscriptParity:parity},files,manuscript:{path:manuscriptPath,sha256:sha(manuscript),bytes:Buffer.byteLength(manuscript),lines:manuscript.split('\n').length-1,exactlyOneFinalNewline:true},researchFiles,protectedFiles:Object.entries(protectedExpected).map(([path,sha256])=>({path,sha256,unchanged:true})),limits:['Structural completion and author inspection declarations are not independent semantic, doctrinal, Punjabi, rights or publication approval.','No actual Claude review has yet been performed on this new cohort.','Only the named Sahib Singh commentary is claimed consulted; no unseen commentary is invented.','Darpan’s complete-shabad hosting differs from the original Ang breaks; host mapping is explicit.','Private source caches are hashed for inspection and are not republished as modern commentary.','The inventory batches remain NOT_AUTHORED inventory records; this receipt accounts only for the eight assigned complete groups.','The historical Akal91–160R1/R2 records and current R2 drafts/manuscript are preserved.','No runtime lessons are admitted and no publication or gate advancement is performed.']};
const outputs=[...drafts.map(x=>[x.rel,x.raw]),[manuscriptPath,manuscript],[receiptPath,json(receipt)],['review/sggs-sireeraag-109-116-parity.json',json(parity)],['review/sggs-sireeraag-109-116-validation.json',json({status:'ALL_EIGHT_STRUCTURALLY_VALID_DRAFT_ONLY',results:files.map(x=>x.validation),publicationAllowed:false})]];
for(const [rel] of outputs){try{await fs.access(path.join(folder,rel));throw Error('Refusing overwrite '+rel);}catch(error){if(error.code!=='ENOENT')throw error;}}
for(const [rel,raw] of outputs){await fs.mkdir(path.dirname(path.join(folder,rel)),{recursive:true});await fs.writeFile(path.join(folder,rel),raw,{flag:'wx'});}
for(const [rel,h] of Object.entries(protectedExpected))assert.equal(sha(await fs.readFile(path.join(root,rel))),h,rel+' changed during build');
console.log(json({counts,strictValidation:receipt.verification.strictIntake,parity,manuscript:receipt.manuscript,receipt:{path:receiptPath,sha256:sha(json(receipt)),bytes:Buffer.byteLength(json(receipt)),lines:json(receipt).split('\n').length-1},files:files.map(({id,sha256,originalRows,sections,bilingualParagraphPairs})=>({id,sha256,originalRows,sections,bilingualParagraphPairs}))}));
