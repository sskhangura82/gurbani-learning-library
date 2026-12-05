import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {validateDraft} from '../../../../../tools/full-granth-lesson-intake.mjs';

const root=fileURLToPath(new URL('../../../../../',import.meta.url));
const base='evidence/full-granth/authoring/wave-20261129-02';
const priorBase='evidence/full-granth/authoring/wave-20261129';
const wave=path.join(root,base), prior=path.join(root,priorBase);
const sha=x=>createHash('sha256').update(x).digest('hex');
const exists=async p=>{try{await fs.access(p);return true;}catch{return false;}};
const readJson=async p=>JSON.parse(await fs.readFile(p,'utf8'));
const git=(...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8'}).trim();
const artifact=async rel=>{const raw=await fs.readFile(path.join(wave,rel));return {path:rel,sha256:sha(raw),bytes:raw.length};};
const configs=await readJson(path.join(wave,'research/cohorts.json'));
const inventory=await readJson(path.join(root,'content-intake/full-granth/coverage.json'));
const batches=(await readJson(path.join(root,'content-intake/full-granth/batches.json'))).batches;
const priorRaw=await fs.readFile(path.join(prior,'manifest.json')),priorManifest=JSON.parse(priorRaw);
if(git('diff','--name-only','1bdef1ef6d0f08b5aed04f15d5818e40802fe4b4','--',priorBase))throw Error('Frozen first wave changed');
const priorKeys=new Set(),priorRows=new Set(),sectionCounts=new Map();
for(const u of priorManifest.units){
 const raw=await fs.readFile(path.join(prior,u.path));if(sha(raw)!==u.sha256)throw Error('Prior canonical hash mismatch '+u.id);
 const d=JSON.parse(raw),key=u.collection+'/'+u.id;priorKeys.add(key);
 for(const row of d.original.lines)priorRows.add(u.collection+'/'+row.id);
 const sk=u.collection+'/'+d.original.sectionId;sectionCounts.set(sk,(sectionCounts.get(sk)??0)+1);
}
const completed=[],incomplete=[],units=[],currentKeys=new Set(),currentRows=new Set();
const evidenceFiles = async folder => {
 const entries = await fs.readdir(path.join(wave,folder),{withFileTypes:true});
 return entries.filter(entry=>entry.isFile()).map(entry=>entry.name);
};
const reviewNames=await evidenceFiles('review');
const researchNames=await evidenceFiles('research');
let verifiedStrings=0;
const zero=()=>({groups:0,sourceRows:0,sections:0,bilingualParagraphs:0,wordNotes:0});
const add=(target,source)=>{for(const key of Object.keys(target))target[key]+=source[key]??0;};
for(const c of configs){
 if(!await exists(path.join(wave,c.initialReceipt))||!await exists(path.join(wave,c.manuscript))){incomplete.push({key:c.key,ids:c.ids,reason:'Complete initial receipt and manuscript not both present; not counted.'});continue;}
 const manuscriptRaw=await fs.readFile(path.join(wave,c.manuscript)),manuscript=manuscriptRaw.toString('utf8');
 const counts=zero();let cohortStrings=0;
 for(const id of c.ids){
  const key=c.collection+'/'+id;if(currentKeys.has(key)||priorKeys.has(key)||['sggs/DMP','sggs/LLL','dasam/KKH'].includes(key))throw Error('Duplicate group '+key);
  const rel='drafts/'+c.collection+'/'+id+'.json',raw=await fs.readFile(path.join(wave,rel)),d=JSON.parse(raw),v=await validateDraft(d);
  if(v.status!=='STRUCTURALLY_VALID_DRAFT_ONLY'||d.publicationAllowed!==false||Object.values(d.review).some(x=>x!=='PENDING'))throw Error('Invalid or changed gate '+key);
  currentKeys.add(key);
  for(const row of d.original.lines){const rk=c.collection+'/'+row.id;if(currentRows.has(rk)||priorRows.has(rk))throw Error('Duplicate source row '+rk);currentRows.add(rk);if(!manuscript.includes(row.text))throw Error('Original missing from manuscript '+rk);}
  const n={groups:1,sourceRows:d.original.lines.length,sections:d.sections.length,bilingualParagraphs:0,wordNotes:d.wordNotes.length};
  for(const s of d.sections)for(const level of ['simple','detailed','deep'])for(const p of s[level]){n.bilingualParagraphs++;for(const lang of ['en','pa']){if(!manuscript.includes(p.text[lang]))throw Error('Teaching absent from manuscript '+key);cohortStrings++;}}
  for(const note of d.wordNotes)for(const lang of ['en','pa']){if(!manuscript.includes(note.meaning[lang]))throw Error('Word note absent '+key);cohortStrings++;}
  for(const lang of ['en','pa']){if(!manuscript.includes(d.reflection[lang]))throw Error('Reflection absent '+key);cohortStrings++;}
  add(counts,n);units.push({collection:c.collection,id,cohort:c.key,path:rel,sha256:sha(raw),bytes:raw.length,identity:d.identity,sectionId:d.original.sectionId,providerSectionOrder:d.original.sectionOrder,counts:n,review:d.review,publicationAllowed:false,validation:v});
  const sk=c.collection+'/'+d.original.sectionId;sectionCounts.set(sk,(sectionCounts.get(sk)??0)+1);
 }
 const aliases=[c.key,...(c.evidenceAliases??[])];
 if(aliases.some(alias=>!/^[a-z0-9-]+$/.test(alias)))throw Error('Unexpected cohort alias '+c.key);
 const cohortNamePatterns=aliases.map(alias=>new RegExp('(?:^|[-_])'+alias+'(?=[-_.]|$)'));
 const related=[];
 for(const [folder,names] of [['review',reviewNames],['research',researchNames]])for(const name of names)if(cohortNamePatterns.some(pattern=>pattern.test(name))&&!name.endsWith('.mjs')&&!name.endsWith('.py'))related.push(await artifact(folder+'/'+name));
 const reports=[];
 for(const a of related.filter(a=>/\/claude-.*-result\.json$/.test(a.path))){const result=await readJson(path.join(wave,a.path));reports.push({...a,successful:result.subtype==='success'&&result.is_error===false,subtype:result.subtype,modelUsage:Object.keys(result.modelUsage??{}),isApproval:false});}
 if(!manuscript.endsWith('\n')||manuscript.endsWith('\n\n'))throw Error('Manuscript final newline '+c.key);
 verifiedStrings+=cohortStrings;completed.push({...c,counts,manuscriptEvidence:{path:c.manuscript,sha256:sha(manuscriptRaw),bytes:manuscriptRaw.length,verifiedTeachingNoteReflectionStrings:cohortStrings},initialReceiptEvidence:await artifact(c.initialReceipt),relatedEvidence:related,modelReports:reports,formalReview:'PENDING',publicationAllowed:false});
}

const actual=[];
for(const collection of ['sggs','dasam'])for(const filename of await fs.readdir(path.join(wave,'drafts',collection)))if(filename.endsWith('.json'))actual.push(collection+'/'+filename.slice(0,-5));
const unfinishedKeys=new Set(incomplete.flatMap(c=>{const config=configs.find(x=>x.key===c.key);return c.ids.map(id=>config.collection+'/'+id);}));
for(const key of actual)if(!currentKeys.has(key)&&!unfinishedKeys.has(key))throw Error('Unregistered draft '+key);
for(const key of currentKeys)if(!actual.includes(key))throw Error('Counted draft missing '+key);
const excludedFiles=actual.filter(key=>unfinishedKeys.has(key));

const newCounts=zero();for(const c of completed)add(newCounts,c.counts);
const combinedNewCounts=zero();add(combinedNewCounts,priorManifest.newCounts);add(combinedNewCounts,newCounts);
const catalogRaw=await fs.readFile(path.join(root,'collections/learning/catalog.json')),catalog=JSON.parse(catalogRaw);
const catalogHash='e23da502bd085488dba111185dcbdd35cc60fc78a830672fec6cc75bf1479307';
if(sha(catalogRaw)!==catalogHash)throw Error('Protected catalog changed');
const heldRaw=await fs.readFile(path.join(root,'evidence/full-granth/authoring/KKH/candidate.json')),held=JSON.parse(heldRaw);
const heldHash='92118e6e8642e56b2ea2e6ddadee8cd3f476ecbfaf141d5974c4314cadb982e3';
if(sha(heldRaw)!==heldHash)throw Error('Protected KKH candidate changed');
const allKeys=new Set([...priorKeys,...currentKeys]),allRows=new Set([...priorRows,...currentRows]);
const previous=[];
for(const id of ['DMP','LLL']){
 const entry=catalog.collections.find(c=>c.id==='sggs').groups.find(g=>g.id===id);
 if(!entry?.lessonId||entry.lineIds.length!==entry.lineCount)throw Error('Missing prior admitted draft '+id);
 previous.push({collection:'sggs',id,status:'PREVIOUSLY_ADMITTED_DRAFT',sourceRows:entry.lineCount,sectionId:entry.sectionId});
 allKeys.add('sggs/'+id);for(const rowId of entry.lineIds){if(allRows.has('sggs/'+rowId))throw Error('Prior row duplicate '+rowId);allRows.add('sggs/'+rowId);}
 const sk='sggs/'+entry.sectionId;sectionCounts.set(sk,(sectionCounts.get(sk)??0)+1);
}
previous.push({collection:'dasam',id:'KKH',status:'HELD_CANDIDATE_UNCHANGED',sourceRows:held.original.lines.length,sectionId:held.original.sectionId});
allKeys.add('dasam/KKH');for(const row of held.original.lines){if(allRows.has('dasam/'+row.id))throw Error('Held row duplicate '+row.id);allRows.add('dasam/'+row.id);}
sectionCounts.set('dasam/'+held.original.sectionId,(sectionCounts.get('dasam/'+held.original.sectionId)??0)+1);
if(allKeys.size!==combinedNewCounts.groups+3||allRows.size!==combinedNewCounts.sourceRows+26)throw Error('Combined scope arithmetic mismatch');
const byCollection=inventory.collections.map(c=>{
 const newGroups=[...priorKeys,...currentKeys].filter(k=>k.startsWith(c.id+'/')).length;
 const locatedGroups=[...allKeys].filter(k=>k.startsWith(c.id+'/')).length;
 const locatedRows=[...allRows].filter(k=>k.startsWith(c.id+'/')).length;
 const writtenRows=[...priorRows,...currentRows].filter(k=>k.startsWith(c.id+'/')).length;
 const writtenTargets=[25,50,100].map(percent=>{
  const rows=Math.ceil(c.counts.lines*percent/100),groups=Math.ceil(c.counts.units*percent/100);
  return {percent,rows,groups,rowsNeeded:Math.max(0,rows-writtenRows),groupsNeeded:Math.max(0,groups-newGroups)};
 });
 return {collection:c.id,totalGroups:c.counts.units,totalRows:c.counts.lines,newDraftGroups:newGroups,newDraftRows:writtenRows,
  writtenGroupPercent:100*newGroups/c.counts.units,writtenRowPercent:100*writtenRows/c.counts.lines,writtenTargets,locatedDraftGroups:locatedGroups,locatedDraftRows:locatedRows,remainingGroups:c.counts.units-locatedGroups,groupCoveragePercent:locatedGroups/c.counts.units*100,rowCoveragePercent:locatedRows/c.counts.lines*100};
});
const sectionCoverage=inventory.collections.flatMap(c=>c.sections.filter(s=>sectionCounts.has(c.id+'/'+s.id)).map(s=>({collection:c.id,sectionId:s.id,title:s.title,sourceGroups:s.groups,locatedDraftGroups:sectionCounts.get(c.id+'/'+s.id),completeDraftCoverage:sectionCounts.get(c.id+'/'+s.id)===s.groups})));
const batchDraftCoverage=batches.map(b=>({id:b.id,collection:b.collectionId,section:b.sectionTitle,groups:b.groupIds.length,draftsPresent:b.groupIds.filter(id=>allKeys.has(b.collectionId+'/'+id)),missingDrafts:b.groupIds.filter(id=>!allKeys.has(b.collectionId+'/'+id))})).filter(b=>b.draftsPresent.length);
const baseline='a2add687913ad193774b056f0353951738f7e77c';
const outsideAuthoring = ['--', '.', ':(exclude)docs/**', ':(exclude)evidence/**'];
if (git('diff', '--name-only', baseline, ...outsideAuthoring)) {
  throw Error('Changes outside authorized documentation/evidence scope');
}
const priorReports=[];
for(const name of await fs.readdir(path.join(prior,'review')))if(/^claude-.*\.json$/.test(name)){
 const r=await readJson(path.join(prior,'review',name));if(r.type!=='result'||typeof r.subtype!=='string')continue;priorReports.push({path:priorBase+'/review/'+name,successful:r.subtype==='success'&&r.is_error===false});
}
const currentReports=[...new Map(completed.flatMap(c=>c.modelReports).map(r=>[r.path,r])).values()];
const registerPath=path.join(wave,'review/review-status.json');
const reviewRegister=await exists(registerPath)?await readJson(registerPath):null;
if(reviewRegister)for(const entry of reviewRegister.cohorts){
 const c=completed.find(c=>c.key===entry.key);if(!c)continue;
 if(entry.currentManuscriptSha256!==c.manuscriptEvidence.sha256)throw Error('Stale review-status manuscript hash '+entry.key);
 if(entry.formalReview!=='PENDING'||entry.publicationAllowed!==false)throw Error('Review register gate changed '+entry.key);
}
const firstReviewed=completed.filter(c=>c.modelReports.some(r=>r.path==='review/claude-'+c.key+'-result.json'&&r.successful));
const reviewCoverage={
 unreviewedCohorts:completed.filter(c=>!firstReviewed.includes(c)).map(c=>c.key),
 currentWaveFirstPassCohorts:firstReviewed.length,currentWaveFirstPassGroups:firstReviewed.reduce((n,c)=>n+c.counts.groups,0),
 firstPassCountScope:'Counts cohorts and groups associated with saved first-pass artifacts, not verified full reading of every group.',
 knownIncompleteFirstPassCohorts:reviewRegister?.knownIncompleteFirstPassCohorts??[],
 quotaBlockedRecheckCohorts:reviewRegister?.quotaBlockedRecheckCohorts??[],
 currentWaveSuccessfulReports:currentReports.filter(r=>r.successful).length,currentWaveFailedReportsPreserved:currentReports.filter(r=>!r.successful).length,
 priorWaveSuccessfulReports:priorReports.filter(r=>r.successful).length,priorWaveFailedReportsPreserved:priorReports.filter(r=>!r.successful).length,
 currentWaveCohortsWithFollowups:completed.filter(c=>c.modelReports.filter(r=>r.successful).length>1).length,
 qualifiedApprovals:0,scope:'Successful CLI completion is not a correctness or approval verdict. Read each report, response and exact amendment pack; model coverage is limited to what each report states.',
 register:reviewRegister?{path:'review/review-status.json',sha256:sha(await fs.readFile(registerPath))}:null
};
const aggregate={totalSourceGroups:inventory.summary.originalGroups,totalSourceRows:inventory.summary.originalRows,newDraftGroups:combinedNewCounts.groups,allLocatedDraftGroups:allKeys.size,allLocatedDraftSourceRows:allRows.size,groupsWithoutLocatedFullThreeLevelDraft:inventory.summary.originalGroups-allKeys.size,sourceRowsWithoutLocatedDraft:inventory.summary.originalRows-allRows.size,groupCoveragePercent:allKeys.size/inventory.summary.originalGroups*100,rowCoveragePercent:allRows.size/inventory.summary.originalRows*100,newAdmittedGroups:0,totalAdmittedGroups:2,qualifiedApprovedGroups:0,newPublishedGroups:0};
const fullDraftCoverage = aggregate.groupsWithoutLocatedFullThreeLevelDraft === 0 && aggregate.sourceRowsWithoutLocatedDraft === 0;
const scopeNote = fullDraftCoverage
 ? 'Every indexed group has a located bilingual manuscript. Qualified review is pending for both Granths.'
 : 'Both Granths still have passages to write or review. See the collection totals below.';
const builtAt=new Date().toISOString();
const manifest={
 schema:'glp.authoring-continuation-progress.v1',recordedAt:builtAt,baselineCommit:baseline,headBeforeManifest:git('rev-parse','HEAD'),pullRequest:'https://github.com/sskhangura82/gurbani-learning-library/pull/92',status:fullDraftCoverage ? 'FULL_CORPUS_DRAFTS_LOCATED_REVIEW_PENDING' : 'PARTIAL_CORPUS_DRAFTS_REVIEW_PENDING',languages:['en','pa'],levels:['simple','detailed','deep'],
 currentWaveCounts:newCounts,combinedNewCounts,aggregate,byCollection,sectionCoverage,reviewCoverage,
 firstWave:{path:'../wave-20261129/manifest.json',sha256:sha(priorRaw),frozenAtCommit:'1bdef1ef6d0f08b5aed04f15d5818e40802fe4b4',counts:priorManifest.newCounts},previous,
 completedCohorts:completed,incompleteCohorts:incomplete,excludedUnfinishedDraftFiles:excludedFiles,units,batchDraftCoverage,
 verification:{allCompletedDraftsStrictlyValid:true,currentManuscriptOriginalRowsChecked:newCounts.sourceRows,currentManuscriptTeachingNoteReflectionStringsChecked:verifiedStrings,uniqueGroupsAndRows:true},
 protected:{catalog:{path:'collections/learning/catalog.json',sha256:sha(catalogRaw),unchanged:true},heldKKH:{sha256:sha(heldRaw),unchanged:true},frozenFirstWaveUnchanged:true,changesRestrictedToDocumentationAndEvidence:true},
 limitations:['Provider groups differ in length and are not equal measures of effort, verses, compositions or review completion.','All formal editorial, qualified Gurbani and qualified Punjabi gates remain PENDING. Model review and author corrections do not self-approve.','Canonical-to-manuscript parity is checked here; a model report does not thereby acquire that independent verification or a larger review scope.','Existing standalone Bani studies belong to separate editions and are not counted as source-bound full-reader drafts.','Unfinished templates without a complete manuscript and receipt are excluded.','The 682 inventory batches are an inventory, not workers or a scheduled authoring service.','Source inspection, model review, qualified review, rights verification and publication are separate stages.','The held legacy Jaap 165 correction remains unapplied in the earlier Nitnem reader.']
};
await fs.writeFile(path.join(wave,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');
const fmt=n=>n.toLocaleString('en-US');
async function contiguousThrough(collection, sectionId) {
 const source = await readJson(path.join(root,'collections/source-data',collection,'manifest.json'));
 const section = source.units.filter(unit=>unit.sectionId===sectionId).sort((a,b)=>a.sectionOrder-b.sectionOrder);
 const firstMissing = section.find(unit=>!allKeys.has(collection+'/'+unit.id));
 return firstMissing ? firstMissing.sectionOrder-1 : section.length;
}
const sireeThrough=await contiguousThrough('sggs','Y3BC');
const bachittarThrough=await contiguousThrough('dasam','9HTU');
const maajhThrough=await contiguousThrough('sggs','2QFW');
const chandiThrough=await contiguousThrough('dasam','OVYN');
async function nextPassage(collection) {
 const source = await readJson(path.join(root,'collections/source-data',collection,'manifest.json'));
 const next = source.units.find(unit=>!allKeys.has(collection+'/'+unit.id));
 if(!next) return 'all source groups drafted';
 const section = source.sections.find(section=>section.id===next.sectionId);
 return section.name.Latn+' group '+next.sectionOrder+' ('+next.id+')';
}
const nextSggs=await nextPassage('sggs');
const nextDasam=await nextPassage('dasam');
const akalThrough=Math.max(30,...completed.filter(c=>/^akal-ustat-/.test(c.key)).map(c=>Number(c.key.split('-').at(-1))));
const table=completed.map(c=>{
 const reports=c.relatedEvidence.filter(r=>/\/claude-.*-findings\.md$/.test(r.path));
 const status=reviewRegister?.cohorts.find(r=>r.key===c.key)?.modelStatus??'See exact report and amendment scope';
 return `| [${c.title}](${c.manuscript}) | ${c.counts.groups} | ${c.counts.sourceRows} | ${c.counts.bilingualParagraphs} | ${reports.map((r,i)=>`[Report ${i+1}](${r.path})`).join('; ')||'Pending'} | ${status} |`;
}).join('\n');
const collectionTable=byCollection.map(c=>`| ${c.collection==='sggs'?'Sri Guru Granth Sahib Ji':'Sri Dasam Granth Sahib'} | ${fmt(c.locatedDraftGroups)} / ${fmt(c.totalGroups)} | ${fmt(c.locatedDraftRows)} / ${fmt(c.totalRows)} | ${c.groupCoveragePercent.toFixed(2)}% | ${fmt(c.remainingGroups)} |`).join('\n');
const writtenTable=byCollection.map(c=>[
 c.collection==='sggs'?'Sri Guru Granth Sahib Ji':'Sri Dasam Granth Sahib Ji',
 fmt(c.newDraftGroups)+' / '+fmt(c.totalGroups)+' ('+c.writtenGroupPercent.toFixed(2)+'%)',
 fmt(c.newDraftRows)+' / '+fmt(c.totalRows)+' ('+c.writtenRowPercent.toFixed(2)+'%)',
 fmt(c.writtenTargets[0].groupsNeeded),fmt(c.writtenTargets[0].rowsNeeded)
].join(' | ')).map(row=>'| '+row+' |').join('\n');
const sectionTable=sectionCoverage.map(s=>`| ${s.collection} | ${s.title} | ${s.locatedDraftGroups} / ${s.sourceGroups} | ${s.completeDraftCoverage?'Complete draft coverage':'Partial draft coverage'} |`).join('\n');
const md=`# Full Granth authoring — continuation wave\n\n**This continuation contains ${fmt(newCounts.groups)} completed source-bound draft groups covering ${fmt(newCounts.sourceRows)} original rows, with Simple, Detailed and Deep Study explanations in English and Punjabi. Across the two authoring waves, ${fmt(combinedNewCounts.groups)} new drafts cover ${fmt(combinedNewCounts.sourceRows)} original rows. ${scopeNote}**\n\nThe reviewable work is on [draft PR #92](https://github.com/sskhangura82/gurbani-learning-library/pull/92). This snapshot was generated at ${builtAt}. The [current manifest](manifest.json) records exact hashes, source identities, strict validation, manuscript parity and evidence links. The [first-wave report](../wave-20261129/README.md) and its 103 drafts remain frozen.\n\n## Current writing\n\nThis wave contains ${fmt(newCounts.sections)} teaching sections, ${fmt(newCounts.bilingualParagraphs)} paired English/Punjabi explanation records, ${fmt(newCounts.wordNotes)} bilingual word notes, and one bilingual reflection per group. A paragraph record contains both languages; it is not a scripture-verse count.\n\n| Manuscript | Groups | Original rows | Bilingual paragraphs | Actual Claude reports | Model review status |\n| --- | ---: | ---: | ---: | --- | --- |\n${table}\n| **Current wave total** | **${newCounts.groups}** | **${newCounts.sourceRows}** | **${newCounts.bilingualParagraphs}** | | |\n\n${incomplete.length?`Unfinished work is excluded: ${incomplete.map(c=>c.key+' ('+c.ids.join(', ')+')').join('; ')}. Templates and research checkpoints do not count as completed teaching.\n\n`:''}The manifest links every initial research receipt and subsequent review, amendment and correction pack. Historical receipts describe the initial version; later source corrections explicitly supersede affected claims without rewriting the historical record.\n\n## Whole-corpus progress\n\nIncluding the two previously admitted SGGS drafts and the separately held KKH candidate, draft teaching is located for **${fmt(allKeys.size)} of ${fmt(inventory.summary.originalGroups)} provider groups (${aggregate.groupCoveragePercent.toFixed(2)}%)**, spanning **${fmt(allRows.size)} of ${fmt(inventory.summary.originalRows)} original rows (${aggregate.rowCoveragePercent.toFixed(2)}%)**. **${fmt(aggregate.groupsWithoutLocatedFullThreeLevelDraft)} source groups still lack a located full three-level bilingual draft.** These percentages measure coverage, not equivalent effort or approval.\n\n## Written coverage by Granth\n\nThese two written waves are counted once per pinned group and row. Prior admissions and the separate held candidate are tracked below.\n\n| Granth | Written groups | Written rows | Groups needed for 25% | Rows needed for 25% |\n| --- | ---: | ---: | ---: | ---: |\n${writtenTable}\n\n| Collection | Located draft groups | Original rows covered | Group coverage | Groups remaining |\n| --- | ---: | ---: | ---: | ---: |\n${collectionTable}\n\n| Collection | Provider section | Located draft groups | Coverage status |\n| --- | --- | ---: | --- |\n${sectionTable}\n\nOpening Jap, So Dar, So Purakh and Sohila have complete draft coverage in their provider sections. The Jaap section, including the separately held KKH opening, has drafts across all 199 numbered chhands. Siree Raag continues through group ${sireeThrough}. Akal Ustat extends through cumulative Chhand ${akalThrough}; Bachittar Natak has opening provider groups 1–${bachittarThrough}. These are writing milestones; they are not qualified approval or publication. The separate 950 standalone Bani studies and 4,514 line-meaning pairs are not added to this source-bound coverage.\n\n## Claude review and source corrections\n\nThe new cohorts without an independent model report are **${reviewCoverage.unreviewedCohorts.join(', ')}**. Their first-review requests remain pending. The review register records model calls completed for other manuscripts.\n\nThe current wave has ${reviewCoverage.currentWaveSuccessfulReports} successful saved Claude CLI reports, including first-pass report artifacts for ${reviewCoverage.currentWaveFirstPassCohorts} cohorts containing ${reviewCoverage.currentWaveFirstPassGroups} draft groups; these counts do not assert complete reading of every group. ${reviewCoverage.currentWaveCohortsWithFollowups} cohorts also have saved follow-up reports. The frozen first wave has ${reviewCoverage.priorWaveSuccessfulReports} successful saved reports. A successful process result does not mean all findings are resolved: each report states what was read, what changed, what remains uncertain and what requires a qualified reader. ${reviewRegister?'The [review status register](review/review-status.json) links the current manuscript hashes to their report and response chains.':'The exact report and response chains govern review status; focused rechecks may still be running at this snapshot.'}\n\n${reviewCoverage.knownIncompleteFirstPassCohorts.length?`**Incomplete model reading:** ${reviewCoverage.knownIncompleteFirstPassCohorts.join(', ')}. The report preserves the exact unread manuscript or commentary ranges. Each report states what was read.\n\n`:''}${reviewCoverage.quotaBlockedRecheckCohorts.length?`**Follow-up review blocked by quota:** ${reviewCoverage.quotaBlockedRecheckCohorts.join(', ')}. Author corrections and exact follow-up requests are saved, but no new successful Claude review of those corrected manuscripts is claimed. The observed weekly-limit response gives a reset time without a calendar date; no reset date or scheduled retry is inferred.\n\n`:''}Source checks distinguish the pinned Gurbani, a named commentator’s reading, and the author’s explanation. Corrections in this wave include Divine/Guru agency, condition and consequence, grammatical subjects, Punjabi phrasing, and differences between printed verses and a commentary’s running explanation. Akal Ustat checks also compare the actual Harbans Singh and Sardara Singh pages; a disputed reading is checked against the source image rather than decided by model confidence.\n\nAuthor responses record accepted, amended and declined findings with exact before/after passages. A later correction does not silently enlarge an earlier model review’s scope. Canonical-to-manuscript parity and hashes are verified separately by the project scripts. Original rows and source identities remain unchanged.\n\n**Every new draft keeps all three formal gates PENDING and publicationAllowed false.** Qualified Gurbani review, qualified Punjabi review, independent editorial approval and rights verification remain outstanding. Steve retains merge and release authority.\n\n## Application and integrity\n\nAll ${newCounts.groups} completed drafts in this continuation pass strict intake checks, including source identity, original character/order integrity, paragraph references and bilingual coverage at all three levels. Every original row and all ${fmt(verifiedStrings)} English/Punjabi teaching, note and reflection strings are present in the corresponding current manuscript. Structural checks support review; they do not establish that every meaning is correct.\n\n**New application admissions: 0. New publications: 0. Qualified approvals: 0.** The full-reader catalog therefore still exposes its two earlier admitted SGGS drafts and no admitted Dasam draft. The catalog and held KKH hashes are unchanged. This authoring change is restricted to documentation and evidence; the prior readers, source layers, learning state and runtime behavior are preserved.\n\nThe [legacy Jaap 165 correction proposal](../wave-20261129/review/legacy-jaap165-correction-proposal.json) remains held and unapplied. The new source-bound explanation corrects the inherited error, but the earlier Nitnem reader has not been changed by this work.\n\n## Remaining work\n\n${fullDraftCoverage ? 'All indexed source groups have a located manuscript, including the separately held opening Jaap Sahib candidate.' : 'The next source positions are ' + nextSggs + ' and ' + nextDasam + '. The continuation record lists the remaining ranges.'} Akal Ustat now has complete draft coverage; its outstanding model and qualified reviews remain separate work. The 682 recorded writing batches are an inventory, not running workers or a scheduled service. Of those batches, ${batchDraftCoverage.filter(b=>b.missingDrafts.length===0).length} have complete located draft coverage and ${batchDraftCoverage.filter(b=>b.missingDrafts.length>0).length} have partial coverage. A batch’s writing coverage does not clear its review gates.\n\n${fullDraftCoverage ? 'Independent reading, source and language corrections, rights verification and qualified editorial decisions remain. The family edition omits the held opening Jaap Sahib study. No release authority follows from draft coverage.' : 'Remaining manuscripts, independent reading, corrections and qualified editorial review are tracked separately.'}\n`;
await fs.writeFile(path.join(wave,'README.md'),md);
console.log(JSON.stringify({currentWave:newCounts,combinedNew:combinedNewCounts,aggregate,reviewCoverage,excludedUnfinishedDraftFiles:excludedFiles,verifiedStrings},null,2));
