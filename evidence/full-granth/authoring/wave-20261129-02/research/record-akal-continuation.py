"""Write the cohort's authoring receipt; never changes reviews or runtime files."""
import hashlib
import importlib.util
import json
import re
import subprocess
from datetime import datetime, timezone
from pathlib import Path

HERE=Path(__file__).resolve().parent
BASE=HERE.parent
ROOT=BASE.parents[3]
spec=importlib.util.spec_from_file_location('akal_content',HERE/'author-akal-continuation.py')
content=importlib.util.module_from_spec(spec);spec.loader.exec_module(content)

def sha(data):return hashlib.sha256(data).hexdigest()
def canonical(x):return json.dumps(x,ensure_ascii=False,separators=(',',':')).encode()
def meta(path):
    p=Path(path);b=p.read_bytes()
    return {'path':str(p),'bytes':len(b),'sha256':sha(b)}
def relative_meta(path):
    m=meta(path);m['path']=str(Path(path).relative_to(BASE));return m
def now():return datetime.now(timezone.utc).isoformat(timespec='milliseconds').replace('+00:00','Z')

inputs=json.loads(Path('/tmp/akal-continuation-intake-inputs.json').read_text())
batches_path=ROOT/'content-intake/full-granth/batches.json'
batches=json.loads(batches_path.read_text())['batches']
ids=['3XH','PHY','HS6']
drafts=[json.loads((BASE/'drafts/dasam'/f'{i}.json').read_text()) for i in ids]
input_map={x['unitId']:x for x in inputs}
groups=[]
numerals=str.maketrans('੦੧੨੩੪੫੬੭੮੯','0123456789')
for d,(_,first,last,*_) in zip(drafts,content.GROUPS):
    id=d['identity']['unitId']; rows=d['original']['lines']
    assert d['identity']==input_map[id]['identity']
    assert sha(canonical(d['original']))==d['identity']['unitSha256']
    sequence=[]
    for n in range(first,last+1):
        rr=rows[1+(n-first)*4:1+(n-first+1)*4]
        nums=re.findall(r'॥([੦-੯]+)॥',rr[-1]['text'])
        # Adjacent delimiters can consume the separator; collect all numeric runs.
        nums=re.findall(r'[੦-੯]+',rr[-1]['text'])
        assert int(nums[-1].translate(numerals))==n
        sequence.append({'cumulativeChhand':n,'localChhand':n-first+1,'sourceRowIds':[r['id'] for r in rr],
                         'firstSourceRow':rr[0]['order'],'lastSourceRow':rr[-1]['order'],
                         'primaryPDFPages':content.PAGES[n],'primaryPrintedPages':[p-5 for p in content.PAGES[n]]})
    batch=next(b for b in batches if id in b['groupIds'])
    paragraphs=sum(len(s[k]) for s in d['sections'] for k in ['simple','detailed','deep'])
    groups.append({'unitId':id,'batchId':batch['id'],'sectionOrder':d['original']['sectionOrder'],
        'cumulativeChhands':[first,last],'localChhands':[1,20],'headingRowId':rows[0]['id'],
        'providerPages':list(dict.fromkeys(r['page'] for r in rows)),
        'identity':d['identity'],'inputTemplateRawSha256':input_map[id]['templateRawSha256'],
        'currentCanonicalSha256':sha(canonical(d)),**relative_meta(BASE/'drafts/dasam'/f'{id}.json'),
        'sourceRows':len(rows),'sections':len(d['sections']),'bilingualParagraphs':paragraphs,
        'wordNotes':len(d['wordNotes']),'sourceReferences':len(d['sources']),
        'allOriginalRowsPreserved':True,'allReviewGates':d['review'],'publicationAllowed':d['publicationAllowed'],
        'sourceOrderMap':sequence})

protected=['evidence/full-granth/authoring/wave-20261129','collections/source-reader','content-intake/full-granth',
           'js','tools/full-granth-lesson-intake.mjs','docs/FULL_GRANTH_AUTHORING_CONTRACT_20261129.md']
changes=subprocess.check_output(['git','diff','--name-only','HEAD','--',*protected],cwd=ROOT,text=True).splitlines()
assert not changes,changes

primary=meta('/tmp/akal-ustat-harbans.pdf')
assert primary['sha256']=='8e67085d8a0fde79e5e86fd447e2b4fd94eb244dc1636e747478112a397b1aef'
secondary=meta('/tmp/akal-ustat-sardara.pdf')
assert secondary['sha256']=='838ba9136d53f47b90f95984e465c015cf791a829097bd8f1f2ee0c556a9edfa'
primary.update({'label':'Giani Harbans Singh — Akal Ustat Darshan','url':content.HURL,'pdfPages':241,
    'inspectionMethod':'Direct visual reading of local rasterized PDF scans, not OCR or search snippets.',
    'scope':'Full PDF pages 49–80, printed 44–75: each assigned stanza 31–90, all local padarth, running arth, cross-page continuations and footnotes. Page 80 also shows next-section text beyond 90, which was not authored in this cohort.',
    'inspectionCompletedAt':content.HSTAMP,
    'additionalFocusedInspectionCompletedAt':'2026-11-29T20:54:55.000Z',
    'additionalFocusedPages':[58,64,65,69,70,71,77,78,79,80],
    'renderedPageEvidence':[{'pdfPage':p,'printedPage':p-5,**meta(f'/tmp/pdfs/akal-continuation/harbans-{p:03}.png')} for p in range(49,81)],
    'limits':'Named modern commentary, not a substitute for the pinned original or qualified judgment. Where its wording differs from the pinned edition, the original was preserved and differences recorded.'})
spages=[16,17,18,20,21,23,24,25]
secondary.update({'label':'Sardara Singh — Akal Ustat Steek','url':content.SURL,'pdfPages':54,
    'inspectionMethod':'Direct visual reading of complete two-page scanned spreads; partial initial crops were not counted as full inspections.',
    'inspectionCompletedAt':content.SSTAMP,
    'scope':'Complete PDF spreads 16, 17, 18, 20, 21, 23, 24 and 25, printed pages 28–33, 36–39 and 42–47. Selected local evidence only; no claim of complete inspection of the whole book.',
    'additionalFocusedInspectionCompletedAt':'2026-11-29T20:54:55.000Z',
    'additionalFocusedScope':'Higher-resolution Chhand 55 crop from PDF 17, printed 31: apal is beyond limits/boundless; the time clause belongs to akal. Initial author conflation corrected before handoff.',
    'additionalFocusedImage':meta('/tmp/akal-sardara-55-detail.png'),
    'renderedPageEvidence':[{'pdfPage':p,'printedPages':[2*p-4,2*p-3],**meta(f'/tmp/pdfs/akal-sardara/sardara-{p}-full.png')} for p in spages],
    'limits':'A second named commentary with genuine differing readings; its variants are evidence for attribution, never authority to silently change the pinned scripture.'})

lexicons=[]
for sid in ['mahan-monadi','mahan-madar','mahan-dara','mahan-imamsafi']:
    kind,label,url,locator,stamp=content.EXTRA_SOURCES[sid]
    refs={'mahan-monadi':['turn807495098view0','turn569568868view0'],
          'mahan-madar':['turn620952187view2','turn883218409view1'],
          'mahan-dara':['turn620952187view3','turn993427444view0'],
          'mahan-imamsafi':['turn620952187view0']}[sid]
    lexicons.append({'id':sid,'kind':kind,'label':label,'url':url,'scope':locator,
                     'inspectionSessionCompletedAt':stamp,'retrievalReferences':refs,
                     'contentSha256':None,
                     'limits':'Online reproduction of the named Mahan Kosh entry, not an inspected historical print scan. Raw webpage bytes were not retained or hashed; retrieval references and semantic anchors document the actual reading.'})

decisions=[
 {'chhands':[31,32],'issue':'Eighteen branches of learning','decision':'Retain ten+four+four and explain the traditional knowledge total rather than a new deity count.'},
 {'chhands':[32,35],'issue':'Anabhij / anachhij witness difference','decision':'Pinned anabhij unchanged; Harbans 32 anachhij identified, with Harbans 35 lexical unaffected/unsoaked sense explicitly supplying the reading.'},
 {'chhands':[33],'issue':'Kal / kaal and internal commentary compression','decision':'Follow and identify Harbans padarth distinction between imagination and time; do not misstate running arth as identical.'},
 {'chhands':[37,38,39,40,76,77,78],'issue':'Cosmic numbers, mythology and royal hyperbole','decision':'Teach inherited poetic cosmology and comparisons; do not invent modern scientific evidence, a historical census or measured canopy dimensions.'},
 {'chhands':[42],'issue':'Urdh posture','decision':'Harbans standing and Sardara inverted/hanging are named alternatives.'},
 {'chhands':[47,58],'issue':'Akarm has different local senses','decision':'47: Harbans impermissible deeds; Sardara actionlessness. 58: freedom from karmic bondage. Preserve local distinction and do not authorize wrongdoing.'},
 {'chhands':[50,62,68,69,70,84],'issue':'Name, practice and mechanical repetition','decision':'Keep without One Name as controlling condition; distinguish devotional address from techniques of control or mere bird-like sound.'},
 {'chhands':[55],'issue':'Apal source attribution','decision':'Harbans independence from being nourished; Sardara beyond limits/boundless. Focused scan recheck corrected the initial time-boundary conflation before delivery; no review or original changed.'},
 {'chhands':[57],'issue':'Ajat/apat interpretations','decision':'Foreground Sardara caste/clan reading, explicitly preserve Harbans birth/death alternative; friendship and maternal descent explained without denying compassion.'},
 {'chhands':[59,61,66,67],'issue':'Distinct short predicates','decision':'Abhed unfathomable mystery; ajev food-independent; maki/maka inhabitant/abode, not Mecca; abhu element-free. Each explicitly sourced.'},
 {'chhands':[71,72,73,74,80,84,88],'issue':'Older animal terms and traditional lore','decision':'Attribute badger, water-strider, night-lily, thread-entangling aquatic creature, long-legged spider, leech and sky-bird readings. Do not convert lore into scientific zoology or erase the original words.'},
 {'chhands':[71,79,80,83,84,89],'issue':'Historical bodily, gendered and harmful comparisons','decision':'Teach rhetorical counterexamples and their inward criterion. Do not turn them into contempt for people, a health claim or procedural encouragement of harmful rites.'},
 {'chhands':[74],'issue':'Rikhikes interpretation','decision':'Harbans sense-mastery/mahant; Sardara chief among rishis. Named difference preserved within the names-versus-reference argument.'},
 {'chhands':[75],'issue':'Adho mukh source discrepancy','decision':'Pinned downward wording and Sardara PDF20/printed37 agree; reject Harbans local upward gloss without changing scripture.'},
 {'chhands':[77],'issue':'Monadi and madar','decision':'Faith helpers/protectors and commanders from exact Harbans and Mahan Kosh senses, not generic saints or silently selected alternative saint-name.'},
 {'chhands':[78],'issue':'Dara identity and Delhi reference','decision':'Report Harbans/Mahan Kosh Persian-king reading; no automatic Dara Shikoh and no invented claim that Persian Darius ruled Delhi.'},
 {'chhands':[79,81],'issue':'Topchi, damna, maha daan','decision':'Cannoneer; ensnaring; Great Giver/Akal Purakh respectively, with exact local source support.'},
 {'chhands':[85],'issue':'Community labels and one humanity','decision':'Explain historical Shia–Shafi‘i Sunni pair through Mahan Kosh and Sardara; preserve shared humanity, one Guru/service/Light. Harbans running arth distinguished from locally confused padarth labels.'},
 {'chhands':[86],'issue':'Ears and four named elements','decision':'Keep original ears, not Harbans running-arth teeth; retain four named materials, not added fifth. Sardara matches original. Traditional image not modern chemical composition; one source does not mean every book or doctrine is textually identical.'},
 {'chhands':[87],'issue':'Nad and abhut/bhut','decision':'Harbans ocean versus Sardara river noted; source-and-wave relation unchanged. Harbans inert/conscious reading attributed.'},
 {'chhands':[88],'issue':'Achh vachh / and vachh witnesses','decision':'Pinned achh vachh preserved; Harbans mythic bird/young and Sardara alternate print bird-young explanations identified. Light/darkness and Kaal explained in their named local senses.'},
 {'chhands':[89,90],'issue':'Jak and sodh','decision':'Harbans blaze and purity readings used and named; no invented technique or unmarked replacement of purity by search. Chhand90 ends these Kabits, not all Akal Ustat.'}
]

validation=json.loads((BASE/'review/dasam-akal-ustat-continuation-validation.json').read_text())
parity=json.loads((BASE/'review/dasam-akal-ustat-continuation-manuscript-parity.json').read_text())
receipt={
 'schema':'glp.full-granth.authoring-receipt.v1','status':'AUTHOR_COMPLETED_PENDING_INDEPENDENT_REVIEW',
 'recordedAt':now(),'wave':'wave-20261129-02','collectionId':'dasam','composition':'Akal Ustat',
 'author':'ChatGPT','roleSeparation':'ChatGPT authored; actual Claude independent model review has not yet occurred for this cohort. All qualified gates remain pending.',
 'authorization':'Parent task assigned complete provider groups 4–6, IDs 3XH PHY HS6, without children, commits, first-wave edits or runtime admission.',
 'scope':{'providerGroups':3,'providerSectionOrders':[4,5,6],'cumulativeChhands':[31,90],
          'chhands':60,'headingRows':3,'originalRows':243,'sections':63,'bilingualParagraphs':369,
          'teachingLanguageParagraphs':738,'wordNotes':39,'languages':['en','pa'],'levels':['simple','detailed','deep'],
          'newlyAuthoredChhands':60,'adaptedChhands':0,'existingCourseProseCopied':False,
          'notWholeCompositionComplete':True},
 'inputEvidence':{'batches':relative_meta(batches_path) if batches_path.is_relative_to(BASE) else meta(batches_path),
    'batchDescriptors':[b for b in batches if b['id'] in ['dasam-batch-0005','dasam-batch-0006']],
    'contract':meta(ROOT/'docs/FULL_GRANTH_AUTHORING_CONTRACT_20261129.md'),
    'validator':meta(ROOT/'tools/full-granth-lesson-intake.mjs'),
    'headAtReceipt':subprocess.check_output(['git','rev-parse','HEAD'],cwd=ROOT,text=True).strip()},
 'groups':groups,'sourceInspection':{'timestampMeaning':'Recorded UTC completion times for actual inspection sessions, not inferred publication or download times. All source rows and all specified scans were read; optional search results and failed refreshes are not claimed as visual inspections.',
    'primary':primary,'secondary':secondary,'lexicons':lexicons,
    'accessLimitations':[
      'Some Punjabi.com/Punjabipedia refreshes returned no result or 502. Monadi, madar and Dara were subsequently reopened successfully at the recorded references; the earlier inspected ImamSafi entry remains the source, with refresh failure explicitly recorded.',
      'Gurmat Martand PDF-page278 online transcription was seen as an additional search cross-check, but the image download returned403. It is not a cited draft source and no full scan inspection is claimed.',
      'The full Sardara book was downloaded and hashed, but only eight specified complete spreads were inspected. Harbans inspection is limited to pages49–80 plus specified focused rereads.',
      'No 3HO source used. No browser-auth or account access was required.'
    ]},
 'interpretiveDecisions':decisions,
 'authoringMethod':{'originalProse':True,'copiedModernCommentary':False,
    'simple':'One concise, passage-specific bilingual overview per chhand and heading; not required to duplicate each Detailed clause.',
    'detailed':'Four bilingual paragraphs per chhand, each tied to exactly one original row and teaching its substantive clauses; one heading paragraph.',
    'deep':'One distinct bilingual close-reading paragraph per chhand and heading, covering progression, argument, source choices and material alternatives.',
    'script':'research/author-akal-continuation.py is explicit manually authored content and a deterministic assembler, not a generic paragraph generator. Do not rerun over later reviewed revisions.',
    'limits':'AI author declarations and source readings are not independent verification. Editorial, doctrinal, Punjabi and rights review remain required.'},
 'validation':validation,'manuscriptParity':parity,
 'protectedScope':{'gitDiffAgainstHEAD':changes,'checkedPaths':protected,
                  'firstWaveUntouched':True,'originalSourceUntouched':True,'runtimeUntouched':True,'catalogAndInventoryUntouched':True,'commitsMadeByThisAgent':False},
 'artifacts':[relative_meta(BASE/'review/dasam-akal-ustat-continuation.md'),
              relative_meta(BASE/'review/dasam-akal-ustat-continuation-validation.json'),
              relative_meta(BASE/'review/dasam-akal-ustat-continuation-manuscript-parity.json'),
              relative_meta(HERE/'author-akal-continuation.py'),relative_meta(HERE/'render-akal-continuation.mjs')],
 'publicationAllowed':False,'review':{'independentEditorial':'PENDING','qualifiedGurbani':'PENDING','qualifiedPunjabi':'PENDING'},
 'nextAction':'Actual independent Claude review of all 3 drafts/243 original rows/738 teaching-language paragraphs and notes, followed by source-checked author responses; qualified gates remain separate.'
}
path=HERE/'dasam-akal-ustat-continuation-receipt.json'
path.write_text(json.dumps(receipt,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(relative_meta(path),indent=2))
