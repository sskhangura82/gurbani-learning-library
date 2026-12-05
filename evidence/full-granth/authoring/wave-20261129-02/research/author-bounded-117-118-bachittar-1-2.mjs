// Evidence-only authoring build. Never admits a lesson to the reader.
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {authoringTemplate,validateDraft} from '../../../../../tools/full-granth-lesson-intake.mjs';
import {lessons as sggs} from './content-sireeraag-117-118.mjs';
import {lessons as dasam} from './content-bachittar-1-2.mjs';
const wave=fileURLToPath(new URL('../',import.meta.url));
const root=fileURLToPath(new URL('../../../../../',import.meta.url));
const sha=x=>createHash('sha256').update(x).digest('hex');
const json=x=>JSON.stringify(x,null,2)+'\n';
const pair=a=>({en:a[0],pa:a[1]});
const sourceFile='research/bounded-117-118-bachittar-1-2-sources.json';
const sourceRaw=await fs.readFile(path.join(wave,sourceFile));
const research=JSON.parse(sourceRaw);
const cohorts=[{key:'sireeraag-117-118',collection:'sggs',title:'Siree Raag, groups117–118',lessons:sggs,expectedRows:[20,28],sectionId:'Y3BC'},
 {key:'bachittar-1-2',collection:'dasam',title:'Bachittar Natak, groups1–2',lessons:dasam,expectedRows:[7,6],sectionId:'9HTU'}];
const gates={independentEditorial:'PENDING',qualifiedGurbani:'PENDING',qualifiedPunjabi:'PENDING'};
const batches=JSON.parse(await fs.readFile(path.join(root,'content-intake/full-granth/batches.json'))).batches;
const alignments=JSON.parse(await fs.readFile(path.join(root,'content-intake/full-granth/alignments.json')));
const protectedPaths=['collections/learning/catalog.json','collections/source-reader/source-lock.mjs',
 'content-intake/full-granth/batches.json','content-intake/full-granth/alignments.json',
 'evidence/full-granth/authoring/KKH/candidate.json',
 'evidence/full-granth/authoring/wave-20261129/manifest.json',
 'evidence/full-granth/authoring/wave-20261129-02/review/claude-continuation-20261130-quota-block.json'];
const protectedFiles=await Promise.all(protectedPaths.map(async p=>({path:p,sha256:sha(await fs.readFile(path.join(root,p)))})));
// Hash local source caches, but commit no modern commentary or scan bytes.
for(const src of research.records){
 const cache=path.join(research.privateCacheDirectory,src.cacheHtml??'narain-volume1.pdf');
 assert.equal(sha(await fs.readFile(cache)),src.rawSha256);
 if(src.cacheText)assert.equal(sha(await fs.readFile(path.join(research.privateCacheDirectory,src.cacheText))),src.textSha256);
 for(const v of src.visualEvidence??[])assert.equal(sha(await fs.readFile(path.join(research.privateCacheDirectory,v.path))),v.sha256);
 assert(Date.parse(src.inspectedAt)<=Date.now());
}
const allStrings={en:new Set(),pa:new Set()};
const output=[];
for(const c of cohorts){
 const drafts=[],files=[],lines=[`# ${c.title}`,'','Original ChatGPT English/Punjabi teaching at Simple, Detailed and Deep Study levels.','All formal gates PENDING; publicationAllowed=false. No independent model review has been performed for this cohort.',''];
 for(const [i,lesson] of c.lessons.entries()){
  assert.equal(lesson.collection,c.collection);
  assert.equal(alignments.matches.filter(x=>x.collectionId===c.collection&&x.groupId===lesson.id).length,0);
  const d=await authoringTemplate(c.collection,lesson.id),original=json(d.original),identity=json(d.identity);
  assert.equal(d.original.sectionOrder,lesson.order);assert.equal(d.original.sectionId,c.sectionId);
  assert.equal(d.original.lines.length,c.expectedRows[i]);
  const source=research.records.find(s=>s.id===lesson.source);assert(source);
  d.title=pair(lesson.title);d.author={name:'ChatGPT — original source-grounded bilingual teaching; independent review pending',method:'ORIGINAL_SOURCE_GROUNDED_EXPLANATION'};
  d.sources.push({id:source.id,kind:'COMMENTARY',label:source.author+' — '+source.work+'; directly inspected Punjabi commentary',url:source.url,locator:lesson.locator+' Inspection record: '+sourceFile+'. Original explanations newly authored; source-specific readings are attributed.',inspection:'AUTHOR_REPORTS_INSPECTED',inspectedAt:source.inspectedAt});
  d.sections=lesson.sections.map(s=>{
   const lineIds=d.original.lines.slice(s.from,s.to+1).map(r=>r.id),out={id:s.id,title:pair(s.title),lineIds};
   assert.equal(lineIds.length,s.to-s.from+1);
   for(const level of ['simple','detailed','deep'])out[level]=[{text:pair(s[level]),lineIds,sourceIds:['original',source.id]}];
   return out;
  });
  d.wordNotes=lesson.notes.map(n=>({lineId:d.original.lines[n.row].id,term:n.term,meaning:n.meaning,sourceIds:['original',source.id]}));
  d.reflection=pair(lesson.reflection);
  assert.equal(json(d.original),original);assert.equal(json(d.identity),identity);
  assert.deepEqual(d.review,gates);assert.equal(d.publicationAllowed,false);
  const validation=await validateDraft(d),raw=json(d),rel=`drafts/${c.collection}/${lesson.id}.json`;
  const batchIds=batches.filter(b=>b.collectionId===c.collection&&b.groupIds.includes(lesson.id)).map(b=>b.id);assert.equal(batchIds.length,1);
  files.push({id:lesson.id,file:rel,sha256:sha(raw),normalizedSha256:validation.draftSha256,bytes:Buffer.byteLength(raw),identity:d.identity,sectionOrder:d.original.sectionOrder,originalRows:d.original.lines.length,sections:d.sections.length,bilingualParagraphPairs:d.sections.length*3,wordNotes:d.wordNotes.length,batchIds,validation});
  drafts.push({d,raw,rel});
  lines.push(`## ${lesson.id} — ${d.title.en}`,'',d.title.pa,'',`Canonical draft: ${rel}`,`Canonical raw SHA-256: ${sha(raw)}`,`Canonical normalized SHA-256: ${sha(JSON.stringify(d))}`,`Pinned original unit SHA-256: ${d.identity.unitSha256}`,'');
  for(const s of d.sections){
   lines.push(`### ${s.id} — ${s.title.en}`,'',s.title.pa,'','#### Pinned original rows','');
   for(const lid of s.lineIds){const r=d.original.lines.find(r=>r.id===lid);lines.push(`- **${r.id} · ${c.collection==='sggs'?'Ang':'Page'} ${r.page}, line ${r.printedLine??'not supplied'}:** ${r.text}`);}
   for(const level of ['simple','detailed','deep']){
    lines.push('',`#### ${level==='deep'?'Deep Study':level[0].toUpperCase()+level.slice(1)}`,'');
    for(const p of s[level])lines.push('**English**','',p.text.en,'','**ਪੰਜਾਬੀ**','',p.text.pa,'',`Rows: ${p.lineIds.join(', ')}. Sources: ${p.sourceIds.join(', ')}.`,'');
   }
  }
  lines.push('### Word notes','');
  for(const n of d.wordNotes)lines.push(`- **${n.term} · ${n.lineId}**`,'',n.meaning.en,'',n.meaning.pa,'',`Sources: ${n.sourceIds.join(', ')}.`,'');
  lines.push('### Separate reflection','',d.reflection.en,'',d.reflection.pa,'','### Source declarations','');
  for(const src of d.sources)lines.push(`- **${src.id}: ${src.label}**`,`  ${src.url}`,`  Locator: ${src.locator}`,`  Inspection: ${src.inspection}; ${src.inspectedAt??'pinned source binding'}`,'');
 }
 const manuscript=lines.join('\n').replace(/\n+$/u,'')+'\n',manuscriptPath=`review/${c.collection}-${c.key}.md`;
 let strings=0,rows=0,paragraphs=0,sourceRecords=0;
 for(const {d,raw} of drafts){
  assert(manuscript.includes(`Canonical raw SHA-256: ${sha(raw)}`));
  for(const s of d.sections)for(const l of ['simple','detailed','deep'])for(const p of s[l]){
   assert(manuscript.includes(`**English**\n\n${p.text.en}\n\n**ਪੰਜਾਬੀ**\n\n${p.text.pa}\n\nRows: ${p.lineIds.join(', ')}. Sources: ${p.sourceIds.join(', ')}.`));paragraphs++;
   for(const lang of ['en','pa']){assert(!allStrings[lang].has(p.text[lang]),'repeated teaching');allStrings[lang].add(p.text[lang]);strings++;}
  }
  for(const n of d.wordNotes)for(const t of Object.values(n.meaning)){assert(manuscript.includes(t));strings++;}
  for(const t of Object.values(d.reflection)){assert(manuscript.includes(t));strings++;}
  for(const r of d.original.lines){assert(manuscript.includes(r.text));rows++;}
  for(const s of d.sources){assert(manuscript.includes(`  Locator: ${s.locator}`));assert(manuscript.includes(`  Inspection: ${s.inspection}; ${s.inspectedAt??'pinned source binding'}`));sourceRecords++;}
 }
 const counts={groups:drafts.length,originalRows:rows,sections:files.reduce((n,f)=>n+f.sections,0),bilingualParagraphPairs:paragraphs,wordNotes:files.reduce((n,f)=>n+f.wordNotes,0),separateBilingualReflections:drafts.length};
 const parity={status:'EXACT_CANONICAL_PROSE_ORIGINAL_REFERENCES_SOURCE_METADATA_AND_HASH_PARITY',originalRows:rows,teachingParagraphPairs:paragraphs,teachingNoteReflectionStrings:strings,sourceRecords,repeatedTeachingParagraphs:0,publicationAllowed:false};
 const receipt={schema:'glp.source-grounded-cohort-receipt.v1',cohort:c.key,recordedAt:new Date().toISOString(),author:'ChatGPT',status:'COMPLETE_STRUCTURAL_DRAFT_MODEL_REVIEW_UNPERFORMED',headAtBuild:execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim(),review:gates,publicationAllowed:false,counts,
  scope:'Complete assigned source groups; new writing only. No companion prose adapted and no runtime admission.',
  files,manuscript:{path:manuscriptPath,sha256:sha(manuscript),bytes:Buffer.byteLength(manuscript)},
  sourceInspections:{path:sourceFile,sha256:sha(sourceRaw),inspectedIds:[...new Set(c.lessons.map(l=>l.source))]},
  batchMembership:files.map(f=>({id:f.id,batchIds:f.batchIds,scope:'COHORT_SUBMISSION_ONLY_NO_INVENTORY_STATUS_CHANGE'})),
  verification:parity,protectedFiles,limits:['Structural and bilingual presence checks are not semantic approval.','Author checked EN/PA meaning against inspected source; independent and qualified review remain PENDING.','Claude quota evidence preserved. Zero new Claude calls, reports or completed reviews.','No copied modern commentary or source scans committed. Rights review remains PENDING.']};
 // Refuse to overwrite an existing authoring record.
 for(const p of [...drafts.map(x=>x.rel),manuscriptPath,`research/${c.collection}-${c.key}-receipt.json`,`review/${c.collection}-${c.key}-parity.json`]){
  try{await fs.access(path.join(wave,p));throw Error('Output already exists '+p);}catch(e){if(e.code!=='ENOENT')throw e;}
 }
 for(const {raw,rel} of drafts)await fs.writeFile(path.join(wave,rel),raw,{flag:'wx'});
 await fs.writeFile(path.join(wave,manuscriptPath),manuscript,{flag:'wx'});
 await fs.writeFile(path.join(wave,`research/${c.collection}-${c.key}-receipt.json`),json(receipt),{flag:'wx'});
 await fs.writeFile(path.join(wave,`review/${c.collection}-${c.key}-parity.json`),json(parity),{flag:'wx'});
 output.push({key:c.key,counts,parity});
}
for(const p of protectedFiles)assert.equal(sha(await fs.readFile(path.join(root,p.path))),p.sha256);
console.log(json(output));
