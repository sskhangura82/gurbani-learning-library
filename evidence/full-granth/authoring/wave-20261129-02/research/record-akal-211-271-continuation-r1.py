"""Record actual author reinspection and blocked Claude continuation evidence."""
import hashlib
import json
import shutil
from datetime import datetime, timezone
from pathlib import Path

BASE = Path(__file__).resolve().parents[1]
PROJECT = Path('/Users/stevekhangura/Projects/glp001-full-granth-20261129')
SOURCES = PROJECT / 'review-sources'
IMAGES = SOURCES / 'akal-211-271-continuation-r1-images'
STAMP = datetime.now(timezone.utc).isoformat()


def artifact(p):
    return {'path': str(p), 'bytes': p.stat().st_size,
            'sha256': hashlib.sha256(p.read_bytes()).hexdigest()}


def save_new(p, value):
    assert not p.exists(), f'Preserve prior evidence: {p}'
    p.write_text(json.dumps(value, ensure_ascii=False, indent=2)+'\n')


response = json.loads((BASE/'review/dasam-akal-ustat-211-271-continuation-r1-response.json').read_text())
initial = BASE/'research/dasam-akal-ustat-211-271-receipt.json'
initial_data = json.loads(initial.read_text())
inspected = {
    'harbans': [195,196,197,198,199,201,202,204,205,206,207,208,209,211,212,213,214,215,216,218,221,226,231,232,233],
    'sardara': [42,43,44,45,47,49,51,52],
}
spreads = {42:[80,81],43:[82,83],44:[84,85],45:[86,85],47:[88,87],49:[90,91],51:[94,95],52:[96,97]}
pages = []
for source, nums in inspected.items():
    folder = SOURCES/f'{source}-singh-akal-ustat-pages'
    for n in nums:
        original = folder/f'page-{n:03d}.png'
        image = IMAGES/f'{source}-{n:03d}.jpg'
        assert original.exists() and image.exists()
        pages.append({'source':source,'pdfPage':n,'printedPages':[n-5] if source=='harbans' else spreads[n],
                      'originalImage':artifact(original),'inspectedFullPageDerivative':artifact(image),
                      'method':'Full-page image visibly read in tool output; JPEG q90 at unchanged pixel dimensions; no crop. Direct author inspection, not OCR.'})

issues = {
    'M1': ('CORRECTED', '212: remove locally unsupported mahikh=buffalo-adversary attribution; retain explicit Mahishasur refrain and Harbans’s bull-like mettle gloss.'),
    'M2': ('CORRECTED', '214: both printed witnesses have rasatal, not Harbans alone.'),
    'M3': ('CORRECTED_WITH_REFINED_EVIDENCE', '214: separate Harbans’s prakarakhan print from pinned/Sardara praharkhan. Complete gloss is PDF199, not reviewer-cited204. Joy concerns nourished/flourishing beings, not exclusively fighters.'),
    'M4': ('CORRECTED', '217: print contains ੜ in ਦਾੜਵੀ; both witnesses attest it. Pomegranate-teeth interpretation remains variant-dependent.'),
    'M5': ('CORRECTED', '221: causes fear rather than fearlessness.'),
    'M6': ('CORRECTED', '221–222: eyes/arrows and locks/mare are comparisons;222 stride is mare-like. Retain actual whip/axe separately.'),
    'M7': ('CORRECTED', '223: restore the omitted not-fleeing-amid-warriors clause and record Sardara’s different printed ending.'),
    'M8': ('CORRECTED_WITH_QUALIFICATION', '224: remove anger-self-control claim. Retain Harbans’s exact relation ਰੋਹ ਨਾਲ ਰੁਕਣ ਵਾਲੀ and leave its grammatical force qualified instead of over-resolving it.'),
    'M9': ('CORRECTED', '224: remove unsupported local Jalpa=Chandi attribution; distinguish discourse/Jalpagiri padarth and speech-goddess arth.'),
    'M10': ('CORRECTED', '224: intense mast/exuberance replaces firmness of resolve in both languages.'),
    'M11': ('CORRECTED', '226: wicked hearts pound; roots reach patal. Neither is merely felling wicked foes.'),
    'M12': ('CORRECTED_BOUNDED_COLLATION', 'Sardara text-only forms now used at211,214,217,222,223,226,227,228 and numbering. Exact pinned forms checked independently; this is not a full critical edition.'),
    'M13': ('DEFERRED_OPTIONAL_LINK', 'Reviewer explicitly calls this not an error but an omitted link between mediated Gurmat Sudhakar272 and Sardara’s closing counter. No canonical change; MJV unchanged. Placement and numbering history remain open.'),
    'M14': ('CORRECTED', '231: remove invented ਤੇਣ ਤੱਤ variant; retain actual ਤ੍ਰੈਣ/ਤ੍ਰੈਨ ਤੰਤ and distinguish essence/greatness versus of-the-Creator/principle, as well as request/declaration.'),
    'M15': ('CORRECTED_AND_RECEIPT_SUPERSEDED', '233: creatures know existence, not fear/authority, versus creatures known to the Divine. Historical receipt’s fear statement is superseded here, not silently rewritten.'),
    'M16': ('CORRECTED', '235: remove unsupported cross-locus namelessness claim; local imperishability remains.'),
    'M17': ('CORRECTED', '240: only Sardara explicitly names the rahit bond; Harbans gives without/devoid. Apal/apar remains distinguished.'),
    'M18': ('CORRECTED_AND_RECEIPT_SUPERSEDED', '243: Harbans dokhan means faults/blemishes; enemies belongs to ganiman. Historical broad enemies-versus-sins claim is superseded for243.'),
    'M19': ('CORRECTED', '247: both prints match pinned ਅਛੈ; Sardara glosses imperishable, Harbans has no local headword. Remove fabricated ਅਛੇ/namelessness contrast.'),
    'O222': ('CORRECTED', '222: fine feet and lovely garment; remove good-disposition alternative.'),
    'O225': ('CORRECTED', '225: Kshatriya-like mettle or honour rather than caste appearance.'),
    'O228': ('CORRECTED', '228: ਬਾਘ is the lion headword; ਬਬੰਕੈ provides roaring, distinct from running-arth horse expansion.'),
    'O229': ('CORRECTED', '229: more beautiful than the moon, not simply moon-like.'),
    'O241': ('CORRECTED', '241: name Sardara’s actual ਮਹਿਬਨ print beside pinned ਬਨ ਤਨ.'),
    'A260': ('AUTHOR_CORRECTED_FROM_SOURCE_CHECK', 'Initial Claude did not read SN9 prose. Author checked260 and corrected the invented shared ਬਿਧਤਾ claim; disclosed Sardara omission and duplication; both local greatness glosses retained.'),
    'A261': ('AUTHOR_CORRECTED_FROM_SOURCE_CHECK', 'Initial Claude did not read SN9 prose. Author checked261 and replaced leaving desire with Harbans’s chastising desire, distinct from Sardara’s fulfillment.'),
    'A253': ('DISPUTED_REVIEWER_GLYPH_READING', 'No canonical change. Initial Claude source-check reads Sardara ਸੁਰਤ ਮੌਤ as conscious death; full page and native-pixel detail show ਸੁਰਤ ਮੱਤ in both padarth and arth. The separate ਕਾਲ–ਮੌਤ entry below confirms the distinct vowel form. Current awareness/understanding reading is retained pending independent confirmation.'),
}
dispositions = []
for key, (status, desc) in issues.items():
    changes = [c for c in response['changes'] if key in c['issueIds']]
    dispositions.append({'issueId':key,'status':status,'authorDecision':desc,
                         'changedPairs':[{'unitId':c['unitId'],'pointer':c['pointer']} for c in changes],
                         'evidence': sorted({e for c in changes for e in c['evidence']}),
                         'independentlyRechecked':False})

copies=[]
for kind in ('tails','sn9'):
    for suffix in ('request.txt','result.json','stderr.log'):
        src = PROJECT/f'wave02-claude-akal-211-271-continuation-r1-unread-{kind}-{suffix}'
        dest = BASE/f'review/claude-akal-211-271-continuation-r1-unread-{kind}-{suffix}'
        assert src.exists() and not dest.exists()
        shutil.copyfile(src,dest)
        copies.append({'source':artifact(src),'preservedCopy':artifact(dest)})
    result=json.loads((PROJECT/f'wave02-claude-akal-211-271-continuation-r1-unread-{kind}-result.json').read_text())
    assert result['is_error'] is True and result['api_error_status']==429
    assert result['usage']['input_tokens']==0 and result['usage']['output_tokens']==0

manuscript=BASE/'review/dasam-akal-ustat-211-271.md'
lines=manuscript.read_text().splitlines()
snapshots=[]
for label,ranges in [('tails',[(1247,1456),(1859,2015),(2016,2193),(2528,2668)]),('sn9',[(2669,3557)])]:
    dest=BASE/f'review/dasam-akal-211-271-continuation-r1-current-unread-{label}.md'
    assert not dest.exists()
    text=['# Frozen current input for pending Claude continuation','',f'Recorded: {STAMP}',
          'This is input, not a completed review. Prior weekly-limit failures produced no model review.',
          f'Source manuscript SHA256: {hashlib.sha256(manuscript.read_bytes()).hexdigest()}','']
    for a,b in ranges:
        text += [f'## Manuscript lines {a}–{b}','']+lines[a-1:b]+['']
    dest.write_text('\n'.join(text)+'\n')
    snapshots.append({'kind':label,'rangesOneBasedInclusive':ranges,'input':artifact(dest),'reviewedByClaude':False})

request=BASE/'review/claude-akal-211-271-continuation-r1-post-correction-request.txt'
assert not request.exists()
request.write_text('''PENDING REQUEST — NOT INVOKED AFTER WEEKLY-LIMIT FAILURES

Use the established read-only Claude Opus invocation with Read only, strict empty MCP config, no session persistence, no edits, and a bounded budget. Save to a NEW result filename.

Read review/dasam-akal-ustat-211-271-continuation-r1-response.json, the exact before/after pack, and research/dasam-akal-ustat-211-271-continuation-r1-source-amendment.json first.

Review the corrected claims in bounded subsets, checking exact pinned original, all cited complete commentary passages and printed image forms. Do not infer consensus. Independently decide the disputed253 native-pixel evidence; do not copy the author decision without looking.

Complete the originally unread scope using the current-unread-tails and current-unread-sn9 inputs, in separate bounded passes. These corrected snapshots supersede the earlier pre-correction request inputs but do not erase those inputs or failed results. Confirm every EN/PA paragraph, note, reflection and cited source claim. State precisely any unread parts. An API failure, empty usage or request preparation is not review completion.

Report source/EN/PA differences and unresolved questions; no formal editorial, Gurbani, Punjabi or publication approval is requested or implied. All gates remain PENDING and publicationAllowed false.
''')

amendment={
 'schema':'glp.authoring.source-reinspection-amendment.v1',
 'cohort':'dasam-akal-ustat-211-271','revision':'continuation-r1','recordedAt':STAMP,
 'inspectionAuthor':'ChatGPT /root/akal_corrections',
 'inspectionTiming':'All listed full pages and detail images were visibly inspected in this continuation before the author revision was applied at '+response['recordedAt']+'. This recording timestamp is not a claim that every page was first inspected at the same instant.',
 'scope':'Targeted source reinspection for corrections and challenged reviewer suggestions; not a new complete read of all61 stanzas or a completed Claude review.',
 'historicalReceipt':artifact(initial),
 'sourcePDFs':[{'source':s['source'],'label':s['label'],'url':s['url'],'sha256':s['sha256']} for s in initial_data['commentarySources']],
 'fullPagesActuallyInspected':pages,
 'supplementalDetails':[
   {'image':artifact(IMAGES/'sardara-049-glyph-detail.jpg'),'parent':'sardara-049.jpg','cropFractionXYXY':[0.51,0.23,0.94,0.42],'method':'Native-pixel region without resampling; supplemental to full-page reading.','finding':'ਸੁਰਤ ਮੱਤ in padarth and arth, not ਸੁਰਤ ਮੌਤ.'},
   {'image':artifact(IMAGES/'harbans-232-glyph-detail.jpg'),'parent':'harbans-232.jpg','cropFractionXYXY':[0.1,0.72,0.91,0.91],'method':'Native-pixel region without resampling; supplemental to full-page reading.','finding':'Desire clause read through ਦੰਡ/chastisement, not simple abandonment.'}
 ],
 'historicalClaimSupersessions':[
   {'pointer':'/interpretiveAndTextualDecisions/2/choice','oldClaim':'creatures-knowing-fear versus Divine-knowing-creatures','correctedClaim':'Harbans: creatures know the One’s existence; Sardara: creatures are known to the One.','issues':['M15']},
   {'pointer':'/interpretiveAndTextualDecisions/3/choice','oldClaim':'enemies versus sins','correctedClaim':'At243 Harbans gives faults/blemishes; Sardara wrongdoers/sins. Enemies is Harbans’s ganiman gloss in another row; no blanket enemy-vs-sin attribution at243.','issues':['M18']},
   {'pointer':'/interpretiveAndTextualDecisions/4/choice','oldClaim':'bridhata versus bidhata','correctedClaim':'The shared ਬਿਧਤਾ assertion is unsupported; both local glosses give greatness, with Sardara verse omission despite padarth/arth coverage.','issues':['A260']}
 ],
 'findingDispositions':dispositions,
 'actualClaudeFailures':copies,
 'pendingCurrentInputs':snapshots,
 'preparedRequest':artifact(request),
 'currentArtifacts': [artifact(BASE/f'drafts/dasam/{k}.json') for k in ('QJ3','GT0','YWE','SN9','MJV')] + [artifact(manuscript),artifact(BASE/'review/dasam-akal-ustat-211-271-continuation-r1-validation.json'),artifact(BASE/'review/dasam-akal-ustat-211-271-continuation-r1-manuscript-parity.json')],
 'validation':{'status':'ALL_FIVE_STRUCTURALLY_VALID_DRAFT_ONLY','sourceRows':252,'sections':68,'bilingualParagraphs':266,'wordNotes':61,'reflections':5,'originalObjectAndIdentityEqualVerifiedTemplate':True,'manuscriptTextParity':'EXACT_CURRENT_DRAFT_TEXT_PARITY'},
 'formalGates':response['formalGates'],'publicationAllowed':False,
 'limits':response['limits']+['M13 is an optional historical linkage left open. Other source questions and the initially unread prose require actual independent review; this author amendment closes no formal gate.']
}
dest=BASE/'research/dasam-akal-ustat-211-271-continuation-r1-source-amendment.json'
save_new(dest,amendment)

md=['# Akal Ustat 211–271 — continuation r1 disposition','',f'Recorded: {STAMP}','',
    '45 bilingual pairs (90 strings) corrected across QJ3, GT0, YWE and SN9. MJV is unchanged. All252 original rows and identities are unchanged; structural validation and complete manuscript parity passed. This is author correction evidence, not independent review closure.','',
    'Actual Claude continuation attempts for the unread tails and SN9 both returned429 / weekly limit with zero input and output tokens. The failures, requests and frozen inputs are preserved. No further retry was made. A request is prepared for later use.','',
    '## Finding dispositions','', '| ID | Author disposition | Reason |','|---|---|---|']
for d in dispositions:
    md.append(f"| {d['issueId']} | {d['status']} | {d['authorDecision']} |")
md += ['', '## What remains open', '',
       '- Complete actual Claude review of the GT0 tail, YWE252/tail and SN9 prose.',
       '- Independent recheck of the revised45 bilingual pairs, including native-image253 disagreement.',
       '- Qualified Gurbani, qualified Punjabi and independent editorial review; publication remains false.',
       '- Optional mediated272 numbering link and unresolved source/placement questions.', '',
       'The initial builder, receipt and report remain historical evidence. Use the continuation amendment and before/after pack for the current corrections.']
(BASE/'review/dasam-akal-ustat-211-271-continuation-r1-disposition.md').write_text('\n'.join(md)+'\n')
print(json.dumps({'recordedAt':STAMP,'fullPagesActuallyInspected':len(pages),'changedBilingualPairs':45,'failedClaudeAttempts':2,'dispositionCount':len(dispositions),'amendment':str(dest)},ensure_ascii=False))
