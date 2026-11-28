#!/usr/bin/env python3
"""Independent source/evidence checks for the frozen first 64 Farid drafts.

This checker was written from the review criteria before reading Claude's two
author-side checkers. It reads the optional pinned database in read-only mode,
never emits commentary text, and cannot modify or reseal scripture.
"""
import argparse
import difflib
import hashlib
import html
import json
from pathlib import Path
import re
import sqlite3
import unicodedata

ROOT = Path(__file__).resolve().parents[1]
SOURCE_SHA = '4141000d0d1b408d277163408d92fa88d530050ad5f89cc1ea1ad0330e01d643'
MANIFEST_SHA = 'f239e62d2e55fb54c060d827f3596b94ca85ccf3833fa4525315684788ac538c'
DB_SHA = '517890c7e7c2f3dcef7f21b51d074a581b8eded4ebe14c504b84ea075ff16aeb'
BATCHES = [
    ('001-016', 1, 16, 41, '640ecbe1fdfb480e4186b1c269f80a8955cb0931e27ccd555965abf76b380e1c'),
    ('017-032', 17, 32, 32, 'f9395ac59bbc5acdaa32c82fc71d3e1e94df26c3e63af2d9f8493db308d02fbd'),
    ('033-048', 33, 48, 32, '496ceb9cecf59f9169583858828c857e6a4503c7009dab4a0b94c4ea01c8c430'),
    ('049-064', 49, 64, 36, '3c3d8d12c688c44003aa0c7944b516723c3f0ef45e8d51fcadc19c3688fc16d7'),
]
ASSETS = ['PSST', 'NKFT', 'SBMS', 'DSSK']


def sha(data):
    return hashlib.sha256(data).hexdigest()


def read_json(name):
    return json.loads((ROOT / name).read_bytes())


def comparable_source(text):
    # Comparison only: selected Gurmukhi remains untouched.
    return ' '.join(unicodedata.normalize('NFC', re.sub(r'[.,;]', '', text)).split())


def words(text):
    plain = html.unescape(re.sub(r'<[^>]*>', ' ', text))
    normalized = unicodedata.normalize('NFC', plain).casefold()
    return ''.join(c if unicodedata.category(c)[0] in 'LMN' else ' ' for c in normalized).split()


def authored_fields(entry):
    for i, line in enumerate(entry['lines']):
        for key, value in line.items():
            yield f'lines.{i}.{key}', value
    for key, value in entry['simple'].items():
        yield f'simple.{key}', value
    for key, value in entry['study'].items():
        if key == 'words':
            for i, word in enumerate(value):
                for field in ['workingGloss', 'workingGlossPa']:
                    yield f'study.words.{i}.{field}', word[field]
        else:
            yield f'study.{key}', value


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--database', type=Path)
    parser.add_argument('--amended', action='store_true', help='Also screen explicitly amended prose')
    args = parser.parse_args()
    assert sha((ROOT / 'salok-farid/data/salok-farid.json').read_bytes()) == SOURCE_SHA
    assert sha((ROOT / 'salok-farid/data/library.json').read_bytes()) == MANIFEST_SHA
    source = read_json('salok-farid/data/salok-farid.json')
    assert len(source['units']) == 130
    assert sum(len(u['lines']) for u in source['units']) == 284
    assert all(u['authorId'] is None for u in source['units'])
    headings = [(source['units'][0], h) for h in source['preface']]
    headings += [(u, h) for u in source['units'] for h in u['metricalHeadings']]
    assert len(headings) == 13
    context = read_json('research/salok-farid/heading-context-drafts.json')
    assert context['sourcePack']['sha256'] == SOURCE_SHA
    assert len(context['headings']) == len({h['headingId'] for h in context['headings']}) == 13
    for unit, heading in headings:
        note = next(h for h in context['headings'] if h['headingId'] == heading['id'])
        assert note['unitId'] == unit['id'] and note['headingSha256'] == heading['sha256']
        assert sha(heading['text'].encode()) == heading['sha256']
        assert note['simpleEn'].strip() and re.search(r'[\u0a00-\u0a7f]', note['simplePa'])
    db = None
    if args.database:
        assert sha(args.database.read_bytes()) == DB_SHA, 'Unrecognized commentary database'
        db = sqlite3.connect(args.database.resolve().as_uri() + '?mode=ro', uri=True)
    report = {'schema': 'glp.farid.independent-input-check.v1', 'sourceSha256': SOURCE_SHA,
              'databaseSha256': DB_SHA if db else None, 'headings': 13, 'batches': [],
              'scope': 'Structural and bounded overlap checks, not an editorial or copyright verdict.'}
    for label, first, last, count, pin in BATCHES:
        file = f'research/salok-farid/teaching-{label}.json'
        assert sha((ROOT / file).read_bytes()) == pin
        draft = read_json(file)
        evidence = read_json(f'research/salok-farid/teaching-evidence-{label}.json')
        assert evidence['range'] == [first, last]
        assert evidence['teaching']['sha256'] == pin and evidence['sourcePack']['sha256'] == SOURCE_SHA
        assert evidence['commentaryWitness']['databaseSha256'] == DB_SHA
        assert evidence['humanReview'] == {'qualifiedSikhReview': False, 'punjabiLanguageReview': False, 'independentAiReview': 'PENDING_CHATGPT'}
        assert [e['ordinal'] for e in draft] == list(range(first, last + 1))
        assert len(evidence['lines']) == len({e['lineId'] for e in evidence['lines']}) == count
        mapped = {e['lineId']: e for e in evidence['lines']}
        if args.amended:
            ledger = read_json(f'research/salok-farid/editorial-amendments-{label}.json')
            assert ledger['inputSha256'] == pin
            for change in ledger['amendments']:
                current = next(e for e in draft if e['ordinal'] == change['ordinal'])
                keys = change['field'].split('.')
                for key in keys[:-1]:
                    current = current[int(key)] if isinstance(current, list) else current[key]
                key = int(keys[-1]) if isinstance(current, list) else keys[-1]
                assert current[key] == change['before']
                current[key] = change['after']
        result = {'range': [first, last], 'units': len(draft), 'lines': count, 'sourceMatches': 0,
                  'joinerOnlyDifferences': [], 'commentaryRecords': 0, 'maxSharedWords': 0, 'overlapFlags': []}
        actual = []
        for entry in draft:
            unit = source['units'][entry['ordinal'] - 1]
            assert len(entry['lines']) == len(unit['lines'])
            for field, value in authored_fields(entry):
                assert isinstance(value, str) and value.strip(), f'{entry["ordinal"]} {field}'
                assert '\ufffd' not in value
                if field.endswith(('Pa', '.pa')):
                    assert re.search(r'[\u0a00-\u0a7f]', value)
            for word in entry['study']['words']:
                assert any(word['gurmukhi'] in line['text'] for line in unit['lines'])
                assert word['status'] == 'WORKING_GLOSS_NOT_APPROVED'
            witnesses = {a: [] for a in ASSETS}
            for line in unit['lines']:
                actual.append(line['id'])
                row = mapped[line['id']]
                assert row['sourceSha256'] == line['sha256'] == sha(line['text'].encode())
                assert row['commentariesCompared'] == ASSETS
                if not db:
                    continue
                original = db.execute('select data from asset_lines where asset_id=? and line_id=?', ('SSA2', row['shabadosLineId'])).fetchall()
                assert len(original) == 1
                a, b = comparable_source(line['text']), comparable_source(original[0][0])
                if a == b:
                    result['sourceMatches'] += 1
                else:
                    assert a.replace('\u200d', '') == b.replace('\u200d', ''), line['id']
                    result['joinerOnlyDifferences'].append(line['id'])
                for asset in ASSETS:
                    texts = db.execute('select data from asset_lines where asset_id=? and line_id=?', (asset, row['shabadosLineId'])).fetchall()
                    assert texts and all(text[0].strip() for text in texts)
                    witnesses[asset].extend(text[0] for text in texts)
                    result['commentaryRecords'] += len(texts)
            if db:
                tokenized = {asset: words(' '.join(texts)) for asset, texts in witnesses.items()}
                for field, value in authored_fields(entry):
                    for asset, target in tokenized.items():
                        size = difflib.SequenceMatcher(None, words(value), target, autojunk=False).find_longest_match().size
                        result['maxSharedWords'] = max(result['maxSharedWords'], size)
                        if size >= 8:
                            result['overlapFlags'].append({'ordinal': entry['ordinal'], 'field': field, 'asset': asset, 'words': size})
        assert sorted(actual) == sorted(mapped)
        report['batches'].append(result)
    if db:
        db.close()
    failed = any(batch['overlapFlags'] for batch in report['batches'])
    report['status'] = 'REQUIRES_OVERLAP_REPAIR' if failed else 'PASS'
    report['prose'] = 'AMENDED' if args.amended else 'FROZEN_ORIGINAL'
    print(json.dumps(report, ensure_ascii=False, indent=2))
    raise SystemExit(1 if failed else 0)


if __name__ == '__main__':
    main()
