"""Apply the bounded, recorded author amendments; no review approval or publication.

Run once against the recorded pre-revision bytes. Re-running after application
intentionally fails the input hashes instead of overwriting historical evidence.
07J is amended separately and is never written by this script.
"""
import copy
import hashlib
import json
from datetime import datetime, timezone
from pathlib import Path

W = Path(__file__).resolve().parents[1]
R = Path(__file__).resolve().parents[5]
P = R.parent
SHA = lambda b: hashlib.sha256(b).hexdigest()
NOW = lambda: datetime.now(timezone.utc).isoformat(timespec='milliseconds').replace('+00:00','Z')
patch_path = W/'research/akal-161-210-continuation-r1-root-patch.json'
patch = json.loads(patch_path.read_text())
response_path = W/'review/claude-akal-ustat-161-210-continuation-r1-root-author-response.json'
assert not response_path.exists(), 'AUTHOR_RESPONSE_ALREADY_EXISTS'
before = {}
after = {}
for sid, expected in patch['beforeRawSha256'].items():
    path = W/'drafts/dasam'/f'{sid}.json'
    data = path.read_bytes()
    assert SHA(data) == expected, f'INPUT_HASH_CHANGED:{sid}'
    before[sid] = json.loads(data)
    after[sid] = copy.deepcopy(before[sid])
for op in patch['operations']:
    node = after[op['draftId']]
    for part in op['path'][:-1]: node = node[part]
    assert node[op['path'][-1]] == op['before'], f'BEFORE_MISMATCH:{op["draftId"]}:{op["path"]}'
    node[op['path'][-1]] = copy.deepcopy(op['after'])
for sid, draft in after.items():
    for key in ['identity','original','author','review','rights','schema','status','publicationAllowed']:
        assert draft[key] == before[sid][key], f'PROTECTED_CHANGED:{sid}:{key}'
    assert draft['publicationAllowed'] is False
    assert '\ufffd' not in json.dumps(draft,ensure_ascii=False)

sources = P/'review-sources'
observed = []
for series, numbers, folder in [
    ('Harbans Singh', range(111,131), 'harbans-singh-akal-ustat-pages'),
    ('Sardara Singh', range(34,43), 'sardara-singh-akal-ustat-pages')]:
    for number in numbers:
        path = sources/folder/f'page-{number:03d}.png'
        observed.append({'author':series,'pdfPage':number,'path':str(path),'sha256':SHA(path.read_bytes()),
          'inspection':'COMPLETE_PAGE_OR_SPREAD_VISUALLY_READ_BY_CHATGPT_AUTHOR',
          'scope':'Original quoted verse, padarth, running arth, continuation and visible local notes; no claim of the later Harbans answer essay beyond PDF130.'})
derivations = json.loads((sources/'root-inspection-161-210-jpeg/derivation.json').read_text())
details = json.loads((sources/'root-inspection-161-210-jpeg/detail-derivation.json').read_text())
for record in derivations+details:
    assert SHA(Path(record['source']).read_bytes()) == record['sourceSha256']
    assert SHA(Path(record['derived']).read_bytes()) == record['derivedSha256']
inspection = {
  'schema':'glp.author-source-reinspection.v1', 'cohortId':patch['cohortId'],
  'completedAt':patch['reinspectionCompletedAt'],
  'timestampResolution':'Clock tool reported whole UTC seconds; .000 milliseconds is ISO normalization, not a claim of finer time resolution.',
  'recordedAt':NOW(), 'inspector':'ChatGPT author, not an independent or qualified approval',
  'status':'FULL_BOUNDED_SOURCE_REINSPECTION_RECORDED', 'completeImagesInspected':observed,
  'fullSpreadDerivations':derivations, 'supplementalNativePixelDetails':details,
  'derivedImageLimits':'Sardara full spreads were viewed as aspect-preserving 2400px JPEG derivatives. The original PNG bytes were hashed; no claim of viewing every original full-resolution PNG is made. Native-resolution detail crops were additionally viewed for the disputed205/208 typography.',
  'materialObservations':[
    {'findingIds':['3.1'],'observation':'Harbans111–112 and Sardara34–35 show bridh-type gift forms, not a bidhi-versus-bridhi contrast; Sardara162 printed sudhi versus arth buddhi is separately recorded.'},
    {'findingIds':['3.2','3.3'],'observation':'Harbans112–113 and Sardara35 support faultlessness at163; the local164 explanations repeat dvaikh rather than supplying the claimed adeh/bodiless or fuller hostility gloss.'},
    {'findingIds':['3.4'],'observation':'Harbans116 prints soch and explains worry; Sardara36 prints sok and explains heat.'},
    {'findingIds':['3.5'],'observation':'Sardara42 original quote has ਨਾਸ, but running arth has ਨਾਮ. Root and another ChatGPT authoring agent independently viewed the native detail and agree; Claude’s contrary glyph claim is disputed, not silently accepted.'},
    {'findingIds':['3.6'],'observation':'Sardara42 Note1 describes the opening and nine question dohras; the no-answer claim is in the separately introduced quotation attributed to Nabha Gurmat Sudhakar22, continued across printed80–81. Harbans129–130 supplies its own framing. No direct Nabha-book inspection claimed.'},
    {'findingIds':['3.7'],'observation':'Harbans117 and Sardara37 predicate formlessness of His raag/colour, rather than making those the agents trying to impose a form.'},
    {'findingIds':['3.8'],'observation':'Sardara41 native detail supports ghaalna/toil in the arth; exact first-clause print and word division remain qualified.'},
    {'findingIds':['4.1','4.2','4.4','4.9','4.10','4.11','4.13','4.14','4.15'],'observation':'Local original-print, padarth and running-arth distinctions are kept separate in the corresponding amendment operations. See the complete before/after patch.'}
  ],
  'limits':'Author source checks only. No claim that all initial reviewer findings were correct, that Claude saw these revisions, or that any formal review gate has closed.',
  'publicationAllowed':False
}
inspection_path = W/'research/dasam-akal-ustat-161-210-continuation-r1-source-inspection.json'
inspection_path.write_text(json.dumps(inspection,ensure_ascii=False,indent=2)+'\n')

outputs = []
for sid,draft in after.items():
    path = W/'drafts/dasam'/f'{sid}.json'
    path.write_text(json.dumps(draft,ensure_ascii=False,indent=2)+'\n')
    outputs.append({'id':sid,'path':str(path.relative_to(W)),
      'beforeRawSha256':patch['beforeRawSha256'][sid],'afterRawSha256':SHA(path.read_bytes()),
      'originalAndIdentityPreserved':True,
      'operations':sum(op['draftId']==sid for op in patch['operations'])})
response = {
 'schema':'glp.author-review-response.v1','cohortId':patch['cohortId'],'createdAt':NOW(),
 'status':'AUTHOR_CORRECTIONS_APPLIED_PENDING_INDEPENDENT_RECHECK',
 'scope':patch['scope'],'actualReviewer':'Claude first-pass report remains unchanged; no new Claude review performed',
 'actualInitialReport':'review/claude-akal-ustat-161-210-findings.md',
 'initialReviewedManuscriptSha256':'15eabbc696e1ccfa0918015cfc9eb71124da86a2251cc47c9106168573b3b370',
 'beforeAfterPatch':str(patch_path.relative_to(W)),'beforeAfterPatchSha256':SHA(patch_path.read_bytes()),
 'sourceInspection':str(inspection_path.relative_to(W)),'sourceInspectionSha256':SHA(inspection_path.read_bytes()),
 'changedDrafts':outputs,'operationCount':len(patch['operations']),
 'disputedFinding':patch['disputedFinding'],
 'recheck':{'status':'BLOCKED_QUOTA','invoked':False,'reason':'Actual Claude completion attempts in the parallel211–271 lane returned weekly-limit429; no redundant call attempted here.'},
 'formalGates':{'independentEditorial':'PENDING','qualifiedGurbani':'PENDING','qualifiedPunjabi':'PENDING'},
 'publicationAllowed':False,
 'limits':'This root subresponse covers11drafts. Combine with the separately recorded07J amendments, regenerated manuscript and strict validation before reporting the whole161–210cohort as structurally checked.'
}
response_path.write_text(json.dumps(response,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'status':response['status'],'drafts':len(outputs),'operations':len(patch['operations']),'response':str(response_path.relative_to(W)),'sourceImages':len(observed)}))
