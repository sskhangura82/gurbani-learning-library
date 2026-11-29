// Validate editable practice records and compile a static, SRI-pinnable catalogue.
// Run without flags to verify; --write updates only the generated classic script.
import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';

const root=path.resolve(fileURLToPath(new URL('../',import.meta.url)));
export const DATA_DIRECTORY=path.join(root,'practice-data/breathing');
export const OUTPUT_FILE=path.join(root,'js/breathing-practices.js');
const LANGUAGES=Object.freeze(['en','pa']);
const RECORD_KEYS=['schema','id','order','group','mode','paceChoice','sourceIds','name','description','evidence','choiceNote','adaptation','origin','caution','phases','paces'];
// Breaths-per-minute choices are comfort settings with equal halves, never a measured resonance rate.
export const BREATHS_PER_MINUTE=Object.freeze([['bpm-7',7],['bpm-6-5',6.5],['bpm-6',6],['bpm-5-5',5.5],['bpm-5',5],['bpm-4-5',4.5]].map(([id,rate])=>Object.freeze({id,rate,halfMs:Math.round(30000/rate)})));
const MESSAGE_KEYS=['readyPhase','pausedPhase','readyDetail','pausedDetail','begin','restart','pause','stop','focus','leaveFocus','skipHolds','nextInstruction','firstInstruction','readyStatus','stoppedStatus','pausedStatus','manualPausedStatus','patternChanged','paceChanged','unavailable','interruption','hidden','left','returned','offscreen','selectedStatus','runningStatus','manualRunningStatus','languageChanged','noHoldsSelected','shorterNote','includesHolds','noHolds','phaseSeconds','phaseAccessible','shortSeconds','manualPace','manualReady','manualDetail','sourceLink','standardPace','shorterPace','patternSeconds','manualSequence','patternsLabel','manualNotice','modeChanged','selfPacedSelected','sighStandardPace','sighShorterPace','sighTimingNote','sighShorterNote','sighPacedNotice','returnSelfPaced','sighPacedEvidence','sighInCue','sighOutCue','sighInDetail','sighSipDetail','sighOutDetail','phaseSecondsOne','phaseAccessibleOne','bpmPace','bpmChoiceSummary','alternateSummary','shorterComfortNote','phaseLengthLabel','bpmLabel','coreGroup','moreGroup','lessonPace','lessonNotice','lessonSequence','lessonRunningStatus','lessonPausedStatus','beginLesson','restartLesson','nextStep','firstStep','stepOf','lengthOpen','lengthMinutes','remainingMinutes','remainingUnderMinute','finishingBreath','closingPhase','closingDetail','closingStatus','completeStatus','wakeUnsupported','wakeFailed','tonesUnsupported','feelingBeforeTitle','feelingAfterTitle','feelingScaleLabel','feelingValue','feelingBefore','feelingAfter','feelingNotSaved','feelingSkip'];

function fail(message){throw new Error('Breathing catalogue: '+message);}
function object(value,name){if(!value||typeof value!=='object'||Array.isArray(value)||Object.getPrototypeOf(value)!==Object.prototype)fail(name+' must be a plain object.');}
function keys(value,expected,name){object(value,name);const found=Object.keys(value).sort();if(JSON.stringify(found)!==JSON.stringify([...expected].sort()))fail(name+' has missing or unexpected fields.');}
function text(value,name,max=1400){if(typeof value!=='string'||!value.trim()||value!==value.trim()||value.length>max||/[<>\u0000-\u001f]/u.test(value))fail(name+' must be nonempty plain text.');}
function localized(value,name){keys(value,LANGUAGES,name);for(const language of LANGUAGES)text(value[language],name+'.'+language);if(!/[\u0a00-\u0a7f]/u.test(value.pa))fail(name+'.pa must include Punjabi Gurmukhi text.');}
function stringArray(value,name){if(!Array.isArray(value)||!value.length||value.some(item=>typeof item!=='string')||new Set(value).size!==value.length)fail(name+' must be a nonempty list of unique strings.');}

export function validateInterface(value){
 keys(value,['schema','languages','messages'],'interface');
 if(value.schema!=='glp.breathing-interface.v2')fail('Unsupported interface schema.');
 if(JSON.stringify(value.languages)!==JSON.stringify(LANGUAGES))fail('Interface languages must be en and pa in that order.');
 keys(value.messages,MESSAGE_KEYS,'interface.messages');
 for(const key of MESSAGE_KEYS)localized(value.messages[key],'interface.messages.'+key);
 for(const key of ['phaseSeconds','phaseAccessible','phaseSecondsOne','phaseAccessibleOne'])for(const language of LANGUAGES){
  if(!value.messages[key][language].includes('{seconds}')||!value.messages[key][language].includes('{label}'))fail(key+' requires both placeholders in '+language+'.');
 }
 for(const language of LANGUAGES)if(!value.messages.shortSeconds[language].includes('{seconds}'))fail('shortSeconds requires its seconds placeholder.');
 const placeholders={bpmPace:['bpm'],alternateSummary:['seconds'],stepOf:['step','total'],lengthMinutes:['minutes'],remainingMinutes:['minutes'],feelingValue:['value'],feelingBefore:['value'],feelingAfter:['value']};
 for(const [key,names] of Object.entries(placeholders))for(const language of LANGUAGES)for(const name of names)
  if(!value.messages[key][language].includes('{'+name+'}'))fail(key+' requires its {'+name+'} placeholder in '+language+'.');
 return value;
}

export function validatePractice(value,{filename,sourceAnchors}={}){
 keys(value,RECORD_KEYS,'practice');
 if(value.schema!=='glp.breathing-practice.v2')fail('Unsupported practice schema.');
 if(typeof value.id!=='string'||! /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/u.test(value.id)||['interface','constructor','prototype'].includes(value.id))fail('Invalid practice id.');
 if(filename&&filename!==value.id+'.json')fail('Filename must match practice id.');
 if(!Number.isSafeInteger(value.order)||value.order<1||value.order>10000)fail('Practice order must be a positive bounded integer.');
 if(!['core','more'].includes(value.group))fail('A practice belongs to the core list or the more-practices list.');
 if(!['paced','manual','lesson'].includes(value.mode))fail('Unsupported practice mode.');
 if(!['standard-and-shorter','breaths-per-minute','none'].includes(value.paceChoice))fail('Unsupported pace choice.');
 stringArray(value.sourceIds,'sourceIds');
 for(const id of value.sourceIds){
  // Research summaries use study-*; traditional texts use text-*. Both must be on the sources page.
  if(!/^(?:study|text)-[a-z0-9-]+$/u.test(id))fail('Invalid source id.');
  if(sourceAnchors&&!sourceAnchors.has(id))fail('Source anchor does not exist: '+id);
 }
 if(!value.sourceIds.some(id=>id.startsWith('study-')))fail('Every practice names at least one research summary.');
 for(const field of ['name','description','evidence','choiceNote','adaptation','origin','caution'])localized(value[field],value.id+'.'+field);
 const maximumPhases=value.mode==='lesson'?6:4;
 if(!Array.isArray(value.phases)||value.phases.length<2||value.phases.length>maximumPhases)fail('Expected two to four ordered phases, or two to six lesson steps.');
 for(const phase of value.phases){
  keys(phase,['kind','label','shortLabel','detail'],value.id+'.phase');
  if(!['in','out','hold-in','hold-out','top-up','step'].includes(phase.kind))fail('Unsupported phase kind.');
  if((phase.kind==='step')!==(value.mode==='lesson'))fail('Lesson steps are used only, and always, in lessons.');
  for(const field of ['label','shortLabel','detail'])localized(phase[field],value.id+'.'+phase.kind+'.'+field);
 }
 if(!Array.isArray(value.paces))fail('Paces must be an array.');
 const sequence=value.phases.map(phase=>phase.kind).join(',');
 const sigh=sequence==='in,top-up,out';
 const alternating=sequence==='in,out,in,out';
 if(value.mode==='lesson'){
  if(value.paceChoice!=='none'||value.paces.length)fail('A lesson is read at your own pace and has no timer.');
  return value;
 }
 if(value.mode==='manual'){
  if(!sigh)fail('Manual sigh instructions require in, top-up, out, without holds.');
 }else{
  if(!['in,out','in,hold-in,out,hold-out','in,out,in,out'].includes(sequence))fail('Paced phases must be an inhale/exhale pair, the four ordered box phases, or two alternating pairs.');
  if(sequence.includes('hold')&&value.group!=='more')fail('Practices with holds stay in the more-practices list.');
 }
 if(value.paceChoice==='none'){
  if(value.mode==='paced'||value.paces.length)fail('A timed practice needs a pace choice.');
  return value;
 }
 if(value.paceChoice==='breaths-per-minute'){
  // A slow-pace chooser: equal halves, labelled by breaths per minute, with no studied-protocol claim.
  if(value.mode!=='paced'||sequence!=='in,out')fail('Breaths-per-minute choices use one inhale and one exhale.');
  if(value.paces.length!==BREATHS_PER_MINUTE.length)fail('Breaths-per-minute choices must list every supported rate.');
  value.paces.forEach((pace,index)=>{
   keys(pace,['id','durationsMs','evidenceRelationship','sourceId'],value.id+'.pace');
   const expected=BREATHS_PER_MINUTE[index];
   if(pace.id!==expected.id||JSON.stringify(pace.durationsMs)!==JSON.stringify([expected.halfMs,expected.halfMs]))fail('Breaths-per-minute choices must be the supported equal-half rates, slowest last.');
   if(pace.evidenceRelationship!=='comfort-choice'||pace.sourceId!==null)fail('A chosen breathing rate is a comfort choice, not a measured or studied personal rate.');
  });
  return value;
 }
 // Timed sighs are optional on a manual-first record. A record cannot silently
 // replace its untimed default or treat approximate study timing as a replica.
 if(value.mode==='paced'||value.paces.length>0){
  if(value.paces.length!==2||value.paces[0].id!=='standard'||value.paces[1].id!=='shorter')fail('Paced practice requires standard and shorter variants.');
  for(const pace of value.paces){
   keys(pace,['id','durationsMs','evidenceRelationship','sourceId'],value.id+'.pace');
   if(!Array.isArray(pace.durationsMs)||pace.durationsMs.length!==value.phases.length||pace.durationsMs.some((duration,index)=>{
    const maximum=sigh&&value.phases[index].kind==='out'?8000:6000;
    return !Number.isSafeInteger(duration)||duration<1000||duration>maximum;
   }))fail('Each timed phase must be between 1 and 6 seconds, except a sigh exhale up to 8 seconds.');
   if(sigh&&pace.durationsMs[1]!==1000)fail('The optional second sip uses a one-second cue, without a hold.');
   if(pace.durationsMs.reduce((sum,duration)=>sum+duration,0)>20000)fail('A timed cycle cannot exceed 20 seconds.');
   if(pace.id==='standard'){
    // A studied pattern names a research summary; a traditional practice adapted here names its text.
    const allowed=sigh?['study-timing-adaptation']:['studied-pattern','tradition-adaptation'];
    const prefix=pace.evidenceRelationship==='tradition-adaptation'?'text-':'study-';
    if(!allowed.includes(pace.evidenceRelationship)||!value.sourceIds.includes(pace.sourceId)||!pace.sourceId.startsWith(prefix))
     fail('The standard variant requires its explicit evidence relationship and a named study from its sourceIds.');
   }else if(pace.evidenceRelationship!=='comfort-adaptation'||pace.sourceId!==null)fail('The shorter variant must be labelled as an adaptation, without a studied-protocol claim.');
   if((sequence.includes('hold')||alternating)&&new Set(pace.durationsMs).size!==1)fail('The four box phases, and each alternating nostril phase, must have equal lengths.');
  }
  if(value.paces[1].durationsMs.some((duration,index)=>sigh&&value.phases[index].kind==='top-up'
   ?duration!==value.paces[0].durationsMs[index]:duration>=value.paces[0].durationsMs[index]))
   fail('Every shorter phase must be shorter than its standard phase, apart from the unchanged one-second sip.');
 }
 return value;
}

export async function readCatalogue({directory=DATA_DIRECTORY,sourcePage=path.join(root,'practice-sources.html')}={}){
 const sourceHTML=await fs.readFile(sourcePage,'utf8');
 const sourceAnchors=new Set([...sourceHTML.matchAll(/\bid=["']([^"']+)["']/gu)].map(match=>match[1]));
 const files=(await fs.readdir(directory)).filter(file=>file.endsWith('.json')).sort();
 if(!files.includes('interface.json')||files.length<2)fail('An interface record and at least one practice are required.');
 const practices=[],sourceSha256={};let interfaceRecord;
 for(const filename of files){
  const body=await fs.readFile(path.join(directory,filename),'utf8');
  let value;try{value=JSON.parse(body);}catch{fail('Invalid JSON in '+filename);}
  sourceSha256[filename]=createHash('sha256').update(body).digest('hex');
  if(filename==='interface.json')interfaceRecord=validateInterface(value);
  else practices.push(validatePractice(value,{filename,sourceAnchors}));
 }
 if(new Set(practices.map(item=>item.id)).size!==practices.length||new Set(practices.map(item=>item.order)).size!==practices.length)fail('Practice ids and display orders must be unique.');
 practices.sort((a,b)=>a.order-b.order||a.id.localeCompare(b.id,'en'));
 if(!practices.some(item=>item.id==='even'&&item.mode==='paced'&&item.group==='core'))fail('The existing even-breathing default must remain available.');
 return {schema:'glp.breathing-catalogue.v2',languages:interfaceRecord.languages,practices,ui:interfaceRecord.messages,sourceSha256};
}

export function renderCatalogue(catalogue){
 const json=JSON.stringify(catalogue,null,2).replace(/</gu,'\\u003c').replace(/\u2028/gu,'\\u2028').replace(/\u2029/gu,'\\u2029');
 return `/* Generated by tools/build-breathing-practices.mjs. Edit the JSON source records, then rebuild. */\n(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.GLP_BREATHING_PRACTICES=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){\n'use strict';\nfunction freeze(value){if(value&&typeof value==='object'){for(const child of Object.values(value))freeze(child);Object.freeze(value);}return value;}\nreturn freeze(${json});\n});\n`;
}

if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 try{
  const arguments_=process.argv.slice(2);if(arguments_.some(item=>item!=='--write')||arguments_.length>1)fail('Only --write is supported.');
  const catalogue=await readCatalogue(),expected=renderCatalogue(catalogue);
  if(arguments_.includes('--write'))await fs.writeFile(OUTPUT_FILE,expected);
  else if(await fs.readFile(OUTPUT_FILE,'utf8')!==expected)fail('Generated catalogue is stale; run node tools/build-breathing-practices.mjs --write.');
  console.log(JSON.stringify({status:arguments_.includes('--write')?'written':'verified',practices:catalogue.practices.length,languages:catalogue.languages,output:'js/breathing-practices.js'}));
 }catch(error){console.error(error.message);process.exitCode=1;}
}
