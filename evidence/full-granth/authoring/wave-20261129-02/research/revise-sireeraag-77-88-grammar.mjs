// One-field Punjabi auxiliary correction following the actual precision report.
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {validateDraft} from '../../../../../tools/full-granth-lesson-intake.mjs';
const root=fileURLToPath(new URL('../../../../../',import.meta.url));
const wave=path.join(root,'evidence/full-granth/authoring/wave-20261129-02');
const ids='KEC QNL 2KY K2W UUS YYN 4FH XNX 5BC MLH MPA X4T'.split(' ');
const sha=x=>createHash('sha256').update(x).digest('hex');
const json=x=>JSON.stringify(x,null,2)+'\n';
const responsePath='review/claude-sireeraag-77-88-grammar-author-response.json';
const manuscriptPath='review/sggs-sireeraag-77-88.md';
const packPath='review/claude-sireeraag-77-88-grammar-revision-pack.txt';
try {
  const prior=JSON.parse(await fs.readFile(path.join(wave,responsePath)));
  for(const f of prior.canonicalOutputs)assert.equal(sha(await fs.readFile(path.join(wave,f.path))),f.afterSha256);
  assert.equal(sha(await fs.readFile(path.join(wave,manuscriptPath))),prior.manuscript.afterSha256);
  console.log('ALREADY_APPLIED_EXACT_OUTPUTS_VERIFIED');process.exit(0);
} catch(e) {if(e.code!=='ENOENT')throw e;}
const drafts={},before={},bytes={},files=[];
for(const id of ids){bytes[id]=await fs.readFile(path.join(wave,`drafts/sggs/${id}.json`));drafts[id]=JSON.parse(bytes[id]);before[id]=structuredClone(drafts[id]);}
assert.equal(sha(bytes.X4T),'6aaad2f4a19e2f58bb0ec230347ef1f78b17798b4dec84f160696d5ed596f9f3');
const pointer='/sections/3/detailed/0/text/pa';
const old=before.X4T.sections[3].detailed[0].text.pa;
assert.equal(old.split('ਦਾਤਾਂ ਮੰਨਿਆ ਹੈ।').length,2);
const corrected=old.replace('ਦਾਤਾਂ ਮੰਨਿਆ ਹੈ।','ਦਾਤਾਂ ਮੰਨਿਆ ਗਿਆ ਹੈ।');
drafts.X4T.sections[3].detailed[0].text.pa=corrected;
const manuscriptBefore=await fs.readFile(path.join(wave,manuscriptPath),'utf8');
assert.equal(sha(manuscriptBefore),'dc340164d890a99e029300e40788cbc2ebf6da079618b09b7da3f5659a6c1cb5');
const historyNames=['review/claude-sireeraag-77-88-r2-author-response.json','review/claude-sireeraag-77-88-r2-revision-pack.txt','review/claude-sireeraag-77-88-r2-manuscript-parity.json'];
const history=[];for(const name of historyNames){const raw=await fs.readFile(path.join(wave,name));history.push({path:name,sha256:sha(raw)});}
for(const id of ids){
 const current=json(drafts[id]);const validation=await validateDraft(drafts[id]);
 assert.equal(validation.status,'STRUCTURALLY_VALID_DRAFT_ONLY');
 const restored=structuredClone(drafts[id]);if(id==='X4T')restored.sections[3].detailed[0].text.pa=old;
 assert.deepEqual(restored,before[id]);
 files.push({id,path:`drafts/sggs/${id}.json`,beforeSha256:sha(bytes[id]),afterSha256:sha(current),changed:id==='X4T',validation});
}
assert.equal(manuscriptBefore.split(old).length,2);
let manuscript=manuscriptBefore.replace(old,corrected);
const oldHeader='Canonical SHA-256: '+sha(bytes.X4T),newHeader='Canonical SHA-256: '+files.find(f=>f.id==='X4T').afterSha256;
assert.equal(manuscript.split(oldHeader).length,2);manuscript=manuscript.replace(oldHeader,newHeader);
let strings=0,rows=0,sourceRecords=0;
for(const id of ids){
 const d=drafts[id],start=manuscript.indexOf('## '+id+' — '),next=manuscript.indexOf('\n## ',start+5);
 assert(start>=0);const body=manuscript.slice(start,next<0?undefined:next);
 assert(body.includes('Canonical SHA-256: '+files.find(f=>f.id===id).afterSha256));
 for(const row of d.original.lines){assert(body.includes(row.text));rows++;}
 for(const section of d.sections)for(const level of ['simple','detailed','deep'])for(const p of section[level])for(const lang of ['en','pa']){assert(body.includes(p.text[lang]));strings++;}
 for(const note of d.wordNotes)for(const lang of ['en','pa']){assert(body.includes(note.meaning[lang]));strings++;}
 for(const lang of ['en','pa']){assert(body.includes(d.reflection[lang]));strings++;}
 for(const source of d.sources){assert(body.includes('  Locator: '+source.locator+'\n  Inspection: '+source.inspection+'; '+(source.inspectedAt??'pinned source binding')));sourceRecords++;}
}
assert.equal(strings,432);assert.equal(rows,188);assert.equal(sourceRecords,24);
const response={
 schema:'glp.bounded-post-review-language-amendment.v1',recordedAt:new Date().toISOString(),author:'ChatGPT',
 cohort:'sireeraag-77-88',basis:'review/claude-sireeraag-77-88-precision-findings.md, section5',
 scope:'One Punjabi passive auxiliary in X4T Detailed. No new interpretation or source reading; every other canonical field is unchanged.',
 changes:[{id:'X4T',pointer,before:old,after:corrected,reason:'Add ਗਿਆ to express the passive already carried by the unchanged English sentence.'}],
 sourceInspection:'No new source inspection claimed for this grammatical amendment.',
 historicalEvidenceClarification:'The precision report notes that the R2-3 response sourceRef combines two loci: the parenthetical living-beings phrase belongs to the ending, not the Rahao. Current teaching already distinguishes them; the historical R2 record is preserved and this note does not silently rewrite it.',
 canonicalOutputs:files,manuscript:{path:manuscriptPath,beforeSha256:sha(manuscriptBefore),afterSha256:sha(manuscript),bytes:Buffer.byteLength(manuscript)},
 historicalEvidencePreserved:history,verification:{sourceRows:rows,teachingNoteReflectionStrings:strings,sourceRecordsChecked:sourceRecords,canonicalHashHeadersVerified:true,strictIntake:'12/12 STRUCTURALLY_VALID_DRAFT_ONLY',onlyOneCanonicalFieldChanged:true},
 modelReviewOfThisAmendment:'PENDING_BOUNDED_ONE_FIELD_RECHECK',
 formalReview:{independentEditorial:'PENDING',qualifiedGurbani:'PENDING',qualifiedPunjabi:'PENDING'},publicationAllowed:false
};
const pack=['Siree Raag77–88 — one-field grammar amendment','','Only X4T '+pointer+' changes. Original, sources, identity, rights and gates are unchanged.', 'BEFORE',old,'','AFTER',corrected,'','UNCHANGED ENGLISH',drafts.X4T.sections[3].detailed[0].text.en,'','ORIGINAL ROWS',...drafts.X4T.sections[3].lineIds.map(id=>{const r=drafts.X4T.original.lines.find(x=>x.id===id);return r.id+' | '+r.text;}),'', 'CURRENT MANUSCRIPT SHA-256 '+sha(manuscript),'','All formal gates PENDING; publicationAllowed=false.'].join('\n')+'\n';
await fs.writeFile(path.join(wave,'drafts/sggs/X4T.json'),json(drafts.X4T));
await fs.writeFile(path.join(wave,manuscriptPath),manuscript);
await fs.writeFile(path.join(wave,responsePath),json(response),{flag:'wx'});
await fs.writeFile(path.join(wave,packPath),pack,{flag:'wx'});
for(const h of history)assert.equal(sha(await fs.readFile(path.join(wave,h.path))),h.sha256);
console.log(JSON.stringify({response:responsePath,pack:packPath,manuscript:response.manuscript,verification:response.verification},null,2));
