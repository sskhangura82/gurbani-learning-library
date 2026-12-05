// Original bilingual Akal Ustat authoring. Source identities are always generated from pinned groups.
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {authoringTemplate,validateDraft,verifiedGroup} from '../../../../../tools/full-granth-lesson-intake.mjs';
const base=new URL('../',import.meta.url), here=new URL('./',import.meta.url);
const prose=JSON.parse(await fs.readFile(new URL('akal-opening-authored.json',here),'utf8'));
const map=JSON.parse(await fs.readFile(new URL('akal-savaiye-source-comparison.json',here),'utf8'));
const when='2026-11-29T18:22:42.000Z';
const harbansURL='https://gurmatveechar.com/books/Steeks_and_Teekas/Akal.Ustat.Darshan.by.Giani.Harbans.Singh.(GurmatVeechar.com).pdf';
const source=(id,kind,label,url,locator)=>({id,kind,label,url,locator,inspection:'AUTHOR_REPORTS_INSPECTED',inspectedAt:when});
const sources={
 'harbans-au-1-10':source('harbans-au-1-10','COMMENTARY','Giani Harbans Singh, Akal Ustat Darshan: primary Punjabi commentary',harbansURL,'Printed pp.17–25 (PDF pages22–30): invocation, transmission notes, protection declarations and Chaupai1–10. Downloaded PDF rendered and visually read; consulted bounded lexical meanings and heading distinctions, not copied as lesson prose.'),
 'harbans-au-11-20':source('harbans-au-11-20','COMMENTARY','Giani Harbans Singh, Akal Ustat Darshan: primary Punjabi commentary',harbansURL,'Printed pp.25–34 (PDF pages30–39): Kabits1–10, cumulative11–20. Visually inspected all pages; printed p.31 additionally rendered at larger scale to verify ਛਕਵਾਰੀ=ਬਹੁਤ ਕਮਜ਼ੋਰ. Consulted bounded lexical meanings; interpretation choices remain explicit.'),
 'harbans-au-21-30':source('harbans-au-21-30','COMMENTARY','Giani Harbans Singh, Akal Ustat Darshan: primary Punjabi commentary',harbansURL,'Printed pp.34–43 (PDF pages39–48): Savaiye1–10, cumulative21–30. Visually inspected all pages for vocabulary, figures, sequence and reading distinctions. Original educational prose addresses the pinned historical text; modern translation is not reproduced.'),
 'sardara-au-selected':source('sardara-au-selected','COMMENTARY','Sardara Singh, Akal Ustat Steek: selected Punjabi lexical entries','https://gurmatveechar.com/books/Steeks_and_Teekas/Akal.Ustat.Steek.by.Sardara.Singh.(GurmatVeechar.com).pdf','Retrieved text of opening padarth and selected Chhands1–10,14,16–17. Compared Sarab Loh, ਮਹੀਅਲ, Bhavani, ਨਾਰ as water, ਮਯੂਖ as honey, ਪ੍ਰਜੰਕ as couch and ਹਰਮ as a place of practice. OCR is visibly damaged; no source scripture is taken from this extraction.'),
 'narain-au-selected':source('narain-au-selected','COMMENTARY','Pandit Giani Narain Singh, Das Granthi Steek: selected Akal Ustat commentary','https://gurbani-audios-c4abhzghhnccd5gj.z01.azurefd.net/database/vidhia.com/Pandit%20Narain%20Singh/Das-Granthi-Steek-Punjabi-By-Pandit-Giani-Narain-Singh.pdf','Web-accessible text extraction of Akal Ustat Kabits11–20, particularly the padarth ਲਾਖਨ=ਮੱਖਣ at the excerpt labelled printed p.22. Compared this bounded lexical reading; extraction has OCR errors and is not claimed as a full image collation.'),
 'mahan-kosh-chhakvari':source('mahan-kosh-chhakvari','LEXICON','Bhai Kahn Singh Nabha, Mahan Kosh: ਛਕਵਾਰੀ entry, reproduced by Punjabi.com','https://punjabi.com/dictionary/wordmeaning?search=%E0%A8%9B%E0%A8%95%E0%A8%B5%E0%A8%BE%E0%A8%B0%E0%A9%80','Complete displayed ਛਕਵਾਰੀ entry, explicitly attributed to Mahan Kosh. Gives water-sustained, eating, splendour and beautiful-appearance senses and cites this Akal Ustat phrase. This is an online reproduction, not direct inspection of a historical printed edition.'),
 'project-savaiye-context':source('project-savaiye-context','COMMENTARY','Project-owned Tav Prasad Savaiye teaching: unreviewed original educational draft','https://github.com/sskhangura82/gurbani-learning-library/blob/a2add687913ad193774b056f0353951738f7e77c/nitnem/learning/course.complete.json','Existing simple explanations and closeTextNotes for savaiye01–10 were compared with pinned CG2 through all 40 original row pairs. New full-Granth prose is separately authored and expanded; existing draft status is not converted to approval.')
};
const groups=[
 {id:'D6Z',start:1,end:10,form:'Chaupai',formPa:'ਚਉਪਈ',sources:['harbans-au-1-10','sardara-au-selected'],prefix:['invocation','copy-attribution','protection','scribe-note','chaupai-heading'],offset:9,reflection:{en:'How do equal presence in elephant and insect, freedom from family labels, and the final image of refuge fit together?',pa:'ਹਾਥੀ ਅਤੇ ਕੀੜੇ ਵਿੱਚ ਸਮਾਨ ਹਾਜ਼ਰੀ, ਪਰਿਵਾਰਕ ਪਛਾਣ ਤੋਂ ਪਰੇ ਹੋਣਾ ਅਤੇ ਅੰਤ ਦਾ ਆਸਰਾ ਇੱਕ ਦੂਜੇ ਨਾਲ ਕਿਵੇਂ ਜੁੜਦੇ ਹਨ?'}},
 {id:'EXW',start:11,end:20,form:'Kabit',formPa:'ਕਬਿਤ',sources:['harbans-au-11-20','sardara-au-selected','narain-au-selected','mahan-kosh-chhakvari'],prefix:['kabit-heading'],offset:1,reflection:{en:'Choose one contrast in these kabits. How can the recognition of one presence be held together with the poem’s own distinction between good and harmful conduct?',pa:'ਇਨ੍ਹਾਂ ਕਬਿਤਾਂ ਦੀ ਇੱਕ ਵਿਰੋਧੀ ਜੋੜੀ ਚੁਣੋ। ਇੱਕ ਹਾਜ਼ਰੀ ਦੀ ਪਛਾਣ ਨੂੰ ਪਾਠ ਦੇ ਆਪਣੇ ਨੇਕ ਅਤੇ ਹਾਨੀਕਾਰਕ ਕਰਮ ਦੇ ਫ਼ਰਕ ਨਾਲ ਕਿਵੇਂ ਇਕੱਠਾ ਰੱਖਿਆ ਜਾ ਸਕਦਾ ਹੈ?'}},
 {id:'CG2',start:21,end:30,form:'Savaiya',formPa:'ਸਵੱਯਾ',sources:['harbans-au-21-30','project-savaiye-context'],prefix:['savaiye-heading'],offset:1,reflection:{en:'Follow how the section moves from many disciplines and many possessions to grace, one Giver and love. Which source image makes that movement clearest?',pa:'ਲੜੀ ਅਨੇਕ ਸਾਧਨਾਂ ਅਤੇ ਵੱਡੇ ਇਕੱਠ ਤੋਂ ਕਿਰਪਾ, ਇੱਕ ਦਾਤੇ ਅਤੇ ਪ੍ਰੇਮ ਵੱਲ ਕਿਵੇਂ ਆਉਂਦੀ ਹੈ? ਮੂਲ ਦਾ ਕਿਹੜਾ ਚਿੱਤਰ ਇਹ ਚਾਲ ਸਭ ਤੋਂ ਸਪਸ਼ਟ ਕਰਦਾ ਹੈ?'}}
];
const digest=x=>createHash('sha256').update(x).digest('hex');
const results=[];
for(const g of groups){
 const d=await authoringTemplate('dasam',g.id),src=['original',...g.sources];
 d.title={en:`Akal Ustat · Chhands ${g.start}–${g.end}`,pa:`ਅਕਾਲ ਉਸਤਤਿ · ਛੰਦ ${g.start}–${g.end}`};
 d.author.name='ChatGPT · original bilingual passage-specific explanations';d.sources.push(...g.sources.map(s=>sources[s]));
 const make=(id,title,rows,a)=>{
  assert.equal(rows.length,a.detailed.length,'DETAILED_ROW_COUNT_'+id);
  const ids=rows.map(r=>r.id), para=(text,lineIds)=>({text,lineIds,sourceIds:src});
  return{id,title,lineIds:ids,simple:[para(a.simple,ids)],detailed:a.detailed.map((t,i)=>para(t,[ids[i]])),deep:[para(a.deep,ids)]};
 };
 for(const k of g.prefix){const a=prose.prefix[k];d.sections.push(make(k,a.title,a.rows.map(i=>d.original.lines[i]),a));}
 for(let n=g.start;n<=g.end;n++){
  const i=g.offset+(n-g.start)*4,rows=d.original.lines.slice(i,i+4),local=n-g.start+1;
  assert.equal(rows.length,4);
  const finalNumbers=[...rows.at(-1).text.matchAll(/॥([੦-੯]+)॥/gu)].map(m=>Number([...m[1]].map(c=>'੦੧੨੩੪੫੬੭੮੯'.indexOf(c)).join('')));
  // Consecutive number separators share a danda; the terminal number is authoritative.
  const end=rows.at(-1).text.match(/॥([੦-੯]+)॥\s*$/u);
  assert.equal(Number([...end[1]].map(c=>'੦੧੨੩੪੫੬੭੮੯'.indexOf(c)).join('')),n);
  d.sections.push(make('chhand-'+String(n).padStart(3,'0'),{en:`${g.form} ${local} · cumulative ${n}`,pa:`${g.formPa} ${local} · ਲਗਾਤਾਰ ਗਿਣਤੀ ${n}`},rows,prose.chhands[n]));
 }
 d.reflection=g.reflection;
 const verified=await verifiedGroup('dasam',g.id);assert.deepEqual(d.original,verified.unit);assert.deepEqual(d.identity,verified.identity);
 const result=await validateDraft(d),bytes=JSON.stringify(d,null,2)+'\n';
 const path=`drafts/dasam/${g.id}.json`;await fs.writeFile(new URL(path,base),bytes);
 results.push({...result,numberedChhands:10,globalRange:[g.start,g.end],fileSha256:digest(bytes),path:'evidence/full-granth/authoring/wave-20261129/'+path});
}
const receipt={schema:'glp.akal-ustat-opening-research.v1',status:'STRUCTURALLY_VALID_DRAFT_ONLY',publicationAllowed:false,author:'ChatGPT',recordedAt:when,review:{independentEditorial:'PENDING',qualifiedGurbani:'PENDING',qualifiedPunjabi:'PENDING'},scope:'D6Z, EXW and CG2, section VN4R, provider pages11–13: opening notes and cumulative Chhands1–30 of Akal Ustat.',method:'Fresh original bilingual Simple/Detailed/Deep explanations with one Deep close reading per numbered chhand and separate prefix/heading explanations. Each pinned source row receives its own Detailed paragraph. Authoring template and original rows remain unchanged. Existing Nitnem Savaiye was read as draft context and source correspondence checked, but its shorter prose was not admitted or blindly reused.',totals:{groups:3,sourceRows:results.reduce((a,r)=>a+r.sourceRows,0),numberedChhands:30,sections:results.reduce((a,r)=>a+r.sections,0),bilingualParagraphs:results.reduce((a,r)=>a+r.sourceRows+r.sections*2,0),levels:['simple','detailed','deep'],languages:['en','pa']},sources,directInspection:{primaryPdf:harbansURL,sha256:'8e67085d8a0fde79e5e86fd447e2b4fd94eb244dc1636e747478112a397b1aef',pdfPages:[22,48],printedPages:[17,43],method:'Downloaded PDF; visually read all 27 pages after rendering with pdftoppm. Page36/printed31 was also rendered at enlarged resolution for the difficult ਛਕਵਾਰੀ gloss.',completedAt:when},decisions:[
 {passage:'D6Z opening notes',decision:'Explain ਉਤਾਰ, attribution and scribal transition without claiming independent authentication of a surviving autograph.'},
 {passage:'D6Z protection declarations',decision:'Keep Sarab Loh iron/arms imagery and almighty-power interpretation together; no guarantee of physical invulnerability.'},
 {passage:'Chhands1 and4',decision:'ਮਹੀਅਲ has differing spatial glosses; keep broad world-expanse sense and note the disagreement.'},
 {passage:'Chhands11–14',decision:'Preserve pinned ਸੁਰਗੁਨ and the divine-virtues reading, not a silent replacement with ਸਰਗੁਨ.'},
 {passage:'Chhands13–14',decision:'ਨਿਜ ਨਾਰ/ਪਰ ਨਾਰ in13 concerns wives; ਨਾਰ ਕੇ ਨਿਕੇਤ in14 is water-dwelling in the consulted Punjabi commentaries.'},
 {passage:'Chhand16',decision:'ਮਯੂਖ read through honey alongside sugarcane in the bounded commentary comparison, not automatic substitution of the familiar ray-of-light sense.'},
 {passage:'Chhand17',decision:'ਪ੍ਰਜੰਕ read as couch; ਸਾਧਨਾ ਕੇ ਹਰਮ as houses of practice. ਛਕਵਾਰੀ uses the water-sustained Mahan Kosh reading, with bodily-weakness and beauty alternatives explicitly acknowledged. Qualified lexical review remains necessary.'},
 {passage:'Chhand18',decision:'Written ਲਾਖਨ stays unchanged. Butter-taker reading is explicitly attributed to the consulted Harbans/Narain gloss; not silently respelled ਮਾਖਨ.'},
 {passage:'Chhands13,17,20',decision:'Keep moral contrasts and unflattering conduct explicit without deriving endorsement of every human act from universal presence.'},
 {passage:'Chhands21–30',decision:'CG2 corresponds to existing ten Nitnem Savaiye. All40 exact old/target pairs recorded;3 are byte-equal,27 additional pairs differ only in spacing/punctuation/numbering,10 include vowel/addak/nasal spelling differences. No source substitution or source repair.'},
 {passage:'Chhands23,24,28,30',decision:'Expanded prior thin draft contexts to account for all three times, compassion and restraint, svayamvara, southern direction, the severe ਪਸੁ image and refuge from renewed embodiment.'}
],priorComparison:{path:'nitnem/data/savaiye.json',editionId:'savaiye-discover-narrow-repairs-20261125',sourceFileSha256:'6e3dc42d58a3a1d851023b37b1532b35f554da0fbd7deca3d67185fc30a7f9f3',sourceRepositoryCommit:'373ccc34f4a1c0ccb6ce36654bf6e9574087200f',rows:map},rights:{copiedModernCommentary:false,statement:'New educational prose analyses the historical pinned scripture. Modern commentary is consulted for bounded lexical comparison and reading alternatives; no continuous modern translation or commentary is reproduced.'},checks:['validateDraft passed for all three files.','Fresh verifiedGroup identity and original equality passed for all three files.','Every row has Simple, Detailed and Deep coverage in both English and Punjabi.','All30 numbered chhands and all seven opening/heading sections present.','Every review status is PENDING and publicationAllowed is false.'],limits:['Structural validity is not semantic, doctrinal, Punjabi or rights approval.','Commentary inspection is an author declaration, not independent verification.','Online text extraction for Sardara Singh and Narain Singh is visibly damaged; it was used only for specific commentary checks, never original scripture.','Mahan Kosh entry is an online reproduction, not a directly collated original printing.','Textual notes are not treated as independent proof of manuscript provenance.','Difficult lexical and theological choices remain reviewable in the draft; no runtime admission, publication or approval was performed.'],drafts:results};
await fs.writeFile(new URL('dasam-akal-ustat-opening.json',here),JSON.stringify(receipt,null,2)+'\n');
console.log(JSON.stringify({status:receipt.status,totals:receipt.totals,drafts:results.map(r=>({id:r.identity.unitId,sourceRows:r.sourceRows,sections:r.sections,draftSha256:r.draftSha256}))},null,2));
