import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {SCIENCE_MODULES,SCIENCE_COURSES,SCIENCE_HTML,SCIENCE_FIGURES,SCIENCE_VERSION,SCIENCE_OFFLINE_ASSETS} from '../tools/mind-science-inventory.mjs';
import {CURRENT_WORKER_VERSION,CURRENT_OFFLINE_ASSETS,LEARNING_OFFLINE_ADDITIONS} from '../tools/learning-modules.mjs';
import {mindScienceScope} from './helpers/mind-science-scope.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
const read=n=>fs.readFile(path.join(root,n));
const content='psychology/learn/content/';
const courses=await Promise.all(SCIENCE_COURSES.map(async id=>JSON.parse(await read(content+id+'.json'))));
const modules=courses.flatMap(c=>c.modules);
const catalog=JSON.parse(await read('psychology/learn/catalog.json'));
const facts=JSON.parse(await read(content+'facts.json'));
const topics=JSON.parse(await read(content+'topics.json'));
const books=JSON.parse(await read(content+'books.json'));
const sha=b=>createHash('sha256').update(b).digest('hex');

test('All108 lessons are substantive bilingual teaching with cases, reasoning and integrated perspectives',()=>{
 assert.equal(modules.length,108);assert.equal(catalog.scienceModules,84);assert.equal(catalog.bookModules,24);assert.equal(catalog.htmlPages,264);
 for(const c of courses)assert.deepEqual(c.modules.map(m=>m.id),SCIENCE_MODULES[c.id]);
 for(const m of modules){
  const stat=catalog.courses.flatMap(c=>c.modules).find(x=>x.id===m.id);
  assert.ok(stat.englishTeachingWords>=1000,m.id+' sustained substantive teaching');assert.ok(stat.punjabiTeachingCharacters>=3000,m.id+' substantial Punjabi');
  assert.ok(m.simple.en.length>=2&&m.simple.en.length===m.simple.pa.length,m.id+' paired read layer');
  assert.ok(m.sections.length>=5&&m.checks.length>=3&&m.misunderstandings.length>=2,m.id+' full study components');
  assert.ok(m.caseStudy.analysis.en.length>=2,m.id+' explained case');
  assert.ok(m.conversations.length>=2&&m.topicIds.length>0,m.id+' perspectives meet inside the lesson');
  assert.ok(m.claims?.length>=3,m.id+' individual claims have evidence labels');
  // A concise complete Punjabi claim can use fewer characters than English.
  // Evidence and distinctions still require sustained text in both languages.
  for(const c of m.conversations)for(const l of ['en','pa'])assert.ok(c.claim[l].trim().length>=20&&c.evidence[l].length>30&&c.limit[l].length>30,m.id+' comparison has actual claims, evidence and distinctions');
 }
 assert.ok(catalog.englishTeachingWords>=108000);
});

test('Shared topics join scientific, book, clinical and AA learning; the defense route is explicit',()=>{
 assert.equal(topics.length,12);assert.equal(new Set(topics.map(t=>t.id)).size,12);
 const ego=topics.find(t=>t.id==='ego-defenses');
 for(const id of ['bkx-defenses-function','clinical-psychodynamic-relational','bkx-kahneman-judgment','aa-core-step-04','bb-how-we-know'])assert.ok(ego.route.includes(id),id+' defense connection');
 for(const t of topics){assert.ok(t.lenses.length>=3,t.id+' several defined perspectives');assert.ok(t.route.length>=5,t.id+' substantial study route');}
 const booksByTitle=books.map(b=>b.title).join('\n');
 assert.equal(books.length,55,'Complete reading index including books, AA collections and audio');assert.equal(catalog.bookCount,52);assert.equal(catalog.readingEntryCount,55);
 for(const term of ['The Body Keeps the Score','Atomic Habits','Dopamine Nation','The Biology of Desire','Unbroken Brain','The Happiness Trap','Thinking, Fast and Slow'])assert.ok(booksByTitle.includes(term),term+' substantial companion route');
 for(const b of books){assert.ok(b.modules.length&&b.coverageNote.en&&b.accessLimit.en,b.title+' explicit scope');assert.ok(b.officialUrl.startsWith('https://'),b.title+' official source');}
});

test('Numerical evidence has verified denominators, methods and limits and is taught in context',()=>{
 const sources=new Set(courses.flatMap(c=>c.sources.map(s=>s.id)));
 const used=new Set([...JSON.stringify(modules).matchAll(/\{\{fact:([a-z0-9-]+)\}\}/g)].map(m=>m[1]));
 assert.ok(used.size>0,'The lessons actually use studies from the shared registry');
 assert.equal(facts.length,new Set(facts.map(f=>f.id)).size);
 for(const f of facts){
  for(const k of ['value','display','estimand','population','method','sourceId','locator','certainty','limitations','checked'])assert.ok(f[k]!==undefined&&f[k]!==null&&f[k]!=='',f.id+' '+k);
  assert.equal(f.independentlyChecked,true,f.id+' independent numeric check');assert.ok(sources.has(f.sourceId),f.id+' real primary source record');
 }
 for(const id of used)assert.ok(facts.some(f=>f.id===id),id+' resolves');
});

test('Condition dossiers keep all12 perspectives and clinically relevant care flags',()=>{
 const ids=['mh-depression','mh-anxiety','mh-ocd','mh-ptsd','mh-adhd','mh-insomnia','mh-bipolar','mh-psychosis','mh-autism','mh-eating-disorders','mh-substance-use','mh-suicide-prevention'];
 const sections=['definition','distinctions','recognition','distribution','course','causes-and-agency','brain-body','treatment-evidence','daily-support','timely-help','open-questions','evidence-in-context'];
 for(const id of ids){
  const m=modules.find(m=>m.id===id);assert.ok(m,id);assert.equal(m.sections.length,12,id+' complete dossier');
  for(const anchor of sections)assert.ok(m.sections.some(s=>s.id===anchor||s.id===id+'-'+anchor),id+' '+anchor);
  assert.ok(m.careFlags?.length>=4,id+' context-specific care considerations');
 }
 const all=modules.map(m=>JSON.stringify(m)).join('\n');
 assert.equal(/\b(?:take|start|increase|decrease|reduce|administer)\s+(?:to\s+)?\d+(?:\.\d+)?\s*(?:mg|mcg|milligrams)\b/i.test(all),false,'No personalized medication dosing instructions');
});

test('Every generated link, source and fragment resolves, with no duplicated IDs or executable elements',()=>{
 const output=execFileSync('python3',['-B','-c',String.raw`
import json
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit,unquote
root=Path.cwd();pages=json.loads((root/'psychology/learn/catalog.json').read_text())['pages']
class Scan(HTMLParser):
 def __init__(self):super().__init__();self.ids=[];self.links=[];self.bad=[]
 def handle_starttag(self,tag,attrs):
  d=dict(attrs)
  if 'id' in d:self.ids.append(d['id'])
  if tag in ['script','iframe','form','input','textarea','audio','video','foreignobject']:self.bad.append(tag)
  for k in ['href','src']:
   if k in d:self.links.append(d[k])
  if any(k.startswith('on') for k in d):self.bad.append('handler')
cache={}
def scan(p):
 if p not in cache:q=Scan();q.feed(p.read_text());cache[p]=q
 return cache[p]
links=0
for name in pages:
 p=root/name;q=scan(p);assert not q.bad,(name,q.bad);assert len(q.ids)==len(set(q.ids)),(name,'duplicate ID')
 for href in q.links:
  u=urlsplit(href)
  if u.scheme or u.netloc:
   assert u.scheme in ['https','tel','sms'],(name,'unsafe link',href);continue
  target=(p.parent/unquote(u.path)).resolve() if u.path else p
  assert target.is_relative_to(root) and target.is_file(),(name,'missing target',href)
  if u.fragment and target.suffix=='.html':assert unquote(u.fragment) in scan(target).ids,(name,'missing anchor',href)
  links+=1
print(json.dumps({'status':'PASS','pages':len(pages),'links':links}))
`],{cwd:root,encoding:'utf8',maxBuffer:8*1024*1024});
 const r=JSON.parse(output);assert.equal(r.pages,264);assert.ok(r.links>3000);assert.equal(r.status,'PASS');
});

test('Actual release is checked before any historical projection, with exact offline preservation',async()=>{
 const result=await mindScienceScope();assert.equal(result.version,CURRENT_WORKER_VERSION);assert.equal(result.scienceVersion,SCIENCE_VERSION);assert.equal(result.moduleCount,108);assert.equal(result.offlineAssets,CURRENT_OFFLINE_ASSETS.length);assert.equal(CURRENT_OFFLINE_ASSETS.length,SCIENCE_OFFLINE_ASSETS.length+LEARNING_OFFLINE_ADDITIONS.length);assert.equal(result.applicationCount,result.applicationFiles.length);
});

test('An altered old teaching paragraph cannot hide inside an allowed navigation bridge',async()=>{
 const name='psychology/ego-defenses.html',before=await read(name);
 const alternate=Buffer.from(before.toString().replace('</main>','<p>synthetic unauthorized teaching</p></main>'));
 await assert.rejects(()=>mindScienceScope({readFile:p=>p===name?Promise.resolve(alternate):read(p)}),/exact current parent application bytes/);
});

test('Unknown application assets, executable additions and weaker new CSP are rejected',async()=>{
 const name='psychology/learn/bkx-defenses-function.html',before=(await read(name)).toString();
 for(const alternate of [before.replace('</head>','<script src="tracker.js"></script></head>'),before.replace("connect-src 'none'","connect-src https:")]){
  await assert.rejects(()=>mindScienceScope({readFile:p=>p===name?Promise.resolve(Buffer.from(alternate)):read(p)}),/script-free|closed script-free CSP/);
 }
 const all=execFileSync('git',['ls-files','--cached','--others','--exclude-standard','-z'],{cwd:root,encoding:'utf8'}).split('\0').filter(Boolean);
 await assert.rejects(()=>mindScienceScope({listFiles:()=>[...all,'psychology/learn/unreviewed.js']}),/undeclared application additions/);
});

test('Resealing a worker cannot bless different generated teaching or fact inputs',async()=>{
 const name='psychology/learn/bb-heritability-basics.html';const bytes=Buffer.concat([await read(name),Buffer.from('\n<!-- alternate teaching -->\n')]);
 const old=(await read('sw.js')).toString(),assets=JSON.parse(old.match(/^const EXPECTED=(\{[^\n]+\});$/m)[1]);assets['./'+name]=sha(bytes);
 const worker=Buffer.from(old.replace(/^const EXPECTED=\{[^\n]+\};$/m,'const EXPECTED='+JSON.stringify(assets)+';'));
 await assert.rejects(()=>mindScienceScope({readFile:p=>p===name?Promise.resolve(bytes):p==='sw.js'?Promise.resolve(worker):read(p)}),/exact generator-checked current bytes/);
});

test('Bilingual validator refuses unequal fact references or untranslated teaching',()=>{
 const result=execFileSync('python3',['-B','-c',String.raw`
import importlib.util
from pathlib import Path
s=importlib.util.spec_from_file_location('science',Path('tools/build-mind-science.py'));m=importlib.util.module_from_spec(s);s.loader.exec_module(m)
for bad in [{'en':['Estimate {{fact:a}}'],'pa':['ਅੰਦਾਜ਼ਾ {{fact:b}}']},{'en':['Complete teaching'],'pa':['source-id-only']},{'en':['One','Two'],'pa':['ਇੱਕ']}]:
 try:m.bi(bad,'synthetic bilingual corruption',True)
 except ValueError:pass
 else:raise AssertionError('Bilingual corruption accepted')
print('PASS')`],{cwd:root,encoding:'utf8'});
 assert.equal(result.trim(),'PASS');
});
