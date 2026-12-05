"""Bounded post-review typography amendment; no teaching or source-reading change."""
from pathlib import Path
import copy
import hashlib
import json
import subprocess
from datetime import datetime, timezone

BASE = Path(__file__).resolve().parent.parent
ROOT = BASE.parents[3]
IDS = ['3XH', 'PHY', 'HS6']
EXPECTED_HS6 = '6e57d946377044468a72d23d268fd5f44e9cc2c5724a77a27d8ee9f63d49a395'
sha = lambda b: hashlib.sha256(b).hexdigest()
paths = {i: BASE / 'drafts' / 'dasam' / (i + '.json') for i in IDS}
before_bytes = {i: p.read_bytes() for i, p in paths.items()}
assert sha(before_bytes['HS6']) == EXPECTED_HS6, 'Unexpected input; do not replay on an amended draft'
before = json.loads(before_bytes['HS6'])
after = copy.deepcopy(before)
changes = []
replacements = {
    'sardara-24': [('final85', 'final 85'), ('full86', 'full 86'),
                   ('beginning89', 'beginning 89'), ('At86', 'At 86'), ('At88', 'At 88')],
    'sardara-25': [('beyond90', 'beyond 90')],
}
for index, source in enumerate(after['sources']):
    if source['id'] not in replacements:
        continue
    old = source['locator']
    new = old
    for old_token, new_token in replacements[source['id']]:
        assert new.count(old_token) == 1, (source['id'], old_token)
        new = new.replace(old_token, new_token)
    source['locator'] = new
    changes.append({'id': 'HS6', 'pointer': f'/sources/{index}/locator',
                    'sourceId': source['id'], 'before': old, 'after': new})
assert len(changes) == 2
assert before['original'] == after['original'] and before['identity'] == after['identity']
assert all(before[k] == after[k] for k in before if k != 'sources')
for old, new in zip(before['sources'], after['sources']):
    assert all(old[k] == new[k] for k in old if k != 'locator')
manuscript_path = BASE / 'review/dasam-akal-ustat-continuation.md'
old_manuscript = manuscript_path.read_bytes()
paths['HS6'].write_text(json.dumps(after, ensure_ascii=False, indent=2) + '\n')
subprocess.run(['node', str(BASE / 'research/render-akal-31-90-current.mjs')], cwd=ROOT, check=True)
for i in IDS:
    subprocess.run(['node', 'tools/full-granth-lesson-intake.mjs', 'validate', str(paths[i])], cwd=ROOT, check=True)
assert paths['3XH'].read_bytes() == before_bytes['3XH']
assert paths['PHY'].read_bytes() == before_bytes['PHY']
current_manuscript = manuscript_path.read_bytes()
record = {
    'schema': 'glp.post-model-review-typography-amendment.v1',
    'recordedAt': datetime.now(timezone.utc).isoformat(timespec='milliseconds').replace('+00:00', 'Z'),
    'author': 'ChatGPT', 'cohort': 'akal-ustat-31-90',
    'basis': 'review/claude-akal-ustat-31-90-precision-findings.md, section 3 cosmetic spacing finding',
    'scope': 'Six missing spaces in two current source locators only. No teaching, original, source reading, inspection time, or gate changed.',
    'changes': changes,
    'canonicalOutputs': [{'id': i, 'path': f'drafts/dasam/{i}.json',
                          'beforeSha256': sha(before_bytes[i]), 'afterSha256': sha(paths[i].read_bytes())} for i in IDS],
    'manuscript': {'path': 'review/dasam-akal-ustat-continuation.md',
                   'beforeSha256': sha(old_manuscript), 'afterSha256': sha(current_manuscript),
                   'bytes': len(current_manuscript)},
    'parity': 'review/claude-akal-ustat-31-90-current-manuscript-parity.json',
    'historicalEvidencePreserved': True,
    'modelReviewOfThisAmendment': 'NOT_PERFORMED; cosmetic spacing only, explicitly requested by the preceding review.',
    'formalReview': {'independentEditorial': 'PENDING', 'qualifiedGurbani': 'PENDING', 'qualifiedPunjabi': 'PENDING'},
    'publicationAllowed': False,
}
out = BASE / 'review/claude-akal-ustat-31-90-post-review-spacing.json'
assert not out.exists(), 'Never rewrite historical amendment evidence'
out.write_text(json.dumps(record, ensure_ascii=False, indent=2) + '\n')
print(json.dumps({'amendment': str(out.relative_to(BASE)), 'fieldsChanged': len(changes),
                  'manuscript': record['manuscript']}, ensure_ascii=False))
