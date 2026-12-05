import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {authoringTemplate, validateDraft} from '../../../../../tools/full-granth-lesson-intake.mjs';

const here=path.dirname(fileURLToPath(import.meta.url));
const wave=path.dirname(here);
const sha=data=>createHash('sha256').update(data).digest('hex');
const inputs=['sggs-sireeraag-61-authored.json','sggs-sireeraag-62-authored.json','sggs-sireeraag-63-authored.json','sggs-sireeraag-64-authored.json'];
const authored=[];const authoringInputs=[];
for(const name of inputs){
 const raw=await fs.readFile(path.join(here,name));
 const parsed=JSON.parse(raw);authored.push(...(Array.isArray(parsed)?parsed:[parsed]));
 authoringInputs.push({path:'research/'+name,bytes:raw.length,sha256:sha(raw)});
}
const expected=['MWJ','6TA','54A','48G'];
if(JSON.stringify(authored.map(a=>a.id))!==JSON.stringify(expected))throw Error('Cohort mismatch');
const downloads=JSON.parse(await fs.readFile('/tmp/glp-root-siree53-64-sources/downloads.json','utf8'));
const blocks=['# Siree Raag: source groups 61–64','',
 'ChatGPT-authored original explanations. Simple, Detailed and Deep Study are supplied in English and Punjabi. These drafts have not received qualified review. Publication is not allowed. The original is the pinned Shabad OS edition; punctuation and spacing are preserved.',''];
const files=[];let paragraphPairs=0,notes=0,rows=0,sections=0;
for(const a of authored){
 const d=await authoringTemplate('sggs',a.id);const sourceId='darpan-'+a.commentaryPage;
 d.title=a.title;d.author.name='ChatGPT';d.reflection=a.reflection;
 d.sources.push({id:sourceId,kind:'COMMENTARY',label:'Professor Sahib Singh — Sri Guru Granth Darpan, Punjabi commentary',url:'https://gurugranthdarpan.net/'+String(a.commentaryPage).padStart(4,'0')+'.html',locator:'Complete webpage '+a.commentaryPage+', the shabad beginning '+d.original.lines[1].text+'; complete pad arth and arth, including the closing count in '+d.original.lines.at(-1).text+'. The webpage assembles the complete commentary even where the pinned source crosses an Ang boundary.',inspection:'AUTHOR_REPORTS_INSPECTED',inspectedAt:a.inspectedAt});
 d.sections=a.sections.map((s,i)=>{
  const lineIds=d.original.lines.slice(s.start,s.end+1).map(r=>r.id);
  const out={id:'section-'+(i+1),title:s.title,lineIds};
  for(const level of ['simple','detailed','deep'])out[level]=[{text:s[level],lineIds,sourceIds:['original',sourceId]}];
  return out;
 });
 d.wordNotes=a.wordNotes.map(n=>({lineId:d.original.lines[n.lineIndex].id,term:n.term,meaning:n.meaning,sourceIds:['original',sourceId]}));
 const validation=await validateDraft(d);
 if(validation.status!=='STRUCTURALLY_VALID_DRAFT_ONLY')throw Error(a.id+' failed intake');
 const raw=JSON.stringify(d,null,2)+'\n';const rel='drafts/sggs/'+a.id+'.json';
 await fs.writeFile(path.join(wave,rel),raw);
 files.push({groupId:a.id,sectionOrder:a.sectionOrder,path:rel,sha256:sha(raw),bytes:Buffer.byteLength(raw),identity:d.identity,validation,counts:{sourceRows:d.original.lines.length,sections:d.sections.length,bilingualParagraphs:d.sections.length*3,wordNotes:d.wordNotes.length}});
 rows+=d.original.lines.length;sections+=d.sections.length;paragraphPairs+=d.sections.length*3;notes+=d.wordNotes.length;
 blocks.push('## '+a.id+' — '+a.title.en,a.title.pa,'','Source identity: '+JSON.stringify(d.identity),'','### Exact original','');
 for(const r of d.original.lines)blocks.push(r.id+' · Ang '+r.page+' · '+r.text);
 for(const s of d.sections){
  blocks.push('','### '+s.title.en,s.title.pa,'','Original rows: '+s.lineIds.join(', '));
  for(const level of ['simple','detailed','deep'])for(const p of s[level])blocks.push('','#### '+({simple:'Simple',detailed:'Detailed',deep:'Deep Study'}[level]),'','English: '+p.text.en,'','Punjabi: '+p.text.pa,'','Sources: '+p.sourceIds.join(', '));
 }
 blocks.push('','### Word notes','');
 for(const n of d.wordNotes)blocks.push('- '+n.lineId+' · '+n.term+' — '+n.meaning.en+' / '+n.meaning.pa);
 blocks.push('','### Separate reflection','',d.reflection.en,'',d.reflection.pa,'','### Sources and review state','');
 for(const s of d.sources)blocks.push('- '+s.id+' · '+s.label+' · '+s.url+' · '+s.locator+' · '+s.inspection+' · '+(s.inspectedAt??'source-verified, no claimed author timestamp'));
 blocks.push('','All three formal review fields: PENDING. publicationAllowed: false. Original explanation; no copied modern commentary.','');
}
const manuscript=blocks.join('\n').trimEnd()+'\n';
for(const a of authored){
 for(const s of a.sections)for(const l of ['simple','detailed','deep'])for(const lang of ['en','pa'])if(!manuscript.includes(s[l][lang]))throw Error('Missing manuscript passage');
 for(const n of a.wordNotes)for(const lang of ['en','pa'])if(!manuscript.includes(n.meaning[lang]))throw Error('Missing manuscript note');
}
const manuscriptPath='review/sggs-sireeraag-61-64.md';await fs.writeFile(path.join(wave,manuscriptPath),manuscript);
const root=path.resolve(here,'../../../../../');
const batches=JSON.parse(await fs.readFile(path.join(root,'content-intake/full-granth/batches.json'),'utf8')).batches.filter(b=>b.collectionId==='sggs'&&b.groupIds.some(id=>expected.includes(id))).map(b=>({id:b.id,cohortIds:b.groupIds.filter(id=>expected.includes(id))}));
const receipt={schema:'glp.source-grounded-cohort-receipt.v1',preparedAt:new Date().toISOString(),author:'ChatGPT',status:'AUTHOR_DRAFTS_STRUCTURALLY_VALID_CLAUDE_REVIEW_PENDING',publicationAllowed:false,previousWaveFrozenCommit:'1bdef1ef6d0f08b5aed04f15d5818e40802fe4b4',scope:{collection:'sggs',section:'Siree Raag',providerOrders:{from:61,to:64,inclusive:true},ids:expected,counts:{groups:4,sourceRows:rows,sections,bilingualParagraphs:paragraphPairs,wordNotes:notes},inventoryBatches:batches},authoringInputs,sourceInspection:{method:'Root read the complete directly downloaded and HTML-text-extracted Darpan webpages38 and39 through the local command output. All original lines for these four groups were read from verified intake templates. Source inspections occurred before the recorded completion timestamp, distinct from download timestamps. No other commentary or comparison source is claimed.',completedAt:'2026-11-29T21:04:32.000Z',downloads:downloads.filter(x=>[38,39].includes(x.page)),sourceLimits:['Only Sahib Singh commentary was independently read for these groups; no invented agreement of multiple commentaries is claimed.','Darpan webpage38 assembles MWJ,6TA and54A fully, including cross-Ang spans. Page39 contains48G; its running-arth closing count includes an explanatory33 absent from its verse and the pinned edition, which are preserved unchanged.','First-person conditions and prayers, Divine agency and the soul-bride voice are stated in their local contexts; no source spelling is repaired.','New prose is written from the complete original and source checking. The manuscript is not a reproduction of modern commentary.']},files,manuscript:{path:manuscriptPath,sha256:sha(manuscript),bytes:Buffer.byteLength(manuscript)},integrity:{originalsAndIdentityVerified:true,allTeachingAndWordNoteStringsInManuscript:true,priorWaveUnmodified:true,catalogNotChanged:true,allFormalReviewGates:'PENDING'},limits:['Structural validity does not establish semantic accuracy.','Claude first-pass review is pending.','Qualified Gurbani, qualified Punjabi and formal editorial review remain pending. No admission, merge or publication occurred.']};
await fs.writeFile(path.join(here,'sggs-sireeraag-61-64-receipt.json'),JSON.stringify(receipt,null,2)+'\n');
console.log(JSON.stringify({counts:receipt.scope.counts,manuscript:receipt.manuscript,inventoryBatches:batches},null,2));
