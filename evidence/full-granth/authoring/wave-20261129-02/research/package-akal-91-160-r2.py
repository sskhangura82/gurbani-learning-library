"""Package the bounded R2 evidence, independently replaying the exact R1-to-R2 diff."""
from pathlib import Path
import copy,datetime,hashlib,json,subprocess
B=Path(__file__).resolve().parent.parent
ROOT=B.parents[3]
BASELINE='73ec2365b834f7da99724e48b19a10323d4c83ff'
sha=lambda b:hashlib.sha256(b).hexdigest()
dump=lambda x:json.dumps(x,ensure_ascii=False,indent=2)+'\n'
record=json.loads((B/'research/dasam-akal-ustat-91-160-r2-changes.json').read_text())
source=json.loads((B/'research/dasam-akal-ustat-91-160-r2-source-reinspection.json').read_text())
validation=json.loads((B/'review/dasam-akal-ustat-91-160-r2-validation.json').read_text())
parity=json.loads((B/'review/dasam-akal-ustat-91-160-r2-manuscript-parity.json').read_text())
md=(B/'review/dasam-akal-ustat-91-160.md').read_text()

def flat_diff(a,b,p=''):
 if type(a)!=type(b):return [(p,a,b)]
 if isinstance(a,dict):
  assert set(a)==set(b)
  return sum((flat_diff(a[k],b[k],p+'/'+k) for k in a),[])
 if isinstance(a,list):
  assert len(a)==len(b)
  return sum((flat_diff(x,y,p+'/'+str(i)) for i,(x,y) in enumerate(zip(a,b))),[])
 return [] if a==b else [(p,a,b)]

outputs=[];all_diff=[];drafts={}
for id in ['LEZ','GAU','TKA']:
 rel=f'evidence/full-granth/authoring/wave-20261129-02/drafts/dasam/{id}.json'
 raw_before=subprocess.check_output(['git','show',BASELINE+':'+rel],cwd=ROOT)
 assert sha(raw_before)==record['baselineRawSha256'][id]
 old=json.loads(raw_before);raw=(B/f'drafts/dasam/{id}.json').read_bytes();d=json.loads(raw);drafts[id]=d
 diffs=flat_diff(old,d)
 expected=[(c['pointer'],c['before'],c['after']) for c in record['changes'] if c['unitId']==id]
 assert sorted(diffs)==sorted(expected)
 replay=copy.deepcopy(old)
 for pointer,before,after in expected:
  obj=replay;bits=pointer.strip('/').split('/')
  for bit in bits[:-1]:obj=obj[int(bit)] if isinstance(obj,list) else obj[bit]
  key=int(bits[-1]) if isinstance(obj,list) else bits[-1]
  assert obj[key]==before;obj[key]=after
 assert replay==d
 result=next(x for x in validation['results'] if x['identity']['unitId']==id)
 assert result['rawSha256']==sha(raw)
 assert f"Canonical draft SHA-256: `{result['draftSha256']}`" in md
 assert f"Original unit SHA-256: `{d['identity']['unitSha256']}`" in md
 for field in ['original','identity','rights','review','publicationAllowed']:assert old[field]==d[field]
 all_diff.extend((id,*x) for x in diffs)
 outputs.append({'id':id,'path':f'drafts/dasam/{id}.json','rawSha256':sha(raw),'normalizedSha256':result['draftSha256'],'bytes':len(raw),'unchangedFromR1':not diffs,'changedFields':len(diffs)})
assert len(all_diff)==14
assert sha(md.encode())==parity['sha256'] and len(md.encode())==parity['bytes']
assert md.endswith('\n') and not md.endswith('\n\n')
for rel,want in record['preservedHistory'].items():assert sha((B/rel).read_bytes())==want,rel

finding_specs=[
 ('R2-1','ACCEPTED_CORRECTED',['HarbansPDF89 printed84, full110 padarth and arth','SardaraPDF28 printed53,110 arth','HarbansPDF91 printed86,115 arth'],
  'The disease-free sense at110 is specifically supported by Harbans’s running arth, while his padarth and Sardara’s running arth support removal. Deep110 and its word note now state the full split in both languages. The115 comparison remains local and distinct.'),
 ('R2-2','ACCEPTED_NARROWED',['HarbansPDF97 printed92,128 padarth','SardaraPDF30 printed57,128 padarth','SardaraPDF32 printed60,139 padarth'],
  'Both local128 sources give Brahma’s day and4,320,000,000 years; only Harbans explicitly names the Puranas there. Detailed128 now attributes that label locally to Harbans. Sardara’s explicit Puranic attribution at139 was separately confirmed, without importing it into his128 entry.'),
 ('R2-3','ACCEPTED_CORRECTED',['HarbansPDF80 printed75,91 padarth and arth','SardaraPDF25 printed47,91 padarth and arth'],
  'Detailed91 replaces hostility with deceit/treachery in English and makes the Punjabi ਧੋਖਾ/ਧਰੋਹ explanation explicit. Both local sources support the corrected meaning; the original ਦ੍ਰੋਹੰ is unchanged.'),
 ('R2-4','ALREADY_SATISFIED_IN_R1_NO_CANONICAL_CHANGE',['HarbansPDF102 printed97,141 padarth and arth','SardaraPDF32 printed60–61,141 padarth and arth','R1canonicalTKA141Deep in commit73ec2365b834f7da99724e48b19a10323d4c83ff'],
  'The named sky/mountain split was already present in R1 Deep141 in both languages. The reviewer’s disclosed manuscript reading ended before that paragraph. Independent reinspection confirms its correctness. No new correction or broader reviewer-read claim is invented; TKA remains byte-for-byte unchanged.'),
 ('R2-5','ACCEPTED_HISTORICAL_RESPONSE_NOTE_ONLY',['HarbansPDF80–81 printed75–76,92','HarbansPDF83–84 printed78–79,98'],
  'R1 A1 mistakenly quoted Harbans’s headword as ਗੇਹੰ at92 and98. The newly reopened pages print ਗੋਹੰ and support the house interpretation in padarth and arth. A separate bilingual correction note records the accurate headword while preserving the R1 response and pack. No original spelling or sound semantic choice is changed.'),
]
findings=[]
for id,status,refs,rationale in finding_specs:
 indices=[i for i,c in enumerate(record['changes']) if id in c['finding'].split()]
 findings.append({'id':id,'status':status,'sourceRefs':refs,'rationale':rationale,'changeIndices':indices,'changedPointers':[record['changes'][i]['unitId']+record['changes'][i]['pointer'] for i in indices]})
existing=next(s for s in drafts['TKA']['sections'] if s['id']=='chhand-141')['deep'][0]['text']
assert existing['en'] in md and existing['pa'] in md
review='review/claude-akal-ustat-91-160-focused-findings.md'
note='review/claude-akal-ustat-91-160-r2-historical-response-correction.md'
response={'schema':'glp.authoring.claude-review-response.v1','cohort':'Akal Ustat91–160','revision':'R2','author':'ChatGPT','recordedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(timespec='milliseconds').replace('+00:00','Z'),
 'inputReview':{'path':review,'sha256':sha((B/review).read_bytes()),'actualScope':'Claude independently reopened all42sourceimages and read the complete R1 revision pack and specified response blocks, but only about1430/4100manuscript lines; no canonical JSON or hashes were checked by that model recheck. Its report closed all7material findings and verified11variants/17alternatives. Those statements do not constitute qualified or editorial approval.'},
 'baselineCommit':BASELINE,'scope':{'boundedFindings':'Focused report section7 items1–5 only','changedFields':14,'changedProseStrings':8,'changedBilingualPairs':4,'sourceMetadataLocatorChanges':6,'newSourceRecords':0,'TKAUnchanged':True,'originalRows':283,'sections':73,'bilingualTeachingPairs':289,'wordNotes':50,'separateBilingualReflections':3},
 'sourceReinspection':source,'findingDispositions':findings,
 'alreadySatisfied141Proof':{'canonicalPath':'drafts/dasam/TKA.json','R1RawSha256':record['baselineRawSha256']['TKA'],'currentRawSha256':next(x['rawSha256'] for x in outputs if x['id']=='TKA'),'R1DeepParagraphUnchanged':existing,'currentManuscriptEnglishLine':md[:md.index(existing['en'])].count('\n')+1,'currentManuscriptPunjabiLine':md[:md.index(existing['pa'])].count('\n')+1},
 'historicalResponseCorrection':{'path':note,'sha256':sha((B/note).read_bytes()),'R1RecordsPreserved':True},
 'verification':{'strictValidation':'3/3 STRUCTURALLY_VALID_DRAFT_ONLY','allOriginalObjectsAndIdentitiesEqualVerifiedTemplates':True,'completeFlatDiffAgainstCommittedR1':True,'completeDiffReplayMatchesAllCurrentDrafts':True,'all14ChangedFieldsAccountedFor':True,'allManuscriptTextReferencesSourceLocatorsAndOriginalRowsMatchCanonical':parity['status'],'allNormalizedCanonicalHeaderHashesVerified':True,'sourceLocatorTimestamps':'The inspectedAt fields retain the genuine complete-range R1 time; six locators now distinguish the actual later bounded R2 reread with its precise UTC time.','preservedR1AndReceiptHistory':record['preservedHistory']},
 'canonicalOutputs':outputs,'manuscript':{'path':'review/dasam-akal-ustat-91-160.md','rawSha256':sha(md.encode()),'bytes':len(md.encode()),'lineCount':len(md.splitlines())},'changes':record['changes'],
 'review':{'independentEditorial':'PENDING','qualifiedGurbani':'PENDING','qualifiedPunjabi':'PENDING'},'publicationAllowed':False,
 'limits':['No optional style cycle was performed. Only the five requested bounded findings were disposed.','No new actual Claude review of R2 is claimed. All qualified questions preserved in R1 remain open.','The old R1 response’s headword error remains visible as history and is corrected by the separately linked R2 note.','The accurate141 split is acknowledged as already satisfied; a mistaken reviewer omission is not converted into a false author correction.','No source originals, source identities, rights, learning catalogue, runtime admissions, permissions or publication gates were changed.']}
rp=B/'review/claude-akal-ustat-91-160-r2-author-response.json';assert not rp.exists();rp.write_text(dump(response))
pack=['AKAL USTAT91–160 — BOUNDED R2 REVISION PACK','Author ChatGPT. Formal gates PENDING. Publication disallowed.','Scope: focused report section7 items1–5; four changed bilingual pairs, six exact source-locator amendments, no TKA prose change.','']
for f in findings:
 pack += [f"FINDING {f['id']} — {f['status']}",f['rationale'],'Sources: '+'; '.join(f['sourceRefs']),'Change indices: '+', '.join(map(str,f['changeIndices'])),'']
pack += ['ALREADY-SATISFIED R1 DEEP141, UNCHANGED ENGLISH',existing['en'],'ALREADY-SATISFIED R1 DEEP141, UNCHANGED PUNJABI',existing['pa'],'','HISTORICAL RESPONSE CORRECTION', (B/note).read_text(),'','ALL14CANONICAL BEFORE/AFTER FIELDS']
for i,c in enumerate(record['changes']):pack += [f"CHANGE {i}: {c['unitId']}{c['pointer']} [{c['finding']}]",'BEFORE',c['before'],'AFTER',c['after'],'']
pack += ['SOURCE INSPECTION','12 complete images independently reopened by author at '+source['completedAt']+'. Full exact paths and hashes are in the author response and source record.','REVIEW LIMIT','Claude’s prior42-image recheck is its own stated scope; its partial manuscript reading and absence of canonical hash checks remain explicit. R2 is an author correction, not a new model or qualified approval.','CANONICAL OUTPUTS',dump(outputs),'MANUSCRIPT',dump(response['manuscript'])]
pp=B/'review/claude-akal-ustat-91-160-r2-revision-pack.txt';assert not pp.exists();pp.write_text('\n'.join(pack)+'\n')
summary={'revision':'R2','status':'BOUNDED_SOURCE_CORRECTIONS_COMPLETE_FOR_PARENT_REVIEW','sourceImagesReopened':12,'changedCanonicalFields':14,'changedBilingualPairs':4,'TKAUnchanged':True,'canonicalOutputs':outputs,'manuscript':response['manuscript'],'response':{'path':str(rp.relative_to(B)),'rawSha256':sha(rp.read_bytes()),'bytes':rp.stat().st_size},'revisionPack':{'path':str(pp.relative_to(B)),'rawSha256':sha(pp.read_bytes()),'bytes':pp.stat().st_size},'validation':'3/3 STRUCTURALLY_VALID_DRAFT_ONLY','review':response['review'],'publicationAllowed':False}
sp=B/'review/dasam-akal-ustat-91-160-r2-handoff.json';assert not sp.exists();sp.write_text(dump(summary));print(dump(summary))
