// Validate the actual Psychology Room amendment before exposing historical bytes.
// The only changed prior application files are psychology/index.html and sw.js.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {PSYCHOLOGY_ASSETS,PSYCHOLOGY_HTML,PSYCHOLOGY_LESSONS} from '../../tools/psychology-inventory.mjs';

const root=fileURLToPath(new URL('../../',import.meta.url));
export const PSYCHOLOGY_BASE='086c3177d0a448fdb33adab615cfd94f6ff36f57';
export const PSYCHOLOGY_VERSION='0.36-psychology-room-20261128-1';
export const PSYCHOLOGY_ADDITIONS=Object.freeze([
 ...PSYCHOLOGY_ASSETS.filter(p=>p!=='psychology/index.html'),
 'psychology/catalog.json','psychology/content/clinical.json','psychology/content/recovery.json','psychology/content/authors.json'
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

function expectedBuilder(){return prior('tools/build-offline.mjs').toString()
 .replace("import {fileURLToPath} from 'node:url';","import {fileURLToPath} from 'node:url';\nimport {PSYCHOLOGY_ASSETS} from './psychology-inventory.mjs';")
 .replace("additions.push('./psychology/intellectual-humility.html','./psychology/attention.html','./psychology/emotion-regulation.html','./psychology/study.css');","additions.push('./psychology/intellectual-humility.html','./psychology/attention.html','./psychology/emotion-regulation.html','./psychology/study.css');\n// Original public bilingual lessons; reflection writing is never a cache asset.\nadditions.push(...PSYCHOLOGY_ASSETS.map(name=>'./'+name));")
 .replace('0.35-device-preview-20261128-1',PSYCHOLOGY_VERSION);}
function expectedPolicy(){return prior('tools/script-integrity/policy.mjs').toString()
 .replace("import {READER_SCRIPT_POLICY} from '../refresh-reader-sri.mjs';","import {READER_SCRIPT_POLICY} from '../refresh-reader-sri.mjs';\nimport {PSYCHOLOGY_HTML} from '../psychology-inventory.mjs';")
 .replace("  {page:'psychology/index.html',scripts:[]},","  ...PSYCHOLOGY_HTML.map(page=>({page,scripts:[classic('room.js',true)]})),");}

export async function psychologyRoomScope({readFile=read,listFiles=files}={}){
 const cache=new Map(),current=name=>{if(!cache.has(name))cache.set(name,Promise.resolve().then(()=>readFile(name)).then(x=>Buffer.from(x)));return cache.get(name);};
 const names=[...new Set(await listFiles())];
 const before=[...tree.keys()].filter(app).sort();
 assert.deepEqual(names.filter(app).sort(),[...before,...PSYCHOLOGY_ADDITIONS].sort(),'no deleted prior paths or undeclared application additions');
 await Promise.all(before.filter(name=>!['psychology/index.html','sw.js'].includes(name)).map(async name=>{
  assert.equal(blob(await current(name)),tree.get(name),name+(name==='index.html'?' exact three-parent navigation merge':' exact current parent application bytes'));
 }));
 assert.equal((await current('tools/build-offline.mjs')).toString(),expectedBuilder(),'exact three-parent additions and version plus bounded Psychology Room assets');
 assert.equal((await current('tools/script-integrity/policy.mjs')).toString(),expectedPolicy(),'exact meditation page block plus closed Psychology Room policy');
 const js=await current('psychology/room.js'),pin='sha384-'+createHash('sha384').update(js).digest('base64');
 for(const page of PSYCHOLOGY_HTML){
  const text=(await current(page)).toString();
  assert.equal((text.match(/<script\b/g)||[]).length,1,page+' single script');
  assert.ok(text.includes('<script src="room.js" defer integrity="'+pin+'" crossorigin="anonymous"></script>'),page+' exact current script pin');
  assert.ok(text.includes("connect-src 'none'"),page+' no remote connections');
 }
 const catalog=JSON.parse(await current('psychology/catalog.json'));
 assert.equal(catalog.lessonCount,61);assert.deepEqual(catalog.pages,PSYCHOLOGY_HTML);
 assert.deepEqual(catalog.lessons.map(x=>x.id),PSYCHOLOGY_LESSONS);
 const lessons=[];
 for(const lane of ['clinical','recovery','authors'])lessons.push(...JSON.parse(await current('psychology/content/'+lane+'.json')).lessons);
 assert.deepEqual(lessons.map(x=>x.id).sort(),[...PSYCHOLOGY_LESSONS].sort(),'all 61 complete lesson records');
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
 return Object.freeze({applicationCount:before.length+PSYCHOLOGY_ADDITIONS.length,offlineAssets:expected.length,
  files:Object.freeze(names.filter(n=>!PSYCHOLOGY_ADDITIONS.includes(n))),
  readFile:name=>['psychology/index.html','sw.js','tools/build-offline.mjs','tools/script-integrity/policy.mjs'].includes(name)?Promise.resolve(prior(name)):current(name)});
}
