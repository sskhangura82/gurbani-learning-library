import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {authoringTemplate,validateDraft} from '../../../../../tools/full-granth-lesson-intake.mjs';
import {groups,inspections,supplementalInspections} from './sireeraag-65-76-content.mjs';

const root=fileURLToPath(new URL('../../../../../',import.meta.url));
const base='evidence/full-granth/authoring/wave-20261129-02';
const cohort='sggs-sireeraag-65-76';
const expected='N1W DPP 8WE 0CJ 73L BD5 2GS Y54 GFF AMT X5N HYC'.split(' ');
const replace=process.argv.includes('--replace-owned');
const assert=(x,m)=>{if(!x)throw Error(m);};
const sha=x=>createHash('sha256').update(x).digest('hex');
const read=async p=>fs.readFile(path.join(root,p));
const hashFile=async p=>({path:p,sha256:sha(await read(p)),bytes:(await read(p)).length});
const json=async p=>JSON.parse(await read(p));
const pp=x=>JSON.stringify(x,null,2)+'\n';
assert(JSON.stringify(groups.map(x=>x.id))===JSON.stringify(expected),'Exact cohort IDs/order required');
const manifest=await json('collections/source-data/sggs/manifest.json');
const batches=(await json('content-intake/full-granth/batches.json')).batches;
const section=manifest.sections.find(x=>x.name.Latn==='Siree Raag');
const providerGroups=manifest.units.filter(x=>x.sectionId===section.id);
const outputDir=path.join(root,base,'drafts/sggs');
await fs.mkdir(outputDir,{recursive:true});
await fs.mkdir(path.join(root,base,'review'),{recursive:true});
const rendered=[
 '# Siree Raag — provider groups 65–76',
 '',
 'AI-assisted original educational explanations in English and Punjabi, at Simple, Detailed and Deep Study levels. Gurbani is presented separately from explanation. All independent editorial, qualified Gurbani and qualified Punjabi review remains PENDING. Publication is disallowed.',
 '',
 'Scope: twelve complete pinned provider groups, 184 original rows, Angs 39–44. Each draft contains five meaningful sections: opening stanza with its heading, Rahao, and stanzas 2–4. Groups 65–70 are Mahalla 4 (Guru Ram Das, provider RAMD); groups 71–76 are Mahalla 5 (Guru Arjan, provider ARJN). Provider group numbers are inventory locators; the original shabad counters remain unchanged.',
 '',
 'Commentary actually read: Professor Sahib Singh, Sri Guru Granth Darpan, complete webpages 39–44. Page 39 supplied preceding-boundary context and page 44 supplied following-boundary context. Commentary webpages and pinned Ang boundaries differ; each source record names the complete shabad location actually inspected. No unconsulted commentary, lexicon or historical source is claimed.',
 '',
 'The explanations are newly authored from the exact originals, with brief attributed grammatical and interpretive checkpoints from Darpan. They are not copied translations. The research receipt records precise inputs, inspection times, boundaries and limits.',
 ''
];
const receipts=[];
for(const g of groups){
 assert(providerGroups[g.order-1]?.id===g.id,'Provider section position mismatch: '+g.id);
 const draft=await authoringTemplate('sggs',g.id);
 const expectedRows=({"2GS":19,Y54:11,X5N:19})[g.id]??15;
 assert(draft.original.lines.length===expectedRows,'Unexpected original row count: '+g.id);
 const expectedAuthor=g.order<=70?'RAMD':'ARJN';
 assert(providerGroups[g.order-1].authorId===expectedAuthor&&g.providerAuthorId===expectedAuthor,'Provider author transition mismatch: '+g.id);
 assert(g.mahalla===(g.order<=70?4:5),'Mahalla transition mismatch: '+g.id);
 assert(draft.original.lines[0].text.includes('ਮਹਲਾ '+({4:'੪',5:'੫'})[g.mahalla]),'Original heading mismatch: '+g.id);
 assert(g.sections.length===5,'Five sections required: '+g.id);
 assert(g.sections[0].range[0]===1&&g.sections.at(-1).range[1]===expectedRows&&g.sections.every((s,i)=>i===0||s.range[0]===g.sections[i-1].range[1]+1),'Continuous row ownership required: '+g.id);
 draft.title=g.title;
 draft.author={name:'ChatGPT',method:'ORIGINAL_SOURCE_GROUNDED_EXPLANATION'};
 const inspection=inspections[g.page];
 draft.sources.push({
  id:'darpan',kind:'COMMENTARY',
  label:'Professor Sahib Singh — Sri Guru Granth Darpan, Punjabi commentary',
  url:inspection.url,
  locator:'Complete webpage '+g.page+'; Siree Raag Mahala '+g.mahalla+', full shabad beginning '+draft.original.lines[1].text+' and ending '+draft.original.lines.at(-1).text+'; Pad Arth and Arth, stanzas 1–4 and Rahao. Pinned source Angs '+[...new Set(draft.original.lines.map(r=>r.page))].join(', ')+'.',
  inspection:'AUTHOR_REPORTS_INSPECTED',inspectedAt:inspection.inspectedAt
 });
 draft.sections=g.sections.map((s,i)=>{
  const lineIds=draft.original.lines.slice(s.range[0]-1,s.range[1]).map(r=>r.id);
  const output={id:g.id.toLowerCase()+'.'+(i===1?'rahao':'stanza'+(i===0?1:i)),title:s.title,lineIds};
  for(const level of ['simple','detailed','deep'])output[level]=[{text:s[level],lineIds:[...lineIds],sourceIds:['original','darpan']}];
  return output;
 });
 draft.wordNotes=g.notes.map(n=>({lineId:draft.original.lines[n.row-1].id,term:n.term,meaning:n.meaning,sourceIds:['original','darpan']}));
 draft.reflection=g.reflection;
 const validation=await validateDraft(draft);
 const rel='drafts/sggs/'+g.id+'.json';
 const outputPath=path.join(root,base,rel);
 if(replace){
  try{const prior=JSON.parse(await fs.readFile(outputPath,'utf8'));assert(prior.identity?.collectionId==='sggs'&&prior.identity?.unitId===g.id,'Refusing unrelated overwrite');}
  catch(e){if(e.code!=='ENOENT')throw e;}
 }
 const raw=pp(draft);
 await fs.writeFile(outputPath,raw,replace?{}:{flag:'wx'});
 const ownedBatch=batches.filter(b=>b.collectionId==='sggs'&&b.groupIds.includes(g.id));
 assert(ownedBatch.length===1,'Expected one inventory batch for '+g.id);
 const batch=ownedBatch[0];
 assert(batch.groupHashes[batch.groupIds.indexOf(g.id)]===draft.identity.unitSha256,'Batch identity mismatch: '+g.id);
 const words={};for(const level of ['simple','detailed','deep'])words[level]=Object.fromEntries(['en','pa'].map(l=>[l,draft.sections.reduce((n,s)=>n+s[level].reduce((m,p)=>m+p.text[l].trim().split(/\s+/u).length,0),0)]));
 const m=manifest.units.find(x=>x.id===g.id);
 const chunk=manifest.chunks.find(x=>x.id===m.chunkId);
 receipts.push({
  id:g.id,sectionOrder:g.order,mahalla:g.mahalla,providerAuthorId:g.providerAuthorId,path:rel,identity:draft.identity,sourcePages:[...new Set(draft.original.lines.map(r=>r.page))],
  originalRows:draft.original.lines.length,sections:draft.sections.length,bilingualParagraphs:draft.sections.reduce((n,s)=>n+s.simple.length+s.detailed.length+s.deep.length,0),
  wordNotes:draft.wordNotes.length,words,draftSha256:sha(raw),draftBytes:Buffer.byteLength(raw),
  batch:{id:batch.id,sectionId:batch.sectionId,sectionTitle:batch.sectionTitle,unitIndexInBatch:batch.groupIds.indexOf(g.id)+1,unitSha256:batch.groupHashes[batch.groupIds.indexOf(g.id)]},
  pinnedChunk:{path:path.posix.join('collections/source-data/sggs',chunk.path),sha256:chunk.sha256,bytes:chunk.bytes},
  commentary:{id:'darpan',url:inspection.url,locator:draft.sources[1].locator,inspectedAt:inspection.inspectedAt,retrievalReference:inspection.reference},
  adaptation:'NONE; fresh original bilingual prose authored for this pinned source group',
  cautions:g.cautions,validation,review:{...draft.review},publicationAllowed:false
 });
 rendered.push('## '+g.id+' — '+g.title.en,'',g.title.pa,'',
  'Source identity: '+draft.identity.editionId+'; group '+g.id+'; SHA-256 '+draft.identity.unitSha256+'.',
  'Original Angs: '+[...new Set(draft.original.lines.map(r=>r.page))].join(', ')+'. Provider Siree Raag order: '+g.order+'. Mahalla '+g.mahalla+'; provider author '+g.providerAuthorId+'.',
  'Commentary: [Professor Sahib Singh, Darpan webpage '+g.page+']('+inspection.url+'), full shabad ending '+g.counter+'; inspected '+inspection.inspectedAt+'.','',
  '### Reading notes','',...g.cautions.map(c=>'- '+c),'');
 for(const s of draft.sections){
  rendered.push('### '+s.title.en,'',s.title.pa,'','#### Gurbani — exact pinned source','');
  for(const id of s.lineIds){const r=draft.original.lines.find(x=>x.id===id);rendered.push(r.text,'','*Source row '+r.id+' · Ang '+r.page+'*','');}
  for(const [level,label] of [['simple','Simple'],['detailed','Detailed'],['deep','Deep Study']]){
   rendered.push('#### '+label,'');
   for(const p of s[level])rendered.push('**English**',p.text.en,'','**ਪੰਜਾਬੀ**',p.text.pa,'','*Rows: '+p.lineIds.join(', ')+' · Sources: '+p.sourceIds.join(', ')+'*','');
  }
 }
 rendered.push('### Word notes','');
 for(const n of draft.wordNotes)rendered.push('**'+n.term+'** — source row '+n.lineId,'',n.meaning.en,'',n.meaning.pa,'');
 rendered.push('### Personal reflection — separate from Gurbani','',draft.reflection.en,'',draft.reflection.pa,'','---','');
}
const manuscript=rendered.join('\n').replace(/\n+$/,'')+'\n';
const manuscriptRel='review/'+cohort+'.md';
await fs.writeFile(path.join(root,base,manuscriptRel),manuscript);
let checkedStrings=0;
for(const r of receipts){
 const d=await json(base+'/'+r.path);
 for(const s of d.sections)for(const level of ['simple','detailed','deep'])for(const p of s[level])for(const lang of ['en','pa']){assert(manuscript.includes(p.text[lang]),'Missing manuscript paragraph '+r.id);checkedStrings++;}
 for(const n of d.wordNotes)for(const lang of ['en','pa']){assert(manuscript.includes(n.meaning[lang]),'Missing manuscript word note '+r.id);checkedStrings++;}
 for(const lang of ['en','pa']){assert(manuscript.includes(d.reflection[lang]),'Missing manuscript reflection '+r.id);checkedStrings++;}
 const fresh=await authoringTemplate('sggs',r.id);assert(JSON.stringify(fresh.original)===JSON.stringify(d.original),'Original changed: '+r.id);
}
const totals={groups:receipts.length,originalRows:receipts.reduce((n,r)=>n+r.originalRows,0),sections:receipts.reduce((n,r)=>n+r.sections,0),bilingualParagraphs:receipts.reduce((n,r)=>n+r.bilingualParagraphs,0),wordNotes:receipts.reduce((n,r)=>n+r.wordNotes,0)};
assert(totals.groups===12&&totals.originalRows===184&&totals.sections===60,'Cohort total mismatch');
const sourceInputs=await Promise.all(['docs/FULL_GRANTH_AUTHORING_CONTRACT_20261129.md','collections/source-data/sggs/manifest.json','content-intake/full-granth/batches.json','collections/source-reader/source-lock.mjs'].map(hashFile));
const inputScripts=await Promise.all([(base+'/research/sireeraag-65-76-content.mjs'),(base+'/research/build-sireeraag-65-76.mjs')].map(hashFile));
const batchIds=[...new Set(receipts.map(r=>r.batch.id))];
const receipt={
 schema:'glp.authoring-source-and-adaptation.v1',recordedAt:new Date().toISOString(),author:'ChatGPT',
 roleAuthority:'User continuation instruction relayed by /root on 2026-11-29: write original teaching first, then actual Claude review.',
 scope:'Siree Raag provider groups 65–76; 12 complete source groups; 184 original rows; Angs 39–44',
 expectedIds:expected,completedIds:receipts.map(r=>r.id),missingIds:[],withheldIds:[],
 method:'Fresh original English and Punjabi explanations at Simple, Detailed and Deep Study. Five manually authored meaningful sections per shabad cover the heading, opening stanza, Rahao and stanzas 2–4. Complete exact pinned originals and complete consulted Darpan webpages were read; commentary language is not copied. No legacy teaching adapted.',
 sourceInputs,inputScripts,supplementalSourceInspections:supplementalInspections.map(v=>({...v,inspection:'AUTHOR_REPORTS_INSPECTED'})),sourceInspections:Object.entries(inspections).map(([p,v])=>({page:Number(p),author:'Professor Sahib Singh',work:'Sri Guru Granth Darpan',...v,inspection:'AUTHOR_REPORTS_INSPECTED'})),
 timestampMethod:'The clock tool returned actual UTC wall times after the relevant complete source reads. Second-resolution observations are represented with .000Z; they were not inferred from filenames, publication dates or another author’s receipts.',
 boundaryNotes:[
  'Webpage 39 contains preceding Mahalla 3 Shabad 64 and the first Mahalla 4 Shabad 65; Shabad 64 is context only.',
  'N1W crosses pinned Angs 39–40; its complete commentary is on webpage 39.',
  'BD5 crosses pinned Angs 41–42; its complete commentary and author-count note are on webpage 41.',
  'BD5 preserves the cumulative counters 33 + 31 + 6 = 70. The immediately following 2GS begins Mahalla 5, Ghar 1, with counter 4.1.71.',
  'The first six authored groups are provider RAMD, Guru Ram Das, Mahalla 4; the last six are provider ARJN, Guru Arjan, Mahalla 5. Manifest author IDs and exact original headings are both checked.',
  '2GS and X5N each contain 19 pinned rows, Y54 contains 11, and the remaining nine contain 15: 38 + 11 + 135 = 184.',
  'X5N crosses pinned Angs 43–44; its complete commentary is on webpage 43.',
  'Webpage 44 was read completely, including following Shabad 77. That boundary group is not claimed as authored here.'
 ],
 inventoryBatchMembership:batchIds.map(id=>{const b=batches.find(x=>x.id===id);return {id,collectionId:b.collectionId,sectionId:b.sectionId,sectionTitle:b.sectionTitle,allBatchGroupIds:b.groupIds,authoredHere:b.groupIds.filter(x=>expected.includes(x)),notClaimedHere:b.groupIds.filter(x=>!expected.includes(x)),inventoryStatus:b.status};}),
 totals,receipts,
 manuscript:{path:manuscriptRel,sha256:sha(manuscript),bytes:Buffer.byteLength(manuscript),canonicalTeachingAndWordNotesAndReflectionsChecked:checkedStrings,allPresent:true},
 engineeringChecks:{allTwelvePassStrictIntake:true,exactOriginalMatchesFreshVerifiedTemplates:true,allOriginalRowsOwnedExactlyOnce:true,everyLevelCoversEveryAssignedRow:true,mahallaAndProviderAuthorTransitionVerified:true,allEnglishPunjabiParagraphsAndNotesPresentInManuscript:true,allReviewFieldsPending:true,publicationAllowed:false},
 review:{independentEditorial:'PENDING',qualifiedGurbani:'PENDING',qualifiedPunjabi:'PENDING',subsequentReviewerRequested:'Claude; no independent review performed by this author'},
 applicationStatus:{newAdmittedGroups:0,newPublishedGroups:0},
 limitations:[
  'Source-inspection and original-authorship records are author declarations, not independent proof of semantic accuracy.',
  'Only the pinned original and the named Darpan commentary were used for this cohort; no other commentary, lexicon, manuscript or historical study is claimed.',
  'Darpan’s supplied grammatical referents and contextual glosses are attributed; no consensus across unconsulted traditions is asserted.',
  'No qualified Gurbani or qualified Punjabi review has occurred. Structural validation does not establish doctrinal, linguistic or rights approval.',
  'All work is held evidence only. No original source, application runtime, catalog, intake inventory, earlier-wave artifact or another cohort was modified by this cohort assembly.'
 ]
};
await fs.writeFile(path.join(root,base,'research',cohort+'-receipt.json'),pp(receipt));
console.log(pp({status:'AUTHORING_COHORT_STABLE_FOR_INDEPENDENT_REVIEW',totals,manuscript:base+'/'+manuscriptRel,receipt:base+'/research/'+cohort+'-receipt.json',checkedStrings,batchIds}));
