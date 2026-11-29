import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {authoringTemplate,validateDraft} from '../../../../../tools/full-granth-lesson-intake.mjs';

// Bounded author response to the actual first Claude review. The initial
// authoring content, assembler, receipt and reviewer reports are historical inputs.
// This script only runs against their recorded, frozen canonical input hashes.
const root=fileURLToPath(new URL('../../../../../',import.meta.url));
const base='evidence/full-granth/authoring/wave-20261129-02';
const cohort='sggs-sireeraag-41-52';
const ids='RHL ZVY WBF 1E8 5LB GXW 7YR DDU 08G CQG 4NY L0F'.split(' ');
const initialCommit='91d274a408af5f27bc6fa5d7a6512b871c071c85';
const assert=(v,m)=>{if(!v)throw Error(m);};
const sha=v=>createHash('sha256').update(v).digest('hex');
const read=p=>fs.readFile(path.join(root,p));
const pp=x=>JSON.stringify(x,null,2)+'\n';
const hashFile=async p=>{const raw=await read(p);return {path:p,sha256:sha(raw),bytes:raw.length};};
const receiptPath=base+'/research/'+cohort+'-receipt.json';
const receipt=JSON.parse(await read(receiptPath));
const manuscriptPath=base+'/review/'+cohort+'.md';
const originalManuscript=await read(manuscriptPath);
assert(sha(originalManuscript)===receipt.manuscript.sha256,'Manuscript no longer matches frozen receipt');
const immutablePaths=[
 receiptPath,base+'/research/sireeraag-41-52-content.mjs',
 base+'/research/build-sireeraag-41-52.mjs',
 base+'/review/claude-sireeraag-41-52-result.json',
 base+'/review/claude-sireeraag-41-52-findings.md'
];
const immutableBefore=await Promise.all(immutablePaths.map(hashFile));
const before=new Map(),current=new Map(),findingByPointer=new Map();
for(const id of ids){
 const p=base+'/drafts/sggs/'+id+'.json',raw=await read(p),d=JSON.parse(raw);
 assert(sha(raw)===receipt.receipts.find(r=>r.id===id).draftSha256,'Draft no longer matches frozen receipt: '+id);
 before.set(id,{p,raw,d});
 current.set(id,structuredClone(d));
}
function at(d,p){return p.split('/').slice(1).reduce((v,k)=>v[k],d);}
function set(id,p,value,findings){
 const d=current.get(id),parts=p.split('/').slice(1),key=parts.pop();
 const target=parts.reduce((v,k)=>v[k],d);
 assert(typeof target[key]==='string'&&typeof value==='string','Only string leaf edits allowed: '+p);
 if(target[key]===value)return;
 target[key]=value;
 const k=id+p;
 findingByPointer.set(k,[...new Set([...(findingByPointer.get(k)||[]),...findings])]);
}
function text(id,section,level,en,pa,findings){
 for(const [lang,value] of [['en',en],['pa',pa]])set(id,'/sections/'+section+'/'+level+'/0/text/'+lang,value,findings);
}
function sub(id,p,from,to,findings){
 const value=at(current.get(id),p);assert(value.includes(from),'Expected text absent: '+id+p);
 set(id,p,value.replaceAll(from,to),findings);
}

text('08G',4,'simple',
 'Leaving ego and vice, mind and body receive the colour of love. The fear-dispelling Name of the Formless One remains in the heart day and night. The boundless, complete Lord joins beings through the Shabad.',
 'ਹਉਮੈ ਅਤੇ ਵਿਕਾਰ ਛੱਡ ਕੇ ਮਨ ਤਨ ਪ੍ਰੇਮ ਦਾ ਰੰਗ ਲੈਂਦੇ ਹਨ। ਨਿਰੰਕਾਰ ਦਾ ਭਉ ਦੂਰ ਕਰਨ ਵਾਲਾ ਨਾਮ ਦਿਨ ਰਾਤ ਹਿਰਦੇ ਵਿਚ ਟਿਕਦਾ ਹੈ। ਬੇਅੰਤ ਪੂਰਨ ਪ੍ਰਭੂ ਸ਼ਬਦ ਰਾਹੀਂ ਜੀਵਾਂ ਨੂੰ ਆਪ ਮਿਲਾਉਂਦਾ ਹੈ।',['M1']);
text('08G',4,'detailed',
 'The first line connects being coloured with the leaving expressed by ਤਜਿ; the change is not only an added feeling. ਅਹਿਨਿਸਿ supplies continuity. In Darpan’s reading, ਨਿਰਭਉ describes ਨਾਮੁ as fear-dispelling, while ਨਿਰੰਕਾਰ names the Formless One whose Name dwells within. The last line returns the joining to the full, boundless Lord acting through Shabad, completing the earlier ਮੇਲਿਅਨੁ language.',
 'ਪਹਿਲੀ ਤੁਕ ਰੰਗੇ ਜਾਣ ਨੂੰ ਤਜਿ ਵਾਲੇ ਛੱਡਣ ਨਾਲ ਜੋੜਦੀ ਹੈ; ਬਦਲਾਅ ਕੇਵਲ ਵਧਿਆ ਅਹਿਸਾਸ ਨਹੀਂ। ਅਹਿਨਿਸਿ ਲਗਾਤਾਰਤਾ ਦਿੰਦਾ ਹੈ। ਦਰਪਨ ਦੀ ਪੜ੍ਹਤ ਵਿਚ ਨਿਰਭਉ ਨਾਮੁ ਦਾ ਭਉ ਦੂਰ ਕਰਨ ਵਾਲਾ ਗੁਣ ਦੱਸਦਾ ਹੈ ਅਤੇ ਨਿਰੰਕਾਰ ਉਸ ਆਕਾਰ-ਰਹਿਤ ਪ੍ਰਭੂ ਨੂੰ ਕਹਿੰਦਾ ਹੈ ਜਿਸ ਦਾ ਨਾਮ ਅੰਦਰ ਵੱਸਦਾ ਹੈ। ਅੰਤਲੀ ਤੁਕ ਸ਼ਬਦ ਰਾਹੀਂ ਮੇਲਣ ਨੂੰ ਪੂਰਨ ਬੇਅੰਤ ਪ੍ਰਭੂ ਵੱਲ ਮੁੜ ਲੈ ਜਾਂਦੀ ਹੈ ਅਤੇ ਪਹਿਲੇ ਮੇਲਿਅਨੁ ਦੀ ਬੋਲੀ ਪੂਰੀ ਕਰਦੀ ਹੈ।',['M1']);
text('WBF',0,'simple',
 'Guru Amar Das’s Siree Raag shabad calls for serving the enduring Lord, who gives honour to the one who remembers Him. The person in whose mind the Lord dwells through the Guru’s grace casts ego out from within. The mind that keeps running after things comes to rest when the Lord looks on it with favour.',
 'ਗੁਰੂ ਅਮਰ ਦਾਸ ਜੀ ਦਾ ਸਿਰੀਰਾਗੁ ਸ਼ਬਦ ਸਦਾ ਕਾਇਮ ਮਾਲਕ ਦੀ ਸੇਵਾ ਵੱਲ ਬੁਲਾਉਂਦਾ ਹੈ; ਸਦਾ-ਥਿਰ ਪ੍ਰਭੂ ਸਿਮਰਨ ਕਰਨ ਵਾਲੇ ਮਨੁੱਖ ਨੂੰ ਇੱਜ਼ਤ ਦਿੰਦਾ ਹੈ। ਗੁਰੂ ਦੀ ਕਿਰਪਾ ਨਾਲ ਜਿਸ ਦੇ ਮਨ ਵਿਚ ਪ੍ਰਭੂ ਵੱਸਦਾ ਹੈ, ਉਹ ਆਪਣੇ ਅੰਦਰੋਂ ਹਉਮੈ ਦੂਰ ਕਰਦਾ ਹੈ। ਵਸਤਾਂ ਪਿੱਛੇ ਦੌੜਦਾ ਮਨ ਪ੍ਰਭੂ ਦੀ ਮਿਹਰ ਦੀ ਨਿਗਾਹ ਨਾਲ ਟਿਕਦਾ ਹੈ।',['M2','P3']);
text('1E8',4,'simple',
 'The way a seeker recognises the True Guru corresponds to the peace received; the speaker invites loving trust and says there is no doubt about this correspondence. The closing gives union through the Shabad as its ground. In Sahib Singh’s reading, Guru and Sikh retain two bodily forms while sharing one light through that union.',
 'ਸਤਿਗੁਰੂ ਨੂੰ ਜਿਹੋ ਜਿਹਾ ਪਛਾਣਿਆ ਜਾਂਦਾ ਹੈ, ਉਹੋ ਜਿਹਾ ਸੁਖ ਮਿਲਦਾ ਹੈ; ਬੋਲਣ ਵਾਲਾ ਪ੍ਰੇਮ ਨਾਲ ਜੁੜਨ ਲਈ ਆਖਦਾ ਹੈ ਅਤੇ ਇਸ ਸੰਬੰਧ ਵਿਚ ਰਤਾ ਸ਼ੱਕ ਨਹੀਂ ਰੱਖਦਾ। ਅੰਤਲੀ ਤੁਕ ਇਸ ਦਾ ਆਧਾਰ ਸ਼ਬਦ ਰਾਹੀਂ ਹੋਇਆ ਮੇਲ ਦੱਸਦੀ ਹੈ। ਸਾਹਿਬ ਸਿੰਘ ਦੀ ਪੜ੍ਹਤ ਵਿਚ ਗੁਰੂ ਅਤੇ ਸਿੱਖ ਦੇ ਸਰੀਰਕ ਸਰੂਪ ਦੋ ਹਨ, ਪਰ ਸ਼ਬਦ ਦੇ ਮਿਲਾਪ ਨਾਲ ਜੋਤਿ ਇਕ ਹੈ।',['M3','S4']);
text('RHL',4,'simple',
 'Whoever has found the Divine has found the One in holy company, through full good fortune, abiding in Divine love. Wandering while ego clings within does not bring that understanding. The ending compares Naam to a colour: reverent awe helps it take hold, as a preparatory mordant allows dye to stay.',
 'ਜਿਸ ਕਿਸੇ ਨੇ ਪ੍ਰਭੂ ਨੂੰ ਲੱਭਾ ਹੈ, ਉਸ ਨੇ ਪੂਰੇ ਭਾਗਾਂ ਨਾਲ ਪ੍ਰਭੂ-ਪ੍ਰੇਮ ਵਿਚ ਟਿਕ ਕੇ ਸਾਧਸੰਗਤ ਵਿਚ ਹੀ ਲੱਭਾ ਹੈ। ਅੰਦਰ ਹਉਮੈ ਲੱਗੀ ਰਹੇ ਤਾਂ ਬਾਹਰ ਫਿਰਨ ਨਾਲ ਉਹ ਸੂਝ ਨਹੀਂ ਬਣਦੀ। ਅੰਤ ਵਿਚ ਨਾਮ ਰੰਗ ਵਾਂਗ ਹੈ: ਪ੍ਰਭੂ ਦਾ ਡਰ-ਅਦਬ ਉਸ ਨੂੰ ਪੱਕਾ ਕਰਦਾ ਹੈ, ਜਿਵੇਂ ਪਾਹ ਕੱਪੜੇ ਨੂੰ ਰੰਗ ਫੜਾਉਂਦੀ ਹੈ।',['M4']);
text('5LB',3,'simple',
 'The True Guru’s prescribed service gives profound peace, and the one who serves receives the desired fruit. That service is itself restraint, upright conduct and devoted practice. The body becomes pure, Hari’s Name dwells in the mind, and meeting the Beloved brings joy and peace day and night.',
 'ਸਤਿਗੁਰੂ ਦੀ ਦੱਸੀ ਸੇਵਾ ਬਹੁਤ ਸੁਖ ਦਿੰਦੀ ਹੈ ਅਤੇ ਸੇਵਾ ਕਰਨ ਵਾਲਾ ਇੱਛਤ ਫਲ ਪਾਉਂਦਾ ਹੈ। ਇਹ ਸੇਵਾ ਹੀ ਜਤ, ਸਤ ਅਤੇ ਤਪ ਹੈ। ਸਰੀਰ ਪਵਿਤ੍ਰ ਹੁੰਦਾ ਹੈ, ਮਨ ਵਿਚ ਹਰੀ ਦਾ ਨਾਮ ਵੱਸਦਾ ਹੈ ਅਤੇ ਪ੍ਰੀਤਮ ਨੂੰ ਮਿਲ ਕੇ ਦਿਨ ਰਾਤ ਆਨੰਦ ਤੇ ਸੁਖ ਮਿਲਦਾ ਹੈ।',['M5']);
text('5LB',3,'detailed',
 'ਜੋ ਇਛੇ ਸੋ ਫਲੁ ਪਾਏ expresses the desired fruition of the Guru’s prescribed service. The next line identifies that service with ਜਤੁ, ਸਤੁ and ਤਪੁ; Darpan also calls it their basis and glosses them as restraint from vice, upright conduct and service. Bodily purity, Naam held within and meeting the Beloved follow in the stanza. These named effects give the promise its devotional setting rather than making it a guarantee of every worldly possession.',
 'ਜੋ ਇਛੇ ਸੋ ਫਲੁ ਪਾਏ ਗੁਰੂ ਦੀ ਦੱਸੀ ਸੇਵਾ ਦਾ ਇੱਛਤ ਫਲ ਦੱਸਦਾ ਹੈ। ਅਗਲੀ ਤੁਕ ਉਸ ਸੇਵਾ ਨੂੰ ਜਤੁ, ਸਤੁ ਅਤੇ ਤਪੁ ਨਾਲ ਇਕ ਕਰਦੀ ਹੈ; ਦਰਪਨ ਉਸ ਨੂੰ ਇਨ੍ਹਾਂ ਦਾ ਮੂਲ ਵੀ ਕਹਿੰਦਾ ਅਤੇ ਇਨ੍ਹਾਂ ਦੇ ਅਰਥ ਵਿਕਾਰਾਂ ਤੋਂ ਰੋਕ, ਉੱਚਾ ਆਚਰਨ ਅਤੇ ਸੇਵਾ ਕਰਦਾ ਹੈ। ਪਦੇ ਵਿਚ ਅੱਗੇ ਸਰੀਰ ਦੀ ਪਵਿਤ੍ਰਤਾ, ਅੰਦਰ ਨਾਮ ਅਤੇ ਪ੍ਰੀਤਮ ਦਾ ਮਿਲਾਪ ਹਨ। ਇਹ ਦੱਸੇ ਫਲ ਬਚਨ ਨੂੰ ਭਗਤੀ ਦੇ ਪ੍ਰਸੰਗ ਵਿਚ ਰੱਖਦੇ ਹਨ, ਹਰ ਦੁਨਿਆਵੀ ਵਸਤੂ ਦੀ ਗਰੰਟੀ ਨਹੀਂ ਬਣਾਉਂਦੇ।',['M5']);
sub('RHL','/sections/0/simple/0/text/pa','ਸਿਰੀਰਾਗੁ ਮਹਲਾ ੩ ਦੇ ਸਿਰਲੇਖ ਹੇਠ','ਸ੍ਰੀਰਾਗੁ ਮਹਲਾ ੩ ਦੇ ਸਿਰਲੇਖ ਹੇਠ',['P1']);
text('ZVY',2,'detailed',
 'The first line ends with ਗੁਰਸਬਦੀ ਬੀਚਾਰਿ and the last with ਗੁਰਸਬਦੀ ਵੀਚਾਰਿ, both joining their result to reflection on the Shabad. Honourable faces and the discovered dwelling are connected through that reflection. The middle line explicitly includes ਹਲਤਿ ਪਲਤਿ, this world and the hereafter; it should not be reduced to present comfort alone. Repetition in ਜਪਿ ਜਪਿ makes remembrance sustained, and ਰਿਦੈ locates it inwardly rather than in public performance.',
 'ਪਹਿਲੀ ਤੁਕ ਦੇ ਅੰਤ ਗੁਰਸਬਦੀ ਬੀਚਾਰਿ ਅਤੇ ਅਖ਼ੀਰਲੀ ਦੇ ਅੰਤ ਗੁਰਸਬਦੀ ਵੀਚਾਰਿ ਹਨ; ਦੋਵੇਂ ਫਲ ਨੂੰ ਸ਼ਬਦ ਦੀ ਵਿਚਾਰ ਨਾਲ ਜੋੜਦੇ ਹਨ। ਇਸ ਵਿਚਾਰ ਰਾਹੀਂ ਉਜਲੇ ਮੁਖ ਅਤੇ ਲੱਭਿਆ ਨਿਵਾਸ ਜੁੜਦੇ ਹਨ। ਵਿਚਕਾਰ ਹਲਤਿ ਪਲਤਿ, ਲੋਕ ਅਤੇ ਪਰਲੋਕ, ਸਪਸ਼ਟ ਹਨ; ਇਨ੍ਹਾਂ ਨੂੰ ਕੇਵਲ ਹੁਣ ਦੇ ਆਰਾਮ ਤੱਕ ਘਟਾਉਣਾ ਠੀਕ ਨਹੀਂ। ਜਪਿ ਜਪਿ ਦੀ ਦੁਹਰਾਈ ਲਗਾਤਾਰ ਸਿਮਰਨ ਹੈ ਅਤੇ ਰਿਦੈ ਉਸ ਨੂੰ ਜਨਤਕ ਪ੍ਰਦਰਸ਼ਨ ਦੀ ਥਾਂ ਅੰਦਰ ਰੱਖਦਾ ਹੈ।',['P2']);
text('5LB',0,'simple',
 'In this Mahala 3 shabad, Guru Amar Das describes leaving the life-giving Naam for alluring but harmful attachment. For maya’s sake, people serve and flatter others, forget their human responsibility and spend their days in distress. They fail to remember God and drown spiritually even without water.',
 'ਇਸ ਮਹਲਾ ੩ ਸ਼ਬਦ ਵਿਚ ਗੁਰੂ ਅਮਰ ਦਾਸ ਜੀ ਜੀਵਨ ਦੇਣ ਵਾਲਾ ਨਾਮ ਛੱਡ ਕੇ ਖਿੱਚ ਵਾਲੇ ਪਰ ਹਾਨੀਕਾਰਕ ਮੋਹ ਵਿਚ ਫਸਣਾ ਦੱਸਦੇ ਹਨ। ਮਾਇਆ ਦੀ ਖ਼ਾਤਰ ਹੋਰ ਹੋਰ ਦੀ ਸੇਵਾ ਖ਼ੁਸ਼ਾਮਦ ਕਰਦਿਆਂ ਮਨੁੱਖ ਆਪਣੇ ਜੀਵਨ ਦਾ ਫ਼ਰਜ਼ ਭੁੱਲਦਾ ਅਤੇ ਦੁੱਖ ਵਿਚ ਦਿਨ ਕੱਟਦਾ ਹੈ। ਪ੍ਰਭੂ ਨੂੰ ਨਾ ਚੇਤ ਕੇ ਉਹ ਪਾਣੀ ਬਿਨਾ ਵੀ ਆਤਮਕ ਤੌਰ ਤੇ ਡੁੱਬਦਾ ਹੈ।',['P4']);
text('L0F',0,'simple',
 'In this Siree Raag shabad, Guru Amar Das links meeting the Guru with Divine kindness. The Guru makes Hari’s Naam firm in the heart. Without the Guru no one has obtained the Divine; refusing this guidance wastes human life. Self-directed religious acts bring punishment in the Divine court.',
 'ਇਸ ਸਿਰੀਰਾਗੁ ਸ਼ਬਦ ਵਿਚ ਗੁਰੂ ਅਮਰ ਦਾਸ ਜੀ ਗੁਰੂ ਮਿਲਣ ਨੂੰ ਪ੍ਰਭੂ ਦੀ ਕਿਰਪਾ ਨਾਲ ਜੋੜਦੇ ਹਨ। ਗੁਰੂ ਹਿਰਦੇ ਵਿਚ ਹਰੀ ਦਾ ਨਾਮ ਪੱਕਾ ਕਰਦਾ ਹੈ। ਗੁਰੂ ਤੋਂ ਬਿਨਾ ਕਿਸੇ ਨੇ ਪ੍ਰਭੂ ਨੂੰ ਨਹੀਂ ਪਾਇਆ; ਇਸ ਸੇਧ ਤੋਂ ਵਾਂਝਾ ਮਨੁੱਖ ਜੀਵਨ ਵਿਅਰਥ ਗੁਆਉਂਦਾ ਹੈ। ਆਪਣੀ ਮਤਿ ਅਨੁਸਾਰ ਧਾਰਮਿਕ ਕਰਮ ਕਰਨ ਨਾਲ ਪ੍ਰਭੂ ਦੀ ਦਰਗਾਹ ਵਿਚ ਸਜ਼ਾ ਮਿਲਦੀ ਹੈ।',['P5']);
text('4NY',0,'simple',
 'Guru Amar Das’s Siree Raag shabad questions bodily disciplines that leave ego untouched. By continuing such prescribed exercises claimed to advance the spirit, one never obtains Naam. Through the Guru’s Shabad, the seeker dies to harmful attachment while continuing to live, and Hari’s Name enters the mind.',
 'ਗੁਰੂ ਅਮਰ ਦਾਸ ਜੀ ਦਾ ਸਿਰੀਰਾਗੁ ਸ਼ਬਦ ਉਹ ਸਰੀਰਕ ਸਾਧਨ ਪਰਖਦਾ ਹੈ ਜਿਨ੍ਹਾਂ ਨਾਲ ਹਉਮੈ ਨਹੀਂ ਜਾਂਦੀ। ਆਤਮਕ ਉੱਨਤੀ ਲਈ ਮਿੱਥੇ ਅਜਿਹੇ ਧਾਰਮਿਕ ਕਰਮ ਕਰਦੇ ਰਹਿਣ ਨਾਲ ਨਾਮ ਕਦੇ ਵੀ ਨਹੀਂ ਮਿਲਦਾ। ਗੁਰੂ ਦੇ ਸ਼ਬਦ ਰਾਹੀਂ ਜੀਊਂਦਾ ਮਨੁੱਖ ਵਿਕਾਰਾਂ ਵੱਲੋਂ ਮਰਦਾ ਹੈ ਅਤੇ ਹਰੀ ਦਾ ਨਾਮ ਮਨ ਵਿਚ ਆ ਵੱਸਦਾ ਹੈ।',['P6']);
text('7YR',3,'detailed',
 'Darpan takes the feminine speaking forms here as humanity at large, caught in possessive attachment, and glosses ਹਉ ਹਉ ਕਰਤੀ in that sense. The verse tests wealth by accompaniment: ਸੰਪੈ does not go along. The commentary reads the blindness as attachment and ਜਮਕਾਲਿ as spiritual death. The last line repeats ਧਨੁ for Naam: wealth received through the Guru is held by remembrance in ਰਿਦੈ rather than stored as external property.',
 'ਦਰਪਨ ਇੱਥੇ ਇਸਤਰੀ ਰੂਪਾਂ ਨੂੰ ਮਮਤਾ ਵਿਚ ਫਸੀ ਆਮ ਲੁਕਾਈ ਲਈ ਲੈਂਦਾ ਅਤੇ ਹਉ ਹਉ ਕਰਤੀ ਨੂੰ ਉਸੇ ਅਰਥ ਵਿਚ ਖੋਲ੍ਹਦਾ ਹੈ। ਤੁਕ ਧਨ ਨੂੰ ਨਾਲ ਨਿਭਣ ਦੀ ਕਸੌਟੀ ਉੱਤੇ ਪਰਖਦੀ ਹੈ: ਸੰਪੈ ਨਾਲ ਨਹੀਂ ਜਾਂਦੀ। ਟੀਕਾ ਅੰਧੀ ਨੂੰ ਮੋਹ ਅਤੇ ਜਮਕਾਲਿ ਨੂੰ ਆਤਮਕ ਮੌਤ ਦੱਸਦਾ ਹੈ। ਅੰਤਲੀ ਤੁਕ ਨਾਮ ਲਈ ਧਨੁ ਦੁਹਰਾਉਂਦੀ ਹੈ: ਗੁਰੂ ਰਾਹੀਂ ਮਿਲਿਆ ਧਨ ਰਿਦੈ ਵਿਚ ਸਿਮਰਨ ਨਾਲ ਸੰਭਾਲਿਆ ਜਾਂਦਾ ਹੈ, ਬਾਹਰਲੀ ਜਾਇਦਾਦ ਵਾਂਗ ਨਹੀਂ।',['P7']);
text('7YR',3,'deep',
 'The boundary from Ang 31 to Ang 32 occurs before this stanza, but the argument has not begun again. As a reading of the poem’s imagery, one can hear continuity with the earlier soul-bride’s search; Darpan gives this stanza the wider subject of humanity caught in attachment. Both preserve the contrast between wasted life and lasting treasure. The inspected commentary keeps the whole shabad on webpage 31, so the page change is a source locator, not a new composition.',
 'ਇਸ ਪਦੇ ਤੋਂ ਪਹਿਲਾਂ ਅੰਗ ੩੧ ਤੋਂ ੩੨ ਦਾ ਮੋੜ ਆਉਂਦਾ ਹੈ, ਪਰ ਵਿਚਾਰ ਨਵਾਂ ਸ਼ੁਰੂ ਨਹੀਂ ਹੁੰਦਾ। ਕਾਵਿ ਦੇ ਚਿੱਤਰਾਂ ਦੀ ਪੜ੍ਹਤ ਵਜੋਂ ਪਹਿਲੀ ਜੀਵ-ਇਸਤਰੀ ਦੀ ਭਾਲ ਨਾਲ ਲੜੀ ਸੁਣੀ ਜਾ ਸਕਦੀ ਹੈ; ਦਰਪਨ ਇਸ ਪਦੇ ਦਾ ਵਿਸ਼ਾ ਮੋਹ ਵਿਚ ਫਸੀ ਲੁਕਾਈ ਨੂੰ ਵੱਡੇ ਪੱਧਰ ਉੱਤੇ ਬਣਾਉਂਦਾ ਹੈ। ਦੋਵਾਂ ਵਿਚ ਗੁਆਏ ਜੀਵਨ ਅਤੇ ਨਿਭਣ ਵਾਲੇ ਖ਼ਜ਼ਾਨੇ ਦਾ ਫ਼ਰਕ ਰਹਿੰਦਾ ਹੈ। ਪੜ੍ਹਿਆ ਟੀਕਾ ਪੂਰਾ ਸ਼ਬਦ ਵੈੱਬਪੰਨਾ ੩੧ ਉੱਤੇ ਰੱਖਦਾ ਹੈ; ਪੰਨੇ ਦਾ ਮੋੜ ਸਰੋਤ ਦਾ ਪਤਾ ਹੈ, ਨਵੀਂ ਰਚਨਾ ਨਹੀਂ।',['P7']);
text('1E8',0,'detailed',
 'Darpan explains ਚਉਥਾ ਪਦੁ as the spiritual condition in which maya’s three qualities no longer dominate. The Lord mercifully joins people to Himself, and Naam comes to dwell in their minds. The Lord also brings into satsangat those whose store contains goodness. ਪੋਤੈ supplies the image of that treasury. The sequence presents both cultivation and gift without offering a numerical ledger for calculating grace.',
 'ਦਰਪਨ ਚਉਥਾ ਪਦੁ ਉਹ ਆਤਮਕ ਅਵਸਥਾ ਦੱਸਦਾ ਹੈ ਜਿੱਥੇ ਮਾਇਆ ਦੇ ਤਿੰਨ ਗੁਣ ਜ਼ੋਰ ਨਹੀਂ ਪਾ ਸਕਦੇ। ਪ੍ਰਭੂ ਮਿਹਰ ਕਰ ਕੇ ਮਨੁੱਖਾਂ ਨੂੰ ਆਪਣੇ ਨਾਲ ਮਿਲਾਉਂਦਾ ਹੈ ਅਤੇ ਨਾਮ ਉਨ੍ਹਾਂ ਦੇ ਮਨ ਵਿਚ ਆ ਵੱਸਦਾ ਹੈ। ਜਿਨ੍ਹਾਂ ਦੇ ਭਾਗਾਂ ਦੇ ਖ਼ਜ਼ਾਨੇ ਵਿਚ ਨੇਕੀ ਹੈ, ਪ੍ਰਭੂ ਉਨ੍ਹਾਂ ਨੂੰ ਸਤਸੰਗਤ ਵਿਚ ਵੀ ਮਿਲਾਉਂਦਾ ਹੈ। ਪੋਤੈ ਉਸ ਖ਼ਜ਼ਾਨੇ ਦਾ ਚਿੱਤਰ ਦਿੰਦਾ ਹੈ। ਲੜੀ ਕਮਾਈ ਅਤੇ ਬਖ਼ਸ਼ਿਸ਼ ਦੋਵੇਂ ਰੱਖਦੀ ਹੈ, ਪਰ ਮਿਹਰ ਗਿਣਨ ਲਈ ਅੰਕਾਂ ਵਾਲਾ ਖਾਤਾ ਨਹੀਂ ਦਿੰਦੀ।',['P8']);
text('GXW',3,'simple',
 'Meeting the True Guru is pictured as good fortune coming into dawn. Inner pain and wandering are cut away, and peace is received. Whoever walks in the Guru’s will does not suffer.',
 'ਸਤਿਗੁਰੂ ਮਿਲਣਾ ਭਾਗਾਂ ਦੇ ਚੜ੍ਹਦੇ ਉਜਾਲੇ ਵਾਂਗ ਹੈ। ਅੰਦਰਲਾ ਦੁੱਖ ਅਤੇ ਭਟਕਣ ਕੱਟਦੇ ਹਨ ਅਤੇ ਸੁਖ ਪ੍ਰਾਪਤ ਹੁੰਦਾ ਹੈ। ਜੋ ਵੀ ਗੁਰੂ ਦੇ ਭਾਣੇ ਵਿਚ ਤੁਰਦਾ ਹੈ, ਉਹ ਦੁੱਖ ਨਹੀਂ ਪਾਉਂਦਾ।',['P9']);
sub('ZVY','/sections/4/simple/0/text/en','through the Guru one receives.','through the Guru one receives union with the Lord.',['P10']);
sub('ZVY','/sections/4/simple/0/text/pa','ਗੁਰੂ ਰਾਹੀਂ ਪ੍ਰਾਪਤੀ ਹੁੰਦੀ ਹੈ।','ਗੁਰੂ ਰਾਹੀਂ ਪ੍ਰਭੂ ਨਾਲ ਮਿਲਾਪ ਹੁੰਦਾ ਹੈ।',['P10']);
sub('CQG','/sections/4/simple/0/text/en','Naam is the heart of restraint, truthful conduct and self-discipline','Naam itself is restraint, upright conduct and self-discipline',['P11']);
sub('CQG','/sections/4/simple/0/text/pa','ਨਾਮ ਜਤ, ਸਤ ਅਤੇ ਸੰਜਮ ਦਾ ਮੂਲ ਹੈ','ਨਾਮ ਆਪ ਹੀ ਜਤ, ਸਤ ਅਤੇ ਸੰਜਮ ਹੈ',['P11']);
sub('RHL','/sections/3/simple/0/text/en','Removing self-importance keeps corrupting darkness from taking hold.','Corrupting darkness does not take hold within, and the seeker keeps self-importance cast out.',['P12']);
sub('RHL','/sections/3/simple/0/text/pa','ਆਪਾ-ਭਾਵ ਹਟਾਉਣ ਨਾਲ ਵਿਕਾਰਾਂ ਦੀ ਕਾਲਖ ਪਕੜ ਨਹੀਂ ਪਾਉਂਦੀ।','ਅੰਦਰ ਵਿਕਾਰਾਂ ਦੀ ਕਾਲਖ ਪਕੜ ਨਹੀਂ ਪਾਉਂਦੀ ਅਤੇ ਉਹ ਆਪਾ-ਭਾਵ ਦੂਰ ਕਰੀ ਰੱਖਦਾ ਹੈ।',['P12']);
sub('WBF','/sections/4/title/en','Parent','Father',['S1']);
sub('WBF','/sections/4/simple/0/text/en','Parent','Father',['S1']);
sub('WBF','/sections/3/simple/0/text/en','people waste away without finding either shore.','people waste away in spiritual death without finding either shore.',['S2']);
sub('WBF','/sections/3/simple/0/text/pa','ਇਸ ਜ਼ਹਰੀਲੇ ਮੋਹ ਵਿਚ ਖ਼ੁਆਰ ਹੋ ਕੇ ਨਾ ਉਰਲਾ ਕਿਨਾਰਾ ਲੱਭਦਾ ਹੈ, ਨਾ ਪਾਰਲਾ।','ਇਸ ਜ਼ਹਰੀਲੇ ਮੋਹ ਵਿਚ ਖ਼ੁਆਰ ਹੋ ਕੇ ਜੀਵ ਆਤਮਕ ਮੌਤ ਸਹੇੜਦੇ ਹਨ; ਨਾ ਉਰਲਾ ਕਿਨਾਰਾ ਲੱਭਦਾ ਹੈ, ਨਾ ਪਾਰਲਾ।',['S2']);
for(const [id,i,en,pa] of [
 ['ZVY',0,' In ਗੁਰਮੁਖਿ ਪਾਵੈ ਕੋਇ, whoever obtains Naam does so through the Guru.',' ਗੁਰਮੁਖਿ ਪਾਵੈ ਕੋਇ ਵਿਚ ਜੋ ਕੋਈ ਨਾਮ ਪਾਉਂਦਾ ਹੈ, ਗੁਰੂ ਦੀ ਰਾਹੀਂ ਹੀ ਪਾਉਂਦਾ ਹੈ।'],
 ['GXW',4,' ਕੋਇ leaves the recipient open: whoever receives this nectar does so in sahaj.',' ਕੋਇ ਕਿਸੇ ਇਕ ਨਾਂ ਵਾਲੇ ਜੀਵ ਤੱਕ ਗੱਲ ਨਹੀਂ ਰੱਖਦਾ: ਜੋ ਕੋਈ ਇਹ ਅੰਮ੍ਰਿਤ ਪਾਉਂਦਾ ਹੈ, ਸਹਜ ਵਿਚ ਪਾਉਂਦਾ ਹੈ।']
]){
 for(const [lang,extra] of [['en',en],['pa',pa]]){const p='/sections/'+i+'/detailed/0/text/'+lang;set(id,p,at(current.get(id),p)+extra,['S3']);}
}
sub('RHL','/sections/2/simple/0/text/pa','ਉੱਥੇ ਪ੍ਰਭੂ ਦਾ ਮਿਲਾਪ ਅਤੇ ਸਹਜ ਦੀ ਟਿਕਾਉ ਅਵਸਥਾ ਪ੍ਰਾਪਤ ਹੁੰਦੀ ਹੈ।','ਉੱਥੇ ਪ੍ਰਭੂ ਨਾਲ ਮਿਲਾਪ ਹੁੰਦਾ ਅਤੇ ਸਹਜ ਦਾ ਆਤਮਕ ਟਿਕਾਉ ਮਿਲਦਾ ਹੈ।',['S4']);
sub('RHL','/sections/2/detailed/0/text/pa','ਗੁਰਮੁਖ ਕਰਮ ਕਰਦਾ ਹੈ, ਪਰ ਉਹ ਵਿਖਾਵੇ ਦੀ ਥਾਂ ਖਿੜਨ ਨਾਲ ਜੁੜਦੇ ਹਨ।','ਗੁਰਮੁਖ ਦੇ ਕਰਮ ਵਿਖਾਵੇ ਦੀ ਥਾਂ ਅੰਦਰਲੇ ਖਿੜਾਉ ਨਾਲ ਜੁੜਦੇ ਹਨ।',['S4']);
for(const id of ids)for(let i=0;i<current.get(id).sections.length;i++)for(const level of ['simple','detailed','deep']){
 const p='/sections/'+i+'/'+level+'/0/text/pa',value=at(current.get(id),p);
 if(value.includes('ਬੁਲਾਰਾ'))set(id,p,value.replaceAll('ਬੁਲਾਰਾ','ਬੋਲਣ ਵਾਲਾ'),['S4']);
}

const findings=[
 ['M1','ACCEPTED',32,'08G stanza 4','Darpan attaches fear-dispelling to Naam. Simple and Detailed now preserve that attachment in both languages.'],
 ['M2','ACCEPTED',30,'WBF stanza 1','The person is the subject of casting ego out; Divine indwelling is the condition. Corrected both languages.'],
 ['M3','ACCEPTED',30,'1E8 stanza 4','No doubt qualifies the correspondence between knowing the Guru and receiving peace. Shabad-union supplies its ground.'],
 ['M4','ACCEPTED',29,'RHL stanza 4','God is the object found; holy company, full good fortune and abiding in love describe the setting and means.'],
 ['M5','ACCEPTED_WITH_SOURCE_PRECISION',31,'5LB stanza 3','Corrected the identification of prescribed service with jat, sat and tap, followed by the resulting purity, Naam and union. Detailed explicitly retains Darpan’s parenthetical description of service as their basis; the review’s shorthand must not erase that wording.'],
 ['P1','ACCEPTED',29,'RHL stanza 1','Punjabi heading quotation now matches pinned ਸ੍ਰੀਰਾਗੁ.'],
 ['P2','ACCEPTED_WITH_ADDITIONAL_PRECISION',30,'ZVY stanza 2','Both quotations now use pinned ਗੁਰਸਬਦੀ; the first ਬੀਚਾਰਿ and final ਵੀਚਾਰਿ are distinguished rather than normalized.'],
 ['P3','ACCEPTED',30,'WBF stanza 1','Restored the enduring Lord’s gift of honour to the remembering person in Simple EN and PA, alongside M2.'],
 ['P4','ACCEPTED',31,'5LB stanza 1','Restored service and flattery of others for maya’s sake instead of collapsing it into direct service of maya.'],
 ['P5','ACCEPTED',33,'L0F stanza 1','Restored punishment in the Divine court plainly in both Simple languages. No details of punishment are invented.'],
 ['P6','ACCEPTED',33,'4NY stanza 1','Restored never obtains Naam with the contextual limitation to these prescribed practices that leave ego intact.'],
 ['P7','ACCEPTED_WITH_ATTRIBUTED_CLOSE_READING',31,'7YR stanza 3','Detailed names Darpan’s humanity-at-large subject and possessive-attachment gloss; Deep marks soul-bride continuity as an authorial reading of the imagery, not Darpan’s supplied subject.'],
 ['P8','ACCEPTED',30,'1E8 stanza 1','Restored the Lord joining people to Himself and the Lord bringing them into satsangat.'],
 ['P9','ACCEPTED',31,'GXW stanza 3','Simple now preserves the unqualified result for whoever follows the Guru’s will; contextual interpretive cautions remain in the later levels.'],
 ['P10','ACCEPTED',30,'ZVY stanza 4','Named union with the Lord as the received object in both languages.'],
 ['P11','ACCEPTED',33,'CQG stanza 4','Simple now identifies Naam itself as jat, sat and sanjam in both languages.'],
 ['P12','ACCEPTED',29,'RHL stanza 3','Restored the two parallel descriptions without asserting a causal direction between them.'],
 ['S1','ACCEPTED',30,'WBF stanza 4','Standardized English heading and Simple to sustaining Father, matching Deep and Punjabi ਪਿਤਾ.'],
 ['S2','ACCEPTED',30,'WBF stanza 3','Simple now states the spiritual-death interpretation already attributed elsewhere in the draft.'],
 ['S3','AMENDED_IMPLEMENTATION',30,'ZVY stanza 1; GXW stanza 4','Added whoever directly in the respective Detailed paragraphs in both languages, rather than adding two separate word notes. Also checked GXW against page 31.'],
 ['S4','ACCEPTED_AS_BOUNDED_REGISTER_EDIT',29,'RHL stanza 2 and cohort speaking-voice references','Rephrased the two RHL constructions and used plain ਬੋਲਣ ਵਾਲਾ for the original ਬੁਲਾਰਾ references. No claim of qualified Punjabi approval.'],
 ['S5','NO_CHANGE_STYLE_JUDGMENT',null,'Six identified Deep Study sections','Retained the specific interpretive-limit discussion. The first review independently found meaningful differentiation across all 60 sections and called these guards accurate; no source correction was required. A redistribution of emphasis across whole Deep paragraphs is deferred rather than coupled to the bounded semantic fixes.']
].map(([id,disposition,page,locator,reason])=>({id,disposition,page,locator,reason}));
const sourceRechecks=[
 [29,'turn509356538view0','RHL full shabad, including Pad Arth and Arth for stanzas 2–4; complete page read.'],
 [30,'turn867030075view0','ZVY, WBF and 1E8 complete originals, Pad Arth and Arth; complete page read.'],
 [31,'turn779280827view0','5LB, GXW and 7YR complete originals, Pad Arth and Arth; complete page read.'],
 [32,'turn118173854view0','08G stanza 4 adjective attachment and full context; complete page read, including DDU.'],
 [33,'turn401917968view0','CQG, 4NY and L0F complete originals, Pad Arth and Arth; complete page read.']
].map(([page,reference,scope])=>({page,url:'https://www.gurugranthdarpan.net/'+String(page).padStart(4,'0')+'.html',reference,scope,inspectedAt:'2026-11-29T20:59:14.000Z',inspection:'AUTHOR_REPORTS_INSPECTED',timestampMethod:'Actual clock observation after the complete re-read of all five pages; second resolution, not a replacement for the original inspection timestamps.'}));

const edits=[],draftChecks=[];
function compareLeaves(id,a,b,p=''){
 if(a===b)return;
 if(a&&b&&typeof a==='object'&&typeof b==='object'){
  assert(JSON.stringify(Object.keys(a))===JSON.stringify(Object.keys(b)),'Schema keys changed: '+id+p);
  for(const k of Object.keys(a))compareLeaves(id,a[k],b[k],p+'/'+k);
  return;
 }
 assert(typeof a==='string'&&typeof b==='string','Non-string edit: '+id+p);
 assert(p.startsWith('/sections/'),'Edit outside teaching sections: '+id+p);
 const findings=findingByPointer.get(id+p);assert(findings?.length,'Untracked edit: '+id+p);
 edits.push({groupId:id,path:base+'/drafts/sggs/'+id+'.json',jsonPointer:p,findings,before:a,after:b});
}
let manuscript=originalManuscript.toString('utf8');
for(const id of ids){
 const old=before.get(id),d=current.get(id);
 compareLeaves(id,old.d,d);
 const template=await authoringTemplate('sggs',id);
 assert(JSON.stringify(template.original)===JSON.stringify(d.original),'Pinned original altered: '+id);
 assert(JSON.stringify(old.d.identity)===JSON.stringify(d.identity),'Identity altered: '+id);
 assert(JSON.stringify(old.d.sources)===JSON.stringify(d.sources),'Original source record altered: '+id);
 assert(JSON.stringify(old.d.review)===JSON.stringify(d.review)&&d.publicationAllowed===false,'Review/publication state altered: '+id);
 const validation=await validateDraft(d),raw=pp(d);
 draftChecks.push({id,path:old.p,beforeSha256:sha(old.raw),afterSha256:sha(raw),afterBytes:Buffer.byteLength(raw),changed:sha(old.raw)!==sha(raw),validation});
}
for(const e of edits){
 assert(manuscript.includes(e.before),'Before-string absent from manuscript: '+e.groupId+e.jsonPointer);
 manuscript=manuscript.replaceAll(e.before,e.after);
}
manuscript=manuscript.replace(/\n+$/,'')+'\n';
let checkedStrings=0;
for(const d of current.values()){
 for(const s of d.sections)for(const level of ['simple','detailed','deep'])for(const p of s[level])for(const lang of ['en','pa']){
  assert(manuscript.includes(p.text[lang]),'Teaching parity failure');checkedStrings++;
 }
 for(const n of d.wordNotes)for(const lang of ['en','pa']){assert(manuscript.includes(n.meaning[lang]),'Word-note parity failure');checkedStrings++;}
 for(const lang of ['en','pa']){assert(manuscript.includes(d.reflection[lang]),'Reflection parity failure');checkedStrings++;}
}
assert(manuscript.endsWith('\n')&&!manuscript.endsWith('\n\n'),'Manuscript final newline failure');
assert(checkedStrings===472,'Unexpected parity count');
const immutableAfter=await Promise.all(immutablePaths.map(hashFile));
assert(JSON.stringify(immutableBefore)===JSON.stringify(immutableAfter),'Historical input changed');
const pack={
 schema:'glp.author-response-revision.v1',cohort,revision:1,recordedAt:new Date().toISOString(),
 author:'ChatGPT',role:'AUTHOR_CORRECTION_NOT_INDEPENDENT_APPROVAL',initialCommit,
 triggeringReview:immutableBefore.filter(r=>r.path.includes('claude-')),
 preservedHistoricalInputs:immutableBefore,sourceRechecks,findings,edits,
 drafts:draftChecks,manuscript:{path:manuscriptPath,beforeSha256:sha(originalManuscript),afterSha256:sha(manuscript),afterBytes:Buffer.byteLength(manuscript),exactlyOneFinalNewline:true},
 checks:{allTwelveStrictIntakePass:true,originalAndIdentityUnchanged:true,originalSourceInspectionsPreserved:true,allCanonicalEnglishPunjabiTeachingNotesAndReflectionsPresent:true,checkedStrings,allHistoricalInputsUnchanged:true},
 status:{independentEditorial:'PENDING',qualifiedGurbani:'PENDING',qualifiedPunjabi:'PENDING',rights:'PENDING',publicationAllowed:false,newAdmissions:0},
 limitations:['All finding dispositions are author responses, not reviewer acceptance.','The initial receipt describes the frozen first submission; this revision pack supplies current canonical and manuscript hashes.','S5 is retained as an explicit style judgment for the focused recheck.','No current content outside the twelve owned canonical drafts and their manuscript is changed by this revision.']
};
const packPath=base+'/research/'+cohort+'-revision-1.json';
const responsePath=base+'/review/'+cohort+'-author-response-1.md';
const recheckPath=base+'/review/'+cohort+'-recheck-1.md';
const lines=['# Siree Raag 41–52 — author response, revision 1','','This is the author’s response to the actual Claude first review. It is not an approval. All formal review gates remain PENDING; publication remains false.','','## Input and preservation','','Frozen input commit: '+initialCommit+'. The initial content script, assembler, receipt, raw reviewer result and findings remain unchanged. The revision pack records every changed JSON string with its complete before/after text, JSON pointer, associated findings and canonical hashes.','','The cited Darpan pages 29–33 were reopened and read completely. Actual post-read clock observation: 2026-11-29T20:59:14.000Z. Original inspection timestamps remain intact.','','## Finding dispositions','','| Finding | Disposition | Reason |','|---|---|---|',...findings.map(f=>'| '+f.id+' | '+f.disposition+' | '+f.reason.replaceAll('|','\\|')+' |'),'','## Verification','','All twelve revised/current drafts passed strict intake validation. Every exact original and source identity matches its freshly verified template. All '+checkedStrings+' English/Punjabi teaching, note and reflection strings occur in the current manuscript. The manuscript has exactly one final newline.','','Current manuscript SHA-256: '+pack.manuscript.afterSha256+'.','','Complete machine-readable revision pack: '+packPath+'.','','## Remaining limits','','The author cannot accept the author’s own corrections on the reviewer’s behalf. Focused Claude recheck is requested. Qualified Gurbani, Punjabi and rights review remain pending. S5 is an explicit retained style judgment, not a hidden unresolved semantic edit.',''];
const recheck=['# Focused Claude recheck — Siree Raag 41–52, revision 1','','MODEL EDITORIAL RECHECK ONLY. Do not edit, approve, import or publish. All formal gates remain PENDING.','','Read the first findings and author response, then inspect every complete before/after edit in '+packPath+'. Verify M1–M5 and P1–P12 against the cited Darpan passages. Inspect S1–S4 implementation and explicitly assess the author’s S5 retention judgment.','','M5 needs particular care: the re-read Darpan text includes the parenthetical basis formulation. The revision restores the service/jat/sat/tap identification while expressly preserving that commentary wording. P2 also distinguishes pinned ਬੀਚਾਰਿ from ਵੀਚਾਰਿ, in addition to joining ਗੁਰਸਬਦੀ. P7 separates Darpan’s humanity-at-large subject from the author’s imagery-continuity reading.','','The current manuscript is '+manuscriptPath+' (SHA-256 '+pack.manuscript.afterSha256+'). Current canonical hashes for all twelve groups are listed in the revision pack. The initial receipt remains historical and must not be mistaken for the revised-output hash record.','','For each finding, state resolved, unresolved or further correction needed, with a bounded source-grounded reason. Report any new error introduced by the edits. Distinguish semantic review from the engineering parity check. No outcome from this model recheck constitutes qualified scholarship or publication permission.',''];
for(const r of draftChecks)if(r.changed)await fs.writeFile(path.join(root,r.path),pp(current.get(r.id)));
await fs.writeFile(path.join(root,manuscriptPath),manuscript);
await fs.writeFile(path.join(root,packPath),pp(pack),{flag:'wx'});
await fs.writeFile(path.join(root,responsePath),lines.join('\n').replace(/\n+$/,'')+'\n',{flag:'wx'});
await fs.writeFile(path.join(root,recheckPath),recheck.join('\n').replace(/\n+$/,'')+'\n',{flag:'wx'});
const immutableFinal=await Promise.all(immutablePaths.map(hashFile));
assert(JSON.stringify(immutableBefore)===JSON.stringify(immutableFinal),'Historical input changed during output');
console.log(pp({status:'AUTHOR_REVISION_READY_FOR_FOCUSED_RECHECK',editedLeaves:edits.length,changedDrafts:draftChecks.filter(x=>x.changed).map(x=>x.id),checkedStrings,manuscript:pack.manuscript,revisionPack:await hashFile(packPath),response:await hashFile(responsePath),recheck:await hashFile(recheckPath)}));
