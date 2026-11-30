// Source-grounded continuation amendment. Refuses stale inputs and preserves first-pass evidence.
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {validateDraft,authoringTemplate} from '../../../../../tools/full-granth-lesson-intake.mjs';

const root=fileURLToPath(new URL('../../../../../',import.meta.url));
const base=new URL('../',import.meta.url);
const ids='4CR EN1 W2T N2K UY9 8EC AGB LDR'.split(' ');
const sha=x=>createHash('sha256').update(x).digest('hex');
const json=x=>JSON.stringify(x,null,2)+'\n';
const responsePath='review/claude-sireeraag-109-116-continuation-r1-author-response.json';
const packPath='review/claude-sireeraag-109-116-continuation-r1-revision-pack.txt';
const requestPath='review/claude-sireeraag-109-116-continuation-r1-request.txt';
const validationPath='review/sggs-sireeraag-109-116-continuation-r1-validation.json';
const parityPath='review/sggs-sireeraag-109-116-continuation-r1-parity.json';
const manuscriptPath='review/sggs-sireeraag-109-116.md';
for(const path of [responsePath,packPath,requestPath,validationPath,parityPath]){
 try{await fs.access(new URL(path,base));throw Error('Refusing to overwrite '+path);}catch(e){if(e.code!=='ENOENT')throw e;}
}
const oldManuscript=await fs.readFile(new URL(manuscriptPath,base));
const receiptRaw=await fs.readFile(new URL('research/sggs-sireeraag-109-116-receipt.json',base));
const receipt=JSON.parse(receiptRaw);
assert.equal(sha(oldManuscript),receipt.manuscript.sha256,'initial manuscript lease');
assert.equal(sha(oldManuscript),'093205db3b39903a14bbdd4a3e41954274172400cc4388fab9de4c7bbdfdd909');
const amendmentsPath='research/sggs-sireeraag-109-116-continuation-r1-amendments.json';
const amendmentRaw=await fs.readFile(new URL(amendmentsPath,base));
const amendments=JSON.parse(amendmentRaw);
const sourcePath='research/sggs-sireeraag-109-116-continuation-r1-source-reinspection.json';
const sourceRaw=await fs.readFile(new URL(sourcePath,base));
const sourceReinspection=JSON.parse(sourceRaw);
for(const s of sourceReinspection.records){
 assert.equal(sha(await fs.readFile(s.textCachePath)),s.textSha256);
 assert.equal(sha(await fs.readFile(s.htmlCachePath)),s.htmlSha256);
}
const protectedInputs=receipt.protectedFiles.filter(x=>!x.path.includes('/drafts/')&&!x.path.includes('/review/'));
for(const p of protectedInputs)assert.equal(sha(await fs.readFile(new URL(p.path,new URL('../../../../../',import.meta.url)))),p.sha256,p.path);
const drafts=new Map(),before=new Map(),beforeRaw=new Map(),changes=[];
for(const id of ids){
 const raw=await fs.readFile(new URL('drafts/sggs/'+id+'.json',base));
 assert.equal(sha(raw),receipt.files.find(x=>x.id===id).sha256,id+' canonical lease');
 const d=JSON.parse(raw);drafts.set(id,d);before.set(id,structuredClone(d));beforeRaw.set(id,raw);
 assert(!raw.toString('utf8').includes('\ufffd'));
}
function get(id,pointer){
 let v=drafts.get(id);for(const key of pointer.split('/').slice(1))v=v[key];return v;
}
function change(id,pointer,after,finding){
 const keys=pointer.split('/').slice(1);let target=drafts.get(id);
 for(const key of keys.slice(0,-1))target=target[key];
 const key=keys.at(-1),old=target[key];
 assert.notDeepEqual(old,after,id+pointer+' no-op');
 changes.push({unitId:id,pointer,finding,before:structuredClone(old),after:structuredClone(after)});
 target[key]=after;
}
const unique=new Set();
for(const a of amendments.paragraphs){
 const d=drafts.get(a.unitId),i=d.sections.findIndex(s=>s.id===a.section);assert(i>=0);
 const key=a.unitId+'/'+a.section+'/'+a.level;assert(!unique.has(key));unique.add(key);
 for(const lang of ['en','pa'])change(a.unitId,'/sections/'+i+'/'+a.level+'/0/text/'+lang,a.text[lang],a.finding);
}
for(const a of amendments.extra){
 let value=a.value;
 if(a.replace){const old=get(a.unitId,a.pointer);assert.equal(old.split(a.replace.from).length-1,1);value=old.replace(a.replace.from,a.replace.to);}
 change(a.unitId,a.pointer,value,a.finding);
}
for(const level of ['simple','detailed','deep']){
 const pointer='/sections/0/'+level+'/0/sourceIds',old=get('LDR',pointer);
 assert(!old.includes('darpan-64'));change('LDR',pointer,[...old,'darpan-64'],'A10_SOURCE_SCOPE');
}
const inspectionNote=' Continuation R1: ChatGPT /root/pr_checks re-read complete local Darpan page texts57–64, completed at2026-11-30T01:23:40.413Z. Exact reread-cache hashes, retained retrieval identity, changed claims and limitations are in research/sggs-sireeraag-109-116-continuation-r1-source-reinspection.json and review/claude-sireeraag-109-116-continuation-r1-author-response.json. The inspectedAt field preserves the earlier author inspection; the new reinspection is recorded separately.';
for(const [id,d] of drafts)for(const [index,s] of d.sources.entries()){
 if(s.id==='original')continue;
 let locator=s.locator;
 if(id==='LDR'&&s.id==='darpan-64'){
  locator='Darpan0064.html, complete following Mahalla1 Ghar2 shabad ending8/17, the seventeen-ashtapadi count heading and first Mahalla3 shabad ending8/1/18. Two distinct uses: LDR stanza8 Deep confirms the separate next-composition boundary; LDR stanza1 at all depths uses the following Mahalla3 stanza4 pad-arth of ਪੇਈਅੜੈ as a named lexical comparison for the parental-home image and this present world. This comparison does not merge compositions or transfer their original rows.';
 }
 change(id,'/sources/'+index+'/locator',locator+inspectionNote,'SOURCE_REINSPECTION');
}
const reviewedAt=new Date().toISOString(),files=[],validations=[];
for(const [id,d] of drafts){
 const prior=before.get(id),template=await authoringTemplate('sggs',id);
 for(const key of ['identity','original','review','rights','status','publicationAllowed','author','title','reflection'])assert.deepEqual(d[key],prior[key],id+' '+key+' unchanged');
 assert.deepEqual(d.identity,template.identity);assert.deepEqual(d.original,template.original);
 assert.deepEqual(d.sections.map(s=>s.lineIds),prior.sections.map(s=>s.lineIds));
 assert.equal(d.sections.length,prior.sections.length);
 for(const [i,s] of d.sections.entries())for(const level of ['simple','detailed','deep']){
  assert.equal(s[level].length,prior.sections[i][level].length);
  assert.deepEqual(s[level].map(p=>p.lineIds),prior.sections[i][level].map(p=>p.lineIds));
 }
 assert(Object.values(d.review).every(x=>x==='PENDING'));assert.equal(d.publicationAllowed,false);
 const raw=json(d);assert(!raw.includes('\ufffd'));
 const validation=await validateDraft(d);validations.push({id,...validation});
 const ref=receipt.files.find(x=>x.id===id);
 files.push({id,path:'drafts/sggs/'+id+'.json',file:'drafts/sggs/'+id+'.json',beforeSha256:sha(beforeRaw.get(id)),sha256:sha(raw),normalizedSha256:validation.draftSha256,bytes:Buffer.byteLength(raw),lines:raw.split('\n').length-1,identity:d.identity,sectionOrder:d.original.sectionOrder,authorId:d.original.authorId,originalRows:d.original.lines.length,sections:d.sections.length,bilingualParagraphPairs:d.sections.length*3,wordNotes:d.wordNotes.length,batchIds:ref.batchIds,changed:true,validation});
}
const conventions={
 en:'Voice convention: Simple teaching describes the shabad’s address and prayer. Direct address attributed to the speaker belongs to the shabad’s literary voice; the separate reflection contains the learning prompt.',
 pa:'ਬੋਲੀ ਦੀ ਰੀਤ: ਸਰਲ ਸਿੱਖਿਆ ਸ਼ਬਦ ਦੇ ਸੰਬੋਧਨ ਅਤੇ ਅਰਦਾਸ ਨੂੰ ਸਮਝਾਉਂਦੀ ਹੈ। ਬੋਲਣ ਵਾਲੇ ਦੇ ਨਾਂ ਨਾਲ ਆਇਆ ਸਿੱਧਾ ਸੰਬੋਧਨ ਸ਼ਬਦ ਦੀ ਕਾਵਿ-ਆਵਾਜ਼ ਹੈ; ਸਿੱਖਣ ਲਈ ਵਿਚਾਰ-ਸਵਾਲ ਵੱਖਰੇ ਮਨਨ ਵਿੱਚ ਹੈ।'
};
const lines=[
 '# Siree Raag — provider groups109–116','',
 'Original bilingual teaching draft for independent review. English and Punjabi; Simple, Detailed and Deep Study.','',
 'All formal review gates remain PENDING. Publication is disallowed. Reflections are separate educational prompts, not scripture.','',
 'Scope: 8 complete Mahalla1 / NANK provider groups; 225 unchanged original rows; 75 sections; 225 bilingual teaching paragraph pairs; 24 word notes; 8 separate bilingual reflections.','',
 'Continuation R1: author corrections responding to the preserved actual Claude first review. The first authoring receipt and initial validation/parity reports remain historical snapshots. Current corrections, source anomalies, preserved questions and verification are in '+responsePath+'. The actual Claude follow-up is blocked by the reported CLI quota; no independent closure is claimed.','',
 conventions.en,'',conventions.pa,'',
 'Digest convention: the following raw, normalized and pinned-unit digests are computed or checked by the author’s structural tools. They are not independently verified by the first Claude reviewer and do not establish semantic, Punjabi, rights or scholarly approval.',''
];
for(const [id,d] of drafts){
 const file=files.find(x=>x.id===id),suffix=' (author structural check; not independently verified)';
 lines.push('## '+id+' — '+d.title.en,'',d.title.pa,'','Canonical draft: '+file.path,
  'Canonical raw SHA-256: '+file.sha256+suffix,
  'Canonical normalized SHA-256: '+file.normalizedSha256+suffix,
  'Pinned original unit SHA-256: '+d.identity.unitSha256+suffix,
  'Author: '+d.author.name,'');
 for(const s of d.sections){
  lines.push('### '+s.id+' — '+s.title.en,'',s.title.pa,'','#### Pinned original rows','');
  for(const lid of s.lineIds){const r=d.original.lines.find(x=>x.id===lid);lines.push('- **'+r.id+' · Ang '+r.page+', line '+r.printedLine+':** '+r.text);}
  lines.push('');
  for(const level of ['simple','detailed','deep']){
   lines.push('#### '+(level==='deep'?'Deep Study':level[0].toUpperCase()+level.slice(1)),'');
   for(const p of s[level])lines.push('**English**','',p.text.en,'','**ਪੰਜਾਬੀ**','',p.text.pa,'','Rows: '+p.lineIds.join(', ')+'. Sources: '+p.sourceIds.join(', ')+'.','');
  }
 }
 lines.push('### Word notes','');
 for(const n of d.wordNotes)lines.push('- **'+n.term+' · '+n.lineId+'**','',n.meaning.en,'',n.meaning.pa,'','Sources: '+n.sourceIds.join(', ')+'.','');
 lines.push('### Separate reflection','',d.reflection.en,'',d.reflection.pa,'','### Source declarations','');
 for(const s of d.sources)lines.push('- **'+s.id+': '+s.label+'**','  '+s.url,'  Locator: '+s.locator,'  Inspection: '+s.inspection+'; '+(s.inspectedAt??'pinned source binding'),'');
}
const manuscript=lines.join('\n').replace(/\n+$/u,'')+'\n';
let strings=0,rows=0,sourceRecords=0,paragraphPairs=0,titles=0;const seen={en:new Set(),pa:new Set()};
for(const [id,d] of drafts){
 const f=files.find(x=>x.id===id);
 assert(manuscript.includes('Canonical raw SHA-256: '+f.sha256));
 assert(manuscript.includes('Canonical normalized SHA-256: '+f.normalizedSha256));
 assert(manuscript.includes('Pinned original unit SHA-256: '+d.identity.unitSha256));
 for(const title of [d.title,...d.sections.map(s=>s.title)])for(const t of Object.values(title)){assert(manuscript.includes(t));titles++;}
 for(const s of d.sections)for(const level of ['simple','detailed','deep'])for(const p of s[level]){
  for(const lang of ['en','pa']){assert(manuscript.includes(p.text[lang]));assert(!seen[lang].has(p.text[lang]));seen[lang].add(p.text[lang]);strings++;}
  assert(manuscript.includes('**English**\n\n'+p.text.en+'\n\n**ਪੰਜਾਬੀ**\n\n'+p.text.pa+'\n\nRows: '+p.lineIds.join(', ')+'. Sources: '+p.sourceIds.join(', ')+'.'));paragraphPairs++;
 }
 for(const n of d.wordNotes){
  assert(d.original.lines.find(r=>r.id===n.lineId).text.includes(n.term));
  for(const t of Object.values(n.meaning)){assert(manuscript.includes(t));strings++;}
  assert(manuscript.includes('- **'+n.term+' · '+n.lineId+'**\n\n'+n.meaning.en+'\n\n'+n.meaning.pa+'\n\nSources: '+n.sourceIds.join(', ')+'.'));
 }
 for(const t of Object.values(d.reflection)){assert(manuscript.includes(t));strings++;}
 for(const r of d.original.lines){assert(manuscript.includes('- **'+r.id+' · Ang '+r.page+', line '+r.printedLine+':** '+r.text));rows++;}
 for(const s of d.sources){assert(manuscript.includes('- **'+s.id+': '+s.label+'**\n  '+s.url+'\n  Locator: '+s.locator+'\n  Inspection: '+s.inspection+'; '+(s.inspectedAt??'pinned source binding')));sourceRecords++;}
}
assert.equal(strings,514);assert.equal(rows,225);assert.equal(sourceRecords,18);assert.equal(paragraphPairs,225);assert.equal(titles,166);
assert(!manuscript.includes('\ufffd'));
const sourceAnomalies=[
 {id:'B1',source:'Darpan58; 4CR stanza2 row3A1G',observation:'The running gloss prints ਮਨਮੁਖ inside the expression for facing the Guru. Same-page stanza7 has ਸਨਮੁੱਖ; Darpan60’s gurmukh pad-arth supplies ਸਨਮੁਖ. This is an apparent slip within explanatory Punjabi, not a Gurbani variant.',status:'CONFIRMED_AND_REFINED; ORIGINAL_UNCHANGED'},
 {id:'B2',source:'Darpan61; UY9 stanza8 rowGW6T',observation:'Quoted stanza and pinned original have ਸਾਖੁ; pad-arth prints ਸਾਥੁ and gives companion. Running arth independently uses the companion sense. The original spelling and qualified question remain.',status:'CONFIRMED; QUALIFIED_PUNJABI_QUESTION_OPEN'},
 {id:'B3',source:'Darpan60; W2T fish-stanza running arth rowGTZY',observation:'Running arth ends with1 where the quoted stanza and pinned original have2.',status:'CONFIRMED; PINNED_NUMBERING_PRESERVED'},
 {id:'B4',source:'Darpan62; 8EC stanza7 rowDD6R',observation:'Pad-arth prints ਸਾਦੁ where the quoted stanza and pinned original have ਸਾਧੁ. Running arth supports gurmukh fellowship.',status:'CONFIRMED; NO_ORIGINAL_CHANGE'},
 {id:'B5',source:'Darpan59; EN1 stanza8 row0DUH',observation:'Pad-arth lemma prints ਪੁਰਾਨੁ; quoted stanza and pinned original have ਪਰਾਨੁ.',status:'CONFIRMED; NO_ORIGINAL_CHANGE'},
 {id:'B6',source:'Darpan60; N2K stanza5 rowV8DT',observation:'Pad-arth prints ਸਾਧਨ as one word; quoted stanza and pinned original have ਸਾ ਧਨ. Soul-bride gloss remains.',status:'CONFIRMED; NO_ORIGINAL_CHANGE'},
 {id:'B7',source:'Darpan60; W2T stanza3 rowNRG2',observation:'Pad-arth lemma prints ਕਿਰਤੁ ਪਾਇਆ; quoted stanza and pinned original have ਕਿਰਤੁ ਪਇਆ. Anchored ਕਿਰਤੁ note remains.',status:'CONFIRMED; NO_ORIGINAL_CHANGE'},
 {id:'B8',source:'Darpan62 stanza2 rowJDBX; Darpan58 rows2UDX,NU66,SLB8',observation:'Darpan62 stanza2 pad-arth closes with1. Darpan58 pad-arth forms ਰਵਿ ਰਹੇ, ਘਣੇ and ਵਿਗਾਸਿਆ differ from its stanza’s ਰਵਿ ਰਹੈ, ਘਣੋ and ਵਿਗਸਿਆ. These are non-exhaustive print/lemma observations, not authority to amend any original.',status:'CONFIRMED; NO_ORIGINAL_CHANGE'}
];
const dispositionSummaries={
 A1:'Complete Guru, rather than complete grace, is explicitly the agent in all three EN1 stanza3 depths, aligned to the named running arth.',
 A2:'W2T stanza6 keeps appreciation of Divine qualities and the absent-grace condition at all three depths.',
 A3:'W2T opening now names the Divine as creator and institutor of water-dependent life at every depth.',
 A4:'8EC stanza6 names ਸਚੁ as Naam-remembrance and specifies Divine/Guru grace; Deep relates this local gloss to stanza5 without settling the wider qualified question.',
 A5:'The apparent ਮਨਮੁਖ slip is diagnosed within the commentary’s Punjabi gloss-idiom rather than presented as a different Gurbani reading. New inspection limits refine the historical receipt.',
 A6:'A separate current non-exhaustive anomaly record names B1–B8. The original first-submission receipt is preserved with its exact hash; it is not silently rewritten.',
 A7:'Both Detailed and Deep in8EC stanza7 now place honour from the world before arrival in Divine presence, preserving the robe image.',
 A8:'AGB stanza5 removes the unsupported cremation-rite attribution and joins the final clauses through counted-breath dependence as the decree.',
 A9:'EN1 rahao Deep now calls ਪੂਛਹੁ an imperative invitation, consistent with Detailed and the named arth.',
 A10:'LDR opening now explains the natal-home image as this present life with separately declared Darpan64 Mahalla3 stanza4 lexical comparison and paragraph source references.',
 A11:'Eight targeted Deep passages replace recurring modern/scientific disclaimers with agent, condition, stanza-progression or lexical close reading. The spiritual-dignity safeguard remains where relevant. Existing substantive EN1 closing and AGB rahao close readings are retained.',
 A12:'All eight directly instructive Simple passages identified in the full Simple audit are changed to describe the shabad’s address. A bilingual manuscript voice convention is stated.',
 A13:'All24 raw/normalized/unit digest headers identify the author structural check and lack of independent verification; an introductory convention describes the exact limit.'
};
const qualifiedQuestions=[
 {id:'C1',locus:'UY9 stanza8 GW6T, Darpan61; compare stanza2 YRQ6',status:'OPEN',question:'Is the pad-arth ਸਾਥੁ a stray gloss from stanza2 or an intentional treatment of ਸਾਖੁ? The first-review hypothesis is plausible but unproved. Running arth independently uses companion; no original emendation.'},
 {id:'C2',locus:'8EC stanza5 83GC and stanza6 XKHS, Darpan62',status:'OPEN; LEXICAL_AMENDMENT_MADE',question:'Qualified review of the local ਸਚੁ ਆਚਾਰੁ reading remains. Punjabi rendering of abstract truth no longer uses theological ਨਿਰਾਕਾਰ; stanza6 corroboration is explicitly reported.'},
 {id:'C3',locus:'UY9 stanza1 E57B, Darpan61',status:'OPEN; SOURCE_FORM_NOW_EXPLICIT',question:'Qualified Punjabi assessment of ਹਉ ਮੁਈ remains; first-person feminine source gloss is now reported explicitly and the literary speaker is distinguished from the commentator.'},
 {id:'C4',locus:'W2T stanza9 GLGL, Darpan60',status:'OPEN',question:'Confirm the Punjabi learner-facing distinction between the literal ਸੋਹੰ expression and Sahib Singh’s local test of disposition.'},
 {id:'C5',locus:'N2K LTHE/JCGJ/V8DT; W2T GLGL/CANQ',status:'OPEN',question:'Set stable context-sensitive English vocabulary for ਆਪਿ and ਆਪੁ. Supplemental correction removes the false shared-spelling assertion; original vowel marks are retained.'},
 {id:'C6',locus:'EN1 66R3; W2T NRG2; N2K LTHE; 8EC XKHS',status:'OPEN',question:'Confirm grace terminology with agent specified per locus. EN1 complete-Guru and8EC Divine/Guru agents are now explicit rather than imposed uniformly.'},
 {id:'C7',locus:'W2T stanza1 656S, Darpan60',status:'OPEN; UNSOURCED_PREFIX_INFERENCE_REMOVED',question:'Word note now reports only the directly supplied love gloss and related Punjabi forms; any further morphological explanation needs its own qualified basis.'},
 {id:'C8',locus:'UY9 stanza7 S45P, Darpan61',status:'OPEN',question:'Assess ਮੁਹੇ ਮੁਹਿ against Darpan’s normalised ਮੁਹਿ ਮੁਹਿ; no new morphological claim added.'},
 {id:'C9',locus:'4CR stanza7 Z214, Darpan58',status:'OPEN',question:'Confirm the wording describing the double-vowel spelling and Darpan’s reading instruction; exact original ਤੋੁਲਾਇਸੀ is unchanged.'},
 {id:'C10',locus:'UY9 stanza4 YYRW, Darpan61',status:'OPEN',question:'Assess learner-facing register for ਅਸਟ ਧਾਤੁ; the named traditional body expression remains and no modern constituent list is introduced.'}
];
const parity={schema:'glp.authoring.current-parity.v1',status:'EXACT_CANONICAL_PROSE_ORIGINAL_REFERENCES_SOURCE_METADATA_AND_HASH_PARITY',recordedAt:reviewedAt,cohort:'sggs-sireeraag-109-116',revision:'continuation-r1',strictValidDrafts:8,originalRows:rows,teachingParagraphPairs:paragraphPairs,teachingNoteReflectionStrings:strings,titleStrings:titles,sourceRecords,canonicalRawAndNormalizedHashesVerified:8,repeatedEnglishTeachingParagraphs:0,repeatedPunjabiTeachingParagraphs:0,manuscriptRawSha256:sha(manuscript),manuscriptBytes:Buffer.byteLength(manuscript),allPinnedOriginalsAndIdentitiesMatchTemplates:true,allFormalGatesPending:true,publicationAllowed:false,limits:'Builder verification of source identity, structural validity and exact text parity only; no independent semantic, doctrinal, rights or qualified Punjabi approval.'};
const reviewReportPath='review/claude-sireeraag-109-116-findings.md';
const reviewReportRaw=await fs.readFile(new URL(reviewReportPath,base));
const response={
 schema:'glp.authoring.claude-review-response.v1',cohort:'Siree Raag109–116',revision:'continuation-r1',author:'ChatGPT /root/pr_checks',recordedAt:reviewedAt,headAtAmendment:execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim(),
 status:'AUTHOR_CORRECTED_FOCUSED_MODEL_RECHECK_BLOCKED_QUOTA',
 inputReview:{path:reviewReportPath,sha256:sha(reviewReportRaw),scope:'Actual Claude first-pass report preserved unchanged. It reports full manuscript/source reading but explicitly does not claim hash, identity or canonical parity verification.'},
 firstSubmissionReceipt:{path:'research/sggs-sireeraag-109-116-receipt.json',sha256:sha(receiptRaw),role:'Historical first-submission snapshot, retained unchanged. Current source limits and revised manuscripts are described by this amendment.'},
 amendmentInput:{path:amendmentsPath,sha256:sha(amendmentRaw)},sourceReinspection:{path:sourcePath,sha256:sha(sourceRaw),records:sourceReinspection.records,limits:sourceReinspection.limits},
 scope:{changedDrafts:8,changedParagraphPairs:amendments.paragraphs.length,extraProseFields:amendments.extra.length,changedCanonicalFields:changes.length,unchangedOriginalRows:225,sections:75,bilingualParagraphPairs:225,wordNotes:24},
 findingDispositions:Object.entries(dispositionSummaries).map(([id,rationale])=>({id,status:'AUTHOR_RESPONSE_IMPLEMENTED; INDEPENDENT_RECHECK_PENDING',rationale,canonicalChanges:changes.filter(c=>c.finding.split('+').includes(id)||c.finding.startsWith(id+'_')).map(c=>({unitId:c.unitId,pointer:c.pointer}))})),
 sourceInspectionLimits:['These observations are non-exhaustive, not a complete textual apparatus.','All source anomalies concern the named modern commentary host; no original Gurbani is changed.','The refined B1 diagnosis concerns explanatory ਸਨਮੁਖ/ਮਨਮੁਖ, not a variant of original ਗੁਰਮੁਖਿ.','The B2 spelling-to-gloss question is unresolved; repeated print slips elsewhere do not decide it.','Only one named commentary was inspected. Original and later inspection times are distinct.'],
 sourceAnomalies,qualifiedQuestions,
 additionalAuthorCorrection:{id:'AUTHOR_EXTRA_01',locus:'N2K stanza7 Deep, LTHE/JCGJ',rationale:'The prior English phrase shared spelling was inaccurate because ਆਪਿ and ਆਪੁ differ in final vowel marks; replacement states the visible difference and grammatical roles. Punjabi paragraph already used the accurate nearby-forms description.'},
 voiceConvention:conventions,manuscriptHeaderConvention:'Author-computed/checked raw, normalized and original-unit hashes; not independently verified by first Claude reviewer.',
 changes,files,manuscript:{path:manuscriptPath,beforeSha256:sha(oldManuscript),sha256:sha(manuscript),bytes:Buffer.byteLength(manuscript),lines:manuscript.split('\n').length-1},
 verification:parity,
 modelRecheck:{status:'BLOCKED_QUOTA',attemptedForThisRevision:false,requestPath,reason:'Root reports actual Claude CLI weekly-limit HTTP429 on the concurrent authorised review lane, with no review text. No retry or invocation was made for this revision. The prepared request remains unexecuted; no reset date is inferred.'},
 review:{independentEditorial:'PENDING',qualifiedGurbani:'PENDING',qualifiedPunjabi:'PENDING'},publicationAllowed:false,
 limits:['No independent closure is claimed for author amendments.','All ten named qualified questions remain open; clarifying a source report does not replace qualified review.','No source/runtime/catalog/inventory or central manifest changes are made by this script.','Historical first-pass reports and original authoring records remain unchanged.']
};
const pack=['# Siree Raag109–116 — continuation R1 full amendment record','','Author corrections only. Actual Claude first-pass review is preserved. Focused follow-up is blocked by reported CLI quota; all three formal gates remain PENDING and publicationAllowed=false.','', '## Findings',''];
for(const d of response.findingDispositions)pack.push('### '+d.id,'',d.rationale,'');
pack.push('## Exact canonical field amendments','');
for(const [i,c] of changes.entries())pack.push('### '+(i+1)+'. '+c.finding+' — '+c.unitId+c.pointer,'','BEFORE',typeof c.before==='string'?c.before:JSON.stringify(c.before),'','AFTER',typeof c.after==='string'?c.after:JSON.stringify(c.after),'');
pack.push('## Current non-exhaustive source anomaly record','',JSON.stringify(sourceAnomalies,null,2),'','## Qualified questions remain open','',JSON.stringify(qualifiedQuestions,null,2),'','## Bilingual voice convention','',conventions.en,'',conventions.pa,'','## Digest convention','',response.manuscriptHeaderConvention,'','## Verification','',JSON.stringify(parity,null,2),'');
const packText=pack.join('\n').replace(/\n+$/u,'')+'\n';
const request=[
 'Perform a focused independent Claude follow-up on ChatGPT’s continuation-R1 corrections for Siree Raag provider groups109–116. This request is PREPARED, NOT EXECUTED: the current CLI review lane is blocked by quota. Do not approve, edit, publish, merge, admit or advance any gate.',
 'Repo: '+root,
 'Evidence base: evidence/full-granth/authoring/wave-20261129-02',
 'Read the COMPLETE preserved review/claude-sireeraag-109-116-findings.md, new '+responsePath+', new '+packPath+', and source reinspection record '+sourcePath+'.',
 'Current manuscript: '+manuscriptPath+'; author-computed SHA-256 '+sha(manuscript)+'; '+Buffer.byteLength(manuscript)+' bytes; '+(manuscript.split('\n').length-1)+' lines.',
 'Current full amendment pack author-computed SHA-256 '+sha(packText)+'. Do not claim verification of these digests unless actually computed.',
 'Read all eight complete original groups and all changed paragraphs in the current manuscript, together with each changed stanza’s neighboring context. Use continuous bounded Read calls; disclose any truncation or omission.',
 'Independently read complete local Darpan page texts57–64 at /Users/stevekhangura/Projects/glp001-full-granth-20261129/review-sources/darpan-0057.txt through darpan-0064.txt. Read whole sources, not author-selected quotations. Disclose HTML access if used.',
 'Check all thirteen A findings against exact current text. In particular: EN1 complete-Guru grace and imperative ਪੂਛਹੁ; W2T Divine creation agency and conditional appreciation of virtues;8EC specific simran gift and honour-before-arrival sequence; AGB fire attribution and counted-breath decree; LDR separately scoped present-world lexical comparison. Check substantive depth after removing repetitive disclaimers, consistent Simple voice, and author-computed digest markers.',
 'Check C2 Punjabi abstract-truth replacement, C3 first-person feminine source report, C7 removal of unsourced prefix inference, and additional correction of ਆਪਿ/ਆਪੁ shared-spelling wording. All C1–C10 remain qualified questions, not claims that a model may close a scholarly gate.',
 'Check bilingual fidelity, new omissions or unsupported inferences and any weakening of prior source caution. Distinguish the author’s source-anomaly observations from a proven typographical history. Do not treat repeated modern print anomalies as proof resolving ਸਾਖੁ.',
 'Report bounded dispositions on the specific amendments, new material findings first, and remaining qualified questions separately. Name every file/range/source actually read and all checks not performed. No process-success or author-validation result is approval.',
 'All three formal gates remain PENDING; publicationAllowed=false. No tool with write capability is required.'
].join('\n')+'\n';
for(const [id,d] of drafts)assert.equal(sha(await fs.readFile(new URL('drafts/sggs/'+id+'.json',base))),sha(beforeRaw.get(id)),id+' final input lease');
assert.equal(sha(await fs.readFile(new URL(manuscriptPath,base))),sha(oldManuscript));
for(const [id,d] of drafts)await fs.writeFile(new URL('drafts/sggs/'+id+'.json',base),json(d));
await fs.writeFile(new URL(manuscriptPath,base),manuscript);
for(const [path,content] of [[responsePath,json(response)],[packPath,packText],[requestPath,request],[validationPath,json({schema:'glp.cohort-validation.v1',recordedAt:reviewedAt,cohort:'sggs-sireeraag-109-116',revision:'continuation-r1',drafts:validations,publicationAllowed:false})],[parityPath,json(parity)]])await fs.writeFile(new URL(path,base),content,{flag:'wx'});
assert.equal(sha(await fs.readFile(new URL('research/sggs-sireeraag-109-116-receipt.json',base))),sha(receiptRaw));
assert.equal(sha(await fs.readFile(new URL(reviewReportPath,base))),sha(reviewReportRaw));
console.log(json({status:response.status,canonicalFieldsChanged:changes.length,paragraphPairsChanged:amendments.paragraphs.length,drafts:files.length,sourceRows:rows,parity,response:{path:responsePath,sha256:sha(json(response))},pack:{path:packPath,sha256:sha(packText)},request:{path:requestPath,sha256:sha(request)}}));
