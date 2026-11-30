import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {COURSE_HTML,COURSE_INPUTS,COURSE_MODULES,COURSE_VERSION,COURSE_OFFLINE_ASSETS} from '../tools/mind-course-inventory.mjs';
import {mindCourseScope} from './helpers/mind-course-scope.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
const read=name=>fs.readFile(path.join(root,name));
const courses=await Promise.all(COURSE_INPUTS.map(async p=>JSON.parse(await read(p))));
const modules=courses.flatMap(c=>c.modules);
const catalog=JSON.parse(await read('psychology/courses/catalog.json'));
const sha=b=>createHash('sha256').update(b).digest('hex');

test('Seventy complete bilingual units have original teaching, application and reasoned answers',()=>{
 assert.equal(modules.length,70);assert.equal(catalog.moduleCount,70);
 for(const c of courses)assert.deepEqual(c.modules.map(m=>m.id),COURSE_MODULES[c.id]);
 for(const m of modules){
  assert.ok(m.sections.length>=5,m.id);assert.ok(m.checks.length>=3,m.id);
  const stat=catalog.courses.flatMap(c=>c.modules).find(x=>x.id===m.id);
  assert.ok(stat.englishTeachingWords>=1000,m.id+' substantial teaching beyond headings/readings');
  assert.ok(stat.punjabiTeachingCharacters>=3000,m.id+' substantive Gurmukhi teaching beyond headings/readings');
  for(const lang of ['en','pa']){
   assert.ok(m.caseStudy.analysis[lang].length>=2,m.id+' case reasoning');
   for(const q of m.checks)assert.ok(q.answer[lang].length>25&&q.rationale[lang].length>25,m.id+' an answer and explanation');
  }
 }
 assert.ok(catalog.englishTeachingWords>=70000);
});

test('AA assigned reading closes every printed core page1–164 and all12 Step units',()=>{
 const aa=courses.find(c=>c.id==='aa-core-course');const covered=new Set();
 for(const m of aa.modules)for(const c of m.coverage){
  if(!/Alcoholics Anonymous|Big Book/i.test(c.work)||/Twelve Steps and Twelve Traditions|Concepts/i.test(c.work))continue;
  for(const match of c.range.matchAll(/\b(\d+)\s*[–—-]\s*(\d+)\b/g)){
   const a=Number(match[1]),b=Number(match[2]);if(a<=b&&b<=164)for(let p=a;p<=b;p++)covered.add(p);
  }
 }
 assert.deepEqual(Array.from({length:164},(_,i)=>i+1).filter(p=>!covered.has(p)),[],'No unassigned core-page gap');
 for(let i=1;i<=12;i++)assert.ok(aa.modules.some(m=>m.id==='aa-core-step-'+String(i).padStart(2,'0')));
 for(const id of ['aa-core-doctors-opinion','aa-core-working-with-others','aa-core-to-wives','aa-core-family-afterward','aa-core-to-employers','aa-core-vision-spiritual-experience','aa-core-joe-charlie','aa-core-traditions','aa-core-concepts'])assert.ok(aa.modules.some(m=>m.id===id));
});

test('The book course declares all20 trauma-book anchors and distinguishes access from full-text reading',()=>{
 const c=courses.find(c=>c.id==='books-course');
 for(let i=0;i<10;i++){
  const m=c.modules[i];assert.equal(m.id,'bk-trauma-'+String(i+1).padStart(2,'0'));
  const anchors=new Set(m.coverage.filter(c=>/Body Keeps the Score/.test(c.work)).flatMap(c=>[...c.range.matchAll(/\b\d+\b/g)].map(match=>Number(match[0]))));
  assert.ok(anchors.has(2*i+1)&&anchors.has(2*i+2),m.id+' both exact assigned chapter anchors');
 }
 assert.equal(c.modules.filter(m=>m.id.startsWith('bk-brown-')).length,6);
 assert.equal(c.modules.filter(m=>m.id.startsWith('bk-jung-')).length,4);
 for(const c of courses)for(const s of c.sources)assert.ok(s.access.trim()&&s.supports.trim(),s.id+' access and claim scope');
});

test('Prerequisites form an acyclic learning graph and point to real modules',()=>{
 const byId=new Map(modules.map(m=>[m.id,m]));const visited=new Set(),active=new Set();
 function visit(id){assert.ok(byId.has(id),id+' exists');if(visited.has(id))return;assert.ok(!active.has(id),id+' no circular prerequisite');active.add(id);for(const pre of byId.get(id).prerequisites)visit(pre);active.delete(id);visited.add(id);}
 for(const m of modules)visit(m.id);
});

test('Every generated internal link and fragment resolves, with unique page anchors and no executable additions',()=>{
 const result=JSON.parse(execFileSync('python3',['-B','-c',String.raw`
import json
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit,unquote
root=Path.cwd();pages=json.loads((root/'psychology/courses/catalog.json').read_text())['pages'];cache={}
class Scan(HTMLParser):
 def __init__(self):super().__init__();self.ids=[];self.links=[];self.scripts=[]
 def handle_starttag(self,tag,attrs):
  d=dict(attrs)
  if 'id' in d:self.ids.append(d['id'])
  if tag=='a' and 'href' in d:self.links.append(d['href'])
  if tag=='script':self.scripts.append(d)
def scan(p):
 if p not in cache:
  q=Scan();q.feed(p.read_text());cache[p]=q
 return cache[p]
count=0
for name in pages:
 p=root/name;q=scan(p)
 assert len(set(q.ids))==len(q.ids),(name,'duplicate ID')
 assert not q.scripts,(name,'script')
 for href in q.links:
  u=urlsplit(href)
  if u.scheme or u.netloc:
   assert u.scheme=='https',(name,'unsafe link',href)
   continue
  target=(p.parent/unquote(u.path)).resolve() if u.path else p
  assert target.is_relative_to(root) and target.is_file(),(name,'missing target',href)
  if u.fragment and target.suffix=='.html':assert unquote(u.fragment) in scan(target).ids,(name,'missing anchor',href)
  count+=1
print(json.dumps({'pages':len(pages),'internalLinks':count,'status':'PASS'}))
`],{cwd:root,encoding:'utf8'}));
 assert.equal(result.pages,152);assert.ok(result.internalLinks>1000);assert.equal(result.status,'PASS');
});

test('Current candidate validation preserves the full parent and exact expanded offline release',async()=>{
 const checked=await mindCourseScope();assert.equal(checked.version,COURSE_VERSION);assert.equal(checked.offlineAssets,COURSE_OFFLINE_ASSETS.length);assert.equal(checked.moduleCount,70);assert.equal(checked.htmlPages,152);assert.ok(checked.archivedEvidence>0);
});

test('New course input, stylesheet and page mutations cannot hide behind a resealed worker',async()=>{
 const target=COURSE_HTML.find(p=>p.endsWith('aa-core-step-09.html'));
 for(const name of [COURSE_INPUTS[0],COURSE_INPUTS[1],COURSE_INPUTS[2],target,'psychology/courses/course.css']){
  const bytes=Buffer.concat([await read(name),Buffer.from('\n<!-- synthetic alternate bytes -->\n')]);
  const old=(await read('sw.js')).toString();const assets=JSON.parse(old.match(/^const EXPECTED=(\{[^\n]+\});$/m)[1]);
  if(Object.hasOwn(assets,'./'+name))assets['./'+name]=sha(bytes);
  const worker=Buffer.from(old.replace(/^const EXPECTED=\{[^\n]+\};$/m,'const EXPECTED='+JSON.stringify(assets)+';'));
  await assert.rejects(()=>mindCourseScope({readFile:p=>p===name?Promise.resolve(bytes):p==='sw.js'?Promise.resolve(worker):read(p)}),/exact current parent application bytes/,name);
 }
});

test('Course scripts and weakened CSP are rejected even if their public hash is recomputed',async()=>{
 const name=COURSE_HTML.find(p=>p.endsWith('aa-core-step-09.html'));const html=(await read(name)).toString();
 for(const [bad,expected] of [[html.replace('</head>','<script src="tracker.js"></script></head>'),/script-free/],[html.replace("connect-src 'none'","connect-src https:"),/exact script-free course CSP/]]){
  await assert.rejects(()=>mindCourseScope({readFile:p=>p===name?Promise.resolve(Buffer.from(bad)):read(p)}),expected);
 }
});

test('An injected worker cannot substitute different bytes for the on-disk release worker',async()=>{
 const current=(await read('sw.js')).toString();
 const assets=JSON.parse(current.match(/^const EXPECTED=(\{[^\n]+\});$/m)[1]);
 const reordered=Object.fromEntries(Object.entries(assets).reverse());
 const alternate=Buffer.from(current.replace(/^const EXPECTED=\{[^\n]+\};$/m,'const EXPECTED='+JSON.stringify(reordered)+';'));
 assert.notEqual(sha(alternate),sha(Buffer.from(current)));
 await assert.rejects(()=>mindCourseScope({readFile:name=>name==='sw.js'?Promise.resolve(alternate):read(name)}),/sw\.js exact generator-checked current bytes/);
});


test('Bilingual validation rejects missing counterparts and source IDs substituted for Punjabi teaching',()=>{
 const result=execFileSync('python3',['-B','-c',String.raw`
import importlib.util
from pathlib import Path
p=Path('tools/build-mind-courses.py')
spec=importlib.util.spec_from_file_location('course_validation',p)
m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
for value in [
 {'en':['First idea','Second idea'],'pa':['ਪਹਿਲਾ ਵਿਚਾਰ']},
 {'en':['A complete teaching paragraph'],'pa':['aac-ch6']}
]:
 try:m.bi(value,'synthetic bilingual corruption',True)
 except ValueError:pass
 else:raise AssertionError('Malformed Punjabi counterpart was accepted')
print('PASS')
`],{cwd:root,encoding:'utf8'});
 assert.equal(result.trim(),'PASS');
});
