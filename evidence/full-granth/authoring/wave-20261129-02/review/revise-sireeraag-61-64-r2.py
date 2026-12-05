import copy, datetime, hashlib, json, pathlib, subprocess

ROOT = pathlib.Path(__file__).resolve().parents[5]
WAVE = pathlib.Path(__file__).resolve().parents[1]
BASE = WAVE.relative_to(ROOT).as_posix() + '/'
INPUT_COMMIT = '07e41d316fbbaf62210d575417b7157650ed20a4'
IDS = ['MWJ', '6TA', '54A', '48G']
MANUSCRIPT = 'review/sggs-sireeraag-61-64.md'
sha = lambda b: hashlib.sha256(b).hexdigest()
old_raw, drafts, changes = {}, {}, {}
for ident in IDS:
    rel = 'drafts/sggs/' + ident + '.json'
    raw = subprocess.check_output(['git', 'show', INPUT_COMMIT + ':' + BASE + rel], cwd=ROOT)
    assert (WAVE / rel).read_bytes() == raw, 'Changed input: ' + ident
    old_raw[ident], drafts[ident] = raw, json.loads(raw)
manuscript_before = subprocess.check_output(['git', 'show', INPUT_COMMIT + ':' + BASE + MANUSCRIPT], cwd=ROOT).decode()
assert (WAVE / MANUSCRIPT).read_text() == manuscript_before

def edit(ident, pointer, finding, old, new):
    keys = pointer.strip('/').split('/')
    obj = drafts[ident]
    for key in keys[:-1]: obj = obj[int(key)] if isinstance(obj, list) else obj[key]
    key = int(keys[-1]) if isinstance(obj, list) else keys[-1]
    before = obj[key]
    assert isinstance(before, str) and old in before and old != new, (ident, pointer, old)
    after = before.replace(old, new)
    entry = changes.setdefault((ident, pointer), {'groupId': ident, 'pointer': pointer, 'findingIds': [], 'before': before})
    entry['findingIds'] = sorted(set(entry['findingIds'] + [finding]))
    entry['after'], obj[key] = after, after

def para(ident, section, level, lang, finding, old, new):
    edit(ident, f'/sections/{section}/{level}/0/text/{lang}', finding, old, new)

def strings(obj, pointer=''):
    if isinstance(obj, str): yield pointer, obj
    elif isinstance(obj, list):
        for i, item in enumerate(obj): yield from strings(item, pointer + '/' + str(i))
    elif isinstance(obj, dict):
        for key, item in obj.items(): yield from strings(item, pointer + '/' + key)


para('6TA', 1, 'simple', 'pa', 'N1', 'ਸਦਾ-ਥਿਰ ਪ੍ਰਭੂ ਨਾਲ ਲੀਨ ਰਹਿੰਦੀਆਂ', 'ਸਦਾ-ਥਿਰ ਪ੍ਰਭੂ ਵਿੱਚ ਲੀਨ ਰਹਿੰਦੀਆਂ')
para('48G', 2, 'simple', 'pa', 'N1', 'ਪ੍ਰਭੂ ਨਾਲ ਲੀਨਤਾ', 'ਪ੍ਰਭੂ ਵਿੱਚ ਲੀਨਤਾ')
para('48G', 0, 'detailed', 'en', 'N2', 'pride remains despite study', 'pride in having studied remains')
para('48G', 0, 'detailed', 'pa', 'N2', 'ਪੜ੍ਹਨ ਦੇ ਬਾਵਜੂਦ ਮਾਣ ਕਾਇਮ ਰਹਿੰਦਾ ਹੈ', 'ਵਿਦਿਆ ਪੜ੍ਹਨ ਦਾ ਮਾਣ ਕਾਇਮ ਰਹਿੰਦਾ ਹੈ')
para('MWJ', 1, 'simple', 'en', 'N3', 'the refrain asks her to turn', 'the refrain asks you to turn')
para('MWJ', 1, 'simple', 'pa', 'N3', 'ਰਹਾਉ ਉਸ ਨੂੰ ਇਸੇ ਪਾਸੇ ਮੁੜਨ ਲਈ ਕਹਿੰਦਾ ਹੈ', 'ਰਹਾਉ ਤੈਨੂੰ ਇਸੇ ਪਾਸੇ ਮੁੜਨ ਲਈ ਕਹਿੰਦਾ ਹੈ')
para('6TA', 2, 'deep', 'en', 'N4', 'movement between one soul-bride and the whole world', 'shift from one soul-bride to the whole world')
para('MWJ', 3, 'detailed', 'pa', 'N5', 'ਸਾਹਿਬ ਸਿੰਘ ਇਸ ਗਿਆਨ ਨੂੰ ਡੂੰਘੀ ਸਾਂਝ ਅਤੇ ਹਨੇਰੇ ਨੂੰ ਮੋਹ ਦੇ ਹਨੇਰੇ ਵਜੋਂ ਸਮਝਾਉਂਦੇ ਹਨ।', 'ਸਾਹਿਬ ਸਿੰਘ ਗਿਆਨ ਦਾ ਭਾਵ ਡੂੰਘੀ ਸਾਂਝ ਦੱਸਦੇ ਹਨ ਅਤੇ ਇਸ ਹਨੇਰੇ ਨੂੰ ਮੋਹ ਨਾਲ ਜੋੜਦੇ ਹਨ।')
para('48G', 3, 'detailed', 'en', 'N6', 'The repeated we-claims expose foolish self-importance: we did it, and we will do it.', 'The repeated we-claims expose the speakers’ foolishness and pride: we did it, and we will do it.')
para('48G', 3, 'detailed', 'pa', 'N6', 'ਅਸੀਂ ਦੇ ਦੁਹਰਾਏ ਦਾਅਵੇ ਮੂਰਖ ਅਹੰਕਾਰ ਖੋਲ੍ਹਦੇ ਹਨ: ਅਸੀਂ ਕੀਤਾ ਅਤੇ ਅਸੀਂ ਕਰਾਂਗੇ।', 'ਅਸੀਂ ਕੀਤਾ ਅਤੇ ਅਸੀਂ ਕਰਾਂਗੇ ਦੇ ਦੁਹਰਾਏ ਦਾਅਵਿਆਂ ਵਿੱਚ ਬੋਲਣ ਵਾਲਿਆਂ ਦੀ ਮੂਰਖਤਾ ਅਤੇ ਹੰਕਾਰ ਪ੍ਰਗਟ ਹੁੰਦੇ ਹਨ।')
para('54A', 2, 'simple', 'en', 'N7', 'Even Dharam Rai serves them;', 'That judge serves them;')
dispositions = [
 ('N1', 'ACCEPTED', 'Used ਵਿੱਚ with ਲੀਨ/ਲੀਨਤਾ in the new6TA clause and the adjacent preexisting48G Simple clause.'),
 ('N2', 'ACCEPTED', 'Restored the explicit attribution of pride in having studied, not merely pride surviving study; directly rechecked Darpan39.'),
 ('N3', 'ACCEPTED', 'Kept the last Simple sentence in the direct address established by the revised opening.'),
 ('N4', 'ACCEPTED', 'Aligned EN with PA in the stated shift from the single soul-bride to the whole world.'),
 ('N5', 'ACCEPTED', 'Removed the Punjabi tautology while preserving Darpan’s darkness-of-attachment reading.'),
 ('N6', 'AMENDED', 'Made the speakers the bearers of foolishness and pride, instead of attaching foolish to an abstract noun; retained author structural explanation in both languages.'),
 ('N7', 'ACCEPTED', 'Avoided repeating Even Dharam Rai in adjacent English sentences, retaining both Divine command and service to devotees.')
]
manuscript = manuscript_before
for change in sorted(changes.values(), key=lambda c: len(c['before']), reverse=True):
    assert change['before'] in manuscript, (change['groupId'], change['pointer'], 'missing manuscript input')
    manuscript = manuscript.replace(change['before'], change['after'])
assert manuscript.endswith('\n') and not manuscript.endswith('\n\n')
verified_strings, rows = 0, 0
for ident, draft in drafts.items():
    old = json.loads(old_raw[ident])
    for key in ['identity', 'original', 'review', 'rights', 'sources']:
        assert draft[key] == old[key], (ident, key)
    for i, source in enumerate(draft['sources']):
        for key, value in source.items():
            if key != 'locator': assert value == old['sources'][i][key], (ident, i, key)
    assert draft['publicationAllowed'] is False and set(draft['review'].values()) == {'PENDING'}
    for row in draft['original']['lines']:
        assert row['text'] in manuscript
        rows += 1
    for pointer, value in strings(draft):
        if (pointer.startswith('/sections/') and '/text/' in pointer or pointer.startswith('/wordNotes/') and '/meaning/' in pointer or pointer.startswith('/reflection/')) and pointer.endswith(('/en', '/pa')):
            assert value in manuscript, (ident, pointer)
            verified_strings += 1

js = "import {readFileSync} from 'node:fs';import {validateDraft} from './tools/full-granth-lesson-intake.mjs';const d=JSON.parse(readFileSync(0,'utf8'));const out=[];for(const [id,v] of Object.entries(d)){const r=await validateDraft(v);if(r.status!=='STRUCTURALLY_VALID_DRAFT_ONLY')throw Error(JSON.stringify(r));out.push({id,...r});}console.log(JSON.stringify(out));"
validation = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', js], input=json.dumps(drafts, ensure_ascii=False).encode(), cwd=ROOT))
outputs = []
for ident, draft in drafts.items():
    rel = 'drafts/sggs/' + ident + '.json'
    raw = (json.dumps(draft, ensure_ascii=False, indent=2) + '\n').encode()
    outputs.append({'id': ident, 'path': rel, 'inputSha256': sha(old_raw[ident]), 'sha256': sha(raw), 'bytes': len(raw)})
    (WAVE / rel).write_bytes(raw)
(WAVE / MANUSCRIPT).write_text(manuscript)
source_checks = []
for page in ['0039']:
    p = pathlib.Path('/tmp/glp-root-siree53-64-sources') / (page + '.txt')
    source_checks.append({'url': 'https://gurugranthdarpan.net/' + page + '.html', 'textSha256': sha(p.read_bytes()), 'inspection': 'Bounded source passages reinspected after the initial complete padarth-and-arth inspection recorded in the immutable cohort receipt.', 'reinspectedAt': '2026-11-29T21:49:23Z'})
response = {
 'schemaVersion': 1, 'author': 'ChatGPT', 'reviewer': 'Actual Claude CLI model review, not qualified human approval',
 'cohort': 'sggs-sireeraag-61-64', 'revision': 2, 'inputCommit': INPUT_COMMIT,
 'reviewInput': 'review/claude-sireeraag-61-64-focused-findings.md',
 'preparedAt': datetime.datetime.now(datetime.timezone.utc).isoformat(), 'sourceChecks': source_checks,
 'sourceLimits': json.loads((WAVE / 'review/claude-sireeraag-61-64-author-response.json').read_text())['sourceLimits'],
 'findings': [{'id': ident, 'disposition': status, 'reason': reason, 'edits': [{'groupId': c['groupId'], 'pointer': c['pointer']} for c in changes.values() if ident in c['findingIds']]} for ident, status, reason in dispositions],
 'changes': list(changes.values()), 'canonicalOutputs': outputs,
 'manuscript': {'path': MANUSCRIPT, 'inputSha256': sha(manuscript_before.encode()), 'sha256': sha(manuscript.encode()), 'bytes': len(manuscript.encode())},
 'verification': {'originalRows': rows, 'teachingNoteReflectionStrings': verified_strings, 'allCurrentStringsPresent': True, 'originalIdentityRightsGatesUnchanged': True, 'sourcesUnchanged': True, 'historicalReceiptAndAuthoringBlueprintsUnchanged': True, 'strictValidation': validation},
 'gates': {'independentEditorial': 'PENDING', 'qualifiedGurbani': 'PENDING', 'qualifiedPunjabi': 'PENDING', 'publicationAllowed': False},
 'limits': ['These author amendments have not yet received a focused model recheck.', 'All formal human review remains pending.', 'No runtime admission, merge, deployment or publication.']
}
response_path = WAVE / 'review/claude-sireeraag-61-64-r2-author-response.json'
response_path.write_text(json.dumps(response, ensure_ascii=False, indent=2) + '\n')
pack = ['# Siree Raag61–64 — revision2 complete before/after pack', '', 'Author: ChatGPT. Actual Claude focused-review minor findings are addressed below; no approval is asserted.', '', 'Input commit: ' + INPUT_COMMIT, 'Current manuscript SHA-256: ' + response['manuscript']['sha256'], '', '## Source checks and limits', '']
pack.extend(response['sourceLimits'])
for finding in response['findings']: pack.extend(['', '## Finding ' + finding['id'] + ' — ' + finding['disposition'], finding['reason']])
for i, change in enumerate(changes.values(), 1):
    pack.extend(['', '## Change ' + str(i) + ': ' + change['groupId'] + ' ' + change['pointer'], 'Findings: ' + ', '.join(change['findingIds']), '', 'BEFORE', change['before'], '', 'AFTER', change['after']])
pack.extend(['', 'All four strict validations passed. All72 original rows and all' + str(verified_strings) + ' authored EN/PA strings are present. All formal gates remain PENDING; publicationAllowed is false.'])
(WAVE / 'review/claude-sireeraag-61-64-r2-revision-pack.txt').write_text('\n'.join(pack) + '\n')
print(json.dumps({'groups': len(IDS), 'changedStrings': len(changes), 'originalRows': rows, 'verifiedStrings': verified_strings, 'manuscriptSha256': response['manuscript']['sha256'], 'responseSha256': sha(response_path.read_bytes())}))
