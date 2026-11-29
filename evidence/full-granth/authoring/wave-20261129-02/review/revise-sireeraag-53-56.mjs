import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {validateDraft} from '../../../../../tools/full-granth-lesson-intake.mjs';

const here=path.dirname(fileURLToPath(import.meta.url)), wave=path.dirname(here), root=path.resolve(here,'../../../../../');
const base='evidence/full-granth/authoring/wave-20261129-02/';
const inputCommit='e12fb5b546aacdd9eb2695cceffaf9b2ffd6567b';
const ids=['BQ8','ES9','YW5','P3F'];
const sha=s=>createHash('sha256').update(s).digest('hex');
const before={},drafts={},changes=new Map();
for(const id of ids){
 const rel='drafts/sggs/'+id+'.json';
 before[id]=execFileSync('git',['show',inputCommit+':'+base+rel],{cwd:root,encoding:'utf8'});
 if(await fs.readFile(path.join(wave,rel),'utf8')!==before[id])throw Error('Input changed: '+id);
 drafts[id]=JSON.parse(before[id]);
}
const manuscriptRel='review/sggs-sireeraag-53-56.md';
const manuscriptBefore=execFileSync('git',['show',inputCommit+':'+base+manuscriptRel],{cwd:root,encoding:'utf8'});
if(await fs.readFile(path.join(wave,manuscriptRel),'utf8')!==manuscriptBefore)throw Error('Manuscript input changed');
function edit(id,pointer,findingIds,fn){
 const keys=pointer.split('/').slice(1);let obj=drafts[id];
 for(const key of keys.slice(0,-1))obj=obj[key];
 const key=keys.at(-1),prev=obj[key],next=fn(prev);
 if(typeof prev!=='string'||typeof next!=='string'||prev===next)throw Error('No string change '+id+pointer);
 const mapKey=id+pointer,record=changes.get(mapKey)??{id,pointer,findingIds:[],before:prev};
 record.findingIds=[...new Set([...record.findingIds,...findingIds])];record.after=next;changes.set(mapKey,record);obj[key]=next;
}
const para=(id,section,level,lang,findingIds,fn)=>edit(id,`/sections/${section}/${level}/0/text/${lang}`,findingIds,fn);
const rep=(oldText,newText)=>s=>{if(!s.includes(oldText))throw Error('Missing exact text '+oldText);return s.replace(oldText,newText);};

para('BQ8',0,'detailed','en',['P2'],rep('which can put the affairs of their spiritual life in order.','which is able to set all affairs in order.'));
para('BQ8',0,'detailed','pa',['P2'],rep('ਆਤਮਕ ਜੀਵਨ ਦੇ ਕਾਰਜ ਸਵਾਰਨ ਵਾਲੇ','ਸਾਰੇ ਕਾਰਜ ਸਵਾਰਨ ਦੇ ਸਮਰੱਥ'));
para('BQ8',0,'deep','en',['P4'],rep('Sahib Singh reads the rejection language as estrangement from the Guru.','Sahib Singh explains this estrangement through people’s arrogant turning away from the Guru.'));
para('BQ8',0,'deep','pa',['P4'],rep('ਸਾਹਿਬ ਸਿੰਘ ਫਿਟਕੇ ਹੋਣ ਦੇ ਵਾਕ ਨੂੰ ਗੁਰੂ ਵੱਲੋਂ ਬੇਮੁਖ ਹੋਣ ਨਾਲ ਸਮਝਾਉਂਦੇ ਹਨ।','ਸਾਹਿਬ ਸਿੰਘ ਇਸ ਵਾਕ ਨੂੰ ਮਨੁੱਖਾਂ ਦੇ ਅਹੰਕਾਰ ਵਿੱਚ ਗੁਰੂ ਵੱਲੋਂ ਬੇਮੁਖ ਹੋਣ ਨਾਲ ਸਮਝਾਉਂਦੇ ਹਨ।'));
para('BQ8',2,'simple','en',['M2','P1'],()=> 'Those who praise the enduring One take on that One’s likeness, with Naam as their lasting support. The enduring work of remembrance joins them in love to the Divine. Following the mind’s false attachments leaves a person outside this intimacy.');
para('BQ8',2,'simple','pa',['M2','P1'],()=> 'ਸਦਾ-ਥਿਰ ਪ੍ਰਭੂ ਨੂੰ ਸਲਾਹੁਣ ਵਾਲੇ ਉਸ ਦਾ ਰੂਪ ਹੋ ਜਾਂਦੇ ਹਨ ਅਤੇ ਨਾਮ ਉਨ੍ਹਾਂ ਦਾ ਟਿਕਾਊ ਆਸਰਾ ਬਣਦਾ ਹੈ। ਸਿਮਰਨ ਦੀ ਟਿਕਾਊ ਕਾਰ ਉਨ੍ਹਾਂ ਨੂੰ ਪ੍ਰਭੂ ਦੇ ਪਿਆਰ ਨਾਲ ਜੋੜਦੀ ਹੈ। ਮਨ ਦੇ ਕੂੜੇ ਮੋਹ ਪਿੱਛੇ ਤੁਰਨ ਵਾਲਾ ਇਸ ਨੇੜਤਾ ਤੋਂ ਵਾਂਜਾ ਰਹਿੰਦਾ ਹੈ।');
para('BQ8',2,'detailed','en',['M2','P1','P19'],()=> 'Those who praise the True One take on the likeness of the enduring Divine, with Naam as their support. Their enduring work is remembrance, through which love of that One is established. The shabad then calls the Divine the sovereign whose rule cannot be overturned. Self-directed people do not find the Divine dwelling: trading in transient things and caught in false attachment, they are cheated of the capital of spiritual life.');
para('BQ8',2,'detailed','pa',['M2','P1','P19'],()=> 'ਸਦਾ-ਥਿਰ ਪ੍ਰਭੂ ਨੂੰ ਸਲਾਹੁਣ ਵਾਲੇ ਉਸ ਪ੍ਰਭੂ ਦਾ ਰੂਪ ਹੋ ਜਾਂਦੇ ਹਨ ਅਤੇ ਨਾਮ ਉਨ੍ਹਾਂ ਦਾ ਆਸਰਾ ਬਣਦਾ ਹੈ। ਉਨ੍ਹਾਂ ਦੀ ਟਿਕਾਊ ਕਾਰ ਸਿਮਰਨ ਹੈ, ਜਿਸ ਨਾਲ ਸਦਾ-ਥਿਰ ਪ੍ਰਭੂ ਦਾ ਪਿਆਰ ਬਣਦਾ ਹੈ। ਫਿਰ ਸ਼ਬਦ ਪ੍ਰਭੂ ਨੂੰ ਅਜਿਹਾ ਸ਼ਾਹ ਦੱਸਦਾ ਹੈ ਜਿਸ ਦਾ ਹੁਕਮ ਕੋਈ ਉਲੰਘ ਨਹੀਂ ਸਕਦਾ। ਆਪਣੇ ਮਨ ਪਿੱਛੇ ਤੁਰਨ ਵਾਲੇ ਪ੍ਰਭੂ ਦਾ ਦਰ-ਘਰ ਨਹੀਂ ਲੱਭਦੇ; ਨਾਸਵੰਤ ਪਦਾਰਥਾਂ ਦੇ ਵਪਾਰੀ ਕੂੜੇ ਮੋਹ ਵਿੱਚ ਆਤਮਕ ਜੀਵਨ ਦੀ ਰਾਸ-ਪੂੰਜੀ ਲੁਟਾ ਬੈਠਦੇ ਹਨ।');
para('BQ8',2,'deep','en',['M2','P1','P17'],rep('The court and dwelling language','Sahib Singh reads the worshippers as taking on the Eternal’s likeness and their enduring work as remembrance. The sovereign and dwelling language'));
para('BQ8',2,'deep','pa',['M2','P1'],rep('ਮਹਲ ਅਤੇ ਸ਼ਾਹ ਦੀ ਬੋਲੀ','ਸਾਹਿਬ ਸਿੰਘ ਸਲਾਹੁਣ ਵਾਲਿਆਂ ਨੂੰ ਸਦਾ-ਥਿਰ ਪ੍ਰਭੂ ਦਾ ਰੂਪ ਹੋ ਜਾਣ ਵਾਲੇ ਅਤੇ ਉਨ੍ਹਾਂ ਦੀ ਟਿਕਾਊ ਕਾਰ ਨੂੰ ਸਿਮਰਨ ਵਜੋਂ ਸਮਝਾਉਂਦੇ ਹਨ। ਮਹਲ ਅਤੇ ਸ਼ਾਹ ਦੀ ਬੋਲੀ'));
para('BQ8',3,'detailed','en',['P3'],rep('The world exhausts its spiritual life in self-assertion;','The world meets spiritual death through self-assertion;'));
para('BQ8',3,'detailed','pa',['P3'],rep('ਆਪਣੀ ਵਡਿਆਈ ਕਰਦਾ ਜਗਤ ਆਤਮਕ ਜੀਵਨ ਗਵਾ ਬੈਠਦਾ ਹੈ;','ਆਪਣੀ ਵਡਿਆਈ ਕਰਦਾ ਜਗਤ ਆਤਮਕ ਮੌਤ ਸਹੇੜ ਲੈਂਦਾ ਹੈ;'));
para('BQ8',4,'simple','en',['P18'],rep('the mind grows clean as ego and harmful habits lose their hold. Loving the True One settles restless pursuit.','the mind is purified as ego and vice are relinquished. Love of the True One frees people from wandering in the entanglements of attachment.'));
para('BQ8',4,'simple','pa',['P18'],rep('ਹਉਮੈ ਅਤੇ ਵਿਕਾਰਾਂ ਦਾ ਵੱਸ ਘਟਦਾ ਹੈ ਤੇ ਮਨ ਨਿਰਮਲ ਹੁੰਦਾ ਹੈ। ਸਦਾ-ਥਿਰ ਪ੍ਰਭੂ ਦਾ ਪਿਆਰ ਭਟਕਦੀ ਦੌੜ ਨੂੰ ਠਹਿਰਾਉਂਦਾ ਹੈ।','ਹਉਮੈ ਅਤੇ ਵਿਕਾਰ ਛੱਡਣ ਨਾਲ ਮਨ ਨਿਰਮਲ ਹੁੰਦਾ ਹੈ। ਸਦਾ-ਥਿਰ ਪ੍ਰਭੂ ਦਾ ਪਿਆਰ ਮੋਹ ਦੇ ਝਮੇਲਿਆਂ ਦੀ ਭਟਕਣਾ ਤੋਂ ਬਚਾਉਂਦਾ ਹੈ।'));
para('BQ8',4,'detailed','en',['P18'],rep('Restless entanglement subsides when love attaches to the True One.','Those whose love is joined to the True One escape wandering in the entanglements of attachment.'));
para('BQ8',4,'detailed','pa',['P18','S7'],rep('ਜੀਊਂਦਿਆਂ ਮਰਨਾ','ਜਿਉਂਦਿਆਂ ਮਰਨਾ'));
para('BQ8',4,'detailed','pa',['P18'],rep('ਸਦਾ-ਥਿਰ ਪ੍ਰਭੂ ਨਾਲ ਪਿਆਰ ਜੁੜੇ ਤਾਂ ਮੋਹ ਦੇ ਝਮੇਲਿਆਂ ਦੀ ਦੌੜ ਘਟਦੀ ਹੈ।','ਜਿਨ੍ਹਾਂ ਦਾ ਸਦਾ-ਥਿਰ ਪ੍ਰਭੂ ਨਾਲ ਪਿਆਰ ਜੁੜਦਾ ਹੈ, ਉਹ ਮੋਹ ਦੇ ਝਮੇਲਿਆਂ ਦੀ ਭਟਕਣਾ ਤੋਂ ਬਚ ਜਾਂਦੇ ਹਨ।'));
edit('BQ8','/sections/4/title/pa',['S7'],rep('ਜੀਊਂਦਿਆਂ','ਜਿਉਂਦਿਆਂ'));
edit('BQ8','/wordNotes/1/meaning/pa',['S7'],rep('ਜੀਊਂਦਿਆਂ','ਜਿਉਂਦਿਆਂ'));
para('BQ8',5,'simple','en',['P20'],rep('Nanak urges the mind to cherish Naam in an unbounded relationship of love with the Guru.','The closing address to Nanak calls for cherishing Naam through unbroken love of the Guru.'));
para('BQ8',5,'simple','pa',['P20'],rep('ਨਾਨਕ ਨਾਮ ਨੂੰ ਗੁਰੂ ਨਾਲ ਬੇਅੰਤ ਪ੍ਰੇਮ ਦੇ ਸੰਬੰਧ ਵਿੱਚ ਸੰਭਾਲਣ ਲਈ ਕਹਿੰਦੇ ਹਨ।','ਅੰਤ ਵਿੱਚ ਨਾਨਕ ਨੂੰ ਸੰਬੋਧਨ ਕਰ ਕੇ ਗੁਰੂ ਦੇ ਅਤੁੱਟ ਪ੍ਰੇਮ ਰਾਹੀਂ ਨਾਮ ਸੰਭਾਲਣ ਲਈ ਕਿਹਾ ਹੈ।'));

para('ES9',0,'simple','en',['S6'],rep('and brings peace.','and brings spiritual joy.'));
para('ES9',0,'simple','pa',['S6'],rep('ਸੁਖ ਦਿੰਦਾ ਹੈ।','ਆਤਮਕ ਆਨੰਦ ਦਿੰਦਾ ਹੈ।'));
para('ES9',0,'detailed','en',['S6'],rep('Peace comes through Naam','Spiritual joy comes through Naam'));
para('ES9',0,'detailed','pa',['S6'],rep('ਨਾਮ ਰਾਹੀਂ ਸੁਖ ਮਿਲਦਾ','ਨਾਮ ਰਾਹੀਂ ਆਤਮਕ ਆਨੰਦ ਮਿਲਦਾ'));
para('ES9',0,'deep','pa',['S7'],rep('ਸੰਵਾਰਿਆ ਜੀਵਨ ਜਾ ਰਿਹਾ ਹੈ','ਜੀਵਨ ਦੀ ਖੇਤੀ ਕੀਤੀ ਜਾ ਰਹੀ ਹੈ'));
para('ES9',1,'simple','en',['P8'],rep('remain spiritually awake and remember Hari. Guard the crop of your life','stay alert against the assaults of vice and remember Hari. Protect the crop of your spiritual life'));
para('ES9',1,'simple','pa',['P8'],rep('ਆਤਮਕ ਤੌਰ ਤੇ ਸੁਚੇਤ ਰਹਿ ਅਤੇ ਹਰਿ ਨੂੰ ਯਾਦ ਕਰ। ਸਮਾਂ ਹੁੰਦਿਆਂ ਜੀਵਨ ਦੀ ਖੇਤੀ ਸੰਭਾਲ।','ਵਿਕਾਰਾਂ ਦੇ ਹੱਲਿਆਂ ਤੋਂ ਸੁਚੇਤ ਰਹਿ ਅਤੇ ਹਰਿ ਨੂੰ ਯਾਦ ਕਰ। ਸਮਾਂ ਹੁੰਦਿਆਂ ਆਤਮਕ ਜੀਵਨ ਦੀ ਖੇਤੀ ਇਨ੍ਹਾਂ ਤੋਂ ਬਚਾ।'));
para('ES9',1,'detailed','en',['P8'],rep('vigilance over one’s spiritual life.','vigilance against Maya’s assaults on one’s spiritual life.'));
para('ES9',1,'detailed','pa',['P8'],rep('ਆਤਮਕ ਜੀਵਨ ਲਈ ਯਾਦ ਅਤੇ ਸੁਚੇਤਤਾ ਦਾ ਸੱਦਾ ਹੈ।','ਪ੍ਰਭੂ ਦੀ ਯਾਦ ਅਤੇ ਆਤਮਕ ਜੀਵਨ ਨੂੰ ਮਾਇਆ ਦੇ ਹੱਲਿਆਂ ਤੋਂ ਬਚਾਉਣ ਲਈ ਸੁਚੇਤਤਾ ਦਾ ਸੱਦਾ ਹੈ।'));
para('ES9',1,'deep','en',['S3'],rep('gives the future-tense crane a temporal role','places the approaching crane in the field of one’s lifespan'));
para('ES9',1,'deep','pa',['S3'],rep('ਭਵਿੱਖ ਵਿੱਚ ਆਉਂਦੀ ਕੂੰਜ ਨੂੰ ਸਮੇਂ ਦਾ ਭਾਵ ਦਿੰਦੀ ਹੈ','ਆਉਣ ਵਾਲੀ ਕੂੰਜ ਨੂੰ ਮਨੁੱਖ ਦੀ ਉਮਰ ਦੇ ਖੇਤ ਵਿੱਚ ਰੱਖਦੀ ਹੈ'));
para('ES9',2,'simple','en',['P6','P7'],rep('Reverent, loving devotion settles','Day-and-night devotion in reverence and love settles'));
para('ES9',2,'simple','en',['P7'],rep('the pure, abundant Lord.','the pure Lord, the treasure of virtues.'));
para('ES9',2,'simple','pa',['P6','P7'],rep('ਅਦਬ ਅਤੇ ਪ੍ਰੇਮ ਵਾਲੀ ਭਗਤੀ','ਅਦਬ ਅਤੇ ਪ੍ਰੇਮ ਵਿੱਚ ਦਿਨ ਰਾਤ ਦੀ ਭਗਤੀ'));
para('ES9',2,'simple','pa',['P7'],rep('ਨਿਰਮਲ, ਗੁਣਾਂ ਭਰੇ ਮਾਲਕ ਨਾਲ ਜੋੜਦਾ ਹੈ।','ਨਿਰਮਲ ਮਾਲਕ ਨਾਲ ਜੋੜਦਾ ਹੈ, ਜੋ ਗੁਣਾਂ ਦਾ ਖ਼ਜ਼ਾਨਾ ਹੈ।'));
para('ES9',2,'detailed','en',['P5','P6','P7'],()=> 'Those who practise devotion day and night in reverence and love find the mind’s desires fulfilled. Following Sahib Singh, this means that craving settles, rather than that every requested object arrives. Through the Shabad they see the Divine pervading everywhere and ever present, watching over all beings. The mind remains colored by the True Shabad; wandering departs, and the pure, enduring Lord, the treasure of virtues, is found.');
para('ES9',2,'detailed','pa',['P5','P6','P7'],()=> 'ਅਦਬ ਅਤੇ ਪ੍ਰੇਮ ਵਿੱਚ ਦਿਨ ਰਾਤ ਭਗਤੀ ਕਰਨ ਵਾਲਿਆਂ ਦੇ ਮਨ ਦੀਆਂ ਇੱਛਾਵਾਂ ਤ੍ਰਿਪਤ ਹੁੰਦੀਆਂ ਹਨ। ਸਾਹਿਬ ਸਿੰਘ ਅਨੁਸਾਰ ਇਸ ਦਾ ਭਾਵ ਕਾਮਨਾ ਦਾ ਠਹਿਰਨਾ ਹੈ, ਹਰ ਮੰਗੀ ਵਸਤੂ ਮਿਲਣ ਦਾ ਵਾਅਦਾ ਨਹੀਂ। ਸ਼ਬਦ ਰਾਹੀਂ ਉਨ੍ਹਾਂ ਨੂੰ ਪ੍ਰਭੂ ਹਰ ਥਾਂ ਵਿਆਪਕ ਅਤੇ ਸਦਾ ਹਾਜ਼ਰ ਰਹਿ ਕੇ ਸਾਰੇ ਜੀਵਾਂ ਦੀ ਸੰਭਾਲ ਕਰਦਾ ਦਿੱਸਦਾ ਹੈ। ਮਨ ਸੱਚੇ ਸ਼ਬਦ ਦੇ ਰੰਗ ਵਿੱਚ ਟਿਕਦਾ ਹੈ, ਭਟਕਣਾ ਜਾਂਦੀ ਹੈ ਅਤੇ ਨਿਰਮਲ, ਸਦਾ-ਥਿਰ ਮਾਲਕ ਨਾਲ ਮਿਲਾਪ ਹੁੰਦਾ ਹੈ, ਜੋ ਗੁਣਾਂ ਦਾ ਖ਼ਜ਼ਾਨਾ ਹੈ।');
para('ES9',4,'simple','en',['P16'],rep('The Divine acts throughout everything','The Divine alone is able to do everything'));
para('ES9',4,'simple','pa',['P16'],rep('ਸਭ ਕੁਝ ਕਰਨ ਵਾਲਾ ਪ੍ਰਭੂ ਆਪ ਹੈ','ਪ੍ਰਭੂ ਆਪ ਹੀ ਸਭ ਕੁਝ ਕਰਨ ਦੇ ਸਮਰੱਥ ਹੈ'));
para('ES9',4,'detailed','en',['P9'],rep('who stand true at the True One’s door','who stand vindicated at the True One’s door'));
para('ES9',4,'detailed','pa',['P9'],rep('ਸੱਚੇ ਦੇ ਦਰ ਤੇ ਸੱਚੇ ਠਹਿਰਨ ਵਾਲਿਆਂ','ਸਦਾ-ਥਿਰ ਪ੍ਰਭੂ ਦੇ ਦਰ ਤੇ ਸੁਰਖ਼ਰੂ ਹੋਣ ਵਾਲਿਆਂ'));

para('YW5',0,'simple','en',['M2','P10','P13'],()=> 'If we keep waiting to fix a special time for devotion, it happens at no time. Constant remembrance makes devotees like the enduring One and brings lasting honor. If not even one breath passes without remembrance, mind and body become peaceful in union with the True One.');
para('YW5',0,'simple','pa',['M2','P10','P13'],()=> 'ਜੇ ਭਗਤੀ ਲਈ ਖ਼ਾਸ ਵੇਲਾ ਮਿਥਣ ਦਾ ਹੀ ਵਿਚਾਰ ਕਰਦੇ ਰਹੀਏ, ਤਾਂ ਭਗਤੀ ਕਿਸੇ ਵੇਲੇ ਨਹੀਂ ਹੁੰਦੀ। ਹਰ ਵੇਲੇ ਨਾਮ ਵਿੱਚ ਰੰਗੇ ਰਹਿਣ ਨਾਲ ਮਨੁੱਖ ਸਦਾ-ਥਿਰ ਪ੍ਰਭੂ ਦਾ ਰੂਪ ਹੋ ਜਾਂਦੇ ਹਨ ਅਤੇ ਟਿਕਾਊ ਸੋਭਾ ਮਿਲਦੀ ਹੈ। ਜੇ ਇੱਕ ਸਾਹ ਵੀ ਯਾਦ ਤੋਂ ਖ਼ਾਲੀ ਨਾ ਲੰਘੇ, ਤਾਂ ਸਦਾ-ਥਿਰ ਪ੍ਰਭੂ ਨਾਲ ਜੁੜਿਆਂ ਮਨ ਅਤੇ ਤਨ ਸ਼ਾਂਤ ਹੁੰਦੇ ਹਨ।');
para('YW5',0,'detailed','en',['M2','P10','P13'],()=> 'The Mahalla 3 heading introduces a question about time. Sahib Singh explains its force: if we keep considering a special time for devotion, devotion occurs at no time. Constant immersion in Naam makes devotees like the enduring Divine and gives enduring honor. Forgetting the Beloved even momentarily challenges the quality of devotion being claimed. If not a single breath is empty of remembrance, mind and body become peaceful through union with the True One.');
para('YW5',0,'detailed','pa',['M2','P10','P13'],()=> 'ਮਹਲਾ ੩ ਦਾ ਸਿਰਲੇਖ ਵੇਲੇ ਬਾਰੇ ਸਵਾਲ ਵਾਲਾ ਬੰਦ ਸ਼ੁਰੂ ਕਰਦਾ ਹੈ। ਸਾਹਿਬ ਸਿੰਘ ਇਸ ਦਾ ਭਾਵ ਖੋਲ੍ਹਦੇ ਹਨ: ਜੇ ਭਗਤੀ ਲਈ ਕੋਈ ਖ਼ਾਸ ਸਮਾਂ ਨਿਯਤ ਕਰਨ ਦਾ ਹੀ ਵਿਚਾਰ ਕਰਦੇ ਰਹੀਏ, ਤਾਂ ਕਿਸੇ ਵੇਲੇ ਵੀ ਭਗਤੀ ਨਹੀਂ ਹੁੰਦੀ। ਨਾਮ ਵਿੱਚ ਹਰ ਵੇਲੇ ਰੰਗੇ ਰਹਿਣ ਨਾਲ ਮਨੁੱਖ ਸਦਾ-ਥਿਰ ਪ੍ਰਭੂ ਦਾ ਰੂਪ ਹੋ ਜਾਂਦੇ ਹਨ ਅਤੇ ਸਦਾ ਰਹਿਣ ਵਾਲੀ ਸੋਭਾ ਮਿਲਦੀ ਹੈ। ਪਿਆਰੇ ਨੂੰ ਖਿਨ ਭਰ ਭੁੱਲਣਾ ਵੀ ਦਾਅਵਾ ਕੀਤੀ ਭਗਤੀ ਦੀ ਪਰਖ ਕਰਦਾ ਹੈ। ਜੇ ਇੱਕ ਸਾਹ ਵੀ ਯਾਦ ਤੋਂ ਖ਼ਾਲੀ ਨਾ ਜਾਵੇ, ਤਾਂ ਸਦਾ-ਥਿਰ ਪ੍ਰਭੂ ਨਾਲ ਜੁੜਿਆਂ ਮਨ ਅਤੇ ਤਨ ਸ਼ਾਂਤ ਹੁੰਦੇ ਹਨ।');
para('YW5',0,'deep','en',['M2','P10','P13'],()=> 'The question about finding a time and the question about momentary forgetting test the same continuity of remembrance. Sahib Singh resolves the first with its pointed consequence: devotion deferred to the fixing of a special time occurs at no time. His reading of ਸਚੇ ਸਚੀ ਸੋਇ holds two results together—the devotees take on the Eternal’s likeness and receive enduring honor. The breath condition then brings continuity down to a single moment. It describes remembrance of the Beloved, without specifying a breathing technique.');
para('YW5',0,'deep','pa',['M2','P10','P13'],()=> 'ਵੇਲਾ ਲੱਭਣ ਦਾ ਸਵਾਲ ਅਤੇ ਖਿਨ ਭਰ ਵਿਸਰਨ ਦਾ ਸਵਾਲ ਯਾਦ ਦੀ ਇੱਕੋ ਲਗਾਤਾਰਤਾ ਨੂੰ ਪਰਖਦੇ ਹਨ। ਸਾਹਿਬ ਸਿੰਘ ਪਹਿਲੇ ਸਵਾਲ ਦਾ ਤਿੱਖਾ ਨਤੀਜਾ ਦੱਸਦੇ ਹਨ: ਖ਼ਾਸ ਵੇਲਾ ਮਿਥਣ ਵਿੱਚ ਟਾਲੀ ਭਗਤੀ ਕਿਸੇ ਵੇਲੇ ਨਹੀਂ ਹੁੰਦੀ। ਸਚੇ ਸਚੀ ਸੋਇ ਦੀ ਉਨ੍ਹਾਂ ਦੀ ਪੜ੍ਹਤ ਦੋ ਫਲ ਇਕੱਠੇ ਰੱਖਦੀ ਹੈ: ਮਨੁੱਖ ਸਦਾ-ਥਿਰ ਪ੍ਰਭੂ ਦਾ ਰੂਪ ਹੋ ਜਾਂਦੇ ਹਨ ਅਤੇ ਸਦਾ ਰਹਿਣ ਵਾਲੀ ਸੋਭਾ ਮਿਲਦੀ ਹੈ। ਸਾਹ ਵਾਲੀ ਸ਼ਰਤ ਫਿਰ ਲਗਾਤਾਰਤਾ ਨੂੰ ਇੱਕ ਪਲ ਤੱਕ ਲਿਆਉਂਦੀ ਹੈ। ਵਿਸ਼ਾ ਪਿਆਰੇ ਪ੍ਰਭੂ ਦੀ ਯਾਦ ਹੈ; ਸਾਹ ਲੈਣ ਦੀ ਕੋਈ ਤਕਨੀਕ ਨਹੀਂ ਦੱਸੀ।');
para('YW5',2,'simple','en',['P12'],rep('Cultivate life in spiritual steadiness, sowing the enduring Name. This harvest satisfies the restless mind.','If the field of spiritual life is sown in steadiness with the enduring Name as seed, an abundant harvest grows and satisfies the restless mind.'));
para('YW5',2,'simple','pa',['P12'],rep('ਆਤਮਕ ਟਿਕਾਅ ਵਿੱਚ ਜੀਵਨ ਦੀ ਖੇਤੀ ਕਰ ਅਤੇ ਸਦਾ-ਥਿਰ ਨਾਮ ਦਾ ਬੀਜ ਪਾ। ਇਹ ਫ਼ਸਲ ਬੇਚੈਨ ਮਨ ਨੂੰ ਰਜਾਉਂਦੀ ਹੈ।','ਜੇ ਆਤਮਕ ਟਿਕਾਅ ਵਿੱਚ ਨਾਮ ਦਾ ਬੀਜ ਪਾ ਕੇ ਜੀਵਨ ਦੀ ਖੇਤੀ ਬੀਜੀਏ, ਤਾਂ ਭਰਵੀਂ ਫ਼ਸਲ ਉੱਗਦੀ ਅਤੇ ਬੇਚੈਨ ਮਨ ਰੱਜਦਾ ਹੈ।'));
para('YW5',3,'simple','en',['M1'],rep('Praise of the True One gains lasting recognition.','Those who proclaim the True Name to others gain enduring honor.'));
para('YW5',3,'simple','pa',['M1','S7'],rep('ਸਦਾ-ਥਿਰ ਪ੍ਰਭੂ ਦੀ ਸਿਫ਼ਤਿ ਟਿਕਾਊ ਸੋਭਾ ਪਾਂਦੀ ਹੈ। ਪ੍ਰਭੂ ਆਪਣੇ ਨਾਲ ਜੋੜਦਾ ਹੈ ਤਾਂ ਹਉਮੈ ਅਤੇ ਮੇਰਾਪਣ ਮੁੱਕਦੇ','ਪ੍ਰਭੂ ਦਾ ਨਾਮ ਹੋਰਨਾਂ ਨੂੰ ਸੁਣਾਉਣ ਵਾਲਿਆਂ ਦੀ ਸੋਭਾ ਸਦਾ ਲਈ ਕਾਇਮ ਹੁੰਦੀ ਹੈ। ਪ੍ਰਭੂ ਆਪਣੇ ਨਾਲ ਜੋੜਦਾ ਹੈ ਤਾਂ ਹਉਮੈ ਅਤੇ ਅਪਣੱਤ ਮੁੱਕਦੇ'));
para('YW5',3,'detailed','en',['M1'],rep('Proclaiming the True One, such utterance becomes renowned across the four ages in the commentary’s reading.','In Sahib Singh’s reading, those who continually proclaim the True Name to others receive renown that endures for all time.'));
para('YW5',3,'detailed','pa',['M1','S7'],rep('ਟੀਕੇ ਦੀ ਪੜ੍ਹਤ ਵਿੱਚ ਸਦਾ-ਥਿਰ ਪ੍ਰਭੂ ਨੂੰ ਸੁਣਾਉਂਦੀ ਬਾਣੀ ਦੀ ਸੋਭਾ ਚੌਹਾਂ ਜੁਗਾਂ ਵਿੱਚ ਪ੍ਰਗਟ ਹੁੰਦੀ ਹੈ। ਹਉਮੈ ਅਤੇ ਮੇਰਾਪਣ ਮੁੱਕਦੇ','ਸਾਹਿਬ ਸਿੰਘ ਦੀ ਪੜ੍ਹਤ ਵਿੱਚ ਸਦਾ-ਥਿਰ ਪ੍ਰਭੂ ਦਾ ਨਾਮ ਹੋਰਨਾਂ ਨੂੰ ਸੁਣਾਉਣ ਵਾਲੇ ਮਨੁੱਖਾਂ ਦੀ ਸੋਭਾ ਸਦਾ ਲਈ ਕਾਇਮ ਹੁੰਦੀ ਹੈ। ਹਉਮੈ ਅਤੇ ਅਪਣੱਤ ਮੁੱਕਦੇ'));
para('YW5',3,'deep','en',['M1'],rep('Sahib Singh reads ਵਜੀ through renown becoming manifest.','Sahib Singh reads ਵਜੀ through renown becoming manifest: it is the renown of those who proclaim Naam, established for all time.'));
para('YW5',3,'deep','pa',['M1','S7'],rep('ਸਾਹਿਬ ਸਿੰਘ ਵਜੀ ਨੂੰ ਸੋਭਾ ਪ੍ਰਗਟ ਹੋਣ ਰਾਹੀਂ ਸਮਝਾਉਂਦੇ ਹਨ।','ਸਾਹਿਬ ਸਿੰਘ ਵਜੀ ਨੂੰ ਸੋਭਾ ਪ੍ਰਗਟ ਹੋਣ ਰਾਹੀਂ ਸਮਝਾਉਂਦੇ ਹਨ: ਇਹ ਨਾਮ ਸੁਣਾਉਣ ਵਾਲੇ ਮਨੁੱਖਾਂ ਦੀ ਸਦਾ ਲਈ ਕਾਇਮ ਹੋਈ ਸੋਭਾ ਹੈ।'));
para('YW5',3,'deep','pa',['S7'],rep('ਮੇਰਾਪਣ','ਅਪਣੱਤ'));
para('YW5',4,'simple','en',['P20'],rep('Nanak locates union in the Shabad and continued immersion in Naam.','The closing address to Nanak describes union through the Shabad and continued immersion in Naam.'));
para('YW5',4,'simple','pa',['P20'],rep('ਨਾਨਕ ਮਿਲਾਪ ਨੂੰ ਸ਼ਬਦ ਅਤੇ ਨਾਮ ਵਿੱਚ ਲੀਨ ਰਹਿਣ ਨਾਲ ਜੋੜਦੇ ਹਨ।','ਅੰਤ ਵਿੱਚ ਨਾਨਕ ਨੂੰ ਸੰਬੋਧਨ ਕਰ ਕੇ ਸ਼ਬਦ ਰਾਹੀਂ ਮਿਲਾਪ ਅਤੇ ਨਾਮ ਵਿੱਚ ਲੀਨ ਰਹਿਣਾ ਦੱਸਿਆ ਹੈ।'));
para('YW5',4,'detailed','en',['P11'],rep('it cannot be obtained without grace.','the Divine himself cannot be met without grace.'));
para('YW5',4,'detailed','pa',['P11'],rep('ਬਖ਼ਸ਼ਸ਼ ਤੋਂ ਬਿਨਾ ਇਹ ਪ੍ਰਾਪਤ ਨਹੀਂ ਹੁੰਦਾ।','ਬਖ਼ਸ਼ਸ਼ ਤੋਂ ਬਿਨਾ ਪ੍ਰਭੂ ਆਪ ਨਹੀਂ ਮਿਲ ਸਕਦਾ।'));
para('YW5',4,'deep','pa',['S7'],rep('ਬੰਦ ਦੀ ਕਰਤਾਰੀ ਭੂਮਿਕਾ ਚੁੱਪਚਾਪ ਆਪਣੀ ਪ੍ਰਾਪਤੀ ਵੱਲ ਨਹੀਂ ਮੁੜਦੀ।','ਇਹ ਸਪਸ਼ਟ ਰਹਿੰਦਾ ਹੈ ਕਿ ਮਿਹਰ ਕਰਨ ਵਾਲਾ ਪ੍ਰਭੂ ਹੈ; ਮਿਲਾਪ ਨੂੰ ਚੁੱਪਚਾਪ ਮਨੁੱਖ ਦੀ ਆਪਣੇ ਜ਼ੋਰ ਦੀ ਪ੍ਰਾਪਤੀ ਨਹੀਂ ਬਣਾ ਦਿੱਤਾ ਜਾਂਦਾ।'));

para('P3F',0,'simple','en',['P14'],s=>s.replaceAll('reverence','awe and reverence'));
para('P3F',0,'simple','pa',['P14'],s=>s.replaceAll('ਅਦਬ','ਡਰ-ਅਦਬ'));
para('P3F',0,'detailed','en',['P14'],rep('reverence is something','awe and reverence are gifts'));
para('P3F',0,'detailed','pa',['P15'],rep('ਸੱਚੀ ਬਾਣੀ, ਮਨ ਵਿੱਚ ਸੱਚ ਅਤੇ ਉਸ ਨਾਲ ਪ੍ਰੇਮ','ਸਿਫ਼ਤਿ-ਸਾਲਾਹ ਦੀ ਬਾਣੀ, ਮਨ ਵਿੱਚ ਸਦਾ-ਥਿਰ ਪ੍ਰਭੂ ਦਾ ਵੱਸਣਾ ਅਤੇ ਉਸ ਨਾਲ ਪ੍ਰੇਮ'));
para('P3F',0,'deep','en',['P14','P15'],rep('received reverence to a life in which speech, inward awareness and love converge.','received awe and reverence to a life in which praise-Bani, the True One dwelling within, and love converge.'));
para('P3F',0,'deep','pa',['P14','P15'],s=>s.replace('ਅਦਬ ਦੀ ਦਾਤ','ਡਰ-ਅਦਬ ਦੀ ਦਾਤ').replace('ਮਿਲੇ ਅਦਬ ਤੋਂ ਉਸ ਜੀਵਨ ਵੱਲ ਜਾਂਦਾ ਹੈ ਜਿਸ ਵਿੱਚ ਬਾਣੀ, ਅੰਦਰਲਾ ਬੋਧ ਅਤੇ ਪ੍ਰੇਮ ਇਕੱਠੇ ਹਨ।','ਮਿਲੇ ਡਰ-ਅਦਬ ਤੋਂ ਉਸ ਜੀਵਨ ਵੱਲ ਜਾਂਦਾ ਹੈ ਜਿਸ ਵਿੱਚ ਸਿਫ਼ਤਿ-ਸਾਲਾਹ ਦੀ ਬਾਣੀ, ਅੰਦਰ ਵੱਸਦਾ ਸਦਾ-ਥਿਰ ਪ੍ਰਭੂ ਅਤੇ ਪ੍ਰੇਮ ਇਕੱਠੇ ਹਨ।'));
edit('P3F','/wordNotes/0/meaning/en',['P14'],rep('reverence','awe and reverence'));
edit('P3F','/wordNotes/0/meaning/pa',['P14'],rep('ਅਦਬ','ਡਰ-ਅਦਬ'));
para('P3F',1,'detailed','en',['S4'],rep('beautifying others through the Shabad.','beautifying others by joining them to the Shabad.'));
para('P3F',1,'detailed','pa',['S4'],rep('ਸ਼ਬਦ ਰਾਹੀਂ ਹੋਰਨਾਂ ਨੂੰ ਸਵਾਰਨ','ਹੋਰਨਾਂ ਨੂੰ ਸ਼ਬਦ ਵਿੱਚ ਜੋੜ ਕੇ ਸਵਾਰਨ'));
para('P3F',2,'deep','pa',['S7'],rep('ਕਰਤਾਰੀ ਰੂਪ ਵੀ ਅਹਿਮ ਹਨ:','ਕਿਰਿਆਵਾਂ ਵਿੱਚ ਕਰਤਾ ਕੌਣ ਹੈ, ਇਹ ਵੀ ਅਹਿਮ ਹੈ:'));
para('P3F',4,'detailed','en',['P20','S5'],rep('everything.','everything we do, say or think.'));
para('P3F',4,'detailed','en',['P20'],rep('Nanak closes with the dependence of vision itself:','The closing address to Nanak describes the dependence of vision itself:'));
para('P3F',4,'detailed','pa',['P20','S5'],rep('ਸਭ ਕੁਝ ਸੁਣਦੇ ਅਤੇ ਵੇਖਦੇ ਪ੍ਰਭੂ','ਸਾਡੀ ਕਰਣੀ, ਬੋਲ ਅਤੇ ਚਿਤਵਨ ਨੂੰ ਸੁਣਦੇ ਅਤੇ ਵੇਖਦੇ ਪ੍ਰਭੂ'));
para('P3F',4,'detailed','pa',['P20'],rep('ਨਾਨਕ ਅੰਤ ਵਿੱਚ ਵੇਖਣ ਦੀ ਸਮਰੱਥਾ ਦਾ ਆਸਰਾ ਦੱਸਦੇ ਹਨ:','ਅੰਤ ਵਿੱਚ ਨਾਨਕ ਨੂੰ ਸੰਬੋਧਨ ਕਰ ਕੇ ਵੇਖਣ ਦੀ ਸਮਰੱਥਾ ਦਾ ਆਸਰਾ ਦੱਸਿਆ ਹੈ:'));

// Final checks and evidence are intentionally separate from historical authoring receipts.
const findings=[
 ['M1','ACCEPTED','Corrected the bearer of enduring renown to the people who proclaim Naam; aligned all three depths in both languages.'],
 ['M2','ACCEPTED','Restored becoming like the Eternal alongside enduring honor in YW5 and the related BQ8 passage. No bodily transformation or additional metaphysical conclusion is asserted.'],
 ['P1','ACCEPTED','Named remembrance as the enduring work in the selected reading.'],
 ['P2','ACCEPTED','Restored all affairs; the existing Deep paragraph limits unsupported promises of specific worldly outcomes.'],
 ['P3','ACCEPTED','Named spiritual death explicitly in Detailed.'],
 ['P4','AMENDED','Clarified people’s arrogant turning away from the Guru. Accepted source precision without adopting a claim that the original draft assigned a curse to the Guru or that this single commentary excludes every possible reading.'],
 ['P5','ACCEPTED','Named the Divine as seen pervading everywhere through the Shabad.'],
 ['P6','ACCEPTED','Restored fulfillment/settling of desires as a consequence of day-and-night devotion in reverence and love.'],
 ['P7','AMENDED','Selected treasure of virtues to match Sahib Singh’s gloss; the earlier literal wording is not independently declared doctrinally false.'],
 ['P8','ACCEPTED','Specified guarding spiritual life against Maya and vice.'],
 ['P9','AMENDED','Used vindicated/surkhru to make the selected commentary explicit.'],
 ['P10','ACCEPTED','Restored the no-breath-empty condition before peace of mind and body.'],
 ['P11','ACCEPTED','Disambiguated the Divine himself as the one not met without grace.'],
 ['P12','AMENDED','Selected the commentary’s conditional form for clarity; did not claim that the hortative surface wording can never carry an exhortation.'],
 ['P13','ACCEPTED','Stated the source’s pointed no-time consequence and removed the unsupported scheduling caveat.'],
 ['P14','AMENDED','Used awe and reverence / ਡਰ-ਅਦਬ in the opening and word note to retain both components of the selected gloss.'],
 ['P15','ACCEPTED','Clarified praise-Bani and the True One within, rather than merely personal speech or abstract truth.'],
 ['P16','AMENDED','Adopted the source’s explicit capacity wording: the Divine alone is able to do everything. Rejected the reviewer’s unsupported inference that the prior wording necessarily implies a pantheistic doctrine; no such doctrinal diagnosis is entered into the lesson.'],
 ['P17','ACCEPTED','Changed court to sovereign in the local stanza; the later court reference remains accurate.'],
 ['P18','ACCEPTED','Restored release from restless attachment rather than only a reduction, with EN/PA alignment.'],
 ['P19','AMENDED','Made the plural subjects and loss of spiritual capital explicit. Singular generic paraphrase was not itself treated as a doctrinal error.'],
 ['P20','AMENDED','Used the closing address to Nanak where the selected commentary reads a vocative; removed the added mind in the BQ8 Simple clause. No universal rule about poetic signatures is inferred.'],
 ['S1','NOT_ADOPTED','The current note already attributes the selected compound reading to the source actually inspected. Bhai Gurdas 26.8 was not independently inspected for this cohort, so no new corroboration is claimed.'],
 ['S2','DEFERRED_OPTIONAL','Reinspection shows the online footnote contrasts ਚਾਰਿ and ਚਾਰ but then prints ਚਾਰਿ in both its beauty example and its gloss. The reviewer’s simplified contrast is not added as an established lexical rule from this internally inconsistent typography. The correct four-ages note remains.'],
 ['S3','ACCEPTED','Added the field of one’s lifespan in Deep.'],
 ['S4','ACCEPTED','Specified beautifying by joining people to the Shabad.'],
 ['S5','ACCEPTED','Included deeds, words and thoughts in the closing Detailed explanation.'],
 ['S6','AMENDED','Selected spiritual joy to match the source gloss without declaring peace an intrinsically false translation.'],
 ['S7','AMENDED','Fixed the broken Punjabi farming word order; simplified grammatical agency language; selected ਅਪਣੱਤ and standardized ਜਿਉਂਦਿਆਂ in explanatory prose only. The spelling choice is editorial, not a claim of independent lexical certification. Original text is unchanged.'],
 ['S8','NOT_ADOPTED','Attribution remains wherever a specific interpretive choice needs to be visible, including old age and the world-ocean. Level labels do not justify hiding attribution. The report’s broad statement about which groups name Sahib Singh in Simple was not adopted as a fact.'],
 ['S9','AMENDED','The historical receipt and download statuses remain unchanged. This response separately records actual complete source reinspection and explicit inclusive provider orders; retrieval and inspection are different events.']
].map(([id,disposition,reason])=>({id,disposition,reason,edits:[...changes.values()].filter(c=>c.findingIds.includes(id)).map(c=>({groupId:c.id,pointer:c.pointer}))}));
const validations=[];let verifiedTeachingStrings=0;
let manuscript=manuscriptBefore;
for(const change of [...changes.values()].sort((a,b)=>b.before.length-a.before.length)){
 if(!manuscript.includes(change.before))throw Error('Old manuscript passage missing '+change.id+change.pointer);
 manuscript=manuscript.replaceAll(change.before,change.after);
}
for(const id of ids){
 const d=drafts[id],old=JSON.parse(before[id]);
 for(const key of ['identity','original','review','rights','sources'])if(JSON.stringify(d[key])!==JSON.stringify(old[key]))throw Error('Protected object changed '+id+' '+key);
 if(d.publicationAllowed!==false||Object.values(d.review).some(x=>x!=='PENDING'))throw Error('Gate changed');
 const result=await validateDraft(d);if(result.status!=='STRUCTURALLY_VALID_DRAFT_ONLY')throw Error('Validation failed '+id);
 for(const s of d.sections){
  for(const lang of ['en','pa'])if(!manuscript.includes(s.title[lang]))throw Error('Missing current title');
  for(const level of ['simple','detailed','deep'])for(const p of s[level])for(const lang of ['en','pa']){if(!manuscript.includes(p.text[lang]))throw Error('Missing current teaching');verifiedTeachingStrings++;}
 }
 for(const n of d.wordNotes)for(const lang of ['en','pa']){if(!manuscript.includes(n.meaning[lang]))throw Error('Missing note');verifiedTeachingStrings++;}
 for(const lang of ['en','pa']){if(!manuscript.includes(d.reflection[lang]))throw Error('Missing reflection');verifiedTeachingStrings++;}
 const raw=JSON.stringify(d,null,2)+'\n';
 validations.push({groupId:id,path:'drafts/sggs/'+id+'.json',beforeSha256:sha(before[id]),afterSha256:sha(raw),bytes:Buffer.byteLength(raw),validation:result});
}
const response={schema:'glp.model-review-author-response.v1',createdAt:new Date().toISOString(),status:'AUTHOR_CORRECTED_FOCUSED_MODEL_RECHECK_PENDING',publicationAllowed:false,inputCommit,reviewInput:'review/claude-sireeraag-53-56-result.json',scope:{providerOrders:{from:53,to:56,inclusive:true},ids,sourceRows:80},sourceReinspection:{completedAt:'2026-11-29T20:57:31.000Z',method:'Root reread the complete extracted text of Darpan0034 (36 lines) and0035 (32 lines) in separate untruncated tool outputs, including original verses, pad arth, arth and footnotes. This followed an earlier truncated attempt which is not counted as complete reinspection.',pages:[34,35],sourceIdentity:'The same directly downloaded, SHA-bound raw HTML and extracted text already recorded in the immutable initial receipt.',independentlyConsultedCommentary:'Sahib Singh only; no direct inspection of Bhai Gurdas26.8 is claimed.'},findings,changes:[...changes.values()],files:validations,manuscript:{path:manuscriptRel,beforeSha256:sha(manuscriptBefore),afterSha256:sha(manuscript),bytes:Buffer.byteLength(manuscript),verifiedTeachingNoteReflectionStrings:verifiedTeachingStrings},integrity:{unchangedOriginalsIdentitySourcesAndRights:true,allFormalGates:'PENDING',historicalAuthoringInputsAndReceiptUnchanged:true,rawClaudeReportPreserved:true},limits:['This is the author response, not a reviewer approval.','Qualified Gurbani, qualified Punjabi and formal editorial gates remain pending.','Optional lexical contrast S2 remains deferred due to online source typography; no manuscript claim depends on it.']};
const pack=['# Siree Raag 53–56: bounded revision pack','','All formal gates PENDING. Publication forbidden. Original and source objects unchanged. Historical receipt binds the first review input; this response binds the current revision.','',JSON.stringify(response,null,2),''].join('\n');
for(const id of ids)await fs.writeFile(path.join(wave,'drafts/sggs/'+id+'.json'),JSON.stringify(drafts[id],null,2)+'\n');
await fs.writeFile(path.join(wave,manuscriptRel),manuscript);
await fs.writeFile(path.join(here,'claude-sireeraag-53-56-author-response.json'),JSON.stringify(response,null,2)+'\n');
await fs.writeFile(path.join(here,'claude-sireeraag-53-56-revision-pack.txt'),pack);
console.log(JSON.stringify({changedStrings:changes.size,findings:findings.length,validated:validations.map(x=>({id:x.groupId,status:x.validation.status})),manuscript:response.manuscript},null,2));
