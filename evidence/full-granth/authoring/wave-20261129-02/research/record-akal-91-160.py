"""Initial author receipt for Akal Ustat 91–160; never modifies drafts or gates."""
import hashlib
import json
import re
import runpy
import subprocess
from datetime import datetime, timezone
from pathlib import Path

HERE=Path(__file__).resolve().parent
BASE=HERE.parent
ROOT=BASE.parents[3]
CONTENT=runpy.run_path(str(HERE/'author-akal-91-160.py'))
OUT=HERE/'dasam-akal-ustat-91-160-receipt.json'

def sha(b):return hashlib.sha256(b).hexdigest()
def canonical(x):return json.dumps(x,ensure_ascii=False,separators=(',',':')).encode()
def meta(path):
    p=Path(path);b=p.read_bytes()
    return {'path':str(p),'bytes':len(b),'sha256':sha(b)}
def relative_meta(path):
    value=meta(path);value['path']=str(Path(path).relative_to(BASE));return value
def now():return datetime.now(timezone.utc).isoformat(timespec='milliseconds').replace('+00:00','Z')

assert not OUT.exists(), 'Initial receipt is immutable after handoff; create a separately named amendment.'
checkpoint=json.loads((HERE/'dasam-akal-ustat-91-160-research-checkpoint.json').read_text())
validation=json.loads((BASE/'review/dasam-akal-ustat-91-160-validation.json').read_text())
parity=json.loads((BASE/'review/dasam-akal-ustat-91-160-manuscript-parity.json').read_text())
assert validation['status']=='ALL_THREE_STRUCTURALLY_VALID_DRAFT_ONLY'
assert parity['status']=='EXACT_CURRENT_DRAFT_TEXT_PARITY'
batches_path=ROOT/'content-intake/full-granth/batches.json'
batches=json.loads(batches_path.read_text())['batches']
input_map={x['id']:x for x in checkpoint['templates']}
validation_map={x['identity']['unitId']:x for x in validation['results']}
numerals=str.maketrans('੦੧੨੩੪੫੬੭੮੯','0123456789')
groups=[]
for uid,first,last,*_ in CONTENT['GROUPS']:
    path=BASE/'drafts/dasam'/f'{uid}.json'
    d=json.loads(path.read_text());v=validation_map[uid]
    assert d['identity']==input_map[uid]['identity']
    assert sha(canonical(d['original']))==d['identity']['unitSha256']
    assert sha(canonical(d))==v['draftSha256']
    assert meta(path)['sha256']==v['rawSha256']
    rows=d['original']['lines']
    source_map=[]
    for n in range(first,last+1):
        rr=rows[1+(n-first)*4:1+(n-first+1)*4]
        nums=re.findall(r'[੦-੯]+',rr[-1]['text'])
        assert [int(x.translate(numerals)) for x in nums[-2:]]==[n-first+1,n]
        source_map.append({'cumulativeChhand':n,'localChhand':n-first+1,
          'sourceRowIds':[r['id'] for r in rr],'sourceRowOrders':[r['order'] for r in rr],
          'primaryPDFPages':CONTENT['PAGES'][n],
          'primaryPrintedPages':[p-5 for p in CONTENT['PAGES'][n]],
          'secondaryPDFSpreads':[p for p,(lo,hi) in CONTENT['SARDARA_SPANS'].items() if lo<=n<=hi],
          'draftSectionId':f'chhand-{n}','paragraphSourceIds':CONTENT['refs'](n)})
    batch=next(b for b in batches if uid in b['groupIds'])
    groups.append({'unitId':uid,'batchId':batch['id'],'sectionOrder':d['original']['sectionOrder'],
      'cumulativeChhands':[first,last],'localChhands':[1,last-first+1],
      'sourceRows':len(rows),'headingRowId':rows[0]['id'],'providerPages':list(dict.fromkeys(r['page'] for r in rows)),
      'identity':d['identity'],'inputTemplateRawSha256':input_map[uid]['rawSha256'],
      'currentCanonicalSha256':sha(canonical(d)),**relative_meta(path),
      'sections':len(d['sections']),'bilingualParagraphs':v['bilingualParagraphs'],
      'wordNotes':len(d['wordNotes']),'sourceReferences':len(d['sources']),
      'allOriginalRowsAndIdentityVerifiedUnchanged':True,'sourceOrderMap':source_map,
      'review':d['review'],'publicationAllowed':d['publicationAllowed']})

def inspected_pdf(key,label,pdf_count):
    old=checkpoint[key]
    result=meta(old['pdf']);assert result['sha256']==old['sha256']
    evidence=[]
    for i in old['images']:
        item=meta(i['path']);assert item['sha256']==i['sha256']
        if key=='primary':
            p=int(re.search(r'harbans-(\d+)\.png$',i['path']).group(1))
            item.update({'pdfPage':p,'printedPage':p-5})
        else:
            p=int(re.search(r'sardara-(\d+)-full\.png$',i['path']).group(1))
            item.update({'pdfPage':p,'printedPages':[2*p-4,2*p-3]})
        evidence.append(item)
    result.update({'label':label,'url':old['url'],'totalPDFPages':pdf_count,
      'actuallyInspectedPDFPages':old['pdfPages'],'printedPageRange':old['printedPages'],
      'inspectionCompletedAt':checkpoint['completedInspectionAt'],
      'method':'Direct visual reading of the locally rendered complete page/spread scans, including assigned stanzas, padarth, running arth, continuations and local notes. No claim based solely on an OCR/search snippet.',
      'renderedPageEvidence':evidence})
    return result

primary=inspected_pdf('primary','Giani Harbans Singh — Akal Ustat Darshan',241)
secondary=inspected_pdf('secondary','Sardara Singh — Akal Ustat Steek',54)
primary['scope']='All assigned Chhands 91–160 across complete PDF pages 80–111, printed 75–106. Boundary pages also contain neighboring text; only 91–160 are authored in this cohort.'
secondary['scope']='Complete two-page spreads PDF 25–34, printed 46–65, including every assigned chhand and all necessary continuations. The additional rendered spreads 35–38 were not inspected and are not cited.'

decisions=[
 {'chhands':[91,92,94],'issue':'Local meanings of raag, kaam and maatam','choice':'Raag: Harbans attachment, Sardara musical sense also retained. Kaam: Harbans work / Sardara desire. Maatam: Harbans intoxication / Sardara mother. Both languages name the alternatives.'},
 {'chhands':[96],'issue':'Krishna and very small creatures','choice':'The numerical scale is a poetic claim of dependence, not a historical census or permission to demean worshippers.'},
 {'chhands':[97,98],'issue':'Asaadh and amand','choice':'Asaadh: Harbans needing no completing discipline / Sardara not controllable. Amand: Harbans great splendour / Sardara unbroken. No gloss imported from Jaap Sahib.'},
 {'chhands':[101],'issue':'Pinned bhaiam/body/action versus commentary print sequence','choice':'The exact pinned last two rows remain. Bhaiam is provisionally read as fear, with the commentary fear/body clauses differently located. The selected reading is expressly flagged for qualified review; no textual amendment is made.','reviewPriority':'HIGH — precise lexical and witness comparison'},
 {'chhands':[102,103,104,105],'issue':'Distinct local lexical readings','choice':'Praas is debate/conflict. Nirukt and bibhugt differences are named; the latter follows Sardara’s not-an-object-of-enjoyment, with Harbans’s affirmative enjoyment retained. Mantre is minister. Saram shame/effort and karam feet/actions differences are explicit.'},
 {'chhands':[106,107,108],'issue':'Food, letters and dwellings','choice':'Sardara’s specific falcon-food interpretation is named against Harbans’s broader food. Achhar/pachhar at 107 are letters/words; ang is a woman in local commentary. Haram at 108 is the locally glossed fine/ritual house, not automatically forbidden food.'},
 {'chhands':[110,115],'issue':'Pinned disease-free wording','choice':'Rog-rahita is preserved and explained as disease-free; commentary disease-remover wording is a print difference, not an amendment to the original.'},
 {'chhands':[111,112,113,114,116,117,118,119,120],'issue':'Specific catalogue terms','choice':'Underworld/beautiful/naga women, iron/gold/sweet speech, scriptural knowledge, genuine sheikh, named languages, metre/bardic or dohra alternatives, historical mlechh label, venom lore and celestial female classes are explained individually. No medical efficacy or imposed conversion genealogy is asserted.'},
 {'chhands':[121,122],'issue':'Anbhau and sanat','choice':'Anbhau is Harbans intuitive knowledge versus Sardara fearlessness; anas alternatives are visible. Sanat uses the moral lowliness/wrongful-conduct choice, not inherited caste rank.'},
 {'chhands':[123,124,125,126,127],'issue':'Complete relational and bodily negations','choice':'Brother/son/friend, planning habit, local rekh-envy, saadh-friend, fear’s dwelling and the Time-snake are preserved at Detailed level; negations are not prescribed as human indifference or lack of duty.'},
 {'chhands':[128,129,130,131,132,133,134],'issue':'Limits of accumulation','choice':'Kalps remain immense traditional spans without an invented modern numeral. Raised arms and inversion are distinct. Mrit is clay, pai is Sardara’s milk, and martial knowledge is explicitly included. Later conditional Name teaching controls the catalogue.'},
 {'chhands':[135,136,137,138,139,140],'issue':'Specific rites and governing condition','choice':'Hast-daan is elephant donation; bridh chaar has named elder-conduct/ethical-rules alternatives; niradhaar fasting/support alternatives remain distinct; inversion is attributed locally. Murari is Waheguru in both local sources. Paan is hand/grasp, and without devotion/One Name is preserved as the governing condition.'},
 {'chhands':[141,149],'issue':'Juaṁ and Meru','choice':'Sardara’s bowing is foregrounded, with Harbans’s celestial class explicitly retained. At 141 Meru follows Sardara’s mountain; Harbans’s local sky alternative is named. Bal is the named underworld king, not merely strength.'},
 {'chhands':[142,143,144,145],'issue':'Independence and specific negations','choice':'Apaal means not externally nurtured following Harbans. Amand is locally great splendour; deen is subjection. Rukh is face; the fear reading for pinned bhuyam is tied to Harbans PDF 104’s running arth. Caste/royal-parasol language remains descriptive, with the local rekh-envy reading named.'},
 {'chhands':[146],'issue':'FOUR directions versus FOURTEEN worlds','choice':'Pinned dis chaar is explained as four directions and nine regions. Both commentary prints das chaar/fourteen worlds are separately recorded. Tej/atej is Harbans day/night (conscious/inert footnote) versus Sardara fire/water.','reviewPriority':'HIGH — preserve pinned number and local source differences'},
 {'chhands':[147],'issue':'Pinned nagam and final-line grammar','choice':'Pinned nagam remains in the mountains sequence; Harbans’s naram/human reading is not imported. The final line follows Sardara’s kings/overlords/fearsome creatures while naming Harbans’s nurturer/not-nurtured grammatical alternative.'},
 {'chhands':[148,151],'issue':'Birth categories','choice':'Explain the three explicitly named terms in each line; do not silently supply the unprinted fourth merely because both commentaries invoke a broader fourfold scheme. Vegetation in 151 is separately explained.'},
 {'chhands':[149],'issue':'Jot-jut','choice':'Harbans joining a light versus Sardara caste/clan bondage is explicitly attributed; the phrase is not expanded into a denial of all Divine-Light language.'},
 {'chhands':[150],'issue':'Nipunsak terminology','choice':'The historical third category is explained beside male/female and Sardara’s hiijre gloss is named. No single modern identity or contemptuous judgment is imposed.','reviewPriority':'Qualified Punjabi and terminology review remain pending'},
 {'chhands':[152,153],'issue':'Named fasts, sunlight and stars','choice':'Roza, ekadashi and chandrayan are retained. The day-ruler is the sun. Chhatr is stars here; chatur das is fourteen and chaar beautiful, not eighteen.'},
 {'chhands':[154],'issue':'Chaar chatur-dis and sovereign wheel','choice':'Both consulted local commentaries give the beautiful sovereign wheel through fourteen worlds; Sardara explicitly gives command. This named interpretation accompanies the unaltered pinned spelling.','reviewPriority':'Compare the exact spelling and grammar rather than assuming it matches 146'},
 {'chhands':[155],'issue':'Ganjan versus Harbans printed ranjan','choice':'Sardara PDF 34 explicitly prints and glosses ganjan as destruction. Harbans PDF 108 prints ranjan but its running arth also says destruction. The teaching anchors to pinned ganjan and records the difference.'},
 {'chhands':[156,157,158],'issue':'Brit, bhoot/abhoot and sut-sindh','choice':'Brit is disposition/course. Bhoot/abhoot at 157 are created knowers, material/immaterial, not automatically Divine predicates. Sut-sindh is the moon; paan is hand/grasp, with the long austerity not purchasing mercy.'},
 {'chhands':[159,160],'issue':'Jap/bhaj and final Name conclusion','choice':'Pinned jap retained; Harbans’s bhaj and footnote acknowledgment of jap are recorded. Sarsuti follows both sources’ Shrutis reading. Fruitless qualifier, one-mindedness, renewed embodiment and Kaal’s snare remain explicit; no claim of bodily immortality.'}
]

protected=['evidence/full-granth/authoring/wave-20261129','collections/source-reader','content-intake/full-granth',
 'js','tools/full-granth-lesson-intake.mjs','docs/FULL_GRANTH_AUTHORING_CONTRACT_20261129.md']
changes=subprocess.check_output(['git','diff','--name-only','HEAD','--',*protected],cwd=ROOT,text=True).splitlines()
assert not changes,changes

receipt={
 'schema':'glp.authoring.source-research-receipt.v1',
 'status':'ORIGINAL_AUTHOR_DRAFTS_COMPLETE_READY_FOR_INDEPENDENT_CLAUDE_REVIEW',
 'recordedAt':now(),'author':'ChatGPT, source-grounded original English and Punjabi educational prose',
 'scope':{'composition':'Akal Ustat','providerSectionId':'VN4R','sectionOrders':[7,8,9],
   'cumulativeChhands':[91,160],'chhands':70,'completeProviderGroups':3,'sourceRowsIncludingHeadings':283,
   'sections':73,'bilingualTeachingParagraphs':289,'languageSpecificTeachingParagraphs':578,
   'bilingualWordNotes':50,'languages':['en','pa'],'depths':['simple','detailed','deep']},
 'authorship':{'newChhands':70,'adaptedFromExistingCourseChhands':0,'newBilingualParagraphs':289,
   'method':'Every chhand was written explicitly after full assigned original and commentary inspection. No automatic generic triple-depth filler, no copied modern translation, no 3HO source. Initial assembly uses only the three verified intake templates.',
   'depthContract':'Simple is a concise passage-specific overview; Detailed follows the first two and last two substantive source rows separately; Deep adds argument, imagery, context and named alternatives. Each heading has its own three-depth bilingual teaching.',
   'modelReviewPerformedForThisCohortAtReceipt':False},
 'groups':groups,
 'batchCoverage':[{'batchId':'dasam-batch-0007','authoredAssignedGroups':['LEZ','GAU'],'allInventoryGroupsInThisBatchAuthoredAsPendingDrafts':True},
   {'batchId':'dasam-batch-0008','authoredAssignedGroups':['TKA'],'remainingGroupOutsideAssignment':['08E'],'allInventoryGroupsInThisBatchAuthoredAsPendingDrafts':False}],
 'batchInventoryFile':{**meta(batches_path),'changed':False},
 'primaryCommentary':primary,'secondaryCommentary':secondary,
 'additionalFocusedInspection':{'completedAt':'2026-11-29T21:47:22.000Z',
   'primaryPDFPages':[104,105,107,108,110,111],'secondaryPDFSpreads':[32,33,34],
   'method':'Fresh direct visual reopening of the same hash-verified PNGs during final 141–160 authoring.',
   'observations':['Harbans 104 running arth explicitly supplies fear in 144.',
    'Harbans 104–105 and Sardara 33 establish the differing fourteen-world print at 146 and the day/night versus fire/water alternatives.',
    'Harbans 108 prints ranjan at 155 but running arth says destruction; Sardara 34 clearly prints and glosses ganjan as destruction.',
    'Harbans 107 and Sardara 33 support stars and fourteen beautiful realms at 153.',
    'Harbans 110–111 and Sardara 34 support jap/bhaj note, Shrutis and Kaal-snare conclusion.'],
   'failedOutputLimitHandling':'An earlier attempted 104/105 output was truncated after context rollover and is not counted as an inspection. Each needed page was reopened individually and read.'},
 'interpretiveAndTextualDecisions':decisions,
 'reviewPriorities':['Read all 70 chhands in both languages and all three depths, including heading rows.',
   'Check the stated witness differences against the exact page images, especially 101, 110/115, 146, 147, 155 and 159.',
   'Check compound grammar at 149 and 154 and the source-specific alternatives at 94, 103, 105, 121 and 137.',
   'Review respectful and accurate Punjabi terminology at 150.',
   'Confirm that concise Simple paragraphs preserve the main movement without requiring them to duplicate every Detailed clause.'],
 'sourceLimits':['Neither commentary is substituted for the pinned original; genuine differences are attributed.',
   'All assigned commentary passages were independently inspected by the author; no missing assigned page is concealed.',
   'Sardara rendered pages 35–38 were not inspected and are not cited.',
   'A prior search snippet for another commentary on 154 was not a full inspected source and is not used as a source record.',
   'Author inspection declarations are evidence of author method, not independent proof or qualified approval.'],
 'artifacts':{
   'manuscript':relative_meta(BASE/'review/dasam-akal-ustat-91-160.md'),
   'validation':relative_meta(BASE/'review/dasam-akal-ustat-91-160-validation.json'),
   'manuscriptParity':relative_meta(BASE/'review/dasam-akal-ustat-91-160-manuscript-parity.json'),
   'authoringScript':relative_meta(HERE/'author-akal-91-160.py'),
   'renderer':relative_meta(HERE/'render-akal-91-160.mjs'),
   'validator':relative_meta(HERE/'validate-akal-91-160.mjs'),
   'receiptScript':relative_meta(HERE/'record-akal-91-160.py'),
   'historicalResearchCheckpoint':relative_meta(HERE/'dasam-akal-ustat-91-160-research-checkpoint.json'),
   'historicalAuthoringPauseCheckpoint':relative_meta(HERE/'dasam-akal-ustat-91-160-authoring-checkpoint.json')},
 'verification':{'strictValidatorAllThreePassed':True,'originalObjectAndIdentityEqualVerifiedTemplate':True,
   'manuscriptTextAndReferenceParity':parity,'protectedTrackedPathsChanged':changes,
   'allReviewGates':'PENDING','publicationAllowed':False},
 'boundaries':'No first-wave, runtime, catalog, original, inventory or source changes. This cohort script does not write 31–90. No commit or admission. Parent may separately amend 31–90 based on its focused review.',
 'limits':'Complete authored draft coverage is not completion of independent, qualified Gurbani or qualified Punjabi review. Those gates remain pending and publication is disallowed.'
}
assert receipt['scope']['sourceRowsIncludingHeadings']==sum(x['sourceRows'] for x in groups)
assert receipt['scope']['bilingualTeachingParagraphs']==sum(x['bilingualParagraphs'] for x in groups)
assert receipt['scope']['bilingualWordNotes']==sum(x['wordNotes'] for x in groups)
assert receipt['artifacts']['manuscript']['sha256']==parity['sha256']
OUT.write_text(json.dumps(receipt,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'receipt':meta(OUT),'groups':[{k:g[k] for k in ['unitId','sourceRows','currentCanonicalSha256','sha256']} for g in groups],
  'artifacts':{k:receipt['artifacts'][k] for k in ['manuscript','validation','manuscriptParity']}},indent=2))
