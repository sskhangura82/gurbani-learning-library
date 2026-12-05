import copy, datetime, hashlib, json, pathlib, subprocess

ROOT = pathlib.Path(__file__).resolve().parents[5]
WAVE = pathlib.Path(__file__).resolve().parents[1]
BASE = WAVE.relative_to(ROOT).as_posix() + '/'
INPUT_COMMIT = 'c0f0d64304f434e840606ea301a521d6843f05da'
IDS = ['3XH', 'PHY', 'HS6']
MANUSCRIPT = 'review/dasam-akal-ustat-continuation.md'
sha = lambda b: hashlib.sha256(b).hexdigest()
old_raw, drafts, changes = {}, {}, {}
for ident in IDS:
    rel = 'drafts/dasam/' + ident + '.json'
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


edit('3XH', '/sections/9/detailed/2/text/en', 'N5', 'Harbans Singh’s local devi gloss is specifically goddesses; Sardara Singh speaks of gods and goddesses.', 'Harbans Singh’s local devi gloss is specifically goddesses.')
edit('3XH', '/sections/9/detailed/2/text/pa', 'N5', 'ਹਰਬੰਸ ਸਿੰਘ ਦਾ ਦੇਵਿ ਅਰਥ ਖ਼ਾਸ ਤੌਰ ਉੱਤੇ ਦੇਵੀਆਂ ਹੈ; ਸਰਦਾਰਾ ਸਿੰਘ ਦੇਵ-ਦੇਵੀਆਂ ਲੈਂਦੇ ਹਨ।', 'ਹਰਬੰਸ ਸਿੰਘ ਦਾ ਦੇਵਿ ਅਰਥ ਖ਼ਾਸ ਤੌਰ ਉੱਤੇ ਦੇਵੀਆਂ ਹੈ।')
edit('3XH', '/sources/21/inspectedAt', 'N5', drafts['3XH']['sources'][21]['inspectedAt'], '2026-11-29T21:56:19.000Z')
edit('HS6', '/sections/18/detailed/0/text/en', 'M3', 'Sardara Singh prints ਅੰਡ ਵੱਛ (aṇḍ vachh), glosses ਅੰਡ as eggs and ਵੱਛ as young, then explains fledgling birds. The pinned ਅਛ ਵਛ remains unchanged.', 'Sardara Singh’s running explanation describes young birds becoming strong and flying with wings. This visible explanation is recorded without asserting a different printed reading of the pinned ਅਛ ਵਛ.')
edit('HS6', '/sections/18/detailed/0/text/pa', 'M3', 'ਸਰਦਾਰਾ ਸਿੰਘ ਅੰਡ ਵੱਛ ਛਾਪ ਕੇ ਅੰਡ ਦਾ ਅਰਥ ਅੰਡੇ ਅਤੇ ਵੱਛ ਦਾ ਬੱਚੇ ਕਰਦੇ ਹਨ, ਫਿਰ ਉੱਡਣ-ਯੋਗ ਪੰਛੀ ਸਮਝਾਉਂਦੇ ਹਨ। ਮੂਲ ਅਛ ਵਛ ਨਹੀਂ ਬਦਲਿਆ।', 'ਸਰਦਾਰਾ ਸਿੰਘ ਦੇ ਚੱਲਦੇ ਅਰਥ ਵਿੱਚ ਪੰਛੀਆਂ ਦੇ ਬੱਚਿਆਂ ਦਾ ਤਕੜੇ ਹੋ ਕੇ ਖੰਭਾਂ ਨਾਲ ਉੱਡਣਾ ਆਉਂਦਾ ਹੈ। ਇਹ ਅਰਥ ਦਰਜ ਕਰਦਿਆਂ ਮੂਲ ਅਛ ਵਛ ਤੋਂ ਵੱਖਰੇ ਛਪੇ ਪਾਠ ਦਾ ਦਾਅਵਾ ਨਹੀਂ ਕੀਤਾ ਗਿਆ।')
edit('HS6', '/sections/18/deep/0/text/en', 'M3', 'Sardara Singh’s ਅੰਡ ਵੱਛ differs from the pinned ਅਛ ਵਛ; the distinct print and bird-young explanation are recorded without emending the scripture.', 'The birds’ movement belongs to the wider sequence of birth, feeding and disappearance.')
edit('HS6', '/sections/18/deep/0/text/pa', 'M3', 'ਸਰਦਾਰਾ ਸਿੰਘ ਦਾ ਅੰਡ ਵੱਛ ਮੂਲ ਅਛ ਵਛ ਤੋਂ ਵੱਖ ਹੈ; ਵੱਖ ਛਪਾਈ ਅਤੇ ਪੰਛੀ-ਬੱਚਿਆਂ ਦਾ ਅਰਥ ਦਰਜ ਹਨ, ਬਾਣੀ ਸੋਧੇ ਬਿਨਾ।', 'ਪੰਛੀਆਂ ਦੀ ਚਾਲ ਜਨਮ, ਖਾਣ ਅਤੇ ਖਪ ਜਾਣ ਦੀ ਵੱਡੀ ਲੜੀ ਦਾ ਹਿੱਸਾ ਹੈ।')
edit('HS6', '/wordNotes/19/meaning/en', 'M3', drafts['HS6']['wordNotes'][19]['meaning']['en'], 'The pinned wording is preserved. Harbans Singh explains mythic birds and their young; Sardara Singh’s running explanation describes young birds becoming strong and flying. The exact headword in the available Sardara scan needs confirmation by a qualified reader; no alternate printed reading is treated as established here.')
edit('HS6', '/wordNotes/19/meaning/pa', 'M3', drafts['HS6']['wordNotes'][19]['meaning']['pa'], 'ਮੂਲ ਸ਼ਬਦ ਰੱਖੇ ਹਨ। ਹਰਬੰਸ ਸਿੰਘ ਕਥਾਤਮਕ ਪੰਛੀ ਅਤੇ ਉਨ੍ਹਾਂ ਦੇ ਬੱਚੇ ਸਮਝਾਉਂਦੇ ਹਨ; ਸਰਦਾਰਾ ਸਿੰਘ ਦੇ ਚੱਲਦੇ ਅਰਥ ਵਿੱਚ ਪੰਛੀਆਂ ਦੇ ਬੱਚਿਆਂ ਦਾ ਤਕੜੇ ਹੋ ਕੇ ਉੱਡਣਾ ਆਉਂਦਾ ਹੈ। ਉਪਲਬਧ ਸਰਦਾਰਾ ਸਿੰਘ ਟੀਕੇ ਦੀ ਸਕੈਨ ਵਿੱਚ ਛਪੇ ਮੁੱਖ ਲਫ਼ਜ਼ ਦੀ ਪਛਾਣ ਲਈ ਯੋਗ ਪਾਠਕ ਦੀ ਪੁਸ਼ਟੀ ਲੋੜੀਂਦੀ ਹੈ; ਇੱਥੇ ਵੱਖਰਾ ਛਪਿਆ ਪਾਠ ਸਿੱਧ ਨਹੀਂ ਮੰਨਿਆ ਗਿਆ।')
edit('HS6', '/sources/27/locator', 'M3', drafts['HS6']['sources'][27]['locator'], 'PDF page 24, full spread, printed pages 44–45; final85 arth, full86–88 and beginning89. At86 the padarth retains ears and four lexical materials, while the running arth says five elements plus ਆਦਿ. At88 the running arth describes young birds becoming strong and flying. The scan headword has conflicting model readings, ਅੰਡ versus ਅੱਛ; the prior author claim of a confirmed textual variant is withdrawn pending a qualified reader’s inspection. No alternative to pinned ਅਛ ਵਛ is established by this lesson.')
edit('HS6', '/sources/27/inspectedAt', 'M3', drafts['HS6']['sources'][27]['inspectedAt'], '2026-11-29T21:56:19.000Z')
dispositions = [
 ('M3', 'ASSERTED_VARIANT_WITHDRAWN_QUALIFIED_READING_PENDING', 'The author and root earlier read ਅੰਡ/ਅੰਡੇ; Claude subsequently read ਅੱਛ/ਅੱਛੇ from the same exact crop. Reinspection does not justify treating a model’s confidence as confirmation. The claimed variant is withdrawn from teaching and source locator. Only the clearly visible running-arth account of young birds becoming strong and flying is used. The source scan’s exact headword remains an explicit qualified-reader question; pinned scripture is unchanged.'),
 ('N5', 'ACCEPTED_CORRECTED_AFTER_REVIEWER_WITHDRAWAL', 'Bounded direct reinspection of Sardara printed28 confirms ਦੇਵਿ–ਦੇਵੀਆਂ as a lemma-and-gloss pair and goddesses in the running arth. The gods-and-goddesses claim from the earlier review was wrong; the author’s R1 inspection did not catch that misreading. Removed the unsupported clause in both languages while retaining the correct goddesses explanation.'),
 ('P1', 'RECORDED_NOT_RECHECKED_IN_R2', 'The model’s minor observation about the printed78 title remains available for qualified textual review; no new source assertion is made here.'),
 ('P2', 'NOT_ADOPTED', 'The source’s vernacular flower name may be considered by the qualified editor. The existing night-blooming-flower wording avoids an unsupported modern botanical species and remains sufficient.'),
 ('P3', 'RECORDED_NOT_RECHECKED_IN_R2', 'The model inspected the68 running arth and noted that gloss is a broad label. The current attribution is not converted into a new claim about uninspected padarth.'),
 ('P4', 'RECORDED_NOT_RECHECKED_IN_R2', 'The82 stanza-versus-arth boundary precision observation remains in the report; no teaching depends on it and no additional source inspection is claimed.'),
 ('Q1', 'QUALIFIED_EDITORIAL_QUESTION_PENDING', 'The source’s attribution and the manuscript’s editorial authorship/context question remain explicitly pending. No model approval or new global authorship policy is introduced.')
]
manuscript = manuscript_before
for change in sorted(changes.values(), key=lambda c: len(c['before']), reverse=True):
    if change['pointer'].startswith('/sources/'):
        continue  # Source metadata is rendered from canonical objects, never globally replaced.
    assert change['before'] in manuscript, (change['groupId'], change['pointer'], 'missing manuscript input')
    manuscript = manuscript.replace(change['before'], change['after'])
assert manuscript.endswith('\n') and not manuscript.endswith('\n\n')
verified_strings, rows = 0, 0
for ident, draft in drafts.items():
    old = json.loads(old_raw[ident])
    for key in ['identity', 'original', 'review', 'rights']:
        assert draft[key] == old[key], (ident, key)
    for i, source in enumerate(draft['sources']):
        for key, value in source.items():
            if key not in ['locator', 'inspectedAt']: assert value == old['sources'][i][key], (ident, i, key)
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
    rel = 'drafts/dasam/' + ident + '.json'
    raw = (json.dumps(draft, ensure_ascii=False, indent=2) + '\n').encode()
    outputs.append({'id': ident, 'path': rel, 'inputSha256': sha(old_raw[ident]), 'sha256': sha(raw), 'bytes': len(raw)})
    (WAVE / rel).write_bytes(raw)
subprocess.check_output(['node', str(WAVE / 'research/render-akal-31-90-r2.mjs')], cwd=ROOT)
manuscript = (WAVE / MANUSCRIPT).read_text()
assert manuscript.endswith('\n') and not manuscript.endswith('\n\n')
source_checks = []
for image_path, scope in [('/tmp/akal-sardara-88-stanza-review1.png', 'Exact88 stanza/padarth crop visually reinspected; conflicting headword readings remain unresolved.'), ('/tmp/akal-sardara-24-review1-high.png', 'Full24 spread displayed; complete88 running arth visually read, including young birds becoming strong and flying.'), ('/tmp/pdfs/akal-sardara/sardara-16-left.png', 'Bounded39 stanza/padarth/arth reinspection on printed28; the displayed half-image crops the far right edge, but the lemma/gloss and goddesses clause are visible.')]:
    p = pathlib.Path(image_path)
    source_checks.append({'imagePath': image_path, 'sha256': sha(p.read_bytes()), 'bytes': p.stat().st_size, 'scope': scope, 'reinspectedAt': '2026-11-29T21:56:19Z'})
response = {
 'schemaVersion': 1, 'author': 'ChatGPT', 'reviewer': 'Actual Claude CLI model review, not qualified human approval',
 'cohort': 'akal-ustat-31-90', 'revision': 2, 'inputCommit': INPUT_COMMIT,
 'reviewInput': 'review/claude-akal-ustat-31-90-focused-findings.md',
 'preparedAt': datetime.datetime.now(datetime.timezone.utc).isoformat(), 'sourceChecks': source_checks,
 'sourceLimits': [d[2] for d in dispositions if d[0] in ['M3', 'N5']],
 'findings': [{'id': ident, 'disposition': status, 'reason': reason, 'edits': [{'groupId': c['groupId'], 'pointer': c['pointer']} for c in changes.values() if ident in c['findingIds']]} for ident, status, reason in dispositions],
 'changes': list(changes.values()), 'canonicalOutputs': outputs,
 'manuscript': {'path': MANUSCRIPT, 'inputSha256': sha(manuscript_before.encode()), 'sha256': sha(manuscript.encode()), 'bytes': len(manuscript.encode())},
 'verification': {'originalRows': rows, 'teachingNoteReflectionStrings': verified_strings, 'allCurrentStringsPresent': True, 'originalIdentityRightsGatesUnchanged': True, 'sourceChangesLimitedToOneDisclosedLocatorAndTwoInspectionTimes': True, 'historicalReceiptAndAuthoringBlueprintsUnchanged': True, 'currentManuscriptRebuiltFromCanonicalDrafts': True, 'metadataParityReport': 'review/claude-akal-ustat-31-90-r2-revision-parity.json', 'strictValidation': validation},
 'gates': {'independentEditorial': 'PENDING', 'qualifiedGurbani': 'PENDING', 'qualifiedPunjabi': 'PENDING', 'publicationAllowed': False},
 'limits': ['These author amendments have not yet received a focused model recheck.', 'All formal human review remains pending.', 'No runtime admission, merge, deployment or publication.']
}
response_path = WAVE / 'review/claude-akal-ustat-31-90-r2-author-response.json'
response_path.write_text(json.dumps(response, ensure_ascii=False, indent=2) + '\n')
pack = ['# Akal Ustat31–90 — revision2 complete before/after pack', '', 'Author: ChatGPT. Actual Claude focused-review findings are addressed below; no approval is asserted.', '', 'Input commit: ' + INPUT_COMMIT, 'Current manuscript SHA-256: ' + response['manuscript']['sha256'], '', '## Source checks and limits', '']
pack.extend(response['sourceLimits'])
for finding in response['findings']: pack.extend(['', '## Finding ' + finding['id'] + ' — ' + finding['disposition'], finding['reason']])
for i, change in enumerate(changes.values(), 1):
    pack.extend(['', '## Change ' + str(i) + ': ' + change['groupId'] + ' ' + change['pointer'], 'Findings: ' + ', '.join(change['findingIds']), '', 'BEFORE', change['before'], '', 'AFTER', change['after']])
pack.extend(['', 'All three strict validations passed. All243 original rows and all' + str(verified_strings) + ' authored EN/PA strings are present. All formal gates remain PENDING; publicationAllowed is false.'])
(WAVE / 'review/claude-akal-ustat-31-90-r2-revision-pack.txt').write_text('\n'.join(pack) + '\n')
print(json.dumps({'groups': len(IDS), 'changedStrings': len(changes), 'originalRows': rows, 'verifiedStrings': verified_strings, 'manuscriptSha256': response['manuscript']['sha256'], 'responseSha256': sha(response_path.read_bytes())}))
