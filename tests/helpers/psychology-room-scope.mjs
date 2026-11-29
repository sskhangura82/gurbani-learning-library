// Validate the actual Psychology Room amendment before exposing historical bytes.
// The only changed prior application files are psychology/index.html and sw.js.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {PSYCHOLOGY_ASSETS,PSYCHOLOGY_HTML,PSYCHOLOGY_LESSONS,PSYCHOLOGY_CONTENT_LANES,PSYCHOLOGY_PATHWAYS} from '../../tools/psychology-inventory.mjs';
import {fullGranthScope} from './full-granth-scope.mjs';

const root=fileURLToPath(new URL('../../',import.meta.url));
export const PSYCHOLOGY_BASE='086c3177d0a448fdb33adab615cfd94f6ff36f57';
export const PSYCHOLOGY_PREVIOUS='558327dfe0d74a2aa3583038d10bcbe8e0d8f75e';
export const PSYCHOLOGY_VERSION='0.37-psychology-depth-20261128-1';
export const PSYCHOLOGY_ADDITIONS=Object.freeze([
 ...PSYCHOLOGY_ASSETS.filter(p=>p!=='psychology/index.html'),
 'psychology/catalog.json','psychology/content/pathways.json',...PSYCHOLOGY_CONTENT_LANES.map(lane=>'psychology/content/'+lane+'.json')
].sort());
const git=(...args)=>execFileSync('git',args,{cwd:root,maxBuffer:128*1024*1024});
const read=name=>fs.readFile(path.join(root,name));
const files=()=>git('ls-files','--cached','--others','--exclude-standard','-z').toString().split('\0').filter(Boolean);
const app=name=>!/^(?:\.github|docs|evidence|tests|tools)\//.test(name);
const blob=bytes=>createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const tree=new Map(git('ls-tree','-r','-z',PSYCHOLOGY_BASE).toString().split('\0').filter(Boolean).map(row=>{const m=row.match(/^\d+ blob ([a-f0-9]+)\t([\s\S]+)$/);return[m[2],m[1]];}));
const blobs=new Map();
const prior=name=>{if(!blobs.has(name))blobs.set(name,git('show',PSYCHOLOGY_BASE+':'+name));return Buffer.from(blobs.get(name));};
const oldAssets=JSON.parse(prior('sw.js').toString().match(/^const EXPECTED=(\{[^\n]+\});$/m)[1]);
const behavior=text=>text.replace(/^const VERSION="[^"\n]+";$/m,'VERSION').replace(/^const EXPECTED=\{[^\n]+\};$/m,'EXPECTED');
const expectedCSP="default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-src 'none'";
const generatorFiles=Object.freeze([
 'tools/build-psychology-room.py','tools/psychology-inventory.mjs','psychology/room.js','psychology/room.css',
 ...PSYCHOLOGY_CONTENT_LANES.map(lane=>'psychology/content/'+lane+'.json'),'psychology/content/pathways.json',
 ...PSYCHOLOGY_HTML,'psychology/catalog.json','tools/preview/psychology-pages.json'
]);

function expectedBuilder(){return prior('tools/build-offline.mjs').toString()
 .replace("import {fileURLToPath} from 'node:url';","import {fileURLToPath} from 'node:url';\nimport {PSYCHOLOGY_ASSETS} from './psychology-inventory.mjs';")
 .replace("additions.push('./psychology/intellectual-humility.html','./psychology/attention.html','./psychology/emotion-regulation.html','./psychology/study.css');","additions.push('./psychology/intellectual-humility.html','./psychology/attention.html','./psychology/emotion-regulation.html','./psychology/study.css');\n// Original public bilingual lessons; reflection writing is never a cache asset.\nadditions.push(...PSYCHOLOGY_ASSETS.map(name=>'./'+name));")
 .replace('0.35-device-preview-20261128-1',PSYCHOLOGY_VERSION);}
function expectedPolicy(){return prior('tools/script-integrity/policy.mjs').toString()
 .replace("import {READER_SCRIPT_POLICY} from '../refresh-reader-sri.mjs';","import {READER_SCRIPT_POLICY} from '../refresh-reader-sri.mjs';\nimport {PSYCHOLOGY_HTML} from '../psychology-inventory.mjs';")
 .replace("  {page:'psychology/index.html',scripts:[]},","  ...PSYCHOLOGY_HTML.map(page=>({page,scripts:[classic('room.js',true)]})),");}

export async function psychologyRoomScope({readFile=read,listFiles=files}={}){
 const latest=await fullGranthScope({readFile,listFiles});
 readFile=latest.readFile;listFiles=()=>latest.files;
 const cache=new Map(),current=name=>{if(!cache.has(name))cache.set(name,Promise.resolve().then(()=>readFile(name)).then(x=>Buffer.from(x)));return cache.get(name);};
 const names=[...new Set(await listFiles())];
 const before=[...tree.keys()].filter(app).sort();
 assert.deepEqual(names.filter(app).sort(),[...before,...PSYCHOLOGY_ADDITIONS].sort(),'no deleted prior paths or undeclared application additions');
 await Promise.all(before.filter(name=>!['psychology/index.html','sw.js'].includes(name)).map(async name=>{
  assert.equal(blob(await current(name)),tree.get(name),name+(name==='index.html'?' exact three-parent navigation merge':' exact current parent application bytes'));
 }));
 assert.equal((await current('tools/build-offline.mjs')).toString(),expectedBuilder(),'exact three-parent additions and version plus bounded Psychology Room assets');
 assert.equal((await current('tools/script-integrity/policy.mjs')).toString(),expectedPolicy(),'exact meditation page block plus closed Psychology Room policy');
 for(const lane of ['clinical','recovery','authors']){
  const name='psychology/content/'+lane+'.json';
  assert.equal(sha(await current(name)),sha(git('show',PSYCHOLOGY_PREVIOUS+':'+name)),name+' first-room editorial source preserved');
 }
 const js=await current('psychology/room.js'),pin='sha384-'+createHash('sha384').update(js).digest('base64');
 for(const page of PSYCHOLOGY_HTML){
  const text=(await current(page)).toString();
  assert.equal((text.match(/<script\b/g)||[]).length,1,page+' single script');
  assert.ok(text.includes('<script src="room.js" defer integrity="'+pin+'" crossorigin="anonymous"></script>'),page+' exact current script pin');
  const policies=[...text.matchAll(/<meta\b[^>]*>/gi)].map(match=>match[0])
   .filter(tag=>/\shttp-equiv\s*=\s*(["'])Content-Security-Policy\1(?=\s|\/?>)/i.test(tag))
   .map(tag=>tag.match(/\scontent\s*=\s*(["'])(.*?)\1/i)?.[2]);
  assert.deepEqual(policies,[expectedCSP],page+' exact closed Content-Security-Policy');
 }
 const catalog=JSON.parse(await current('psychology/catalog.json'));
 assert.equal(catalog.lessonCount,158);assert.deepEqual(catalog.pages,PSYCHOLOGY_HTML);
 assert.deepEqual(catalog.pathways.map(p=>p.id),PSYCHOLOGY_PATHWAYS);
 assert.deepEqual(catalog.lessons.map(x=>x.id),PSYCHOLOGY_LESSONS);
 const lessons=[];
 for(const lane of PSYCHOLOGY_CONTENT_LANES)lessons.push(...JSON.parse(await current('psychology/content/'+lane+'.json')).lessons);
 assert.deepEqual(lessons.map(x=>x.id).sort(),[...PSYCHOLOGY_LESSONS].sort(),'all 158 complete lesson records');
 for(const lesson of lessons)for(const lang of ['en','pa']){
  assert.ok(lesson.title[lang]&&lesson.summary[lang]&&lesson.simple[lang].length&&lesson.detail[lang].length>=2&&lesson.study[lang].length>=2&&lesson.practice[lang].length&&lesson.example[lang]&&lesson.limits[lang],lesson.id+' substantive bilingual fields');
 }
 const worker=(await current('sw.js')).toString();
 assert.equal(behavior(worker),behavior(prior('sw.js').toString()),'worker behavior and private exclusions remain unchanged');
 assert.equal(worker.match(/^const VERSION="([^"\n]+)";$/m)?.[1],PSYCHOLOGY_VERSION,'exact fresh combined worker version for Psychology Room');
 const assets=JSON.parse(worker.match(/^const EXPECTED=(\{[^\n]+\});$/m)[1]);
 const expected=[...new Set([...Object.keys(oldAssets),...PSYCHOLOGY_ASSETS.map(n=>'./'+n)])].sort();
 assert.deepEqual(Object.keys(assets).sort(),expected,'exact 139-asset union plus explicit Psychology Room public assets');
 for(const name of expected){
  assert.ok(!/private-library|source-data|reflection.*\.json/.test(name),'public assets only');
  const target=name.endsWith('/')?name.slice(2)+'index.html':name.slice(2);
  assert.equal(assets[name],sha(await current(target)),name+' exact current offline bytes');
 }
 // Preserve the injected-input checks above and their diagnostic precedence.
 // The generator reads disk, so bind every generator input/output in the supplied
 // view, plus the linked stylesheet, to the same disk bytes; a clean build cannot
 // bless a resealed virtual edit.
 const generatedView=await Promise.all(generatorFiles.map(async name=>[name,await current(name)]));
 const generated=JSON.parse(execFileSync('python3',['tools/build-psychology-room.py','--check'],{cwd:root,encoding:'utf8',maxBuffer:8*1024*1024}));
 assert.equal(generated.status,'PASS','Psychology Room generator passed');
 assert.equal(generated.mode,'check','Psychology Room generator ran without writing');
 assert.equal(generated.htmlPages,PSYCHOLOGY_HTML.length,'complete generated HTML inventory');
 assert.equal(generated.lessons,PSYCHOLOGY_LESSONS.length,'complete generated lesson inventory');
 assert.deepEqual(generated.languages,['en','pa'],'complete generated language inventory');
 await Promise.all(generatedView.map(async([name,bytes])=>{
  assert.equal(sha(bytes),sha(await read(name)),name+' exact generator-checked current bytes');
 }));
 return Object.freeze({applicationCount:before.length+PSYCHOLOGY_ADDITIONS.length,offlineAssets:expected.length,
  files:Object.freeze(names.filter(n=>!PSYCHOLOGY_ADDITIONS.includes(n))),
  readFile:name=>['psychology/index.html','sw.js','tools/build-offline.mjs','tools/script-integrity/policy.mjs'].includes(name)?Promise.resolve(prior(name)):current(name)});
}
