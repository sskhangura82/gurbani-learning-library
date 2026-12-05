"""Record actual review dispositions, pending requests and existing check evidence."""
import hashlib,json,shutil
from pathlib import Path
from datetime import datetime,timezone
W=Path(__file__).resolve().parents[1]
R=Path(__file__).resolve().parents[5]
P=R.parent
now=lambda:datetime.now(timezone.utc).isoformat(timespec='milliseconds').replace('+00:00','Z')
sha=lambda b:hashlib.sha256(b).hexdigest()
read=lambda p:json.loads((W/p).read_text())
write=lambda p,v:(W/p).write_text(json.dumps(v,ensure_ascii=False,indent=2)+'\n')
art=lambda p:{'path':p,'sha256':sha((W/p).read_bytes()),'bytes':(W/p).stat().st_size}
gate={'independentEditorial':'PENDING','qualifiedGurbani':'PENDING','qualifiedPunjabi':'PENDING'}

fail_paths=['review/claude-akal-211-271-continuation-r1-unread-tails-result.json','review/claude-akal-211-271-continuation-r1-unread-sn9-result.json']
failures=[]
for path in fail_paths:
 d=read(path)
 assert d.get('is_error') is True and d.get('usage',{}).get('input_tokens')==0 and d.get('usage',{}).get('output_tokens')==0
 failures.append({**art(path),'isError':True,'reportedSubtype':d.get('subtype'),'message':d.get('result'),'usage':d.get('usage'),'costUsd':d.get('total_cost_usd'),'modelReviewPerformed':False})
quota_path='review/claude-continuation-20261130-quota-block.json'
write(quota_path,{'schema':'glp.model-review-quota-block.v1','recordedAt':now(),'status':'BLOCKED_QUOTA','observedFailures':failures,
 'scope':'Two actual completion attempts for unread211–271inputs returned weekly-limit errors before any model tokens. No additional focused rechecks were invoked in the other correction lanes.',
 'resetCalendarDate':None,'automaticRetryScheduled':False,'limits':'The response mentions9am America/Los_Angeles but supplies no calendar date. Failed process artifacts are not review reports or approvals.'})

# Adapter binds the agent's existing response and source amendment without rewriting them.
response211='review/dasam-akal-ustat-211-271-continuation-r1-response.json'
source211='research/dasam-akal-ustat-211-271-continuation-r1-source-amendment.json'
d211=read(response211)
files211=[]
for sid,v in d211['drafts'].items():
 rel='drafts/dasam/'+sid+'.json';a=art(rel)
 assert a['sha256']==v['sha256']
 files211.append({'id':sid,**a,'beforeSha256':v['beforeSha256'],'changed':v['changed']})
binding211='review/claude-akal-ustat-211-271-continuation-r1-evidence-binding.json'
write(binding211,{'schema':'glp.authoring.current-evidence-binding.v1','recordedAt':now(),'cohort':'Akal Ustat211–271','status':'AUTHOR_CORRECTIONS_VERIFIED_MODEL_READING_INCOMPLETE_QUOTA_BLOCKED',
 'authorResponse':art(response211),'sourceAmendment':art(source211),'files':files211,
 'manuscript':{**art('review/dasam-akal-ustat-211-271.md'),'beforeSha256':'f6f837e73cf53bb531298cd62baf8318be4d9bdf254bc774cf75d53542a990d9'},
 'validation':art('review/dasam-akal-ustat-211-271-continuation-r1-validation.json'),
 'parity':art('review/dasam-akal-ustat-211-271-continuation-r1-manuscript-parity.json'),
 'review':gate,'publicationAllowed':False,'limits':'Artifact binding only; no new prose edit, model review, qualified approval or broader reading claim.'})

dispositions=read('research/review-dispositions.json')
lookup={c['key']:c for c in dispositions['cohorts']}
lookup['akal-ustat-91-160'].update({
 'modelStatus':'Actual precision recheck found no new material meaning error in the bounded R2 changes. Its two evidence-binding issues were author-corrected afterward; no later model recheck of that metadata amendment is claimed.',
 'latestReport':'review/claude-akal-ustat-91-160-precision-result.json',
 'reviewedManuscriptSha256':'454f5315952971ee83f0ec2633f9b96dcde23d839aefb1324c919f376a57d7c6',
 'latestAmendment':'review/claude-akal-ustat-91-160-evidence-binding-author-response.json',
 'postReviewChange':'Two source-reference arrays and two locator strings in LEZ were corrected; all authored EN/PA prose and GAU/TKA bytes remained unchanged. Historical R2 headword correction remains documented.',
 'latestReportReadingScope':'Precision report read the full bounded R2 pack, about900of4100manuscript lines and12sourceimages. It did not re-read the wholecohort or verify canonical hashes.',
 'openQuestions':['Actual precision report found no new meaning error in the changed R2strings; subsequent evidence metadata has no new model recheck.',
 'Qualified questions remain at101,146/154,147,159,160 and historical terminology114/118/150; source-image and grammar judgment remain distinct from model agreement.',
 'The previously withdrawn blanket geham claim stays withdrawn; supported Harbans house senses at92/98 are retained.']})
lookup['sireeraag-89-100'].update({
 'modelStatus':'Actual focused recheck confirmed the WJD clause-function and softening corrections with no new material error; optional precision and qualified questions remain.',
 'latestReport':'review/claude-sireeraag-89-100-focused-result.json',
 'reviewedManuscriptSha256':'5beed4edba61cd9aa28f7be1c98f9ff25a8b62f6ef75bb348c990a91b63a340f',
 'latestReportReadingScope':'Focused report read the complete WJD manuscript segment and complete Darpan50cachedtext. It did not re-review the other11drafts or independently verify HTML/hashes.',
 'postReviewChange':None,
 'openQuestions':['Focused report preserves eight residual precision observations; earlier optional observations are not all claimed resolved.',
 'Tense/modality parity, causal strength in Punjabi, never/always precision and body/person referents remain editorial or qualified matters.',
 'MPH abhimaan, previous-birth framing, Guru-as-Divine-form predicates and6CHreferents remain in the first report for qualified review.']})

new=[
 {'key':'akal-ustat-161-210','reviewedManuscriptSha256':'15eabbc696e1ccfa0918015cfc9eb71124da86a2251cc47c9106168573b3b370',
  'latestAmendment':'review/claude-akal-ustat-161-210-continuation-r1-author-response.json',
  'modelStatus':'Author corrections address nine material findings; the208glyph proposal is disputed with native-pixel evidence. Structural checks pass; actual focused Claude recheck is blocked by quota.',
  'latestReportReadingScope':'Initial report states full12draft manuscript, all29sourceimages and initialreceipt reading, before these revisions. It explicitly did not verify hashes, timestamps or canonical parity.',
  'request':'review/claude-akal-ustat-161-210-continuation-r1-focused-request.txt',
  'blocked':'review/claude-akal-ustat-161-210-continuation-r1-focused-blocked.json',
  'postReviewChange':'117prose strings plus bounded source metadata/reference amendments across12drafts; current334817byte manuscript has not been re-reviewed by Claude.',
  'openQuestions':['Actual recheck of all continuation-r1amendments remains unperformed, including the author dispute of208naas/naam.',
   '164localgloss;171quraan;178syntax;179sitsuti;197din;205scan/division;206raagi;207risht/dhrisht remain qualified.',
   '185negative scope,198Sant/Sanat and subject alternatives, Punjabi register and rights remain pending.']},
 {'key':'sireeraag-101-108','reviewedManuscriptSha256':'893a3ad450eb98d5563426a07285568254062bd6d0df54a200e656f02598ba00',
  'latestAmendment':'review/claude-sireeraag-101-108-continuation-r1-author-response.json',
  'modelStatus':'All eight material A findings have source-grounded author corrections; seven drafts changed and LA0 remains byte-identical. Actual focused Claude recheck is blocked by quota.',
  'latestReportReadingScope':'Actual initial report is retained. It predates the73canonical-field amendments; no correction closure is inferred from its process success.',
  'request':'review/claude-sireeraag-101-108-continuation-r1-focused-request.txt',
  'blocked':'review/claude-sireeraag-101-108-continuation-r1-focused-blocked.json',
  'postReviewChange':'66EN/PAprose strings and seven source locators changed; all214originalrows and identities remain unchanged.',
  'openQuestions':['Actual model follow-up remains unperformed.',
   '22Sagency differs between padarth and runningarth; this is disclosed without qualified adjudication.',
   'G6Zeight-stanza heading versus seven numbered stanzas, K4BcontextualNaam reading and Vyasa/Veda interpretation remain qualified.',
   'Full-cohort Simple attribution convention, the remaining C/D/E source and Punjabi observations, and rights remain open.']},
 {'key':'akal-ustat-211-271','reviewedManuscriptSha256':'f6f837e73cf53bb531298cd62baf8318be4d9bdf254bc774cf75d53542a990d9',
  'latestAmendment':binding211,
  'modelStatus':'Initial Claude manuscript reading is incomplete. Author corrections address M1–M12/M14–M19 and additional source findings;45bilingual pairs changed. Completion and focused review are blocked by quota.',
  'latestReportReadingScope':'Initial report did not finish the GT0tail or YWE252/tail and read no SN9teaching prose. It states all59sourceimages were read; source-image reading does not cover unread authored prose.',
  'firstPassReadingIncomplete':True,
  'request':'review/claude-akal-211-271-continuation-r1-post-correction-request.txt',
  'blocked':quota_path,
  'postReviewChange':'90EN/PAstrings changed acrossQJ3,GT0,YWE,SN9;MJVunchanged. Fresh corrected unread-input snapshots and an unexecuted request are saved.',
  'openQuestions':['Actual review completion of the recorded unread passages and recheck of current corrections remain unperformed.',
   'The author disputes the initial253surat-mout transcription: native-source detail supports surat-matt; no false death-related correction was applied.',
   'M13mediated272numbering linkage is deferred as the reviewer’s optional omission, not claimed corrected.',
   'Durga/Chandi attribution, historical textual boundaries and terminology, Punjabi quality and rights require qualified review.']},
 {'key':'sireeraag-109-116','reviewedManuscriptSha256':'093205db3b39903a14bbdd4a3e41954274172400cc4388fab9de4c7bbdfdd909',
  'latestAmendment':'review/claude-sireeraag-109-116-continuation-r1-author-response.json',
  'modelStatus':'All13Afindings have author dispositions and source-grounded amendments. All225originalrows are preserved; actual focused Claude recheck is blocked by quota.',
  'latestReportReadingScope':'Initial report states full manuscript/source reading but disclaims hash, source-identity and canonical-parity verification; it predates the current91field amendments.',
  'request':'review/claude-sireeraag-109-116-continuation-r1-request.txt',
  'blocked':quota_path,
  'postReviewChange':'37bilingual paragraphpairs, four additional prose fields, three source-ref arrays and ten locators changed. Current manuscript independently passes author structural checks only.',
  'openQuestions':['Actual model follow-up remains unperformed; all C1–C10qualifiedquestions remain open.',
   'NamedSource voice, inferred addressee/gender, source lexical choices and Punjabi register remain qualified matters.',
   'Current cached HTML hashes match initialretrieval; extractedtext bytes differ. Prior whitespace/BOM equivalence is preserved as historical evidence and was not rerun because the earlier temporarycache is absent.']}
]
for c in new:
 request=c.pop('request');blocked=c.pop('blocked')
 c['latestReport']='review/claude-'+c['key']+'-result.json'
 c['pendingRecheck']={'status':'BLOCKED_QUOTA','attemptedForCurrentCorrectedManuscript':False,'requestPaths':[request],'blockedEvidencePaths':list(dict.fromkeys([blocked,quota_path])),
  'automaticRetryScheduled':False,'reason':'Actual weekly-limit errors are preserved; no reset calendar date inferred.'}
 assert (W/c['latestReport']).exists() and (W/c['latestAmendment']).exists() and (W/request).exists()
 lookup[c['key']]=c
configs=read('research/cohorts.json')
for c in configs:
 if c['key'] in lookup:c['currentRevisionEvidence']=lookup[c['key']]['latestAmendment']
 if c['key']=='akal-ustat-161-210':c['evidenceAliases']=list(dict.fromkeys(c.get('evidenceAliases',[])+['akal-161-210']))
 if c['key']=='akal-ustat-211-271':c['evidenceAliases']=list(dict.fromkeys(c.get('evidenceAliases',[])+['akal-211-271']))
dispositions['recordedAt']=now()
dispositions['cohorts']=[lookup[c['key']] for c in configs]
write('research/review-dispositions.json',dispositions)
write('research/cohorts.json',configs)

checkdir=P/'continuation-ci-20261130-wz59iivx'
summary=json.loads((checkdir/'summary.json').read_text())
assert len(summary['results'])==9 and all(r['exitCode']==0 for r in summary['results'])
target=W/'review/continuation-20261130-checks';target.mkdir(exist_ok=True)
for item in summary['results']:
 source=Path(item['logPath']);destination=target/source.name
 shutil.copy2(source,destination)
 item['originalLogPath']=item['logPath'];item['logPath']=str(destination.relative_to(W));item['logSha256']=sha(destination.read_bytes())
summary.update({'schema':'glp.existing-local-checks.v1','testCount':123,'failedTests':0,'scope':'Existing checks on the current authoring worktree before final generatedmetadata and commit. No semantic or qualified approval.','newTestCodeAdded':False})
write('review/continuation-20261130-checks/summary.json',summary)
print(json.dumps({'cohorts':len(configs),'blockedRechecks':4,'incompleteFirstPass':['akal-ustat-211-271'],'savedCheckCommands':9,'passedTests':123,'evidenceBinding211':binding211}))
