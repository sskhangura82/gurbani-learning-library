// Bounded author amendment after the completed second model pass.
// Historical authoring/review artifacts are preserved. This is not approval.
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {authoringTemplate,validateDraft} from '../../../../../tools/full-granth-lesson-intake.mjs';

const root=fileURLToPath(new URL('../../../../../',import.meta.url));
const base='evidence/full-granth/authoring/wave-20261129-02',wave=path.join(root,base);
const ids=['JVY','67N','DQW','A04'];
const baselineCommit='9bf9972500d5c87c1d9c2c808f1264eaa76504a2';
const inspectedAt='2026-11-29T21:38:49.000Z';
const manuscriptPath='review/sggs-sireeraag-57-60.md';
const reportPath='review/claude-sireeraag-57-60-focused-findings.md';
const responsePath='review/claude-sireeraag-57-60-r2-author-response.json';
const packPath='review/claude-sireeraag-57-60-r2-revision-pack.txt';
const sha=x=>createHash('sha256').update(x).digest('hex');
const json=x=>JSON.stringify(x,null,2)+'\n';
const previous=JSON.parse(await fs.readFile(path.join(wave,'review/claude-sireeraag-57-60-author-response.json')));
const receipt=JSON.parse(await fs.readFile(path.join(wave,'research/sggs-sireeraag-57-60-receipt.json')));
const rawBefore={},before={},drafts={},marks=new Map();
for(const id of ids){
 const file=`drafts/sggs/${id}.json`,raw=await fs.readFile(path.join(wave,file));
 assert.equal(sha(raw),previous.files.find(f=>f.groupId===id).afterSha256);
 assert.equal(sha(raw),sha(execFileSync('git',['show',`${baselineCommit}:${base}/${file}`],{cwd:root})));
 rawBefore[id]=raw;before[id]=JSON.parse(raw);drafts[id]=structuredClone(before[id]);
}
const manuscriptBefore=await fs.readFile(path.join(wave,manuscriptPath),'utf8');
assert.equal(sha(manuscriptBefore),previous.manuscript.afterSha256);
const historyPaths=[...receipt.authoringInputs.map(x=>x.path),'research/assemble-root-sireeraag-57-60.mjs','research/sggs-sireeraag-57-60-receipt.json','review/revise-sireeraag-57-60.mjs','review/claude-sireeraag-57-60-findings.md','review/claude-sireeraag-57-60-result.json','review/claude-sireeraag-57-60-author-response.json','review/claude-sireeraag-57-60-revision-pack.txt','review/sireeraag-57-60-review-launch-note.json',reportPath,'review/claude-sireeraag-57-60-focused-result.json'];
const historical=[];for(const p of historyPaths){const b=await fs.readFile(path.join(wave,p));historical.push({path:p,sha256:sha(b),bytes:b.length});}
for(const a of receipt.authoringInputs)assert.equal(historical.find(f=>f.path===a.path).sha256,a.sha256);

function edit(id,pointer,findingIds,fn){
 const keys=pointer.split('/').slice(1);let obj=drafts[id];for(const key of keys.slice(0,-1))obj=obj[key];
 const k=keys.at(-1),old=obj[k],next=fn(old);assert.equal(typeof old,'string');assert.equal(typeof next,'string');assert.notEqual(old,next);
 obj[k]=next;const key=id+pointer;marks.set(key,[...new Set([...(marks.get(key)||[]),...findingIds])]);
}
const para=(id,section,level,lang,findings,fn)=>edit(id,`/sections/${section}/${level}/0/text/${lang}`,findings,fn);
const rep=(a,b)=>s=>{assert.equal(s.split(a).length,2,'Expected one exact clause: '+a);return s.replace(a,b);};

// R1: an actual gloss and an explanation for the learner, in both languages.
edit('JVY','/wordNotes/0/meaning/en',['R1'],()=> 'Worry, as Sahib Singh explains the term. In this passage, ego keeps the mind caught up in anxious reckoning.');
edit('JVY','/wordNotes/0/meaning/pa',['R1'],()=> 'ਸਾਹਿਬ ਸਿੰਘ ਇਸ ਦਾ ਅਰਥ ਚਿੰਤਾ ਦਿੰਦੇ ਹਨ। ਇਸ ਪ੍ਰਸੰਗ ਵਿੱਚ ਹਉਮੈ ਮਨ ਨੂੰ ਬੇਚੈਨ ਹਿਸਾਬਾਂ ਵਿੱਚ ਉਲਝਾਈ ਰੱਖਦੀ ਹੈ।');

// R2: the original and the commentary state inability to describe, without fully.
para('67N',2,'detailed','pa',['R2'],rep('ਉਸ ਦੀ ਮਸਤੀ ਦਾ ਪੂਰਾ ਬਿਆਨ ਨਹੀਂ ਹੋ ਸਕਦਾ।','ਉਸ ਦੀ ਮਸਤੀ ਦਾ ਬਿਆਨ ਨਹੀਂ ਹੋ ਸਕਦਾ।'));
para('67N',2,'deep','en',['R2'],rep('cannot be fully told','cannot be described'));
para('67N',2,'deep','pa',['R2'],rep('ਪੂਰਾ ਨਾ ਆਖਿਆ ਜਾਣਾ ਇਸ ਅਨੁਭਵ ਦੀ ਗਹਿਰਾਈ ਨਾਲ ਜੁੜਦਾ ਹੈ।','ਇਸ ਅਨੁਭਵ ਦਾ ਬਿਆਨ ਨਾ ਹੋ ਸਕਣਾ ਉਸ ਦੀ ਗਹਿਰਾਈ ਨਾਲ ਜੁੜਦਾ ਹੈ।'));

// R3: name the repeated original form before giving the commentator's reading.
para('DQW',4,'deep','en',['R3'],rep('Capital and earnings then share the same referent, Naam, so the gain is continuous with the foundation.','The original repeats ਸਚੁ for earnings and capital; Sahib Singh reads it here as Naam. The gain is therefore continuous with its foundation.'));
para('DQW',4,'deep','pa',['R3'],rep('ਫਿਰ ਪੂੰਜੀ ਅਤੇ ਕਮਾਈ ਦੋਹਾਂ ਦਾ ਸੰਕੇਤ ਨਾਮ ਵੱਲ ਹੈ; ਖੱਟੀ ਦਾ ਆਧਾਰ ਨਾਲ ਇੱਕੋ ਸੰਬੰਧ ਹੈ।','ਮੂਲ ਤੁਕ ਖੱਟੀ ਅਤੇ ਪੂੰਜੀ ਲਈ ਸਚੁ ਦੁਹਰਾਉਂਦੀ ਹੈ; ਸਾਹਿਬ ਸਿੰਘ ਇੱਥੇ ਇਸ ਦਾ ਭਾਵ ਨਾਮ ਲੈਂਦੇ ਹਨ। ਇਸ ਤਰ੍ਹਾਂ ਕਮਾਈ ਆਪਣੇ ਮੁੱਢਲੇ ਆਧਾਰ ਨਾਲ ਜੁੜੀ ਰਹਿੰਦੀ ਹੈ।'));

// R4: honor is the chosen local reading in all three depths and both languages.
para('A04',2,'simple','en',['R4'],rep('The Creator himself brings the Guru-oriented people into the beauty of the True Shabad.','The Creator himself joins people to the Guru. Colored by the True Shabad, they receive honor in the Divine court.'));
para('A04',2,'simple','pa',['R4'],rep('ਕਰਤਾਰ ਆਪ ਗੁਰੂ ਦੇ ਸਨਮੁਖ ਲੋਕਾਂ ਨੂੰ ਸੱਚੇ ਸ਼ਬਦ ਦੀ ਸੋਭਾ ਵਿੱਚ ਜੋੜਦਾ ਹੈ।','ਕਰਤਾਰ ਆਪ ਮਨੁੱਖਾਂ ਨੂੰ ਗੁਰੂ ਨਾਲ ਜੋੜਦਾ ਹੈ। ਸੱਚੇ ਸ਼ਬਦ ਵਿੱਚ ਰੰਗੇ ਉਹ ਪ੍ਰਭੂ ਦੇ ਦਰਬਾਰ ਵਿੱਚ ਆਦਰ ਪਾਂਦੇ ਹਨ।'));
para('A04',2,'deep','en',['R4'],rep('places beauty in a relationship formed through the Shabad','places honor in a relationship formed through the Shabad'));

// R5: original wording for the specific clauses, preserving local meaning.
para('JVY',2,'simple','pa',['R5'],()=> 'ਸਰਬ ਸਮਰੱਥ ਪ੍ਰਭੂ ਹੀ ਹਰੇਕ ਦਾਤ ਦਾ ਸੋਮਾ ਹੈ ਅਤੇ ਉਸ ਦੇ ਬਰਾਬਰ ਕੋਈ ਦੂਜਾ ਨਹੀਂ। ਸ਼ਬਦ ਨਾਲ ਜੁੜ ਕੇ ਸਿਫ਼ਤਿ ਕਰਨ ਤੇ ਪ੍ਰਭੂ ਮਨ ਵਿੱਚ ਟਿਕਦਾ ਹੈ ਅਤੇ ਅੰਦਰ ਆਤਮਕ ਖ਼ੁਸ਼ੀ ਬਿਨਾ ਔਖ ਦੇ ਜਾਗ ਪੈਂਦੀ ਹੈ। ਉਹ ਸਮੂਹ ਜਗਤ ਵੱਲ ਮਿਹਰ ਨਾਲ ਤੱਕਦਾ ਹੈ; ਇਹ ਖ਼ੁਸ਼ੀ ਉਸ ਦੀ ਆਪਣੀ ਰਜ਼ਾ ਨਾਲ ਬਖ਼ਸ਼ੀ ਜਾਂਦੀ ਹੈ।');
para('DQW',1,'detailed','pa',['R5'],rep('ਇਸ ਦੀ ਬਰਕਤਿ ਨਾਲ ਸੁਖ ਦਾ ਮਹਲ ਮਿਲਦਾ ਹੈ।','ਇਸੇ ਦੇ ਫਲ ਵਜੋਂ ਸੁਖ ਦਾ ਮਹਲ ਮਿਲਦਾ ਹੈ।'));
para('DQW',2,'simple','en',['R5'],rep('Those who recognize the True One as present everywhere remain colored in that love.','On Darpan’s reading, those who recognize the True One as present everywhere remain colored in that love.'));
para('DQW',2,'simple','pa',['R5'],rep('ਸਦਾ-ਥਿਰ ਪ੍ਰਭੂ ਨੂੰ ਹਰ ਥਾਂ ਵੱਸਦਾ ਪਛਾਣਨ ਵਾਲੇ ਉਸ ਪਿਆਰ ਵਿੱਚ ਰੰਗੇ ਹਨ।','ਦਰਪਣ ਮੁਤਾਬਕ, ਜਿਨ੍ਹਾਂ ਨੂੰ ਸਦਾ ਰਹਿਣ ਵਾਲੇ ਪ੍ਰਭੂ ਦੀ ਹਾਜ਼ਰੀ ਹਰ ਪਾਸੇ ਦਿੱਸਦੀ ਹੈ, ਉਹ ਉਸ ਦੇ ਪਿਆਰ ਦੇ ਰੰਗ ਵਿੱਚ ਟਿਕੇ ਰਹਿੰਦੇ ਹਨ।'));
para('DQW',2,'detailed','en',['R5'],rep('Those who recognize the True One as pervading everywhere remain immersed in that One’s love.','Following Sahib Singh’s explanation, recognition here is of the enduring Divine’s presence everywhere; those who recognize this remain immersed in love for that One.'));
para('DQW',2,'detailed','pa',['R5'],rep('ਸਦਾ-ਥਿਰ ਪ੍ਰਭੂ ਨੂੰ ਹਰ ਥਾਂ ਵੱਸਦਾ ਪਛਾਣਨ ਵਾਲੇ ਉਸ ਦੇ ਪ੍ਰੇਮ ਵਿੱਚ ਰੰਗੇ ਹਨ।','ਸਾਹਿਬ ਸਿੰਘ ਦੀ ਵਿਆਖਿਆ ਅਨੁਸਾਰ, ਪਛਾਣ ਇਹ ਹੈ ਕਿ ਸਦਾ ਰਹਿਣ ਵਾਲਾ ਪ੍ਰਭੂ ਸਭ ਥਾਂ ਹਾਜ਼ਰ ਹੈ; ਇਸ ਨੂੰ ਜਾਣਨ ਵਾਲਿਆਂ ਦੇ ਮਨ ਉਸ ਦੇ ਪਿਆਰ ਵਿੱਚ ਡੁੱਬੇ ਰਹਿੰਦੇ ਹਨ।'));
para('DQW',4,'simple','pa',['R5'],rep('ਸਦਾ-ਥਿਰ ਪ੍ਰਭੂ ਦਾ ਰੂਪ ਹੋ ਜਾਣ ਵਾਲਿਆਂ ਲਈ','ਜਿਹੜੇ ਆਪ ਉਸ ਅਟੱਲ ਪ੍ਰਭੂ ਵਰਗੇ ਬਣ ਜਾਂਦੇ ਹਨ, ਉਨ੍ਹਾਂ ਲਈ'));
para('DQW',4,'detailed','en',['R5'],rep('The language then changes to trade: for the person who becomes like the enduring Divine, Naam is the earning and the capital, and that person receives lasting honor.','The language then changes to trade. Sahib Singh explains that for the person who becomes like the enduring Divine, Naam is the earning and the capital, and that person receives lasting honor.'));
para('DQW',4,'detailed','pa',['R5'],rep('ਫਿਰ ਬੋਲੀ ਵਪਾਰ ਵੱਲ ਮੁੜਦੀ ਹੈ: ਸਦਾ-ਥਿਰ ਪ੍ਰਭੂ ਦਾ ਰੂਪ ਹੋ ਜਾਣ ਵਾਲੇ ਲਈ ਨਾਮ ਹੀ ਕਮਾਈ ਅਤੇ ਸਰਮਾਇਆ ਹੈ ਅਤੇ ਉਸ ਮਨੁੱਖ ਦੀ ਸੋਭਾ ਟਿਕਾਊ ਹੈ।','ਫਿਰ ਬੋਲੀ ਵਪਾਰ ਵੱਲ ਮੁੜਦੀ ਹੈ। ਸਾਹਿਬ ਸਿੰਘ ਦੀ ਪੜ੍ਹਤ ਵਿੱਚ, ਜੋ ਆਪ ਸਦਾ ਕਾਇਮ ਪ੍ਰਭੂ ਵਰਗਾ ਬਣ ਜਾਂਦਾ ਹੈ, ਉਸ ਲਈ ਨਾਮ ਹੀ ਕਮਾਈ ਅਤੇ ਸਰਮਾਇਆ ਹੈ ਅਤੇ ਉਸ ਮਨੁੱਖ ਦੀ ਸੋਭਾ ਟਿਕਾਊ ਹੈ।'));
para('A04',2,'simple','pa',['R5'],rep('ਕਰਤਾਰ ਦੀ ਕਦਰ ਪੈਂਦੀ ਹੈ।','ਮਨੁੱਖ ਦੇ ਅੰਦਰ ਕਰਤਾਰ ਲਈ ਕਦਰ ਜਾਗਦੀ ਹੈ।'));
para('A04',2,'detailed','pa',['R5'],rep('ਕਰਤਾਰ ਦੀ ਕਦਰ ਪੈਂਦੀ ਹੈ।','ਮਨੁੱਖ ਦੇ ਅੰਦਰ ਕਰਤਾਰ ਲਈ ਕਦਰ ਜਾਗਦੀ ਹੈ।'));

// R6: attribute the birth/death expansion specifically, not the explicit ego pain.
para('JVY',0,'simple','en',['R6'],rep('In Sahib Singh’s reading, the pain of ego and the affliction of coming and going do not end without the Guru.','The pain of ego does not end without the Guru; nor does the disease, which Sahib Singh connects here with birth and death.'));
para('JVY',0,'simple','pa',['R6'],rep('ਸਾਹਿਬ ਸਿੰਘ ਦੀ ਪੜ੍ਹਤ ਵਿੱਚ ਗੁਰੂ ਤੋਂ ਬਿਨਾ ਹਉਮੈ ਦੀ ਪੀੜ ਅਤੇ ਆਵਾਗਵਣ ਦਾ ਰੋਗ ਨਹੀਂ ਮਿਟਦਾ।','ਗੁਰੂ ਤੋਂ ਬਿਨਾ ਹਉਮੈ ਦੀ ਪੀੜ ਨਹੀਂ ਜਾਂਦੀ ਅਤੇ ਰੋਗ ਵੀ ਨਹੀਂ ਮਿਟਦਾ; ਸਾਹਿਬ ਸਿੰਘ ਇੱਥੇ ਰੋਗ ਨੂੰ ਜਨਮ ਮਰਨ ਨਾਲ ਜੋੜਦੇ ਹਨ।'));

// R7: retain the Divine as doer and the Guru as means without a compound misread.
para('67N',3,'deep','pa',['R7'],rep('ਜਦਕਿ ਪ੍ਰਭੂ ਗੁਰੂ ਰਾਹੀਂ','ਜਦਕਿ ਪ੍ਰਭੂ ਆਪ ਗੁਰੂ ਰਾਹੀਂ'));

const sourceInspections=[];
for(const s of receipt.sourceInspection.downloads){
 const stem=String(s.page).padStart(4,'0'),raw=await fs.readFile(`/tmp/glp-root-siree53-64-sources/${stem}.html`),txt=await fs.readFile(`/tmp/glp-root-siree53-64-sources/${stem}.txt`);
 assert.equal(sha(raw),s.rawSha256);assert.equal(sha(txt),s.textSha256);
 sourceInspections.push({sourceId:`darpan-${s.page}`,author:'Professor Sahib Singh',url:s.url,inspectedAt,method:'COMPLETE_DIRECT_REREAD_OF_PREVIOUSLY_FETCHED_PRIVATE_TEXT_CACHE',scope:s.page===36?'Complete page36 to EOF: original shabads57/58, all pad arth, running arth, Rahao explanations and the ਬਿਖੁ gender note.':'Complete page37 to EOF: original shabads59/60, all pad arth, running arth and Rahao explanations, including the complete DQW passage assembled across the pinned Ang boundary.',cacheHtml:`${stem}.html`,cacheText:`${stem}.txt`,rawSha256:sha(raw),textSha256:sha(txt),rawBytes:raw.length,textBytes:txt.length,htmlRole:'Integrity witness only; this revision reread the complete extracted text rather than claiming a new visual HTML inspection.'});
}
assert.equal(sourceInspections.length,2);
const S=(page,locator)=>({sourceId:`darpan-${page}`,url:`https://gurugranthdarpan.net/${String(page).padStart(4,'0')}.html`,locator});
const findings=[
 {id:'R1',disposition:'ACCEPTED',groups:['JVY'],sourceRefs:[S(36,'JVY stanza3 NX3Q; ਗਣਤ pad arth and the whole ego/worry stanza')],rationale:'Both word-note languages now give the worry gloss and a short contextual explanation. Reviewer-directed justification is removed from learner prose. The distinction between Sahib Singh’s gloss and the ego-context explanation is retained.'},
 {id:'R2',disposition:'ACCEPTED',groups:['67N'],sourceRefs:[S(36,'67N stanza2 VWHW; ਕਹਣਾ ਕਛੂ ਨ ਜਾਇ and the complete explanation of the mind captivated by the Shabad')],rationale:'Removed the partial-description qualifier from Detailed Punjabi and both Deep languages. The same inability to describe is now stated throughout the affected paragraph set, without treating the original as merely a difficulty in giving a full account.'},
 {id:'R3',disposition:'ACCEPTED',groups:['DQW'],sourceRefs:[S(37,'DQW stanza4 YQU8; repeated original ਸਚੁ with ਖਟਣਾ and ਰਾਸਿ, followed by the running arth’s Naam interpretation')],rationale:'Deep in both languages names the original’s repeated ਸਚੁ, then identifies Naam as Sahib Singh’s interpretation here. Original form and commentary gloss remain distinct; the trade imagery still links gain with its foundation.'},
 {id:'R4',disposition:'ACCEPTED',groups:['A04'],sourceRefs:[S(37,'A04 stanza2 F7PG/A3G8; ਸੋਹਣੇ in the Divine court, and the Creator joining people to the Guru’s feet')],rationale:'The adopted honor reading now continues through Simple and Deep English. The bounded Simple pair states the Creator’s joining and the recipients’ honor through the Shabad plainly, rather than treating beauty/honor as a place into which they are joined. The literal beauty sense is not declared erroneous.'},
 {id:'R5',disposition:'ACCEPTED_BOUNDED_REVOICING',groups:['JVY','DQW','A04'],sourceRefs:[S(36,'JVY stanza2 TC4W/GT32/NSGP; sole all-powerful Giver, readiness of spiritual joy, gracious gaze over creation, and willing bestowal'),S(37,'DQW Rahao7VT8, stanza2 UFB4, stanza4 YQU8; consequence, recognition of universal presence, likeness to the enduring Divine, Naam and lasting honor'),S(37,'A04 stanza2 0YU6; recognizing the Creator’s worth through the Shabad when grace is bestowed')],rationale:'Re-voiced the specifically identified Punjabi clauses while preserving each local claim. The pervasiveness reading and the Detailed trade reading now name Darpan/Sahib Singh explicitly in both languages. Rephrasing does not establish or waive rights clearance; no legal determination or broad rewriting is claimed. Technical terms shared with the original and commentary remain where needed.'},
 {id:'R6',disposition:'ACCEPTED_ATTRIBUTION_NARROWING',groups:['JVY'],sourceRefs:[S(36,'JVY stanza1 4RPZ; explicit ਹਉਮੈ ਪੀੜ and the commentary’s bracketed birth/death explanation of ਰੋਗ')],rationale:'Both Simple languages now state the explicit pain of ego directly and attach the named commentary attribution specifically to the disease as birth and death. The remainder of the paragraph is untouched.'},
 {id:'R7',disposition:'ACCEPTED_CLARIFICATION',groups:['67N'],sourceRefs:[S(36,'67N stanza3 GV37; Divine doer of ਦੇਇ ਬੁਝਾਇ and Guru-mediated understanding in the full running arth')],rationale:'Added ਆਪ after ਪ੍ਰਭੂ in Punjabi, making the Divine doer and Guru as means easier to distinguish while retaining the already-correct M2 meaning.'}
];
const changes=[];
function compare(id,a,b,pointer=''){
 if(a===b)return;
 if(typeof a==='string'&&typeof b==='string'){
  const key=id+pointer;assert(marks.has(key),'Unmapped string change '+key);
  const parts=pointer.split('/'),lineIds=parts[1]==='sections'?before[id].sections[+parts[2]].lineIds:[before[id].wordNotes[+parts[2]].lineId];
  changes.push({groupId:id,pointer,findingIds:marks.get(key),lineIds,before:a,after:b});return;
 }
 assert.equal(typeof a,typeof b);assert.deepEqual(Object.keys(a),Object.keys(b));for(const k of Object.keys(a))compare(id,a[k],b[k],pointer+'/'+k);
}
const files=[];
for(const id of ids){
 const d=drafts[id],fresh=await authoringTemplate('sggs',id);
 for(const key of ['identity','original','sources','rights','review'])assert.deepEqual(d[key],before[id][key]);
 assert.deepEqual(d.identity,fresh.identity);assert.deepEqual(d.original,fresh.original);assert.equal(d.publicationAllowed,false);assert(Object.values(d.review).every(x=>x==='PENDING'));
 compare(id,before[id],d);const validation=await validateDraft(d);assert.equal(validation.status,'STRUCTURALLY_VALID_DRAFT_ONLY');
 const raw=json(d);files.push({id,file:`drafts/sggs/${id}.json`,beforeSha256:sha(rawBefore[id]),afterSha256:sha(raw),beforeBytes:rawBefore[id].length,afterBytes:Buffer.byteLength(raw),validation});
}
assert.equal(changes.length,23);assert.equal(marks.size,23);
for(const f of findings){f.edits=changes.filter(c=>c.findingIds.includes(f.id)).map(c=>({groupId:c.groupId,pointer:c.pointer}));assert(f.edits.length);}
let manuscript=manuscriptBefore;
for(const c of [...changes].sort((a,b)=>b.before.length-a.before.length)){assert.equal(manuscript.split(c.before).length,2,'Expected one manuscript occurrence '+c.groupId+c.pointer);manuscript=manuscript.replace(c.before,c.after);}
manuscript=manuscript.replace(/\n+$/u,'')+'\n';
let teachingStrings=0,originalRows=0;const seen={en:new Set(),pa:new Set()};
for(const d of Object.values(drafts)){
 for(const s of d.sections)for(const level of ['simple','detailed','deep'])for(const p of s[level])for(const lang of ['en','pa']){assert(manuscript.includes(p.text[lang]));assert(!seen[lang].has(p.text[lang]));seen[lang].add(p.text[lang]);teachingStrings++;}
 for(const n of d.wordNotes)for(const t of Object.values(n.meaning)){assert(manuscript.includes(t));teachingStrings++;}
 for(const t of Object.values(d.reflection)){assert(manuscript.includes(t));teachingStrings++;}
 for(const row of d.original.lines){assert(manuscript.includes(row.text));originalRows++;}
}
assert.equal(teachingStrings,144);assert.equal(originalRows,72);assert(!manuscript.endsWith('\n\n'));
const pack=['SIREE RAAG57–60 — BOUNDED REVISION2 EVIDENCE PACK','','These author amendments follow the completed second model pass. They have not themselves had another model pass. All formal review gates remain PENDING; publicationAllowed=false.','Baseline R1 canonical commit: '+baselineCommit,'Current manuscript: '+manuscriptPath,'Current manuscript SHA-256: '+sha(manuscript),'','ALL CANONICAL FILE HASHES'];
for(const f of files)pack.push(`${f.id} ${f.file}\nBEFORE ${f.beforeSha256}\nAFTER ${f.afterSha256}`);
pack.push('','SOURCE INSPECTIONS',JSON.stringify(sourceInspections,null,2),'','FINDING DISPOSITIONS');
for(const f of findings)pack.push(f.id+' '+f.disposition,f.rationale,JSON.stringify(f.sourceRefs),'');
for(const id of ids){pack.push('GROUP '+id,'ALL PINNED ORIGINAL ROWS');for(const r of before[id].original.lines)pack.push(`${r.id} | Ang ${r.page}, line ${r.printedLine} | ${r.text}`);pack.push('');for(const c of changes.filter(x=>x.groupId===id))pack.push(`${c.pointer} | Findings ${c.findingIds.join(', ')} | Rows ${c.lineIds.join(', ')}`,'BEFORE',c.before,'AFTER',c.after,'');}
const packText=pack.join('\n').replace(/\n+$/u,'')+'\n';for(const c of changes){assert(packText.includes(c.before));assert(packText.includes(c.after));}
const response={schema:'glp.source-checked-author-response.v1',cohort:'sggs-sireeraag-57-60',revision:2,recordedAt:new Date().toISOString(),author:'ChatGPT',baselineCommit,headAtRevision:execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim(),status:'SOURCE_CHECKED_BOUNDED_REVISION_AFTER_SECOND_MODEL_PASS',currentBoundedEditsFurtherModelReview:'NOT_PERFORMED',reviewReport:{path:reportPath,sha256:historical.find(x=>x.path===reportPath).sha256,readScope:'Complete focused report to EOF, including all prior-finding dispositions, residual R1–R7, and limits.'},priorAuthorResponse:{path:'review/claude-sireeraag-57-60-author-response.json',sha256:historical.find(x=>x.path==='review/claude-sireeraag-57-60-author-response.json').sha256},scope:{providerOrders:{from:57,to:60,inclusive:true},ids,sourceRows:72,sections:20,bilingualParagraphPairs:60,wordNotes:8,reflections:4},sourceInspections,findings,files,changes,manuscript:{path:manuscriptPath,beforeSha256:sha(manuscriptBefore),afterSha256:sha(manuscript),beforeBytes:Buffer.byteLength(manuscriptBefore),afterBytes:Buffer.byteLength(manuscript),lines:manuscript.split('\n').length-1,exactlyOneFinalNewline:true},revisionPack:{path:packPath,sha256:sha(packText),bytes:Buffer.byteLength(packText),lines:packText.split('\n').length-1},historicalEvidencePreserved:historical,review:{independentEditorial:'PENDING',qualifiedGurbani:'PENDING',qualifiedPunjabi:'PENDING'},publicationAllowed:false,verification:{strictIntake:'4/4 STRUCTURALLY_VALID_DRAFT_ONLY',changedDrafts:4,changedStringFields:23,allEditsMappedToFocusedFindings:true,originalRowsPreserved:72,manuscriptOriginalRowsChecked:72,manuscriptTeachingNoteReflectionStringsChecked:144,duplicateEnglishParagraphs:0,duplicatePunjabiParagraphs:0,identityOriginalSourcesRightsAndReviewObjectsUnchanged:true,sourceRuntimeCatalogInventoryEdits:false},limits:['The seven residual findings were addressed after the completed second focused model pass; no additional model pass on these bounded edits is claimed.','Formal independent editorial, qualified Gurbani and qualified Punjabi gates remain PENDING. No admission, publication or rights approval is implied.','Both complete cached primary-commentary text pages were reread; no fresh live retrieval, new complete-HTML read or comparison commentary is claimed.','R5 is a bounded original-prose rewording with source meaning and attribution retained. It is not a legal determination.','Historical initial/R1 scripts, receipts, reports, response, pack and stopped-launch note are preserved unchanged.','No first-wave, other-cohort, original scripture, source object, runtime, catalog or inventory edit is made.']};
for(const p of [responsePath,packPath]){try{await fs.access(path.join(wave,p));throw Error('Refusing overwrite '+p);}catch(e){if(e.code!=='ENOENT')throw e;}}
for(const f of files)assert.equal(sha(await fs.readFile(path.join(wave,f.file))),f.beforeSha256);
assert.equal(sha(await fs.readFile(path.join(wave,manuscriptPath))),sha(manuscriptBefore));
for(const h of historical)assert.equal(sha(await fs.readFile(path.join(wave,h.path))),h.sha256);
for(const f of files)await fs.writeFile(path.join(wave,f.file),json(drafts[f.id]));
await fs.writeFile(path.join(wave,manuscriptPath),manuscript);
await fs.writeFile(path.join(wave,responsePath),json(response),{flag:'wx'});
await fs.writeFile(path.join(wave,packPath),packText,{flag:'wx'});
for(const h of historical)assert.equal(sha(await fs.readFile(path.join(wave,h.path))),h.sha256);
console.log(JSON.stringify({verification:response.verification,manuscript:response.manuscript,pack:response.revisionPack,response:{path:responsePath,sha256:sha(json(response)),bytes:Buffer.byteLength(json(response)),lines:json(response).split('\n').length-1},files:files.map(({id,afterSha256})=>({id,sha256:afterSha256}))},null,2));
