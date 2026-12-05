// Strict source-bound validation for this cohort; no approval or runtime writes.
import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {validateDraft, authoringTemplate} from '../../../../../tools/full-granth-lesson-intake.mjs';

const base = new URL('../', import.meta.url);
const ids = ['08E', '07J', 'FUG', '6FF', '4QB', 'KMZ', 'LQ3', '6RM', 'V9L', 'Y74', 'ALS', '5BH'];
const sha = value => createHash('sha256').update(value).digest('hex');
const inputs = JSON.parse(await fs.readFile(new URL('research/dasam-akal-ustat-161-210-research-checkpoint.json',base),'utf8'));
const results=[];
for (const id of ids) {
  const raw=await fs.readFile(new URL(`drafts/dasam/${id}.json`,base));
  const draft=JSON.parse(raw);
  const result=await validateDraft(draft);
  const pristine=await authoringTemplate('dasam',id);
  if (JSON.stringify(pristine.original)!==JSON.stringify(draft.original)) throw Error('ORIGINAL_CHANGED');
  if (JSON.stringify(pristine.identity)!==JSON.stringify(draft.identity)) throw Error('IDENTITY_CHANGED');
  const input=inputs.templates.find(x=>x.id===id);
  if (JSON.stringify(input.identity)!==JSON.stringify(draft.identity)) throw Error('INTAKE_IDENTITY_CHANGED');
  results.push({...result,rawBytes:raw.length,rawSha256:sha(raw),inputTemplateRawSha256:input.rawSha256,
    originalObjectAndIdentityEqualVerifiedTemplate:true,
    bilingualParagraphs:draft.sections.reduce((sum,s)=>sum+s.simple.length+s.detailed.length+s.deep.length,0),
    wordNotes:draft.wordNotes.length,sourceReferences:draft.sources.length});
}
const report={schema:'glp.authoring.cohort-validation.v1',validatedAt:new Date().toISOString(),
  status:'ALL_TWELVE_STRUCTURALLY_VALID_DRAFT_ONLY',results,
  totalSourceRows:results.reduce((sum,r)=>sum+r.sourceRows,0),
  totalSections:results.reduce((sum,r)=>sum+r.sections,0),
  totalBilingualParagraphs:results.reduce((sum,r)=>sum+r.bilingualParagraphs,0),
  totalWordNotes:results.reduce((sum,r)=>sum+r.wordNotes,0),
  publicationAllowed:false,
  limits:'Source identity, whole-group structure and language/depth coverage only. This does not establish semantic, doctrinal, rights or Punjabi approval. All three gates remain PENDING.'};
await fs.writeFile(new URL('review/dasam-akal-ustat-161-210-continuation-r1-validation.json',base),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report,null,2));
