"""Freeze the first complete 211–271/closing-lines submission without replacement."""
import hashlib
import json
import runpy
from datetime import datetime, timezone
from pathlib import Path

BASE = Path(__file__).resolve().parents[1]
ROOT = BASE.parents[3]
AUTHOR = runpy.run_path(str(BASE / 'research/author-akal-211-271.py'))
CHECK = json.loads((BASE / 'research/dasam-akal-ustat-211-271-research-checkpoint.json').read_text())
VALIDATION = json.loads((BASE / 'review/dasam-akal-ustat-211-271-validation.json').read_text())
PARITY = json.loads((BASE / 'review/dasam-akal-ustat-211-271-manuscript-parity.json').read_text())
MJV_SOURCE = json.loads((BASE / 'research/dasam-akal-mjv-source-receipt.json').read_text())
MJV_CORRECTION = json.loads((BASE / 'review/dasam-akal-mjv-source-detail-correction.json').read_text())
OUT = BASE / 'research/dasam-akal-ustat-211-271-receipt.json'
assert not OUT.exists(), 'The first complete submission receipt must not be overwritten.'


def artifact(path):
    raw = (BASE / path).read_bytes()
    return {'path': path, 'bytes': len(raw), 'sha256': hashlib.sha256(raw).hexdigest()}


def printed_mapping(source, pages):
    return [{'pdfPage': p, 'printedPages': [p - 5] if source == 'harbans' else AUTHOR['S_PRINTED'][p]}
            for p in pages]


H = {**AUTHOR['PAGES'], 267: [237, 238], 268: [238], 269: [238, 239],
     270: [239], 271: [239, 240]}
S = {**AUTHOR['S_PAGES'], 267: [53], 268: [53], 269: [53, 54], 270: [54], 271: [54]}
HEAD = {'QJ3': (195, 42), 'GT0': (213, 43), 'YWE': (217, 45),
        'SN9': (225, 49), 'MJV': (237, 53)}
batches = json.loads((ROOT / 'content-intake/full-granth/batches.json').read_text())['batches']
scope = [(g[0], g[1], g[2]) for g in AUTHOR['GROUPS']] + [('MJV', 267, 271)]
groups = []
for uid, first, last in scope:
    draft = json.loads((BASE / f'drafts/dasam/{uid}.json').read_text())
    validation = next(v for v in VALIDATION['results'] if v['identity']['unitId'] == uid)
    template = next(t for t in CHECK['templates'] if t['id'] == uid)
    template_raw = Path(template['path']).read_bytes()
    assert hashlib.sha256(template_raw).hexdigest() == template['rawSha256']
    template_data = json.loads(template_raw)
    assert draft['identity'] == template_data['identity'] and draft['original'] == template_data['original']
    draft_artifact = artifact(f'drafts/dasam/{uid}.json')
    assert draft_artifact['sha256'] == validation['rawSha256']
    if uid == 'MJV':
        assert draft_artifact['sha256'] == 'a6adda8e5b989b3120904783d745ae6b3fc9fe6576e3932871f658da3b9841fc'
        assert draft_artifact['sha256'] == MJV_CORRECTION['draft']['sha256']
    batch = next(b for b in batches if b['collectionId'] == 'dasam' and uid in b['groupIds'])
    mapping = []
    for n in range(first, last + 1):
        rows = draft['original']['lines'][1 + (n - first) * 4:1 + (n - first + 1) * 4]
        mapping.append({
            'cumulativeChhand': n, 'lineIds': [r['id'] for r in rows],
            'harbansLocalVersePages': H[n], 'harbansPrintedPageMap': printed_mapping('harbans', H[n]),
            'sardaraLocalPages': S[n], 'sardaraPrintedPageMap': printed_mapping('sardara', S[n]),
            'sardaraProvidesLocalArth': n > 230,
            'sardaraPlacementReservationPage': 42 if n <= 230 else None,
        })
    head_h, head_s = HEAD[uid]
    item = {
        'unitId': uid, 'batchId': batch['id'], 'sectionOrder': draft['original']['sectionOrder'],
        'cumulativeChhands': [first, last], 'sourceRows': len(draft['original']['lines']),
        'headingRowId': draft['original']['lines'][0]['id'],
        'headingSourcePages': {'harbans': [head_h], 'sardara': [head_s]},
        'identity': draft['identity'], 'inputTemplateRawSha256': validation['inputTemplateRawSha256'],
        'canonicalDraftSha256': validation['draftSha256'], 'draft': draft_artifact,
        'authorDeclaration': draft['author'],
        'authorshipLane': 'ChatGPT /root; corrected MJV included unchanged' if uid == 'MJV' else 'ChatGPT /root/akal_next_author',
        'sections': len(draft['sections']), 'bilingualTeachingParagraphs': validation['bilingualParagraphs'],
        'wordNotes': len(draft['wordNotes']), 'completeAllRowsBothLanguagesAllThreeDepths': True,
        'perChhandSourceMapping': mapping, 'review': draft['review'],
    }
    if uid == 'MJV':
        item['closingRows'] = [
            {'kind': 'UNNUMBERED_COUPLET', 'lineIds': ['YNC3', 'SN9S'],
             'harbansLocalPages': [240], 'sardaraLocalPages': [54],
             'note': 'Pinned and Harbans witnesses leave this pair unnumbered; Sardara prints 272. No counter is added to the original.'},
            {'kind': 'COLOPHON', 'lineIds': ['W5DS'], 'harbansLocalPages': [240], 'sardaraLocalPages': [],
             'note': 'Harbans prints the colophon; Sardara PDF 54 does not. Harbans reports an SGPC edition omission, but that third edition was not inspected.'},
        ]
    covered = [draft['original']['lines'][0]['id']] + [i for m in mapping for i in m['lineIds']]
    if uid == 'MJV':
        covered += ['YNC3', 'SN9S', 'W5DS']
    assert covered == [r['id'] for r in draft['original']['lines']]
    assert draft['review'] == {'independentEditorial': 'PENDING', 'qualifiedGurbani': 'PENDING', 'qualifiedPunjabi': 'PENDING'}
    assert draft['publicationAllowed'] is False
    groups.append(item)

sources = []
for short, label, url, total in [
    ('harbans', 'Giani Harbans Singh — Akal Ustat Darshan', AUTHOR['HURL'], 241),
    ('sardara', 'Sardara Singh — Akal Ustat Steek', AUTHOR['SURL'], 54),
]:
    pdf = next(p for p in CHECK['sourcePDFs'] if p['source'] == short)
    raw = Path(pdf['path']).read_bytes()
    assert hashlib.sha256(raw).hexdigest() == pdf['sha256']
    images = [i for i in CHECK['sourceImages'] if i['source'] == short]
    for image in images:
        image_raw = Path(image['path']).read_bytes()
        assert len(image_raw) == image['bytes'] and hashlib.sha256(image_raw).hexdigest() == image['sha256']
    sources.append({**pdf, 'label': label, 'url': url, 'bytes': len(raw), 'totalPDFPages': total,
                    'inspectionAuthor': 'ChatGPT /root/akal_next_author',
                    'inspectionCompletedAt': CHECK['inspectionCompletedAt'],
                    'method': CHECK['readingMethod'], 'imageEvidence': images})
for image in MJV_SOURCE['images']:
    image_raw = Path(image['localImagePath']).read_bytes()
    assert len(image_raw) == image['imageBytes'] and hashlib.sha256(image_raw).hexdigest() == image['imageSha256']

assert VALIDATION['status'] == 'ALL_FIVE_STRUCTURALLY_VALID_DRAFT_ONLY'
assert PARITY['status'] == 'EXACT_CURRENT_DRAFT_TEXT_PARITY'
assert artifact(PARITY['path'])['sha256'] == PARITY['sha256']
assert sum(g['sourceRows'] for g in groups) == VALIDATION['totalSourceRows'] == PARITY['sourceRows'] == 252
assert sum(g['sections'] for g in groups) == PARITY['sections'] == 68
assert sum(g['bilingualTeachingParagraphs'] for g in groups) == PARITY['bilingualParagraphs'] == 266
assert sum(g['wordNotes'] for g in groups) == PARITY['wordNotes'] == 61

receipt = {
    'schema': 'glp.authoring.source-research-receipt.v1',
    'status': 'ORIGINAL_AUTHOR_DRAFTS_COMPLETE_READY_FOR_INDEPENDENT_CLAUDE_REVIEW',
    'recordedAt': datetime.now(timezone.utc).isoformat(timespec='milliseconds').replace('+00:00', 'Z'),
    'author': 'ChatGPT original English and Punjabi educational explanations; authoring split recorded per group',
    'scope': {
        'composition': 'Akal Ustat', 'title': 'Chhands 211–271 and closing lines',
        'providerSectionId': 'VN4R', 'sectionOrders': [22, 23, 24, 25, 26],
        'cumulativeChhands': [211, 271], 'numberedChhands': 61, 'unnumberedClosingRows': 2,
        'closingColophonRows': 1, 'headingRows': 5, 'completeProviderGroups': 5,
        'sourceRowsIncludingHeadingsAndClosingLines': 252, 'sections': 68,
        'bilingualTeachingParagraphs': 266, 'languageSpecificTeachingParagraphs': 532,
        'bilingualWordNotes': 61, 'bilingualReflections': 5,
        'languages': ['en', 'pa'], 'depths': ['simple', 'detailed', 'deep'],
    },
    'authorship': {
        'adaptedFromExistingCourseChhands': 0,
        'lanes': [
            {'author': 'ChatGPT /root/akal_next_author', 'unitIds': ['QJ3', 'GT0', 'YWE', 'SN9'],
             'numberedChhands': [211, 266], 'bilingualTeachingParagraphs': 236,
             'sourceInspectionCompletedAt': CHECK['inspectionCompletedAt']},
            {'author': 'ChatGPT /root', 'unitIds': ['MJV'], 'numberedChhands': [267, 271],
             'includesUnnumberedPairAndColophon': True, 'bilingualTeachingParagraphs': 30,
             'sourceInspectionCompletedAt': MJV_SOURCE['sourceInspectionCompletedAt'],
             'assembly': 'The corrected root-authored MJV canonical file is included unchanged.'},
        ],
        'method': 'Explicit original Simple, Detailed and Deep prose was written in both languages after reading the complete pinned passages and exact source pages. No copied modern translation, automatic three-depth filler or 3HO source is used. Assembly binds the written prose to verified source identities.',
        'depthContract': 'Simple explains the local passage; Detailed follows its clauses and row groups; Deep preserves named source alternatives, exact word-form differences and evidence limits. All five headings, the unnumbered pair and colophon are explained. Five educational reflections are explicitly separate from the original.',
    },
    'groups': groups,
    'batchCoverage': [
        {'batchId': b['id'],
         'assignedGroupsAuthoredAsPendingDrafts': [g['unitId'] for g in groups if g['batchId'] == b['id']],
         'otherInventoryGroupsOutsideThisCohort': [uid for uid in b['groupIds'] if uid not in [g['unitId'] for g in groups]]}
        for b in batches if b['id'] in {g['batchId'] for g in groups}
    ],
    'commentarySources': sources,
    'separateMJVAuthorshipAndInspection': {
        'originalSourceReceipt': MJV_SOURCE,
        'boundedCorrectionHistory': MJV_CORRECTION,
        'currentCanonicalDraft': artifact('drafts/dasam/MJV.json'),
        'historyRule': 'The original MJV builder and source receipt bind the earlier draft. The separate replay script and correction record change only two Deep 268 strings. This complete-cohort receipt binds the corrected current snapshot; it does not rewrite the earlier inspection or authorship history.',
    },
    'interpretiveAndTextualDecisions': [
        {'chhands': [211, 230], 'issue': 'Different source roles and disputed placement',
         'choice': 'Sardara PDF 42 expressly withholds local arth for 211–230 and reports a Chandi/placement discussion. It is a printed witness and placement note, not a second lexical explanation. Harbans supplies the local arth. Feminine martial imagery and Harbans’s stated One Formless power reading remain visible.'},
        {'chhands': [212, 214, 217, 218, 220, 221, 222, 226, 228, 230], 'issue': 'Exact local language and witness differences in the long Tribhangi sequence',
         'choice': 'Different padarth/running-arth senses and the pinned bhum akas, darhi pradante, repeated sumbh and priangi forms remain explicit. Unatannase is the elevated nose image, not destroying the proud. Harbans’s difficult tarak noun at 220 remains unresolved; no invented logical-debate gloss is supplied. Horse and Nipat details are not silently added to the pinned original.'},
        {'chhands': [231, 233, 234, 235, 237, 239, 240, 241, 242], 'issue': 'Subject, word-form and contextual differences in Padhri',
         'choice': 'The speaker alternatives, creatures-knowing-fear versus Divine-knowing-creatures, patr/leaves versus pitr/ancestors, local anas as imperishable, compressed karam/kaal relation, apal/apar and panihar water/servant remain attributed. A single dharam is not made an exclusive institutional claim.'},
        {'chhands': [243, 244, 245, 246, 247, 248, 250, 251, 252], 'issue': 'Distinct source glosses through the Savaiye',
         'choice': 'Kalke as deeds versus Kali, enemies versus sins, local Padmapati referents, consciousness/inertness, water spirits versus creatures, Lomash, with-you versus no-companion, and the matted/artificial hair alternatives remain explicit in both languages. The haircut/physical appearance is not treated as the lesson’s moral test.'},
        {'chhands': [253, 254, 255, 256, 257, 258, 259, 260, 261, 262, 263], 'issue': 'Geographical, theological and exact textual limits in Kabits',
         'choice': 'Machin’s Manchuria versus Burma/China-border readings are attributed, not asserted as verified modern geography. Poetic catalogues are not historical censuses. Pinned jantr versus printed jantu, bridhata versus bidhata, source omission of a half-line despite explanatory gloss, and the kubidhita/running-arth tension remain visible. Every pinned row is preserved.'},
        {'chhands': [264, 265, 266], 'issue': 'Light/flower similes and historically framed place-name commentary',
         'choice': 'Radiance and whiteness remain literary comparisons, not human rankings. Harbans’s Mahan Kosh identification is a mediated third-source report. Harbans’s two-faced conduct and Sardara’s complexion/place identification at durangi remain named alternatives; no ethnic stereotype or unverified modern location is adopted as fact.'},
        {'chhands': [267, 268, 269, 270, 271], 'issue': 'Root-authored closing stanzas and bounded 268 amendment',
         'choice': 'Bodiless/unsayable, vegetation/forest creatures and sky-earth/inhabitants alternatives remain explicit. The source-specific deities-impeller reading is not replaced by a generic arm-length gloss. Only the unsupported size contrast in two Deep 268 strings was corrected, as recorded separately.'},
        {'lineIds': ['YNC3', 'SN9S', 'W5DS'], 'issue': 'Unnumbered closing pair and colophon',
         'choice': 'Divine unseen pervasion and invisible karmic web remain distinct named readings. Sardara’s 272 counter is reported but not added. The colophon is fully explained; its absence in Sardara and Harbans’s mediated SGPC report are distinguished.'},
    ],
    'reviewPriorities': [
        'Read all 61 numbered stanzas, five headings, the two unnumbered closing rows and colophon; review all 252 rows at three depths in both languages.',
        'Check that Sardara is never represented as providing local arth for 211–230, and preserve feminine imagery and the attributed placement discussion.',
        'Give qualified lexical attention to the pinned/printed relations at 214, 217, 220, 221, 222, 231, 234, 240, 243, 247, 251, 258, 260 and 263.',
        'Verify local repeated-word meanings at their own source pages instead of transferring glosses across stanzas.',
        'Check named geographical alternatives, poetic catalogues and sensitive comparisons without converting commentarial conjectures into modern factual claims.',
        'Review corrected MJV in the bound current snapshot, and preserve its separate source-inspection and two-string correction history.',
        'Distinguish an actual Claude review from author checks, the bounded second ChatGPT reading and all pending qualified/editorial gates.',
    ],
    'sourceLimits': CHECK['sourceLimits'] + [
        'Harbans’s difficult tarak gloss at 220 remains unresolved after a closer image check; the manuscript explicitly avoids replacing it with an invented lexical claim.',
        'Reports of Mahan Kosh and other third-party witnesses inside either commentary are mediated. No independent inspection of those third-party works is claimed.',
        'All 59 complete images are covered by the child author’s declared reading. Root’s separate MJV declaration covers only its six named complete images; its later narrow crop is recorded as a crop, not as a new full-page reading.',
        'Hashes bind artifacts and declared inspection history. They do not independently establish interpretive accuracy.',
    ],
    'artifacts': {key: artifact(path) for key, path in {
        'manuscript': 'review/dasam-akal-ustat-211-271.md',
        'validation': 'review/dasam-akal-ustat-211-271-validation.json',
        'manuscriptParity': 'review/dasam-akal-ustat-211-271-manuscript-parity.json',
        'researchCheckpoint': 'research/dasam-akal-ustat-211-271-research-checkpoint.json',
        'authoringScript': 'research/author-akal-211-271.py',
        'renderer': 'research/render-akal-211-271.mjs',
        'validator': 'research/validate-akal-211-271.mjs',
        'receiptRecorder': 'research/record-akal-211-271.py',
        'mjvInitialAuthoringScript': 'research/author-akal-mjv.py',
        'mjvOriginalSourceReceipt': 'research/dasam-akal-mjv-source-receipt.json',
        'mjvBoundedCorrection': 'review/dasam-akal-mjv-source-detail-correction.json',
        'mjvCorrectionReplay': 'research/revise-akal-mjv-source-detail.py',
    }.items()},
    'verification': {
        'strictValidatorAllFivePassed': True, 'originalObjectAndIdentityEqualVerifiedTemplate': True,
        'manuscriptTextAndReferenceParity': PARITY, 'allReviewGates': 'PENDING',
        'independentClaudeReviewActuallyPerformed': False,
        'boundedSecondChatGPTReadingOfMJVPerformed': True,
        'publicationAllowed': False, 'missingAssignedRows': 0, 'missingAssignedGroups': [],
    },
    'boundaries': 'No runtime, catalog, original, inventory, earlier cohort or held KKH changes. No commit, approval or admission. Root owns cohort configuration and subsequent actual Claude review.',
    'limits': 'Complete author-draft coverage is not qualified publication readiness. Independent editorial, qualified Gurbani and qualified Punjabi review remain PENDING.',
}
OUT.write_text(json.dumps(receipt, ensure_ascii=False, indent=2) + '\n')
print(json.dumps({'path': str(OUT), 'bytes': OUT.stat().st_size,
                  'sha256': hashlib.sha256(OUT.read_bytes()).hexdigest(),
                  'manuscript': receipt['artifacts']['manuscript'], 'sourceImages': len(CHECK['sourceImages'])}))
