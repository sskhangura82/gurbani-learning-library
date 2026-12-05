// Author correction for07J only. No manuscript regeneration or central metadata writes.
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {validateDraft,authoringTemplate} from '../../../../../tools/full-granth-lesson-intake.mjs';
const root=fileURLToPath(new URL('../../../../../',import.meta.url));
const base=fileURLToPath(new URL('../',import.meta.url));
const project=path.dirname(root.replace(/\/$/,''));
const sha=x=>createHash('sha256').update(x).digest('hex');
const json=x=>JSON.stringify(x,null,2)+'\n';
const read=rel=>fs.readFile(path.join(base,rel));
const stem='claude-akal-ustat-161-210-continuation07j-r1';
const input=JSON.parse(await read('research/dasam-akal-ustat-161-210-continuation07j-r1-input.json'));
const draftPath='drafts/dasam/07J.json';
const responsePath='review/'+stem+'-author-response.json';
const sourcePath='research/dasam-akal-ustat-161-210-continuation07j-r1-source-receipt.json';
const validationPath='review/'+stem+'-validation.json';
const packPath='review/'+stem+'-revision-pack.txt';
const requestPath='review/'+stem+'-focused-request.txt';
const blockedPath='review/'+stem+'-focused-blocked.json';
async function absent(rel){try{await fs.access(path.join(base,rel));throw Error('Refusing overwrite '+rel);}catch(e){if(e.code!=='ENOENT')throw e;}}
for(const rel of [responsePath,sourcePath,validationPath,packPath,requestPath,blockedPath])await absent(rel);
const beforeBytes=await read(draftPath),before=JSON.parse(beforeBytes),draft=structuredClone(before);
assert.equal(sha(beforeBytes),input.expectedRawSha256,'07J changed since source review');
assert.equal(input.unitId,'07J');
const get=(obj,pointer)=>pointer.split('/').slice(1).reduce((o,k)=>o[k],obj);
const seen=new Set();
for(const c of input.changes){
 assert.equal(c.unitId,'07J');
 assert(/^\/sections\/\d+\/(?:title\/(?:en|pa)|(?:simple|detailed|deep)\/\d+\/text\/(?:en|pa))$|^\/wordNotes\/\d+\/meaning\/(?:en|pa)$/.test(c.pointer));
 assert(!seen.has(c.pointer));seen.add(c.pointer);
 const parts=c.pointer.split('/').slice(1);let t=draft;for(const k of parts.slice(0,-1))t=t[k];
 assert.equal(t[parts.at(-1)],c.before,c.pointer+' stale before');
 assert.equal(typeof c.after,'string');assert(!c.after.includes('\uFFFD'));t[parts.at(-1)]=c.after;
}
for(const k of ['schema','identity','original','review','rights','status','publicationAllowed','author','sources','reflection'])assert.deepEqual(draft[k],before[k],k+' changed');
const fresh=await authoringTemplate('dasam','07J');
assert.deepEqual(draft.identity,fresh.identity);assert.deepEqual(draft.original,fresh.original);
assert.equal(draft.original.lines.length,81);assert.equal(draft.sections.length,21);
assert(Object.values(draft.review).every(v=>v==='PENDING'));assert.equal(draft.publicationAllowed,false);
const validation=await validateDraft(draft);
const afterBytes=Buffer.from(json(draft));
assert(!afterBytes.toString('utf8').includes('\uFFFD'));
for(const note of draft.wordNotes)assert(draft.original.lines.find(r=>r.id===note.lineId).text.includes(note.term),note.term);
const reportPath='review/claude-akal-ustat-161-210-result.json';
const reportBytes=await read(reportPath),report=JSON.parse(reportBytes);
assert.equal(report.is_error,false);assert(report.result.includes('3.9')&&report.result.includes('3.10'));
const timestamp=new Date().toISOString(),sourceFiles=[];
for(const scope of input.sourceScopes){
 for(const name of scope.imageNames){
  const p=path.join(project,scope.imageDirectory,name),bytes=await fs.readFile(p);
  sourceFiles.push({source:scope.source,path:p,sha256:sha(bytes),bytes:bytes.length,inspection:'AUTHOR_DIRECT_VISUAL_REINSPECTION_CACHED_PAGE_IMAGE',inspectionCompletedAt:input.sourceInspectionCompletedAt,scope:scope.scope});
 }
}
assert.equal(sourceFiles.length,14);
const pairPointers=[...new Set(input.changes.map(c=>c.pointer.replace(/\/(?:en|pa)$/,'')))];
const bilingualPairs=pairPointers.map(pointer=>({pointer,findings:[...new Set(input.changes.filter(c=>c.pointer.startsWith(pointer+'/')).map(c=>c.finding))],before:get(before,pointer),after:get(draft,pointer)}));
const stats={unitId:'07J',changedStringFields:input.changes.length,changedBilingualObjects:bilingualPairs.length,originalRows:81,sections:21,bilingualTeachingParagraphs:draft.sections.reduce((n,s)=>n+s.simple.length+s.detailed.length+s.deep.length,0),wordNotes:draft.wordNotes.length,unchangedPinnedOriginalAndIdentity:true,originalRowsSha256:sha(json(draft.original)),strictValidation:validation,wordNoteAnchorsExact:true,allFormalGates:'PENDING',publicationAllowed:false,manuscriptRegenerated:false};
const canonical={path:draftPath,beforeSha256:sha(beforeBytes),sha256:sha(afterBytes),bytes:afterBytes.length};
const sourceReceipt={schema:'glp.source-reinspection-receipt.v1',recordedAt:timestamp,cohort:input.cohort,unitId:'07J',revision:input.revision,inspectionCompletedAt:input.sourceInspectionCompletedAt,sourceScopes:input.sourceScopes,files:sourceFiles,limits:input.limits};
const response={schema:'glp.authoring.claude-review-response.v1',recordedAt:timestamp,cohort:input.cohort,unitId:'07J',revision:input.revision,author:input.author,inputReview:{path:reportPath,sha256:sha(reportBytes),status:'ACTUAL_INITIAL_CLAUDE_REVIEW_NOT_APPROVAL'},canonical,sourceReceipt:sourcePath,findingDispositions:input.findingDispositions,preservedQualifiedQuestions:input.preservedQuestions,changes:input.changes,bilingualPairs,verification:stats,actualFocusedModelRecheck:{status:'BLOCKED_QUOTA',attemptedByThisLane:false,reason:'Root reported actual Claude CLI weekly HTTP429 quota from another lane and instructed no retries; this lane did not invoke Claude.'},review:draft.review,publicationAllowed:false,limits:input.limits};
const pack=['# Akal Ustat181-200 /07J continuation R1 author revision pack','','Author corrections only. Actual first Claude review is preserved. No follow-up model review performed; BLOCKED_QUOTA. All formal gates remain PENDING and publicationAllowed=false.','','Canonical before SHA-256: '+canonical.beforeSha256,'Canonical after SHA-256: '+canonical.sha256,'Original rows retained exactly:81. Manuscript regeneration is reserved to integration.',''];
for(const [i,p]of bilingualPairs.entries())pack.push('## '+(i+1)+' '+p.pointer+' ['+p.findings.join('; ')+']','','BEFORE EN',p.before.en,'','BEFORE PA',p.before.pa,'','AFTER EN',p.after.en,'','AFTER PA',p.after.pa,'');
pack.push('## Preserved questions','',...input.preservedQuestions.map(x=>'- '+x),'');
const request=[
'Focused Claude model review request — Akal Ustat181–200 /07J continuation R1',
'',
'STATUS: queued; not executed because root reported the actual Claude weekly quota (HTTP429) and instructed no retry.',
'This is not a model review report or approval. Review only; use Read, no edits or shell, no MCP.',
'',
'Read the full canonical draft, all81 pinned original rows, both languages, all three depths, word notes, and the exact before/after pack:',
path.join(base,draftPath),
'Expected current canonical SHA-256: '+canonical.sha256,
path.join(base,responsePath),
path.join(base,packPath),
path.join(base,sourcePath),
'',
'Initial actual Claude report (preserve its conclusions and review scope):',
path.join(base,reportPath),
'Initial report SHA-256: '+sha(reportBytes),
'',
'Inspect the complete local sources for every affected passage and continuation, including padarth and running arth:',
...sourceFiles.map(x=>x.path+' | SHA-256 '+x.sha256),
'',
'Check all14 finding dispositions in the response, including heading forms;187 search versus practice;185 skipped row;188 jeb;183 court/avatara identifications;193 padarth/arth distinction;195 both illumination readings;197 anomaly;192 allfour tokens;190 Punjabi gloss; and Punjabi form fixes.',
'Special author observation beyond the initial report: Sardara41 as well as Harbans128 appears to print ਸੰਤ at198 against pinned ਸਨਤ. Verify the images independently; retain disagreement explicitly.',
'Check EN/PA parity, whether any correction creates a new source attribution or grammar error, exact unchanged originals, and the source-reading scope. Do not infer fresh web access or whole-volume review.',
'Classify findings and quote only short relevant snippets. Distinguish structural validation from your actual content review. All independentEditorial, qualifiedGurbani and qualifiedPunjabi gates remain PENDING; publicationAllowed=false. Do not grant publication or qualified approval.',
'',
'Return a review report with actual model identity and exact scope; if blocked, return the real error without manufacturing a review.',
''
].join('\n');
const blocked={schema:'glp.focused-review-queue.v1',recordedAt:timestamp,cohort:input.cohort,unitId:'07J',revision:input.revision,status:'BLOCKED_QUOTA',attempted:false,actualReview:false,provider:'Claude CLI',reason:'Root reported the observed weekly HTTP429 quota from actual attempts in another lane and instructed no further invocation. No local attempt, completion, tokens or reset date is claimed.',canonical,request:{path:requestPath,sha256:sha(request)},priorActualReview:{path:reportPath,sha256:sha(reportBytes)},formalReview:draft.review,publicationAllowed:false};
const outputs=[[draftPath,afterBytes],[sourcePath,json(sourceReceipt)],[responsePath,json(response)],[validationPath,json({schema:'glp.draft-validation.v1',recordedAt:timestamp,canonical,...stats,limits:'Author-run structural/canonical checks only; no independent or qualified approval.'})],[packPath,pack.join('\n')],[requestPath,request],[blockedPath,json(blocked)]];
for(const [rel,bytes]of outputs)await fs.writeFile(path.join(base,rel),bytes);
for(const [rel,bytes]of outputs)assert.equal(sha(await read(rel)),sha(bytes),'Readback '+rel);
assert.equal(sha(await read(reportPath)),sha(reportBytes),'Actual report changed');
console.log(json({status:'AUTHOR_CORRECTIONS_VALIDATED_RECHECK_BLOCKED_QUOTA',canonical,verification:stats,outputs:outputs.map(([path,bytes])=>({path,sha256:sha(bytes)}))}));
