// Independent partial-coverage and semantic-custody expectations. The negative
// fixtures renew the outer teaching seal on purpose; production guards must
// still reject missing bindings, invented authority and altered review inputs.
// The miniature DOM exercises the actual reader/learning renderer, not a browser.
import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import {createHash,webcrypto} from 'node:crypto';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {assembleFarid} from '../tools/assemble-salok-farid-teaching.mjs';

const root=new URL('../',import.meta.url),directory=fileURLToPath(root);
const read=name=>fs.readFileSync(new URL(name,root)),json=name=>JSON.parse(read(name));
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const encode=value=>JSON.stringify(value,null,2)+'\n',clone=value=>structuredClone(value);
const BANI='salok-farid',SOURCE='salok-farid/data/salok-farid.json',MANIFEST='salok-farid/data/library.json',TEACHING='salok-farid/learning/course.draft.json';
const SOURCE_SHA='4141000d0d1b408d277163408d92fa88d530050ad5f89cc1ea1ad0330e01d643';
const MANIFEST_SHA='f239e62d2e55fb54c060d827f3596b94ca85ccf3833fa4525315684788ac538c';
const INPUT_COMMIT='ae896d59bffe8100ffbe0313f166fa101d62d310',EARLIER_REVIEW_COMMIT='b4f921085cf5b53785671734d126f11f2c3239ed';
const rawPins={
 '001-016':'640ecbe1fdfb480e4186b1c269f80a8955cb0931e27ccd555965abf76b380e1c',
 '017-032':'f9395ac59bbc5acdaa32c82fc71d3e1e94df26c3e63af2d9f8493db308d02fbd',
 '033-048':'496ceb9cecf59f9169583858828c857e6a4503c7009dab4a0b94c4ea01c8c430',
 '049-064':'3c3d8d12c688c44003aa0c7944b516723c3f0ef45e8d51fcadc19c3688fc16d7'
};
const pack=json(SOURCE),manifest=json(MANIFEST),courseFixture=json(TEACHING),reader=read('nitnem/reader.js').toString();
const prefix=id=>BANI+'|'+id,unitKeys=pack.units.slice(0,64).map(u=>prefix(u.id));
const lineKeys=pack.units.slice(0,64).flatMap(u=>u.lines.map(l=>prefix(l.id)));
const headingRecords=[...pack.preface.map(heading=>({heading,unit:pack.units[0]})),...pack.units.flatMap(unit=>unit.metricalHeadings.map(heading=>({heading,unit})))];
const expectedInputRoles=Object.fromEntries(Object.keys(rawPins).flatMap(range=>[
 ['research/salok-farid/teaching-'+range+'.json','FROZEN_CLAUDE_AUTHORED_DRAFT'],
 ['research/salok-farid/editorial-review-'+range+'.json','INDEPENDENT_CHATGPT_REVIEW_NOT_HUMAN_APPROVAL'],
 ['research/salok-farid/editorial-amendments-'+range+'.json','EXPLICIT_EDITORIAL_AMENDMENTS'],
 ['research/salok-farid/teaching-evidence-'+range+'.json','ORIGINAL_AUTHOR_EVIDENCE_NOT_REWRITTEN']
]).concat([
 ['research/salok-farid/heading-context-drafts.json','FROZEN_CLAUDE_HEADING_CONTEXT'],
 ['research/salok-farid/editorial-review-headings.json','INDEPENDENT_HEADING_REVIEW_NOT_HUMAN_APPROVAL']
]));
const sameKeys=(actual,expected)=>assert.deepEqual(Object.keys(actual).sort(),[...expected].sort());

test('The assembled partial course reproduces and binds exactly 64 studies, 141 meaning pairs and all 13 headings',async()=>{
 assert.equal(read(TEACHING).toString(),encode(await assembleFarid()));
 assert.equal(sha(read(SOURCE)),SOURCE_SHA);assert.equal(sha(read(MANIFEST)),MANIFEST_SHA);
 assert.equal(pack.units.length,130);assert.equal(pack.originalLineCount,284);assert.equal(pack.sourceOccurrenceCount,297);
 sameKeys(courseFixture.banis,[BANI]);sameKeys(courseFixture.unitLessons,unitKeys);sameKeys(courseFixture.closeTextNotes,lineKeys);
 sameKeys(courseFixture.headingNotes,headingRecords.map(({heading})=>prefix(heading.id)));
 assert.equal(unitKeys.length,64);assert.equal(lineKeys.length,141);assert.equal(headingRecords.length,13);
 assert.equal(courseFixture.coverage.pendingUnitLessons,66);
 assert.deepEqual(courseFixture.coverage.draftedOrdinals,Array.from({length:64},(_,i)=>i+1));
 for(const unit of pack.units){
  const lesson=courseFixture.unitLessons[prefix(unit.id)];
  if(unit.ordinal>64){assert.equal(lesson,undefined);for(const line of unit.lines)assert.equal(courseFixture.closeTextNotes[prefix(line.id)],undefined);continue;}
  assert.equal(lesson.unitId,unit.id);assert.equal(lesson.sourcePassageSha256,unit.sourceDigest);
  assert.equal(lesson.sourceAnchor.id,unit.lines[0].id);assert.equal(lesson.sourceAnchor.sha256,unit.lines[0].sha256);
  for(const line of unit.lines){const note=courseFixture.closeTextNotes[prefix(line.id)];assert.equal(note.lineId,line.id);assert.equal(note.sourceSha256,line.sha256);assert.equal(note.status,'DRAFT_AI_UNREVIEWED');}
 }
 for(const {heading,unit}of headingRecords){const note=courseFixture.headingNotes[prefix(heading.id)];assert.equal(note.unitId,unit.id);assert.equal(note.headingSha256,heading.sha256);assert.equal(note.status,'DRAFT_AI_UNREVIEWED');}
});

test('Every authored entry has paired languages, in-source vocabulary and traceable named-source references',()=>{
 const en=value=>typeof value==='string'&&/[A-Za-z]/.test(value),pa=value=>typeof value==='string'&&/[\u0a00-\u0a7f]/u.test(value);
 const refs=new Map(courseFixture.meta.references.map(r=>[r.key,r]));assert.equal(refs.size,courseFixture.meta.references.length);
 for(const unit of pack.units.slice(0,64)){
  const lesson=courseFixture.unitLessons[prefix(unit.id)];assert.ok(en(lesson.simple.en)&&pa(lesson.simple.pa),unit.id+' summary');
  for(const name of ['focus','closeReading','interpretationCare','reflection','teachBack'])assert.ok(en(lesson.study[name])&&pa(lesson.study[name+'Pa']),unit.id+' '+name);
  assert.ok(lesson.study.words.length>0,unit.id+' vocabulary');
  for(const word of lesson.study.words){assert.ok(unit.lines.some(l=>l.text.includes(word.gurmukhi)),unit.id+' '+word.gurmukhi);assert.ok(en(word.workingGloss)&&pa(word.workingGlossPa));assert.equal(word.status,'WORKING_GLOSS_NOT_APPROVED');}
  for(const line of unit.lines){const note=courseFixture.closeTextNotes[prefix(line.id)];assert.ok(en(note.simpleEn)&&pa(note.simplePa)&&en(note.interpretiveCaution)&&pa(note.interpretiveCautionPa),line.id);}
  assert.ok(lesson.sourceKeys.length);for(const key of lesson.sourceKeys){const source=refs.get(key);assert.ok(source,key);assert.equal(new URL(source.url).protocol,'https:');assert.ok(source.title&&source.scope);}
 }
 assert.equal(new Set(Object.values(courseFixture.unitLessons).map(l=>l.study.closeReading)).size,64);
 for(const note of Object.values(courseFixture.headingNotes))assert.ok(en(note.simpleEn)&&pa(note.simplePa));
 assert.equal(courseFixture.meta.publicationAllowed,false);assert.equal(courseFixture.meta.qualifiedHumanReviewed,false);assert.equal(courseFixture.meta.reviewer,null);
 assert.equal(courseFixture.coverage.reviewedUnitLessons,0);assert.equal(courseFixture.coverage.reviewedSourceMeaningLines,0);
});

test('Frozen author drafts and all review/amendment inputs retain their exact inventory, hashes and authority boundary',()=>{
 const inputs=courseFixture.meta.authoringInputs;assert.equal(inputs.length,18);assert.equal(new Set(inputs.map(i=>i.path)).size,18);
 assert.equal(courseFixture.meta.inputCommit,INPUT_COMMIT);assert.equal(courseFixture.meta.teachingId,'farid-teaching-001-064-20261128');
 assert.deepEqual(inputs.map(i=>i.path).sort(),Object.keys(expectedInputRoles).sort());
 for(const input of inputs){assert.equal(input.role,expectedInputRoles[input.path]);assert.equal(input.sha256,sha(read(input.path)),input.path);}
 for(const [range,pin]of Object.entries(rawPins)){
  assert.equal(sha(read('research/salok-farid/teaching-'+range+'.json')),pin);
  const review=json('research/salok-farid/editorial-review-'+range+'.json'),ledger=json('research/salok-farid/editorial-amendments-'+range+'.json');
  assert.equal(review.inputCommit,range==='049-064'?INPUT_COMMIT:EARLIER_REVIEW_COMMIT);assert.equal(review.inputSha256,pin);assert.equal(review.sourceSha256,SOURCE_SHA);assert.equal(review.qualifiedHumanReviewed,false);
  const first=Number(range.slice(0,3));assert.deepEqual(review.reviewedOrdinals,Array.from({length:16},(_,i)=>first+i));
  assert.equal(ledger.inputSha256,pin);assert.equal(ledger.sourceSelectionSha256,SOURCE_SHA);
  assert.equal(ledger.independentReviewSha256,sha(read('research/salok-farid/editorial-review-'+range+'.json')));
  assert.equal(ledger.sourceTextChanged,false);assert.equal(ledger.qualifiedHumanReviewed,false);assert.equal(ledger.publicationApproved,false);
 }
 const inputPin=reader.match(/^const FARID_AUTHORING_INPUTS='([a-f0-9]{64})';$/m);assert.ok(inputPin,'A separate production input-inventory pin is required');
 assert.equal(inputPin[1],sha(JSON.stringify(inputs)));
 assert.ok(reader.includes("const FARID_TEACHING='"+sha(read(TEACHING))+"';"));
});

const start=reader.indexOf('async function digest(data)'),end=reader.indexOf('function syncLearning');
assert.ok(start>=0&&end>start,'Actual production loader block must remain extractable');
const faridConstants=[...reader.slice(0,start).matchAll(/^const (FARID_[A-Z0-9_]+)=(.+);$/gm)].filter(([,name])=>name!=='FARID_TEACHING').map(m=>m[0]).join('\n');
const loaderCode=faridConstants+'\n'+reader.slice(start,end)+'\n;({library,jsonBytes,verifyPack,teachingCourse})';

function fixture(changeTeaching,{missing=false,corrupt=false}={}){
 const selected=clone(pack),lib=clone(manifest),course=clone(courseFixture);changeTeaching?.(course,selected);
 const sourceBytes=Buffer.from(encode(selected)),libraryBytes=Buffer.from(encode(lib)),teachingBytes=Buffer.from(encode(course));
 const urls=new Map([['data/library.json',libraryBytes],[lib.entries[BANI].path,sourceBytes],['learning/course.draft.json',teachingBytes]]),requests=[];
 const context={TextEncoder,TextDecoder,codec:new TextDecoder('utf-8',{fatal:true}),crypto:webcrypto,Uint8Array,
  state:{library:null},coursePromise:null,salokCollection:false,kabirCollection:false,faridCollection:true,collectionNames:[BANI],
  collectionManifest:sha(libraryBytes),collectionTeaching:sha(teachingBytes),collectionCommit:pack.sourceRepositoryCommit,collectionRelease:pack.releaseId,
  fetch:async url=>{requests.push(url);const bytes=urls.get(url);assert.ok(bytes,'Unexpected loader URL '+url);
   if(missing&&url==='learning/course.draft.json')return{ok:false,status:404};
   const payload=corrupt&&url==='learning/course.draft.json'?Buffer.concat([bytes,Buffer.from(' ') ]):bytes;
   return{ok:true,status:200,arrayBuffer:async()=>Uint8Array.from(payload).buffer};}};
 const api=vm.runInNewContext(loaderCode,context,{filename:'Actual Farid reader loaders with renewed teaching seal',timeout:5000});
 const loadSource=async()=>{const l=await api.library(),entry=l.entries[BANI];return api.verifyPack(await api.jsonBytes(entry.path,entry.sha256),entry,BANI);};
 return{course,requests,teachingHash:sha(teachingBytes),loadSource,loadTeaching:async()=>api.teachingCourse(await loadSource())};
}
async function rejects(f,label,pattern=/Farid|bound|Missing|passage|heading|draft identity|coverage/i){
 await assert.rejects(f.loadTeaching(),error=>{
  assert.notEqual(error.name,'ReferenceError','Fixture must exercise a production guard, not a missing global: '+label);
  assert.doesNotMatch(error.message,/Unexpected loader URL/);assert.match(error.message,pattern,label);return true;
 },label);
}

test('Actual Farid loader accepts the complete reviewed partial course and its separate draft URL',async()=>{
 const f=fixture(),course=await f.loadTeaching();assert.equal(Object.keys(course.unitLessons).length,64);assert.equal(Object.keys(course.closeTextNotes).length,141);assert.equal(Object.keys(course.headingNotes).length,13);
 assert.deepEqual(f.requests,['data/library.json','data/salok-farid.json','learning/course.draft.json']);
});
test('Missing or corrupt teaching fails independently while all original source remains verifiable',async()=>{
 for(const kind of ['missing','corrupt']){const f=fixture(undefined,{[kind]:true});await assert.rejects(f.loadTeaching(),/Cannot load local source asset|SHA-256/);const source=await f.loadSource();assert.equal(source.units.length,130);assert.equal(source.originalLineCount,284);}
});
test('Missing, extra and foreign studies, meanings or heading entries fail even after renewing the outer teaching hash',async()=>{
 for(const map of ['unitLessons','closeTextNotes','headingNotes'])for(const action of ['missing','extra','foreign']){
  const f=fixture(c=>{const first=Object.keys(c[map])[0];if(action==='missing')delete c[map][first];else c[map][(action==='foreign'?'salok-kabir|':'salok-farid|')+'invented']=clone(c[map][first]);});
  assert.notEqual(f.teachingHash,sha(read(TEACHING)));await rejects(f,map+' '+action);
 }
});
test('A count-preserving swap into pending Salok 65 cannot manufacture a reviewed study or line meaning',async()=>{
 for(const map of ['unitLessons','closeTextNotes'])await rejects(fixture((c,p)=>{
  const first=Object.keys(c[map])[0],entry=clone(c[map][first]),u=p.units[64];delete c[map][first];
  if(map==='unitLessons'){entry.unitId=u.id;entry.sourceAnchor={id:u.lines[0].id,sha256:u.lines[0].sha256};entry.sourcePassageSha256=u.sourceDigest;c[map][prefix(u.id)]=entry;}
  else{entry.lineId=u.lines[0].id;entry.sourceSha256=u.lines[0].sha256;c[map][prefix(entry.lineId)]=entry;}
 }),map+' count-preserving pending substitution');
});
test('Every line of the 8/3/4/3/5-line authored Saloks is required; first-line-only passage binding is rejected',async()=>{
 for(const ordinal of [1,13,16,49,52]){
  const u=pack.units[ordinal-1];assert.equal(u.lines.length,{1:8,13:3,16:4,49:3,52:5}[ordinal]);
  await rejects(fixture(c=>{delete c.closeTextNotes[prefix(u.lines.at(-1).id)];}),u.id+' missing final meaning');
  await rejects(fixture(c=>{c.unitLessons[prefix(u.id)].sourcePassageSha256=u.lines[0].sha256;}),u.id+' first-line-only study binding',/complete passage/);
 }
});
test('Swapped bindings, a wrong passage anchor, and pending heading 75 with the wrong enclosing unit all fail',async()=>{
 for(const map of ['unitLessons','closeTextNotes','headingNotes'])await rejects(fixture(c=>{const [a,b]=Object.keys(c[map]);[c[map][a],c[map][b]]=[c[map][b],c[map][a]];}),map+' swapped values',/bound|passage/);
 await rejects(fixture((c,p)=>{c.unitLessons[prefix(p.units[0].id)].sourceAnchor={id:p.units[1].lines[0].id,sha256:p.units[1].lines[0].sha256};}),'foreign passage anchor',/bound/);
 const heading=pack.units[74].metricalHeadings[0];assert.ok(heading);
 for(const mutation of [n=>n.unitId=pack.units[73].id,n=>n.headingSha256='0'.repeat(64),n=>n.status='QUALIFIED_HUMAN_REVIEWED'])await rejects(fixture(c=>mutation(c.headingNotes[prefix(heading.id)])),'pending heading binding or authority',/Heading explanation is not bound/);
});
test('Renewed outer seals cannot promote publication, human approval, reviewed counts or complete coverage',async()=>{
 for(const [label,mutate]of [
  ['publication',c=>c.meta.publicationAllowed=true],['human reviewer',c=>c.meta.reviewer='Invented reviewer'],['human approval',c=>c.meta.qualifiedHumanReviewed=true],
  ['independent review erased',c=>c.meta.independentAiReview='HUMAN_APPROVED'],['source changed',c=>c.meta.sourceOriginalUnchanged=false],['pending erased',c=>c.meta.absentLessonsAlwaysLabelledPending=false],
  ['reviewed lessons',c=>c.coverage.reviewedUnitLessons=64],['reviewed meanings',c=>c.coverage.reviewedSourceMeaningLines=141],['complete claim',c=>c.coverage.pendingUnitLessons=0],
  ['different selected range',c=>c.coverage.draftedOrdinals=Array.from({length:64},(_,i)=>i+2)],['displayed approval',c=>c.coverage.byBani[BANI].reviewedLessons=64]
 ])await rejects(fixture(mutate),label);
});
test('Frozen raw draft pins and the full review/amendment input inventory survive an erroneous outer reseal',async()=>{
 for(const role of ['FROZEN_CLAUDE_AUTHORED_DRAFT','INDEPENDENT_CHATGPT_REVIEW_NOT_HUMAN_APPROVAL','EXPLICIT_EDITORIAL_AMENDMENTS','INDEPENDENT_HEADING_REVIEW_NOT_HUMAN_APPROVAL'])for(const action of ['missing','changed']){
  await rejects(fixture(c=>{const index=c.meta.authoringInputs.findLastIndex(i=>i.role===role);assert.ok(index>=0);if(action==='missing')c.meta.authoringInputs.splice(index,1);else c.meta.authoringInputs[index].sha256='0'.repeat(64);}),role+' '+action,/input|review|provenance/i);
 }
 for(const mutate of [c=>c.meta.authoringInputs.push({path:'research/foreign.json',sha256:'1'.repeat(64),role:'INDEPENDENT_CHATGPT_REVIEW_NOT_HUMAN_APPROVAL'}),c=>c.meta.authoringInputs[0].role='HUMAN_APPROVED',c=>c.meta.inputCommit='0'.repeat(40),c=>c.meta.teachingId='farid-complete'])await rejects(fixture(mutate),'input identity changed',/input|review|provenance/i);
});

async function inAssemblerFixture(mutate){
 const temp=await fsp.mkdtemp(path.join(os.tmpdir(),'glp-farid-teaching-'));
 try{
  for(const name of [SOURCE,MANIFEST,...Object.keys(expectedInputRoles)]){const target=path.join(temp,name);await fsp.mkdir(path.dirname(target),{recursive:true});await fsp.copyFile(path.join(directory,name),target);}
  const edit=async(name,fn)=>{const target=path.join(temp,name),value=JSON.parse(await fsp.readFile(target,'utf8'));fn(value);await fsp.writeFile(target,encode(value));return sha(await fsp.readFile(target));};
  await mutate(edit);return await assembleFarid({directory:temp});
 }finally{await fsp.rm(temp,{recursive:true,force:true});}
}
test('The assembler refuses frozen-draft changes and a review with missing coverage even when its ledger hash is renewed',async()=>{
 await assert.rejects(inAssemblerFixture(edit=>edit('research/salok-farid/teaching-001-016.json',a=>{a[0].simple.en+=' SYNTHETIC unauthorized edit';})),/Unreviewed input change/);
 await assert.rejects(inAssemblerFixture(async edit=>{const digest=await edit('research/salok-farid/editorial-review-001-016.json',r=>r.reviewedOrdinals.pop());await edit('research/salok-farid/editorial-amendments-001-016.json',r=>r.independentReviewSha256=digest);}));
});
test('The assembler rejects an invented human review, a source-changing ledger and an amendment before-value mismatch',async()=>{
 await assert.rejects(inAssemblerFixture(async edit=>{const digest=await edit('research/salok-farid/editorial-review-001-016.json',r=>r.qualifiedHumanReviewed=true);await edit('research/salok-farid/editorial-amendments-001-016.json',r=>r.independentReviewSha256=digest);}));
 for(const field of ['sourceTextChanged','publicationApproved','qualifiedHumanReviewed'])await assert.rejects(inAssemblerFixture(edit=>edit('research/salok-farid/editorial-amendments-001-016.json',r=>r[field]=true)));
 await assert.rejects(inAssemblerFixture(edit=>edit('research/salok-farid/editorial-amendments-033-048.json',r=>{assert.ok(r.amendments.length);r.amendments[0].before='SYNTHETIC wrong before value';})),/Amendment input drift/);
});

// Real rendering functions, with all collection globals supplied explicitly.
// Counts and text expectations come from the pinned source and partial boundary.
class Element{
 constructor(tag){this.tagName=tag.toUpperCase();this.children=[];this.dataset={};this.attributes=new Map();this.className='';this._text='';}
 set textContent(value){this._text=String(value);this.children=[];}
 get textContent(){return this._text+this.children.map(c=>c.textContent).join('');}
 append(...items){for(const item of items){if(item.tagName==='#FRAGMENT')this.append(...item.children);else this.children.push(item);}}
 replaceChildren(...items){this._text='';this.children=[];this.append(...items);}
 setAttribute(name,value){this.attributes.set(name,String(value));}
 addEventListener(){}
}
const walk=node=>[node,...node.children.flatMap(walk)],has=(node,cls)=>node.className.split(/\s+/).includes(cls);
const byClass=(node,cls)=>walk(node).filter(n=>has(n,cls));
const require=createRequire(import.meta.url),continuous=require('../nitnem/continuous-core.js');
function renderer(mode='meaning',view='continuous',learning=courseFixture){
 const document={createElement:tag=>new Element(tag),createDocumentFragment:()=>new Element('#fragment'),createTextNode:value=>{const n=new Element('#text');n.textContent=value;return n;}},window={};
 vm.runInNewContext(read('nitnem/learning/learning-ui.js').toString(),{document,window,URL},{filename:'Actual learning renderer'});
 const state={pack,learning,bani:BANI,bookmarks:[],mode,view,model:continuous.flatten(pack.units)},lineNodes=new Map();
 const first=reader.indexOf('function words(line)'),last=reader.indexOf('function updateViewButtons');assert.ok(first>=0&&last>first);
 const sourceLabel=reader.slice(reader.indexOf('const sourceLabel='),reader.indexOf('function toggleMode'));
 const passage=vm.runInNewContext(sourceLabel+'\n'+reader.slice(first,last)+'\n;passage',{document,state,L:window.GLP_NitnemLearning,lineNodes,faridCollection:true,kabirCollection:false,salokCollection:false},{filename:'Actual Farid passage renderer',timeout:5000});
 return{passage,L:window.GLP_NitnemLearning,state};
}
function renderedOriginals(sections){
 return sections.flatMap(section=>section.children.flatMap(n=>has(n,'original-preface')||has(n,'meter-heading')?[n.textContent]:has(n,'scripture-line')?[byClass(n,'tuk')[0].textContent]:[]));
}
test('Actual renderer preserves all 297 originals, 141 meanings, 64 studies and 66 bilingual pending notices in both teaching modes',()=>{
 const expectedOriginals=[...pack.preface,...pack.units.flatMap(u=>[...u.metricalHeadings,...u.lines])].map(l=>l.text);
 for(const mode of ['read','meaning','study']){
  const r=renderer(mode),sections=pack.units.map((_,i)=>r.passage(i)),all={children:sections,className:'',textContent:''};
  assert.deepEqual(renderedOriginals(sections),expectedOriginals,mode+' source order');
  assert.equal(byClass(all,'scripture-line').length,284);assert.equal(byClass(all,'simple-meaning').length,mode==='read'?0:141);
  assert.equal(byClass(all,'unit-lesson').length,mode==='study'?64:0);assert.equal(byClass(all,'passage-summary').length,mode==='meaning'?64:0);
  assert.equal(byClass(all,'heading-note').length,mode==='read'?0:13);
  const pending=walk(all).filter(n=>n.dataset?.pendingUnit);assert.equal(pending.length,mode==='read'?0:66);
  if(mode!=='read'){
   assert.deepEqual(pending.map(n=>n.dataset.pendingUnit),pack.units.slice(64).map(u=>u.id));
   for(const node of pending){assert.match(node.textContent,/Explanation pending/);assert.ok(node.children.some(n=>n.lang==='en'));assert.ok(node.children.some(n=>n.lang==='pa'&&/[\u0a00-\u0a7f]/u.test(n.textContent)));}
   const later=sections[74];assert.equal(byClass(later,'heading-note').length,1);assert.equal(byClass(later,'simple-meaning').length,0);assert.equal(byClass(later,'scripture-line').length,2);
  }
 }
});
test('Actual one-passage rendering keeps variable endings and pending navigation boundaries intact',()=>{
 for(const mode of ['meaning','study'])for(const ordinal of [1,13,16,48,49,52,64,65,75,130]){
  const r=renderer(mode,'passage'),u=pack.units[ordinal-1],node=r.passage(ordinal-1);
  assert.deepEqual(byClass(node,'tuk').map(n=>n.textContent),u.lines.map(l=>l.text));
  assert.equal(byClass(node,'simple-meaning').length,ordinal<=64?u.lines.length:0);
  assert.equal(walk(node).filter(n=>n.dataset?.pendingUnit).length,ordinal>64?1:0);
  assert.equal(byClass(node,mode==='study'?'unit-lesson':'passage-summary').length,ordinal<=64?1:0);
 }
});
test('Actual line details retain named cautions and the whole enclosing study, including final lines in longer Saloks',()=>{
 const r=renderer('meaning');
 for(const ordinal of [1,13,16,32,42,49,52,64]){
  const unit=pack.units[ordinal-1],line=unit.lines.at(-1),meaning=courseFixture.closeTextNotes[prefix(line.id)],lesson=courseFixture.unitLessons[prefix(unit.id)];
  const detail=r.L.lineDetails(courseFixture,BANI,line,unit);assert.ok(detail);
  for(const field of ['simpleEn','simplePa','interpretiveCaution','interpretiveCautionPa'])assert.ok(detail.textContent.includes(meaning[field]),ordinal+' '+field);
  assert.equal(byClass(detail,'unit-lesson').length,1);assert.equal(byClass(detail,'unit-lesson')[0].dataset.lessonUnit,unit.id);assert.ok(detail.textContent.includes(lesson.study.closeReading));
 }
 const named=courseFixture.closeTextNotes[prefix(pack.units[31].lines[1].id)].interpretiveCaution;
 assert.match(named,/Sahib Singh/);assert.match(named,/Guru Nanak/);assert.match(named,/Faridkot/);assert.match(named,/Guru Amar Das/);
 const care=courseFixture.unitLessons[prefix(pack.units[41].id)].study;
 assert.match(care.interpretationCare,/not (?:advice|an instruction)/i);assert.match(care.interpretationCare,/end.*life|self.harm/i);assert.match(care.interpretationCare,/support|help|care/i);assert.match(care.interpretationCare,/dignity|worth|value/i);
 assert.doesNotMatch(care.closeReading,/vow of self-respect|worse to him than not living/i);
 assert.equal(r.L.lineDetails(courseFixture,BANI,pack.units[64].lines[0],pack.units[64]),null);
});
