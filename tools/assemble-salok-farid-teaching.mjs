#!/usr/bin/env node
// Teaching only: frozen source and Claude inputs are never rewritten or resealed.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import {fileURLToPath,pathToFileURL} from 'node:url';

const ROOT=fileURLToPath(new URL('../',import.meta.url));
const BANI='salok-farid',RESEARCH='research/salok-farid/';
export const FARID_SOURCE_SHA='4141000d0d1b408d277163408d92fa88d530050ad5f89cc1ea1ad0330e01d643';
export const FARID_MANIFEST_SHA='f239e62d2e55fb54c060d827f3596b94ca85ccf3833fa4525315684788ac538c';
const INPUT_COMMIT='ae896d59bffe8100ffbe0313f166fa101d62d310';
const FIRST_THREE_REVIEW_COMMIT='b4f921085cf5b53785671734d126f11f2c3239ed';
const BATCHES=Object.freeze([
 ['001-016',1,16,'640ecbe1fdfb480e4186b1c269f80a8955cb0931e27ccd555965abf76b380e1c'],
 ['017-032',17,32,'f9395ac59bbc5acdaa32c82fc71d3e1e94df26c3e63af2d9f8493db308d02fbd'],
 ['033-048',33,48,'496ceb9cecf59f9169583858828c857e6a4503c7009dab4a0b94c4ea01c8c430'],
 ['049-064',49,64,'3c3d8d12c688c44003aa0c7944b516723c3f0ef45e8d51fcadc19c3688fc16d7']
]);
const sha=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
const encode=value=>JSON.stringify(value,null,2)+'\n';
const ordinals=(first,last)=>Array.from({length:last-first+1},(_,i)=>i+first);

export async function assembleFarid({directory=ROOT}={}){
 const read=name=>fs.readFile(path.join(directory,name));
 assert.equal(sha(await read(BANI+'/data/library.json')),FARID_MANIFEST_SHA,'Frozen scripture manifest changed');
 const original=await read(BANI+'/data/'+BANI+'.json');
 assert.equal(sha(original),FARID_SOURCE_SHA,'Frozen selected source changed');
 const pack=JSON.parse(original),inputs=[],entries=[],references=[],referenceKeys=new Map();
 async function input(name,role){
  const pathname=RESEARCH+name,bytes=await read(pathname);
  inputs.push({path:pathname,sha256:sha(bytes),role});return {bytes,value:JSON.parse(bytes)};
 }
 for(const [range,first,last,pin]of BATCHES){
  const name='teaching-'+range+'.json';
  const {bytes,value:drafts}=await input(name,'FROZEN_CLAUDE_AUTHORED_DRAFT');
  assert.equal(sha(bytes),pin,'Unreviewed input change: '+name);
  assert.deepEqual(drafts.map(d=>d.ordinal),ordinals(first,last));
  const {bytes:reviewBytes,value:review}=await input('editorial-review-'+range+'.json','INDEPENDENT_CHATGPT_REVIEW_NOT_HUMAN_APPROVAL');
  const {value:ledger}=await input('editorial-amendments-'+range+'.json','EXPLICIT_EDITORIAL_AMENDMENTS');
  const {value:evidence}=await input('teaching-evidence-'+range+'.json','ORIGINAL_AUTHOR_EVIDENCE_NOT_REWRITTEN');
  assert.equal(review.inputSha256,pin);assert.equal(review.sourceSha256,FARID_SOURCE_SHA);
  assert.equal(review.inputCommit,first===49?INPUT_COMMIT:FIRST_THREE_REVIEW_COMMIT);assert.deepEqual(review.reviewedOrdinals,ordinals(first,last));
  assert.equal(review.reviewerType,'INDEPENDENT_AI_REVIEW_NOT_HUMAN_APPROVAL');
  assert.equal(review.qualifiedHumanReviewed,false);
  assert.equal(ledger.schema,'glp001.salok-farid.editorial-amendments.v1');
  assert.equal(ledger.inputFile,name);assert.equal(ledger.inputSha256,pin);
  assert.equal(ledger.independentReviewFile,'editorial-review-'+range+'.json');
  assert.equal(ledger.independentReviewSha256,sha(reviewBytes));
  assert.equal(ledger.sourceSelectionSha256,FARID_SOURCE_SHA);
  assert.equal(ledger.sourceTextChanged,false);assert.equal(ledger.qualifiedHumanReviewed,false);assert.equal(ledger.publicationApproved,false);
  assert.equal(evidence.teaching.sha256,pin);assert.equal(evidence.sourcePack.sha256,FARID_SOURCE_SHA);
  assert.deepEqual(evidence.lines.map(l=>[l.lineId,l.sourceSha256]),pack.units.slice(first-1,last).flatMap(u=>u.lines.map(l=>[l.id,l.sha256])));
  const seen=new Set();
  for(const change of ledger.amendments){
   const identity=change.ordinal+'|'+change.field;assert.ok(!seen.has(identity),'Duplicate amendment '+identity);seen.add(identity);
   const draft=drafts.find(d=>d.ordinal===change.ordinal);assert.ok(draft,'Amendment outside reviewed range');
   const keys=change.field.split('.');
   assert.ok(['lines','simple','study','sources'].includes(keys[0]));
   assert.ok(keys.every(k=>!['__proto__','prototype','constructor'].includes(k)));
   let parent=draft;for(const key of keys.slice(0,-1)){assert.ok(Object.hasOwn(parent,key));parent=parent[key];}
   const key=keys.at(-1);assert.ok(Object.hasOwn(parent,key),'Amendment must replace an existing field');
   assert.deepEqual(parent[key],change.before,'Amendment input drift: '+identity);
   parent[key]=change.after;
  }
  assert.deepEqual(ledger.changedSaloks,[...new Set(ledger.amendments.map(a=>a.ordinal))].sort((a,b)=>a-b));
  assert.equal(sha(encode(drafts)),ledger.resultSha256,'Amended result does not reproduce');
  entries.push(...drafts);
 }
 assert.deepEqual(entries.map(e=>e.ordinal),ordinals(1,64));
 const text=(value,label,pa=false)=>{
  assert.ok(typeof value==='string'&&value.trim()&&!value.includes('\uFFFD'),label);
  if(pa)assert.match(value,/[\u0a00-\u0a7f]/u,label);return value;
 };
 function reference(source){
  assert.equal(new URL(source.url).protocol,'https:');text(source.title,'Source title');text(source.scope,'Source scope');
  const identity=JSON.stringify([source.url,source.title,source.scope]);
  if(referenceKeys.has(identity))return referenceKeys.get(identity);
  const key='farid-'+sha(identity).slice(0,14);referenceKeys.set(identity,key);references.push({key,...source});return key;
 }
 const notes={},lessons={};
 for(const draft of entries){
  const unit=pack.units[draft.ordinal-1];assert.equal(draft.lines.length,unit.lines.length,'Variable-length passage incomplete');
  assert.ok(draft.sources.length);const sourceKeys=draft.sources.map(reference);
  for(const [index,line]of unit.lines.entries()){
   const meaning=draft.lines[index];
   assert.deepEqual(Object.keys(meaning),['simpleEn','simplePa','interpretiveCaution','interpretiveCautionPa']);
   for(const field of Object.keys(meaning))text(meaning[field],unit.id+'.'+field,field.endsWith('Pa'));
   notes[BANI+'|'+line.id]={lineId:line.id,sourceSha256:line.sha256,status:'DRAFT_AI_UNREVIEWED',kind:'ORIGINAL_EDUCATIONAL_PARAPHRASE_NOT_LITERAL_TRANSLATION',...meaning};
  }
  text(draft.simple.en,'Passage summary');text(draft.simple.pa,'Punjabi passage summary',true);
  for(const field of ['focus','closeReading','interpretationCare','reflection','teachBack']){
   text(draft.study[field],field);text(draft.study[field+'Pa'],field+'Pa',true);
  }
  for(const word of draft.study.words){
   assert.ok(unit.lines.some(line=>line.text.includes(word.gurmukhi)),'Vocabulary outside original passage');
   text(word.workingGloss,'Word gloss');text(word.workingGlossPa,'Punjabi word gloss',true);
   assert.equal(word.status,'WORKING_GLOSS_NOT_APPROVED');
  }
  lessons[BANI+'|'+unit.id]={unitId:unit.id,sourceAnchor:{id:unit.lines[0].id,sha256:unit.lines[0].sha256},sourcePassageSha256:unit.sourceDigest,
   status:'DRAFT_AI_UNREVIEWED',type:'ORIGINAL_EDUCATIONAL_PARAPHRASE',simple:draft.simple,study:draft.study,sourceKeys};
 }
 assert.equal(Object.keys(notes).length,141);
 const {bytes:headingBytes,value:headings}=await input('heading-context-drafts.json','FROZEN_CLAUDE_HEADING_CONTEXT');
 assert.equal(sha(headingBytes),'d283d960239f1f9171e67da6a7ac1d2f96ea854f2dd6c8701fec8abd87b2cb71');
 const {value:headingReview}=await input('editorial-review-headings.json','INDEPENDENT_HEADING_REVIEW_NOT_HUMAN_APPROVAL');
 assert.equal(headingReview.inputSha256,sha(headingBytes));assert.equal(headingReview.sourceSha256,FARID_SOURCE_SHA);
 assert.equal(headingReview.qualifiedHumanReviewed,false);assert.equal(headingReview.verdict,'PASS');
 const originals=[...pack.preface.map(heading=>({unit:pack.units[0],heading})),...pack.units.flatMap(unit=>unit.metricalHeadings.map(heading=>({unit,heading})))];
 assert.equal(headings.headings.length,13);assert.equal(new Set(headings.headings.map(h=>h.headingId)).size,13);
 assert.deepEqual(headingReview.reviewedHeadingIds,originals.map(({heading})=>heading.id));
 const headingNotes={};
 for(const {unit,heading}of originals){
  const entry=headings.headings.find(h=>h.headingId===heading.id);assert.ok(entry);
  assert.equal(entry.unitId,unit.id);assert.equal(entry.headingSha256,heading.sha256);
  text(entry.simpleEn,'Heading context');text(entry.simplePa,'Punjabi heading context',true);
  headingNotes[BANI+'|'+heading.id]={unitId:unit.id,headingSha256:heading.sha256,status:'DRAFT_AI_UNREVIEWED',label:entry.label,simpleEn:entry.simpleEn,simplePa:entry.simplePa};
 }
 const opening=reference({url:'https://www.srigranth.org/servlet/gurbani.gurbani?Action=Page&Param=1377&g=1&h=0&k=0&p=0&r=0&t=0',title:'Sri Guru Granth Sahib Ji · Salok Sheikh Farid Ji · opening',scope:'Original collection heading, invocation and opening. The selected digital witness and its recorded differences remain separate.'});
 return {meta:{schema:'GLP-NITNEM-TEACHING-DRAFT-V2',editorialStatus:'DRAFT_AI_UNREVIEWED',interpretationType:'ORIGINAL_EDUCATIONAL_PARAPHRASE_NOT_CANONICAL_TRANSLATION',
  languageSupport:['en','pa'],reviewer:null,publicationAllowed:false,sourceOriginalUnchanged:true,specificSourceParaphrasesOnly:true,absentLessonsAlwaysLabelledPending:true,
  independentAiReview:'CHATGPT_REVIEW_WITH_EXPLICIT_AMENDMENTS',qualifiedHumanReviewed:false,inputCommit:INPUT_COMMIT,
  rightsStatus:'Original educational paraphrases. Named modern commentaries were consulted for interpretation; their prose is not licensed for republication by this project.',
  authorNote:'Claude authored the frozen inputs. ChatGPT independently reviewed and explicitly amended them. The legacy draft status records the absence of qualified human approval; it does not erase the independent AI review.',
  baseSourceCommit:pack.sourceRepositoryCommit,releaseId:pack.releaseId,teachingId:'farid-teaching-001-064-20261128',boundManifestSHA256:FARID_MANIFEST_SHA,authoringInputs:inputs,references},
  coverage:{unitTotal:130,sourceLineTotal:284,sourceOccurrenceTotal:297,writtenUnitLessons:64,closeTextOccurrenceNotes:141,headingContextDrafts:13,pendingUnitLessons:66,
   draftedOrdinals:ordinals(1,64),reviewedUnitLessons:0,reviewedSourceMeaningLines:0,byBani:{[BANI]:{draftLessons:64,firstLineNotes:141,reviewedLessons:0}}},
  banis:{[BANI]:{titleEn:'Salok Sheikh Farid Ji',titlePa:'ਸਲੋਕ ਸੇਖ ਫਰੀਦ ਕੇ',theme:'Read the whole Salok, then explore its meaning',
   simpleEn:'All 130 Saloks are available to read. English and Punjabi explanations currently cover Saloks 1–64. Each line can be explored alongside its whole passage, vocabulary, interpretive differences and a reflection.',
   simplePa:'ਸਾਰੇ ੧੩੦ ਸਲੋਕ ਪੜ੍ਹਨ ਲਈ ਉਪਲਬਧ ਹਨ। ਇਸ ਵੇਲੇ ਸਲੋਕ ੧–੬੪ ਦੇ ਅਰਥ ਅੰਗਰੇਜ਼ੀ ਅਤੇ ਪੰਜਾਬੀ ਵਿੱਚ ਦਿੱਤੇ ਗਏ ਹਨ। ਹਰ ਤੁਕ ਨੂੰ ਪੂਰੇ ਸਲੋਕ, ਸ਼ਬਦਾਂ ਦੇ ਅਰਥਾਂ, ਵੱਖਰੀਆਂ ਵਿਆਖਿਆਵਾਂ ਅਤੇ ਵਿਚਾਰ ਲਈ ਸਵਾਲ ਨਾਲ ਪੜ੍ਹਿਆ ਜਾ ਸਕਦਾ ਹੈ।',
   deeperEn:'The original collection title, invocation and eleven Mahalla headings remain in place. Their context appears beside them. An unheaded Salok is not assigned an author merely from an adjacent heading or a name within its verse. When commentaries differ, the notes identify the readings by name.',
   deeperPa:'ਮੂਲ ਸੰਗ੍ਰਹਿ-ਸਿਰਲੇਖ, ਮੰਗਲ ਅਤੇ ਗਿਆਰਾਂ ਮਹਲਾ-ਸਿਰਲੇਖ ਆਪਣੇ ਥਾਂ ਉੱਤੇ ਹਨ। ਉਨ੍ਹਾਂ ਦੀ ਜਾਣਕਾਰੀ ਨਾਲ ਹੀ ਦਿੱਤੀ ਗਈ ਹੈ। ਬਿਨਾਂ ਸਿਰਲੇਖ ਵਾਲੇ ਸਲੋਕ ਦਾ ਰਚਨਾਕਾਰ ਕੇਵਲ ਨੇੜਲੇ ਸਿਰਲੇਖ ਜਾਂ ਤੁਕ ਵਿੱਚ ਆਏ ਨਾਮ ਤੋਂ ਨਹੀਂ ਨਿਰਧਾਰਤ ਕੀਤਾ ਜਾਂਦਾ। ਜਿੱਥੇ ਟੀਕਿਆਂ ਦੀ ਵਿਆਖਿਆ ਵੱਖਰੀ ਹੈ, ਉੱਥੇ ਵਿਆਖਿਆਕਾਰ ਦਾ ਨਾਮ ਦਿੱਤਾ ਗਿਆ ਹੈ।',
   words:[],caution:'These are educational drafts, independently reviewed by AI and amended with a visible record. They are not a canonical translation or qualified human approval. Explanations for Saloks 65–130 are pending. Source differences and digital locators remain documented separately.',
   cautionPa:'ਇਹ ਸਿੱਖਿਆ ਲਈ ਲਿਖੇ ਮਸੌਦੇ ਹਨ। ਵੱਖਰੀ ਏਆਈ ਜਾਂਚ ਤੋਂ ਬਾਅਦ ਕੀਤੀਆਂ ਸੋਧਾਂ ਦਾ ਰਿਕਾਰਡ ਰੱਖਿਆ ਗਿਆ ਹੈ। ਇਹ ਪ੍ਰਮਾਣਿਤ ਅਨੁਵਾਦ ਜਾਂ ਯੋਗ ਮਨੁੱਖੀ ਸਮੀਖਿਅਕ ਦੀ ਮਨਜ਼ੂਰੀ ਨਹੀਂ ਹਨ। ਸਲੋਕ ੬੫–੧੩੦ ਦੇ ਅਰਥ ਹਾਲੇ ਤਿਆਰ ਨਹੀਂ ਹਨ। ਮੂਲ ਸਰੋਤ ਦੀਆਂ ਵੱਖਰੀਆਂ ਪੜ੍ਹਤਾਂ ਅਤੇ ਡਿਜ਼ਿਟਲ ਥਾਂਵਾਂ ਦਾ ਰਿਕਾਰਡ ਵੱਖਰਾ ਹੈ।',
   reflection:'Choose a Salok. Read every line before forming a summary. Notice where the source image ends and your own application begins.',
   reflectionPa:'ਇੱਕ ਸਲੋਕ ਚੁਣੋ। ਸਾਰ ਬਣਾਉਣ ਤੋਂ ਪਹਿਲਾਂ ਉਸ ਦੀ ਹਰ ਤੁਕ ਪੜ੍ਹੋ। ਧਿਆਨ ਦਿਓ ਕਿ ਮੂਲ ਚਿੱਤਰ ਕਿੱਥੇ ਮੁੱਕਦਾ ਹੈ ਅਤੇ ਤੁਹਾਡੇ ਜੀਵਨ ਨਾਲ ਜੁੜਿਆ ਵਿਚਾਰ ਕਿੱਥੋਂ ਸ਼ੁਰੂ ਹੁੰਦਾ ਹੈ।',
   question:'What does the whole passage say, and which interpretation needs its named source?',
   questionPa:'ਪੂਰਾ ਸਲੋਕ ਕੀ ਆਖਦਾ ਹੈ, ਅਤੇ ਕਿਹੜੀ ਵਿਆਖਿਆ ਨਾਲ ਉਸ ਦੇ ਸਰੋਤ ਦਾ ਨਾਮ ਦੇਣਾ ਲੋੜੀਂਦਾ ਹੈ?',sourceKeys:[opening]}},
  unitLessons:lessons,closeTextNotes:notes,headingNotes};
}

if(process.argv[1]&&pathToFileURL(path.resolve(process.argv[1])).href===import.meta.url){
 const args=process.argv.slice(2);assert.ok(args.length===0||(args.length===1&&args[0]==='--check'),'Use --check or no arguments');
 const course=await assembleFarid(),bytes=encode(course),digest=sha(bytes),inputDigest=sha(JSON.stringify(course.meta.authoringInputs)),file=path.join(ROOT,'salok-farid/learning/course.draft.json');
 const readerPath=path.join(ROOT,'nitnem/reader.js'),reader=await fs.readFile(readerPath,'utf8');
 assert.match(reader,/const FARID_TEACHING='(?:FARID_TEACHING_PIN|[a-f0-9]{64})';/);
 assert.match(reader,/const FARID_AUTHORING_INPUTS='(?:FARID_AUTHORING_INPUTS_PIN|[a-f0-9]{64})';/);
 if(args.includes('--check')){
  assert.equal(await fs.readFile(file,'utf8'),bytes,'Teaching does not reproduce');
  assert.ok(reader.includes("const FARID_TEACHING='"+digest+"';"),'Reader teaching pin drift');
  assert.ok(reader.includes("const FARID_AUTHORING_INPUTS='"+inputDigest+"';"),'Authoring input pin drift');
 }else{
  await fs.mkdir(path.dirname(file),{recursive:true});await fs.writeFile(file,bytes);
  await fs.writeFile(readerPath,reader.replace(/const FARID_TEACHING='[^']+';/,"const FARID_TEACHING='"+digest+"';").replace(/const FARID_AUTHORING_INPUTS='[^']+';/,"const FARID_AUTHORING_INPUTS='"+inputDigest+"';"));
 }
 console.log(JSON.stringify({status:'PASS',mode:args.includes('--check')?'check':'write',draftLessons:64,lineMeaningPairs:141,headingContexts:13,pendingLessons:66,courseSHA256:digest}));
}
