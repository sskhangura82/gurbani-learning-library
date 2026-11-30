"""Bind the combined twelve-draft author response to exact current artifacts."""
import hashlib,json,subprocess
from pathlib import Path
from datetime import datetime,timezone
W=Path(__file__).resolve().parents[1]
R=Path(__file__).resolve().parents[5]
P=R.parent
sha=lambda b:hashlib.sha256(b).hexdigest()
now=lambda:datetime.now(timezone.utc).isoformat(timespec='milliseconds').replace('+00:00','Z')
read=lambda rel:json.loads((W/rel).read_text())
artifact=lambda rel:{'path':rel,'sha256':sha((W/rel).read_bytes()),'bytes':(W/rel).stat().st_size}
ids=['08E','07J','FUG','6FF','4QB','KMZ','LQ3','6RM','V9L','Y74','ALS','5BH']
before_manuscript=subprocess.check_output(['git','show','HEAD:'+str((W/'review/dasam-akal-ustat-161-210.md').relative_to(R))],cwd=R)
assert sha(before_manuscript)=='15eabbc696e1ccfa0918015cfc9eb71124da86a2251cc47c9106168573b3b370'
changes=[];files=[]
def diff(a,b,path):
    if a==b:return
    if isinstance(a,dict) and isinstance(b,dict):
        for key in sorted(set(a)|set(b)):diff(a.get(key),b.get(key),path+[key])
    elif isinstance(a,list) and isinstance(b,list) and len(a)==len(b):
        for i,(x,y) in enumerate(zip(a,b)):diff(x,y,path+[i])
    else:changes.append({'path':path,'before':a,'after':b})
for sid in ids:
    rel='drafts/dasam/'+sid+'.json'
    oldraw=subprocess.check_output(['git','show','HEAD:'+str((W/rel).relative_to(R))],cwd=R)
    raw=(W/rel).read_bytes();old=json.loads(oldraw);new=json.loads(raw)
    for key in ['schema','status','publicationAllowed','identity','original','author','review','rights']:
        assert old[key]==new[key],f'PROTECTED_CHANGED:{sid}:{key}'
    assert '\ufffd' not in raw.decode()
    first=len(changes);diff(old,new,[sid]);last=len(changes)
    files.append({'id':sid,**artifact(rel),'beforeSha256':sha(oldraw),'changedRecords':last-first,'sourceRows':len(new['original']['lines']),'originalAndIdentityUnchanged':True})
validation=read('review/dasam-akal-ustat-161-210-continuation-r1-validation.json')
parity=read('review/dasam-akal-ustat-161-210-continuation-r1-manuscript-parity.json')
assert len(validation['results'])==12 and validation['totalSourceRows']==192
assert all(r['originalObjectAndIdentityEqualVerifiedTemplate'] for r in validation['results'])
assert parity['sha256']==sha((W/parity['path']).read_bytes())
assert (W/parity['path']).read_text().count('### Word notes')==11

dispositions=[
('3.1','AUTHOR_CORRECTED','Removed fabricated bidhi/bridhi difference; separately recorded162 printed sudhi/arth buddhi.'),
('3.2','AUTHOR_CORRECTED','Removed Harbans adeh/bodiless claims in163–164; retained qualified glyph precision.'),
('3.3','AUTHOR_CORRECTED','Removed imported local hostility gloss from164; exact local force remains qualified.'),
('3.4','AUTHOR_CORRECTED','Harbans soch/worry distinguished from Sardara sok/heat.'),
('3.5','DISPUTED_SOURCE_GLYPH_CLAIM','Native pixels confirm Sardara originalverse naas and runningarth naam. Existing distinction retained and made explicit; two ChatGPT authoring agents agreed, not a Claude recheck.'),
('3.6','AUTHOR_CORRECTED','Separated Sardara Note1 from the separately attributed Nabha quotation; corrected ten headings, two Deep passages and source declarations.'),
('3.7','AUTHOR_CORRECTED','Restored formlessness as predicate of His raag/colour in175 in both languages.'),
('3.8','AUTHOR_CORRECTED','Restored ghaalna/toil, distinguished su/sram worddivision from a different lexeme, kept residual first-clause scan wording qualified.'),
('3.9','AUTHOR_CORRECTED','Harbans ruamal versus Sardara rual short-u and pinned rual long-u distinguished.'),
('3.10','AUTHOR_CORRECTED','Attributed Sardara searching and Harbans devotional practice separately at187.')]
response={
 'schema':'glp.authoring.claude-review-response.v1','cohort':'Akal Ustat161–210','revision':'CONTINUATION_R1',
 'recordedAt':now(),'status':'AUTHOR_CORRECTIONS_STRUCTURALLY_VERIFIED_ACTUAL_RECHECK_BLOCKED_QUOTA',
 'initialReport':artifact('review/claude-akal-ustat-161-210-result.json'),
 'initialFindings':artifact('review/claude-akal-ustat-161-210-findings.md'),
 'initialReviewedManuscriptSha256':sha(before_manuscript),
 'initialReadingScope':'The actual initial report states full manuscript, all29source images and initial receipt reading. It explicitly disclaims hashes, byte counts, timestamp validation and canonical parity verification. It predates every continuation-r1 amendment.',
 'authorSubresponses':[artifact('review/claude-akal-ustat-161-210-continuation-r1-root-author-response.json'),artifact('review/claude-akal-ustat-161-210-continuation07j-r1-author-response.json')],
 'sourceReinspections':[artifact('research/dasam-akal-ustat-161-210-continuation-r1-source-inspection.json'),artifact('research/dasam-akal-ustat-161-210-continuation07j-r1-source-receipt.json')],
 'materialFindingDispositions':[{'id':i,'status':s,'reason':reason} for i,s,reason in dispositions],
 'additionalFindings':'4.1–4.16 receive source-grounded author amendments.5.1–5.5 receive targeted parity, transliteration, duplicate-paragraph and empty-heading corrections. Selected Punjabi wording from6 is amended; no global house-style approval is claimed.',
 'boundedAuthorQA':{'performer':'Separate ChatGPT agent /root/pr_checks','scope':'Applied the then132-operation root patch only in memory; checked before-values, affected changed/unchanged prose and local ref resolution. No independent source-image inspection of disputed208 by that QA agent, no full07Jsemantic re-review, no Claude recheck.',
   'followupsApplied':['Normalized actual clock second-resolution timestamp to millisecond ISO format.','Bound205/209comparisons in210 and200comparison in201 to explicit inspected source scopes.','Clarified205worddivision in Deep.','Suppressed empty Word notes heading in6FF.','Bound172wordnote comparison to an explicitly inspected192source.']},
 'files':files,'changes':changes,
 'manuscript':{**artifact('review/dasam-akal-ustat-161-210.md'),'beforeSha256':sha(before_manuscript),'currentBytesNotReviewedByClaude':True},
 'validation':artifact('review/dasam-akal-ustat-161-210-continuation-r1-validation.json'),
 'parity':artifact('review/dasam-akal-ustat-161-210-continuation-r1-manuscript-parity.json'),
 'verifiedCounts':{'drafts':12,'sourceRows':192,'sections':62,'bilingualParagraphs':236,'wordNotes':44,'reflections':12},
 'qualifiedQuestions':['164exactlocaladvaikhforce;163glyphs and heading short/long-u witnesses.','171quraan;178gaadhsyntax;179sitsuti;197din;205first-clause scan and worddivision;206raagi;207risht/dhrisht.','185negative scope and named social classifications;198subject disagreement and Sant/Sanat witnesses.','208source-internal naas/naam disagreement remains a qualified issue despite author native-pixel inspection.','Punjabi register, named-attribution house style, and rights remain formal review matters.'],
 'actualModelRecheck':{'status':'BLOCKED_QUOTA','attemptedForThisRevision':False,'requestPath':'review/claude-akal-ustat-161-210-continuation-r1-focused-request.txt','reason':'Actual concurrent211–271completion attempts returned weekly-limit429. No additional root review invocation, scheduled retry or reset date is claimed.'},
 'review':{'independentEditorial':'PENDING','qualifiedGurbani':'PENDING','qualifiedPunjabi':'PENDING'},'publicationAllowed':False,
 'limits':'Author dispositions are not reviewer closure. Earlier source/review evidence remains historical; current manuscript bytes and corrections require actual model follow-up and all qualified gates.'
}
response_path='review/claude-akal-ustat-161-210-continuation-r1-author-response.json'
(W/response_path).write_text(json.dumps(response,ensure_ascii=False,indent=2)+'\n')
pack=['# Akal Ustat161–210 continuation R1 — exact author amendment pack','',
 'Author changes only. Actual Claude follow-up blocked by quota. All formal gates PENDING.',
 '','Pre-revision manuscript SHA-256: '+sha(before_manuscript),
 'Current manuscript SHA-256: '+response['manuscript']['sha256'],'']
for i,c in enumerate(changes,1):
    pack += ['## '+str(i)+' — '+'.'.join(map(str,c['path'])),'','Before:','```json',json.dumps(c['before'],ensure_ascii=False,indent=2),'```','','After:','```json',json.dumps(c['after'],ensure_ascii=False,indent=2),'```','']
pack_path='review/claude-akal-ustat-161-210-continuation-r1-revision-pack.md'
(W/pack_path).write_text('\n'.join(pack).rstrip()+'\n')
request_path='review/claude-akal-ustat-161-210-continuation-r1-focused-request.txt'
request=f'''You are the actual independent model reviewer, not a qualified gate approver. This is an unexecuted prepared follow-up request.

Repository: {R}
Wave: {W}
Current manuscript: {W / response['manuscript']['path']}
Current manuscript SHA-256 supplied by author: {response['manuscript']['sha256']}
Initial actual findings: {W / 'review/claude-akal-ustat-161-210-findings.md'}
Exact complete before/after pack: {W / pack_path}
Combined author response: {W / response_path}
Source reinspection and image derivation record: {W / 'research/dasam-akal-ustat-161-210-continuation-r1-source-inspection.json'}
07J source record: {W / 'research/dasam-akal-ustat-161-210-continuation07j-r1-source-receipt.json'}

Read the complete amendment pack, all changed current passages in both languages with surrounding Simple/Detailed/Deep context, and every directly relevant full source page or spread. Check the canonical JSON source references for the amended comparisons. State exact files/ranges/images read and anything unread; if scope is bounded, do not call it a full12draft re-review. Author-provided hashes and validation are not independently verified merely by reading them.

Source pages: Harbans111–130 at {P / 'review-sources/harbans-singh-akal-ustat-pages'}; Sardara34–42 at {P / 'review-sources/sardara-singh-akal-ustat-pages'}. Full-spread derivatives and native detail crops at {P / 'review-sources/root-inspection-161-210-jpeg'} have exact derivation hashes in the reinspection record. Read page continuations and distinguish printed verse, padarth and running arth. Do not read just snippets when the complete passage is needed.

Resolve the author dispositions for3.1–3.10, all16source distinctions in4, and targeted bilingual/renderer changes. Pay particular attention to DISPUTED3.5: the author native-resolution detail shows originalverse ਨਾਸ but runningarth ਨਾਮ. Independently inspect the image before agreeing or disagreeing; do not defer to a prior model assertion. At205, inspect ਘਾਲਣਾ and ਸੁਸ੍ਰਮ versus pinned ਸੁ ਸ੍ਰਮ; remaining first-clause wording is held. At201–210, distinguish Sardara Note1 from the separate Nabha quotation across printed80–81; no direct Nabha-book consultation has occurred.

Return remaining material errors, accepted/disputed corrections with source evidence, new regressions, exact reading scope and qualified questions. Original Gurbani/identity/rights/gates must not be changed. All formal review gates remain PENDING and publicationAllowed false. Make no edits, admissions, merges or releases. Do not claim finished review of unread text.
'''
(W/request_path).write_text(request)
blocked={'schema':'glp.model-review-blocked.v1','recordedAt':now(),'status':'BLOCKED_QUOTA','invoked':False,
 'request':artifact(request_path),'manuscript':response['manuscript'],'authorResponse':artifact(response_path),'revisionPack':artifact(pack_path),
 'reason':response['actualModelRecheck']['reason'],'resetDate':None,'automaticRetryScheduled':False,'qualifiedApproval':False,'publicationAllowed':False}
(W/'review/claude-akal-ustat-161-210-continuation-r1-focused-blocked.json').write_text(json.dumps(blocked,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'status':response['status'],'changedRecords':len(changes),'proseStringChanges':sum(isinstance(c['after'],str) and c['path'][1] in ['sections','wordNotes'] for c in changes),'drafts':len(files),'sourceRows':192,'manuscriptSha256':response['manuscript']['sha256']}))
