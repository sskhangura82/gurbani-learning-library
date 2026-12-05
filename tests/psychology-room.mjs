// Builder checks for the actual bilingual room. No personal data or remote requests.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {PSYCHOLOGY_HTML,PSYCHOLOGY_LESSONS,PSYCHOLOGY_CONTENT_LANES,PSYCHOLOGY_PATHWAYS,PSYCHOLOGY_INITIAL_LESSONS,PSYCHOLOGY_AA_EXPANSION,PSYCHOLOGY_BOOK_EXPANSION,PSYCHOLOGY_PERSONALITY_EXPANSION} from '../tools/psychology-inventory.mjs';
import {psychologyRoomScope,PSYCHOLOGY_BASE} from './helpers/psychology-room-scope.mjs';
import {CURRENT_WORKER_VERSION} from '../tools/learning-modules.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
const read=name=>fs.readFile(path.join(root,name),'utf8');
const git=(...args)=>execFileSync('git',args,{cwd:root,maxBuffer:128*1024*1024});
const contents=await Promise.all(PSYCHOLOGY_CONTENT_LANES.map(async lane=>JSON.parse(await read('psychology/content/'+lane+'.json'))));
const lessons=contents.flatMap(c=>c.lessons),sources=contents.flatMap(c=>c.sources);
const textOf=value=>typeof value==='string'?value:Array.isArray(value)?value.map(textOf).join(' '):value&&typeof value==='object'?Object.values(value).map(textOf).join(' '):'';

test('Six complete study paths cover every expansion lesson and the named AA and book sequences',async()=>{
 const data=JSON.parse(await read('psychology/content/pathways.json'));
 assert.equal(data.schema,'glp.psychology.paths.v1');assert.deepEqual(data.paths.map(p=>p.id),PSYCHOLOGY_PATHWAYS);
 const maps=new Map(data.paths.map(p=>[p.id,p.groups.flatMap(g=>g.lessons)]));
 assert.deepEqual(Object.fromEntries([...maps].map(([id,items])=>[id,items.length])),{aa:65,'body-keeps-score':21,personality:23,'brene-brown':7,jung:6,'therapy-books':12});
 const all=[...maps.values()].flat();assert.equal(new Set(all).size,all.length,'one primary path per guided lesson');
 assert.equal(PSYCHOLOGY_INITIAL_LESSONS.length,61);assert.equal(PSYCHOLOGY_AA_EXPANSION.length,48);assert.equal(PSYCHOLOGY_BOOK_EXPANSION.length,31);assert.equal(PSYCHOLOGY_PERSONALITY_EXPANSION.length,18);
 for(const id of [...PSYCHOLOGY_AA_EXPANSION,...PSYCHOLOGY_BOOK_EXPANSION,...PSYCHOLOGY_PERSONALITY_EXPANSION])assert.ok(all.includes(id),id+' visible in a study path');
 for(const path of data.paths){
  assert.equal(new Set(path.groups.map(g=>g.id)).size,path.groups.length);
  for(const lang of ['en','pa'])for(const key of ['title','summary','scope'])assert.ok(path[key][lang].trim(),path.id+' '+key+' '+lang);
  for(const group of path.groups)for(const id of group.lessons)assert.ok(PSYCHOLOGY_LESSONS.includes(id),id+' exists');
 }
 const aa=data.paths.find(p=>p.id==='aa'),group=id=>aa.groups.find(g=>g.id===id).lessons;
 const numbered=(prefix,start,end)=>Array.from({length:end-start+1},(_,i)=>prefix+String(i+start).padStart(2,'0'));
 assert.deepEqual(group('steps'),numbered('aa-',1,12));
 assert.deepEqual(group('traditions').filter(x=>x.startsWith('aa-tradition-')),numbered('aa-tradition-',1,12));
 assert.deepEqual(group('concepts'),numbered('aa-concept-',1,12));
 assert.deepEqual(group('big-book'),numbered('aa-bigbook-',0,11));
 const body=data.paths.find(p=>p.id==='body-keeps-score');
 assert.deepEqual(body.groups.slice(1).map(g=>g.lessons),[[1,3],[4,6],[7,10],[11,12],[13,20]].map(([start,end])=>numbered('tbks-',start,end)));
 assert.equal(maps.get('personality').filter(x=>x.startsWith('pd-')).length,10);
 assert.equal(maps.get('brene-brown').filter(x=>x.startsWith('book-brown-')).length,6);
});
const teachingFields=['simple','detail','study','example','practice','limits'];
// These broad completeness bounds allow different sentence lengths in each language.
// Count normalized letters/marks, not words, punctuation, whitespace or zero-width padding.
// Headings cannot supply missing teaching; these checks do not certify translation accuracy.
const punjabiMinimums={
 title:{size:12,ratio:0.4,scriptShare:0.25}, // Published book titles may remain in English.
 summary:{size:24,ratio:0.4,scriptShare:0.6},
 simple:{size:100,ratio:0.5,scriptShare:0.6},
 detail:{size:240,ratio:0.5,scriptShare:0.6},
 study:{size:220,ratio:0.5,scriptShare:0.6},
 example:{size:100,ratio:0.5,scriptShare:0.6},
 practice:{size:40,ratio:0.45,scriptShare:0.6},
 limits:{size:55,ratio:0.5,scriptShare:0.6}
};
const lettersOf=value=>value.normalize('NFC').match(/[\p{L}\p{M}]/gu)||[];
const bodyText=(lesson,field,lang)=>{
 const value=lesson[field]?.[lang];
 return field==='detail'||field==='study'
  ?Array.isArray(value)?value.map(block=>textOf(block?.body)).join(' '):''
  :textOf(value);
};
function assertPunjabiField(lesson,field){
 const minimum=punjabiMinimums[field],label=lesson.id+' Punjabi '+field;
 const pa=lettersOf(bodyText(lesson,field,'pa')),en=lettersOf(bodyText(lesson,field,'en'));
 assert.ok(pa.length>=minimum.size,label+' substantive body: '+pa.length+' < '+minimum.size);
 assert.ok(en.length&&pa.length/en.length>=minimum.ratio,label+' body size relative to English: '+(pa.length/en.length).toFixed(3)+' < '+minimum.ratio);
 const share=pa.filter(letter=>/[\u0a00-\u0a7f]/u.test(letter)).length/pa.length;
 assert.ok(share>=minimum.scriptShare,label+' Gurmukhi share: '+share.toFixed(3)+' < '+minimum.scriptShare);
}
function assertLessonContent(lesson){
 for(const lang of ['en','pa']){
  for(const field of Object.keys(punjabiMinimums)){
   const value=lesson[field]?.[lang],label=lesson.id+' '+field+' '+lang;
   if(field==='detail'||field==='study'){
    assert.ok(Array.isArray(value)&&value.length>=2,label+' multiple teaching blocks');
    for(const [index,block] of value.entries()){
     assert.ok(typeof block.heading==='string'&&block.heading.trim(),label+' heading '+index);
     assert.ok(Array.isArray(block.body)&&block.body.length&&block.body.every(p=>typeof p==='string'&&p.trim()),label+' body paragraphs '+index);
     assert.ok(lettersOf(textOf(block.body)).length>=100,label+' substantive block body '+index);
    }
   }else if(field==='simple'||field==='practice'){
    assert.ok(Array.isArray(value)&&value.length&&value.every(p=>typeof p==='string'&&p.trim()),label+' paragraphs');
   }else assert.ok(typeof value==='string'&&value.trim(),label+' text');
   assert.doesNotMatch(textOf(value),/<\/?(?:script|iframe|img|div|a)\b|\bTODO\b|\bPLACEHOLDER\b/i,label);
  }
  assert.notEqual(bodyText(lesson,'simple',lang),bodyText(lesson,'detail',lang),lesson.id+' '+lang+' distinct simple/detail bodies');
  assert.notEqual(bodyText(lesson,'detail',lang),bodyText(lesson,'study',lang),lesson.id+' '+lang+' distinct detail/study bodies');
 }
 const english=teachingFields.map(field=>bodyText(lesson,field,'en')).join(' ');
 assert.ok(english.trim().split(/\s+/).length>=240,lesson.id+' has substantive English teaching');
 for(const field of Object.keys(punjabiMinimums))assertPunjabiField(lesson,field);
 const punjabiSize=teachingFields.reduce((total,field)=>total+lettersOf(bodyText(lesson,field,'pa')).length,0);
 assert.ok(punjabiSize>=1000,lesson.id+' has substantive Punjabi teaching: '+punjabiSize+' < 1000');
}

test('Every promised topic has meaningful English and Punjabi content at all three depths',()=>{
 assert.equal(lessons.length,171);assert.equal(new Set(lessons.map(l=>l.id)).size,171);
 assert.deepEqual(lessons.map(l=>l.id).sort(),[...PSYCHOLOGY_LESSONS].sort());
 assert.equal(lessons.filter(l=>/^pd-/.test(l.id)).length,10);
 assert.deepEqual(lessons.filter(l=>/^aa-\d\d$/.test(l.id)).map(l=>l.id).sort(),Array.from({length:12},(_,i)=>'aa-'+String(i+1).padStart(2,'0')));
 for(const lesson of lessons){
  assertLessonContent(lesson);
  assert.ok(lesson.sources.length&&lesson.sources.every(id=>sources.some(s=>s.id===id)),lesson.id+' verified source IDs');
  assert.ok(lesson.related.length&&lesson.related.every(id=>PSYCHOLOGY_LESSONS.includes(id)),lesson.id+' connected lessons');
 }
});

test('Punjabi field guards reject token translations, padding, English substitution and untranslated expansion',()=>{
 const fixture=lessons.find(lesson=>lesson.id==='aa-overview');
 const setText=(lesson,field,lang,text)=>{
  lesson[field][lang]=field==='detail'||field==='study'?[{heading:'Heading',body:[text]}]
   :field==='simple'||field==='practice'?[text]:text;
 };
 for(const field of Object.keys(punjabiMinimums)){
  const short=structuredClone(fixture);
  setText(short,field,'pa','ਹਾਂ'+' \u200b.!'.repeat(2000));
  assert.throws(()=>assertPunjabiField(short,field),/Punjabi .* substantive body/,field+' cannot be a padded token');
  const untranslated=structuredClone(fixture);
  setText(untranslated,field,'pa',bodyText(fixture,field,'en')+' ਹਾਂ');
  assert.throws(()=>assertPunjabiField(untranslated,field),/Punjabi .* Gurmukhi share/,field+' cannot be English with one Punjabi word');
  const expanded=structuredClone(fixture);
  setText(expanded,field,'en',Array(4).fill(bodyText(fixture,field,'en')).join(' '));
  assert.throws(()=>assertPunjabiField(expanded,field),/Punjabi .* body size relative to English/,field+' cannot lose substantive coverage after English expands');
 }
});

test('Punjabi depth guards require substantial bodies in every block and distinct teaching levels',()=>{
 const fixture=lessons.find(lesson=>lesson.id==='aa-overview');
 for(const field of ['detail','study']){
  const headingOnly=structuredClone(fixture);
  for(const block of headingOnly[field].pa){block.heading=block.body.join(' ');block.body=['ਹਾਂ'];}
  assert.throws(()=>assertLessonContent(headingOnly),new RegExp(field+' pa substantive block body'),'long headings cannot replace '+field+' bodies');
  const collapsed=structuredClone(fixture);
  collapsed[field].pa[0].body.push(...collapsed[field].pa[1].body);
  collapsed[field].pa[1].body=['ਹਾਂ'];
  assert.throws(()=>assertLessonContent(collapsed),new RegExp(field+' pa substantive block body 1'),'one full block cannot hide an empty '+field+' block');
 }
 const repeated=structuredClone(fixture);
 repeated.study.pa=structuredClone(repeated.detail.pa).map(block=>({...block,heading:'ਵੱਖਰਾ ਸਿਰਲੇਖ'}));
 assert.throws(()=>assertLessonContent(repeated),/pa distinct detail\/study bodies/,'new headings cannot disguise repeated teaching');
});

test('All generated pages reproduce byte-for-byte and all local links and fragments resolve',async()=>{
 const result=JSON.parse(execFileSync('python3',['-B','tools/build-psychology-room.py','--check'],{cwd:root,encoding:'utf8'}));assert.equal(result.htmlPages,384);
 const targets=new Map();
 for(const page of PSYCHOLOGY_HTML)targets.set(page,await read(page));
 for(const [page,text] of targets){
  const ids=[...text.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length,page+' unique IDs');
  assert.equal((text.match(/<main\b/g)||[]).length,1,page+' main landmark');
  assert.equal((text.match(/<h1\b/g)||[]).length,1,page+' one page title');
  for(const match of text.matchAll(/\b(?:href|src)="([^"]+)"/g)){
   const href=match[1].replaceAll('&amp;','&');if(/^https:\/\//.test(href))continue;
   const url=new URL(href,'https://unit.invalid/'+page);assert.equal(url.origin,'https://unit.invalid');
   const file=url.pathname.slice(1)+(url.pathname.endsWith('/')?'index.html':'');
   assert.ok(!file.startsWith('../'),page+' bounded relative link');
   await fs.access(path.join(root,file));
   if(url.hash&&file.startsWith('psychology/')&&targets.has(file))assert.ok(targets.get(file).includes('id="'+decodeURIComponent(url.hash.slice(1))+'"'),page+' fragment '+href);
  }
 }
});

test('Every public room page pins one closed local script and restricts remote capabilities',async()=>{
 const js=await read('psychology/room.js');const sri='sha384-'+createHash('sha384').update(js).digest('base64');
 assert.doesNotMatch(js,/\b(?:fetch|XMLHttpRequest|WebSocket|EventSource|indexedDB|localStorage|sessionStorage|eval)\b|document\.cookie|innerHTML\s*=|new Function|\bimport\s*\(/);
 for(const page of PSYCHOLOGY_HTML){
  const html=await read(page);assert.equal((html.match(/<script\b/g)||[]).length,1);
  assert.ok(html.includes('integrity="'+sri+'"'),page+' pinned current bytes');
  assert.ok(html.includes("connect-src 'none'"));assert.ok(html.includes("form-action 'none'"));assert.ok(html.includes("frame-src 'none'"));
  assert.doesNotMatch(html,/\son(?:click|load|error|input)=|javascript:|<iframe|<form\b/i);
 }
});

test('Existing sources, learning code, encrypted collection and the three earlier studies stay exact',async()=>{
 const checked=await psychologyRoomScope();assert.equal(checked.offlineAssets,528);assert.equal(checked.applicationCount,816);
 for(const file of ['psychology/intellectual-humility.html','psychology/attention.html','psychology/emotion-regulation.html','psychology/study.css','knowledge/scripture.json','private-library/collection.enc.json']){
  assert.deepEqual(await fs.readFile(path.join(root,file)),git('show',PSYCHOLOGY_BASE+':'+file),file);
 }
});

test('The room boundary rejects source drift, undeclared files, loader tampering and cache drift',async()=>{
 const mutation=(target,change)=>async name=>{
  if(name!==target)return fs.readFile(path.join(root,name));
  const original=await read(name),changed=change(original);
  assert.notEqual(changed,original,target+' mutation changes the current candidate bytes');
  return Buffer.from(changed);
 };
 await assert.rejects(()=>psychologyRoomScope({readFile:mutation('js/simran.js',x=>x+'\n// synthetic drift')}),/exact current parent application bytes/);
 await assert.rejects(()=>psychologyRoomScope({readFile:mutation('psychology/aa-01.html',x=>x.replace('src="room.js"','src="unapproved.js"'))}),/psychology\/aa-01\.html exact current parent application bytes after removing only its bridge/);
 await assert.rejects(()=>psychologyRoomScope({readFile:mutation('sw.js',x=>x.replace('const VERSION='+JSON.stringify(CURRENT_WORKER_VERSION)+';','const VERSION="reused-version";'))}),/exact fresh connected worker version/);
 const changedCss=await read('psychology/room.css')+'\n/* Synthetic stylesheet drift */\n';
 const worker=await read('sw.js'),manifest=JSON.parse(worker.match(/^const EXPECTED=(\{[^\n]+\});$/m)[1]);
 assert.ok(Object.hasOwn(manifest,'./psychology/room.css'));
 manifest['./psychology/room.css']=createHash('sha256').update(changedCss).digest('hex');
 const resealedWorker=worker.replace(/^const EXPECTED=\{[^\n]+\};$/m,'const EXPECTED='+JSON.stringify(manifest)+';');
 await assert.rejects(()=>psychologyRoomScope({readFile:name=>name==='psychology/room.css'?Promise.resolve(Buffer.from(changedCss)):name==='sw.js'?Promise.resolve(Buffer.from(resealedWorker)):fs.readFile(path.join(root,name))}),/psychology\/room\.css exact current parent application bytes/);
 const files=git('ls-files','--cached','--others','--exclude-standard','-z').toString().split('\0').filter(Boolean);
 await assert.rejects(()=>psychologyRoomScope({listFiles:()=>[...files,'psychology/unapproved.js']}),/no deleted parent paths or undeclared application additions/);
});
