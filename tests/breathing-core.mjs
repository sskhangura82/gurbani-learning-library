import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import vm from 'node:vm';
import {createHash} from 'node:crypto';
import {validatePractice,validateInterface,readCatalogue,renderCatalogue,DATA_DIRECTORY,OUTPUT_FILE} from '../tools/build-breathing-practices.mjs';

const require=createRequire(import.meta.url);
const core=require('../js/breathing-core.js');
const compiled=require('../js/breathing-practices.js');
const close=(actual,expected,tolerance=1e-9)=>assert.ok(Math.abs(actual-expected)<=tolerance,`${actual} is not close to ${expected}`);
const timings={
 even:{standard:[['in',5000],['out',5000]],shorter:[['in',4000],['out',4000]]},
 'longer-exhale':{standard:[['in',4000],['out',6000]],shorter:[['in',3000],['out',4000]]},
 box:{standard:[['in',4000],['hold-in',4000],['out',4000],['hold-out',4000]],shorter:[['in',3000],['hold-in',3000],['out',3000],['hold-out',3000]]},
 'cyclic-sigh':{standard:[['in',4000],['top-up',1000],['out',8000]],shorter:[['in',3000],['top-up',1000],['out',6000]]},
 humming:{standard:[['in',4000],['out',6000]],shorter:[['in',3000],['out',5000]]},
 'alternate-nostril':{standard:[['in',4000],['out',4000],['in',4000],['out',4000]],shorter:[['in',3000],['out',3000],['in',3000],['out',3000]]},
 'find-your-pace':Object.fromEntries([['bpm-7',4286],['bpm-6-5',4615],['bpm-6',5000],['bpm-5-5',5455],['bpm-5',6000],['bpm-4-5',6667]].map(([pace,half])=>[pace,[['in',half],['out',half]]]))
};
const studiedIds=new Set(['even','longer-exhale','box']);
const allPatterns=()=>core.ids.flatMap(id=>core.pacesFor(id).map(pace=>core.getPattern(id,pace)));

test('The existing no-hold default and content boundary remain available',()=>{
 assert.equal(core.spec,core.getPattern());
 assert.equal(core.spec.kind,'physiology-tool');
 assert.equal(core.spec.practice,'paced-breathing');
 assert.equal(core.spec.id,'even');
 assert.equal(core.spec.hasHolds,false);
 assert.equal(core.spec.cycleMs,10000);
 assert.deepEqual(core.spec.phases.map(({kind,durationMs})=>[kind,durationMs]),timings.even.standard);
 assert.equal(core.frame(0).phase,'in');
 assert.equal(core.frame(4999).phase,'in');
 assert.equal(core.frame(5000).phase,'out');
 assert.equal(core.frame(9999).phase,'out');
 assert.equal(core.frame(10000).phase,'in');
 assert.equal(core.frame(0).scale,.66);
 assert.equal(core.frame(5000).scale,1);
 assert.equal(core.frame(10000).scale,.66);
});

for(const [id,variants] of Object.entries(timings)){
 for(const [pace,expected] of Object.entries(variants)){
  test(`${id} / ${pace}: exact boundaries, complete cycles and phase countdowns`,()=>{
   const pattern=core.getPattern(id,pace);
   assert.equal(pattern.id,id);
   assert.equal(pattern.pace,pace);
   assert.equal(pattern.adapted,pace==='shorter'||!studiedIds.has(id));
   assert.equal(pattern.hasHolds,id==='box');
   assert.deepEqual(pattern.phases.map(({kind,durationMs})=>[kind,durationMs]),expected);
   assert.equal(pattern.cycleMs,expected.reduce((total,[,duration])=>total+duration,0));
   let offset=0;
   for(let index=0;index<expected.length;index++){
    const [kind,duration]=expected[index];
    for(const cycle of [0,1,31,10000]){
     const start=cycle*pattern.cycleMs+offset;
     const atStart=core.frame(start,pattern);
     assert.equal(atStart.phase,kind);
     assert.equal(atStart.phaseIndex,index);
     assert.equal(atStart.phaseProgress,0);
     assert.equal(atStart.remainingMs,duration);
     assert.equal(atStart.remainingSeconds,Math.ceil(duration/1000));
     const beforeEnd=core.frame(start+duration-1,pattern);
     assert.equal(beforeEnd.phase,kind);
     assert.equal(beforeEnd.remainingMs,1);
     assert.equal(beforeEnd.remainingSeconds,1);
     assert.equal(core.frame(start+duration,pattern).phase,expected[(index+1)%expected.length][0]);
    }
    const midpoint=core.frame(offset+duration/2,pattern);
    assert.equal(midpoint.phaseProgress,.5);
    const expectedMidpoint=kind==='hold-in'?1:kind==='hold-out'?.66:kind==='top-up'?.95:kind==='in'&&expected[index+1]?.[0]==='top-up'?.78:.83;
    close(midpoint.scale,expectedMidpoint);
    close(midpoint.cycleProgress,(offset+duration/2)/pattern.cycleMs);
    offset+=duration;
   }
   assert.deepEqual(core.frame(pattern.cycleMs*43,pattern),core.frame(0,pattern));
  });

  test(`${id} / ${pace}: circle remains continuous and holds are stationary`,()=>{
   const pattern=core.getPattern(id,pace);
   let offset=0;
   for(const [index,{kind,durationMs}] of pattern.phases.entries()){
    const from=core.frame(offset,pattern).scale;
    const to=core.frame(offset+durationMs-0.01,pattern).scale;
    if(kind==='in'){assert.equal(from,.66);close(to,pattern.phases[index+1]?.kind==='top-up'?.90:1,1e-8);}
    else if(kind==='top-up'){
     close(from,.90);close(to,1,1e-8);
     assert.ok(core.frame(offset+durationMs/4,pattern).scale>from,'The second sip expands, without a hold.');
     assert.ok(core.frame(offset+durationMs/2,pattern).scale>core.frame(offset+durationMs/4,pattern).scale);
    }
    else if(kind==='out'){assert.equal(from,1);close(to,.66,1e-8);}
    else{assert.equal(from,to);assert.equal(from,kind==='hold-in'?1:.66);}
    close(to,core.frame(offset+durationMs,pattern).scale,1e-8);
    const almostEnd=core.frame(offset+durationMs-0.000001,pattern);
    assert.ok(almostEnd.scale>=.66&&almostEnd.scale<=1);
    for(let elapsed=offset;elapsed<offset+durationMs;elapsed+=17){
     const value=core.frame(elapsed,pattern);
     assert.ok(value.scale>=.66&&value.scale<=1);
     assert.ok(value.phaseProgress>=0&&value.phaseProgress<1);
     assert.ok(value.remainingMs>0&&value.remainingMs<=durationMs);
    }
    offset+=durationMs;
   }
  });
 }
}

test('Box position follows four sides and joins every corner continuously',()=>{
 for(const pace of core.pacesFor('box')){
  const pattern=core.getPattern('box',pace),duration=pattern.phases[0].durationMs;
  for(const [multiplier,x,y] of [[0,0,0],[.5,.5,0],[1,1,0],[1.5,1,.5],[2,1,1],[2.5,.5,1],[3,0,1],[3.5,0,.5],[4,0,0]]){
   const value=core.frame(duration*multiplier,pattern);
   assert.equal(value.boxX,x);assert.equal(value.boxY,y);
  }
  for(let index=1;index<=4;index++){
   const before=core.frame(index*duration-0.01,pattern),after=core.frame(index*duration,pattern);
   close(before.boxX,after.boxX,.00001);close(before.boxY,after.boxY,.00001);
  }
 }
 assert.equal(Object.hasOwn(core.frame(0),'boxX'),false);
 assert.equal(Object.hasOwn(core.frame(0),'boxY'),false);
});

test('No unsupported timing pattern or invalid selection can enter the engine',()=>{
 for(const id of ['unknown','__proto__','constructor','',null,42,{},['even']])assert.throws(()=>core.getPattern(id),RangeError);
 for(const pace of ['custom','',null,0,{}])assert.throws(()=>core.getPattern('even',pace),RangeError);
 for(const pattern of [null,{},core.spec.phases,{...core.spec},JSON.parse(JSON.stringify(core.spec)),{cycleMs:1,phases:[{kind:'hold-in',durationMs:1}]}])
  assert.throws(()=>core.frame(0,pattern),RangeError);
});

test('Bad elapsed values return the initial frame; the engine never stores progress',()=>{
 for(const pattern of allPatterns()){
  const initial=core.frame(0,pattern);
  for(const elapsed of [-1,-Infinity,Infinity,NaN,undefined,null,'5000',{},1n])assert.deepEqual(core.frame(elapsed,pattern),initial);
  const earlier=core.frame(1234,pattern);
  core.frame(56789,pattern);
  core.frame(0,core.getPattern('box','shorter'));
  assert.deepEqual(core.frame(1234,pattern),earlier);
 }
});

test('Exported configuration, phases and frames cannot be mutated',()=>{
 assert.ok(Object.isFrozen(core)&&Object.isFrozen(core.ids)&&core.ids.every(id=>Object.isFrozen(core.pacesFor(id))));
 for(const id of core.ids){
  for(const pace of core.pacesFor(id)){
   const pattern=core.getPattern(id,pace);
   assert.ok(Object.isFrozen(pattern)&&Object.isFrozen(pattern.phases)&&pattern.phases.every(Object.isFrozen));
   assert.throws(()=>{pattern.phases[0].durationMs=999999;},TypeError);
   assert.throws(()=>{pattern.phases.push({kind:'hold-in',durationMs:999999});},TypeError);
   const value=core.frame(1,pattern);
   assert.ok(Object.isFrozen(value));
   assert.throws(()=>{value.scale=5;},TypeError);
   assert.equal(core.getPattern(id,pace),pattern);
  }
 }
});

test('The generated static catalogue exactly reproduces all source records and their hashes',async()=>{
 const catalogue=await readCatalogue();
 assert.equal(await fs.readFile(OUTPUT_FILE,'utf8'),renderCatalogue(catalogue));
 assert.deepEqual(catalogue.practices.map(practice=>practice.id),['even','longer-exhale','humming','find-your-pace','cyclic-sigh','belly-breathing','box','alternate-nostril']);
 assert.deepEqual(catalogue.languages,['en','pa']);
 assert.equal(catalogue.schema,'glp.breathing-catalogue.v2');
 for(const [filename,digest] of Object.entries(compiled.sourceSha256)){
  assert.equal(createHash('sha256').update(await fs.readFile(path.join(DATA_DIRECTORY,filename))).digest('hex'),digest);
 }
 assert.deepEqual(JSON.parse(JSON.stringify(compiled)),catalogue);
});

test('Practice data rejects absent languages, extra fields, malformed metadata and unresolved sources',()=>{
 const original=structuredClone(compiled.practices[0]);
 const mutations=[
  item=>{item.retentionMs=30000;},
  item=>{delete item.name.pa;},
  item=>{item.name.pa='Even breathing';},
  item=>{item.description.fr='Breathe';},
  item=>{item.evidence.en='<script>run()</script>';},
  item=>{item.id='../outside';},
  item=>{item.id='__proto__';},
  item=>{item.order=0;},
  item=>{item.sourceIds=['https://example.test'];},
  item=>{item.sourceIds=[];},
  item=>{item.sourceIds=['study-marchant','study-marchant'];},
  item=>{item.mode='uncontrolled';}
 ];
 for(const mutate of mutations){const value=structuredClone(original);mutate(value);assert.throws(()=>validatePractice(value));}
 assert.throws(()=>validatePractice(original,{filename:'other.json'}),/Filename/);
 assert.throws(()=>validatePractice(original,{sourceAnchors:new Set()}),/Source anchor/);
 assert.equal(validatePractice(original,{filename:'even.json',sourceAnchors:new Set(original.sourceIds)}),original);
});

test('Paced data rejects arbitrary retention, missing phases and unsupported research labels',()=>{
 const original=structuredClone(compiled.practices.find(item=>item.id==='box'));
 const mutations=[
  item=>{item.phases[0].kind='out';},
  item=>{item.phases[1].kind='top-up';},
  item=>{item.phases[0].durationMs=4000;},
  item=>{item.paces[0].durationsMs=[4000,30000,4000,30000];},
  item=>{item.paces[0].durationsMs[0]=0;},
  item=>{item.paces[0].durationsMs[0]=3.5;},
  item=>{item.paces[0].durationsMs[0]=Infinity;},
  item=>{item.paces[0].durationsMs=[4000,4000];},
  item=>{item.paces[0].durationsMs=[4000,3000,4000,3000];},
  item=>{item.paces[0].sourceId='study-unlisted';},
  item=>{item.paces[1].sourceId='study-marchant';},
  item=>{item.paces[1].evidenceRelationship='studied-pattern';},
  item=>{item.paces[1].durationsMs=[4000,4000,4000,4000];},
  item=>{item.paces.push({id:'custom',durationsMs:[4000,4000,4000,4000],evidenceRelationship:'studied-pattern',sourceId:'study-marchant'});}
 ];
 for(const mutate of mutations){const value=structuredClone(original);mutate(value);assert.throws(()=>validatePractice(value));}
});

test('The interface contract requires both languages and every controller message',()=>{
 const original={schema:'glp.breathing-interface.v2',languages:[...compiled.languages],messages:structuredClone(compiled.ui)};
 assert.equal(validateInterface(original),original);
 for(const mutate of [
  item=>{delete item.messages.stop;},item=>{item.messages.stop.pa='Stop';},
  item=>{item.messages.futureClaim={en:'Cures everything',pa:'ਸਭ ਠੀਕ'};},
  item=>{item.messages.phaseSeconds.pa='ਸਕਿੰਟ';},item=>{item.languages=['en'];}
 ]){const value=structuredClone(original);mutate(value);assert.throws(()=>validateInterface(value));}
});

test('The source reader rejects duplicate order values, mismatched filenames and invalid JSON',async()=>{
 const directory=await fs.mkdtemp(path.join(os.tmpdir(),'glp-breathing-contract-'));
 try{
  const files=(await fs.readdir(DATA_DIRECTORY)).filter(filename=>filename.endsWith('.json'));
  for(const filename of files)await fs.copyFile(path.join(DATA_DIRECTORY,filename),path.join(directory,filename));
  const even=JSON.parse(await fs.readFile(path.join(directory,'even.json'),'utf8'));
  const box=JSON.parse(await fs.readFile(path.join(directory,'box.json'),'utf8'));
  const additional=structuredClone(even);additional.id='test-copy';additional.order=90;
  await fs.writeFile(path.join(directory,'test-copy.json'),JSON.stringify(additional));
  const expanded=await readCatalogue({directory});assert.equal(expanded.practices.length,9);assert.equal(expanded.practices.at(-1).id,'test-copy');
  await fs.rm(path.join(directory,'test-copy.json'));
  box.order=even.order;await fs.writeFile(path.join(directory,'box.json'),JSON.stringify(box));
  await assert.rejects(readCatalogue({directory}),/unique/);
  await fs.copyFile(path.join(DATA_DIRECTORY,'box.json'),path.join(directory,'box.json'));
  await fs.writeFile(path.join(directory,'extra.json'),JSON.stringify(even));
  await assert.rejects(readCatalogue({directory}),/Filename/);
  await fs.rm(path.join(directory,'extra.json'));
  await fs.writeFile(path.join(directory,'even.json'),'{');
  await assert.rejects(readCatalogue({directory}),/Invalid JSON/);
 }finally{await fs.rm(directory,{recursive:true,force:true});}
});

test('Sigh practice defaults to untimed instructions while its explicit paced variants retain their provenance',()=>{
 const practice=core.getPractice('cyclic-sigh');
 assert.deepEqual(core.practiceIds,['even','longer-exhale','humming','find-your-pace','cyclic-sigh','belly-breathing','box','alternate-nostril']);
 assert.equal(practice.mode,'manual');
 assert.deepEqual(practice.phases.map(part=>part.kind),['in','top-up','out']);
 assert.deepEqual(practice.sourceIds,['study-balban','study-wang']);
 assert.match(practice.adaptation.en,/did not prescribe seconds.*adaptation.*not been clinically tested/s);
 const standard=core.getPattern('cyclic-sigh'),shorter=core.getPattern('cyclic-sigh','shorter');
 assert.equal(standard.mode,'paced');assert.equal(standard.adapted,true);
 assert.equal(standard.evidenceRelationship,'study-timing-adaptation');assert.equal(standard.sourceId,'study-wang');
 assert.equal(shorter.evidenceRelationship,'comfort-adaptation');assert.equal(shorter.sourceId,null);
 assert.equal(standard.hasHolds,false);assert.equal(shorter.hasHolds,false);
 const initial=core.manualFrame(0,practice);
 for(let step=0;step<3;step++){
  const value=core.manualFrame(step,practice);
  assert.equal(value.phase,'instruction');assert.equal(value.phaseIndex,step);
  assert.equal(value.scale,.84);assert.equal(value.remainingMs,null);assert.equal(value.remainingSeconds,null);
  assert.ok(Object.isFrozen(value));assert.match(value.labels.pa,/[\u0a00-\u0a7f]/u);
 }
 assert.deepEqual(core.manualFrame(0,practice),initial,'Reading later instructions must not mutate the first instruction.');
 for(const step of [-1,3,NaN,Infinity,0.5,'1',null])assert.throws(()=>core.manualFrame(step,practice),RangeError);
 for(const invalid of [{...practice},core.getPractice('box'),{},null])assert.throws(()=>core.manualFrame(0,invalid),RangeError);
 for(const mutate of [
  item=>{item.paces=[{id:'standard',durationsMs:[4000,2000,6000],evidenceRelationship:'studied-pattern',sourceId:'study-balban'}];},
  item=>{item.phases[1].kind='hold-in';},item=>{item.phases[0].durationMs=4000;}
 ]){const value=structuredClone(practice);mutate(value);assert.throws(()=>validatePractice(value));}
});

test('Sigh pace data rejects false replica labels, holds and out-of-range or non-shorter timings',()=>{
 const original=structuredClone(core.getPractice('cyclic-sigh'));
 const mutations=[
  item=>{item.mode='paced';},
  item=>{item.phases[1].kind='hold-in';},
  item=>{item.paces[0].evidenceRelationship='studied-pattern';},
  item=>{item.paces[0].sourceId=null;},
  item=>{item.paces[0].sourceId='study-unlisted';},
  item=>{item.paces[0].durationsMs=[8000,1000,8000];},
  item=>{item.paces[0].durationsMs=[4000,1000,9000];},
  item=>{item.paces[0].durationsMs=[4000,2000,8000];},
  item=>{item.paces[0].durationsMs=[4000,0,8000];},
  item=>{item.paces[0].durationsMs=[4000,1000,Infinity];},
  item=>{item.paces[0].durationsMs=[4000,1000,8000.5];},
  item=>{item.paces[1].durationsMs=[4000,1000,6000];},
  item=>{item.paces[1].durationsMs=[3000,1000,8000];},
  item=>{item.paces[1].durationsMs=[3000,2000,6000];},
  item=>{item.paces[1].evidenceRelationship='study-timing-adaptation';},
  item=>{item.paces[1].sourceId='study-wang';},
  item=>{item.paces=original.paces.slice(0,1);}
 ];
 for(const mutate of mutations){const value=structuredClone(original);mutate(value);assert.throws(()=>validatePractice(value));}
 const manualOnly=structuredClone(original);manualOnly.paces=[];
 assert.equal(validatePractice(manualOnly),manualOnly,'Untimed instructions remain a supported independent mode.');
 const ordinary=structuredClone(core.getPractice('longer-exhale'));
 ordinary.paces[0].durationsMs[1]=8000;
 assert.throws(()=>validatePractice(ordinary),/timed phase/,'Eight-second exhalation is limited to the supported sigh sequence.');
});

test('The same-mode data extension supports untimed and optional paced sighs without practice-id branching',async()=>{
 const data=JSON.parse(JSON.stringify(compiled));
 const extra=structuredClone(data.practices.find(item=>item.id==='cyclic-sigh'));
 extra.id='test-sigh';extra.order=95;
 validatePractice(extra,{filename:'test-sigh.json',sourceAnchors:new Set(extra.sourceIds)});
 data.practices.push(extra);
 const context=vm.createContext({});
 vm.runInContext(renderCatalogue(data),context);
 vm.runInContext(await fs.readFile(new URL('../js/breathing-core.js',import.meta.url),'utf8'),context);
 const extended=context.GLP_BREATHING;
 assert.equal(extended.getPractice('test-sigh').mode,'manual');
 assert.equal(extended.manualFrame(1,extended.getPractice('test-sigh')).remainingSeconds,null);
 assert.equal(extended.getPattern('test-sigh').cycleMs,13000);
 assert.equal(extended.frame(4000,extended.getPattern('test-sigh')).phase,'top-up');
 assert.equal(extended.frame(5000,extended.getPattern('test-sigh')).phase,'out');
 close(extended.frame(4500,extended.getPattern('test-sigh')).scale,.95);
});

test('Practice data and translations are deeply frozen and missing browser data fails closed',async()=>{
 for(const id of core.practiceIds){
  const practice=core.getPractice(id);
  assert.ok(Object.isFrozen(practice)&&Object.isFrozen(practice.name)&&Object.isFrozen(practice.phases)&&Object.isFrozen(practice.phases[0].label));
  assert.throws(()=>{practice.name.pa='ਬਦਲੋ';},TypeError);
 }
 assert.equal(core.getPattern().phases[0].labels.pa,'ਸਾਹ ਅੰਦਰ ਲਓ');
 const context=vm.createContext({});
 vm.runInContext(await fs.readFile(new URL('../js/breathing-core.js',import.meta.url),'utf8'),context);
 assert.equal(context.GLP_BREATHING,null);
});

test('Find your pace offers only equal-half slow rates, labelled as comfort choices, starting at six a minute',()=>{
 assert.deepEqual(core.pacesFor('find-your-pace'),['bpm-7','bpm-6-5','bpm-6','bpm-5-5','bpm-5','bpm-4-5']);
 assert.equal(core.defaultPace('find-your-pace'),'bpm-6');
 assert.equal(core.getPattern('find-your-pace'),core.getPattern('find-your-pace','bpm-6'));
 assert.deepEqual(core.pacesFor('find-your-pace').map(pace=>core.getPattern('find-your-pace',pace).breathsPerMinute),[7,6.5,6,5.5,5,4.5]);
 for(const pace of core.pacesFor('find-your-pace')){
  const pattern=core.getPattern('find-your-pace',pace);
  assert.equal(pattern.evidenceRelationship,'comfort-choice');assert.equal(pattern.sourceId,null);assert.equal(pattern.adapted,true);
  assert.equal(pattern.phases[0].durationMs,pattern.phases[1].durationMs);assert.equal(pattern.hasHolds,false);
 }
 for(const pace of ['standard','shorter','bpm-8','bpm-4',''])assert.throws(()=>core.getPattern('find-your-pace',pace),RangeError);
 assert.throws(()=>core.getPattern('even','bpm-6'),RangeError);
 const original=structuredClone(core.getPractice('find-your-pace'));
 for(const mutate of [
  item=>{item.paces[2].durationsMs=[4000,6000];},item=>{item.paces[0].durationsMs=[4000,4000];},
  item=>{item.paces[2].evidenceRelationship='studied-pattern';},item=>{item.paces[2].sourceId='study-shaffer';},
  item=>{item.paces.pop();},item=>{item.paces.reverse();},item=>{item.paces.push({...item.paces[0],id:'bpm-4'});},
  item=>{item.paceChoice='standard-and-shorter';},item=>{item.mode='manual';},
  item=>{item.phases.push(structuredClone(item.phases[0]));}
 ]){const value=structuredClone(original);mutate(value);assert.throws(()=>validatePractice(value));}
});

test('The belly-breathing lesson is untimed reading: every step is an instruction and no pace can be attached',()=>{
 const lesson=core.getPractice('belly-breathing');
 assert.equal(lesson.mode,'lesson');assert.equal(lesson.paceChoice,'none');assert.deepEqual(lesson.paces,[]);
 assert.ok(!core.ids.includes('belly-breathing'));assert.throws(()=>core.getPattern('belly-breathing'),RangeError);assert.throws(()=>core.pacesFor('belly-breathing'),RangeError);
 assert.equal(lesson.phases.length,5);
 for(let step=0;step<lesson.phases.length;step++){
  const value=core.manualFrame(step,lesson);
  assert.equal(value.mode,'lesson');assert.equal(value.phase,'instruction');assert.equal(value.stepCount,5);
  assert.equal(value.remainingMs,null);assert.equal(value.remainingSeconds,null);assert.match(value.details.pa,/[\u0a00-\u0a7f]/u);
 }
 for(const step of [-1,5,1.5])assert.throws(()=>core.manualFrame(step,lesson),RangeError);
 for(const mutate of [
  item=>{item.paces=[{id:'standard',durationsMs:[4000,4000,4000,4000,4000],evidenceRelationship:'comfort-adaptation',sourceId:null}];},
  item=>{item.paceChoice='standard-and-shorter';},item=>{item.phases[2].kind='in';},
  item=>{item.phases.push(structuredClone(item.phases[0]),structuredClone(item.phases[0]));},
  item=>{item.phases=item.phases.slice(0,1);},item=>{item.mode='paced';}
 ]){const value=structuredClone(lesson);mutate(value);assert.throws(()=>validatePractice(value));}
 const paced=structuredClone(core.getPractice('even'));paced.phases[0].kind='step';
 assert.throws(()=>validatePractice(paced),/Lesson steps/);
});

test('Alternate-nostril rounds keep side-specific cues by position, equal phases and the more-practices list',()=>{
 const pattern=core.getPattern('alternate-nostril');
 assert.deepEqual([0,4000,8000,12000,16000].map(time=>core.frame(time,pattern).labels.en),['Left in','Right out','Right in','Left out','Left in']);
 assert.deepEqual([0,4000,8000,12000].map(time=>core.frame(time,pattern).phaseIndex),[0,1,2,3]);
 assert.equal(pattern.evidenceRelationship,'tradition-adaptation');assert.equal(pattern.sourceId,'text-hatha-yoga-pradipika');
 assert.equal(core.getPractice('alternate-nostril').group,'more');assert.equal(core.getPractice('box').group,'more');
 const original=structuredClone(core.getPractice('alternate-nostril'));
 for(const mutate of [
  item=>{item.paces[0].durationsMs=[4000,6000,4000,6000];},item=>{item.paces[0].sourceId='study-nam';},
  item=>{item.paces[0].evidenceRelationship='studied-pattern';},item=>{item.sourceIds=['text-hatha-yoga-pradipika'];},
  item=>{item.phases[2].kind='out';}
 ]){const value=structuredClone(original);mutate(value);assert.throws(()=>validatePractice(value));}
 const coreBox=structuredClone(core.getPractice('box'));coreBox.group='core';
 assert.throws(()=>validatePractice(coreBox),/more-practices/);
});

test('Every practice names its origin, a specific caution and at least one research summary in both languages',()=>{
 for(const id of core.practiceIds){
  const practice=core.getPractice(id);
  for(const field of ['origin','caution'])for(const language of ['en','pa'])assert.ok(practice[field][language].length>20,id+'.'+field+'.'+language);
  assert.match(practice.origin.pa,/[\u0a00-\u0a7f]/u);
  assert.ok(practice.sourceIds.some(source=>source.startsWith('study-')),id+' names research');
  assert.ok(['core','more'].includes(practice.group));
 }
 for(const mutate of [item=>{delete item.origin;},item=>{item.caution={en:'Careful',pa:'Careful'};},item=>{item.group='hidden';},item=>{item.paceChoice='free';}]){
  const value=structuredClone(core.getPractice('humming'));mutate(value);assert.throws(()=>validatePractice(value));
 }
 assert.ok(core.getPractice('humming').sourceIds.includes('text-hatha-yoga-pradipika'));
 assert.equal(core.getPattern('humming').evidenceRelationship,'tradition-adaptation');
});

test('New interface messages keep their placeholders in both languages',()=>{
 const original={schema:'glp.breathing-interface.v2',languages:[...compiled.languages],messages:structuredClone(compiled.ui)};
 for(const [key,placeholder] of [['bpmPace','{bpm}'],['stepOf','{total}'],['lengthMinutes','{minutes}'],['remainingMinutes','{minutes}'],['feelingValue','{value}'],['feelingBefore','{value}'],['alternateSummary','{seconds}']]){
  const value=structuredClone(original);value.messages[key].pa=value.messages[key].pa.replace(placeholder,'');
  assert.throws(()=>validateInterface(value),new RegExp(key));
 }
 assert.match(compiled.ui.readyStatus.en,/silent unless you turn on soft tones/);
});
