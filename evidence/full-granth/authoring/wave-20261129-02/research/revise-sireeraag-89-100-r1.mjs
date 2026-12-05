// Bounded source-grounded correction; preserves initial writing and review history.
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {validateDraft,authoringTemplate} from '../../../../../tools/full-granth-lesson-intake.mjs';

const base=new URL('../',import.meta.url);
const sha=x=>createHash('sha256').update(x).digest('hex');
const json=x=>JSON.stringify(x,null,2)+'\n';
const ids='KV5 FG3 GP9 0T7 WJD AJW 741 MPH FYG 26Z LN4 6CH'.split(' ');
const responsePath='review/claude-sireeraag-89-100-r1-author-response.json';
try{await fs.access(new URL(responsePath,base));throw Error('Refusing to overwrite R1 response');}catch(e){if(e.code!=='ENOENT')throw e;}
const path='drafts/sggs/WJD.json',raw=await fs.readFile(new URL(path,base));
const d=JSON.parse(raw),before=structuredClone(d);
const manuscriptPath='review/sggs-sireeraag-89-100.md';
const oldManuscript=await fs.readFile(new URL(manuscriptPath,base),'utf8');
assert.equal(sha(oldManuscript),'9a373bfa79e706e8b333c8199a7f8aa4947a863da9b07c3b7ce6f6b72e6c25c3');
const changes=[];
function change(pointer,after,finding){
 const keys=pointer.split('/').slice(1);let target=d;
 for(const key of keys.slice(0,-1))target=target[key];
 const key=keys.at(-1),old=target[key];assert.equal(typeof old,'string');assert.notEqual(old,after);
 changes.push({unitId:'WJD',pointer,finding,before:old,after});target[key]=after;
}
change('/sections/2/simple/0/text/en',
 'Body, while the soul-husband lives in your house, everyone addresses you respectfully. When that vulnerable companion leaves, no one asks after you.', 'Optional3');
change('/sections/2/simple/0/text/pa',
 'ਹੇ ਕਾਇਆਂ, ਜਿਤਨਾ ਚਿਰ ਜੀਵਾਤਮਾ-ਕੰਤ ਤੇਰੇ ਘਰ ਵਿੱਚ ਹੈ, ਹਰ ਕੋਈ ਤੈਨੂੰ ਆਦਰ ਨਾਲ ਬੁਲਾਉਂਦਾ ਹੈ। ਉਹ ਨਿਮਾਣਾ ਸਾਥੀ ਤੁਰ ਜਾਵੇ ਤਾਂ ਤੇਰੀ ਵਾਤ ਕੋਈ ਨਹੀਂ ਪੁੱਛਦਾ।', 'Optional3');
change('/sections/3/simple/0/text/en',
 'Soul, remember the Divine Husband while you are in this world, pictured as your parental home; you will then dwell peacefully in the hereafter, pictured as the marital home. Meet the Guru and learn good conduct and how to live; then suffering will not overtake you.', 'Material1');
change('/sections/3/simple/0/text/pa',
 'ਹੇ ਜਿੰਦੇ, ਇਸ ਲੋਕ ਦੇ ਪੇਕੇ ਘਰ ਵਿੱਚ ਰਹਿੰਦਿਆਂ ਖਸਮ-ਪ੍ਰਭੂ ਨੂੰ ਯਾਦ ਕਰ; ਫਿਰ ਪਰਲੋਕ ਦੇ ਸਹੁਰੇ ਘਰ ਵਿੱਚ ਤੂੰ ਸੁਖ ਨਾਲ ਵੱਸੇਂਗੀ। ਗੁਰੂ ਨੂੰ ਮਿਲ ਕੇ ਚੰਗਾ ਆਚਰਨ ਅਤੇ ਜੀਵਨ-ਜਾਚ ਸਿੱਖ; ਫਿਰ ਦੁੱਖ ਤੈਨੂੰ ਨਹੀਂ ਪੋਹੇਗਾ।', 'Material1');
change('/sections/3/detailed/0/text/en',
 'Darpan explicitly shifts the address to the soul. ਪੇਈਅੜੈ is this world, ਸਾਹੁਰੜੈ the hereafter, and ਸਹੁ now means the Divine Husband. Its running explanation renders ਸੁਖਿ ਵਸੁ as the future dwelling in peace that follows remembrance here. ਚਜੁ concerns the manner of living and ਅਚਾਰੁ good conduct. Its grammatical note identifies ਸਿਖੁ as a singular imperative, learn; that instruction is directed to the soul that must make this journey.', 'Material1');
change('/sections/3/detailed/0/text/pa',
 'ਦਰਪਣ ਸਪਸ਼ਟ ਤੌਰ ਤੇ ਸੰਬੋਧਨ ਜਿੰਦ ਵੱਲ ਮੋੜਦਾ ਹੈ। ਪੇਈਅੜੈ ਇਹ ਲੋਕ, ਸਾਹੁਰੜੈ ਪਰਲੋਕ ਅਤੇ ਸਹੁ ਹੁਣ ਖਸਮ-ਪ੍ਰਭੂ ਹੈ। ਉਸ ਦਾ ਚੱਲਦਾ ਅਰਥ ਸੁਖਿ ਵਸੁ ਨੂੰ ਇੱਥੇ ਸਿਮਰਨ ਕਰਨ ਮਗਰੋਂ ਅੱਗੇ ਸੁਖੀ ਵੱਸਣ ਦੇ ਫਲ ਵਜੋਂ ਖੋਲ੍ਹਦਾ ਹੈ। ਚਜੁ ਜੀਵਨ ਚਲਾਉਣ ਦੀ ਜਾਚ ਅਤੇ ਅਚਾਰੁ ਚੰਗਾ ਚਲਨ ਹੈ। ਉਸ ਦੀ ਵਿਆਕਰਨੀ ਟਿੱਪਣੀ ਸਿਖੁ ਨੂੰ ਇਕਵਚਨ ਹੁਕਮ, ਸਿੱਖ, ਦੱਸਦੀ ਹੈ; ਉਹ ਹੁਕਮ ਉਸ ਜਿੰਦ ਨੂੰ ਹੈ ਜਿਸ ਨੇ ਸਫ਼ਰ ਕਰਨਾ ਹੈ।', 'Material1');
const inspectedAt='2026-11-29T23:32:37.000Z';
change('/sources/1/locator',d.sources[1].locator+' Bounded R1 reinspection by ChatGPT /root: complete cached Darpan page50 text read at '+inspectedAt+', including WJD pad arth, running arth, grammatical note and the surrounding complete shabads. Stanza3 now preserves Darpan’s future-result reading of ਸੁਖਿ ਵਸੁ; stanza2 removes the unsupported softening qualifier. The inspectedAt field retains the earlier original full-cohort author inspection time. This later reread is recorded separately in review/claude-sireeraag-89-100-r1-author-response.json.','SourceReceipt');
for(const k of ['identity','original','review','rights','status','publicationAllowed'])assert.deepEqual(d[k],before[k]);
assert.equal(changes.length,7);
const currentRaw=json(d),currentSha=sha(currentRaw);
let manuscript=oldManuscript;
for(const c of changes){assert.equal(manuscript.split(c.before).length-1,1,'Unique manuscript occurrence '+c.pointer);manuscript=manuscript.replace(c.before,c.after);}
const oldHeader='Canonical SHA-256: '+sha(raw),newHeader='Canonical SHA-256: '+currentSha;
assert.equal(manuscript.split(oldHeader).length-1,1);manuscript=manuscript.replace(oldHeader,newHeader);
assert(manuscript.endsWith('\n')&&!manuscript.endsWith('\n\n'));
const files=[];let strings=0,rows=0,sources=0,titles=0;
for(const id of ids){
 const rel='drafts/sggs/'+id+'.json';
 const old=await fs.readFile(new URL(rel,base));const bytes=id==='WJD'?Buffer.from(currentRaw):old;
 const draft=JSON.parse(bytes);const validation=await validateDraft(draft);const template=await authoringTemplate('sggs',id);
 assert.deepEqual(draft.original,template.original);assert.deepEqual(draft.identity,template.identity);
 assert(Object.values(draft.review).every(x=>x==='PENDING'));assert.equal(draft.publicationAllowed,false);
 assert(manuscript.includes('Canonical SHA-256: '+sha(bytes)));
 for(const title of [draft.title,...draft.sections.map(s=>s.title)])for(const t of Object.values(title)){assert(manuscript.includes(t));titles++;}
 for(const s of draft.sections)for(const level of ['simple','detailed','deep'])for(const p of s[level]){
  for(const t of Object.values(p.text)){assert(manuscript.includes(t));strings++;}
  assert(manuscript.includes('Rows: '+p.lineIds.join(', ')+'. Sources: '+p.sourceIds.join(', ')+'.'));
 }
 for(const n of draft.wordNotes){for(const t of Object.values(n.meaning)){assert(manuscript.includes(t));strings++;}assert(manuscript.includes('Sources: '+n.sourceIds.join(', ')+'.'));}
 for(const t of Object.values(draft.reflection)){assert(manuscript.includes(t));strings++;}
 for(const r of draft.original.lines){assert(manuscript.includes(r.text));rows++;}
 for(const s of draft.sources){assert(manuscript.includes('- **'+s.id+': '+s.label+'**\n  Kind: '+s.kind+'\n  '+s.url+'\n  Locator: '+s.locator+'\n  Inspection: '+s.inspection+'; '+(s.inspectedAt??'pinned source binding')));sources++;}
 files.push({id,path:rel,sha256:sha(bytes),bytes:bytes.length,beforeSha256:sha(old),changed:id==='WJD',validation});
}
assert.equal(strings,432);assert.equal(rows,164);assert.equal(sources,24);assert.equal(titles,144);
const text=await fs.readFile('/tmp/siree-89-100-sources/darpan-50.txt');
const html=await fs.readFile('/tmp/siree-89-100-sources/darpan-50.html');
const sourceReinspection={url:'https://gurugranthdarpan.net/0050.html',inspectedAt,scope:'Complete cached page50 text visually read to EOF, including all three original shabads, all pad arth and running arth, the WJD grammar note, and source footer. Original WJD and current complete WJD teaching also read. No fresh claim for pages49 or51–53.',textSha256:sha(text),textBytes:text.length,rawHtmlSha256:sha(html),rawHtmlBytes:html.length,htmlScope:'Raw bytes hashed for identity only; this R1 inspection read the extracted page text, not the HTML markup.'};
const optionalDispositions=Array.from({length:11},(_,i)=>({id:'Optional'+(i+1),status:i===2?'ACCEPTED_CORRECTED':'PRESERVED_FOR_QUALIFIED_OR_OPTIONAL_EDITORIAL_REVIEW',rationale:i===2?'Removed in-the-same-way qualifier from both WJD stanza2 Simple strings after complete page50 reread.':i===3?'The ਸਹੁ/ਸਹ grammar note was seen in the page50 reread. Additional discussion is optional, not a diagnosed meaning error; no unrequested expansion added.':i===9?'The page50 garden comparison was reread; the reviewer identifies the fading-bloom explanation as an already-visible author inference, not a falsely attributed Darpan gloss. Preserved.':'The reviewer labels this optional rather than an error. No correction or fresh source verification is claimed in this bounded WJD amendment; the exact observation remains in the first report.'}));
const report='review/claude-sireeraag-89-100-findings.md';
const response={schema:'glp.authoring.claude-review-response.v1',cohort:'Siree Raag89–100',revision:'R1',author:'ChatGPT /root',recordedAt:new Date().toISOString(),inputReview:{path:report,sha256:sha(await fs.readFile(new URL(report,base))),scope:'Actual Claude report states complete3303-line manuscript, complete receipt and all five Darpan text pages; no canonical/hash checks by that reviewer.'},scope:{changedCanonicalFields:7,changedProseStrings:6,changedBilingualPairs:3,changedDrafts:1,unchangedDrafts:11},sourceReinspection,findingDispositions:[{id:'Material1',status:'ACCEPTED_CORRECTED_AWAITING_ACTUAL_MODEL_RECHECK',source:'Darpan50, WJD stanza3 running arth; original anchors9647/FV4H',rationale:'Simple now preserves remembrance in this world followed by future peaceful dwelling. Detailed explicitly attributes that consequential rendering to Darpan while retaining the separately identified imperative ਸਿਖੁ. Deep’s existing present-life preparation remains unchanged.'},...optionalDispositions],sourceWebsiteObservations:[{status:'INDEPENDENTLY_CONFIRMED_THIS_REREAD',observation:'Darpan50 marks WJD with page50 only, while pinned final rowF6J1 is Ang51. Complete-shabad hosting and the visible marker are distinct. No original page value changed.'},{status:'PRESERVED_IN_REVIEW_REPORT_NOT_NEWLY_VERIFIED_HERE',observation:'The other page markers, pad-arth spellings, typographic artifacts and boundary table remain exactly in the actual first review; no fabricated full-cohort R1 collation is claimed.'}],qualifiedQuestions:['Whether the grammatical form ਸੁਖਿ ਵਸੁ should be discussed alongside the explicitly named Darpan consequential rendering remains for qualified Gurbani/Punjabi review.','The first report’s MPH ਅਭਿਮਾਨ, previous-birth framing, Guru-as-Divine-form predicates and6CH referent questions remain open.','Ten optional precision suggestions are preserved for qualified/editorial judgment; one local softening qualifier was removed.'],changes,files,manuscript:{path:manuscriptPath,beforeSha256:sha(oldManuscript),sha256:sha(manuscript),bytes:Buffer.byteLength(manuscript)},verification:{strictValidDrafts:12,unchangedPinnedOriginalsAndIdentities:12,manuscriptTeachingNoteReflectionStrings:strings,manuscriptOriginalRows:rows,manuscriptSourceRecords:sources,manuscriptTitleStrings:titles,allCurrentRawHashHeaders:true,completeAmendmentDiff:true},review:d.review,publicationAllowed:false,limits:['Original and initial author/receipt/review evidence are preserved.','Source identity, structure and exact manuscript text checks do not supply qualified meaning, rights or Punjabi approval.','The current revision has not yet received its actual Claude focused recheck.']};
const pack=['# Siree Raag89–100 R1 bounded amendment','','Three bilingual paragraph pairs and one source locator changed, in WJD only. Initial prose and all other11 drafts remain available in Git history. All formal gates PENDING; publicationAllowed=false.',''];
for(const [i,c] of changes.entries())pack.push('## Change '+(i+1)+' — '+c.finding+' — '+c.unitId+c.pointer,'','BEFORE',c.before,'','AFTER',c.after,'');
pack.push('## Preserved questions','',...response.qualifiedQuestions.map(x=>'- '+x),'','## Source reread','',JSON.stringify(sourceReinspection,null,2),'');
await fs.writeFile(new URL(path,base),currentRaw);
await fs.writeFile(new URL(manuscriptPath,base),manuscript);
await fs.writeFile(new URL(responsePath,base),json(response));
await fs.writeFile(new URL('review/claude-sireeraag-89-100-r1-revision-pack.txt',base),pack.join('\n'));
console.log(json({status:'BOUNDED_R1_COMPLETE_PENDING_MODEL_RECHECK',changes:7,proseStrings:6,files:files.length,manuscript:response.manuscript,sourceReinspection}));
