"""Validate and register bilingual, individually explained source lines."""
from pathlib import Path
from collections import Counter
from functools import lru_cache
import argparse
import copy
import datetime
import hashlib
import json
import re
import sqlite3
import subprocess

REPO = Path(__file__).resolve().parents[1]
ROOT = REPO / 'evidence/full-granth/line-study-20261205'
DATABASE_HASH = '517890c7e7c2f3dcef7f21b51d074a581b8eded4ebe14c504b84ea075ff16aeb'
FIELDS = ('meaning', 'language', 'study')
SOURCE_MANIFEST_HASHES = {'sggs': '04da157b5e7ba85ce0fe35aae983baba3284bc75990be374e556ab3c52da5def', 'dasam': '2ba6005655429eeb07b4477d4bf9a18b4f62e86224107d72793ec5f2bd441ad6'}
LABELS = {'NKFT': 'Faridkot Wala Teeka, Giani Badan Singh', 'PSST': 'Sri Guru Granth Darpan, Professor Sahib Singh', 'RSJD': 'Sri Dasam Granth, Rattan Singh Jaggi and Gursharan Kaur Jaggi'}
URLS = {'NKFT': 'https://www.ik13.com/PDFS/Fridkot_Wala_Teeka.pdf', 'PSST': 'https://www.gurugranthdarpan.net/', 'RSJD': 'https://www.gobindsadan.org/download/148/siri-dasam-granth/1363/dasam-granth-complete.pdf'}

def read(path):
    return json.loads(path.read_bytes())

def digest(data):
    return hashlib.sha256(data).hexdigest()

def encoded(data):
    return (json.dumps(data, ensure_ascii=False, indent=2) + '\n').encode()

def write(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    pending = path.with_suffix(path.suffix + '.part')
    pending.write_bytes(encoded(data))
    pending.replace(path)

@lru_cache(None)
def corpus(collection):
    assert collection in ('sggs', 'dasam'), 'Unknown collection'
    path = REPO / 'collections/source-data' / collection / 'manifest.json'
    value = read(path)
    sha = digest(path.read_bytes())
    assert sha == SOURCE_MANIFEST_HASHES[collection] and value['source']['databaseSha256'] == DATABASE_HASH
    return value, sha

@lru_cache(maxsize=32)
def chunk(collection, identifier):
    metadata = next(c for c in corpus(collection)[0]['chunks'] if c['id'] == identifier)
    path = REPO / 'collections/source-data' / collection / metadata['path']
    assert digest(path.read_bytes()) == metadata['sha256'], 'Changed original source chunk'
    return read(path)

def original(collection, identifier):
    manifest, manifest_hash = corpus(collection)
    unit = next(u for u in manifest['units'] if u['id'] == identifier)
    source = next(u for u in chunk(collection, unit['chunkId'])['units'] if u['id'] == identifier)
    return unit, source, manifest_hash

def bilingual(value):
    assert set(value) == {'en', 'pa'}, 'Both languages required'
    for lang, pattern in [('en', '[A-Za-z]'), ('pa', '[\u0a00-\u0a7f]')]:
        text = value[lang]
        assert isinstance(text, str) and re.search(pattern, text), 'Missing language text'
        assert '\ufffd' not in text, 'Damaged text'

def traditional_witness_status(row):
    supplementary = bool(row['sources'] or row.get('contextSources') or row.get('externalSourceIds'))
    return 'supplementary-only-taksal-pending' if supplementary else 'unlocated'

def traditional_notice(collection='dasam'):
    if collection == 'sggs':
        return {
            'en': 'Sahib Singh’s Darpan is the primary grammatical witness; Faridkot is a traditional comparator. Passage-specific comparison with authenticated Damdami Taksal teaching remains pending. The source notes identify what was actually consulted.',
            'pa': 'ਸਾਹਿਬ ਸਿੰਘ ਜੀ ਦਾ ਦਰਪਣ ਮੁੱਖ ਵਿਆਕਰਨਕ ਸਰੋਤ ਹੈ ਅਤੇ ਫ਼ਰੀਦਕੋਟੀ ਟੀਕਾ ਰਵਾਇਤੀ ਤੁਲਨਾ ਦਾ ਸਰੋਤ ਹੈ। ਪ੍ਰਮਾਣਿਤ ਪੰਕਤੀ-ਵਿਸ਼ੇਸ਼ ਦਮਦਮੀ ਟਕਸਾਲੀ ਵਿਆਖਿਆ ਨਾਲ ਤੁਲਨਾ ਅਜੇ ਬਾਕੀ ਹੈ। ਹਵਾਲੇ ਅਸਲ ਵਿਚ ਪੜ੍ਹੇ ਸਰੋਤਾਂ ਦੀ ਪਛਾਣ ਦਿੰਦੇ ਹਨ।'
        }
    return {
        'en': 'Damdami Taksal is the project’s primary traditional teaching framework. Passage-specific Taksal comparison is pending for these drafts. The named commentaries are supplementary witnesses.',
        'pa': 'ਇਸ ਪ੍ਰੋਜੈਕਟ ਦੀ ਰਵਾਇਤੀ ਸਿੱਖਿਆ ਦਾ ਮੁੱਖ ਆਧਾਰ ਦਮਦਮੀ ਟਕਸਾਲ ਹੈ। ਇਨ੍ਹਾਂ ਖਰੜਿਆਂ ਦੀ ਪੰਕਤੀ-ਵਿਸ਼ੇਸ਼ ਟਕਸਾਲੀ ਵਿਆਖਿਆ ਨਾਲ ਤੁਲਨਾ ਅਜੇ ਬਾਕੀ ਹੈ। ਦਿੱਤੇ ਟੀਕੇ ਸਹਾਇਕ ਸਰੋਤ ਹਨ।'
    }

def check_payload(payload):
    unit, source, manifest_hash = original(payload['collection'], payload['unitId'])
    bilingual(payload['title'])
    if 'sourceLimitations' in payload:
        bilingual(payload['sourceLimitations'])
    assert not payload.get('taksalVerified'), 'Passage-specific Taksal verification requires an admitted witness record'
    assert not payload.get('taksalWitnesses'), 'Taksal witness admission and claim locators require separate review'
    expected = [r['id'] for r in source['lines']]
    assert [r['lineId'] for r in payload['lines']] == expected, 'Every original row required exactly once in order'
    allowed = {'NKFT', 'PSST'} if payload['collection'] == 'sggs' else {'RSJD'}
    external = {v['id']: v for v in payload.get('externalSources', [])}
    for item in external.values():
        assert all(item.get(k) for k in ('id','label','url','locator','inspectedAt'))
        assert item['url'].startswith('https://')
    complete_explanations = {}
    source_text = {r['id']: r['text'] for r in source['lines']}
    for row in payload['lines']:
        assert not row.get('taksalVerified') and not row.get('taksalWitnesses'), 'Unadmitted Taksal verification'
        seen = set()
        for field in FIELDS:
            bilingual(row[field])
            for lang in ('en', 'pa'):
                text = row[field][lang]
                assert (lang, text) not in seen, 'Repeated explanation requires editorial correction'
                seen.add((lang, text))
        triplet = tuple(row[f][lang] for f in FIELDS for lang in ('en','pa'))
        previous = complete_explanations.get(triplet)
        assert previous is None or previous == source_text[row['lineId']], 'A complete explanation is repeated for a different original line'
        complete_explanations[triplet] = source_text[row['lineId']]
        assert set(row.get('externalSourceIds', [])) <= set(external), 'Unknown external source'
        assert len(row['sources']) == len(set(row['sources'])), 'Duplicate source'
        assert set(row['sources']) <= allowed, 'Unrecognized commentary'
    assert payload['questions'], 'Passage study questions required'
    for value in payload['questions'] + payload.get('openQuestions', []):
        bilingual(value)
    return unit, source, manifest_hash

@lru_cache(maxsize=3)
def asset_rows(db, asset):
    result = {}
    for line_id, typ, priority, data in db.execute('select line_id,type,priority,data from asset_lines where asset_id=? order by priority,type', (asset,)):
        if data:
            result.setdefault(line_id, []).append({'asset': asset, 'lineId': line_id, 'type': typ, 'priority': priority, 'sha256': digest(data.encode())})
    return result

def commentary(db, asset, line_id):
    return asset_rows(db, asset).get(line_id, [])

def inspect_sources(payload, db):
    records = []
    structural = []
    for row in payload['lines']:
        if not row['sources'] and not row.get('contextSources') and not row.get('externalSourceIds'):
            structural.append(row['lineId'])
        for context in row.get('contextSources', []):
            assert context['asset'] in LABELS
            refs = commentary(db, context['asset'], context['lineId'])
            assert refs, 'Contextual commentary missing'
            records.extend(dict(r, appliesTo=row['lineId'], use='CONTEXTUAL_COMMENTARY') for r in refs)
        for asset in row['sources']:
            references = commentary(db, asset, row['lineId'])
            assert references, f"No {asset} commentary at {row['lineId']}; inspect adjacent source and record the issue"
            records.extend(references)
    return records, structural

def render(draft):
    text = ['# ' + draft['title']['en'], draft['title']['pa'], 'Bilingual line-by-line study draft. Qualified Gurbani and Punjabi review pending.', '']
    text += list(traditional_notice(draft['collection']).values())
    if draft.get('sourceLimitations'):
        text += ['Source limits · ਸਰੋਤਾਂ ਦੀਆਂ ਹੱਦਾਂ', *draft['sourceLimitations'].values()]
    titles = {'meaning': 'Meaning · ਭਾਵ', 'language': 'Language and interpretation · ਸ਼ਬਦ ਤੇ ਵਿਆਖਿਆ', 'study': 'Close study · ਡੂੰਘੀ ਵਿਚਾਰ'}
    for source, row in zip(draft['original']['lines'], draft['lines']):
        text += ['## ' + source['text'], 'Source row ' + row['lineId']]
        for field in FIELDS:
            text += ['### ' + titles[field], row[field]['en'], row[field]['pa']]
        direct = [LABELS[s] for s in row['sources']]
        for key in row.get('externalSourceIds', []):
            ext = next(v for v in draft['externalSources'] if v['id']==key)
            direct.append(ext['label'] + ' · ' + ext['locator'])
        context = [LABELS[v['asset']] + ' (context row ' + v['lineId'] + ')' for v in row.get('contextSources', [])]
        text += ['Sources ' + ', '.join(direct + context) if direct or context else 'Original passage and immediate context. Commentary verification pending.']
    text += ['## Study questions · ਅਧਿਐਨ ਦੇ ਸਵਾਲ']
    for q in draft['questions']:
        text += [q['en'], q['pa']]
    if draft['openQuestions']:
        text += ['## Questions for editorial review · ਸਮੀਖਿਆ ਲਈ ਸਵਾਲ']
        for q in draft['openQuestions']:
            text += [q['en'], q['pa']]
    text += ['## References']
    for s in draft['sources']:
        text += [s['label'] + ' — ' + s['url']]
    return '\n\n'.join(text) + '\n'

def register(path, db, amendment):
    payload = read(path)
    pairs = [payload['title'], *payload['questions'], *payload.get('openQuestions', [])]
    if 'sourceLimitations' in payload:
        pairs.append(payload['sourceLimitations'])
    pairs += [row[field] for row in payload['lines'] for field in FIELDS]
    for pair in pairs:
        for lang in ('en','pa'):
            pair[lang] = pair[lang].strip()
    unit, source, manifest_hash = check_payload(payload)
    references, structural = inspect_sources(payload, db)
    used = sorted({s for r in payload['lines'] for s in r['sources']} | {v['asset'] for r in payload['lines'] for v in r.get('contextSources', [])})
    draft = dict(payload)
    draft.update(schema='glp.line-by-line-study.v1', original=source,
        identity={'collectionId': payload['collection'], 'unitId': unit['id'], 'unitSha256': unit['sha256'], 'manifestSha256': manifest_hash},
        sources=[{'id': a, 'label': LABELS[a], 'url': URLS[a], 'mediation': 'Aligned Shabad OS database commentary; original teaching authored from the inspected text.'} for a in used] + payload.get('externalSources', []),
        sourceInspection={'databaseSha256': DATABASE_HASH, 'rows': references, 'primaryOnlyRows': structural},
        status='LINE_BY_LINE_DRAFT_REVIEW_PENDING', publicationAllowed=False,
        review={'independentEditorial': 'PENDING', 'qualifiedGurbani': 'PENDING', 'qualifiedPunjabi': 'PENDING'},
        openQuestions=payload.get('openQuestions', []))
    target = ROOT / 'drafts' / payload['collection'] / (unit['id'] + '.json')
    markdown = ROOT / 'manuscripts' / payload['collection'] / (unit['id'] + '.md')
    if target.exists():
        prior = read(target)
        if prior == draft:
            assert markdown.read_text() == render(draft), 'Manuscript differs from registered draft'
            return False
        assert amendment, 'Existing study differs; review the amendment explicitly'
        assert prior['original'] == source
        history = ROOT / 'amendments' / payload['collection'] / unit['id'] / (digest(target.read_bytes()) + '.json')
        write(history, {'reason': amendment, 'previousDraft': prior, 'replacementSha256': digest(encoded(draft))})
    write(target, draft)
    markdown.parent.mkdir(parents=True, exist_ok=True)
    markdown.write_text(render(draft))
    return True

def audit(db):
    rows = []
    counts = {c: Counter() for c in ('sggs', 'dasam')}
    for path in sorted((ROOT / 'drafts').glob('*/*.json')):
        draft = read(path)
        unit, source, manifest_hash = check_payload(draft)
        assert draft['original'] == source, 'Original text changed'
        assert draft['identity'] == {'collectionId': draft['collection'], 'unitId': unit['id'], 'unitSha256': unit['sha256'], 'manifestSha256': manifest_hash}
        refs, structural = inspect_sources(draft, db)
        assert draft['sourceInspection'] == {'databaseSha256': DATABASE_HASH, 'rows': refs, 'primaryOnlyRows': structural}
        assert draft['publicationAllowed'] is False and set(draft['review'].values()) == {'PENDING'}
        markdown = ROOT / 'manuscripts' / draft['collection'] / (unit['id'] + '.md')
        assert markdown.read_text() == render(draft)
        counts[draft['collection']].update(groups=1, rows=len(draft['lines']), sourceReferencedRows=len(draft['lines'])-len(structural), primaryOnlyRows=len(structural))
        rows.append({'collection': draft['collection'], 'id': unit['id'], 'sectionId': unit['sectionId'], 'sectionOrder': unit['sectionOrder'], 'rows': len(draft['lines']), 'path': str(path.relative_to(ROOT)), 'sha256': digest(path.read_bytes()), 'manuscript': {'path': str(markdown.relative_to(ROOT)), 'sha256': digest(markdown.read_bytes())}})
    sg_evidence = []
    for item in rows:
        if item['collection'] != 'sggs':
            continue
        draft = read(ROOT / item['path'])
        for row in draft['lines']:
            refs = [r for r in draft['sourceInspection']['rows'] if r.get('appliesTo', r['lineId']) == row['lineId']]
            source_ids = sorted(set(row['sources']) | {r['asset'] for r in row.get('contextSources', [])})
            sg_evidence.append({
                'collection': 'sggs', 'unitId': item['id'], 'lineId': row['lineId'],
                'unitSha256': draft['identity']['unitSha256'],
                'sourceReferences': refs,
                'authorReportedSources': source_ids,
                'inspectionEvidence': 'Author source declarations and pinned aligned text digests; not independent approval.',
                'historicalInspectionTimestamp': None,
                'comparisonClassification': 'PENDING_CLAIM_BY_CLAIM_REVIEW',
                'taksalRoleState': 'not-yet-inspected',
                'taksalWitnesses': []
            })
    sg_counts = {
        'scope': 'Current registered SGGS line-study drafts',
        'registeredRows': len(sg_evidence),
        'darpanReferencedRows': sum('PSST' in r['authorReportedSources'] for r in sg_evidence),
        'faridkotReferencedRows': sum('NKFT' in r['authorReportedSources'] for r in sg_evidence),
        'bothCommentariesReferencedRows': sum({'PSST','NKFT'} <= set(r['authorReportedSources']) for r in sg_evidence),
        'passageSpecificTaksalAdmittedRows': 0,
        'completedClaimComparisonRows': None,
        'independentlyVerifiedInspectionRows': None,
        'ledger': 'sggs-source-comparisons.json'
    }
    write(ROOT / 'sggs-source-comparisons.json', {
        'schema': 'glp.sggs-source-comparison-register.v1',
        'basis': 'Source references and author-reported inspection only. Source retrieval and authorship declarations do not establish independent verification. Missing historical inspection times remain null; no timestamps have been invented. Claim classifications and scholarly review remain pending.',
        'coverage': sg_counts, 'rows': sg_evidence
    })
    witnesses = []
    for item in rows:
        if item['collection'] != 'dasam':
            continue
        draft = read(ROOT / item['path'])
        for row in draft['lines']:
            witnesses.append({
                'collection': 'dasam', 'unitId': item['id'], 'lineId': row['lineId'],
                'traditionalWitnessStatus': traditional_witness_status(row),
                'supplementarySourceIds': row['sources'],
                'contextSources': row.get('contextSources', []),
                'externalSourceIds': row.get('externalSourceIds', []),
                'passageSpecificTaksalWitnesses': [],
                'claimClassificationStatus': 'PENDING_CLAIM_BY_CLAIM_REVIEW'
            })
    witness_counts = Counter(w['traditionalWitnessStatus'] for w in witnesses)
    write(ROOT / 'dasam-traditional-witnesses.json', {
        'schema': 'glp.dasam-traditional-witnesses.v1',
        'basis': 'Current registered line-study drafts only. Existing source references are preserved. No passage-specific Taksal witness has yet been admitted into this layer.',
        'verifiedPassageSpecificRows': 0,
        'supplementaryOnlyTaksalPendingRows': witness_counts['supplementary-only-taksal-pending'],
        'unlocatedRows': witness_counts['unlocated'],
        'rows': witnesses
    })
    summary = []
    for c, count in counts.items():
        manifest, h = corpus(c)
        total = sum(u['lineCount'] for u in manifest['units'])
        summary.append({'collection': c, **{k: count[k] for k in ['groups','rows','sourceReferencedRows','primaryOnlyRows']}, 'totalGroups': len(manifest['units']), 'totalRows': total, 'rowDraftCoveragePercent': count['rows']/total*100, 'qualifiedApprovedRows': 0, 'sourceManifestSha256': h})
    result = {'schema': 'glp.line-by-line-coverage.v1', 'recordedAt': datetime.datetime.now(datetime.timezone.utc).isoformat(), 'status': 'LINE_BY_LINE_DRAFTS_REVIEW_PENDING', 'basis': 'Individually authored bilingual meaning, language notes and close study for each original source row. Headings and invocations count as original rows; primary-text-only source coverage is reported separately. Mechanical checks verify presence and provenance; editorial depth and correctness require reading.', 'byCollection': summary, 'units': rows}
    result['sggsSourceComparisonCoverage'] = sg_counts
    result['dasamTraditionalWitnessCoverage'] = {
        'scope': 'Currently registered Dasam line-study drafts',
        'registeredRows': len(witnesses), 'verifiedPassageSpecificRows': 0,
        'supplementaryOnlyTaksalPendingRows': witness_counts['supplementary-only-taksal-pending'],
        'unlocatedRows': witness_counts['unlocated'],
        'ledger': 'dasam-traditional-witnesses.json',
        'claimClassificationStatus': 'PENDING_CLAIM_BY_CLAIM_REVIEW'
    }
    write(ROOT / 'manifest.json', result)
    overview = ['# Line-by-line deep study', '', 'This manuscript develops an individual meaning, language explanation and close reading for every source line in English and Punjabi. Earlier passage-level drafts provide the starting library. Their completion percentage is tracked separately.', '', '| Granth | Lines drafted | Original rows | Draft coverage | Commentary-linked lines | Primary text only |', '| --- | ---: | ---: | ---: | ---: | ---: |']
    for item in summary:
        name = 'Sri Guru Granth Sahib Ji' if item['collection']=='sggs' else 'Sri Dasam Granth Sahib Ji'
        overview.append(f"| {name} | {item['rows']:,} | {item['totalRows']:,} | {item['rowDraftCoveragePercent']:.4f}% | {item['sourceReferencedRows']:,} | {item['primaryOnlyRows']:,} |")
    overview += ['', 'Coverage counts original rows, including headings and invocations. Every registered row has original English and Punjabi writing in all three fields. Commentary references identify the inspected edition, source row and text digest. Source comparisons, unresolved questions and amendments remain attached to the passage.', '', 'The validator checks identity, complete ordered coverage, both languages, repeated explanation text, commentary digests and Markdown parity. Editorial adequacy requires reading. Independent editorial, qualified Gurbani and qualified Punjabi review remain pending.', '', '## Read the manuscripts', '']
    overview += ['The [SGGS source-comparison register](sggs-source-comparisons.json) separates Darpan and Faridkot references from still-pending passage-specific Taksal comparison and claim-by-claim editorial classification. Earlier inspection timestamps have not been reconstructed. Reference counts are not independent verification counts.', '']
    overview += ['Damdami Taksal is the primary traditional framework for Dasam Granth teaching. No passage-specific Taksal witness has yet been admitted for the registered line studies. Supplementary commentary coverage is tracked separately in [the per-row witness ledger](dasam-traditional-witnesses.json). Detailed claim classification remains pending. These states do not change the original text or the already recorded source checks.', '']
    for item in rows:
        overview.append('- [' + item['collection'].upper() + ' ' + item['id'] + '](' + item['manuscript']['path'] + ') · ' + str(item['rows']) + ' lines')
    (ROOT/'README.md').write_text('\n'.join(overview)+'\n')
    print(json.dumps(summary, ensure_ascii=False), flush=True)
    return result

def regression_checks(sample):
    check_payload(sample)
    cases = []
    missing = copy.deepcopy(sample); missing['lines'].pop(); cases.append(missing)
    duplicate = copy.deepcopy(sample); duplicate['lines'].append(duplicate['lines'][0]); cases.append(duplicate)
    untranslated = copy.deepcopy(sample); untranslated['lines'][0]['study']['pa'] = ''; cases.append(untranslated)
    fake_source = copy.deepcopy(sample); fake_source['lines'][0]['sources'] = ['UNVERIFIED']; cases.append(fake_source)
    repeated = copy.deepcopy(sample); repeated['lines'][0]['study'] = repeated['lines'][0]['meaning']; cases.append(repeated)
    false_verification = copy.deepcopy(sample); false_verification['taksalVerified'] = True; cases.append(false_verification)
    false_row_verification = copy.deepcopy(sample); false_row_verification['lines'][0]['taksalVerified'] = True; cases.append(false_row_verification)
    for bad in cases:
        try:
            check_payload(bad)
        except AssertionError:
            continue
        raise AssertionError('Invalid line study was accepted')
    print('Seven malformed-manuscript and false-verification checks passed')

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('action', choices=['ingest', 'audit'])
    parser.add_argument('--database', required=True)
    parser.add_argument('--staging')
    parser.add_argument('--amend', default='')
    args = parser.parse_args()
    database = Path(args.database).resolve()
    assert digest(database.read_bytes()) == DATABASE_HASH, 'Wrong source database'
    db = sqlite3.connect('file:' + str(database) + '?mode=ro', uri=True)
    if args.action == 'ingest':
        candidates = sorted(Path(args.staging).glob('*.json'))
        if candidates:
            regression_checks(read(candidates[0]))
        failures = []
        for path in candidates:
            try:
                if register(path, db, args.amend):
                    print('Registered', path.name, flush=True)
            except (AssertionError, KeyError, ValueError, StopIteration) as error:
                failures.append((path.name, str(error)))
        if failures:
            print('Needs correction', json.dumps(failures, ensure_ascii=False), flush=True)
    audit(db)

if __name__ == '__main__':
    main()
