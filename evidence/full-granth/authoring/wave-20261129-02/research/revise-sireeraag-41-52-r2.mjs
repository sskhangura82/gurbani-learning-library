import {applyRevision} from './apply-bounded-cohort-revision.mjs';
const b='evidence/full-granth/authoring/wave-20261129-02';
const c='sggs-sireeraag-41-52';
const sourceRechecks=[
 [29,'turn517604182view0','RHL stanza 3 Arth: the never-at-all force alongside the two parallel descriptions.'],
 [31,'turn429710094view0','5LB stanza 3 service/tap and supplied basis wording; GXW stanza 3 absolute and stanza 4 locator; 7YR stanza 3 original grammatical feminine forms and commentary subject.'],
 [33,'turn887030393view0','L0F stanza 1 Arth: the person who does not come to the Guru’s refuge.']
].map(([page,reference,scope])=>({page,reference,scope,url:'https://www.gurugranthdarpan.net/'+String(page).padStart(4,'0')+'.html',inspectedAt:'2026-11-29T21:36:05.000Z',inspection:'AUTHOR_REPORTS_INSPECTED',method:'Targeted source-passage recheck from reopened primary pages; complete page reading was already recorded in revision 1.'}));
await applyRevision({
 cohort:c,revision:2,previousRevision:b+'/research/'+c+'-revision-1.json',scriptPath:b+'/research/revise-sireeraag-41-52-r2.mjs',expectedStrings:472,
 preservedPaths:[
  b+'/research/'+c+'-receipt.json',b+'/research/sireeraag-41-52-content.mjs',b+'/research/build-sireeraag-41-52.mjs',
  b+'/research/revise-sireeraag-41-52-r1.mjs',b+'/research/'+c+'-revision-1.json',
  b+'/review/'+c+'-author-response-1.md',b+'/review/'+c+'-recheck-1.md',
  b+'/review/claude-sireeraag-41-52-findings.md',b+'/review/claude-sireeraag-41-52-result.json',
  b+'/review/claude-sireeraag-41-52-focused-findings.md',b+'/review/claude-sireeraag-41-52-focused-result.json'
 ],sourceRechecks,
 findings:[
  {id:'F6.1',disposition:'ACCEPTED',pages:[33],reason:'L0F Simple now says the person does not come to the Guru’s refuge in both languages, avoiding the stronger English refusing.'},
  {id:'F6.2',disposition:'ACCEPTED',pages:[31],reason:'5LB Simple explicitly identifies tap with service. The jat/sat/tap identification remains; Detailed still preserves Darpan’s parenthetical basis wording.'},
  {id:'F6.3',disposition:'ACCEPTED_WITH_GRAMMATICAL_PRECISION',pages:[31],reason:'7YR now refers to grammatically feminine wording and names ਕਰਤੀ and ਫਿਰੀ as verb forms. This avoids calling every listed feminine form a verb, since ਅੰਧੀ is adjectival.'},
  {id:'F6.4',disposition:'ACCEPTED',pages:[29,31],reason:'Restored never/ਕਦੇ ਵੀ in the RHL and GXW Simple statements while preserving their respective subjects and conditions.'},
  {id:'S4-residue',disposition:'CORRECTED_AND_PRIOR_CLAIM_SUPERSEDED',pages:[],reason:'Changed the remaining three oblique ਬੁਲਾਰੇ forms in 1E8,5LB,CQG to ਬੋਲਣ ਵਾਲੇ. Revision 1’s claim covered only the exact ਬੁਲਾਰਾ spelling and overstated completion; this response supersedes that claim.'},
  {id:'S3-locator',disposition:'METADATA_SUPERSEDED',pages:[30,31],locators:[{groupId:'ZVY',page:30,section:'stanza 1 Detailed'},{groupId:'GXW',page:31,section:'stanza 4 Detailed'}],reason:'Corrected the current response to carry both source pages. Historical revision 1’s single page:30 field is preserved as history, not adopted as the current GXW locator.'},
  {id:'M5-qualified',disposition:'QUALIFIED_REVIEW_QUESTION_RETAINED',pages:[31],reason:'The Simple identification and Detailed supplied (ਦਾ ਮੂਲ) distinction remain for qualified Gurbani review. Claude’s acceptance is not treated as doctrinal authority.'}
 ],
 notes:[
  'This bounded response follows the actual focused Claude review, which resolved M1–M5 and P1–P12 and identified the remaining minor points in section 6.',
  'Current S3 source locations: ZVY stanza 1 is Darpan webpage 30; GXW stanza 4 is webpage 31. This supersedes the single-page metadata in the historical R1 finding record.',
  'The R1 register statement was too broad: it replaced exact ਬੁਲਾਰਾ forms but missed three oblique ਬੁਲਾਰੇ forms. Those three are now corrected and the overstatement is explicitly withdrawn.'
 ],recheckNotes:['Check only these bounded changes plus their immediate context. Keep the M5 parenthetical basis question visible for qualified review; no broader theological rewrite is proposed.'],
 limitations:['Author corrections are not independent acceptance.','M5’s level-specific treatment of the commentator’s parenthetical basis wording remains a qualified-review question.','Previous receipts and revision packs retain their historical output hashes.']
},({change})=>{
 const p=(i,l,lang)=>'/sections/'+i+'/'+l+'/0/text/'+lang;
 change('L0F',p(0,'simple','en'),'refusing this guidance wastes human life','a person who does not come to the Guru’s refuge wastes human life',['F6.1']);
 change('L0F',p(0,'simple','pa'),'ਇਸ ਸੇਧ ਤੋਂ ਵਾਂਝਾ ਮਨੁੱਖ ਜੀਵਨ ਵਿਅਰਥ ਗੁਆਉਂਦਾ ਹੈ','ਜੋ ਮਨੁੱਖ ਗੁਰੂ ਦੀ ਸ਼ਰਨ ਨਹੀਂ ਆਉਂਦਾ ਉਹ ਜੀਵਨ ਵਿਅਰਥ ਗੁਆਉਂਦਾ ਹੈ',['F6.1']);
 change('5LB',p(3,'simple','en'),'That service is itself restraint, upright conduct and devoted practice.','That service is itself jat, sat and tap: restraint, upright conduct and service.',['F6.2']);
 change('7YR',p(3,'detailed','en'),'Darpan takes the feminine speaking forms here as humanity at large, caught in possessive attachment, and glosses ਹਉ ਹਉ ਕਰਤੀ in that sense.','Darpan reads the grammatically feminine wording here, including the verb forms ਕਰਤੀ and ਫਿਰੀ, as describing humanity at large, caught in possessive attachment, and glosses ਹਉ ਹਉ ਕਰਤੀ in that sense.',['F6.3']);
 change('7YR',p(3,'detailed','pa'),'ਦਰਪਨ ਇੱਥੇ ਇਸਤਰੀ ਰੂਪਾਂ ਨੂੰ ਮਮਤਾ ਵਿਚ ਫਸੀ ਆਮ ਲੁਕਾਈ ਲਈ ਲੈਂਦਾ ਅਤੇ ਹਉ ਹਉ ਕਰਤੀ ਨੂੰ ਉਸੇ ਅਰਥ ਵਿਚ ਖੋਲ੍ਹਦਾ ਹੈ।','ਦਰਪਨ ਇੱਥੇ ਕਰਤੀ ਅਤੇ ਫਿਰੀ ਵਰਗੇ ਇਸਤਰੀ-ਲਿੰਗ ਦੇ ਕਿਰਿਆ-ਰੂਪਾਂ ਵਾਲੀ ਬੋਲੀ ਨੂੰ ਮਮਤਾ ਵਿਚ ਫਸੀ ਆਮ ਲੁਕਾਈ ਲਈ ਲੈਂਦਾ ਅਤੇ ਹਉ ਹਉ ਕਰਤੀ ਨੂੰ ਉਸੇ ਅਰਥ ਵਿਚ ਖੋਲ੍ਹਦਾ ਹੈ।',['F6.3']);
 change('RHL',p(3,'simple','en'),'Corrupting darkness does not take hold within','Corrupting darkness never takes hold within',['F6.4']);
 change('RHL',p(3,'simple','pa'),'ਅੰਦਰ ਵਿਕਾਰਾਂ ਦੀ ਕਾਲਖ ਪਕੜ ਨਹੀਂ ਪਾਉਂਦੀ','ਅੰਦਰ ਵਿਕਾਰਾਂ ਦੀ ਕਾਲਖ ਕਦੇ ਵੀ ਪਕੜ ਨਹੀਂ ਪਾਉਂਦੀ',['F6.4']);
 change('GXW',p(3,'simple','en'),'does not suffer','never suffers',['F6.4']);
 change('GXW',p(3,'simple','pa'),'ਉਹ ਦੁੱਖ ਨਹੀਂ ਪਾਉਂਦਾ','ਉਹ ਕਦੇ ਵੀ ਦੁੱਖ ਨਹੀਂ ਪਾਉਂਦਾ',['F6.4']);
 for(const [id,i] of [['1E8',2],['5LB',4],['CQG',0]])change(id,p(i,'deep','pa'),'ਬੁਲਾਰੇ','ਬੋਲਣ ਵਾਲੇ',['S4-residue']);
});
