"""Package the bounded author response; no reviewer approval is recorded."""
import json,hashlib,datetime,re,subprocess
from pathlib import Path
BASE=Path(__file__).resolve().parents[1]
OLD=Path('/tmp/akal31-90-review1-before')
REVIEW=BASE/'review'
sha=lambda data:hashlib.sha256(data).hexdigest()
canon=lambda d:sha(json.dumps(d,ensure_ascii=False,separators=(',',':')).encode())
meta=lambda p:{'path':str(p),'bytes':Path(p).stat().st_size,'sha256':sha(Path(p).read_bytes())}
edits=json.loads((REVIEW/'claude-akal-ustat-31-90-edit-log.json').read_text())
findings=[]
def f(fid,status,decision,evidence):
 findings.append({'id':fid,'status':status,'decision':decision,'sourceEvidence':evidence,
  'edits':[{'unitId':e['unitId'],'pointer':e['pointer']}for e in edits if fid in e['findingIds']]})

f('M1','ACCEPTED_CORRECTED',
 'Primary PDF49/printed44 explicitly prints and locally glosses anabhij in32. The prior claim of anachhij at32 was an author misreading of the neighbouring31 word. Corrected Detailed, Deep and word note in both languages; removed all unnecessary h-35 references from32 and corrected the h-32 source locator. Initial receipt is preserved as history and its wrong decision is explicitly superseded below.',
 ['Harbans PDF49/printed44:32 stanza/padarth/arth; neighbouring31 anachhij.','/tmp/akal-harbans-32-review1-high.png'])
f('M2','ACCEPTED_CORRECTED',
 'Sardara preserves ears and the four named lexical materials, but his running arth also says five elements and adds ਆਦਿ. Corrected bilingual Deep and source locator. Detailed already correctly preserved the original four-name enumeration and did not assert numerical agreement with Sardara; it remains unchanged.',
 ['Sardara PDF24/printed44:86 padarth and complete arth.','Harbans PDF76/printed71:86 arth substitutes teeth and explicitly adds sky/five.','/tmp/akal-sardara-24-review1-high.png'])
f('M3','PARTLY_ACCEPTED_ROMANIZATION_CORRECTED_WITNESS_CONFIRMED',
 'The reviewer appropriately expressed uncertainty about the print. New high-resolution direct inspection clearly confirms ਅੰਡ ਵੱਛ in Sardara24 and ਅੰਡ–ਅੰਡੇ / ਵੱਛ–ਬੱਚੇ in the padarth. The aṇḍ witness claim is retained as source-confirmed, not withdrawn. English “and vachh” is corrected to aṇḍ vachh with exact Gurmukhi; Detailed, Deep, word note and source locator distinguish it specifically from the pinned ਅਛ ਵਛ. No scripture is emended.',
 ['Sardara PDF24/printed45:88 full stanza and padarth, with arth continuation.','/tmp/akal-sardara-88-stanza-review1.png','/tmp/akal-sardara-88-review1-detail.png','Harbans PDF77/printed72:88 local bird gloss.'])
f('M4','ACCEPTED_CORRECTED_NEW_SECONDARY_INSPECTED',
 'Harbans69–70 and newly inspected complete Sardara22 both explicitly take uradh mukh here as face-down. Corrected Detailed and Deep in both languages, explicitly attributing the contextual reading. Added one scoped Sardara22 record and references to the changed paragraphs. No conventional etymology is falsely attributed to either commentator.',
 ['Harbans PDF69/printed64 padarth and PDF70/printed65 arth.','Sardara PDF22/printed40:79 padarth/arth; complete40–41 spread inspected.','/tmp/pdfs/akal-sardara/sardara-22-full.png'])
f('M5','ACCEPTED_CORRECTED',
 'Added Sardara’s Iranian commander and lord-of-forces alternatives alongside Harbans/Mahan Kosh Persian king and Harbans Delhi king. Deep separates Sardara’s Dilip/Delhi founding claim as that commentator’s attribution, not established history. Bilingual Dara word note is coherent with Detailed/Deep.',
 ['Harbans PDF68/printed63 padarth and69/64 arth.','Sardara PDF21/printed39:78 padarth/arth.','Mahan Kosh previous independently recorded Dara source remains unchanged; no new lexical fetch claimed.'])
f('N1','ACCEPTED_REFINED_LOCAL_EVIDENCE',
 'Harbans32 padarth gives durant as much/great, but the same local running arth calls the form boundless. Revised Detailed and source locator to distinguish these explicitly; no cross-chhand43 import is required.',
 ['Harbans PDF49/printed44.'])
f('N2','ACCEPTED_WITH_SOURCE_CORRECTION',
 'Added explicit source distinction: Sardara43 gives difficult tapas; Harbans43 word list says difficult to reach the end of, and running arth says countless air-diet practitioners. The review’s statement that Harbans43 padarth itself directly says severe was too compressed. Kept the severity emphasis with Sardara attribution and added its paragraph reference.',
 ['Harbans PDF54/printed49:43 padarth/arth.','Sardara PDF16/printed29:43 padarth/arth.'])
f('N3','ACCEPTED_CORRECTED',
 'Koka is now explicitly the author of a work on desire in Harbans’s word list; his running explanation refers to Koka poetry. Removed the misleading identification of the person solely as a work.',
 ['Harbans PDF53/printed48:41 padarth/arth.'])
f('N4','ACCEPTED_FRAMING_ATTRIBUTED',
 'Detailed now reports Harbans’s explicit insignificant/tuchh gloss, then identifies relational smallness as this lesson’s explanatory framing. The theological sharpness remains, with no extension into contempt for worshippers.',
 ['Harbans PDF52–53/printed47–48:40 stanza/padarth/arth.','Sardara PDF16/printed28 corroborates tuchh.'])
f('N5','ACCEPTED_NARROWED',
 'Removed unsupported specificity “Vindhya range” at39, following the local mountain gloss. Changed deities to goddesses and attributed Harbans’s specific wording plus Sardara’s gods/goddesses wording; added the existing scoped Sardara16 reference to that paragraph.',
 ['Harbans PDF52/printed47:39 padarth/arth.','Sardara PDF16/printed28:39.'])
f('N6','ACCEPTED_CORRECTED',
 'Detailed49 now explicitly distinguishes Harbans’s Brahma reading from Sardara’s Brahman reading, and states that this teaching follows Sardara. Neutral-retention wording removed.',
 ['Harbans PDF56/printed51:49 running arth, additionally enlarged/reinspected.','Sardara PDF17/printed30:49 padarth/arth.','/tmp/akal-harbans-49-review1-high.png'])
f('N7','ACCEPTED_AGENCY_CORRECTED_ALL_DEPTHS',
 'Rewrote Simple, all four Detailed paragraphs and Deep for68 in EN+PA. They now teach direct predicates of You, including the giver/agent of liberation rather than liberation only as a state. Preserved the broader Name-foundation context without replacing the local assertions.',
 ['Harbans PDF60/printed55:68 padarth; PDF61/printed56:68 full arth.'])
f('N8','ACCEPTED_NARROWED',
 'Detailed73 and word note now use night-blooming flower and explicitly avoid a modern botanical species. Removed the unsupported water-lily/kumudni specification in both languages.',
 ['Sardara PDF20/printed36:73 padarth/arth.','Harbans PDF63–64/printed58–59:73 less-specific local flower gloss.'])
f('N9','ACCEPTED_LITERAL_AND_INTERPRETIVE_DISTINGUISHED',
 'Detailed71 first reports the line’s subject-to-woman wording, then labels the ethical reading through the following lust/anger clause as the lesson’s interpretation. Retains the caution against blaming women for spiritual failure.',
 ['Harbans PDF61–62/printed56–57:71 original and arth.'])
f('N10','ACCEPTED_TERM_NARROWING_REMOVED_QUALIFIED_SCOPE_PENDING',
 'Replaced the unqualified English eunuch / Punjabi napunsak pair with the historical hiij term and Harbans’s hijra gloss. Retained the exact bodily criterion and dignity caution; did not assert that the historical word fixes a modern gender identity. The qualified Punjabi and Gurbani gates must still assess terminology and historical scope.',
 ['Harbans PDF61–62/printed56–57:71 hiij/hijra gloss and comparison.'])
f('N11','ACCEPTED_ALTERNATIVE_ADDED',
 'Detailed74 now attributes Harbans’s drum/display reading and Sardara’s conventional-name reading separately. The existing Deep discussion of reference and sustaining One remains coherent.',
 ['Harbans PDF64/printed59:74 rurhi padarth.','Sardara PDF20/printed36–37:74 padarth/arth.'])
f('N12','ACCEPTED_ALTERNATIVE_ADDED',
 'Detailed83 and Deep distinguish Sardara’s cold-season reading from Harbans’s belief about an omen of cold and famine. No communal prayer target is invented from five.',
 ['Harbans PDF73/printed68:83 kaal=kaehat and omen arth.','Sardara PDF23/printed42:83 seasonal gloss and arth.'])
f('N13','ACCEPTED_SOURCE_DECLARATION_CORRECTED',
 'Sardara25’s declaration now positively records the sodh/sudhai corroboration. Existing Harbans-specific teaching remains accurate; no need to rewrite its valid attribution.',
 ['Sardara PDF25/printed46:90 padarth and full arth.'])
f('N14','ACCEPTED_LOCATOR_REFINED',
 'Sardara16 boundary now states full45 stanza and padarth plus beginning arth, rather than merely “beginning45”. No new teaching is inferred from that boundary.',
 ['Sardara PDF16/printed29 lower page, continued17/30.'])
f('O1','NO_CHANGE_FORMAT_RETAINED',
 'Repeated69–70 Detailed rows remain individually traceable; the reviewer explicitly found this honest and did not request an accuracy correction. Reformatting is outside this bounded source revision.',[])
f('O2','NO_CHANGE_NO_ACCURACY_FINDING',
 'No optional expansion of Deep36/52/64; reviewer reported no accuracy issue.',[])
f('O3','NO_GLOBAL_STYLE_REWRITE',
 'Targeted replacements reduce some unnecessary framing, but no global negative-framing rewrite or scope expansion is performed.',[])
f('O4','QUALIFIED_PUNJABI_GATE_REMAINS_PENDING',
 'Model observations about idiom are not qualified Punjabi approval.',[])
f('Q1','REFERRED_TO_QUALIFIED_EDITORIAL_CONTEXT',
 'The author-attribution question in report§6 is preserved for the qualified Gurbani/editorial context. This bounded patch does not invent a new global authorship policy or change the composition title; the named Sardara source itself uses Sri Guru Gobind Singh Ji. No gate is treated as cleared.',
 ['Sardara PDF17/printed31, visible within the complete inspected spread.'])

images=[]
for n in [49,52,53,54,56,60,61,62,63,64,68,69,70,73,76,77]:
 images.append({**meta(f'/tmp/pdfs/akal-continuation/harbans-{n:03}.png'),'source':'Harbans','pdfPage':n,'printedPage':n-5,'inspection':'Complete displayed page visually read during this correction pass.'})
for n in [16,17,20,21,22,23,24,25]:
 p=f'/tmp/pdfs/akal-sardara/sardara-{n}-full.png'
 images.append({**meta(p),'source':'Sardara','pdfPage':n,'printedPages':[2*n-4,2*n-3],'inspection':('Complete PDF24 spread inspected this pass through the high-resolution derivative listed below; this low-resolution image is the earlier retained rendering.' if n==24 else 'Complete spread visually read during this correction pass.')})
for p in ['/tmp/akal-sardara-24-review1-high.png','/tmp/akal-sardara-88-stanza-review1.png','/tmp/akal-sardara-88-review1-detail.png','/tmp/akal-harbans-32-review1-high.png','/tmp/akal-harbans-49-review1-high.png']:
 images.append({**meta(p),'inspection':'Rendered directly from the exact primary PDF and visually inspected; no OCR reconstruction or image-generation.'})

units=[];drafts={};old={}
for uid in ['3XH','PHY','HS6']:
 p=BASE/f'drafts/dasam/{uid}.json'; d=json.loads(p.read_text()); a=json.loads((OLD/f'{uid}.json').read_text())
 assert d['identity']==a['identity'] and d['original']==a['original']
 assert d['review']==a['review'] and d['publicationAllowed'] is False
 units.append({'unitId':uid,'before':meta(OLD/f'{uid}.json'),'current':meta(p),'beforeCanonicalSha256':canon(a),'currentCanonicalSha256':canon(d),'identity':d['identity'],'allOriginalRowsIdentical':True,'review':d['review'],'publicationAllowed':False})
 drafts[uid]=d;old[uid]=a

historical=[]
for name in ['dasam-akal-ustat-continuation-receipt.json','author-akal-continuation.py','claude-akal-ustat-31-90-findings.md','claude-akal-ustat-31-90-result.json']:
 p=BASE/('review' if name.startswith('claude-') else 'research')/name
 assert p.read_bytes()==(OLD/name).read_bytes(),name
 historical.append({**meta(p),'unchangedFromReviewInput':True})
assert sha((REVIEW/'dasam-akal-ustat-continuation-manuscript-parity.json').read_bytes())=='c4fcb074e7569a51dd5e6db51b9d214818a444ff8f3c6e0b9e5128734bb76c96'
initial=json.loads((BASE/'research/dasam-akal-ustat-continuation-receipt.json').read_text())
supersede=[]
for idx,fids,new in [
 (1,['M1'],'No anachhij variant at32. Harbans32 locally prints/glosses anabhij; h35 borrowing is removed.'),
 (10,['N8'],'The73 flower is restricted to Sardara’s night-blooming flower; no water-lily species identification remains.'),
 (15,['M5'],'Add Sardara’s commander/lord-of-forces alternatives, distinct from Harbans/Mahan Kosh Persian king and Harbans Delhi-king readings.'),
 (18,['M2'],'Sardara agrees with ears and four lexical materials but his running arth also expands to five plus etc.; follow pinned four-name list.'),
 (20,['M3'],'High-resolution direct inspection confirms Sardara ਅੰਡ ਵੱਛ / ਅੰਡ–ਅੰਡੇ. English romanization is aṇḍ vachh, not the conjunction and; pinned ਅਛ ਵਛ unchanged.')]:
 supersede.append({'historicalReceiptPointer':f'/interpretiveDecisions/{idx}','historicalText':initial['interpretiveDecisions'][idx],'findingIds':fids,'currentDecision':new,'historicalReceiptEdited':False})

# Complete changed strings and exact pointers are retained. For compactness the
# append-only source-list mutation is represented as its exact new item.
compact=[]
for e in edits:
 if e['pointer']=='/sources':
  assert e['after'][:-1]==e['before']
  compact.append({'unitId':e['unitId'],'pointer':f'/sources/{len(e["before"])}','operation':'add','findingIds':e['findingIds'],'before':None,'after':e['after'][-1]})
 else:compact.append(e)

parity=json.loads((REVIEW/'claude-akal-ustat-31-90-revision-parity.json').read_text())
validation=json.loads((REVIEW/'claude-akal-ustat-31-90-revision-validation.json').read_text())
assert parity['sha256']==sha((REVIEW/'dasam-akal-ustat-continuation.md').read_bytes())
assert all(x['result']['status']=='STRUCTURALLY_VALID_DRAFT_ONLY' for x in validation['drafts'])

response={'schema':'glp.author-response.v1','status':'SOURCE_CHECKED_AUTHOR_REVISION_READY_FOR_BOUNDED_MODEL_RECHECK',
 'createdAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'scope':{'groups':['3XH','PHY','HS6'],'chhands':[31,90],'sourceRows':243,'sections':63,'bilingualParagraphs':369,'wordNotes':39},
 'role':'ChatGPT author responding to independent Claude model review; no independent or qualified approval is asserted.',
 'reviewInput':historical[-2:],'decisions':findings,'exactChanges':compact,
 'initialReceiptCorrections':supersede,'historicalArtifactsPreserved':historical,
 'sourceInspection':{'method':'Direct visual reading of exact primary/commentary PDF rasterizations; full page context, stanza, padarth, arth and local continuations inspected. No reviewer assertion adopted without direct source checking.',
 'inspectionWindowStart':json.loads((OLD/'manifest.json').read_text())['capturedAt'],
 'substantiveChecksRecordedAt':'2026-11-29T21:25:55.000Z','additionalHarbans32HighResolutionReconfirmationAt':'2026-11-29T21:30:59.000Z',
 'newSecondaryInspection':{'pdfPage':22,'printedPages':[40,41],'recordedAt':'2026-11-29T21:25:03.000Z','scope':'Full spread inspected; only79 posture claim newly cited.'},
 'pdfs':[meta('/tmp/akal-ustat-harbans.pdf'),meta('/tmp/akal-ustat-sardara.pdf')],'images':images,
 'cropRecipes':[{'path':'/tmp/akal-sardara-88-stanza-review1.png','pdf':'/tmp/akal-ustat-sardara.pdf','zeroBasedPage':23,'pageRect':[0,0,2331,1691],'clipFractions':[.53,.16,.95,.50],'matrix':[1.2,1.2],'content':'88 full stanza and decisive egg/young padarth; beginning arth'},
 {'path':'/tmp/akal-sardara-88-review1-detail.png','pdf':'/tmp/akal-ustat-sardara.pdf','zeroBasedPage':23,'pageRect':[0,0,2331,1691],'clipFractions':[.53,.35,.95,.82],'matrix':[1.4,1.4],'content':'88 padarth and complete running arth; following89 context'},
 {'path':'/tmp/akal-sardara-24-review1-high.png','pdf':'/tmp/akal-ustat-sardara.pdf','zeroBasedPage':23,'clip':'full-page','matrix':[1.1,1.1]}],
 'limits':'Lexical web sources were not re-fetched in this pass. Existing source receipts remain historical. High-resolution render fidelity is tied to supplied PDF hashes; source correctness and qualified meaning are not self-approved.'},
 'units':units,'manuscript':{'before':meta(OLD/'dasam-akal-ustat-continuation.md'),'current':meta(REVIEW/'dasam-akal-ustat-continuation.md'),'parity':parity,
 'changedStrings':[e for e in compact if '/text/' in e['pointer'] or '/meaning/' in e['pointer'] or e['pointer'].endswith('/locator') or e['pointer'].endswith('/inspectedAt')],
 'additionalGeneratedChanges':'Three canonical-draft hash labels update; corrected source IDs render beside affected paragraphs; one new Sardara22 source record is rendered. All other teaching, original rows, headings, reflections and source records are unchanged.'},
 'validation':validation,'gates':{'independentEditorial':'PENDING','qualifiedGurbani':'PENDING','qualifiedPunjabi':'PENDING','publicationAllowed':False},
 'protected':'All243 source rows and complete original/identity objects byte-equivalent under canonical JSON to reviewed inputs; no runtime/source/catalog/inventory/firstwave change made by this revision. No commit.'}

pack=['AKAL USTAT31–90 — BOUNDED AUTHOR REVISION FOR INDEPENDENT MODEL RECHECK',
 'All source/original identities and pending gates preserved. This is not human approval or publication.',
 'Historical Claude report SHA-256: '+sha((REVIEW/'claude-akal-ustat-31-90-findings.md').read_bytes()),
 'Current manuscript: '+json.dumps(meta(REVIEW/'dasam-akal-ustat-continuation.md')),'',
 'CURRENT CANONICAL INPUTS']
for u in units:pack.append(json.dumps(u,ensure_ascii=False))
pack+=['','DECISIONS — EVERY FINDING']
for x in findings:pack.append(json.dumps({k:v for k,v in x.items() if k!='edits'},ensure_ascii=False))
pack+=['','DIRECT SOURCE IMAGE EVIDENCE',json.dumps(response['sourceInspection'],ensure_ascii=False),
 '', 'RELEVANT PINNED ORIGINALS — ALL FOUR ROWS FOR EVERY CHANGED CHHAND']
chset=set()
for e in compact:
 if e['pointer'].startswith('/sections/'):
  si=int(e['pointer'].split('/')[2]);s=drafts[e['unitId']]['sections'][si]
  if s['id'].startswith('chhand-'):chset.add((e['unitId'],int(s['id'].split('-')[1])))
for uid,n in sorted(chset,key=lambda x:x[1]):
 s=next(s for s in drafts[uid]['sections'] if s['id']==f'chhand-{n}')
 pack.append(f'{uid} CHHAND{n}')
 for row in drafts[uid]['original']['lines']:
  if row['id'] in s['lineIds']:pack.append(json.dumps(row,ensure_ascii=False))
pack+=['','EVERY CHANGED PARAGRAPH / WORD NOTE / REFERENCE — EXACT BEFORE AND AFTER']
for e in compact:
 pack.append(f'{e["unitId"]} {e["pointer"]} [{", ".join(e["findingIds"])}]')
 pack.append('BEFORE: '+json.dumps(e['before'],ensure_ascii=False))
 pack.append('AFTER:  '+json.dumps(e['after'],ensure_ascii=False))
pack+=['','CURRENT SOURCES NEEDED BY CHANGED TEACHING']
needed={uid:set()for uid in drafts}
for uid,n in chset:
 s=next(s for s in drafts[uid]['sections'] if s['id']==f'chhand-{n}')
 for lev in ['simple','detailed','deep']:
  for p in s[lev]:needed[uid].update(p['sourceIds'])
for uid,ids in needed.items():
 for s in drafts[uid]['sources']:
  if s['id'] in ids:pack.append(uid+' '+json.dumps(s,ensure_ascii=False))
pack+=['','HISTORICAL RECEIPT SUPERSESSION — ORIGINAL RECEIPT IS UNCHANGED',json.dumps(supersede,ensure_ascii=False),
 '', 'VALIDATION AND PARITY',json.dumps(validation,ensure_ascii=False),json.dumps(parity,ensure_ascii=False)]
packpath=REVIEW/'claude-akal-ustat-31-90-revision-pack.txt'
packpath.write_text('\n'.join(pack)+'\n')
response['revisionPack']=meta(packpath)
response['artifacts']=[meta(p)for p in [REVIEW/'claude-akal-ustat-31-90-edit-log.json',REVIEW/'claude-akal-ustat-31-90-revision-validation.json',REVIEW/'claude-akal-ustat-31-90-revision-parity.json',BASE/'research/revise-akal-31-90-r1.py',BASE/'research/render-akal-31-90-reviewed.mjs']]
out=REVIEW/'claude-akal-ustat-31-90-author-response.json'
out.write_text(json.dumps(response,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'response':meta(out),'pack':meta(packpath),'units':[{k:v for k,v in u.items() if k in ['unitId','beforeCanonicalSha256','currentCanonicalSha256','current']}for u in units],'manuscript':meta(REVIEW/'dasam-akal-ustat-continuation.md'),'pointerEdits':len(compact),'findings':len(findings),'changedChhands':len(chset)},indent=2))
