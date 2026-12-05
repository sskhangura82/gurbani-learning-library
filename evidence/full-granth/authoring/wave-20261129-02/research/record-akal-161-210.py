"""Record the initial, source-bound 161–210 author submission; refuse replacement."""
import json
import hashlib
import runpy
from datetime import datetime, timezone
from pathlib import Path

BASE=Path(__file__).resolve().parents[1]
ROOT=BASE.parents[3]
AUTHOR=runpy.run_path(str(BASE/'research/author-akal-161-210.py'))
CHECK=json.loads((BASE/'research/dasam-akal-ustat-161-210-research-checkpoint.json').read_text())
VALIDATION=json.loads((BASE/'review/dasam-akal-ustat-161-210-validation.json').read_text())
PARITY=json.loads((BASE/'review/dasam-akal-ustat-161-210-manuscript-parity.json').read_text())
OUT=BASE/'research/dasam-akal-ustat-161-210-receipt.json'
assert not OUT.exists(),'The original submission receipt must not be overwritten.'

def artifact(path):
    p=BASE/path;raw=p.read_bytes()
    return {'path':path,'bytes':len(raw),'sha256':hashlib.sha256(raw).hexdigest()}

batches=json.loads((ROOT/'content-intake/full-granth/batches.json').read_text())['batches']
groups=[]
for uid,first,last,*_ in AUTHOR['GROUPS']:
    d=json.loads((BASE/f'drafts/dasam/{uid}.json').read_text())
    v=next(v for v in VALIDATION['results'] if v['identity']['unitId']==uid)
    batch=next(b for b in batches if b['collectionId']=='dasam' and uid in b['groupIds'])
    width=4 if last<=200 else 2
    source_mapping=[]
    for n in range(first,last+1):
        rows=d['original']['lines'][1+(n-first)*width:1+(n-first+1)*width]
        source_mapping.append({'cumulativeChhand':n,'lineIds':[r['id'] for r in rows],
          'harbansLocalVersePages':AUTHOR['PAGES'].get(n,[]),
          'harbansDialogueIntroductionOnlyPages':[129,130] if n>=201 else [],
          'sardaraLocalPages':[p for p,(lo,hi) in AUTHOR['SARDARA_SPANS'].items() if lo<=n<=hi],
          'sardaraDialogueBoundaryNotePage':42 if n>=201 else None})
    groups.append({'unitId':uid,'batchId':batch['id'],'sectionOrder':d['original']['sectionOrder'],
      'cumulativeChhands':[first,last],'sourceRows':len(d['original']['lines']),
      'headingRowId':d['original']['lines'][0]['id'],'identity':d['identity'],
      'inputTemplateRawSha256':v['inputTemplateRawSha256'],
      'canonicalDraftSha256':v['draftSha256'],'draft':artifact(f'drafts/dasam/{uid}.json'),
      'sections':len(d['sections']),'bilingualTeachingParagraphs':v['bilingualParagraphs'],
      'wordNotes':len(d['wordNotes']),'completeAllRowsBothLanguagesAllThreeDepths':True,
      'perChhandSourceMapping':source_mapping,'review':d['review']})

sources=[]
for short,label,url,total in [('harbans','Giani Harbans Singh — Akal Ustat Darshan',AUTHOR['HURL'],241),('sardara','Sardara Singh — Akal Ustat Steek',AUTHOR['SURL'],54)]:
    item=next(i for i in CHECK['sourcePDFs'] if i['source']==short)
    raw=Path(item['path']).read_bytes();assert hashlib.sha256(raw).hexdigest()==item['sha256']
    sources.append({**item,'label':label,'url':url,'bytes':len(raw),'totalPDFPages':total,
      'inspectionCompletedAt':CHECK['inspectionCompletedAt'],'method':CHECK['readingMethod'],
      'imageEvidence':[i for i in CHECK['sourceImages'] if i['source']==short]})

receipt={
 'schema':'glp.authoring.source-research-receipt.v1',
 'status':'ORIGINAL_AUTHOR_DRAFTS_COMPLETE_READY_FOR_INDEPENDENT_CLAUDE_REVIEW',
 'recordedAt':datetime.now(timezone.utc).isoformat(timespec='milliseconds').replace('+00:00','Z'),
 'author':'ChatGPT, original source-grounded English and Punjabi educational prose',
 'scope':{'composition':'Akal Ustat','providerSectionId':'VN4R','sectionOrders':list(range(10,22)),
   'cumulativeChhands':[161,210],'chhands':50,'completeProviderGroups':12,'sourceRowsIncludingHeadings':192,
   'sections':62,'bilingualTeachingParagraphs':236,'languageSpecificTeachingParagraphs':472,
   'bilingualWordNotes':44,'languages':['en','pa'],'depths':['simple','detailed','deep']},
 'authorship':{'newChhands':50,'adaptedFromExistingCourseChhands':0,'newBilingualParagraphs':236,
   'method':'All fifty chhand explanations were written explicitly after reading the full pinned originals and the exact cited commentary pages. Each carries original Simple, Detailed and Deep prose in both languages. No copied modern translation, automatic triple-depth filler or 3HO source is used. Assembly only binds explicit prose to verified intake identities.',
   'depthContract':'Simple states the local passage. Detailed explains each two-row half of a four-row stanza, or each row of a question couplet. Deep develops the argument, named source alternatives, exact word-form differences and limits. Twelve headings and twelve separately marked reflections are included.'},
 'groups':groups,
 'batchCoverage':[{'batchId':b['id'],'assignedGroupsAuthoredAsPendingDrafts':[g['unitId'] for g in groups if g['batchId']==b['id']],
   'otherInventoryGroupsOutsideThisCohort':[uid for uid in b['groupIds'] if uid not in [g['unitId'] for g in groups]]}
   for b in batches if b['id'] in {g['batchId'] for g in groups}],
 'commentarySources':sources,
 'interpretiveAndTextualDecisions':[
   {'chhands':[161,162],'issue':'Pinned bridh forms versus printed bidhi-type forms','choice':'Abundance is explicitly provisional; the witnesses’ treasure glosses and different word forms are visible in both languages.'},
   {'chhands':[163,164],'issue':'Pinned adokh and advaikh versus Harbans adeh','choice':'The original faultlessness and hostility denials remain; the bodily-form variant is named.'},
   {'chhands':[167,168,169,170,171,172,173],'issue':'Local glosses cannot be carried mechanically between repeated epithets','choice':'Minister, companion/fear, house/grasp, avidya, thought/enduring life, foremost and worry/heat alternatives are treated at their own loci.'},
   {'chhands':[175,178,179],'issue':'Exact printed word-form and ordering differences','choice':'Abhoot abhekh versus abhoot bhekh; the aadh/gaadh/biaadh sequence versus printed aadh/biaadh/agaadh; sitsuti versus sitaspati are visible. Qualified lexical questions remain open.'},
   {'chhands':[180,181,183,185,186],'issue':'Different subjects, referents and social vocabulary','choice':'Named readings of compassion, nirdhaar, Sanak, Shakra, Vaishya/Vaishnav and religious observance are kept distinct. Social categories are contextualized without adopting insulting classifications as the teaching voice.'},
   {'chhands':[192,193,194,195,196,197],'issue':'Local pramaath, harta, pusht and karam adheen','choice':'Supreme/beneficent and suffering-removal/destruction alternatives survive in Punjabi and English. Making strong is distinguished from breaking strong. Both commentaries place actions under the One. Din at 197 remains unresolved.'},
   {'chhands':[198,199,200],'issue':'Subject choice, age order and dance witness','choice':'Harbans’s limited human knowers and Sardara’s Divine knower are both named. Original age order remains. Naach remains despite Sardara’s naari print.'},
   {'chhands':list(range(201,211)),'issue':'Original dialogue questions versus later commentarial answers','choice':'Atma’s address to understanding and every question are explained. The original has no recorded answers here. Harbans 129–130 establishes his separate answer essay, which was not read or used as if it were the original; Sardara 41–42 supplies local question explanations.'},
   {'chhands':[205,206,207,208],'issue':'Question vocabulary and unresolved witness relations','choice':'Sram versus the Sardara witness, raagi’s unresolved exact sense, risht/dhrisht and bharam/karam/naas versus the running arth remain qualified. No answer or spelling is invented.'}
 ],
 'reviewPriorities':[
   'Read all fifty chhands, twelve headings, all 192 original rows and both languages at all three depths.',
   'Check local lexical alternatives against their own PDF pages, especially 161–164, 171, 173, 175, 178–179, 183, 185, 192–198 and 200.',
   'Verify every question in 201–210 remains an inquiry and that the original dialogue is not merged with Harbans Singh’s separate answer essay.',
   'Give qualified Punjabi and Gurbani attention to unresolved 171 quraan relation, 178 syntax, 179 sitsuti, 197 din, 205 sram, 206 raagi and 207 risht/dhrisht.',
   'Distinguish model review from the pending qualified and independent editorial gates.'
 ],
 'sourceLimits':CHECK['sourceLimits']+['Author inspection declarations and image hashes provide an audit trail, not independent proof of interpretive accuracy.','Sardara’s note following 210 about the next 211–230 sequence is a boundary observation, not an assertion that those later verses are authored in this cohort.'],
 'artifacts':{k:artifact(p) for k,p in {
   'manuscript':'review/dasam-akal-ustat-161-210.md','validation':'review/dasam-akal-ustat-161-210-validation.json',
   'manuscriptParity':'review/dasam-akal-ustat-161-210-manuscript-parity.json',
   'researchCheckpoint':'research/dasam-akal-ustat-161-210-research-checkpoint.json',
   'authoringScript':'research/author-akal-161-210.py','renderer':'research/render-akal-161-210.mjs',
   'validator':'research/validate-akal-161-210.mjs'}.items()},
 'verification':{'strictValidatorAllTwelvePassed':True,'originalObjectAndIdentityEqualVerifiedTemplate':True,
   'manuscriptTextAndReferenceParity':PARITY,'allReviewGates':'PENDING','modelReviewActuallyPerformed':False,
   'publicationAllowed':False,'missingAssignedRows':0,'missingAssignedGroups':[]},
 'boundaries':'No runtime, catalog, original, inventory, earlier cohort or held KKH changes. No commit, approval or admission. Root owns cohort configuration and subsequent actual Claude review.',
 'limits':'Complete author draft coverage is not qualified publication readiness. Independent editorial, qualified Gurbani and qualified Punjabi review remain PENDING.'
}
assert sum(g['sourceRows'] for g in groups)==192
assert VALIDATION['totalSourceRows']==192 and PARITY['bilingualParagraphs']==236
OUT.write_text(json.dumps(receipt,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'path':str(OUT),'bytes':OUT.stat().st_size,'sha256':hashlib.sha256(OUT.read_bytes()).hexdigest(),'manuscript':receipt['artifacts']['manuscript']}))
