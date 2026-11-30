import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';

const base = new URL('../', import.meta.url);
const sha = raw => createHash('sha256').update(raw).digest('hex');
const read = async name => JSON.parse(await fs.readFile(new URL(name,base),'utf8'));
const configs = await read('research/cohorts.json');
const dispositions = await read('research/review-dispositions.json');
const names = await fs.readdir(new URL('review/',base));
const artifact = async path => {const bytes=await fs.readFile(new URL(path,base)); return {path,sha256:sha(bytes),bytes:bytes.length};};
const cohorts = [];
for (const config of configs) {
  let manuscript;
  try {manuscript=await artifact(config.manuscript);await fs.access(new URL(config.initialReceipt,base));}
  catch {continue;}
  const disposition=dispositions.cohorts.find(c=>c.key===config.key);
  const reportChain=[];
  for(const phase of ['', '-focused', '-precision', '-grammar', '-continuation-r1-focused', '-r2-actual']) {
    const name=`claude-${config.key}${phase}-result.json`;
    if(!names.includes(name))continue;
    const result=await read('review/'+name);
    reportChain.push({...await artifact('review/'+name),phase:phase.slice(1)||'first',
      successful:result.type==='result'&&result.subtype==='success'&&result.is_error===false,
      modelUsage:Object.keys(result.modelUsage??{}),findings:'review/'+name.replace('-result.json','-findings.md'),
      scope:'Only the actual reading coverage stated inside this report. Process success is not approval.'});
  }
  if(disposition&&!reportChain.some(r=>r.path===disposition.latestReport&&r.successful))throw Error('Missing latest successful report '+config.key);
  const amendment=await artifact(disposition?.latestAmendment??config.currentRevisionEvidence??config.initialReceipt);
  const pendingRecheck=disposition?.pendingRecheck?{...disposition.pendingRecheck,
    requests:await Promise.all((disposition.pendingRecheck.requestPaths??[]).map(artifact)),
    blockedEvidence:await Promise.all((disposition.pendingRecheck.blockedEvidencePaths??[]).map(artifact))}:null;
  cohorts.push({key:config.key,title:config.title,groups:config.ids.length,currentManuscript:manuscript.path,
    currentManuscriptSha256:manuscript.sha256,currentManuscriptBytes:manuscript.bytes,
    modelStatus:disposition?.modelStatus??'Written; first independent Claude review not yet performed.',
    reviewedManuscriptSha256:disposition?.reviewedManuscriptSha256??null,
    currentManuscriptMatchesLatestReviewedBytes:disposition?manuscript.sha256===disposition.reviewedManuscriptSha256:false,
    postReviewChange:disposition?.postReviewChange??null,
    latestReportReadingScope:disposition?.latestReportReadingScope??(reportChain.length?'Only the actual reading scope stated in the saved report; no additional full-cohort coverage is inferred.':'No model review has been performed for this cohort; no model reading scope is claimed.'),
    firstPassReadingIncomplete:disposition?.firstPassReadingIncomplete??false,
    pendingRecheck,
    latestAmendment:amendment,reportChain,openQuestions:disposition?.openQuestions??config.openQuestions??['First model review and all qualified review remain outstanding.'],
    ...(config.firstReviewRequest?{pendingFirstReview:{status:'UNPERFORMED_NO_CLAUDE_CALL',request:await artifact(config.firstReviewRequest),automaticRetryScheduled:false}}:{}),
    formalReview:'PENDING',gates:{independentEditorial:'PENDING',qualifiedGurbani:'PENDING',qualifiedPunjabi:'PENDING'},publicationAllowed:false});
}
const status={schema:'glp.current-model-review-status.v1',recordedAt:new Date().toISOString(),
  scope:'Links current manuscripts to the actual report and amendment chains. A later manuscript is not retroactively covered by an earlier report.',
  reportCount:cohorts.reduce((n,c)=>n+c.reportChain.length,0),
  quotaBlockedRecheckCohorts:cohorts.filter(c=>c.pendingRecheck?.status==='BLOCKED_QUOTA').map(c=>c.key),
  knownIncompleteFirstPassCohorts:cohorts.filter(c=>c.firstPassReadingIncomplete).map(c=>c.key),
  qualifiedApprovals:0,newAdmissions:0,newPublications:0,cohorts,
  limits:['Model review is not a qualified Gurbani or Punjabi judgment or formal independent editorial approval.',
    'Author disposition labels summarize the report and source response; the exact report remains the evidence of reading scope.',
    'Current manuscript hashes are recorded here, while structural and source identity checks are performed separately.',
    'Held textual uncertainty is not resolved by repeated model agreement or confidence.']};
await fs.writeFile(new URL('review/review-status.json',base),JSON.stringify(status,null,2)+'\n');
console.log(JSON.stringify({cohorts:cohorts.length,reports:status.reportCount,qualifiedApprovals:0},null,2));
