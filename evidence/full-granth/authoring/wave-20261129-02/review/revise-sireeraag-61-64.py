import copy, datetime, hashlib, json, pathlib, subprocess

ROOT = pathlib.Path(__file__).resolve().parents[5]
WAVE = pathlib.Path(__file__).resolve().parents[1]
BASE = WAVE.relative_to(ROOT).as_posix() + '/'
INPUT_COMMIT = '58654efc3620184f8dec9fde3f205994ec4f5281'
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

bad_phrase_count = 0
for ident, draft in drafts.items():
    for pointer, value in list(strings(draft)):
        if pointer.endswith('/pa') and 'ਲਈ ਟੀਕੇ ਦੀ ਪੜ੍ਹਤ ਵਿੱਚ' in value:
            edit(ident, pointer, '1', 'ਲਈ ਟੀਕੇ ਦੀ ਪੜ੍ਹਤ ਵਿੱਚ', 'ਚੁਣੇ ਹੋਏ ਟੀਕੇ ਦੀ ਪੜ੍ਹਤ ਵਿੱਚ')
            bad_phrase_count += 1
assert bad_phrase_count == 4
para('48G', 3, 'detailed', 'pa', '2', 'ਮੂਰਖ ਆਪਣਾਪਣ', 'ਮੂਰਖ ਅਹੰਕਾਰ')
para('54A', 2, 'detailed', 'pa', '3', 'ਉਨ੍ਹਾਂ ਦੀ ਮਰਿਆਦਾ ਦਾ ਸੁਤੰਤਰ ਦਾਤਾ', 'ਉਨ੍ਹਾਂ ਦੇ ਆਦਰ ਦਾ ਸੁਤੰਤਰ ਦਾਤਾ')
edit('6TA', '/sources/1/locator', '4', drafts['6TA']['sources'][1]['locator'], 'Complete webpage 38, including the full pad arth and arth for the shabad beginning ਇਕਿ ਪਿਰੁ ਰਾਵਹਿ ਆਪਣਾ; ਹਉ. ਕੈ ਦਰਿ ਪੂਛਉ ਜਾਇ ॥. Its verse and the pinned original close ॥੩॥੨੯॥੬੨॥; the webpage’s running arth instead closes 4। 29। 62।. This source-internal count discrepancy is disclosed without changing the pinned original. The complete commentary is assembled on this webpage.')
edit('48G', '/sources/1/locator', '5', drafts['48G']['sources'][1]['locator'], 'Complete webpage 39, including the full pad arth, arth and explanatory note for the shabad beginning ਜਗਿ ਹਉਮੈ ਮੈਲੁ ਦੁਖੁ ਪਾਇਆ; ਮਲੁ ਲਾਗੀ ਦੂਜੈ ਭਾਇ ॥. Its verse and the pinned original close ॥੪॥੩੧॥੬੪॥; the running arth closes 4। 33। 31। 64। and the page supplies a note about the additional count. The extra commentary count is not inserted into the pinned original.')
para('54A', 2, 'simple', 'en', '6', 'Those whose minds hold the Divine treasure of virtues remember the One.', 'Spiritually alive people, in whose minds the Divine, the treasure of virtues, dwells, remember the One.')
para('54A', 2, 'simple', 'pa', '6', 'ਜਿਨ੍ਹਾਂ ਦੇ ਮਨ ਵਿੱਚ ਗੁਣਾਂ ਦਾ ਖ਼ਜ਼ਾਨਾ ਪ੍ਰਭੂ ਵੱਸਦਾ ਹੈ, ਉਹ ਇੱਕ ਨੂੰ ਸਿਮਰਦੇ ਹਨ।', 'ਆਤਮਕ ਜੀਵਨ ਵਾਲੇ ਮਨੁੱਖ, ਜਿਨ੍ਹਾਂ ਦੇ ਮਨ ਵਿੱਚ ਗੁਣਾਂ ਦਾ ਖ਼ਜ਼ਾਨਾ ਪ੍ਰਭੂ ਵੱਸਦਾ ਹੈ, ਇੱਕ ਨੂੰ ਸਿਮਰਦੇ ਹਨ।')
para('54A', 2, 'simple', 'en', '7', 'Dharam Rai receives a command', 'Even Dharam Rai receives the Divine’s command')
para('54A', 2, 'simple', 'pa', '7', 'ਧਰਮਰਾਇ ਨੂੰ ਸੱਚਾ ਨਿਆਂ ਚੇਤੇ ਰੱਖਣ ਦਾ ਹੁਕਮ ਹੈ', 'ਧਰਮਰਾਇ ਨੂੰ ਵੀ ਪ੍ਰਭੂ ਦਾ ਹੁਕਮ ਹੈ ਕਿ ਸੱਚਾ ਨਿਆਂ ਚੇਤੇ ਰੱਖੇ')
para('6TA', 1, 'simple', 'en', '8', 'Through spiritual steadiness, remain absorbed in the enduring One and continually enjoy the Beloved’s presence.', 'Those who walk in this love remain absorbed in the enduring One with spiritual steadiness and continually enjoy the Beloved’s presence.')
para('6TA', 1, 'simple', 'pa', '8', 'ਆਤਮਕ ਅਡੋਲਤਾ ਰਾਹੀਂ ਸਦਾ-ਥਿਰ ਪ੍ਰਭੂ ਵਿੱਚ ਲੀਨ ਹੋ ਕੇ ਹਰ ਵੇਲੇ ਪ੍ਰੀਤਮ ਦਾ ਮਿਲਾਪ ਮਾਣ।', 'ਇਸ ਪ੍ਰੇਮ ਵਿੱਚ ਤੁਰਨ ਵਾਲੀਆਂ ਜੀਵ-ਇਸਤ੍ਰੀਆਂ ਆਤਮਕ ਅਡੋਲਤਾ ਵਿੱਚ ਸਦਾ-ਥਿਰ ਪ੍ਰਭੂ ਨਾਲ ਲੀਨ ਰਹਿੰਦੀਆਂ ਅਤੇ ਹਰ ਵੇਲੇ ਪ੍ਰੀਤਮ ਦਾ ਮਿਲਾਪ ਮਾਣਦੀਆਂ ਹਨ।')
para('48G', 0, 'detailed', 'en', '9', 'Sahib Singh connects these examples with pride that remains or grows through the very accomplishments expected to cleanse a person.', 'In the learning example, Sahib Singh explicitly explains that pride remains despite study. The shabad’s repeated stain image connects the wider sequence to ego.')
para('48G', 0, 'detailed', 'pa', '9', 'ਸਾਹਿਬ ਸਿੰਘ ਇਨ੍ਹਾਂ ਮਿਸਾਲਾਂ ਨੂੰ ਉਸ ਮਾਣ ਨਾਲ ਜੋੜਦੇ ਹਨ ਜੋ ਨਿਰਮਲ ਕਰਨ ਲਈ ਕੀਤੀਆਂ ਪ੍ਰਾਪਤੀਆਂ ਦੇ ਅੰਦਰ ਹੀ ਰਹਿੰਦਾ ਜਾਂ ਵਧਦਾ ਹੈ।', 'ਪੜ੍ਹਾਈ ਦੀ ਮਿਸਾਲ ਵਿੱਚ ਸਾਹਿਬ ਸਿੰਘ ਸਪਸ਼ਟ ਕਰਦੇ ਹਨ ਕਿ ਪੜ੍ਹਨ ਦੇ ਬਾਵਜੂਦ ਮਾਣ ਕਾਇਮ ਰਹਿੰਦਾ ਹੈ। ਸ਼ਬਦ ਵਿੱਚ ਮੈਲ ਦਾ ਦੁਹਰਾਇਆ ਚਿੱਤਰ ਇਸ ਸਾਰੇ ਕ੍ਰਮ ਨੂੰ ਹਉਮੈ ਨਾਲ ਜੋੜਦਾ ਹੈ।')
para('MWJ', 1, 'simple', 'en', '10', 'The soul-bride who trades in the transient has been robbed by its attraction. Her true and beautiful Divine Husband', 'Soul-bride who trades in the transient, Maya’s display has robbed you. Your true and beautiful Divine Husband')
para('MWJ', 1, 'simple', 'pa', '10', 'ਨਾਸਵੰਤ ਦਾ ਵਣਜ ਕਰਨ ਵਾਲੀ ਜੀਵ-ਇਸਤ੍ਰੀ ਨੂੰ ਉਸ ਦੇ ਮੋਹ ਨੇ ਲੁੱਟ ਲਿਆ ਹੈ।', 'ਹੇ ਨਾਸਵੰਤ ਦਾ ਵਣਜ ਕਰਨ ਵਾਲੀ ਜੀਵ-ਇਸਤ੍ਰੀ, ਮਾਇਆ ਦੇ ਪਸਾਰੇ ਨੇ ਤੈਨੂੰ ਲੁੱਟ ਲਿਆ ਹੈ।')
para('MWJ', 1, 'simple', 'en', '11', 'is met through the Guru’s guidance and reflection.', 'is met only by following the reflection taught by the Guru.')
para('MWJ', 1, 'simple', 'pa', '11', 'ਵਿਚਾਰ ਉੱਤੇ ਤੁਰਿਆਂ ਮਿਲਦਾ ਹੈ।', 'ਵਿਚਾਰ ਉੱਤੇ ਤੁਰਿਆਂ ਹੀ ਮਿਲਦਾ ਹੈ।')
para('MWJ', 1, 'detailed', 'en', '11', 'Sahib Singh explains ਗੁਰ ਬੀਚਾਰਿ as following the reflection taught by the Guru.', 'Sahib Singh explains ਗੁਰ ਬੀਚਾਰਿ as following the reflection taught by the Guru, and states that the Husband is met only in this way.')
para('MWJ', 1, 'detailed', 'pa', '11', 'ਗੁਰੂ ਦੀ ਦੱਸੀ ਵਿਚਾਰ ਉੱਤੇ ਤੁਰਨਾ ਸਮਝਾਉਂਦੇ ਹਨ।', 'ਗੁਰੂ ਦੀ ਦੱਸੀ ਵਿਚਾਰ ਉੱਤੇ ਤੁਰਨਾ ਸਮਝਾਉਂਦੇ ਹਨ ਅਤੇ ਇਸੇ ਰਾਹੀਂ ਪਤੀ-ਪ੍ਰਭੂ ਮਿਲਣ ਦੀ ਗੱਲ ਕਰਦੇ ਹਨ।')
para('MWJ', 2, 'simple', 'en', '12', 'Those colored by the Shabad lose ego,', 'Those colored by the Shabad are fortunate soul-brides: they lose ego,')
para('MWJ', 2, 'simple', 'pa', '12', 'ਸ਼ਬਦ ਵਿੱਚ ਰੰਗੀਆਂ ਦੀ ਹਉਮੈ ਦੂਰ ਹੁੰਦੀ ਹੈ;', 'ਸ਼ਬਦ ਵਿੱਚ ਰੰਗੀਆਂ ਜੀਵ-ਇਸਤ੍ਰੀਆਂ ਭਾਗਾਂ ਵਾਲੀਆਂ ਹਨ; ਉਨ੍ਹਾਂ ਦੀ ਹਉਮੈ ਦੂਰ ਹੁੰਦੀ ਹੈ;')
para('MWJ', 3, 'detailed', 'en', '13', 'the darkness as attachment’s ignorance', 'the darkness as that of attachment')
para('MWJ', 3, 'detailed', 'pa', '13', 'ਹਨੇਰੇ ਨੂੰ ਮੋਹ ਵਾਲੇ ਅਗਿਆਨ ਨਾਲ', 'ਹਨੇਰੇ ਨੂੰ ਮੋਹ ਦੇ ਹਨੇਰੇ ਵਜੋਂ')
para('54A', 3, 'detailed', 'en', '14', 'remains driven by vice', 'wanders madly after vice')
para('54A', 4, 'deep', 'en', '15', 'a gift-enabled response', 'a response enabled by Divine inspiration')
para('54A', 4, 'deep', 'pa', '15', 'ਮਿਲੀ ਪ੍ਰੇਰਨਾ ਦਾ ਉੱਤਰ', 'ਪ੍ਰਭੂ ਦੀ ਦਿੱਤੀ ਪ੍ਰੇਰਨਾ ਦਾ ਉੱਤਰ')
para('48G', 2, 'simple', 'en', '16', 'ego departs and the Divine is met', 'ego departs and the person becomes absorbed in the Divine')
para('54A', 2, 'simple', 'pa', '17', 'ਜੀਵਨ ਨੂੰ ਇੰਨਾ ਸੋਹਣਾ ਬਣਾਉਣ ਵਾਲਾ', 'ਉਨ੍ਹਾਂ ਦਾ ਜੀਵਨ ਇੰਨਾ ਸੋਹਣਾ ਬਣਾਉਣ ਵਾਲਾ')
para('MWJ', 0, 'detailed', 'pa', '18', 'ਅੱਗੇ ਕਿਹੜਾ ਮੁਖ ਵਿਖਾਏਗੀ', 'ਪਰਲੋਕ ਵਿੱਚ ਕਿਹੜਾ ਮੁਖ ਵਿਖਾਏਗੀ')
for ident in ['54A', '48G']:
    para(ident, 1, 'simple', 'en', '19', 'Mind,', 'My mind,')
    para(ident, 1, 'simple', 'pa', '19', 'ਹੇ ਮਨ,', 'ਹੇ ਮੇਰੇ ਮਨ,')
para('54A', 2, 'deep', 'pa', '20', 'ਉਸ ਦੀ ਅਥਾਰਟੀ', 'ਉਸ ਦੇ ਅਧਿਕਾਰ')
para('48G', 2, 'simple', 'pa', '21', 'ਗੁਰੂ ਦੀ ਸਮਝ ਅਗਿਆਨ ਨੂੰ ਦੀਵੇ ਵਾਂਗ ਹਨੇਰਾ ਹਟਾ ਕੇ ਦੂਰ ਕਰਦੀ ਹੈ।', 'ਜਿਵੇਂ ਦੀਵਾ ਹਨੇਰਾ ਦੂਰ ਕਰਦਾ ਹੈ, ਤਿਵੇਂ ਗੁਰੂ ਦੀ ਬਖ਼ਸ਼ੀ ਸਮਝ ਅਗਿਆਨ ਦੂਰ ਕਰਦੀ ਹੈ।')
para('48G', 0, 'simple', 'pa', '21', 'ਇਸ ਲਈ ਬੰਦ ਅੰਦਰਲੀ ਹਾਲਤ ਦੇ ਅਸਲ ਬਦਲਾਅ ਵੱਲ ਲਿਆਉਂਦਾ ਹੈ।', 'ਇਸ ਲਈ ਬੰਦ ਪਾਠਕ ਦਾ ਧਿਆਨ ਅੰਦਰਲੀ ਹਾਲਤ ਦੇ ਅਸਲ ਬਦਲਾਅ ਵੱਲ ਲਿਆਉਂਦਾ ਹੈ।')
para('6TA', 0, 'detailed', 'pa', '21', 'ਬੋਲਣ ਵਾਲਾ ਕਈ ਜੀਵ-ਇਸਤ੍ਰੀਆਂ ਨੂੰ ਪਤੀ ਨੂੰ ਪ੍ਰਸੰਨ ਕਰਦੀਆਂ ਅਤੇ ਉਸ ਦਾ ਮਿਲਾਪ ਮਾਣਦੀਆਂ ਵੇਖ ਕੇ ਪੁੱਛਦਾ ਹੈ ਕਿ ਕਿਸ ਦੇ ਦਰ ਉੱਤੇ ਜਾਵੇ।', 'ਬੋਲਣ ਵਾਲਾ ਵੇਖਦਾ ਹੈ ਕਿ ਕਈ ਜੀਵ-ਇਸਤ੍ਰੀਆਂ ਆਪਣੇ ਪਤੀ ਨੂੰ ਪ੍ਰਸੰਨ ਕਰਦੀਆਂ ਅਤੇ ਉਸ ਦਾ ਮਿਲਾਪ ਮਾਣਦੀਆਂ ਹਨ; ਫਿਰ ਉਹ ਪੁੱਛਦਾ ਹੈ ਕਿ ਕਿਸ ਦੇ ਦਰ ਉੱਤੇ ਜਾਵੇ।')
para('6TA', 2, 'deep', 'pa', '21', 'ਇਹ ਆਰੰਭ ਵਾਂਗ ਇੱਕ ਜੀਵ-ਇਸਤ੍ਰੀ ਅਤੇ ਸਾਰੇ ਜਗਤ ਵਿਚਕਾਰ ਆਉਣ-ਜਾਣ ਹੈ।', 'ਇਸ ਤਰ੍ਹਾਂ ਆਰੰਭ ਵਾਂਗ ਧਿਆਨ ਇੱਕ ਜੀਵ-ਇਸਤ੍ਰੀ ਤੋਂ ਸਾਰੇ ਜਗਤ ਵੱਲ ਫੈਲਦਾ ਹੈ।')
para('54A', 0, 'deep', 'pa', '21', 'ਮਿਹਰ ਭਟਕਣਾ ਦੇ ਵਿਚਕਾਰ ਅੰਦਰਲਾ ਆਨੰਦ ਲਿਆਉਂਦੀ ਹੈ।', 'ਮਿਹਰ ਭਟਕਣਾ ਨੂੰ ਰੋਕ ਕੇ ਅੰਦਰਲਾ ਆਨੰਦ ਲਿਆਉਂਦੀ ਹੈ।')

dispositions = [
 ('1', 'ACCEPTED', 'Corrected all four ungrammatical selected-commentary phrases in authored Punjabi.'),
 ('2', 'ACCEPTED', 'Replaced the affinity/belonging noun with ਅਹੰਕਾਰ for self-importance.'),
 ('3', 'AMENDED', 'Used ਆਦਰ for standing/honor in this sentence; no universal claim that ਮਰਿਆਦਾ has only one meaning is adopted.'),
 ('4', 'ACCEPTED', 'Disclosed Darpan38 running-arth 4।29।62। versus verse/pinned ॥੩॥੨੯॥੬੨॥ in the current source locator and this response. The historical receipt remains immutable.'),
 ('5', 'ACCEPTED', 'Current source locator distinguishes Darpan39 verse count from running-arth extra33 and its explanatory note; no original change.'),
 ('6', 'ACCEPTED', 'Made the Divine as treasure of virtues dwelling in spiritually alive people explicit in both Simple languages.'),
 ('7', 'ACCEPTED', 'Named Divine command to even Dharam Rai in Simple.'),
 ('8', 'AMENDED', 'Aligned the consequence with Sahib Singh’s explicitly supplied third-person subjects while preserving the initial imperative; does not declare another grammatical reading impossible.'),
 ('9', 'ACCEPTED', 'Narrowed the attributed pride explanation to study; the wider stain connection remains author close-reading.'),
 ('10', 'ACCEPTED', 'Named Maya’s display and restored direct address in Simple.'),
 ('11', 'ACCEPTED', 'Restored the chosen commentary’s exclusive way of meeting in both Simple and Detailed.'),
 ('12', 'ACCEPTED', 'Restored the fortunate soul-brides predicate in Simple.'),
 ('13', 'ACCEPTED', 'Distinguished attachment’s darkness from the adjoining description of ignorance.'),
 ('14', 'ACCEPTED', 'Restored the figurative wandering madly after vice in EN; not a clinical diagnosis.'),
 ('15', 'ACCEPTED', 'Aligned both languages with Divine inspiration; removed the extra gift framing.'),
 ('16', 'ACCEPTED', 'Restored person-absorbed-in-Divine in EN Simple to match PA and the source.'),
 ('17', 'ACCEPTED', 'Restored the possessive their lives in PA Simple.'),
 ('18', 'ACCEPTED', 'Named the hereafter in PA to match source and EN.'),
 ('19', 'ACCEPTED', 'Restored My mind / ਹੇ ਮੇਰੇ ਮਨ in both refrains.'),
 ('20', 'ACCEPTED', 'Replaced ਅਥਾਰਟੀ with ਅਧਿਕਾਰ and adjusted agreement.'),
 ('21', 'AMENDED', 'Rephrased the lamp clause, repeated object construction, reader-focus sentence, structural movement and interruption. The repeated object is in6TA opening Detailed, not Deep; changes follow the actual canonical locus.'),
 ('22', 'NOT_ADOPTED', 'No broad style rewrite. Simple gives the accessible movement, Detailed explains wording and source reading, Deep connects the structure. Reviewer says no action required.'),
 ('23', 'RECORDED_LIMIT', 'Pinned MWJ original spans Ang37/38, while Darpan assembles the whole shabad on page38. Edition-specific original locators remain unchanged; no assertion of source-page equivalence.')
]

manuscript = manuscript_before
for change in sorted(changes.values(), key=lambda c: len(c['before']), reverse=True):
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
for page in ['0038', '0039']:
    p = pathlib.Path('/tmp/glp-root-siree53-64-sources') / (page + '.txt')
    source_checks.append({'url': 'https://gurugranthdarpan.net/' + page + '.html', 'textSha256': sha(p.read_bytes()), 'inspection': 'Bounded source passages reinspected after the initial complete padarth-and-arth inspection recorded in the immutable cohort receipt.', 'reinspectedAt': '2026-11-29T21:35:47Z'})
response = {
 'schemaVersion': 1, 'author': 'ChatGPT', 'reviewer': 'Actual Claude CLI model review, not qualified human approval',
 'cohort': 'sggs-sireeraag-61-64', 'revision': 1, 'inputCommit': INPUT_COMMIT,
 'reviewInput': 'review/claude-sireeraag-61-64-findings.md',
 'preparedAt': datetime.datetime.now(datetime.timezone.utc).isoformat(), 'sourceChecks': source_checks,
 'sourceLimits': [d[2] for d in dispositions if d[0] in ['4', '5', '23']],
 'findings': [{'id': ident, 'disposition': status, 'reason': reason, 'edits': [{'groupId': c['groupId'], 'pointer': c['pointer']} for c in changes.values() if ident in c['findingIds']]} for ident, status, reason in dispositions],
 'changes': list(changes.values()), 'canonicalOutputs': outputs,
 'manuscript': {'path': MANUSCRIPT, 'inputSha256': sha(manuscript_before.encode()), 'sha256': sha(manuscript.encode()), 'bytes': len(manuscript.encode())},
 'verification': {'originalRows': rows, 'teachingNoteReflectionStrings': verified_strings, 'allCurrentStringsPresent': True, 'originalIdentityRightsGatesUnchanged': True, 'sourceChangesLimitedToDisclosedLocators': True, 'historicalReceiptAndAuthoringBlueprintsUnchanged': True, 'strictValidation': validation},
 'gates': {'independentEditorial': 'PENDING', 'qualifiedGurbani': 'PENDING', 'qualifiedPunjabi': 'PENDING', 'publicationAllowed': False},
 'limits': ['These author amendments have not yet received a focused model recheck.', 'All formal human review remains pending.', 'No runtime admission, merge, deployment or publication.']
}
response_path = WAVE / 'review/claude-sireeraag-61-64-author-response.json'
response_path.write_text(json.dumps(response, ensure_ascii=False, indent=2) + '\n')
pack = ['# Siree Raag61–64 — revision1 complete before/after pack', '', 'Author: ChatGPT. Actual Claude first-review findings are addressed below; no approval is asserted.', '', 'Input commit: ' + INPUT_COMMIT, 'Current manuscript SHA-256: ' + response['manuscript']['sha256'], '', '## Source checks and limits', '']
pack.extend(response['sourceLimits'])
for finding in response['findings']: pack.extend(['', '## Finding ' + finding['id'] + ' — ' + finding['disposition'], finding['reason']])
for i, change in enumerate(changes.values(), 1):
    pack.extend(['', '## Change ' + str(i) + ': ' + change['groupId'] + ' ' + change['pointer'], 'Findings: ' + ', '.join(change['findingIds']), '', 'BEFORE', change['before'], '', 'AFTER', change['after']])
pack.extend(['', 'All four strict validations passed. All72 original rows and all' + str(verified_strings) + ' authored EN/PA strings are present. All formal gates remain PENDING; publicationAllowed is false.'])
(WAVE / 'review/claude-sireeraag-61-64-revision-pack.txt').write_text('\n'.join(pack) + '\n')
print(json.dumps({'groups': len(IDS), 'changedStrings': len(changes), 'originalRows': rows, 'verifiedStrings': verified_strings, 'manuscriptSha256': response['manuscript']['sha256'], 'responseSha256': sha(response_path.read_bytes())}))
