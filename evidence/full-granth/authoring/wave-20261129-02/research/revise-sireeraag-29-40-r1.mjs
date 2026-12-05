// Source-checked response to Claude's first review; initial authoring evidence stays historical.
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {validateDraft,authoringTemplate} from '../../../../../tools/full-granth-lesson-intake.mjs';
const root=fileURLToPath(new URL('../../../../../',import.meta.url));
const base='evidence/full-granth/authoring/wave-20261129-02';
const folder=path.join(root,base);
const commit='c318d1d93a3f3b85f74d5b50397d9d9eedc877d0';
const ids='FKC AD1 A4F GKL 63C TUL 2Z3 NFW 3HE LEC 32L 1V7'.split(' ');
const sha=x=>createHash('sha256').update(x).digest('hex');
const json=x=>JSON.stringify(x,null,2)+'\n';
const inspectedAt='2026-11-29T21:04:25.000Z';
const report='review/claude-sireeraag-29-40-findings.md';
const manuscriptPath='review/sggs-sireeraag-29-40.md';
const responsePath='review/claude-sireeraag-29-40-author-response.json';
const packPath='review/claude-sireeraag-29-40-revision-pack.txt';
const before={},drafts={},rawBefore={},marks=new Map();
for(const id of ids){
 const rel=`drafts/sggs/${id}.json`,raw=await fs.readFile(path.join(folder,rel));
 assert.equal(sha(raw),sha(execFileSync('git',['show',`${commit}:${base}/${rel}`],{cwd:root})),id+' differs from reviewed baseline');
 rawBefore[id]=raw;before[id]=JSON.parse(raw);drafts[id]=structuredClone(before[id]);
}
const historicalPaths=['research/content-sireeraag-29-40.mjs','research/author-sireeraag-29-40.mjs','research/sggs-sireeraag-29-40-sources.json','research/sggs-sireeraag-29-40-receipt.json',report,'review/claude-sireeraag-29-40-result.json'];
const historical=[];for(const p of historicalPaths){const b=await fs.readFile(path.join(folder,p));historical.push({path:p,sha256:sha(b),bytes:b.length});}
const msBefore=await fs.readFile(path.join(folder,manuscriptPath));
assert.equal(sha(msBefore),'1756de6a5ca17b57c4b179cc5178da52ef24f5ac66f7114fe147e3776e21cfb2');
function put(id,pointer,value,findingIds){
 const parts=pointer.split('/').slice(1);let x=drafts[id];for(const k of parts.slice(0,-1))x=x[k];
 assert.equal(typeof x[parts.at(-1)],'string');assert.notEqual(x[parts.at(-1)],value);
 x[parts.at(-1)]=value;const key=id+pointer;marks.set(key,[...new Set([...(marks.get(key)||[]),...findingIds])]);
}
function para(id,sid,level,lang,value,findingIds){const i=drafts[id].sections.findIndex(s=>s.id===sid);assert(i>=0);put(id,`/sections/${i}/${level}/0/text/${lang}`,value,findingIds);}
function replace(id,sid,level,lang,oldText,newText,findingIds){const text=drafts[id].sections.find(s=>s.id===sid)[level][0].text[lang];assert.equal(text.split(oldText).length,2,id+' replacement match');para(id,sid,level,lang,text.replace(oldText,newText),findingIds);}
function append(id,sid,level,en,pa,findingIds){for(const [lang,value] of [['en',en],['pa',pa]]){const text=drafts[id].sections.find(s=>s.id===sid)[level][0].text[lang];para(id,sid,level,lang,text+' '+value,findingIds);}}

replace('AD1','stanza-2','deep','pa','ਜੀਵਾਂ ਦੀ ਬੜਬੋਲੀ ਉੱਤੇ ਸਾਹਿਬ ਦੇ ਅਹੰਕਾਰੀ ਰੋਹ ਵਿਚ ਨਾ ਆਉਣ','ਜੀਵਾਂ ਦੀ ਬੜਬੋਲੀ ਉੱਤੇ ਵੀ ਸਾਹਿਬ ਦੇ ਰੋਹ ਵਿਚ ਨਾ ਆਉਣ',['M1']);
replace('AD1','stanza-2','simple','en','their sustaining Master','their Master',['P3']);
replace('AD1','stanza-2','simple','pa','ਸਾਹਿਬ ਉਨ੍ਹਾਂ ਦਾ ਪਾਲਣਹਾਰ ਹੈ','ਸਾਹਿਬ ਉਨ੍ਹਾਂ ਦਾ ਮਾਲਕ ਹੈ',['P3']);
replace('AD1','rahao','simple','en','What has been received can be taken or given without delay','The Divine gives or withdraws the being’s understanding without delay',['P4']);
replace('AD1','rahao','simple','pa','ਮਿਲੀ ਦਾਤ ਬਿਨਾ ਦੇਰ ਲਈ ਜਾਂ ਦਿੱਤੀ ਜਾ ਸਕਦੀ ਹੈ','ਪ੍ਰਭੂ ਜੀਵ ਦੀ ਸੂਝ ਬਿਨਾ ਦੇਰ ਦੇਂਦਾ ਜਾਂ ਲੈ ਲੈਂਦਾ ਹੈ',['P4']);

replace('FKC','rahao','simple','en','nor lived well. Yet','nor lived well, and remains in a frightening, distorted form. Yet',['P1']);
replace('FKC','rahao','simple','pa','ਨਾ ਕਰਣੀ ਸੁਚੱਜੀ ਬਣਾਈ ਹੈ। ਫਿਰ ਵੀ','ਨਾ ਕਰਣੀ ਸੁਚੱਜੀ ਬਣਾਈ ਹੈ; ਉਹ ਡਰਾਉਣੇ ਵਿਗੜੇ ਰੂਪ ਵਿਚ ਰਹਿੰਦਾ ਹੈ। ਫਿਰ ਵੀ',['P1']);
replace('FKC','rahao','detailed','en','the frightening condition described in stanza 1','the frightening, distorted form the Rahao itself names',['P1']);
replace('FKC','rahao','detailed','pa','ਪਹਿਲੇ ਬੰਦ ਦੀ ਡਰਾਉਣੀ ਹਾਲਤ','ਆਪਣੇ ਅੰਦਰ ਦੱਸੇ ਡਰਾਉਣੇ ਵਿਗੜੇ ਰੂਪ',['P1']);
replace('FKC','stanza-1','simple','en','the speaker confesses a life disfigured by these habits.','the speaker says that he goes about in this guise, using the charged ਧਾਣਕ image to confess his own conduct.',['P2']);
replace('FKC','stanza-1','simple','pa','ਉਹ ਆਪਣੀ ਵਿਗੜੀ ਕਰਣੀ ਮੰਨਦਾ ਹੈ।','ਉਹ ਕਹਿੰਦਾ ਹੈ ਕਿ ਇਸੇ ਵੇਸ ਵਿਚ ਤੁਰਦਾ ਫਿਰਦਾ ਹੈ; ਧਾਣਕ ਦਾ ਤਿੱਖਾ ਬਿੰਬ ਆਪਣੀ ਕਰਣੀ ਦੇ ਇਕਰਾਰ ਲਈ ਵਰਤਦਾ ਹੈ।',['P2']);
replace('FKC','stanza-2','detailed','en','the second term is applied here to lust and anger dwelling within.','Darpan applies ਨੀਚ ਸਨਾਤਿ to the confessing speaker himself, while ਚੰਡਾਲ names the lust and anger dwelling within.',['S5']);
replace('FKC','stanza-2','detailed','pa','ਚੰਡਾਲ ਇੱਥੇ ਅੰਦਰ ਵੱਸਦੇ ਕਾਮ ਕ੍ਰੋਧ ਲਈ ਆਇਆ ਹੈ।','ਦਰਪਣ ਨੀਚ ਸਨਾਤਿ ਨੂੰ ਇਕਰਾਰ ਕਰਦੇ ਬੋਲਣ ਵਾਲੇ ਉੱਤੇ ਹੀ ਲਾਉਂਦਾ ਹੈ, ਜਦਕਿ ਚੰਡਾਲ ਅੰਦਰ ਵੱਸਦੇ ਕਾਮ ਕ੍ਰੋਧ ਲਈ ਹੈ।',['S5']);
put('FKC','/wordNotes/0/meaning/pa',drafts.FKC.wordNotes[0].meaning.pa.replace('ਆਤਮ-ਭਰਤਸਨਾ','ਆਪਣੀ ਕਰਣੀ ਨੂੰ ਨਿੰਦਣ'),['S3']);

para('A4F','stanza-1','simple','en','In this First Mehl shabad, the Divine is the knowing, seeing river and the speaker a little fish. The fish cannot find the river’s limit; wherever it looks, the river is there. Separation would mean the loss of its very life.',['P6']);
para('A4F','stanza-1','simple','pa','ਮਹਲੇ ਪਹਿਲੇ ਦੇ ਇਸ ਸ਼ਬਦ ਵਿਚ ਪ੍ਰਭੂ ਜਾਣਨ ਅਤੇ ਵੇਖਣ ਵਾਲਾ ਦਰਿਆ ਹੈ ਅਤੇ ਬੋਲਣ ਵਾਲਾ ਨਿੱਕੀ ਮੱਛੀ। ਮੱਛੀ ਦਰਿਆ ਦਾ ਅੰਤ ਨਹੀਂ ਪਾ ਸਕਦੀ; ਜਿੱਧਰ ਵੇਖੇ, ਉੱਥੇ ਦਰਿਆ ਹੀ ਹੈ। ਉਸ ਤੋਂ ਵਿਛੋੜਾ ਜੀਵਨ ਦਾ ਮੁੱਕਣਾ ਹੈ।',['P6']);
replace('A4F','rahao','simple','pa','ਮੱਛੀ ਮਾਛੀ ਜਾਂ ਜਾਲ ਨੂੰ ਪਛਾਣਨ ਦੀ ਸਮਰੱਥਾ ਨਹੀਂ ਜਤਾਂਦੀ।','ਮੱਛੀ ਨੂੰ ਨਾ ਮਾਛੀ ਦੀ ਸਮਝ ਹੈ, ਨਾ ਜਾਲ ਦੀ।',['P5']);
replace('A4F','stanza-4','simple','en','The closing line accepts the command that pleases the One.','Every being must accept the command that pleases the One.',['P19']);
replace('A4F','stanza-4','simple','pa','ਅੰਤ ਵਿਚ ਉਸੇ ਨੂੰ ਭਾਉਂਦਾ ਹੁਕਮ ਪਰਵਾਨ ਹੁੰਦਾ ਹੈ।','ਉਸੇ ਨੂੰ ਭਾਉਂਦਾ ਹੁਕਮ ਹਰੇਕ ਜੀਵ ਨੂੰ ਕਬੂਲ ਕਰਨਾ ਪੈਂਦਾ ਹੈ।',['P19']);
replace('A4F','stanza-3','deep','en','The passage expresses reliance; it supplies no warrant for withholding practical care or provisions from another person.','The absence of another door gathers the prayer into one address; the final ਜੀਉ ਪਿੰਡੁ places both life and body in that same Divine care.',['S1']);
replace('A4F','stanza-3','deep','pa','ਇਹ ਆਸਰੇ ਦਾ ਬਚਨ ਹੈ; ਕਿਸੇ ਹੋਰ ਦੀ ਸੰਭਾਲ ਜਾਂ ਲੋੜੀਂਦੀ ਵਸਤੂ ਰੋਕਣ ਦਾ ਅਧਿਕਾਰ ਨਹੀਂ ਦਿੰਦਾ।','ਹੋਰ ਦਰ ਨਾ ਹੋਣ ਨਾਲ ਅਰਦਾਸ ਇਕੋ ਸੰਬੋਧਨ ਵਿਚ ਇਕੱਠੀ ਹੁੰਦੀ ਹੈ; ਅੰਤਲਾ ਜੀਉ ਪਿੰਡੁ ਜਿੰਦ ਅਤੇ ਸਰੀਰ ਦੋਵੇਂ ਉਸੇ ਪ੍ਰਭੂ ਦੇ ਆਸਰੇ ਰੱਖਦਾ ਹੈ।',['S1']);

append('TUL','stanza-1','simple','This understanding comes to the person whom the Guru enables to understand.','ਇਹ ਸਮਝ ਉਸ ਨੂੰ ਆਉਂਦੀ ਹੈ ਜਿਸ ਨੂੰ ਗੁਰੂ ਸਮਝਾਉਂਦਾ ਹੈ।',['P7']);
replace('TUL','stanza-1','detailed','en','The fulfilment language is followed','ਜਿਸ ਨੋ ਦੇਇ ਬੁਝਾਇ names the recipient whom the Guru enables to understand this. The fulfilment language is followed',['P7']);
replace('TUL','stanza-1','detailed','pa','ਮਨ-ਚਿੰਦੇ ਵਰ ਦੀ ਗੱਲ ਪਿੱਛੋਂ','ਜਿਸ ਨੋ ਦੇਇ ਬੁਝਾਇ ਵਿਚ ਉਹ ਮਨੁੱਖ ਹੈ ਜਿਸ ਨੂੰ ਗੁਰੂ ਇਹ ਸਮਝ ਬਖ਼ਸ਼ਦਾ ਹੈ। ਮਨ-ਚਿੰਦੇ ਵਰ ਦੀ ਗੱਲ ਪਿੱਛੋਂ',['P7']);
replace('TUL','stanza-1','deep','en','Darpan retains both fulfilment and the turn towards asking for Naam.','Darpan retains fulfilment, the understanding given by the Guru, and the turn towards asking for Naam.',['P7']);
replace('TUL','stanza-1','deep','pa','ਦਰਪਣ ਮਨੋਰਥ-ਪੂਰਤੀ ਅਤੇ ਨਾਮ ਮੰਗਣ ਵਾਲਾ ਮੋੜ ਦੋਵੇਂ ਰੱਖਦਾ ਹੈ।','ਦਰਪਣ ਮਨੋਰਥ-ਪੂਰਤੀ, ਗੁਰੂ ਦੀ ਬਖ਼ਸ਼ੀ ਸਮਝ ਅਤੇ ਨਾਮ ਮੰਗਣ ਵਾਲਾ ਮੋੜ ਤਿੰਨੇ ਰੱਖਦਾ ਹੈ।',['P7']);

replace('2Z3','rahao','simple','en','enabling truthful practice and restraint from harmful impulses','enabling remembrance of the enduring Divine Naam and restraint from harmful impulses',['P9']);
replace('2Z3','rahao','simple','pa','ਜਿਸ ਨਾਲ ਸੱਚ ਦੀ ਕਮਾਈ ਅਤੇ ਵਿਕਾਰਾਂ ਤੋਂ ਸੰਜਮ ਆਉਂਦਾ ਹੈ','ਜਿਸ ਨਾਲ ਸਦਾ-ਥਿਰ ਪ੍ਰਭੂ ਦੇ ਨਾਮ ਦੀ ਕਮਾਈ ਅਤੇ ਵਿਕਾਰਾਂ ਤੋਂ ਸੰਜਮ ਆਉਂਦਾ ਹੈ',['P9']);
para('2Z3','stanza-3','detailed','en','The stanza addresses you through a hypothetical ਜੇ: even if you enjoyed a lakh women and ruled the nine regions, the whole earth of the image, you would not find peace without the True Guru and would enter repeated birth. The scale exposes the failure of accumulated pleasure and power to settle the seeker.',['P8']);
para('2Z3','stanza-3','detailed','pa','ਬੰਦ ਜੇ ਦੀ ਕਲਪਨਾ ਨਾਲ ਤੈਨੂੰ ਸਿੱਧਾ ਸੰਬੋਧਨ ਕਰਦਾ ਹੈ: ਭਾਵੇਂ ਤੂੰ ਲੱਖ ਇਸਤਰੀਆਂ ਦੇ ਭੋਗ ਮਾਣੇਂ ਅਤੇ ਨੌਂ ਖੰਡਾਂ, ਅਰਥਾਤ ਚਿਤਰੀ ਸਾਰੀ ਧਰਤੀ, ਦਾ ਰਾਜ ਕਰੇਂ, ਸਤਿਗੁਰੂ ਬਿਨਾ ਸੁਖ ਨਹੀਂ ਪਾਏਂਗਾ ਅਤੇ ਮੁੜ ਮੁੜ ਜੂਨਾਂ ਵਿਚ ਪਏਂਗਾ। ਇੰਨੀ ਵੱਡੀ ਕਲਪਨਾ ਭੋਗ ਤੇ ਬਲ ਦੇ ਇਕੱਠ ਨੂੰ ਮਨ ਟਿਕਾਉਣ ਤੋਂ ਅਸਮਰੱਥ ਦੱਸਦੀ ਹੈ।',['P8']);

replace('NFW','stanza-1','simple','en','gain lasting honour and find a home','gain lasting honour, never become separated from the True One, and find a home',['P10']);
replace('NFW','stanza-1','simple','pa','ਟਿਕੀ ਸੋਭਾ ਪਾਂਦੇ ਅਤੇ ਭਟਕਣ','ਟਿਕੀ ਸੋਭਾ ਪਾਂਦੇ, ਸੱਚੇ ਤੋਂ ਮੁੜ ਨਹੀਂ ਵਿੱਛੁੜਦੇ ਅਤੇ ਭਟਕਣ',['P10']);
replace('NFW','stanza-1','detailed','en','and finally ਨਿਜ ਘਰਿ ਵਾਸਾ, a settled inward home.','then to non-separation from the True One and ਨਿਜ ਘਰਿ ਵਾਸਾ, a settled inward home.',['P10']);
replace('NFW','stanza-1','detailed','pa','ਅਤੇ ਅੰਤ ਨਿਜ ਘਰਿ ਵਾਸਾ, ਅੰਦਰਲੇ ਟਿਕਾਅ, ਤੱਕ ਹੈ।','ਫਿਰ ਸੱਚੇ ਤੋਂ ਨਾ ਵਿੱਛੁੜਨ ਅਤੇ ਨਿਜ ਘਰਿ ਵਾਸਾ, ਅੰਦਰਲੇ ਟਿਕਾਅ, ਤੱਕ ਹੈ।',['P10']);
replace('NFW','stanza-3','simple','en','They wander through the vast cycle named as eighty-four lakh life forms. Earlier actions leave patterns that keep shaping what they do.','They suffer distress while wandering through the vast cycle named as eighty-four lakh life forms. Earlier actions leave patterns that keep shaping what they do; in Darpan’s reading, no one can erase these by their own effort alone.',['P11','P13']);
replace('NFW','stanza-3','simple','pa','ਉਹ ਚੌਰਾਸੀ ਲੱਖ ਜੂਨਾਂ ਦੇ ਗੇੜ ਵਿਚ ਭਟਕਦੇ ਹਨ। ਪਹਿਲੀ ਕਰਣੀ ਦੇ ਪਏ ਸੰਸਕਾਰ ਅੱਗੇ ਵੀ ਉਨ੍ਹਾਂ ਦੀ ਕਮਾਈ ਬਣਾਉਂਦੇ ਹਨ।','ਉਹ ਚੌਰਾਸੀ ਲੱਖ ਜੂਨਾਂ ਦੇ ਗੇੜ ਵਿਚ ਭਟਕ ਭਟਕ ਕੇ ਖ਼ੁਆਰ ਹੁੰਦੇ ਹਨ। ਪਹਿਲੀ ਕਰਣੀ ਦੇ ਪਏ ਸੰਸਕਾਰ ਅੱਗੇ ਵੀ ਉਨ੍ਹਾਂ ਦੀ ਕਮਾਈ ਬਣਾਉਂਦੇ ਹਨ; ਦਰਪਣ ਅਨੁਸਾਰ ਕੋਈ ਆਪਣੇ ਉੱਦਮ ਨਾਲ ਹੀ ਇਹਨਾਂ ਨੂੰ ਮਿਟਾ ਨਹੀਂ ਸਕਦਾ।',['P11','P13']);
para('NFW','stanza-3','detailed','en','The repeated ਪੜਿ contrasts with ਨ ਬੁਝਈ: much reading has not become understanding. Inward greed brings bewilderment and the distress of repeated wandering. Darpan connects ਪੂਰਬਿ ਲਿਖਿਆ to impressions of earlier actions and reads ਕੋਇ ਨ ਮੇਟਣਹਾਰੁ as their resistance to one’s unaided effort. Its explanation of stanza 4 explicitly opens by saying that these impressions are erased through the Guru’s refuge, giving the transition its force.',['P11']);
para('NFW','stanza-3','detailed','pa','ਪੜਿ ਦੀ ਦੁਹਰਾਈ ਦੇ ਸਾਹਮਣੇ ਨ ਬੁਝਈ ਹੈ; ਵੱਧ ਪੜ੍ਹਨਾ ਅਜੇ ਸਮਝ ਨਹੀਂ ਬਣਿਆ। ਅੰਦਰਲਾ ਲੋਭ ਭੁਲੇਖਾ ਅਤੇ ਵਾਰ ਵਾਰ ਭਟਕਣ ਦੀ ਖ਼ੁਆਰੀ ਲਿਆਉਂਦਾ ਹੈ। ਦਰਪਣ ਪੂਰਬਿ ਲਿਖਿਆ ਨੂੰ ਪਹਿਲੀ ਕਰਣੀ ਦੇ ਸੰਸਕਾਰਾਂ ਨਾਲ ਜੋੜਦਾ ਅਤੇ ਕੋਇ ਨ ਮੇਟਣਹਾਰੁ ਨੂੰ ਆਪਣੇ ਉੱਦਮ ਨਾਲ ਉਹਨਾਂ ਦੇ ਨਾ ਮਿਟਣ ਵਜੋਂ ਖੋਲ੍ਹਦਾ ਹੈ। ਚੌਥੇ ਬੰਦ ਦੇ ਅਰਥ ਸ਼ੁਰੂ ਕਰਦਿਆਂ ਉਹ ਸਪਸ਼ਟ ਕਰਦਾ ਹੈ ਕਿ ਗੁਰੂ ਦੀ ਸਰਨ ਨਾਲ ਇਹ ਸੰਸਕਾਰ ਮਿਟਦੇ ਹਨ; ਇਸ ਨਾਲ ਅਗਲੇ ਮੋੜ ਦਾ ਭਾਵ ਪੂਰਾ ਹੁੰਦਾ ਹੈ।',['P11']);
replace('NFW','stanza-4','detailed','en','The metaphor deliberately says','Darpan identifies the philosopher’s stone as the Guru. The metaphor deliberately says',['P12']);
replace('NFW','stanza-4','detailed','pa','ਰੂਪਕ ਖ਼ਾਸ ਤੌਰ ਉੱਤੇ','ਦਰਪਣ ਇਸ ਪਾਰਸ ਨੂੰ ਗੁਰੂ ਦੱਸਦਾ ਹੈ। ਰੂਪਕ ਖ਼ਾਸ ਤੌਰ ਉੱਤੇ',['P12']);
put('NFW','/wordNotes/1/meaning/en','By contact with the philosopher’s stone, which Darpan identifies here as the Guru. The result is becoming ਪਾਰਸ, a transformation beyond merely gaining gold.',['P12']);
put('NFW','/wordNotes/1/meaning/pa','ਪਾਰਸ ਦੀ ਛੋਹ ਨਾਲ; ਦਰਪਣ ਇੱਥੇ ਪਾਰਸ ਦਾ ਭਾਵ ਗੁਰੂ ਲੈਂਦਾ ਹੈ। ਫਲ ਪਾਰਸ ਹੋਣਾ ਹੈ, ਕੇਵਲ ਸੋਨਾ ਲੈਣ ਤੋਂ ਅੱਗੇ ਦੀ ਤਬਦੀਲੀ।',['P12']);
put('NFW','/reflection/pa',drafts.NFW.reflection.pa.replace('ਤੁਹਾਡੇ ਸਮਝ','ਤੁਹਾਡੀ ਸਮਝ'),['P16']);

replace('3HE','stanza-2','simple','en','leaves the person lamenting without the Name.','leaves the person without Naam, lamenting and suffering spiritual death.',['P13']);
replace('3HE','stanza-2','simple','pa','ਜੀਵ ਨਾਮ ਬਿਨਾ ਝੁਰਦਾ ਹੈ।','ਜੀਵ ਨਾਮ ਬਿਨਾ ਝੁਰਦਾ ਅਤੇ ਆਤਮਕ ਮੌਤ ਸਹੇੜਦਾ ਹੈ।',['P13']);
append('3HE','stanza-2','detailed','Darpan reads ਮਰਦੇ as spiritual death, which accompanies the lament of life without Naam.','ਦਰਪਣ ਮਰਦੇ ਨੂੰ ਆਤਮਕ ਮੌਤ ਨਾਲ ਖੋਲ੍ਹਦਾ ਹੈ, ਜੋ ਨਾਮ ਬਿਨਾ ਜੀਵਨ ਦੇ ਝੋਰੇ ਨਾਲ ਆਉਂਦੀ ਹੈ।',['P13']);
replace('3HE','stanza-2','deep','en','where regret consumes attention.','where regret consumes attention and culminates in spiritual death.',['P13']);
replace('3HE','stanza-2','deep','pa','ਜਿੱਥੇ ਝੋਰੇ ਸੁਰਤ ਨੂੰ ਖਾ ਜਾਂਦੇ ਹਨ।','ਜਿੱਥੇ ਝੋਰੇ ਸੁਰਤ ਨੂੰ ਖਾ ਜਾਂਦੇ ਹਨ ਅਤੇ ਆਤਮਕ ਮੌਤ ਆਉਂਦੀ ਹੈ।',['P13']);
replace('3HE','stanza-5','simple','en','they sing and read Divine qualities.','they sing and read Divine qualities, becoming absorbed in the Divine as they sing.',['P14']);
replace('3HE','stanza-5','simple','pa','ਉਹ ਹਰਿ ਦੇ ਗੁਣ ਗਾਂਦੇ ਤੇ ਪੜ੍ਹਦੇ ਹਨ।','ਉਹ ਹਰਿ ਦੇ ਗੁਣ ਗਾਂਦੇ ਤੇ ਪੜ੍ਹਦੇ ਅਤੇ ਗੁਣ ਗਾਉਂਦਿਆਂ ਪ੍ਰਭੂ ਵਿਚ ਲੀਨ ਹੁੰਦੇ ਹਨ।',['P14']);
append('3HE','stanza-5','detailed','ਸਮਾਇ adds absorption at the Divine’s feet to the acts of singing and reading.','ਸਮਾਇ ਗਾਉਣ ਅਤੇ ਪੜ੍ਹਨ ਦੇ ਨਾਲ ਪ੍ਰਭੂ ਦੇ ਚਰਨਾਂ ਵਿਚ ਲੀਨ ਹੋਣ ਨੂੰ ਜੋੜਦਾ ਹੈ।',['P14']);
para('3HE','stanza-4','deep','en','The slipping foot brings bodily life’s ending into view. Darpan reads ਆਗੈ ਠਉਰੁ as a place or refuge in the Divine court beyond this life, lost when the opportunity for remembrance has been neglected. The final line turns from this warning to the person upon whom the Divine bestows grace: loving attention is established and that person is rescued. The Rahao’s ਲਿਵ thus returns as the living response to a moment that cannot be recovered.',['S1']);
para('3HE','stanza-4','deep','pa','ਪੈਰ ਤਿਲਕਣ ਦਾ ਬਿੰਬ ਸਰੀਰਕ ਜੀਵਨ ਦਾ ਅੰਤ ਸਾਹਮਣੇ ਲਿਆਉਂਦਾ ਹੈ। ਦਰਪਣ ਆਗੈ ਠਉਰੁ ਨੂੰ ਇਸ ਜੀਵਨ ਤੋਂ ਅੱਗੇ ਪ੍ਰਭੂ ਦੀ ਦਰਗਾਹ ਵਿਚ ਥਾਂ ਜਾਂ ਆਸਰਾ ਲੈਂਦਾ ਹੈ, ਜੋ ਸਿਮਰਨ ਦਾ ਮੌਕਾ ਗੁਆਉਣ ਨਾਲ ਨਹੀਂ ਮਿਲਦਾ। ਅੰਤਲੀ ਤੁਕ ਚੇਤਾਵਨੀ ਤੋਂ ਉਸ ਮਨੁੱਖ ਵੱਲ ਮੁੜਦੀ ਹੈ ਜਿਸ ਉੱਤੇ ਪ੍ਰਭੂ ਮਿਹਰ ਕਰਦਾ ਹੈ: ਲਿਵ ਜੁੜਦੀ ਹੈ ਅਤੇ ਉਹ ਉਬਰਦਾ ਹੈ। ਇਸ ਤਰ੍ਹਾਂ ਰਹਾਉ ਦੀ ਲਿਵ ਮੁੜ ਨਾ ਮਿਲਣ ਵਾਲੇ ਸਮੇਂ ਦਾ ਜੀਊਂਦਾ ਜਵਾਬ ਬਣ ਕੇ ਆਉਂਦੀ ਹੈ।',['S1']);

replace('1V7','stanza-3','simple','en','and they wander through repeated birth.','and they suffer spiritual death and distress through repeated birth.',['P13']);
replace('1V7','stanza-3','simple','pa','ਅਤੇ ਜੀਵ ਮੁੜ ਮੁੜ ਜਨਮ ਦੇ ਗੇੜ ਵਿਚ ਭਟਕਦਾ ਹੈ।','ਅਤੇ ਜੀਵ ਆਤਮਕ ਮੌਤ ਸਹੇੜ ਕੇ ਖ਼ੁਆਰ ਹੁੰਦਾ ਮੁੜ ਮੁੜ ਜਨਮ ਦੇ ਗੇੜ ਵਿਚ ਪੈਂਦਾ ਹੈ।',['P13']);
append('1V7','stanza-3','detailed','Its reading of ਮਰਿ ਜੰਮਹਿ ਹੋਇ ਖੁਆਰੁ retains spiritual death, repeated birth and the resulting distress as distinct parts of the warning.','ਮਰਿ ਜੰਮਹਿ ਹੋਇ ਖੁਆਰੁ ਦੇ ਅਰਥ ਵਿਚ ਦਰਪਣ ਆਤਮਕ ਮੌਤ, ਮੁੜ ਜਨਮ ਅਤੇ ਖ਼ੁਆਰੀ ਤਿੰਨੇ ਚੇਤਾਵਨੀ ਦੇ ਵੱਖਰੇ ਪੱਖ ਰੱਖਦਾ ਹੈ।',['P13']);

replace('32L','stanza-2','simple','pa','ਗੁਰਮੁਖੀ ਵਿਚਾਰ','ਗੁਰੂ ਦੀ ਮਤਿ ਨਾਲ ਕੀਤੀ ਵਿਚਾਰ',['P15']);
replace('32L','stanza-4','simple','pa','ਇਸ ਗੁਰਮੁਖੀ ਮਿਲਾਪ','ਗੁਰੂ ਰਾਹੀਂ ਹੋਏ ਇਸ ਮਿਲਾਪ',['P15']);
append('32L','stanza-3','detailed','Darpan explicitly cautions the reader to distinguish this relative ਜਿ from the conditional ਜੇ.','ਦਰਪਣ ਇੱਥੇ ਸੰਬੰਧ ਦੱਸਣ ਵਾਲੇ ਜਿ ਅਤੇ ਸ਼ਰਤ ਦੱਸਣ ਵਾਲੇ ਜੇ ਦਾ ਫ਼ਰਕ ਚੇਤੇ ਰੱਖਣ ਦੀ ਸਪਸ਼ਟ ਟਿੱਪਣੀ ਕਰਦਾ ਹੈ।',['S4']);

para('63C','stanza-2','deep','en','Darpan stresses living according to sacred teaching. In the inspected English versions, Dr. Sant Singh Khalsa foregrounds reading a prayer book, while Bhai Manmohan Singh names the practice of reciting religious books. Manmohan therefore retains a practice element; the difference is one of emphasis, not a simple divide between practice and words. This explanation follows Darpan’s lived-practice emphasis, supported by ਕਮਾਈਐ and the service developed in the final stanzas.',['P17']);
para('63C','stanza-2','deep','pa','ਦਰਪਣ ਧਰਮ-ਸਿੱਖਿਆ ਅਨੁਸਾਰ ਜੀਵਨ ਬਣਾਉਣ ਉੱਤੇ ਜ਼ੋਰ ਦਿੰਦਾ ਹੈ। ਵੇਖੇ ਅੰਗਰੇਜ਼ੀ ਤਰਜਮਿਆਂ ਵਿਚ ਡਾ. ਸੰਤ ਸਿੰਘ ਖ਼ਾਲਸਾ ਪ੍ਰਾਰਥਨਾ ਦੀ ਪੁਸਤਕ ਪੜ੍ਹਨ ਨੂੰ ਅੱਗੇ ਰੱਖਦੇ ਹਨ, ਜਦਕਿ ਭਾਈ ਮਨਮੋਹਨ ਸਿੰਘ ਧਾਰਮਿਕ ਪੁਸਤਕਾਂ ਦਾ ਪਾਠ ਕਰਨ ਦੇ ਅਭਿਆਸ ਨੂੰ ਕਹਿੰਦੇ ਹਨ। ਇਸ ਲਈ ਮਨਮੋਹਨ ਸਿੰਘ ਵਿਚ ਵੀ ਅਭਿਆਸ ਦਾ ਪੱਖ ਹੈ; ਫ਼ਰਕ ਜ਼ੋਰ ਦਾ ਹੈ, ਕਮਾਈ ਅਤੇ ਬੋਲ ਦੀ ਸਿੱਧੀ ਵੰਡ ਨਹੀਂ। ਇੱਥੇ ਦਰਪਣ ਦੀ ਜੀਵਨ-ਕਮਾਈ ਵਾਲੀ ਪੜ੍ਹਤ ਲਈ ਹੈ, ਜਿਸ ਨੂੰ ਕਮਾਈਐ ਅਤੇ ਅੰਤਲੇ ਬੰਦਾਂ ਦੀ ਸੇਵ ਸਹਾਰਾ ਦਿੰਦੇ ਹਨ।',['P17']);
append('63C','rahao-question','detailed','Darpan identifies this oil as remembrance of the Divine, making its absence the image’s spiritual lack.','ਦਰਪਣ ਇਸ ਤੇਲ ਨੂੰ ਪ੍ਰਭੂ ਦੇ ਸਿਮਰਨ ਨਾਲ ਜੋੜਦਾ ਹੈ; ਇਸ ਦੀ ਘਾਟ ਹੀ ਤਸਵੀਰ ਦੀ ਆਤਮਕ ਘਾਟ ਹੈ।',['P18']);
append('63C','rahao-answer','detailed','Darpan explicitly calls it Naam-oil: the earlier practice, reverence and understanding feed a life of Divine remembrance.','ਦਰਪਣ ਇਸ ਨੂੰ ਸਪਸ਼ਟ ਤੌਰ ਉੱਤੇ ਨਾਮ-ਤੇਲ ਆਖਦਾ ਹੈ: ਪਹਿਲਾਂ ਦੀ ਕਮਾਈ, ਭਉ ਅਤੇ ਸਮਝ ਪ੍ਰਭੂ ਦੇ ਸਿਮਰਨ ਵਾਲੇ ਜੀਵਨ ਨੂੰ ਜਗਦਾ ਰੱਖਦੇ ਹਨ।',['P18']);
put('63C','/reflection/pa',drafts['63C'].reflection.pa.replace('ਤੁਹਾਨੂੰ ਵੱਧ ਪੁੱਛਦਾ ਹੈ','ਤੁਹਾਨੂੰ ਵੱਧ ਪਰਖਦਾ ਹੈ'),['S2']);

const findings=[];
const F=(id,decision,groups,sourceRefs,rationale)=>findings.push({id,decision,groups,sourceRefs,rationale});
const D=(page,locator)=>({sourceId:`darpan-${page}`,url:`https://gurugranthdarpan.net/${String(page).padStart(4,'0')}.html`,locator});
F('M1','ACCEPTED',['AD1'],[D(25,'AD1 stanza2 NP5N–YP6L; ordinary anger in pad-arth and running arth, with reciprocal belonging')],'Removed the unsupported Punjabi adjective ਅਹੰਕਾਰੀ from the attribution. English remains unchanged; the source describes anger without that vice qualifier.');
F('P1','ACCEPTED',['FKC'],[D(24,'FKC Rahao HGP5, ਬਿਕਰਾਲ pad-arth and full Rahao arth')],'Restored the frightening distorted form in both Simple languages and located it correctly in the Rahao at Detailed.');
F('P2','ACCEPTED',['FKC'],[D(24,'FKC stanza1 MZL8; ਰੂਪਿ and ਧਾਣਕ pad-arth, first-person running arth')],'Simple now carries going about in the stated guise. The charged community vocabulary remains attributed to the speaker’s conduct and explained by the unchanged protective word-note context.');
F('P3','ACCEPTED',['AD1'],[D(25,'AD1 stanza2 NP5N and YP6L; running arth supplies master/ਖਸਮ')],'Changed sustaining Master/ਪਾਲਣਹਾਰ to Master/ਮਾਲਕ in Simple. Reciprocal belonging remains.');
F('P4','ACCEPTED',['AD1'],[D(25,'AD1 Rahao 8TS7 linked to stanza1 ਸੁਰਤਿ; running arth names the Divine as giver and withdrawer')],'Named the Divine as actor in Simple, and named understanding as the gift in both languages.');
F('P5','ACCEPTED',['A4F'],[D(25,'A4F Rahao 72LS; running arth on the fish’s lack of understanding of fisher and net')],'Punjabi now states the lack of understanding rather than a refusal to claim an ability; English is unchanged.');
F('P6','ACCEPTED',['A4F'],[D(25,'A4F stanza1 C0AV/SD60; ਦਾਨਾ ਬੀਨਾ, ਜਹ ਜਹ and ਤਹ ਤਹ')],'Simple now preserves knowing and seeing, and presence wherever the fish looks; the following consequence of separation is retained.');
F('P7','ACCEPTED',['TUL'],[D(26,'TUL stanza1 8NXN; ਜਿਸ ਨੋ ਦੇਇ ਬੁਝਾਇ pad-arth and running arth supplies the Guru')],'Added Guru-given understanding at all three levels in both languages without dropping fulfilment, Naam or the opening invocation.');
F('P8','ACCEPTED',['2Z3'],[D(26,'2Z3 stanza3 N7AA/5BD6; direct hypothetical address in running arth and the second-person pad-arth entry')],'Detailed restores the direct you/ਤੂੰ and both outcomes: no peace without the True Guru and repeated birth. The original spelling is untouched. The sensitive-image context in Deep remains.');
F('P9','ACCEPTED',['2Z3'],[D(26,'2Z3 Rahao GTZ4; local ਸਚੁ pad-arth as the enduring Divine Naam and running arth on remembrance')],'Simple now names Divine Naam remembrance, aligning with the source and the existing Detailed explanation.');
F('P10','ACCEPTED',['NFW'],[D(27,'NFW stanza1 W8L9; non-separation and inward dwelling are separate clauses in running arth')],'Simple and Detailed now retain non-separation from the True One as well as inward dwelling.');
F('P11','ACCEPTED',['NFW'],[D(27,'NFW stanza3 57QV/1UPK and the opening explanatory sentence of stanza4')],'Restored distress and the inability to erase prior impressions by unaided effort, following Darpan’s supplied explanation. Detailed explicitly attributes the bridge to stanza4: impressions are erased through the Guru’s refuge.');
F('P12','ACCEPTED',['NFW'],[D(27,'NFW stanza4 DJTX; running arth explicitly identifies the Guru as ਪਾਰਸ')],'Added the Guru referent to Detailed and the word note. The distinction between becoming ਪਾਰਸ and merely gaining gold remains.');
F('P13','ACCEPTED_WITH_SCOPE_QUALIFICATION',['NFW','3HE','1V7'],[D(27,'NFW57QV distress; 3HE stanza2 D698 ਮਰਦੇ pad-arth and arth'),D(29,'1V7 stanza3 D5UK ਮਰਿ ਜੰਮਹਿ ਹੋਇ ਖੁਆਰੁ pad-arth and arth')],'Restored spiritual death in 3HE and spiritual death plus distress in 1V7. NFW57QV has distress but no death clause; its correction is recorded under P11, and no absent spiritual-death claim is inserted there. This preserves local meanings rather than applying one gloss mechanically.');
F('P14','ACCEPTED',['3HE'],[D(27,'3HE stanza5 BQ50; ਸਮਾਇ pad-arth and running arth on absorption at the Divine’s feet')],'Added absorption alongside singing and reading in Simple and Detailed, both languages.');
F('P15','ACCEPTED',['32L'],[D(28,'32L stanza2 C3CE and stanza4 YAGD, Guru-directed reflection and encounter')],'Replaced ambiguous ਗੁਰਮੁਖੀ formulations with plain clauses naming the Guru’s teaching or the meeting through the Guru.');
F('P16','ACCEPTED',['NFW'],[D(27,'Separate reflection based on NFW’s reading-versus-understanding and service sequence')],'Corrected Punjabi agreement to ਤੁਹਾਡੀ ਸਮਝ. This is a reflection-language correction, not a scripture change.');
F('P17','ACCEPTED',['63C'],[D(25,'63C stanza2 2D6R; ਕਮਾਈਐ pad-arth and running arth'),{sourceId:'sant-singh-khalsa-25',locator:'Selected t=1 witness; Ang25 text lines225–234, especially line230 for ਪੋਥੀ ਪੁਰਾਣ ਕਮਾਈਐ'},{sourceId:'manmohan-25',locator:'Selected t=2 witness; Ang25 text lines225–234, especially line230 for ਪੋਥੀ ਪੁਰਾਣ ਕਮਾਈਐ'}],'Named each translator’s emphasis separately and acknowledged Manmohan’s explicit practice element. The difference is one of emphasis. The optional duplicate teeka witness is documented as observed in the source check, but is not added as a new independent source. The cached Manmohan line has a typographical booms; the teaching paraphrases the clear religious-books context without silently altering the witness.');
F('P18','ACCEPTED',['63C'],[D(25,'63C first and second Rahao SQ83/RDJQ/6PXV; full arth explicitly identifies remembrance-oil and Naam-oil')],'Both Detailed Rahao explanations now identify the oil as remembrance/Naam, while the question and answer remain separate.');
F('P19','ACCEPTED',['A4F'],[D(25,'A4F stanza4 HJ4E; running arth names every being as accepting the Divine command')],'Simple names every being as the recipient required to accept the command in both languages, rather than making the line itself an actor.');
F('S1','PARTIALLY_ACCEPTED',['A4F','3HE'],[D(25,'A4F stanza3 W3N2/1G1F/T34Y/NT10; sole door and life/body entrusted to the Divine'),D(27,'3HE stanza4 KBBG/Z68G; ਆਗੈ ਠਉਰੁ, lost opportunity and grace')],'Addressed the two concrete examples: A4F Deep ends with the sole door and entrusted life/body, and 3HE Deep develops the future Divine court and grace. A broad 8–10-paragraph stylistic rewrite was not needed to remedy a concrete meaning problem; useful sensitive-vocabulary boundaries remain.');
F('S2','ACCEPTED',['63C'],[D(25,'Separate lamp-image reflection')],'Changed the Punjabi calque ਪੁੱਛਦਾ to the natural ਪਰਖਦਾ.');
F('S3','ACCEPTED',['FKC'],[D(24,'FKC ਧਾਣਕ word note and the first-person confessional context')],'Replaced the high-register Punjabi expression with plain language about censuring one’s own conduct, retaining the self-accusatory force rather than weakening it into neutral observation.');
F('S4','ACCEPTED',['32L'],[D(28,'32L stanza3 KTCK; explicit note distinguishing ਜਿ and ਜੇ, and the running arth’s relative clause')],'Detailed now attributes the grammatical distinction explicitly. The website glossary heading prints ਜੇ, while its caution distinguishes ਜਿ/ਜੇ and the pinned row has ਜਿ; the pinned reading is preserved and the running explanation supports the relative sense.');
F('S5','ACCEPTED',['FKC'],[D(24,'FKC stanza2 GH4M; running arth applies ਨੀਚ ਸਨਾਤਿ to the first-person speaker')],'Detailed now explicitly states the self-application of ਨੀਚ ਸਨਾਤਿ while keeping ਚੰਡਾਲ attached to the inward lust and anger.');
assert.equal(findings.length,25);
assert.deepEqual(new Set(findings.map(f=>f.id)),new Set(['M1',...Array.from({length:19},(_,i)=>'P'+(i+1)),...Array.from({length:5},(_,i)=>'S'+(i+1))]));

const priorSources=JSON.parse(await fs.readFile(path.join(folder,'research/sggs-sireeraag-29-40-sources.json')));
const inspections=[];
for(const s of priorSources.records){
 const cache=path.join('/tmp/siree-29-40-sources',s.cacheHtml),txt=path.join('/tmp/siree-29-40-sources',s.cacheText);
 const raw=await fs.readFile(cache),text=await fs.readFile(txt);
 assert.equal(sha(raw),s.rawSha256);assert.equal(sha(text),s.textSha256);
 inspections.push({sourceId:s.page?`darpan-${s.page}`:s.author==='Bhai Manmohan Singh'?'manmohan-25':'sant-singh-khalsa-25',author:s.author,url:s.url,inspectedAt,method:'DIRECT_READING_OF_PREVIOUSLY_RETRIEVED_PRIVATE_CACHE',rawSha256:sha(raw),textSha256:sha(text),cacheHtml:s.cacheHtml,cacheText:s.cacheText,scope:s.page?'Complete cached Darpan page reread, including all original passages, padd-arth, running arth and notes; any truncated output was reread in bounded ranges.':'Bounded reread of text lines225–234 (first Rahao, ਪੋਥੀ ਪੁਰਾਣ ਕਮਾਈਐ and adjacent wick line) plus complete extracted option-selector metadata; initial full bounded comparison remains in the preserved source receipt. Displayed parallel Sahib Singh teeka also observed; not counted as independent commentary.'});
}
const selectorEvidence=[];
for(const n of [1,2]){const p=`/tmp/siree-29-40-sources/srigranth-25-t${n}-selects.json`;const raw=await fs.readFile(p);const selected=JSON.parse(raw).filter(x=>x.select.name==='t'&&Object.hasOwn(x.attrs,'selected'));assert.equal(selected.length,1);selectorEvidence.push({cacheFile:path.basename(p),sha256:sha(raw),selected: selected[0],inspectedAt});}
const changes=[];
function diff(id,a,b,pointer=''){
 if(a===b)return;
 if(typeof a==='string'&&typeof b==='string'){
  const key=id+pointer;assert(marks.has(key),'Unmapped edit '+key);
  const parts=pointer.split('/');let rows=[];
  if(parts[1]==='sections')rows=before[id].sections[Number(parts[2])].lineIds;
  else if(parts[1]==='wordNotes')rows=[before[id].wordNotes[Number(parts[2])].lineId];
  else if(parts[1]==='reflection')rows=before[id].original.lines.map(x=>x.id);
  changes.push({groupId:id,pointer,findingIds:marks.get(key),lineIds:rows,before:a,after:b});return;
 }
 assert.equal(typeof a,typeof b);assert.deepEqual(Object.keys(a),Object.keys(b));
 for(const k of Object.keys(a))diff(id,a[k],b[k],pointer+'/'+k);
}
const files=[],renderLines=['# Siree Raag — provider groups 29–40','','Original bilingual teaching draft for independent review. English and Punjabi; Simple, Detailed and Deep Study.','','Source-checked revisions following Claude’s first model editorial pass. Focused model recheck pending. All formal review gates remain PENDING; publication is disallowed. Reflections remain separate from scripture.','','Scope: 12 complete provider groups; 210 unchanged original rows; 63 sections; 189 bilingual paragraph pairs; 24 word notes.',''];
for(const id of ids){
 const d=drafts[id],fresh=await authoringTemplate('sggs',id);
 assert.deepEqual(d.identity,before[id].identity);assert.deepEqual(d.original,before[id].original);assert.deepEqual(d.original,fresh.original);
 assert.deepEqual(d.review,before[id].review);assert.equal(d.publicationAllowed,false);assert(Object.values(d.review).every(x=>x==='PENDING'));
 diff(id,before[id],d);
 const validation=await validateDraft(d),raw=json(d),file=`drafts/sggs/${id}.json`;
 files.push({id,file,beforeSha256:sha(rawBefore[id]),afterSha256:sha(raw),beforeBytes:rawBefore[id].length,afterBytes:Buffer.byteLength(raw),changed:sha(rawBefore[id])!==sha(raw),originalRows:d.original.lines.length,validation});
 renderLines.push(`## ${id} — ${d.title.en}`,'',d.title.pa,'',`Canonical draft: ${file}`,`Canonical SHA-256: ${sha(raw)}`,`Pinned original unit SHA-256: ${d.identity.unitSha256}`,'');
 for(const s of d.sections){
  renderLines.push(`### ${s.id} — ${s.title.en}`,'',s.title.pa,'','#### Pinned original rows','');
  for(const lid of s.lineIds){const r=d.original.lines.find(x=>x.id===lid);renderLines.push(`- **${r.id} · Ang ${r.page}, line ${r.printedLine}:** ${r.text}`);}
  renderLines.push('');
  for(const level of ['simple','detailed','deep']){renderLines.push(`#### ${level==='deep'?'Deep Study':level[0].toUpperCase()+level.slice(1)}`,'');for(const p of s[level])renderLines.push('**English**','',p.text.en,'','**ਪੰਜਾਬੀ**','',p.text.pa,'',`Rows: ${p.lineIds.join(', ')}. Sources: ${p.sourceIds.join(', ')}.`,'');}
 }
 renderLines.push('### Word notes','');for(const n of d.wordNotes)renderLines.push(`- **${n.term} · ${n.lineId}**`,'',n.meaning.en,'',n.meaning.pa,'',`Sources: ${n.sourceIds.join(', ')}.`,'');
 renderLines.push('### Separate reflection','',d.reflection.en,'',d.reflection.pa,'','### Source declarations','');for(const s of d.sources)renderLines.push(`- **${s.id}: ${s.label}**`,`  ${s.url}`,`  Locator: ${s.locator}`,`  Inspection: ${s.inspection}; ${s.inspectedAt??'pinned source binding'}`,'');
}
assert.equal(changes.length,marks.size);
for(const f of findings){f.edits=changes.filter(c=>c.findingIds.includes(f.id)).map(c=>({groupId:c.groupId,pointer:c.pointer}));assert(f.edits.length,f.id+' no mapped edit');}
const manuscript=renderLines.join('\n').replace(/\n+$/u,'')+'\n';assert(!manuscript.endsWith('\n\n'));
let teachingPairs=0,checkedStrings=0,rowsChecked=0;const seen={en:new Set(),pa:new Set()};
for(const d of Object.values(drafts)){
 for(const s of d.sections)for(const level of ['simple','detailed','deep'])for(const p of s[level]){teachingPairs++;for(const lang of ['en','pa']){assert(manuscript.includes(p.text[lang]));assert(!seen[lang].has(p.text[lang]));seen[lang].add(p.text[lang]);checkedStrings++;}}
 for(const n of d.wordNotes)for(const t of Object.values(n.meaning)){assert(manuscript.includes(t));checkedStrings++;}
 for(const t of Object.values(d.reflection)){assert(manuscript.includes(t));checkedStrings++;}
 for(const r of d.original.lines){assert(manuscript.includes(r.text));rowsChecked++;}
}
assert.equal(teachingPairs,189);assert.equal(checkedStrings,450);assert.equal(rowsChecked,210);
const pack=['SGGS SIREE RAAG 29–40 — COMPLETE BOUNDED REVISION PACK','','Purpose: focused independent model recheck of source-checked edits after the first review. This is not approval.','Baseline: '+commit,'Current canonical manuscript: '+manuscriptPath,'Current manuscript SHA-256: '+sha(manuscript),'Current manuscript bytes: '+Buffer.byteLength(manuscript),'All originals unchanged; all formal review gates PENDING; publicationAllowed=false.','The initial receipts and authoring scripts describe the frozen baseline; the current hashes below supersede their manuscript hashes for this revision only.','','CANONICAL FILE HASHES'];
for(const f of files)pack.push(`${f.id} ${f.file}\n  BEFORE ${f.beforeSha256}\n  CURRENT ${f.afterSha256}\n  CHANGED ${f.changed}`);
pack.push('','FINDING DISPOSITIONS AND SOURCE LOCATORS');for(const f of findings)pack.push(`${f.id} ${f.decision} — ${f.rationale}`,JSON.stringify(f.sourceRefs),'');
pack.push('SOURCE INSPECTION SCOPE',JSON.stringify(inspections,null,2),'','SELECTOR WITNESSES',JSON.stringify(selectorEvidence,null,2),'');
for(const id of ids){const edits=changes.filter(c=>c.groupId===id);if(!edits.length)continue;const relevant=new Set(edits.flatMap(x=>x.lineIds));pack.push('GROUP '+id,'PINNED ORIGINAL CONTEXT');for(const r of drafts[id].original.lines)if(relevant.has(r.id))pack.push(`${r.id} | Ang ${r.page}, printed line ${r.printedLine} | ${r.text}`);pack.push('');for(const c of edits)pack.push(`${c.pointer} | findings ${c.findingIds.join(', ')} | rows ${c.lineIds.join(', ')}`,'BEFORE',c.before,'AFTER',c.after,'');}
const packText=pack.join('\n').replace(/\n+$/u,'')+'\n';
for(const c of changes){assert(packText.includes(c.before));assert(packText.includes(c.after));}
const response={schema:'glp.source-checked-author-response.v1',cohort:'sggs-sireeraag-29-40',recordedAt:new Date().toISOString(),author:'ChatGPT',baselineCommit:commit,reviewReport:{path:report,sha256:historical.find(x=>x.path===report).sha256,readScope:'Complete report, all read-coverage, findings, optional suggestions, sound passages and disposition sections.'},reportCountReconciliation:{reportedMinorPrecision:18,actuallyEnumeratedMinorIds:19,materialIds:['M1'],minorIds:Array.from({length:19},(_,i)=>'P'+(i+1)),optionalIds:Array.from({length:5},(_,i)=>'S'+(i+1)),uniqueFindingsAddressed:25},status:'SOURCE_CHECKED_AUTHOR_REVISION_READY_FOR_FOCUSED_MODEL_RECHECK',review:{independentEditorial:'PENDING',qualifiedGurbani:'PENDING',qualifiedPunjabi:'PENDING'},publicationAllowed:false,sourceInspections:inspections,selectorEvidence,findings,files,changes,manuscript:{path:manuscriptPath,beforeSha256:sha(msBefore),afterSha256:sha(manuscript),beforeBytes:msBefore.length,afterBytes:Buffer.byteLength(manuscript),lines:manuscript.split('\n').length-1,exactlyOneFinalNewline:true},revisionPack:{path:packPath,sha256:sha(packText),bytes:Buffer.byteLength(packText),lines:packText.split('\n').length-1,scope:'Every changed teaching, word-note and reflection string, full before and after; all relevant pinned original context; all twelve current canonical hashes; each finding disposition and exact source locators.'},historicalEvidencePreserved:historical,verification:{strictIntake:'12/12 STRUCTURALLY_VALID_DRAFT_ONLY',originalRowsPreserved:210,sourceIdentityUnchanged:true,manuscriptOriginalRowsChecked:rowsChecked,manuscriptTeachingNoteReflectionStringsChecked:checkedStrings,bilingualParagraphPairs:teachingPairs,repeatedEnglishParagraphs:0,repeatedPunjabiParagraphs:0,changedDrafts:files.filter(f=>f.changed).length,changedStringFields:changes.length,allEditsMappedToReviewFindings:true,allFormalGatesPending:true,sourceRuntimeCatalogInventoryEdits:false},limits:['These are author revisions following one completed independent model editorial pass; focused independent recheck remains pending.','No qualified Gurbani, Punjabi, rights or publication approval is claimed.','No original row, source binding, runtime, catalog, inventory or first-wave file is edited.','Previous source receipts and authoring scripts remain historical evidence of the frozen input and are not silently updated to claim current manuscript hashes.','Source rereads use previously fetched private caches with matching hashes; no fresh live retrieval is claimed.','77–88 is separate checkpointed work and is not included in this revision.']};
for(const p of [responsePath,packPath]){try{await fs.access(path.join(folder,p));throw Error('Refusing overwrite '+p);}catch(e){if(e.code!=='ENOENT')throw e;}}
for(const f of files)assert.equal(sha(await fs.readFile(path.join(folder,f.file))),f.beforeSha256);
for(const h of historical)assert.equal(sha(await fs.readFile(path.join(folder,h.path))),h.sha256);
for(const f of files)if(f.changed)await fs.writeFile(path.join(folder,f.file),json(drafts[f.id]));
await fs.writeFile(path.join(folder,manuscriptPath),manuscript);
await fs.writeFile(path.join(folder,responsePath),json(response),{flag:'wx'});
await fs.writeFile(path.join(folder,packPath),packText,{flag:'wx'});
for(const h of historical)assert.equal(sha(await fs.readFile(path.join(folder,h.path))),h.sha256);
console.log(JSON.stringify({files:files.map(({id,changed,afterSha256})=>({id,changed,sha256:afterSha256})),verification:response.verification,manuscript:response.manuscript,pack:response.revisionPack,response:{path:responsePath,sha256:sha(json(response)),bytes:Buffer.byteLength(json(response)),lines:json(response).split('\n').length-1}},null,2));
