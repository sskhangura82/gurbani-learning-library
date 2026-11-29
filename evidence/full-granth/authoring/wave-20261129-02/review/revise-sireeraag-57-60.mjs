import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {validateDraft} from '../../../../../tools/full-granth-lesson-intake.mjs';

const here=path.dirname(fileURLToPath(import.meta.url)), wave=path.dirname(here), root=path.resolve(here,'../../../../../');
const base='evidence/full-granth/authoring/wave-20261129-02/';
const inputCommit='bc13656dfc383b344dec7d9f79557878511ca3b9';
const ids=['JVY','67N','DQW','A04'];
const sha=s=>createHash('sha256').update(s).digest('hex');
const before={},drafts={},changes=new Map();
for(const id of ids){
 const rel='drafts/sggs/'+id+'.json';
 before[id]=execFileSync('git',['show',inputCommit+':'+base+rel],{cwd:root,encoding:'utf8'});
 if(await fs.readFile(path.join(wave,rel),'utf8')!==before[id])throw Error('Input changed: '+id);
 drafts[id]=JSON.parse(before[id]);
}
const manuscriptRel='review/sggs-sireeraag-57-60.md';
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

para('DQW',0,'simple','en',['M1'],()=> 'The virtuous soul-bride has found the enduring One after leaving craving and vice. Her mind is colored by the Guru’s Shabad and her tongue by love. None has found the Divine without the True Guru; the self-directed mind’s stain remains until love for the Shabad develops.');
para('DQW',0,'simple','pa',['M1','G1'],()=> 'ਗੁਣਵੰਤੀ ਜੀਵ-ਇਸਤ੍ਰੀ ਨੇ ਤ੍ਰਿਸ਼ਨਾ ਅਤੇ ਵਿਕਾਰ ਛੱਡ ਕੇ ਸਦਾ-ਥਿਰ ਪ੍ਰਭੂ ਪਾਇਆ ਹੈ। ਉਸ ਦਾ ਮਨ ਗੁਰੂ ਦੇ ਸ਼ਬਦ ਵਿੱਚ ਰੰਗਿਆ ਹੈ ਅਤੇ ਉਸ ਦੀ ਜੀਭ ਪ੍ਰੇਮ ਵਿੱਚ ਰੰਗੀ ਹੈ। ਸਤਿਗੁਰੂ ਤੋਂ ਬਿਨਾ ਕਿਸੇ ਨੇ ਪ੍ਰਭੂ ਨਹੀਂ ਪਾਇਆ; ਸ਼ਬਦ ਦਾ ਪਿਆਰ ਬਣਨ ਤੱਕ ਮਨਮੁਖ ਦੀ ਮੈਲ ਰਹਿੰਦੀ ਹੈ।');
para('DQW',0,'detailed','pa',['G2'],rep('ਮਨ ਗੁਰੂ ਦੇ ਸ਼ਬਦ ਅਤੇ ਜੀਭ ਪਿਆਰ ਵਿੱਚ ਰੰਗੀ ਹੈ।','ਮਨ ਗੁਰੂ ਦੇ ਸ਼ਬਦ ਵਿੱਚ ਰੰਗਿਆ ਹੈ ਅਤੇ ਜੀਭ ਪਿਆਰ ਵਿੱਚ ਰੰਗੀ ਹੈ।'));
para('67N',3,'deep','en',['M2'],rep('while the Guru gives the rescued person understanding of that change.','while the Divine gives the rescued person understanding through the Guru.'));
para('67N',3,'deep','pa',['M2'],rep('ਜਦਕਿ ਗੁਰੂ ਰਾਹੀਂ ਬਚੇ ਮਨੁੱਖ ਨੂੰ ਉਸ ਬਦਲਾਅ ਦੀ ਸਮਝ ਮਿਲਦੀ ਹੈ।','ਜਦਕਿ ਪ੍ਰਭੂ ਗੁਰੂ ਰਾਹੀਂ ਬਚੇ ਮਨੁੱਖ ਨੂੰ ਉਸ ਬਦਲਾਅ ਦੀ ਸਮਝ ਦਿੰਦਾ ਹੈ।'));
para('67N',0,'deep','pa',['M3','G4'],rep('ਭਗਤੀ ਪੂਰੇ ਮਨ ਨਾਲ ਜੀਤੀ ਜਾ ਸਕਦੀ ਹੈ','ਭਗਤੀ ਪੂਰੇ ਮਨ ਨਾਲ ਕੀਤੀ ਜਾ ਸਕਦੀ ਹੈ'));
para('JVY',2,'simple','en',['P1','P2'],()=> 'The Divine alone is the Giver of every gift and holds all power; there is no other like that One. Praise through the Shabad brings the Divine into the mind and spiritual joy arises readily. The Giver looks upon all creation with grace and bestows that joy according to his will.');
para('JVY',2,'simple','pa',['P1','P2'],()=> 'ਸਭ ਦਾਤਾਂ ਦੇਣ ਵਾਲਾ ਅਤੇ ਸਾਰੀ ਸਮਰੱਥਾ ਰੱਖਣ ਵਾਲਾ ਪ੍ਰਭੂ ਇਕੱਲਾ ਹੀ ਹੈ; ਉਸ ਵਰਗਾ ਹੋਰ ਕੋਈ ਨਹੀਂ। ਸ਼ਬਦ ਰਾਹੀਂ ਸਲਾਹਿਆਂ ਪ੍ਰਭੂ ਮਨ ਵਿੱਚ ਵੱਸਦਾ ਅਤੇ ਸੁਖੈਨ ਆਤਮਕ ਆਨੰਦ ਹੁੰਦਾ ਹੈ। ਦਾਤਾਰ ਸਾਰੀ ਸ੍ਰਿਸ਼ਟੀ ਨੂੰ ਮਿਹਰ ਦੀ ਨਿਗਾਹ ਨਾਲ ਵੇਖਦਾ ਅਤੇ ਆਪਣੀ ਮਰਜ਼ੀ ਅਨੁਸਾਰ ਇਹ ਆਨੰਦ ਦੇਂਦਾ ਹੈ।');
edit('JVY','/wordNotes/0/meaning/en',['P3'],()=> 'Sahib Singh glosses this as worry. Reckoning expresses the explanatory connection with ego’s restless calculations; it is not an additional gloss attributed to him.');
para('JVY',4,'simple','en',['P4'],rep('praise of the limitless Name.','praise of the Name of the limitless Divine.'));
para('67N',2,'detailed','en',['P5'],rep('exceeds what can readily be expressed.','cannot be described.'));
para('DQW',1,'simple','en',['P6'],rep('You can settle in the inner home, drink life-giving Naam and find a dwelling of peace.','By doing so you dwell in the inner home and drink life-giving Naam; through this you find the abode of peace.'));
para('DQW',1,'detailed','en',['P6'],rep('Dwelling in one’s own inward home follows, together with drinking amrit and gaining the abode of peace.','Following that will, one dwells in the inward home and drinks amrit; through this, the abode of peace is gained.'));
para('DQW',1,'detailed','pa',['P6'],rep('ਇਸ ਨਾਲ ਆਪਣੇ ਅੰਦਰਲੇ ਘਰ ਵਿੱਚ ਟਿਕਣਾ, ਅੰਮ੍ਰਿਤ ਪੀਣਾ ਅਤੇ ਸੁਖ ਦਾ ਮਹਲ ਮਿਲਣਾ ਆਉਂਦੇ ਹਨ।','ਭਾਣੇ ਵਿੱਚ ਤੁਰ ਕੇ ਆਪਣੇ ਅੰਦਰਲੇ ਘਰ ਵਿੱਚ ਟਿਕਣਾ ਅਤੇ ਅੰਮ੍ਰਿਤ ਪੀਣਾ ਹੁੰਦਾ ਹੈ; ਇਸ ਦੀ ਬਰਕਤਿ ਨਾਲ ਸੁਖ ਦਾ ਮਹਲ ਮਿਲਦਾ ਹੈ।'));
para('DQW',1,'deep','en',['P6'],rep('and the peace-abode gathers their result.','and the conditional ਤਾ marks the abode of peace as the resulting gift.'));
para('DQW',1,'deep','pa',['P6'],rep('ਅਤੇ ਸੁਖ ਦਾ ਮਹਲ ਦੋਹਾਂ ਦਾ ਫਲ ਸੰਭਾਲਦਾ ਹੈ।','ਅਤੇ ਤਾ ਵਾਲੀ ਸ਼ਰਤ ਸੁਖ ਦੇ ਮਹਲ ਨੂੰ ਇਸ ਦਾ ਫਲ ਦੱਸਦੀ ਹੈ।'));
para('DQW',2,'simple','en',['P7'],rep('Those who recognize the True One become fully colored by that love.','Those who recognize the True One as present everywhere remain colored in that love.'));
para('DQW',2,'simple','pa',['P7'],rep('ਸਦਾ-ਥਿਰ ਪ੍ਰਭੂ ਨੂੰ ਪਛਾਣਨ ਵਾਲੇ ਉਸ ਪਿਆਰ ਵਿੱਚ ਭਰਪੂਰ ਰੰਗੇ ਹਨ।','ਸਦਾ-ਥਿਰ ਪ੍ਰਭੂ ਨੂੰ ਹਰ ਥਾਂ ਵੱਸਦਾ ਪਛਾਣਨ ਵਾਲੇ ਉਸ ਪਿਆਰ ਵਿੱਚ ਰੰਗੇ ਹਨ।'));
para('DQW',2,'detailed','en',['P7'],rep('Those who recognize the True One are fully immersed in Truth.','Those who recognize the True One as pervading everywhere remain immersed in that One’s love.'));
para('DQW',2,'detailed','pa',['P7'],rep('ਸਦਾ-ਥਿਰ ਪ੍ਰਭੂ ਨੂੰ ਪਛਾਣਨ ਵਾਲੇ ਸੱਚ ਵਿੱਚ ਭਰਪੂਰ ਰੰਗੇ ਹਨ।','ਸਦਾ-ਥਿਰ ਪ੍ਰਭੂ ਨੂੰ ਹਰ ਥਾਂ ਵੱਸਦਾ ਪਛਾਣਨ ਵਾਲੇ ਉਸ ਦੇ ਪ੍ਰੇਮ ਵਿੱਚ ਰੰਗੇ ਹਨ।'));
para('DQW',4,'simple','en',['P9'],rep('The True One becomes both lasting capital and lasting gain.','For those who become like the enduring Divine, Naam is lasting capital and gain, and their honor endures.'));
para('DQW',4,'simple','pa',['P9'],rep('ਸਦਾ-ਥਿਰ ਪ੍ਰਭੂ ਹੀ ਪੂੰਜੀ ਅਤੇ ਟਿਕਾਊ ਖੱਟੀ ਬਣਦਾ ਹੈ।','ਸਦਾ-ਥਿਰ ਪ੍ਰਭੂ ਦਾ ਰੂਪ ਹੋ ਜਾਣ ਵਾਲਿਆਂ ਲਈ ਨਾਮ ਹੀ ਪੂੰਜੀ ਅਤੇ ਟਿਕਾਊ ਖੱਟੀ ਬਣਦਾ ਹੈ ਅਤੇ ਉਨ੍ਹਾਂ ਦੀ ਸੋਭਾ ਸਦਾ ਰਹਿੰਦੀ ਹੈ।'));
para('DQW',4,'detailed','en',['P9'],rep('Truth is the earning and the capital, with enduring honor for the person joined to it.','for the person who becomes like the enduring Divine, Naam is the earning and the capital, and that person receives lasting honor.'));
para('DQW',4,'detailed','pa',['P9'],rep('ਸੱਚ ਹੀ ਕਮਾਈ ਅਤੇ ਸਰਮਾਇਆ ਹੈ ਅਤੇ ਉਸ ਨਾਲ ਜੁੜੇ ਦੀ ਸੋਭਾ ਟਿਕਾਊ ਹੈ।','ਸਦਾ-ਥਿਰ ਪ੍ਰਭੂ ਦਾ ਰੂਪ ਹੋ ਜਾਣ ਵਾਲੇ ਲਈ ਨਾਮ ਹੀ ਕਮਾਈ ਅਤੇ ਸਰਮਾਇਆ ਹੈ ਅਤੇ ਉਸ ਮਨੁੱਖ ਦੀ ਸੋਭਾ ਟਿਕਾਊ ਹੈ।'));
para('DQW',4,'deep','en',['P8'],rep('for the devotional pain developed throughout the shabad.','for the pain she names here, before turning to the Divine Beloved.'));
para('DQW',4,'deep','pa',['P8'],rep('ਸਾਰੇ ਸ਼ਬਦ ਵਿੱਚ ਆਏ ਪ੍ਰੀਤਮ ਤੋਂ ਵਿਛੋੜੇ ਦੇ ਦੁੱਖ ਦਾ ਹੱਲ ਬੋਲਣ ਵਾਲੀ ਕਿੱਥੇ ਲੱਭਦੀ ਰਹੀ।','ਬੋਲਣ ਵਾਲੀ ਇੱਥੇ ਦੱਸੇ ਦੁੱਖ ਦਾ ਹੱਲ ਪ੍ਰਭੂ ਪ੍ਰੀਤਮ ਵੱਲ ਮੁੜਨ ਤੋਂ ਪਹਿਲਾਂ ਕਿੱਥੇ ਲੱਭਦੀ ਰਹੀ।'));
para('A04',0,'detailed','en',['P10'],rep('The merciful Lord himself grants understanding.','When the Lord himself becomes merciful, he himself grants understanding.'));
para('A04',0,'detailed','pa',['P10'],rep('ਦਿਆਲੂ ਪ੍ਰਭੂ ਆਪ ਬੋਧ ਬਖ਼ਸ਼ਦਾ ਹੈ।','ਜਦੋਂ ਪ੍ਰਭੂ ਆਪ ਦਿਆਲ ਹੁੰਦਾ ਹੈ, ਤਦੋਂ ਆਪ ਹੀ ਬੋਧ ਬਖ਼ਸ਼ਦਾ ਹੈ।'));
para('A04',1,'simple','en',['P11'],()=> 'Mind, accept the Guru’s will. Through that acceptance, mind and body become peaceful, and Naam comes to dwell within.');
para('A04',1,'simple','pa',['P11'],()=> 'ਹੇ ਮਨ, ਗੁਰੂ ਦੀ ਰਜ਼ਾ ਮੰਨ। ਰਜ਼ਾ ਮੰਨਣ ਨਾਲ ਮਨ ਅਤੇ ਤਨ ਸ਼ਾਂਤ ਹੁੰਦੇ ਹਨ ਅਤੇ ਨਾਮ ਮਨ ਵਿੱਚ ਆ ਵੱਸਦਾ ਹੈ।');
para('A04',1,'deep','pa',['G3'],rep('ਵਿਆਕਰਨ ਮਨ ਨੂੰ ਦਿੱਤੇ ਹੁਕਮ ਤੋਂ ਉਸ ਬਦਲਾਅ ਵੱਲ ਜਾਂਦੀ ਹੈ','ਵਾਕ ਦੀ ਬਣਤਰ ਮਨ ਨੂੰ ਦਿੱਤੇ ਹੁਕਮ ਤੋਂ ਉਸ ਬਦਲਾਅ ਵੱਲ ਜਾਂਦੀ ਹੈ'));
para('A04',2,'simple','en',['P12'],rep('that care is recognized.','the Creator’s worth is recognized.'));
para('A04',2,'simple','pa',['P12'],rep('ਇਹ ਸੰਭਾਲ ਪਛਾਣੀ ਜਾਂਦੀ ਹੈ।','ਕਰਤਾਰ ਦੀ ਕਦਰ ਪੈਂਦੀ ਹੈ।'));
para('A04',2,'detailed','en',['P12','P16'],rep('Recognition comes through the Guru’s word when the Divine casts his gracious gaze. Such people are beautiful through the Shabad','The Creator’s worth is recognized through the Guru’s word when the Divine casts his gracious gaze. Such people receive honor through the Shabad'));
para('A04',2,'detailed','pa',['P12'],rep('ਗੁਰੂ ਦੇ ਸ਼ਬਦ ਰਾਹੀਂ ਪਛਾਣ ਹੁੰਦੀ ਹੈ।','ਗੁਰੂ ਦੇ ਸ਼ਬਦ ਰਾਹੀਂ ਕਰਤਾਰ ਦੀ ਕਦਰ ਪੈਂਦੀ ਹੈ।'));
para('A04',2,'deep','en',['P12','P13'],rep('the moment it becomes recognized.','the moment the Creator’s worth is recognized.'));
para('A04',2,'deep','en',['P13'],rep('Sahib Singh reads the final joining in connection with the Guru, while the agent-marked ਕਰਤਾਰਿ keeps the Creator as the one who joins.','Sahib Singh explains ਕਰਤਾਰਿ as the Creator being the agent who joins people to the Guru’s feet. His explanation thus preserves both the Creator’s action and the Guru as the locus of this joining.'));
para('A04',2,'deep','pa',['P12','P13'],rep('ਉਸ ਦੀ ਪਛਾਣ ਹੋਣ ਦੇ ਪਲ','ਕਰਤਾਰ ਦੀ ਕਦਰ ਪੈਣ ਦੇ ਪਲ'));
para('A04',2,'deep','pa',['P13'],rep('ਸਾਹਿਬ ਸਿੰਘ ਅੰਤ ਦੇ ਮਿਲਾਉਣ ਨੂੰ ਗੁਰੂ ਨਾਲ ਜੋੜਦੇ ਹਨ, ਜਦਕਿ ਕਰਤਾਰਿ ਵਿੱਚ ਕਰਤਾ ਕਰਤਾਰ ਆਪ ਰਹਿੰਦਾ ਹੈ।','ਸਾਹਿਬ ਸਿੰਘ ਕਰਤਾਰਿ ਨੂੰ ਕਰਤਾਰ ਨੇ ਵਜੋਂ ਖੋਲ੍ਹਦੇ ਹਨ: ਕਰਤਾਰ ਆਪ ਮਨੁੱਖਾਂ ਨੂੰ ਗੁਰੂ ਦੇ ਚਰਨਾਂ ਵਿੱਚ ਜੋੜਦਾ ਹੈ। ਇਸ ਪੜ੍ਹਤ ਵਿੱਚ ਕਰਤਾਰ ਦਾ ਕੰਮ ਅਤੇ ਗੁਰੂ ਦੇ ਚਰਨਾਂ ਵਿੱਚ ਜੋੜ ਦੋਵੇਂ ਕਾਇਮ ਹਨ।'));
para('A04',3,'simple','en',['P14'],rep('cares within Hukam','deliberates within Hukam'));
para('A04',3,'simple','pa',['P14'],rep('ਵੱਸਦਾ ਅਤੇ ਸੰਭਾਲ ਕਰਦਾ ਹੈ।','ਵੱਸਦਾ ਅਤੇ ਆਪਣੇ ਹੁਕਮ ਵਿੱਚ ਵਿਚਾਰ ਕਰਦਾ ਹੈ।'));
para('A04',4,'simple','en',['P15'],rep('and the Guru is praised as the one through whom the Divine is found.','and the speaker asks to keep praising the Guru through whom the Divine is found.'));
para('A04',4,'simple','pa',['P15'],rep('ਅਤੇ ਉਸ ਗੁਰੂ ਨੂੰ ਸਲਾਹਿਆ ਹੈ ਜਿਸ ਰਾਹੀਂ ਪ੍ਰਭੂ ਮਿਲਦਾ ਹੈ।','ਅਤੇ ਬੋਲਣ ਵਾਲਾ ਉਸ ਗੁਰੂ ਨੂੰ ਸਲਾਹੁੰਦਾ ਰਹਿਣ ਦੀ ਅਰਦਾਸ ਕਰਦਾ ਹੈ ਜਿਸ ਰਾਹੀਂ ਪ੍ਰਭੂ ਮਿਲਦਾ ਹੈ।'));
para('DQW',4,'deep','en',['P9'],rep('the same referent, Truth,','the same referent, Naam,'));
para('DQW',4,'deep','pa',['P9'],rep('ਦੋਹਾਂ ਦਾ ਸੰਕੇਤ ਸੱਚ ਵੱਲ ਹੈ','ਦੋਹਾਂ ਦਾ ਸੰਕੇਤ ਨਾਮ ਵੱਲ ਹੈ'));
para('JVY',0,'simple','en',['O4'],rep('The pain of ego and the affliction of coming and going','In Sahib Singh’s reading, the pain of ego and the affliction of coming and going'));
para('JVY',0,'simple','pa',['O4'],rep('ਗੁਰੂ ਤੋਂ ਬਿਨਾ ਹਉਮੈ ਦੀ ਪੀੜ','ਸਾਹਿਬ ਸਿੰਘ ਦੀ ਪੜ੍ਹਤ ਵਿੱਚ ਗੁਰੂ ਤੋਂ ਬਿਨਾ ਹਉਮੈ ਦੀ ਪੀੜ'));

const dispositions=[
 ['M1','ACCEPTED','Restored the virtuous bride as agent, the enduring Divine as object found, the categorical Guru clause and the until-love condition.'],
 ['M2','ACCEPTED','Restored the Divine as giver of understanding through the Guru and aligned Punjabi explicitly.'],
 ['M3','ACCEPTED','Changed the mistaken Punjabi won/lived verb to practising devotion wholeheartedly; no acquisition claim remains.'],
 ['P1','ACCEPTED','Selected the local power/capacity gloss of ਵਰਤਦਾ and restored the sole-Giver clause.'],
 ['P2','ACCEPTED','Specified spiritual joy as the gift; included the gracious gaze over all creation.'],
 ['P3','ACCEPTED','Separated Sahib Singh’s worry gloss from the explanatory connection to reckoning.'],
 ['P4','ACCEPTED','Applied limitlessness to the Divine rather than to Naam in the closing Simple sentence.'],
 ['P5','ACCEPTED','Removed readily and stated the experience cannot be described.'],
 ['P6','ACCEPTED','Restored the resultant peace-abode after inward dwelling and drinking Naam; named ਤਾ at Deep and aligned both languages.'],
 ['P7','ACCEPTED','Selected the cited commentary’s pervasiveness reading rather than leaving an unattributed alternative parse.'],
 ['P8','ACCEPTED','Removed the unmarked narrowing of the pain to separation and aligned EN/PA.'],
 ['P9','ACCEPTED','Restored devotees’ enduring honor, becoming like the Eternal, and Naam as both capital and earning; aligned Deep referent.'],
 ['P10','ACCEPTED','Restored the commentator’s when-then framing for the gift of understanding.'],
 ['P11','ACCEPTED','Made peace of mind/body and indwelling Naam parallel results of accepting the Guru’s will.'],
 ['P12','AMENDED','Specified recognizing the Creator’s worth in all affected depths. The earlier care paraphrase was contextually related but narrower than the chosen source.'],
 ['P13','ACCEPTED','Removed an unintended suggestion of disagreement: the source explicitly names the Creator as agent and Guru’s feet as locus.'],
 ['P14','AMENDED','Used the direct deliberation wording in Simple; retained the explicitly attributed care reading in Detailed.'],
 ['P15','ACCEPTED','Kept the closing praise of the Guru inside the first-person desire/prayer.'],
 ['P16','AMENDED','Aligned EN with the already-correct Punjabi honor/ਸੋਭਾ reading, without declaring the literal beautiful rendering intrinsically false.'],
 ['P17','NOT_ADOPTED','The source locator says even where the pinned source crosses an Ang boundary. This is a conditional cohort-wide explanation, not a claim that every group crosses. Each locator already states the exact page and closing shabad count. No false source boundary is introduced, so historical source objects are retained.'],
 ['G1','ACCEPTED','First unnumbered Punjabi item: split DQW Simple mind/tongue agreement.'],
 ['G2','ACCEPTED','Second unnumbered Punjabi item: split DQW Detailed mind/tongue agreement.'],
 ['G3','ACCEPTED','Third unnumbered Punjabi item: used ਵਾਕ ਦੀ ਬਣਤਰ with matching verb agreement.'],
 ['G4','ACCEPTED','Fourth unnumbered Punjabi item duplicates M3 and is resolved by the same edit.'],
 ['O1','NOT_ADOPTED','First unnumbered optional style item: no broad stylistic rewrite. Existing local interpretive limits remain author framing, not additional scripture or source quotations; qualified editorial assessment remains pending.'],
 ['O2','NOT_ADOPTED','Second optional item: the Sree/Siree spelling difference deliberately reflects the pinned headings; original Gurmukhi is unchanged.'],
 ['O3','NOT_ADOPTED','Third optional item: two versus three Simple sentences is not a content defect; the revised A04 refrain has two complete, parallel clauses.'],
 ['O4','ACCEPTED','Fourth optional item: attributed the birth-and-death reading at Simple as well as Detailed.']
];


const findings=dispositions.map(([id,disposition,reason])=>({id,disposition,reason,edits:[...changes.values()].filter(c=>c.findingIds.includes(id)).map(c=>({groupId:c.id,pointer:c.pointer}))}));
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
const response={schema:'glp.model-review-author-response.v1',createdAt:new Date().toISOString(),status:'AUTHOR_CORRECTED_FOCUSED_MODEL_RECHECK_PENDING',publicationAllowed:false,inputCommit,reviewInput:'review/claude-sireeraag-57-60-result.json',scope:{providerOrders:{from:57,to:60,inclusive:true},ids,sourceRows:72},sourceReinspection:{completedAt:'2026-11-29T21:15:18.000Z',pages:[36,37],method:'Root read both complete cached Darpan text pages in separate untruncated outputs, including verses,padarth,arth and notes, and compared affected current EN/PA canonical passages. Original download identities remain those of the immutable initial receipt.',commentary:'Sahib Singh only'},findingLabels:'M/P labels are Claude’s. G1–G4 label the four originally unnumbered Punjabi items in order; O1–O4 label the originally unnumbered optional items in order.',findings,changes:[...changes.values()],files:validations,manuscript:{path:manuscriptRel,beforeSha256:sha(manuscriptBefore),afterSha256:sha(manuscript),bytes:Buffer.byteLength(manuscript),verifiedTeachingNoteReflectionStrings:verifiedTeachingStrings},integrity:{unchangedOriginalsIdentitySourcesRights:true,allFormalGates:'PENDING',historicalAuthoringInputsAndReceiptUnchanged:true},limits:['Author correction is not approval.','Qualified Gurbani, qualified Punjabi and formal editorial review remain pending.','A separate launch note records a stopped incorrectly scoped request; only the corrected completed first report is used here.']};
for(const id of ids)await fs.writeFile(path.join(wave,'drafts/sggs/'+id+'.json'),JSON.stringify(drafts[id],null,2)+'\n');
await fs.writeFile(path.join(wave,manuscriptRel),manuscript);
await fs.writeFile(path.join(here,'claude-sireeraag-57-60-author-response.json'),JSON.stringify(response,null,2)+'\n');
await fs.writeFile(path.join(here,'claude-sireeraag-57-60-revision-pack.txt'),'# Siree Raag57–60 bounded revision pack\n\nAll formal gates PENDING; publication forbidden. Historical inputs remain unchanged.\n\n'+JSON.stringify(response,null,2)+'\n');
console.log(JSON.stringify({changedStrings:changes.size,findings:findings.length,validated:validations.map(x=>({id:x.groupId,status:x.validation.status})),manuscript:response.manuscript},null,2));
