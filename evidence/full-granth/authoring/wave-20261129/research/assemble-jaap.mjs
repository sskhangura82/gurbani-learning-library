// Reproducible assembly of original project teaching and newly authored close readings.
// Never changes pinned scripture and never makes an editorial approval.
import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {authoringTemplate, validateDraft} from '../../../../../tools/full-granth-lesson-intake.mjs';

const root = new URL('../../../../../', import.meta.url);
const here = new URL('./', import.meta.url);
const json = async p => JSON.parse(await fs.readFile(new URL(p, root), 'utf8'));
const course = await json('nitnem/learning/course.complete.json');
const prior = await json('nitnem/data/jaap.json');
const extra = JSON.parse(await fs.readFile(new URL('jaap-new-close-readings.json', here), 'utf8'));
const plan = JSON.parse(await fs.readFile(new URL('jaap-group-plan.json', here), 'utf8'));
const digest = s => createHash('sha256').update(s).digest('hex');
const ids = process.argv.slice(2);
const results = [];
const mapping = [];
const projectSource = {
  id: 'project-jaap-teaching', kind: 'COMMENTARY',
  label: 'Project-owned Jaap Sahib teaching, original educational paraphrases; AI draft, human review pending',
  url: 'https://github.com/sskhangura82/gurbani-learning-library/blob/a2add687913ad193774b056f0353951738f7e77c/nitnem/learning/course.complete.json',
  locator: 'unitLessons jaap|jaapNNN and corresponding closeTextNotes; exact prior-source comparison recorded in dasam-jaap.json',
  inspection: 'AUTHOR_REPORTS_INSPECTED', inspectedAt: plan.projectInspectedAt
};
const clean = s => s.replace(/^The revised opening /, 'The opening ').replace(/^This revised reading /, 'This reading ');
for (const group of plan.groups.filter(g => !ids.length || ids.includes(g.id))) {
  const draft = await authoringTemplate('dasam', group.id);
  draft.author.name = 'ChatGPT · original project teaching adaptation and new bilingual close reading';
  draft.title = {en: `Jaap Sahib · Chhands ${group.start}–${group.end}`, pa: `ਜਾਪੁ ਸਾਹਿਬ · ਛੰਦ ${group.start}–${group.end}`};
  draft.sources.push(projectSource, ...group.sources.map(id => plan.sources[id]));
  const sectionRows = [];
  const headings = [];
  let buffer = [];
  for (const row of draft.original.lines) {
    if (!buffer.length && /ਛੰਦ/.test(row.text)) {headings.push(row); continue;}
    buffer.push(row);
    const match = row.text.match(/॥([੦-੯]+)॥\s*$/u);
    if (match) {
      const number = Number([...match[1]].map(c => '੦੧੨੩੪੫੬੭੮੯'.indexOf(c)).join(''));
      sectionRows.push({number, rows: buffer}); buffer = [];
    }
  }
  if (buffer.length || sectionRows[0]?.number !== group.start || sectionRows.at(-1)?.number !== group.end) throw Error('SEGMENTATION_' + group.id);
  const headingIds = headings.map(r => r.id);
  if (headingIds.length) draft.sections.push({
    id: 'metrical-heading', title: {en: group.headingTitle.en, pa: group.headingTitle.pa}, lineIds: headingIds,
    ...Object.fromEntries(['simple','detailed','deep'].map(level => [level, [{text: group.heading[level], lineIds: headingIds, sourceIds: ['original','project-jaap-teaching',...group.sources]}]]))
  });
  for (const {number, rows} of sectionRows) {
    const oldUnit = prior.units.find(u => u.id === `jaap${String(number).padStart(3,'0')}`);
    const key = 'jaap|' + oldUnit.id;
    const lesson = course.unitLessons[key];
    const authored = extra[number] || {};
    let oldRows = oldUnit.lines;
    const relocated = number === 62 ? oldRows.slice(0,1) : [];
    if (number === 62) oldRows = oldRows.slice(1);
    let rowMap;
    if (number === 55 || number === 56) rowMap = [[oldRows[0],oldRows[1]],[oldRows[2],oldRows[3]]];
    else if (number === 73) rowMap = [[oldRows[0],oldRows[1]],[oldRows[2]]];
    else {
      if (oldRows.length !== rows.length) throw Error('ROW_MAP_' + number);
      rowMap = oldRows.map(r => [r]);
    }
    const sectionIds = rows.map(r => r.id);
    const sourceIds = ['original','project-jaap-teaching',...group.sources];
    const deepEn = authored.en || clean(lesson.study.closeReading);
    const deepPa = authored.pa || lesson.study.closeReadingPa;
    if (!deepPa) throw Error('MISSING_AUTHORED_PUNJABI_' + number);
    const simple = authored.simple || lesson.simple;
    const detailed = rows.map((row,i) => {
      const notes = rowMap[i].map(old => course.closeTextNotes['jaap|' + old.id]);
      if (notes.some(n => !n)) throw Error('NOTE_' + number);
      const text = authored.lineMeanings?.[i] || {en: notes.map(n=>n.simpleEn).join(' '), pa: notes.map(n=>n.simplePa).join(' ')};
      return {text, lineIds:[row.id], sourceIds};
    });
    draft.sections.push({id: 'chhand-' + String(number).padStart(3,'0'),
      title: {en:`Chhand ${number}`,pa:`ਛੰਦ ${number}`},lineIds:sectionIds,
      simple:[{text:simple,lineIds:sectionIds,sourceIds}], detailed,
      deep:[{text:{en:deepEn,pa:deepPa},lineIds:sectionIds,sourceIds}]
    });
    const pairs = rows.map((row,i) => ({targetLineId:row.id,targetText:row.text,targetSha256:digest(row.text),
      priorRows:rowMap[i].map(r=>({id:r.id,text:r.text,sha256:r.sha256})),
      exactTextMatch:rowMap[i].length === 1 && rowMap[i][0].text === row.text}));
    mapping.push({groupId:group.id,chhand:number,priorUnitId:oldUnit.id,priorEditionId:prior.editionId,
      sourceRows:pairs,relocatedToHeading:relocated.map(r=>({id:r.id,text:r.text,targetHeadingLineIds:headingIds})),
      adaptation:authored.adaptation || (number === 179 ? 'SEPARATE_PINNED_READING_REQUIRED' : 'Project-owned simple and line meanings retained after recorded comparison; close reading adapted or newly written in Punjabi; spelling differences remain in pinned original.')});
  }
  draft.reflection = group.reflection;
  const result = await validateDraft(draft);
  const path = new URL(`../drafts/dasam/${group.id}.json`, here);
  await fs.writeFile(path, JSON.stringify(draft,null,2)+'\n');
  results.push({...result, numberedChhands:group.end-group.start+1, path:`evidence/full-granth/authoring/wave-20261129/drafts/dasam/${group.id}.json`});
}
const priorReportPath = new URL('dasam-jaap.json',here);
let previous = {drafts:[],rowAdaptation:[]};
try {previous = JSON.parse(await fs.readFile(priorReportPath,'utf8'));} catch(e) {if(e.code !== 'ENOENT') throw e;}
const newIds = new Set(results.map(r=>r.identity.unitId));
const report = {
 schema:'glp.jaap-authoring-research.v1',status:'AI_ASSISTED_DRAFT_RESEARCH_RECORD',publicationAllowed:false,
 author:'ChatGPT',review:{independentEditorial:'PENDING',qualifiedGurbani:'PENDING',qualifiedPunjabi:'PENDING'},
 scope:'Jaap Sahib chhands 2–199, 21 full-Granth groups. KKH and its opening candidate are untouched.',
 method:'Original project-owned Nitnem teaching is adapted after an exact row comparison against each pinned Shabad OS group. Short line meanings serve the detailed level; whole-chhand close readings distinguish paired words, sequence, and interpretive alternatives at deep level. Newly authored Punjabi close readings and expanded early English readings are separate from scripture. External commentaries are consulted for bounded lexical comparison; no modern commentary translation is copied wholesale.',
 sourceIntegrity:'Pinned original, identity, ordering and rows come only from authoringTemplate and remain byte-for-byte equal to verifiedGroup. Differences between editions are recorded below rather than normalized away.',
 sources:plan.sources,
 projectSource,
 priorSource:{path:'nitnem/data/jaap.json',editionId:prior.editionId,sourceFileSha256:prior.sourceFileSha256,sourceRepositoryCommit:prior.sourceRepositoryCommit},
 adaptationDecisions:plan.adaptationDecisions,
 rights:{projectTeaching:'Existing project-owned original educational paraphrases, all still unreviewed.',modernCommentaries:'Consulted for individual meanings and differences, not copied as lesson text. New analysis concerns the pinned historical text.',copiedModernCommentary:false},
 drafts:[...previous.drafts.filter(r=>!newIds.has(r.identity.unitId)),...results].sort((a,b)=>plan.groups.findIndex(g=>g.id===a.identity.unitId)-plan.groups.findIndex(g=>g.id===b.identity.unitId)),
 rowAdaptation:[...previous.rowAdaptation.filter(r=>!newIds.has(r.groupId)),...mapping].sort((a,b)=>a.chhand-b.chhand),
 limits:['Structural validation is not editorial, doctrinal, Punjabi or rights approval.','Source inspection is an author declaration; it does not establish independent verification.','Aaeenaa pages mediate Bhai Vir Singh and are not claimed as direct inspection of his Punjabi original.','The old Nitnem corpus and the pinned full-Granth corpus are different digital editions; source substitutions are prohibited.']
};
await fs.writeFile(priorReportPath, JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({written:results.length,chhands:results.reduce((s,r)=>s+r.numberedChhands,0),rows:results.reduce((s,r)=>s+r.sourceRows,0),drafts:results.map(r=>({id:r.identity.unitId,sections:r.sections,sha256:r.draftSha256}))},null,2));
