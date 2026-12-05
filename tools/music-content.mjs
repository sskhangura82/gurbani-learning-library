// Content contracts: consistency and traceability, not scholarly certification.
import assert from 'node:assert/strict';

export const collections=['sources','lessons','raags','vaars','dhunis','instruments','listening','glossary','timeline','journeys','roadmap'];
const text=value=>typeof value==='string'&&value.trim().length>0;
const bilingual=value=>value&&text(value.en)&&text(value.pa)&&/[\u0a00-\u0a7f]/u.test(value.pa);
export function safeExternal(value){try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password;}catch{return false;}}
export function validateMusic(data){
  assert.equal(data.meta.status,'editorial-draft');assert.equal(data.meta.publicationAllowed,false);
  assert.ok(bilingual(data.meta.title)&&bilingual(data.meta.introduction));
  const maps={};
  for(const key of collections){
    assert.ok(Array.isArray(data[key])&&data[key].length,`${key}: nonempty collection required`);
    maps[key]=new Map();
    for(const item of data[key]){assert.ok(text(item.id),`${key}: missing id`);assert.ok(!maps[key].has(item.id),`${key}: duplicate ${item.id}`);maps[key].set(item.id,item);}
  }
  for(const source of data.sources){assert.ok(safeExternal(source.url),`Unsafe source URL ${source.id}`);assert.ok(text(source.title)&&text(source.publisher)&&text(source.kind)&&text(source.inspected),`Incomplete source ${source.id}`);}
  const fields={lessons:['title','summary'],raags:['title','summary','context','learn'],vaars:['title','author'],dhunis:['title','explanation'],instruments:['title','family','summary','sound','context'],listening:['description','listenFor'],glossary:['title','definition'],timeline:['title','description'],journeys:['title','summary'],roadmap:['title','description']};
  const refs={sourceIds:'sources',listeningIds:'listening',relatedIds:'lessons',lessonIds:'lessons',raagIds:'raags'};
  for(const [key,names] of Object.entries(fields))for(const item of data[key]){
    for(const name of names)assert.ok(bilingual(item[name]),`${key}/${item.id}: missing English or Punjabi ${name}`);
    if(!['journeys','roadmap'].includes(key))assert.ok(item.sourceIds?.length,`${key}/${item.id}: missing sources`);
    for(const [field,target] of Object.entries(refs))if(item[field]!==undefined){assert.ok(Array.isArray(item[field]),`${item.id}: invalid ${field}`);assert.equal(new Set(item[field]).size,item[field].length,`${item.id}: duplicate references`);for(const id of item[field])assert.ok(maps[target].has(id),`${key}/${item.id}: unresolved ${field} ${id}`);}
    for(const link of item.scriptureLinks||[]){assert.ok(bilingual(link.label));const u=new URL(link.url,'https://example.test/gurbani/music/index.html');assert.equal(u.origin,'https://example.test');assert.ok(['/gurbani/full-japji.html','/gurbani/sukhmani.html','/gurbani/nitnem/index.html'].includes(u.pathname),`Unsafe reader link ${link.url}`);}
  }
  for(const lesson of data.lessons){
    assert.equal(lesson.status,'editorial-draft');assert.ok(['scripture','raag','traditions','instruments','listening','spirituality'].includes(lesson.category));
    for(const level of ['simple','detailed','deep'])for(const lang of ['en','pa']){const paragraphs=lesson.levels?.[level]?.[lang];assert.ok(Array.isArray(paragraphs)&&paragraphs.length&&paragraphs.every(text),`${lesson.id}: missing ${level}/${lang}`);if(lang==='pa')assert.ok(paragraphs.every(p=>/[\u0a00-\u0a7f]/u.test(p)),`${lesson.id}: Punjabi placeholder`);}
    for(const lang of ['en','pa'])assert.ok(lesson.questions?.[lang]?.length&&lesson.questions[lang].every(text),`${lesson.id}: missing reflection ${lang}`);
  }
  assert.equal(data.raags.length,31);assert.equal(data.vaars.length,22);assert.equal(data.dhunis.length,9);
  data.raags.forEach((r,i)=>{assert.equal(r.sequence,i+1);assert.equal(r.id,`raag-${String(i+1).padStart(2,'0')}`);assert.ok(Number.isInteger(r.startAng)&&Number.isInteger(r.endAng)&&r.startAng<=r.endAng);assert.equal(r.status,'orientation-draft');assert.ok(Array.isArray(r.aliases));if(i)assert.equal(r.startAng,data.raags[i-1].endAng+1);});
  assert.equal(data.raags[0].startAng,14);assert.equal(data.raags.at(-1).endAng,1353);
  for(const v of data.vaars){const r=maps.raags.get(v.raagId);assert.ok(r&&v.ang>=r.startAng&&v.ang<=r.endAng,`${v.id}: invalid location`);assert.ok([1,3,4,5,null].includes(v.mahalla));if(v.dhuniId){const d=maps.dhunis.get(v.dhuniId);assert.ok(d&&d.vaarId===v.id&&d.ang===v.ang,`${v.id}: invalid Dhuni relationship`);}}
  for(const d of data.dhunis){assert.equal(d.status,'heading-reference-draft');assert.equal(d.melodyStatus,'not-authenticated');assert.equal(maps.vaars.get(d.vaarId)?.dhuniId,d.id);}
  for(const item of data.listening){assert.ok(safeExternal(item.url),`Unsafe listening URL ${item.id}`);assert.equal(item.externalOnly,true);assert.equal(item.evidence.audioAuditioned,false);assert.equal(item.evidence.musicalAuthentication,'pending');assert.equal(item.evidence.attribution,'provider-described');assert.ok(text(item.title)&&text(item.performer)&&text(item.publisher)&&text(item.evidence.listingChecked));assert.ok(['track','video','album','archive','institution'].includes(item.kind));}
  for(const item of data.roadmap)assert.ok(['planned','review-pending'].includes(item.status));
  return maps;
}

export function musicCoverage(data){return {
  draftLessons:data.lessons.length,
  bilingualDepthVariants:data.lessons.length*6,
  raagOrientations:data.raags.length,
  fullRaagGrammars:0,
  vaarIndexEntries:data.vaars.length,
  dhuniReferences:data.dhunis.length,
  authenticatedDhunis:0,
  instrumentProfiles:data.instruments.length,
  listeningListings:data.listening.length,
  audioAuditioned:data.listening.filter(x=>x.evidence.audioAuditioned).length,
  musicallyAuthenticatedRecordings:0,
  glossaryTerms:data.glossary.length,
  timelineEntries:data.timeline.length,
  learningJourneys:data.journeys.length,
  sourceRecords:data.sources.length,
  qualifiedEditorialApproval:false,
  publicationAllowed:false
};}
