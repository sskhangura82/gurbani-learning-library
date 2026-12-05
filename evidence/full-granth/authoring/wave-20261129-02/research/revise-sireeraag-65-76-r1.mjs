import {applyRevision} from './apply-bounded-cohort-revision.mjs';
const b='evidence/full-granth/authoring/wave-20261129-02',c='sggs-sireeraag-65-76';
const sourceRechecks=[
 [39,'turn447250554view0','Author-count note immediately preceding N1W on the same webpage 39.'],
 [41,'turn548741983view0','0CJ already-near Lord and speaking voice; 73L feminine soul-bride, foot-washing voice and correctly nasalized flowing/dripping form; BD5 distinct door/heart referents.'],
 [43,'turn836221302view0','GFF supplied Creator referent and the True Guru rescuing the first-person speaker.']
].map(([page,reference,scope])=>({page,reference,scope,url:'https://www.gurugranthdarpan.net/'+String(page).padStart(4,'0')+'.html',inspectedAt:'2026-11-29T21:36:05.000Z',inspection:'AUTHOR_REPORTS_INSPECTED',method:'Targeted primary-passage rechecks from reopened pages; initial receipt preserves the complete earlier readings.'}));
await applyRevision({
 cohort:c,revision:1,scriptPath:b+'/research/revise-sireeraag-65-76-r1.mjs',expectedStrings:474,
 preservedPaths:[b+'/research/'+c+'-receipt.json',b+'/research/sireeraag-65-76-content.mjs',b+'/research/build-sireeraag-65-76.mjs',b+'/review/claude-sireeraag-65-76-findings.md',b+'/review/claude-sireeraag-65-76-result.json'],sourceRechecks,
 findings:[
  {id:'M1',disposition:'ACCEPTED',pages:[39],reason:'N1W English now locates the preceding author-count note on the same webpage, matching the source, Punjabi and reading note.'},
  {id:'M2',disposition:'ACCEPTED',pages:[41],reason:'Corrected the omitted Punjabi nasal mark in 73L stanza 4 Simple to ਚੋਂਦਾ. The initial spelling is retained only inside immutable historical input and exact before/after evidence. Qualified Punjabi review remains required.'},
  {id:'P1',disposition:'ACCEPTED',pages:[41],reason:'0CJ Simple English now says the Guru unites the speaker with the Lord already dwelling near.'},
  {id:'P2',disposition:'ACCEPTED',pages:[41],reason:'BD5 Deep now distinguishes Darpan’s inward-heart referent for the music from the Lord’s door/court in the surrounding uses of ਦਰਿ.'},
  {id:'P3',disposition:'ACCEPTED',pages:[41],reason:'73L Simple uses the unfortunate soul-bride in the singular; Detailed explicitly attributes that referent to Darpan.'},
  {id:'P4',disposition:'BOUNDED_AMENDMENT_NO_GLOBAL_REWRITE',pages:[43],reason:'GFF Simple now uses Lord/ਪ੍ਰਭੂ for the printed ਪ੍ਰਭੁ instead of carrying Creator/ਕਰਤਾਰ from the commentary’s supplied parenthesis. Existing explicit Simple attributions remain where removing them would hide an interpretive choice; placement need not be mechanically uniform.'},
  {id:'P5',disposition:'ACCEPTED',pages:[43],reason:'Recast GFF Detailed Punjabi to identify the drowning speaker as recipient of rescue without the mismatched ਮੈਂ…ਹੈ construction.'},
  {id:'S1',disposition:'ACCEPTED_MINIMAL_STANDARDIZATION',pages:[],reason:'Removed the redundant order prefix from N1W and DPP group titles in both languages, matching the other ten. Provider order remains explicit in every manuscript identity block.'},
  {id:'S2',disposition:'ACCEPTED_AS_VOICE_CONTINUITY',pages:[41],reason:'Aligned the two Punjabi Simple speaking forms in 73L stanza 1 and 0CJ stanza 2 with the already foregrounded soul-bride voice. No grammatical gender is added to the immutable original.'}
 ],
 notes:['This is a bounded author response to the actual first full Claude review. Every finding and optional suggestion has a disposition.','The material orthographic correction is applied to the current canonical draft and manuscript; the exact earlier text remains only as historical input and in the requested before/after evidence.'],
 recheckNotes:['Prioritize M1 and M2, then verify the referents in P1–P3 and agreement in P5. Inspect the bounded P4 and optional title/voice edits for introduced inconsistencies. This model recheck does not replace qualified Punjabi review.'],
 limitations:['No qualified Gurbani, Punjabi or rights review is claimed.','Initial source timestamps and source identity records remain unchanged; the new source rechecks are separately attributed.','Historical scripts reproduce the initial submission, not this revision; the revision pack supplies the current hashes.']
},({change,current})=>{
 const p=(i,l,lang)=>'/sections/'+i+'/'+l+'/0/text/'+lang;
 change('N1W',p(0,'deep','en'),'The preceding webpage’s author-count note','The preceding author-count note on the same webpage',['M1']);
 change('73L',p(4,'simple','pa'),'ਚੋਦਾ ਹੈ','ਚੋਂਦਾ ਹੈ',['M2']);
 change('0CJ',p(2,'simple','en'),'who brings me near the Lord','who unites me with the Lord already dwelling near',['P1']);
 change('BD5',p(3,'deep','en'),'The repeated ਦਰਿ connects access, welcome and renown, making the sustained relation to the Divine the centre of the imagery.','Darpan distinguishes the uses of ਦਰਿ: the music sounds within the devotees’ hearts, while the surrounding references concern access and honour at the Lord’s door. Inward praise and Divine acceptance belong together without making all three locations identical.',['P2']);
 change('BD5',p(3,'deep','pa'),'ਦੁਹਰਾਇਆ ਦਰਿ ਪਹੁੰਚ, ਪ੍ਰਵਾਨਗੀ ਅਤੇ ਵਡਿਆਈ ਨੂੰ ਜੋੜਦਾ ਹੈ; ਚਿੱਤਰਾਂ ਦਾ ਕੇਂਦਰ ਪ੍ਰਭੂ ਨਾਲ ਟਿਕਿਆ ਰਿਸ਼ਤਾ ਹੈ।','ਦਰਪਨ ਦਰਿ ਦੇ ਅਰਥ ਵੱਖ ਰੱਖਦਾ ਹੈ: ਧੁਨ ਭਗਤਾਂ ਦੇ ਹਿਰਦਿਆਂ ਅੰਦਰ ਹੈ, ਜਦਕਿ ਆਲੇ ਦੁਆਲੇ ਦੇ ਹਵਾਲੇ ਪ੍ਰਭੂ ਦੇ ਦਰ ਉੱਤੇ ਪਹੁੰਚ ਅਤੇ ਸੋਭਾ ਦੇ ਹਨ। ਅੰਦਰਲੀ ਸਿਫ਼ਤ ਅਤੇ ਪ੍ਰਭੂ ਦੀ ਪ੍ਰਵਾਨਗੀ ਜੁੜਦੀਆਂ ਹਨ, ਪਰ ਤਿੰਨੇ ਥਾਵਾਂ ਇਕੋ ਨਹੀਂ ਬਣਦੀਆਂ।',['P2']);
 change('73L',p(3,'simple','en'),'the unfortunate do not savour it','the unfortunate soul-bride does not savour it',['P3']);
 change('73L',p(3,'simple','pa'),'ਭਾਗਹੀਣ ਇਸ ਨੂੰ ਨਹੀਂ ਚੱਖਦੇ','ਮੰਦੇ ਭਾਗਾਂ ਵਾਲੀ ਜੀਵ-ਇਸਤਰੀ ਇਸ ਨੂੰ ਨਹੀਂ ਚੱਖਦੀ',['P3']);
 const en=current.get('73L').sections[3].detailed[0].text.en,pa=current.get('73L').sections[3].detailed[0].text.pa;
 change('73L',p(3,'detailed','en'),en,en+' Here Darpan takes ਭਾਗਹੀਣ as the unfortunate soul-bride in the singular.',['P3']);
 change('73L',p(3,'detailed','pa'),pa,pa+' ਇੱਥੇ ਦਰਪਨ ਭਾਗਹੀਣ ਨੂੰ ਇਕਵਚਨ ਵਿਚ ਮੰਦੇ ਭਾਗਾਂ ਵਾਲੀ ਜੀਵ-ਇਸਤਰੀ ਕਰਦਾ ਹੈ।',['P3']);
 change('GFF',p(0,'simple','en'),'The Creator is not remembered','The Lord is not remembered',['P4']);
 change('GFF',p(0,'simple','pa'),'ਕਰਤਾਰ ਚੇਤੇ ਨਹੀਂ ਆਉਂਦਾ','ਪ੍ਰਭੂ ਚੇਤੇ ਨਹੀਂ ਆਉਂਦਾ',['P4']);
 change('GFF',p(4,'detailed','pa'),'ਪਾਤਿਸਾਹਿ ਦੱਸਦਾ ਹੈ ਕਿ ਕੰਮ ਕੌਣ ਕਰਦਾ ਹੈ; ਡੁੱਬਦਾ ਮੈਂ ਉਸ ਕੰਮ ਨੂੰ ਪਾਉਣ ਵਾਲਾ ਜੀਵ ਹੈ।','ਪਾਤਿਸਾਹਿ ਦੱਸਦਾ ਹੈ ਕਿ ਬਚਾਉਣ ਵਾਲਾ ਕੌਣ ਹੈ; ਬੋਲਣ ਵਾਲਾ ਡੁੱਬਦਾ ਜੀਵ ਉਸ ਬਚਾਅ ਨੂੰ ਪਾਉਂਦਾ ਹੈ।',['P5']);
 for(const [id,enPrefix,paPrefix] of [['N1W','Siree Raag 65 — ','ਸਿਰੀਰਾਗੁ ੬੫ — '],['DPP','Siree Raag 66 — ','ਸਿਰੀਰਾਗੁ ੬੬ — ']]){
  change(id,'/title/en',enPrefix,'',['S1']);change(id,'/title/pa',paPrefix,'',['S1']);
 }
 change('73L',p(0,'simple','pa'),'ਉਨ੍ਹਾਂ ਦੀ ਮਦਦ ਲੋਚਦਾ ਮੈਂ','ਉਨ੍ਹਾਂ ਦੀ ਮਦਦ ਲੋਚਦੀ ਮੈਂ',['S2']);
 change('0CJ',p(2,'simple','pa'),'ਮੈਂ ਗੁਰੂ ਦੀ ਸਿਫ਼ਤ ਕਰਦਾ ਨਹੀਂ ਰੱਜਦਾ','ਮੈਂ ਗੁਰੂ ਦੀ ਸਿਫ਼ਤ ਕਰਦੀ ਨਹੀਂ ਰੱਜਦੀ',['S2']);
});
