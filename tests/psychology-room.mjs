// Builder checks for the actual bilingual room. No personal data or remote requests.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {PSYCHOLOGY_HTML,PSYCHOLOGY_LESSONS} from '../tools/psychology-inventory.mjs';
import {psychologyRoomScope,PSYCHOLOGY_BASE,PSYCHOLOGY_VERSION} from './helpers/psychology-room-scope.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
const read=name=>fs.readFile(path.join(root,name),'utf8');
const git=(...args)=>execFileSync('git',args,{cwd:root,maxBuffer:128*1024*1024});
const contents=await Promise.all(['clinical','recovery','authors'].map(async lane=>JSON.parse(await read('psychology/content/'+lane+'.json'))));
const lessons=contents.flatMap(c=>c.lessons),sources=contents.flatMap(c=>c.sources);
const textOf=value=>typeof value==='string'?value:Array.isArray(value)?value.map(textOf).join(' '):value&&typeof value==='object'?Object.values(value).map(textOf).join(' '):'';

test('Every promised topic has meaningful English and Punjabi content at all three depths',()=>{
 assert.equal(lessons.length,61);assert.equal(new Set(lessons.map(l=>l.id)).size,61);
 assert.deepEqual(lessons.map(l=>l.id).sort(),[...PSYCHOLOGY_LESSONS].sort());
 assert.equal(lessons.filter(l=>/^pd-/.test(l.id)).length,10);
 assert.deepEqual(lessons.filter(l=>/^aa-\d\d$/.test(l.id)).map(l=>l.id).sort(),Array.from({length:12},(_,i)=>'aa-'+String(i+1).padStart(2,'0')));
 for(const lesson of lessons){
  const english=['simple','detail','study','example','practice','limits'].map(k=>textOf(lesson[k].en)).join(' ');
  assert.ok(english.split(/\s+/).length>=240,lesson.id+' has substantive teaching');
  for(const lang of ['en','pa']){
   assert.notEqual(textOf(lesson.simple[lang]),textOf(lesson.detail[lang]),lesson.id+' distinct simple/detail');
   assert.notEqual(textOf(lesson.detail[lang]),textOf(lesson.study[lang]),lesson.id+' distinct detail/study');
   assert.ok(textOf(lesson.study[lang]).length>150,lesson.id+' study is more than a heading');
   for(const field of ['title','summary','simple','detail','study','example','practice','limits']){
    const value=textOf(lesson[field][lang]);assert.ok(value.trim(),lesson.id+' '+field+' '+lang);
    assert.doesNotMatch(value,/<\/?(?:script|iframe|img|div|a)\b|\bTODO\b|\bPLACEHOLDER\b/i);
    if(lang==='pa')assert.match(value,/[\u0a00-\u0a7f]/,lesson.id+' Punjabi '+field);
   }
  }
  assert.ok(lesson.sources.length&&lesson.sources.every(id=>sources.some(s=>s.id===id)),lesson.id+' verified source IDs');
  assert.ok(lesson.related.length&&lesson.related.every(id=>PSYCHOLOGY_LESSONS.includes(id)),lesson.id+' connected lessons');
 }
});

test('All generated pages reproduce byte-for-byte and all local links and fragments resolve',async()=>{
 const result=JSON.parse(execFileSync('python3',['tools/build-psychology-room.py','--check'],{cwd:root,encoding:'utf8'}));assert.equal(result.htmlPages,144);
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
 const checked=await psychologyRoomScope();assert.equal(checked.offlineAssets,284);assert.equal(checked.applicationCount,564);
 for(const file of ['psychology/intellectual-humility.html','psychology/attention.html','psychology/emotion-regulation.html','psychology/study.css','knowledge/scripture.json','private-library/collection.enc.json']){
  assert.deepEqual(await fs.readFile(path.join(root,file)),git('show',PSYCHOLOGY_BASE+':'+file),file);
 }
});

test('The room boundary rejects source drift, undeclared files, loader tampering and cache drift',async()=>{
 const mutation=(target,change)=>name=>name===target?read(name).then(change).then(x=>Buffer.from(x)):fs.readFile(path.join(root,name));
 await assert.rejects(()=>psychologyRoomScope({readFile:mutation('js/simran.js',x=>x+'\n// synthetic drift')}),/exact current parent application bytes/);
 await assert.rejects(()=>psychologyRoomScope({readFile:mutation('psychology/aa-01.html',x=>x.replace('src="room.js"','src="unapproved.js"'))}),/exact current script pin/);
 await assert.rejects(()=>psychologyRoomScope({readFile:mutation('sw.js',x=>x.replace(PSYCHOLOGY_VERSION,'reused-version'))}),/exact fresh combined worker version/);
 const files=git('ls-files','--cached','--others','--exclude-standard','-z').toString().split('\0').filter(Boolean);
 await assert.rejects(()=>psychologyRoomScope({listFiles:()=>[...files,'psychology/unapproved.js']}),/no deleted prior paths or undeclared application additions/);
});
