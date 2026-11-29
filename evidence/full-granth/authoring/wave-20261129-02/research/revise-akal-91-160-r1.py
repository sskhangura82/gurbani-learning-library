"""Source-verified R1 amendment. Preserves originals and every historical receipt.

Run once against the recorded initial drafts. Repeated execution refuses changed inputs.
This script grants no review approval, runtime admission, merge or publication.
"""
from pathlib import Path
import copy, hashlib, json, subprocess, datetime

B = Path(__file__).resolve().parent.parent
EXPECTED = {
    'LEZ': '71374b7b381ecc54d52768856b1fa685d168de0e18c3f69d37cf82eea76b7e89',
    'GAU': '3793d3a63ae26dbcd5796174fc3f38b8602002b0b79c6cd665ec676e52f7b7e4',
    'TKA': '5612827e8250642c49b9140c66e071ce5d109df682fa12e2e23ac40affe5b3c2',
}
sha = lambda b: hashlib.sha256(b).hexdigest()
drafts, originals, changes = {}, {}, []
for key, expected in EXPECTED.items():
    raw = (B / 'drafts/dasam' / f'{key}.json').read_bytes()
    assert sha(raw) == expected, f'R1 input changed or already amended: {key}'
    drafts[key] = json.loads(raw)
    originals[key] = copy.deepcopy(drafts[key])

def assign(key, pointer, after, findings):
    bits = pointer.strip('/').split('/')
    obj = drafts[key]
    for bit in bits[:-1]:
        obj = obj[int(bit)] if isinstance(obj, list) else obj[bit]
    last = int(bits[-1]) if isinstance(obj, list) else bits[-1]
    before = copy.deepcopy(obj[last])
    if before == after:
        return
    obj[last] = after
    changes.append({'unitId': key, 'pointer': pointer, 'findings': findings.split(), 'before': before, 'after': copy.deepcopy(after)})

def pair(key, number, level, en, pa, findings, paragraph=0):
    section = next(i for i,s in enumerate(drafts[key]['sections']) if s['id'] == ('heading' if number == 0 else f'chhand-{number}'))
    for language, value in [('en', en), ('pa', pa)]:
        assign(key, f'/sections/{section}/{level}/{paragraph}/text/{language}', value, findings)

def word(key, index, en, pa, findings):
    for language, value in [('en', en), ('pa', pa)]:
        assign(key, f'/wordNotes/{index}/meaning/{language}', value, findings)

def append_pair(key, number, level, en, pa, findings, paragraph=0):
    section = next(s for s in drafts[key]['sections'] if s['id'] == ('heading' if number == 0 else f'chhand-{number}'))
    old = section[level][paragraph]['text']
    pair(key, number, level, old['en']+' '+en, old['pa']+' '+pa, findings, paragraph)

# LEZ: local vocabulary and source differences are handled at their own loci.
append_pair('LEZ', 0, 'deep',
    'The heading itself differs among these witnesses: this original has ਭੁਜੰਗ ਪ੍ਰਯਾਤ ਛੰਦ, Harbans Singh prints ਭੁਜੰਗ ਪ੍ਰਜਾਤ ਛੰਦ, and Sardara Singh prints ਪ੍ਰਜਾਤ ਛੰਦ without ਭੁਜੰਗ. The designation taught above follows this original; the printed differences are retained for qualified textual review.',
    'ਸਿਰਲੇਖ ਵੀ ਇਨ੍ਹਾਂ ਗਵਾਹੀਆਂ ਵਿੱਚ ਵੱਖ ਹੈ: ਇਸ ਮੂਲ ਵਿੱਚ ਭੁਜੰਗ ਪ੍ਰਯਾਤ ਛੰਦ, ਹਰਬੰਸ ਸਿੰਘ ਵਿੱਚ ਭੁਜੰਗ ਪ੍ਰਜਾਤ ਛੰਦ ਅਤੇ ਸਰਦਾਰਾ ਸਿੰਘ ਵਿੱਚ ਭੁਜੰਗ ਤੋਂ ਬਿਨਾ ਪ੍ਰਜਾਤ ਛੰਦ ਹੈ। ਉੱਪਰ ਪੜ੍ਹਾਇਆ ਨਾਂ ਇਸ ਮੂਲ ਅਨੁਸਾਰ ਹੈ; ਛਪੇ ਫ਼ਰਕ ਯੋਗ ਪਾਠਕ ਸਮੀਖਿਆ ਲਈ ਰੱਖੇ ਹਨ.', 'V1')
pair('LEZ', 91, 'detailed',
    'No attachment, colour, bodily form or outline encloses the Divine. Nor do possessive affection, anger, hostility or duality govern that One. At this locus both Harbans Singh and Sardara Singh explain ਦ੍ਵੈਖੰ through ਦਵੈਤ, duality. Harbans Singh reads raag as attachment; Sardara Singh gives the musical sense.',
    'ਮੋਹ ਵਾਲਾ ਰਾਗ, ਰੰਗ, ਸਰੀਰਕ ਰੂਪ ਜਾਂ ਰੇਖਾ ਪ੍ਰਭੂ ਨੂੰ ਨਹੀਂ ਘੇਰਦੇ। ਮੋਹ, ਕ੍ਰੋਧ, ਦ੍ਰੋਹ ਅਤੇ ਦ੍ਵੈਤ ਵੀ ਉਸ ਨੂੰ ਨਹੀਂ ਚਲਾਉਂਦੇ। ਇਸ ਥਾਂ ਹਰਬੰਸ ਸਿੰਘ ਅਤੇ ਸਰਦਾਰਾ ਸਿੰਘ ਦੋਵੇਂ ਦ੍ਵੈਖੰ ਦਾ ਅਰਥ ਦਵੈਤ ਕਰਦੇ ਹਨ। ਹਰਬੰਸ ਸਿੰਘ ਰਾਗ ਨੂੰ ਲਗਾਵ ਅਤੇ ਸਰਦਾਰਾ ਸਿੰਘ ਸੰਗੀਤ ਲੈਂਦੇ ਹਨ।', 'M5')
pair('LEZ', 92, 'detailed',
    'The Divine is not caught in affection, a house, work or a fixed dwelling; nor defined by son, friend, enemy or wife. Here the house and work readings follow Harbans Singh. Sardara Singh instead reads ਗੇਹੰ as grasp or attachment and ਕਾਮੰ as desire; his house or dwelling gloss belongs to ਧਾਮੰ. These local alternatives remain distinct.',
    'ਪ੍ਰਭੂ ਨੇਹ, ਘਰ, ਕੰਮ ਜਾਂ ਨਿਸ਼ਚਿਤ ਧਾਮ ਵਿੱਚ ਨਹੀਂ ਫਸਿਆ; ਪੁੱਤਰ, ਮਿੱਤਰ, ਵੈਰੀ ਜਾਂ ਇਸਤ੍ਰੀ ਨਾਲ ਉਸ ਦੀ ਹੱਦ ਨਹੀਂ ਬਣਦੀ। ਇੱਥੇ ਘਰ ਅਤੇ ਕੰਮ ਦੇ ਅਰਥ ਹਰਬੰਸ ਸਿੰਘ ਅਨੁਸਾਰ ਹਨ। ਸਰਦਾਰਾ ਸਿੰਘ ਗੇਹੰ ਨੂੰ ਪਕੜ ਜਾਂ ਲਗਾਵ ਅਤੇ ਕਾਮੰ ਨੂੰ ਵਾਸਨਾ ਲੈਂਦੇ ਹਨ; ਉਨ੍ਹਾਂ ਦਾ ਘਰ ਜਾਂ ਟਿਕਾਣਾ ਧਾਮੰ ਦਾ ਅਰਥ ਹੈ। ਇਹ ਸਥਾਨਕ ਵਿਕਲਪ ਵੱਖ ਰੱਖੇ ਹਨ।', 'A1')
pair('LEZ', 94, 'simple',
    'Free from affliction, delusion, birth and duality, the One remains without disguise. The repeated salutation turns a list of freedoms into devotion.',
    'ਰੋਗ, ਭਰਮ, ਜਨਮ ਅਤੇ ਦ੍ਵੈਤ ਤੋਂ ਪਰੇ ਪ੍ਰਭੂ ਭੇਖ-ਰਹਿਤ ਹੈ। ਦੁਹਰੀ ਨਮਸਕਾਰ ਇਨ੍ਹਾਂ ਮੁਕਤੀਆਂ ਦੀ ਗਿਣਤੀ ਨੂੰ ਭਗਤੀ ਬਣਾਉਂਦੀ ਹੈ।', 'M5')
pair('LEZ', 94, 'detailed',
    'Without duality, without a costume and beyond entering a womb, the Divine is saluted twice as the one nature. Both consulted commentaries explain ਅਦ੍ਵੈਖੰ through freedom from ਦ੍ਵੈਤ here. Repetition expresses settled reverence rather than adding a second deity.',
    'ਦ੍ਵੈਤ ਤੋਂ ਬਿਨਾ, ਭੇਖ ਤੋਂ ਬਿਨਾ ਅਤੇ ਜੂਨ ਵਿੱਚ ਆਉਣ ਤੋਂ ਪਰੇ ਉਸ ਇੱਕ ਸਰੂਪ ਨੂੰ ਦੋ ਵਾਰ ਨਮਸਕਾਰ ਹੈ। ਦੋਵੇਂ ਵੇਖੇ ਟੀਕੇ ਇੱਥੇ ਅਦ੍ਵੈਖੰ ਦਾ ਅਰਥ ਦ੍ਵੈਤ ਤੋਂ ਰਹਿਤ ਕਰਦੇ ਹਨ। ਦੁਹਰਾਉ ਟਿਕੀ ਸ਼ਰਧਾ ਹੈ, ਦੂਜੇ ਦੇਵਤੇ ਦਾ ਵਾਧਾ ਨਹੀਂ।', 'M5', 1)
pair('LEZ', 98, 'detailed',
    'The opening denies possessive affection and, in Harbans Singh’s reading of ਗੇਹੰ, a private dwelling; Sardara Singh gives grasp or attachment. Universal affection and lordship immediately follow. Harbans Singh then reads ਅਮੰਡੇ as great splendour and ਪ੍ਰਮਾਥੇ as the power to destroy, within the sequence of fearless and intense Divine power.',
    'ਸ਼ੁਰੂ ਵਿੱਚ ਮੋਹ ਵਾਲਾ ਨੇਹ ਅਤੇ ਹਰਬੰਸ ਸਿੰਘ ਦੀ ਗੇਹੰ ਵਾਲੀ ਪੜ੍ਹਤ ਵਿੱਚ ਨਿੱਜੀ ਘਰ ਨਕਾਰੇ ਹਨ; ਸਰਦਾਰਾ ਸਿੰਘ ਪਕੜ ਜਾਂ ਲਗਾਵ ਲੈਂਦੇ ਹਨ। ਤੁਰੰਤ ਸਭ ਲਈ ਸਨੇਹ ਅਤੇ ਨਾਥਪਣ ਹਨ। ਫਿਰ ਹਰਬੰਸ ਸਿੰਘ ਅਮੰਡੇ ਨੂੰ ਵੱਡੀ ਸੋਭਾ ਅਤੇ ਪ੍ਰਮਾਥੇ ਨੂੰ ਨਾਸ ਕਰਨ ਵਾਲਾ ਲੈਂਦੇ ਹਨ; ਇਹ ਨਿਡਰ ਅਤੇ ਪ੍ਰਚੰਡ ਰੱਬੀ ਸ਼ਕਤੀ ਦੀ ਲੜੀ ਹੈ।', 'A1 A4')
pair('LEZ', 98, 'deep',
    'Saneham answers neham: the denial concerns enclosing attachment, while the affirmation widens love to all. Sardara Singh reads ਅਮੰਡੇ as unbroken and ਪ੍ਰਮਾਥੇ as having pure principles, whereas Harbans Singh gives splendour and destruction. These differences concern two separate words; they must not be merged or replaced with glosses from another occurrence. Both commentators distinguish the opening negation from the affirmative love that follows.',
    'ਸਨੇਹੰ, ਨੇਹੰ ਦੇ ਨਕਾਰ ਦਾ ਭਾਵ ਖੋਲ੍ਹਦਾ ਹੈ: ਘੇਰਨ ਵਾਲਾ ਮੋਹ ਨਹੀਂ, ਸਭ ਤੱਕ ਫੈਲਦਾ ਪਿਆਰ ਹੈ। ਸਰਦਾਰਾ ਸਿੰਘ ਅਮੰਡੇ ਨੂੰ ਅਟੁੱਟ ਅਤੇ ਪ੍ਰਮਾਥੇ ਨੂੰ ਪਵਿੱਤਰ ਸਿਧਾਂਤ ਵਾਲਾ ਲੈਂਦੇ ਹਨ; ਹਰਬੰਸ ਸਿੰਘ ਸੋਭਾ ਅਤੇ ਸੰਹਾਰ ਦੇ ਅਰਥ ਕਰਦੇ ਹਨ। ਇਹ ਦੋ ਵੱਖ ਪਦਾਂ ਦੇ ਫ਼ਰਕ ਹਨ; ਇਨ੍ਹਾਂ ਨੂੰ ਮਿਲਾਉਣਾ ਜਾਂ ਹੋਰ ਥਾਂ ਦੇ ਅਰਥਾਂ ਨਾਲ ਬਦਲਣਾ ਨਹੀਂ। ਦੋਵੇਂ ਟੀਕਾਕਾਰ ਆਰੰਭਲੇ ਨਕਾਰ ਤੋਂ ਬਾਅਦ ਆਏ ਸਨੇਹ ਨੂੰ ਵੱਖ ਪਛਾਣਦੇ ਹਨ।', 'A1 A4')
append_pair('LEZ', 99, 'deep',
    'Harbans Singh’s local house reading of ਗੇਹੰ is retained in Detailed; Sardara Singh’s running explanation instead denies being caught by attachment. At the second line Sardara Singh prints ਅਛੋਭੰ, against this original’s ਨ ਚੋਭੰ, and his padarth associates it with pain or a prick, although his running arth also uses freedom from envy. Harbans Singh’s explicit envy gloss is therefore named without flattening Sardara Singh’s own padarth/arth difference.',
    'ਵਿਸਥਾਰ ਵਿੱਚ ਗੇਹੰ ਦਾ ਹਰਬੰਸ ਸਿੰਘ ਵਾਲਾ ਸਥਾਨਕ ਘਰ ਅਰਥ ਰੱਖਿਆ ਹੈ; ਸਰਦਾਰਾ ਸਿੰਘ ਦੇ ਚੱਲਦੇ ਅਰਥ ਵਿੱਚ ਲਗਾਵ ਦੀ ਪਕੜ ਨਕਾਰੀ ਹੈ। ਦੂਜੀ ਪੰਕਤੀ ਵਿੱਚ ਇਸ ਮੂਲ ਦੇ ਨ ਚੋਭੰ ਦੇ ਸਾਹਮਣੇ ਸਰਦਾਰਾ ਸਿੰਘ ਅਛੋਭੰ ਛਾਪਦੇ ਅਤੇ ਪਦਾਰਥ ਵਿੱਚ ਦੁੱਖ ਜਾਂ ਚੋਭ ਨਾਲ ਜੋੜਦੇ ਹਨ, ਭਾਵੇਂ ਚੱਲਦੇ ਅਰਥ ਵਿੱਚ ਈਰਖਾ-ਰਹਿਤਤਾ ਵੀ ਲੈਂਦੇ ਹਨ। ਇਸ ਲਈ ਹਰਬੰਸ ਸਿੰਘ ਦਾ ਸਪਸ਼ਟ ਈਰਖਾ ਅਰਥ ਨਾਂ ਨਾਲ ਹੈ, ਸਰਦਾਰਾ ਸਿੰਘ ਦੇ ਆਪਣੇ ਪਦਾਰਥ ਅਤੇ ਅਰਥ ਦਾ ਭੇਦ ਮਿਟਾਏ ਬਿਨਾ।', 'V10 A1')
pair('LEZ', 101, 'detailed',
    'The One cannot be cut or penetrated to its final mystery, and is not bound by action or time. Both commentaries read ਅਭੰਡੰ as free from defamation. Harbans Singh’s ਪਾਲਣ ਤੋਂ ਰਹਿਤ for ਅਪਾਲੰ is interpreted here as not depending on another’s nurture; that direction is this lesson’s contextual choice. Sardara Singh instead reads ਅਪਾਲੰ as free of limitation.',
    'ਪ੍ਰਭੂ ਨੂੰ ਕੱਟਿਆ ਜਾਂ ਉਸ ਦੇ ਭੇਦ ਦਾ ਅੰਤ ਪਾਇਆ ਨਹੀਂ ਜਾ ਸਕਦਾ; ਉਹ ਕਰਮ ਜਾਂ ਕਾਲ ਦਾ ਬੱਝਾ ਨਹੀਂ। ਦੋਵੇਂ ਟੀਕੇ ਅਭੰਡੰ ਨੂੰ ਨਿੰਦਾ-ਬਦਨਾਮੀ ਤੋਂ ਰਹਿਤ ਲੈਂਦੇ ਹਨ। ਅਪਾਲੰ ਲਈ ਹਰਬੰਸ ਸਿੰਘ ਦੇ ਪਾਲਣ ਤੋਂ ਰਹਿਤ ਨੂੰ ਇੱਥੇ ਹੋਰ ਦੀ ਪਾਲਣਾ ਦਾ ਮੁਥਾਜ ਨਾ ਹੋਣਾ ਪੜ੍ਹਿਆ ਹੈ; ਇਹ ਦਿਸ਼ਾ ਇਸ ਸਿੱਖਿਆ ਦੀ ਪ੍ਰਸੰਗੀ ਚੋਣ ਹੈ। ਸਰਦਾਰਾ ਸਿੰਘ ਅਪਾਲੰ ਨੂੰ ਹੱਦਬੰਦੀ ਤੋਂ ਰਹਿਤ ਲੈਂਦੇ ਹਨ।', 'A3')
pair('LEZ', 101, 'detailed',
    'In the pinned order, father, mother, caste and bhaaiam are denied before affection, grasp, binding action and body. Both commentaries take ਗੇਹੰ here as grasp or attachment. Bhaaiam is provisionally read in the fear sense of the corresponding bhay term in the commentaries, whose printed line order differs; their body and delusion clauses are not silently substituted.',
    'ਸਾਡੇ ਮੂਲ ਦੇ ਕ੍ਰਮ ਵਿੱਚ ਪਹਿਲਾਂ ਪਿਤਾ, ਮਾਤਾ, ਜਾਤ ਅਤੇ ਭਾਇਅੰ, ਫਿਰ ਨੇਹ, ਪਕੜ, ਬੰਨ੍ਹਣ ਵਾਲਾ ਕਰਮ ਅਤੇ ਕਾਇਅੰ ਅਰਥਾਤ ਸਰੀਰ ਨਕਾਰੇ ਹਨ। ਦੋਵੇਂ ਟੀਕੇ ਇੱਥੇ ਗੇਹੰ ਨੂੰ ਪਕੜ ਜਾਂ ਲਗਾਵ ਲੈਂਦੇ ਹਨ। ਭਾਇਅੰ ਨੂੰ ਆਰਜ਼ੀ ਤੌਰ ਉੱਤੇ ਟੀਕਿਆਂ ਦੇ ਮਿਲਦੇ ਭਯ-ਪਦ ਅਨੁਸਾਰ ਡਰ ਲਿਆ ਹੈ; ਉਨ੍ਹਾਂ ਦਾ ਛਪਿਆ ਕ੍ਰਮ ਵੱਖ ਹੈ। ਉਨ੍ਹਾਂ ਦੇ ਸਰੀਰ ਅਤੇ ਭਰਮ ਵਾਲੇ ਉਪਵਾਕ ਚੁੱਪਚਾਪ ਨਹੀਂ ਬਦਲੇ।', 'A1 A3', 1)
pair('LEZ', 103, 'detailed',
    'The opening praises radiance and primal majesty beyond full expression. Harbans Singh connects ਨਿਰੁਕਤੰ with wondrous utterance, ਅਸਚਰਜ ਕਥਨੀ; Sardara Singh reads the splendour as unspeakable. The next line denies dependence on joining another, decay, bodily confinement and another establisher.',
    'ਸ਼ੁਰੂ ਵਿੱਚ ਪੂਰੇ ਵਖਾਣ ਤੋਂ ਪਰੇ ਪ੍ਰਕਾਸ਼ ਅਤੇ ਆਦਿ ਪ੍ਰਤਾਪ ਦੀ ਉਸਤਤ ਹੈ। ਹਰਬੰਸ ਸਿੰਘ ਨਿਰੁਕਤੰ ਨੂੰ ਅਸਚਰਜ ਕਥਨੀ ਨਾਲ ਜੋੜਦੇ ਹਨ; ਸਰਦਾਰਾ ਸਿੰਘ ਅਕਥ ਸੋਭਾ ਲੈਂਦੇ ਹਨ। ਅਗਲੀ ਪੰਕਤੀ ਦੂਜੇ ਨਾਲ ਜੁੜਨ ਦੀ ਮੁਥਾਜੀ, ਘਾਟ, ਦੇਹ ਦੀ ਹੱਦ ਅਤੇ ਦੂਜੇ ਦੇ ਥਾਪਣ ਨੂੰ ਨਕਾਰਦੀ ਹੈ।', 'M7')
pair('LEZ', 104, 'detailed',
    'No possessive affection, private house, grief or family relation confines the Divine. The house reading follows Harbans Singh’s arth; Sardara Singh gives grasp in the corresponding clause. The transcendent One is pure and holy; ataak is read as independent or free from bonds.',
    'ਮੋਹ ਵਾਲਾ ਨੇਹ, ਨਿੱਜੀ ਘਰ, ਸੋਗ ਜਾਂ ਪਰਿਵਾਰਕ ਸਾਕ ਪ੍ਰਭੂ ਨੂੰ ਨਹੀਂ ਬੰਨ੍ਹਦੇ। ਘਰ ਵਾਲਾ ਅਰਥ ਹਰਬੰਸ ਸਿੰਘ ਦੇ ਚੱਲਦੇ ਅਰਥ ਅਨੁਸਾਰ ਹੈ; ਸਰਦਾਰਾ ਸਿੰਘ ਇਸ ਉਪਵਾਕ ਵਿੱਚ ਪਕੜ ਲੈਂਦੇ ਹਨ। ਪਰੇ ਤੋਂ ਪਰੇ ਉਹ ਪਵਿੱਤਰ ਅਤੇ ਪੁਨੀਤ ਹੈ; ਅਤਾਕ ਸੁਤੰਤਰ ਜਾਂ ਬੰਧਨ ਤੋਂ ਰਹਿਤ ਦਾ ਅਰਥ ਰੱਖਦਾ ਹੈ।', 'A1')
pair('LEZ', 104, 'detailed',
    'Caste, clan, a favoured friend and a minister do not establish Divine rule. Mantre is the adviser or minister in both local commentaries. The two salutations to ਏਕ ਤੰਤ੍ਰੇ follow Sardara Singh’s reading of sole governance here. Harbans Singh instead reads the One as the causal source, a distinct explanation of the closing address.',
    'ਜਾਤ, ਪਾਤ, ਚਹੇਤਾ ਮਿੱਤਰ ਅਤੇ ਮੰਤਰੀ ਪ੍ਰਭੂ ਦਾ ਰਾਜ ਨਹੀਂ ਬਣਾਉਂਦੇ। ਦੋਵੇਂ ਸਥਾਨਕ ਟੀਕਿਆਂ ਵਿੱਚ ਮੰਤ੍ਰੇ ਸਲਾਹਕਾਰ ਜਾਂ ਮੰਤਰੀ ਹੈ। ਏਕ ਤੰਤ੍ਰੇ ਦੀਆਂ ਦੋ ਨਮਸਕਾਰਾਂ ਇੱਥੇ ਸਰਦਾਰਾ ਸਿੰਘ ਦੇ ਇਕਲੌਤੇ ਪ੍ਰਬੰਧ ਵਾਲੇ ਅਰਥ ਅਨੁਸਾਰ ਹਨ। ਹਰਬੰਸ ਸਿੰਘ ਇੱਕ ਨੂੰ ਕਾਰਣ ਰੂਪ ਲੈਂਦੇ ਹਨ; ਅੰਤਲੇ ਸੰਬੋਧਨ ਦੀ ਇਹ ਵੱਖ ਵਿਆਖਿਆ ਹੈ।', 'A2', 1)
pair('LEZ', 106, 'detailed',
    'Somewhere the scene is a lotus’s fragrance and, in Harbans Singh’s running explanation, a bee absorbed and lost in it; elsewhere it is poverty or the steady duties of a ruler. The repeated kahun moves among manifested roles rather than supplying one permanent Divine body.',
    'ਕਿਤੇ ਕਮਲ ਦੀ ਸੁਗੰਧ ਅਤੇ ਹਰਬੰਸ ਸਿੰਘ ਦੇ ਚੱਲਦੇ ਅਰਥ ਵਿੱਚ ਉਸ ਵਿੱਚ ਲੀਨ ਹੋ ਕੇ ਭੁੱਲਿਆ ਭੌਰਾ ਹੈ; ਕਿਤੇ ਰੰਕ ਜਾਂ ਰਾਜੇ ਦਾ ਅਡੋਲ ਧਰਮ-ਕੰਮ। ਦੁਹਰਾ ਕਹੂੰ ਪ੍ਰਗਟ ਭੂਮਿਕਾਵਾਂ ਵਿੱਚ ਚਲਦਾ ਹੈ, ਪ੍ਰਭੂ ਦਾ ਇੱਕ ਸਥਾਈ ਸਰੀਰ ਨਹੀਂ ਦਿੰਦਾ।', 'A16')
pair('LEZ', 107, 'detailed',
    'Elsewhere the appearance is in a woman’s companionship and the colour of affection, then in the many moods and sights of battle. Both local glosses take ਅੰਗ here as a woman: Harbans Singh gives ਅਬਲਾ, ਇਸਤਰੀ and Sardara Singh gives ਇਸਤ੍ਰੀ. The lesson follows those local glosses rather than inserting a different headword.',
    'ਕਿਤੇ ਇਸਤ੍ਰੀ ਦੇ ਸੰਗ ਅਤੇ ਪ੍ਰੇਮ ਦੇ ਰੰਗ ਵਿੱਚ ਦਿੱਖ ਹੈ, ਫਿਰ ਜੰਗ ਦੇ ਅਨੇਕ ਰੰਗ ਅਤੇ ਦ੍ਰਿਸ਼ ਹਨ। ਦੋਵੇਂ ਸਥਾਨਕ ਪਦਾਰਥ ਅੰਗ ਨੂੰ ਇੱਥੇ ਇਸਤ੍ਰੀ ਲੈਂਦੇ ਹਨ: ਹਰਬੰਸ ਸਿੰਘ ਅਬਲਾ, ਇਸਤਰੀ ਅਤੇ ਸਰਦਾਰਾ ਸਿੰਘ ਇਸਤ੍ਰੀ ਕਰਦੇ ਹਨ। ਸਿੱਖਿਆ ਇਨ੍ਹਾਂ ਸਥਾਨਕ ਅਰਥਾਂ ਅਨੁਸਾਰ ਹੈ, ਕੋਈ ਹੋਰ ਮੂਲ-ਪਦ ਨਹੀਂ ਜੋੜਦੀ।', 'A17', 1)
pair('LEZ', 109, 'detailed',
    'Somewhere there is affection for the home in Harbans Singh’s reading; Sardara Singh instead explains ਗ੍ਰੇਹੰ here as receiving love. Bodily affliction follows, then medicine that dries up illness and sorrow. This is a poetic recognition of relief within creation, not a prescription for a particular treatment.',
    'ਕਿਤੇ ਹਰਬੰਸ ਸਿੰਘ ਦੀ ਪੜ੍ਹਤ ਵਿੱਚ ਘਰ ਨਾਲ ਨੇਹ ਹੈ; ਸਰਦਾਰਾ ਸਿੰਘ ਇੱਥੇ ਗ੍ਰੇਹੰ ਨੂੰ ਪਿਆਰ ਗ੍ਰਹਿਣ ਕਰਨ ਵਾਲਾ ਲੈਂਦੇ ਹਨ। ਫਿਰ ਸਰੀਰ ਦਾ ਦੁੱਖ ਅਤੇ ਰੋਗ ਤੇ ਸੋਗ ਸੁਕਾਉਣ ਵਾਲੀ ਔਖਧ ਹੈ। ਇਹ ਰਚਨਾ ਵਿੱਚ ਰਾਹਤ ਦੀ ਕਾਵਿਕ ਪਛਾਣ ਹੈ, ਕਿਸੇ ਖ਼ਾਸ ਇਲਾਜ ਦਾ ਨੁਸਖ਼ਾ ਨਹੀਂ।', 'A1')
pair('LEZ', 109, 'detailed',
    'The catalogue turns to the learning of devas, the speech of daityas, and tales of yakshas, gandharvas and kinnars. Sardara Singh’s local glosses identify instrumentalists, singers, and the horse-faced dancers of Indra’s court respectively. These are named figures of the commentary’s traditional narrative world, not modern classifications of people or animals.',
    'ਗਿਣਤੀ ਫਿਰ ਦੇਵ ਵਿਦਿਆ, ਦੈਤ ਬਾਣੀ ਅਤੇ ਜਛਾਂ, ਗੰਧਰਬਾਂ ਤੇ ਕਿੰਨਰਾਂ ਦੀਆਂ ਕਥਾਵਾਂ ਵੱਲ ਜਾਂਦੀ ਹੈ। ਸਰਦਾਰਾ ਸਿੰਘ ਦੇ ਸਥਾਨਕ ਅਰਥ ਕ੍ਰਮਵਾਰ ਵਾਜੰਤ੍ਰੀ, ਗਾਇਕ ਅਤੇ ਇੰਦ੍ਰ ਦੀ ਸਭਾ ਵਿੱਚ ਨੱਚਣ ਵਾਲੇ ਘੋੜੇ ਦੇ ਮੁਖ ਵਾਲੇ ਪਾਤਰ ਦਿੰਦੇ ਹਨ। ਇਹ ਟੀਕੇ ਦੇ ਪਰੰਪਰਾਗਤ ਕਥਾ-ਲੋਕ ਦੇ ਨਾਂਵਾਲੇ ਪਾਤਰ ਹਨ, ਅੱਜ ਦੇ ਮਨੁੱਖਾਂ ਜਾਂ ਪਸ਼ੂਆਂ ਦੀਆਂ ਸ਼੍ਰੇਣੀਆਂ ਨਹੀਂ।', 'A16', 1)
append_pair('LEZ', 110, 'deep',
    'The textual distinction also needs a local distinction in explanation: both consulted prints have ਹਰਤਾ, but Harbans Singh’s running arth at 110 nevertheless gives freedom from diseases, agreeing in sense with this original’s ਰਹਿਤਾ. At 115 his arth instead follows removal of disease. The two occurrences are therefore not interchangeable evidence.',
    'ਪਾਠ-ਭੇਦ ਦੇ ਨਾਲ ਸਥਾਨਕ ਅਰਥ ਦਾ ਭੇਦ ਵੀ ਹੈ: ਦੋਵੇਂ ਵੇਖੇ ਛਪੇ ਪਾਠ ਹਰਤਾ ਦਿੰਦੇ ਹਨ, ਪਰ 110 ਵਿੱਚ ਹਰਬੰਸ ਸਿੰਘ ਦਾ ਚੱਲਦਾ ਅਰਥ ਫਿਰ ਵੀ ਰੋਗਾਂ ਤੋਂ ਰਹਿਤ ਹੋਣਾ ਕਰਦਾ ਹੈ, ਜੋ ਇਸ ਮੂਲ ਦੇ ਰਹਿਤਾ ਨਾਲ ਅਰਥ ਵਿੱਚ ਮਿਲਦਾ ਹੈ। 115 ਵਿੱਚ ਉਨ੍ਹਾਂ ਦਾ ਅਰਥ ਰੋਗ ਦੂਰ ਕਰਨਾ ਹੈ। ਇਸ ਲਈ ਦੋਵੇਂ ਥਾਵਾਂ ਦੀ ਗਵਾਹੀ ਇੱਕ ਦੂਜੇ ਦੀ ਥਾਂ ਨਹੀਂ ਰੱਖਣੀ।', 'A8')
word('LEZ', 11,
    'The pinned phrase means free of disease. Both consulted prints have ਹਰਤਾ; at this occurrence (110), Harbans Singh’s running arth nevertheless gives freedom from disease. At 115 his arth gives disease removal. The differing print is recorded without replacing the original.',
    'ਮੂਲ ਪਦ ਰੋਗ ਤੋਂ ਰਹਿਤ ਕਹਿੰਦਾ ਹੈ। ਦੋਵੇਂ ਵੇਖੇ ਛਪੇ ਪਾਠ ਹਰਤਾ ਦਿੰਦੇ ਹਨ; ਇਸ ਥਾਂ 110 ਵਿੱਚ ਹਰਬੰਸ ਸਿੰਘ ਦਾ ਚੱਲਦਾ ਅਰਥ ਫਿਰ ਵੀ ਰੋਗ-ਰਹਿਤਤਾ ਕਰਦਾ ਹੈ। 115 ਵਿੱਚ ਉਨ੍ਹਾਂ ਦਾ ਅਰਥ ਰੋਗ ਦੂਰ ਕਰਨਾ ਹੈ। ਛਪਿਆ ਭੇਦ ਮੂਲ ਬਦਲੇ ਬਿਨਾ ਦਰਜ ਹੈ।', 'A8')
pair('LEZ', 114, 'detailed',
    'Somewhere there is an authentic or committed Muslim, following Sardara Singh’s local reading of ਸੁਧ ਸੇਖੰ; elsewhere Brahman religious observance, old age or the acts of childhood. These descriptions identify contrasting social and religious forms without assigning one an exclusive creator.',
    'ਕਿਤੇ ਸਰਦਾਰਾ ਸਿੰਘ ਦੀ ਸੁਧ ਸੇਖੰ ਵਾਲੀ ਸਥਾਨਕ ਪੜ੍ਹਤ ਅਨੁਸਾਰ ਅਸਲ ਜਾਂ ਪੱਕਾ ਮੁਸਲਮਾਨ ਹੈ; ਕਿਤੇ ਬ੍ਰਾਹਮਣ ਧਰਮ, ਬ੍ਰਿਧ ਅਵਸਥਾ ਜਾਂ ਬਾਲਾਂ ਦੇ ਕੰਮ ਹਨ। ਇਹ ਵੱਖ ਸਮਾਜਕ ਅਤੇ ਧਾਰਮਿਕ ਰੂਪ ਦੱਸਦੇ ਹਨ, ਕਿਸੇ ਦਾ ਵੱਖ ਇਕੱਲਾ ਰਚਨਹਾਰ ਨਹੀਂ।', 'A5')
pair('LEZ', 114, 'deep',
    'The movement from named religions to stages of life places rigid categories among changing conditions. The commentators differ: Harbans Singh explains ਸੇਖੰ as a Hindu who has become Muslim, while Sardara Singh gives Muslim and reads ਸੁਧ through authenticity or firmness. This lesson follows Sardara Singh for the overview and reports Harbans Singh’s narrower gloss as his interpretation, without making a claim about every sheikh’s ancestry. The wording and its teaching register remain for qualified review.',
    'ਨਾਂਵਾਲੇ ਧਰਮਾਂ ਤੋਂ ਉਮਰ ਦੇ ਪੜਾਵਾਂ ਵੱਲ ਚਾਲ ਸਖ਼ਤ ਖਾਨਿਆਂ ਨੂੰ ਬਦਲਦੇ ਹਾਲਾਂ ਵਿੱਚ ਰੱਖਦੀ ਹੈ। ਟੀਕਾਕਾਰਾਂ ਦਾ ਫ਼ਰਕ ਹੈ: ਹਰਬੰਸ ਸਿੰਘ ਸੇਖੰ ਨੂੰ ਹਿੰਦੂ ਤੋਂ ਮੁਸਲਮਾਨ ਬਣਿਆ ਵਿਅਕਤੀ ਕਰਦੇ ਹਨ; ਸਰਦਾਰਾ ਸਿੰਘ ਮੁਸਲਮਾਨ ਲੈਂਦੇ ਅਤੇ ਸੁਧ ਨੂੰ ਅਸਲ ਜਾਂ ਪੱਕੇ ਹੋਣ ਨਾਲ ਖੋਲ੍ਹਦੇ ਹਨ। ਸੰਖੇਪ ਲਈ ਇਹ ਸਿੱਖਿਆ ਸਰਦਾਰਾ ਸਿੰਘ ਅਨੁਸਾਰ ਹੈ ਅਤੇ ਹਰਬੰਸ ਸਿੰਘ ਦਾ ਖ਼ਾਸ ਅਰਥ ਉਨ੍ਹਾਂ ਦੀ ਪੜ੍ਹਤ ਵਜੋਂ ਦੱਸਦੀ ਹੈ; ਹਰ ਸ਼ੇਖ ਦੇ ਵੰਸ਼ ਬਾਰੇ ਦਾਅਵਾ ਨਹੀਂ ਕਰਦੀ। ਸ਼ਬਦਾਵਲੀ ਅਤੇ ਪੜ੍ਹਾਉਣ ਦਾ ਲਹਿਜ਼ਾ ਯੋਗ ਸਮੀਖਿਆ ਲਈ ਰਹਿੰਦੇ ਹਨ।', 'A5')
append_pair('LEZ', 116, 'deep',
    'The statecraft reading follows this original’s ਰਾਜ ਬਿਦਿਆ and Sardara Singh’s matching print and explanation. Harbans Singh instead prints ਰਾਗ ਬਿਦਿਆ and explains musical learning at PDF 92. That is a substantive local difference, not evidence that both witnesses support the same word.',
    'ਰਾਜ-ਵਿਦਿਆ ਵਾਲੀ ਪੜ੍ਹਤ ਇਸ ਮੂਲ ਦੇ ਰਾਜ ਬਿਦਿਆ ਅਤੇ ਸਰਦਾਰਾ ਸਿੰਘ ਦੀ ਮਿਲਦੀ ਛਪਾਈ ਤੇ ਵਿਆਖਿਆ ਅਨੁਸਾਰ ਹੈ। ਹਰਬੰਸ ਸਿੰਘ PDF 92 ਵਿੱਚ ਰਾਗ ਬਿਦਿਆ ਛਾਪ ਕੇ ਸੰਗੀਤ ਦੀ ਵਿਦਿਆ ਕਰਦੇ ਹਨ। ਇਹ ਅਰਥ ਵਾਲਾ ਸਥਾਨਕ ਫ਼ਰਕ ਹੈ, ਦੋਹਾਂ ਵੱਲੋਂ ਇੱਕੋ ਪਦ ਦੀ ਪੁਸ਼ਟੀ ਨਹੀਂ।', 'V2')
assign('LEZ','/wordNotes/13/term','ਪਿੰਗੁਲਾ','O2')
pair('LEZ', 118, 'detailed',
    'The veena and sung music appear first. Then come ਮਲੇਛ speech and Vedic ways. This historical label is explained differently in the consulted glosses: Harbans Singh uses language of impurity and wildness, while Sardara Singh’s padarth names Arabic, Persian and related languages. These are reported source descriptions, not the lesson’s judgment of those languages or their speakers.',
    'ਪਹਿਲਾਂ ਬੀਨ ਅਤੇ ਗਾਇਨ ਹਨ। ਫਿਰ ਮਲੇਛ ਭਾਖਾ ਅਤੇ ਵੇਦ ਦੀ ਰੀਤ ਹੈ। ਵੇਖੇ ਪਦਾਰਥ ਇਸ ਪੁਰਾਣੇ ਨਾਂ ਨੂੰ ਵੱਖ ਖੋਲ੍ਹਦੇ ਹਨ: ਹਰਬੰਸ ਸਿੰਘ ਮਲੀਨਤਾ ਅਤੇ ਜਾਂਗਲੀ ਹੋਣ ਦੀ ਬੋਲੀ ਵਰਤਦੇ ਹਨ; ਸਰਦਾਰਾ ਸਿੰਘ ਦੇ ਪਦਾਰਥ ਅਰਬੀ, ਫ਼ਾਰਸੀ ਆਦਿ ਬੋਲੀਆਂ ਦੱਸਦੇ ਹਨ। ਇਹ ਸਰੋਤਾਂ ਦੇ ਦੱਸੇ ਵਰਣਨ ਹਨ, ਉਨ੍ਹਾਂ ਬੋਲੀਆਂ ਜਾਂ ਬੋਲਣ ਵਾਲਿਆਂ ਬਾਰੇ ਸਿੱਖਿਆ ਦਾ ਫ਼ੈਸਲਾ ਨਹੀਂ।', 'A6')
pair('LEZ', 118, 'detailed',
    'Dance is joined by naga-bani, locally explained as snake-related or snake-charmer music. Gararu concerns traditional knowledge or incantation for snake venom; obscure stories complete the line. Harbans Singh associates the last obscure-story image with an astrologer, while Sardara Singh describes hidden tales. These are literary and traditional references, not verified medical or predictive claims.',
    'ਨਾਚ ਨਾਲ ਨਾਗ ਬਾਣੀ ਹੈ, ਜਿਸ ਨੂੰ ਸਥਾਨਕ ਅਰਥ ਸੱਪਾਂ ਜਾਂ ਸਪੇਰਿਆਂ ਦੀ ਬੋਲੀ-ਸੰਗੀਤ ਨਾਲ ਜੋੜਦੇ ਹਨ। ਗਾਰੜੂ ਸੱਪ ਦੇ ਵਿਸ਼ ਲਈ ਪਰੰਪਰਾਗਤ ਵਿਦਿਆ ਜਾਂ ਮੰਤਰ ਹੈ; ਅੰਤ ਵਿੱਚ ਗੂੜ੍ਹੀਆਂ ਕਥਾਵਾਂ ਹਨ। ਹਰਬੰਸ ਸਿੰਘ ਅੰਤਲੇ ਗੂੜ੍ਹੀ ਕਥਾ ਦੇ ਬਿੰਬ ਨੂੰ ਜੋਤਸ਼ੀ ਨਾਲ ਜੋੜਦੇ ਹਨ; ਸਰਦਾਰਾ ਸਿੰਘ ਗੁੱਝੀਆਂ ਕਥਾਵਾਂ ਲੈਂਦੇ ਹਨ। ਇਹ ਸਾਹਿਤਕ ਅਤੇ ਪਰੰਪਰਾਗਤ ਜ਼ਿਕਰ ਹਨ, ਪਰਖੇ ਡਾਕਟਰੀ ਜਾਂ ਭਵਿੱਖਬਾਣੀ ਦੇ ਦਾਅਵੇ ਨਹੀਂ।', 'A16', 1)
pair('LEZ', 118, 'deep',
    'The juxtaposition places culturally familiar and unfamiliar speech within one panorama. Sardara Singh’s running arth, unlike his concrete padarth list, also uses the language of impurity for ਮਲੇਛ speech. The lesson makes that distinction visible and declines to adopt the pejorative as its own account of a people’s worth. Qualified review must assess this reporting choice. Likewise, explaining venom lore and astrological stories does not certify their efficacy or truth.',
    'ਇਹ ਜੋੜ ਜਾਣੀ ਅਤੇ ਅਣਜਾਣੀ ਸੰਸਕ੍ਰਿਤਕ ਬੋਲੀ ਨੂੰ ਇੱਕ ਪਸਾਰੇ ਵਿੱਚ ਰੱਖਦਾ ਹੈ। ਸਰਦਾਰਾ ਸਿੰਘ ਦਾ ਚੱਲਦਾ ਅਰਥ, ਉਨ੍ਹਾਂ ਦੀ ਪਦਾਰਥ ਵਾਲੀ ਖ਼ਾਸ ਬੋਲੀਆਂ ਦੀ ਸੂਚੀ ਤੋਂ ਵੱਖ, ਮਲੇਛ ਭਾਖਾ ਲਈ ਮਲੀਨਤਾ ਦੀ ਬੋਲੀ ਵੀ ਵਰਤਦਾ ਹੈ। ਸਿੱਖਿਆ ਇਹ ਫ਼ਰਕ ਦਿਖਾਉਂਦੀ ਅਤੇ ਨਿੰਦਾ ਵਾਲੇ ਸ਼ਬਦ ਨੂੰ ਲੋਕਾਂ ਦੀ ਕਦਰ ਬਾਰੇ ਆਪਣਾ ਬਿਆਨ ਨਹੀਂ ਬਣਾਉਂਦੀ। ਇਸ ਦੱਸਣ ਦੀ ਚੋਣ ਦੀ ਯੋਗ ਸਮੀਖਿਆ ਹੋਣੀ ਹੈ। ਇਸੇ ਤਰ੍ਹਾਂ ਵਿਸ਼-ਵਿਦਿਆ ਅਤੇ ਜੋਤਸ਼ੀ ਦੀਆਂ ਕਥਾਵਾਂ ਸਮਝਾਉਣਾ ਉਨ੍ਹਾਂ ਦੀ ਕਾਰਗਰਤਾ ਜਾਂ ਸੱਚਾਈ ਦੀ ਪੁਸ਼ਟੀ ਨਹੀਂ।', 'A6 A16')
pair('LEZ', 120, 'detailed',
    'Fear does not seize the One, nor can anything swallow or capture the whole Divine nature. Two salutations address You directly; ਅਭੂਤੇ is read as wondrous in both Harbans Singh’s gloss and Sardara Singh’s running explanation.',
    'ਡਰ ਪ੍ਰਭੂ ਨੂੰ ਨਹੀਂ ਫੜਦਾ ਅਤੇ ਕੋਈ ਉਸ ਦੇ ਸਮੁੱਚੇ ਸਰੂਪ ਨੂੰ ਗ੍ਰਸ ਨਹੀਂ ਸਕਦਾ। ਦੋ ਨਮਸਕਾਰਾਂ ਸਿੱਧਾ ਤੈਨੂੰ ਸੰਬੋਧਦੀਆਂ ਹਨ; ਅਭੂਤੇ ਹਰਬੰਸ ਸਿੰਘ ਦੇ ਪਦਾਰਥ ਅਤੇ ਸਰਦਾਰਾ ਸਿੰਘ ਦੇ ਚੱਲਦੇ ਅਰਥ ਦੋਹਾਂ ਵਿੱਚ ਅਸਚਰਜ ਹੈ।', 'A17', 1)

# GAU: differences of text, grammar and traditional scale.
append_pair('GAU', 123, 'deep',
    'Harbans Singh reports, within his arth at PDF 95, that Shabadarth Dasam Granth has ਵਿਤ in place of the word he cites there as ਪੁਤ; this is a variant reported through Harbans Singh, not a separately inspected third edition. The pinned ਪੁਤ੍ਰ is retained. In the last line, the house reading follows Harbans Singh; Sardara Singh reads ਗੇਹ as grasp.',
    'ਹਰਬੰਸ ਸਿੰਘ PDF 95 ਦੇ ਅਰਥ ਵਿੱਚ ਦੱਸਦੇ ਹਨ ਕਿ ਸ਼ਬਦਾਰਥ ਦਸਮ ਗ੍ਰੰਥ ਵਿੱਚ ਉੱਥੇ ਪੁਤ ਵਜੋਂ ਦੱਸੇ ਪਦ ਦੀ ਥਾਂ ਵਿਤ ਹੈ; ਇਹ ਹਰਬੰਸ ਸਿੰਘ ਰਾਹੀਂ ਮਿਲਿਆ ਪਾਠ-ਭੇਦ ਹੈ, ਵੱਖ ਤੀਜੇ ਸੰਸਕਰਨ ਦੀ ਆਪਣੀ ਜਾਂਚ ਨਹੀਂ। ਮੂਲ ਪੁਤ੍ਰ ਰੱਖਿਆ ਹੈ। ਅੰਤਲੀ ਪੰਕਤੀ ਦਾ ਘਰ ਅਰਥ ਹਰਬੰਸ ਸਿੰਘ ਅਨੁਸਾਰ ਹੈ; ਸਰਦਾਰਾ ਸਿੰਘ ਗੇਹ ਨੂੰ ਪਕੜ ਲੈਂਦੇ ਹਨ।', 'V9 A1')
pair('GAU', 124, 'simple',
    'The One is beyond caste, personal alliances, possessive attachment and identifying pictures. Birth, disguise and emotional partiality cannot confine that presence.',
    'ਪ੍ਰਭੂ ਜਾਤ, ਨਿੱਜੀ ਸਾਥ, ਮੋਹ ਦੀ ਪਕੜ ਅਤੇ ਪਛਾਣ ਬੰਨ੍ਹਦੇ ਚਿੱਤਰ ਤੋਂ ਪਰੇ ਹੈ। ਜਨਮ, ਭੇਖ ਅਤੇ ਮਨ ਦਾ ਪੱਖਪਾਤ ਉਸ ਹਾਜ਼ਰੀ ਨੂੰ ਨਹੀਂ ਘੇਰਦੇ।', 'A1')
pair('GAU', 124, 'detailed',
    'Caste and clan, an enemy and a favoured friend do not define the One. Both local running explanations read the next pair through affection and its grasp, rather than a house here. Neither a mark nor a picture can serve as the One’s enclosing identity.',
    'ਜਾਤ ਅਤੇ ਪਾਤ, ਵੈਰੀ ਅਤੇ ਚਹੇਤਾ ਮਿੱਤਰ ਪ੍ਰਭੂ ਦੀ ਪਰਿਭਾਸ਼ਾ ਨਹੀਂ। ਦੋਵੇਂ ਸਥਾਨਕ ਚੱਲਦੇ ਅਰਥ ਅਗਲੇ ਜੋੜ ਨੂੰ ਇੱਥੇ ਘਰ ਦੀ ਥਾਂ ਮੋਹ ਅਤੇ ਉਸ ਦੀ ਪਕੜ ਨਾਲ ਖੋਲ੍ਹਦੇ ਹਨ। ਚਿੰਨ੍ਹ ਅਤੇ ਚਿੱਤਰ ਵੀ ਉਸ ਦੀ ਘੇਰਨ ਵਾਲੀ ਪਛਾਣ ਨਹੀਂ ਬਣਦੇ।', 'A1')
pair('GAU', 126, 'detailed',
    'There is no dwelling in fear and no destruction of a Divine body. No beginning or ending confines the One. For ਰੂਪ ਰਾਸ, Harbans Singh reads a denial of form and its capital or stock, while Sardara Singh reads an affirmative abundance: the capital of Divine form is limitless. Neither source explains the phrase as an image or statue.',
    'ਡਰ ਦਾ ਵਾਸ ਅਤੇ ਦੇਹ ਦਾ ਨਾਸ ਉਸ ਲਈ ਨਹੀਂ। ਆਦਿ ਜਾਂ ਅੰਤ ਪ੍ਰਭੂ ਨੂੰ ਨਹੀਂ ਘੇਰਦੇ। ਰੂਪ ਰਾਸ ਲਈ ਹਰਬੰਸ ਸਿੰਘ ਰੂਪ ਅਤੇ ਉਸ ਦੀ ਮੂੜੀ ਜਾਂ ਪੂੰਜੀ ਦਾ ਨਕਾਰ ਕਰਦੇ ਹਨ; ਸਰਦਾਰਾ ਸਿੰਘ ਹਾਂ ਵਾਲੀ ਬੇਅੰਤਤਾ ਲੈਂਦੇ ਹਨ ਕਿ ਪ੍ਰਭੂ ਦੇ ਰੂਪ ਦੀ ਪੂੰਜੀ ਬੇਅੰਤ ਹੈ। ਕਿਸੇ ਸਰੋਤ ਨੇ ਇਸ ਜੋੜ ਨੂੰ ਮੂਰਤੀ ਨਹੀਂ ਕੀਤਾ।', 'M6')
append_pair('GAU', 126, 'deep',
    'The ਰੂਪ ਰਾਸ alternatives also differ grammatically: Harbans Singh continues the negations, whereas Sardara Singh affirms inexhaustible form. The overview retains the shared absence of beginning, ending and fear without presenting these two constructions as identical.',
    'ਰੂਪ ਰਾਸ ਦੇ ਵਿਕਲਪ ਵਿਆਕਰਨ ਵਿੱਚ ਵੀ ਵੱਖ ਹਨ: ਹਰਬੰਸ ਸਿੰਘ ਨਕਾਰ ਜਾਰੀ ਰੱਖਦੇ ਹਨ; ਸਰਦਾਰਾ ਸਿੰਘ ਰੂਪ ਦੀ ਅਮੁੱਕਤਾ ਮੰਨਦੇ ਹਨ। ਸੰਖੇਪ ਵਿੱਚ ਆਦਿ, ਅੰਤ ਅਤੇ ਭੈ ਦੀ ਸਾਂਝੀ ਗੈਰਹਾਜ਼ਰੀ ਹੈ; ਦੋਵੇਂ ਬਣਤਰਾਂ ਨੂੰ ਇੱਕੋ ਨਹੀਂ ਕਿਹਾ।', 'M6')
pair('GAU', 128, 'detailed',
    'Innumerable sages apply themselves to contemplation of that One, practising arduous Yoga for many kalps. Harbans Singh and Sardara Singh both explain one kalp through the traditional Puranic day of Brahma, 4,320,000,000 years. That named cosmological measure supplies the vast scale of the image; it is not presented as a modern scientific dating claim.',
    'ਅਣਗਿਣਤ ਮੁਨੀ ਉਸ ਦੇ ਧਿਆਨ ਲਈ ਜੁਟਦੇ ਅਤੇ ਕਈ ਕਲਪਾਂ ਤੱਕ ਔਖਾ ਜੋਗ ਸਾਧਦੇ ਹਨ। ਹਰਬੰਸ ਸਿੰਘ ਅਤੇ ਸਰਦਾਰਾ ਸਿੰਘ ਦੋਵੇਂ ਇੱਕ ਕਲਪ ਨੂੰ ਪੁਰਾਣਕ ਪਰੰਪਰਾ ਦੇ ਬ੍ਰਹਮਾ ਦੇ ਇੱਕ ਦਿਨ, 4 ਅਰਬ 32 ਕਰੋੜ ਵਰ੍ਹਿਆਂ, ਨਾਲ ਸਮਝਾਉਂਦੇ ਹਨ। ਇਹ ਨਾਂਵਾਲਾ ਬ੍ਰਹਿਮੰਡੀ ਮਾਪ ਬਿੰਬ ਨੂੰ ਵੱਡੀ ਅਵਧੀ ਦਿੰਦਾ ਹੈ; ਇਸ ਨੂੰ ਆਧੁਨਿਕ ਵਿਗਿਆਨਕ ਉਮਰ-ਨਿਰਧਾਰਨ ਦਾ ਦਾਅਵਾ ਨਹੀਂ ਕੀਤਾ।', 'A7', 1)
append_pair('GAU', 129, 'deep',
    'The kalps carry the traditional scale explained by both commentators at 128; the argument does not depend on pretending that the sources supply no numerical measure. The limit is on what that immense duration can secure.',
    'ਕਲਪਾਂ ਦਾ ਪਰੰਪਰਾਗਤ ਪੈਮਾਨਾ ਉਹੀ ਹੈ ਜੋ ਦੋਵੇਂ ਟੀਕਾਕਾਰ 128 ਵਿੱਚ ਖੋਲ੍ਹਦੇ ਹਨ; ਦਲੀਲ ਇਸ ਮੰਨਣ ਉੱਤੇ ਨਹੀਂ ਟਿਕਦੀ ਕਿ ਸਰੋਤ ਕੋਈ ਅੰਕੀ ਮਾਪ ਦਿੰਦੇ ਹੀ ਨਹੀਂ। ਹੱਦ ਇਹ ਹੈ ਕਿ ਇੰਨੀ ਵੱਡੀ ਅਵਧੀ ਵੀ ਕੀ ਪ੍ਰਾਪਤ ਕਰਵਾ ਸਕਦੀ ਹੈ।', 'A7')
append_pair('GAU', 130, 'deep',
    'The last-line ਕੋਕ reading is supported by Sardara Singh’s matching print and Koka-shastra explanation. Harbans Singh instead prints ਕੋਟਿ at PDF 98 and his arth refers generally to people reciting poetry and Katebs. His different printed word is retained as a source difference; the specific Koka reading is not attributed to him.',
    'ਅੰਤਲੀ ਪੰਕਤੀ ਦੇ ਕੋਕ ਅਰਥ ਨੂੰ ਸਰਦਾਰਾ ਸਿੰਘ ਦੀ ਮਿਲਦੀ ਛਪਾਈ ਅਤੇ ਕੋਕ-ਸ਼ਾਸਤਰ ਵਾਲੀ ਵਿਆਖਿਆ ਦਾ ਆਧਾਰ ਹੈ। ਹਰਬੰਸ ਸਿੰਘ PDF 98 ਵਿੱਚ ਕੋਟਿ ਛਾਪਦੇ ਹਨ ਅਤੇ ਉਨ੍ਹਾਂ ਦਾ ਅਰਥ ਆਮ ਤੌਰ ਉੱਤੇ ਲੋਕਾਂ ਦੇ ਕਾਵਿ ਤੇ ਕਤੇਬ ਕਹਿਣ ਬਾਰੇ ਹੈ। ਉਨ੍ਹਾਂ ਦਾ ਵੱਖ ਛਪਿਆ ਪਦ ਸਰੋਤ-ਭੇਦ ਵਜੋਂ ਹੈ; ਖ਼ਾਸ ਕੋਕ ਵਾਲਾ ਅਰਥ ਉਨ੍ਹਾਂ ਨੂੰ ਨਹੀਂ ਦਿੱਤਾ।', 'V3')
pair('GAU', 131, 'detailed',
    'Others subsist on greens, milk and leaves, following Sardara Singh’s explicit ਪੈ as milk. Harbans Singh’s running arth instead describes subsisting on greens and on leaves; he does not give a milk gloss here. This is a difference of construction and interpretation, not simply an abbreviated list. In either reading, the diets do not by themselves make the Divine manifest.',
    'ਹੋਰ ਸਾਗ, ਦੁੱਧ ਅਤੇ ਪੱਤਰ ਖਾਂਦੇ ਹਨ, ਸਰਦਾਰਾ ਸਿੰਘ ਦੇ ਸਪਸ਼ਟ ਪੈ ਅਰਥ ਦੁੱਧ ਅਨੁਸਾਰ। ਹਰਬੰਸ ਸਿੰਘ ਦਾ ਚੱਲਦਾ ਅਰਥ ਸਾਗ ਅਤੇ ਪੱਤਿਆਂ ਉੱਤੇ ਗੁਜ਼ਾਰਾ ਦੱਸਦਾ ਹੈ; ਉਹ ਇੱਥੇ ਦੁੱਧ ਦਾ ਅਰਥ ਨਹੀਂ ਦਿੰਦੇ। ਇਹ ਬਣਤਰ ਅਤੇ ਪੜ੍ਹਤ ਦਾ ਫ਼ਰਕ ਹੈ, ਕੇਵਲ ਸੂਚੀ ਛੋਟੀ ਕਰਨਾ ਨਹੀਂ। ਕਿਸੇ ਪੜ੍ਹਤ ਵਿੱਚ ਵੀ ਆਹਾਰ ਆਪਣੇ ਆਪ ਪ੍ਰਭੂ ਨੂੰ ਪ੍ਰਤੱਖ ਨਹੀਂ ਕਰਦੇ।', 'A14', 1)
word('GAU', 6,
    'Sardara Singh explicitly gives milk. Harbans Singh’s running arth instead has subsistence on greens and on leaves, without a milk gloss. The lesson follows Sardara Singh’s local reading while preserving that grammatical alternative.',
    'ਸਰਦਾਰਾ ਸਿੰਘ ਸਪਸ਼ਟ ਦੁੱਧ ਕਰਦੇ ਹਨ। ਹਰਬੰਸ ਸਿੰਘ ਦੇ ਚੱਲਦੇ ਅਰਥ ਵਿੱਚ ਦੁੱਧ ਦੇ ਅਰਥ ਤੋਂ ਬਿਨਾ ਸਾਗ ਅਤੇ ਪੱਤਿਆਂ ਉੱਤੇ ਗੁਜ਼ਾਰਾ ਹੈ। ਸਿੱਖਿਆ ਸਰਦਾਰਾ ਸਿੰਘ ਦੀ ਸਥਾਨਕ ਪੜ੍ਹਤ ਅਨੁਸਾਰ ਹੈ ਅਤੇ ਬਣਤਰ ਦਾ ਉਹ ਵਿਕਲਪ ਵੀ ਰੱਖਦੀ ਹੈ।', 'A14')
pair('GAU', 134, 'detailed',
    'Following Sardara Singh’s explicit running explanation, some wander from pilgrimage place to pilgrimage place while caught in delusion. Harbans Singh’s running arth describes the wandering without that explicit qualification. Others perform fire offerings or acts directed to deities. The lesson’s delusion reading is therefore attributed, not presented as an identical wording in both sources.',
    'ਸਰਦਾਰਾ ਸਿੰਘ ਦੇ ਸਪਸ਼ਟ ਚੱਲਦੇ ਅਰਥ ਅਨੁਸਾਰ ਕਈ ਭਰਮ ਵਿੱਚ ਤੀਰਥ ਤੋਂ ਤੀਰਥ ਫਿਰਦੇ ਹਨ। ਹਰਬੰਸ ਸਿੰਘ ਦਾ ਚੱਲਦਾ ਅਰਥ ਇਸ ਸਪਸ਼ਟ ਵਿਸ਼ੇਸ਼ਣ ਤੋਂ ਬਿਨਾ ਫਿਰਨਾ ਦੱਸਦਾ ਹੈ। ਹੋਰ ਅਗਨਿ-ਹੋਮ ਜਾਂ ਦੇਵਤਿਆਂ ਨਾਲ ਜੁੜੇ ਕਰਮ ਕਰਦੇ ਹਨ। ਇਸ ਲਈ ਸਿੱਖਿਆ ਦਾ ਭਰਮ ਵਾਲਾ ਅਰਥ ਨਾਂ ਨਾਲ ਹੈ, ਦੋਵੇਂ ਸਰੋਤਾਂ ਦੀ ਇੱਕੋ ਬੋਲੀ ਵਜੋਂ ਨਹੀਂ।', 'A15')
append_pair('GAU', 134, 'deep',
    'At the close Sardara Singh prints ਪਾਇ ਤਨਿ ਪਾਰ where the pinned row has ਪਾਯਤ ਨ ਪਾਰ, and glosses ਤਨਿ with a momentary or very slight sense. The pinned negative wording remains unchanged; the different division of the printed words is visible for qualified textual review.',
    'ਅੰਤ ਵਿੱਚ ਮੂਲ ਪਾਯਤ ਨ ਪਾਰ ਦੇ ਥਾਂ ਸਰਦਾਰਾ ਸਿੰਘ ਪਾਇ ਤਨਿ ਪਾਰ ਛਾਪਦੇ ਅਤੇ ਤਨਿ ਨੂੰ ਛਿਨਕ ਜਾਂ ਰਤਾ ਕੁ ਭੀ ਦੇ ਭਾਵ ਨਾਲ ਖੋਲ੍ਹਦੇ ਹਨ। ਮੂਲ ਦਾ ਨਕਾਰ ਵਾਲਾ ਪਾਠ ਬਦਲਿਆ ਨਹੀਂ; ਛਪੇ ਸ਼ਬਦਾਂ ਦੀ ਵੱਖ ਵੰਡ ਯੋਗ ਪਾਠਕ ਸਮੀਖਿਆ ਲਈ ਸਾਹਮਣੇ ਹੈ।', 'V11')
pair('GAU', 136, 'detailed',
    'Some sing in yaksha and gandharva styles. Others offer incense, lamps and argh. Harbans Singh’s local list for argh names water, milk, kusha grass, curd, mustard, rice and barley; Sardara Singh explains it more broadly as worship materials. The list describes the cited ceremony and does not prescribe its performance.',
    'ਕਈ ਜਛਾਂ ਅਤੇ ਗੰਧਰਬਾਂ ਦੀ ਰੀਤ ਨਾਲ ਗਾਉਂਦੇ ਹਨ। ਹੋਰ ਧੂਪ, ਦੀਪ ਅਤੇ ਅਰਘ ਦਿੰਦੇ ਹਨ। ਹਰਬੰਸ ਸਿੰਘ ਦੀ ਅਰਘ ਵਾਲੀ ਸਥਾਨਕ ਸੂਚੀ ਵਿੱਚ ਜਲ, ਦੁੱਧ, ਕੁਸ਼ਾ, ਦਹੀਂ, ਸਰ੍ਹੋਂ, ਚਾਵਲ ਅਤੇ ਜੌਂ ਹਨ; ਸਰਦਾਰਾ ਸਿੰਘ ਵੱਡੇ ਭਾਵ ਵਿੱਚ ਪੂਜਾ-ਸਮੱਗਰੀ ਕਰਦੇ ਹਨ। ਸੂਚੀ ਦੱਸੀ ਰੀਤ ਦਾ ਵਰਣਨ ਹੈ, ਉਸ ਨੂੰ ਕਰਨ ਦੀ ਹਦਾਇਤ ਨਹੀਂ।', 'A16', 1)
pair('GAU', 138, 'detailed',
    'Some dwell in water or expose themselves to fire’s heat; Harbans Singh specifies the traditional five-fire austerity in his running arth. Others recite while hanging inverted. Both commentaries take the local uradh-latkant image as upside-down hanging; the acts are described, not prescribed.',
    'ਕਈ ਜਲ ਵਿੱਚ ਰਹਿੰਦੇ ਜਾਂ ਅੱਗ ਦਾ ਤਾਪ ਸਹਿੰਦੇ ਹਨ; ਹਰਬੰਸ ਸਿੰਘ ਚੱਲਦੇ ਅਰਥ ਵਿੱਚ ਪਰੰਪਰਾਗਤ ਪੰਚ-ਅਗਨੀ ਤਪ ਖ਼ਾਸ ਦੱਸਦੇ ਹਨ। ਹੋਰ ਮੂੰਧੇ ਲਟਕ ਕੇ ਜਾਪ ਕਰਦੇ ਹਨ। ਦੋਵੇਂ ਟੀਕੇ ਇੱਥੇ ਉਰਧ ਲਟਕੰਤ ਨੂੰ ਪੁੱਠੇ ਲਟਕਣਾ ਲੈਂਦੇ ਹਨ; ਕੰਮ ਵਰਣੇ ਹਨ, ਕਰਨ ਲਈ ਨਹੀਂ ਦਿੱਤੇ।', 'A16', 1)
append_pair('GAU', 139, 'deep',
    'Both consulted prints have ਜਪਤ ਜੋਗ where the pinned first line has ਕਰਤ ਜੋਗ; the teaching preserves the latter. Sardara Singh again gives the traditional kalp as Brahma’s day of 4,320,000,000 years. That source-reported number intensifies duration without becoming a modern calculation of how long a historical person practised.',
    'ਦੋਵੇਂ ਵੇਖੇ ਛਪੇ ਪਾਠ ਪਹਿਲੀ ਪੰਕਤੀ ਦੇ ਮੂਲ ਕਰਤ ਜੋਗ ਦੀ ਥਾਂ ਜਪਤ ਜੋਗ ਦਿੰਦੇ ਹਨ; ਸਿੱਖਿਆ ਮੂਲ ਰੱਖਦੀ ਹੈ। ਸਰਦਾਰਾ ਸਿੰਘ ਫਿਰ ਪਰੰਪਰਾਗਤ ਕਲਪ ਨੂੰ ਬ੍ਰਹਮਾ ਦਾ 4 ਅਰਬ 32 ਕਰੋੜ ਵਰ੍ਹਿਆਂ ਦਾ ਦਿਨ ਕਰਦੇ ਹਨ। ਸਰੋਤ ਦਾ ਇਹ ਅੰਕ ਅਵਧੀ ਵਧਾਉਂਦਾ ਹੈ; ਕਿਸੇ ਇਤਿਹਾਸਕ ਮਨੁੱਖ ਦੇ ਅਭਿਆਸ ਦੀ ਆਧੁਨਿਕ ਮਿਆਦ-ਗਿਣਤੀ ਨਹੀਂ ਬਣਦਾ।', 'V4 A7')
pair('GAU', 140, 'detailed',
    'Without the power of bhagti, the One does not come within the seeker’s grasp, however many fire offerings, sacrifices and gifts are made. Harbans Singh glosses ਪਾਨ as hand; Sardara Singh explains the clause as not coming under one’s control. The literal gloss and the clause-level explanation are distinct but support the shared grasp image.',
    'ਭਗਤੀ ਦੀ ਸ਼ਕਤੀ ਤੋਂ ਬਿਨਾ ਪ੍ਰਭੂ ਖੋਜੀ ਦੀ ਪਕੜ ਵਿੱਚ ਨਹੀਂ ਆਉਂਦਾ, ਭਾਵੇਂ ਬਹੁਤ ਹੋਮ, ਯੱਗ ਅਤੇ ਦਾਨ ਹੋਣ। ਹਰਬੰਸ ਸਿੰਘ ਪਾਨ ਨੂੰ ਹੱਥ ਕਰਦੇ ਹਨ; ਸਰਦਾਰਾ ਸਿੰਘ ਉਪਵਾਕ ਨੂੰ ਆਪਣੇ ਵੱਸ ਵਿੱਚ ਨਾ ਆਉਣਾ ਸਮਝਾਉਂਦੇ ਹਨ। ਸ਼ਬਦੀ ਅਰਥ ਅਤੇ ਪੂਰੇ ਉਪਵਾਕ ਦੀ ਵਿਆਖਿਆ ਵੱਖ ਹਨ, ਪਰ ਪਕੜ ਦੇ ਸਾਂਝੇ ਬਿੰਬ ਨੂੰ ਆਧਾਰ ਦਿੰਦੇ ਹਨ।', 'A17')
word('GAU', 11,
    'Harbans Singh gives hand; Sardara Singh explains not coming under one’s control. The former is a word gloss and the latter a clause reading. The line denies that offerings without devotion secure the One.',
    'ਹਰਬੰਸ ਸਿੰਘ ਹੱਥ ਕਰਦੇ ਹਨ; ਸਰਦਾਰਾ ਸਿੰਘ ਆਪਣੇ ਵੱਸ ਵਿੱਚ ਨਾ ਆਉਣਾ ਸਮਝਾਉਂਦੇ ਹਨ। ਪਹਿਲਾ ਪਦ ਦਾ ਅਰਥ ਹੈ, ਦੂਜਾ ਉਪਵਾਕ ਦੀ ਪੜ੍ਹਤ। ਪੰਕਤੀ ਨਕਾਰਦੀ ਹੈ ਕਿ ਭਗਤੀ ਤੋਂ ਬਿਨਾ ਭੇਟਾਂ ਨਾਲ ਪ੍ਰਭੂ ਆਪਣੇ ਵੱਸ ਆ ਜਾਂਦਾ ਹੈ।', 'A17')

# TKA: remove false witness claims and display genuinely distinct readings.
pair('TKA', 141, 'detailed',
    'The opening gathers hosts in praise. Sardara Singh reads ਜੁਅੰ as joining or assembling, without a separate bowing gloss. Harbans Singh here gives youths or warriors; his celestial-class gloss occurs later at 149 and must not be carried back to this line. Meru, the underworld and earth tremble before the One: even apparently stable regions are dependent.',
    'ਆਰੰਭ ਸਮੂਹਾਂ ਨੂੰ ਜੈਕਾਰ ਵਿੱਚ ਇਕੱਠਾ ਕਰਦਾ ਹੈ। ਸਰਦਾਰਾ ਸਿੰਘ ਜੁਅੰ ਨੂੰ ਜੁੜਨਾ ਜਾਂ ਇਕੱਠੇ ਹੋਣਾ ਲੈਂਦੇ ਹਨ; ਝੁਕਣ ਦਾ ਵੱਖ ਅਰਥ ਨਹੀਂ ਦਿੰਦੇ। ਹਰਬੰਸ ਸਿੰਘ ਇੱਥੇ ਜੁਆਨ ਜਾਂ ਜੋਧੇ ਕਰਦੇ ਹਨ; ਉਨ੍ਹਾਂ ਦਾ ਦੈਵੀ ਜਾਤ ਵਾਲਾ ਅਰਥ ਅੱਗੇ 149 ਵਿੱਚ ਹੈ, ਇਸ ਪੰਕਤੀ ਵਿੱਚ ਨਹੀਂ ਚੁੱਕਣਾ। ਮੇਰੁ, ਪਾਤਾਲ ਅਤੇ ਧਰਤੀ ਉਸ ਦੇ ਭੈ ਵਿੱਚ ਕੰਬਦੇ ਹਨ: ਟਿਕੇ ਦਿੱਸਦੇ ਖੇਤਰ ਵੀ ਅਧੀਨ ਹਨ।', 'M2')
pair('TKA', 141, 'detailed',
    'Ascetics throughout water and land practise austerity toward that One. Indra, Kubera and Bal proclaim the Divine blessed. Both commentaries identify Bal as a king; Sardara Singh specifically calls him the king of the underworld. The final word is therefore not reduced to an abstract mention of strength.',
    'ਜਲ ਅਤੇ ਥਲ ਦੇ ਸਾਰੇ ਤਪੱਸਵੀ ਉਸ ਲਈ ਤਪ ਕਰਦੇ ਹਨ। ਇੰਦ੍ਰ, ਕੁਬੇਰ ਅਤੇ ਬਲ ਉਸ ਨੂੰ ਧੰਨ ਕਹਿੰਦੇ ਹਨ। ਦੋਵੇਂ ਟੀਕੇ ਬਲ ਨੂੰ ਰਾਜਾ ਪਛਾਣਦੇ ਹਨ; ਸਰਦਾਰਾ ਸਿੰਘ ਖ਼ਾਸ ਪਾਤਾਲ ਦਾ ਰਾਜਾ ਕਹਿੰਦੇ ਹਨ। ਇਸ ਲਈ ਅੰਤਲਾ ਪਦ ਕੇਵਲ ਬਲ ਦੀ ਅਮੂਰਤ ਗੱਲ ਨਹੀਂ ਬਣਾਇਆ।', 'A17', 1)
word('TKA', 0,
    'At 141 Harbans Singh gives youths or warriors; Sardara Singh gives joined or assembled. Harbans Singh’s celestial-class explanation belongs to 149 instead. Sardara Singh’s joining gloss does not add bowing at either locus.',
    '141 ਵਿੱਚ ਹਰਬੰਸ ਸਿੰਘ ਜੁਆਨ ਜਾਂ ਜੋਧੇ ਅਤੇ ਸਰਦਾਰਾ ਸਿੰਘ ਜੁੜੇ ਜਾਂ ਇਕੱਠੇ ਹੋਏ ਕਰਦੇ ਹਨ। ਹਰਬੰਸ ਸਿੰਘ ਦਾ ਦੈਵੀ ਜਾਤ ਵਾਲਾ ਅਰਥ 149 ਦਾ ਹੈ। ਸਰਦਾਰਾ ਸਿੰਘ ਦੇ ਜੁੜਨ ਵਾਲੇ ਅਰਥ ਵਿੱਚ ਕਿਸੇ ਥਾਂ ਝੁਕਣ ਦਾ ਵਾਧਾ ਨਹੀਂ।', 'M2')
word('TKA', 1,
    'Bal is named as a king by both commentators beside Indra and Kubera. The specific identification as ruler of the underworld is Sardara Singh’s; the word is not reduced to abstract strength.',
    'ਇੰਦ੍ਰ ਅਤੇ ਕੁਬੇਰ ਦੇ ਨਾਲ ਦੋਵੇਂ ਟੀਕਾਕਾਰ ਬਲ ਨੂੰ ਰਾਜਾ ਕਹਿੰਦੇ ਹਨ। ਖ਼ਾਸ ਪਾਤਾਲ ਦੇ ਰਾਜੇ ਦੀ ਪਛਾਣ ਸਰਦਾਰਾ ਸਿੰਘ ਦੀ ਹੈ; ਪਦ ਨੂੰ ਅਮੂਰਤ ਸ਼ਕਤੀ ਮਾਤਰ ਨਹੀਂ ਕੀਤਾ।', 'A17')
pair('TKA', 142, 'deep',
    'Dayaal is essential to the movement: compassion and creation turn independence toward relationship. Harbans Singh’s local wording for ਅਪਾਲ is ਪਾਲਣ ਤੋਂ ਰਹਿਤ. This lesson interprets its direction contextually as not depending on another’s nurture, rather than claiming that the bare gloss itself resolves active and passive senses. That interpretation remains for qualified review and must not be used to deny the Creator’s care for creatures.',
    'ਦਇਆਲ ਛੰਦ ਦੀ ਚਾਲ ਲਈ ਲਾਜ਼ਮੀ ਹੈ: ਦਇਆ ਅਤੇ ਰਚਨਾ ਸੁਤੰਤਰਤਾ ਨੂੰ ਸੰਬੰਧ ਵੱਲ ਮੋੜਦੀਆਂ ਹਨ। ਹਰਬੰਸ ਸਿੰਘ ਅਪਾਲ ਲਈ ਸਥਾਨਕ ਪਦਾਰਥ ਪਾਲਣ ਤੋਂ ਰਹਿਤ ਦਿੰਦੇ ਹਨ। ਇਹ ਸਿੱਖਿਆ ਪ੍ਰਸੰਗ ਅਨੁਸਾਰ ਉਸ ਦੀ ਦਿਸ਼ਾ ਹੋਰ ਦੀ ਪਾਲਣਾ ਦਾ ਮੁਥਾਜ ਨਾ ਹੋਣਾ ਲੈਂਦੀ ਹੈ; ਇਹ ਨਹੀਂ ਮੰਨਦੀ ਕਿ ਖਾਲੀ ਪਦਾਰਥ ਨੇ ਕਰਤਾ ਅਤੇ ਕਰਮ ਦੀ ਦਿਸ਼ਾ ਆਪੇ ਨਿਸ਼ਚਿਤ ਕਰ ਦਿੱਤੀ। ਇਹ ਪੜ੍ਹਤ ਯੋਗ ਸਮੀਖਿਆ ਲਈ ਹੈ ਅਤੇ ਇਸ ਤੋਂ ਰਚਨਹਾਰ ਦੀ ਜੀਵਾਂ ਲਈ ਸੰਭਾਲ ਨਹੀਂ ਨਕਾਰਨੀ।', 'A3')
word('TKA', 2,
    'Harbans Singh gives ਪਾਲਣ ਤੋਂ ਰਹਿਤ. Reading this as independence from another’s nurture is the lesson’s contextual interpretation, not an explicit grammatical resolution in that brief gloss. It remains for qualified review.',
    'ਹਰਬੰਸ ਸਿੰਘ ਪਾਲਣ ਤੋਂ ਰਹਿਤ ਕਰਦੇ ਹਨ। ਇਸ ਨੂੰ ਹੋਰ ਦੀ ਪਾਲਣਾ ਤੋਂ ਸੁਤੰਤਰਤਾ ਪੜ੍ਹਨਾ ਸਿੱਖਿਆ ਦੀ ਪ੍ਰਸੰਗੀ ਵਿਆਖਿਆ ਹੈ; ਉਸ ਛੋਟੇ ਪਦਾਰਥ ਵਿੱਚ ਵਿਆਕਰਨ ਦੀ ਦਿਸ਼ਾ ਦਾ ਸਪਸ਼ਟ ਫ਼ੈਸਲਾ ਨਹੀਂ। ਇਹ ਯੋਗ ਸਮੀਖਿਆ ਲਈ ਰਹਿੰਦਾ ਹੈ।', 'A3')
pair('TKA', 144, 'detailed',
    'Illness, sorrow, enjoyment and fear are absent in the third-line reading selected from Harbans Singh’s running arth. His last-line arth denies distress, a discoverable final secret, cutting and destruction. These are attributed local choices; the source’s padarth and Sardara Singh’s explanation differ in the particulars, as the Deep reading records.',
    'ਤੀਜੀ ਪੰਕਤੀ ਲਈ ਹਰਬੰਸ ਸਿੰਘ ਦੇ ਚੱਲਦੇ ਅਰਥ ਤੋਂ ਚੁਣੀ ਪੜ੍ਹਤ ਵਿੱਚ ਰੋਗ, ਸੋਗ, ਭੋਗ ਅਤੇ ਭੈ ਨਹੀਂ। ਉਨ੍ਹਾਂ ਦਾ ਅੰਤਲੀ ਪੰਕਤੀ ਵਾਲਾ ਚੱਲਦਾ ਅਰਥ ਕਲੇਸ਼, ਪੂਰਾ ਜਾਣਿਆ ਭੇਦ, ਛੇਦ ਅਤੇ ਨਾਸ ਨਕਾਰਦਾ ਹੈ। ਇਹ ਨਾਂਵਾਲੀਆਂ ਸਥਾਨਕ ਚੋਣਾਂ ਹਨ; ਉਸੇ ਸਰੋਤ ਦੇ ਪਦਾਰਥ ਅਤੇ ਸਰਦਾਰਾ ਸਿੰਘ ਦੀ ਵਿਆਖਿਆ ਦੇ ਵੇਰਵੇ ਵੱਖ ਹਨ, ਜੋ ਗਹਿਰੀ ਪੜ੍ਹਤ ਵਿੱਚ ਦੱਸੇ ਹਨ।', 'V5 A9', 1)
pair('TKA', 144, 'deep',
    'The compassionate creator of 142 remains the context of these denials. The local words resist a single flattened glossary. For the pinned ਭੁਯੰ, Harbans Singh’s running arth gives fear; Sardara Singh instead prints ਭੁਜੰਗ and explains absence of even a trace in the enjoyment clause. At the last line Harbans Singh’s padarth gives ਛੇਦ as fear and ਛਯੰ as distress, while his running arth gives cutting and destruction. Sardara Singh gives ਛਯੰ as shadow or effect and denies the effect of cutting. The teaching identifies its selected running-arth reading without claiming that these alternatives are identical or changing the original.',
    'ਇਨ੍ਹਾਂ ਨਕਾਰਾਂ ਦਾ ਪ੍ਰਸੰਗ 142 ਦਾ ਦਇਆਲ ਰਚਨਹਾਰ ਰਹਿੰਦਾ ਹੈ। ਸਥਾਨਕ ਪਦ ਇੱਕੋ ਚਪਟੀ ਸ਼ਬਦ-ਸੂਚੀ ਵਿੱਚ ਨਹੀਂ ਆਉਂਦੇ। ਮੂਲ ਭੁਯੰ ਲਈ ਹਰਬੰਸ ਸਿੰਘ ਦਾ ਚੱਲਦਾ ਅਰਥ ਭੈ ਦਿੰਦਾ ਹੈ; ਸਰਦਾਰਾ ਸਿੰਘ ਭੁਜੰਗ ਛਾਪ ਕੇ ਭੋਗ ਵਾਲੇ ਉਪਵਾਕ ਵਿੱਚ ਲੇਸ ਤੱਕ ਨਾ ਹੋਣਾ ਖੋਲ੍ਹਦੇ ਹਨ। ਅੰਤਲੀ ਪੰਕਤੀ ਲਈ ਹਰਬੰਸ ਸਿੰਘ ਦੇ ਪਦਾਰਥ ਵਿੱਚ ਛੇਦ ਡਰ ਅਤੇ ਛਯੰ ਤਕਲੀਫ਼ ਹੈ, ਪਰ ਚੱਲਦਾ ਅਰਥ ਛੇਦ ਅਤੇ ਨਾਸ ਕਰਦਾ ਹੈ। ਸਰਦਾਰਾ ਸਿੰਘ ਛਯੰ ਨੂੰ ਛਾਇਆ ਜਾਂ ਪ੍ਰਭਾਵ ਲੈ ਕੇ ਛੇਦ ਦਾ ਪ੍ਰਭਾਵ ਨਕਾਰਦੇ ਹਨ। ਸਿੱਖਿਆ ਚੁਣੀ ਚੱਲਦੇ-ਅਰਥ ਵਾਲੀ ਪੜ੍ਹਤ ਪਛਾਣਦੀ ਹੈ; ਇਨ੍ਹਾਂ ਵਿਕਲਪਾਂ ਨੂੰ ਇੱਕੋ ਨਹੀਂ ਕਹਿੰਦੀ ਅਤੇ ਮੂਲ ਨਹੀਂ ਬਦਲਦੀ।', 'V5 A9')
word('TKA', 5,
    'The provisional fear reading follows Harbans Singh’s running arth at PDF104, printed99. Sardara Singh instead prints ਭੁਜੰਗ and glosses the clause through absence of even a trace. The pinned ਭੁਯੰ is unchanged; the lexical and printed differences require qualified review.',
    'ਆਰਜ਼ੀ ਭੈ ਵਾਲਾ ਅਰਥ ਹਰਬੰਸ ਸਿੰਘ ਦੇ PDF104, ਛਪੇ99 ਦੇ ਚੱਲਦੇ ਅਰਥ ਅਨੁਸਾਰ ਹੈ। ਸਰਦਾਰਾ ਸਿੰਘ ਭੁਜੰਗ ਛਾਪਦੇ ਅਤੇ ਉਪਵਾਕ ਵਿੱਚ ਲੇਸ ਤੱਕ ਨਾ ਹੋਣਾ ਖੋਲ੍ਹਦੇ ਹਨ। ਮੂਲ ਭੁਯੰ ਬਦਲਿਆ ਨਹੀਂ; ਸ਼ਬਦੀ ਅਤੇ ਛਪੇ ਭੇਦ ਦੀ ਯੋਗ ਸਮੀਖਿਆ ਲੋੜੀਂਦੀ ਹੈ।', 'V5 A9')
pair('TKA', 145, 'detailed',
    'The Divine is spoken of as free from attachment, envy and illness; Harbans Singh reads rekh as envy here. For the closing ਦੋਖ ਗਣੰ, this lesson follows Sardara Singh’s reading that no fault is counted against the One. Harbans Singh instead makes the One the subject who does not reckon others’ faults. The change of subject remains visible.',
    'ਪ੍ਰਭੂ ਨੂੰ ਰਾਗ, ਈਰਖਾ ਅਤੇ ਰੋਗ ਤੋਂ ਰਹਿਤ ਆਖਿਆ ਹੈ; ਹਰਬੰਸ ਸਿੰਘ ਇੱਥੇ ਰੇਖ ਨੂੰ ਈਰਖਾ ਲੈਂਦੇ ਹਨ। ਅੰਤਲੇ ਦੋਖ ਗਣੰ ਲਈ ਸਿੱਖਿਆ ਸਰਦਾਰਾ ਸਿੰਘ ਦੀ ਪੜ੍ਹਤ ਅਨੁਸਾਰ ਹੈ ਕਿ ਇੱਕ ਉੱਤੇ ਕੋਈ ਦੋਖ ਨਹੀਂ ਗਿਣਿਆ ਜਾਂਦਾ। ਹਰਬੰਸ ਸਿੰਘ ਪ੍ਰਭੂ ਨੂੰ ਕਰਤਾ ਬਣਾ ਕੇ ਕਰਦੇ ਹਨ ਕਿ ਉਹ ਹੋਰਾਂ ਦੇ ਦੋਸ਼ ਨਹੀਂ ਵਿਚਾਰਦਾ। ਕਰਤਾ ਦੀ ਬਦਲੀ ਸਪਸ਼ਟ ਰੱਖੀ ਹੈ।', 'A10', 1)
pair('TKA', 146, 'simple',
    'The One unfolds the universe, its four directions and nine regions, creates contrasting qualities, and shines through its own power.',
    'ਇੱਕ ਪ੍ਰਭੂ ਬ੍ਰਹਿਮੰਡ, ਉਸ ਦੀਆਂ ਚਾਰ ਦਿਸ਼ਾਵਾਂ ਅਤੇ ਨੌਂ ਖੰਡ ਪਸਾਰਦਾ, ਵੱਖ ਗੁਣ ਰਚਦਾ ਅਤੇ ਆਪਣੇ ਪ੍ਰਕਾਸ਼ ਨਾਲ ਪ੍ਰਚੰਡ ਹੈ।', 'O1')
pair('TKA', 146, 'detailed',
    'Rajas and tamas are created qualities. For tej and atej, Harbans Singh gives day and night; a bracket within his padarth reports that some others also interpret conscious and inert. Sardara Singh gives fire and water. The final line praises the One’s own self-illumined, powerful nature rather than dependence on these created opposites.',
    'ਰਜ ਅਤੇ ਤਮ ਰਚੇ ਗੁਣ ਹਨ। ਤੇਜ ਅਤੇ ਅਤੇਜ ਲਈ ਹਰਬੰਸ ਸਿੰਘ ਦਿਨ ਅਤੇ ਰਾਤ ਕਰਦੇ ਹਨ; ਉਨ੍ਹਾਂ ਦੇ ਪਦਾਰਥ ਦੇ ਕੋਠੇ ਵਿੱਚ ਦੱਸਿਆ ਹੈ ਕਿ ਕੁਝ ਹੋਰ ਚੇਤਨ ਅਤੇ ਜੜ੍ਹ ਅਰਥ ਵੀ ਕਰਦੇ ਹਨ। ਸਰਦਾਰਾ ਸਿੰਘ ਅੱਗ ਅਤੇ ਪਾਣੀ ਲੈਂਦੇ ਹਨ। ਅੰਤਲੀ ਪੰਕਤੀ ਪ੍ਰਭੂ ਦੇ ਆਪਣੇ ਪ੍ਰਕਾਸ਼ਮਾਨ, ਪ੍ਰਚੰਡ ਸਰੂਪ ਦੀ ਉਸਤਤ ਹੈ, ਇਨ੍ਹਾਂ ਰਚੇ ਵਿਰੋਧਾਂ ਉੱਤੇ ਨਿਰਭਰਤਾ ਦੀ ਨਹੀਂ।', 'A17', 1)
append_pair('TKA', 146, 'deep',
    'Compare 154: both printed witnesses there have ਚਤੁਰਦਿਸ but explain fourteen worlds, whereas this line contrasts pinned ਦਿਸ ਚਾਰ with their ਦਸ ਚਾਰ. The related directional and numerical expressions need qualified comparison; one occurrence cannot silently repair the other.',
    '154 ਨਾਲ ਤੁਲਨਾ ਕਰੋ: ਉੱਥੇ ਦੋਵੇਂ ਛਪੀਆਂ ਗਵਾਹੀਆਂ ਚਤੁਰਦਿਸ ਰੱਖ ਕੇ ਚੌਦਾਂ ਲੋਕ ਕਰਦੀਆਂ ਹਨ; ਇੱਥੇ ਮੂਲ ਦਿਸ ਚਾਰ ਅਤੇ ਉਨ੍ਹਾਂ ਦੇ ਦਸ ਚਾਰ ਦਾ ਭੇਦ ਹੈ। ਜੁੜੇ ਦਿਸ਼ਾ ਅਤੇ ਅੰਕ ਵਾਲੇ ਪਦਾਂ ਦਾ ਯੋਗ ਮਿਲਾਨ ਲੋੜੀਂਦਾ ਹੈ; ਇੱਕ ਥਾਂ ਤੋਂ ਦੂਜੀ ਚੁੱਪਚਾਪ ਨਹੀਂ ਸੋਧਣੀ।', 'V7')
word('TKA', 7,
    'Harbans Singh gives day/night, and a bracket in his padarth reports other interpreters’ conscious/inert reading. It is not a footnote. Sardara Singh gives fire/water. These attributions remain distinct.',
    'ਹਰਬੰਸ ਸਿੰਘ ਦਿਨ/ਰਾਤ ਕਰਦੇ ਹਨ ਅਤੇ ਪਦਾਰਥ ਦੇ ਕੋਠੇ ਵਿੱਚ ਹੋਰ ਵਿਆਖਿਆਕਾਰਾਂ ਦੇ ਚੇਤਨ/ਜੜ੍ਹ ਅਰਥ ਦੱਸਦੇ ਹਨ। ਇਹ ਪੈਰ-ਟਿੱਪਣੀ ਨਹੀਂ। ਸਰਦਾਰਾ ਸਿੰਘ ਅੱਗ/ਪਾਣੀ ਕਰਦੇ ਹਨ। ਇਹ ਨਾਂਵਾਲੀਆਂ ਪੜ੍ਹਤਾਂ ਵੱਖ ਹਨ।', 'A17')
pair('TKA', 147, 'detailed',
    'The opening names oceans, mountains and the mountain-king. Its last ਨਗੰ is provisionally associated here with that mountain series, but neither consulted commentary supplies that exact noun-gloss: Harbans Singh prints ਨਰੰ and reads human beings; Sardara Singh prints ਨਗੀ and glosses fashioned or created. The pinned word remains unresolved for qualified lexical review. Yakshas, gandharvas, Shesh the serpent-king and other snakes follow.',
    'ਆਰੰਭ ਸਮੁੰਦਰ, ਪਰਬਤ ਅਤੇ ਪਰਬਤ-ਰਾਜ ਦੇ ਨਾਂ ਲੈਂਦਾ ਹੈ। ਇਸ ਦਾ ਅੰਤਲਾ ਨਗੰ ਇੱਥੇ ਆਰਜ਼ੀ ਤੌਰ ਉੱਤੇ ਪਰਬਤਾਂ ਦੀ ਲੜੀ ਨਾਲ ਜੋੜਿਆ ਹੈ, ਪਰ ਕਿਸੇ ਵੇਖੇ ਟੀਕੇ ਨੇ ਇਸੇ ਨਾਂਵ ਦਾ ਸਿੱਧਾ ਅਰਥ ਨਹੀਂ ਦਿੱਤਾ: ਹਰਬੰਸ ਸਿੰਘ ਨਰੰ ਛਾਪ ਕੇ ਮਨੁੱਖ ਕਰਦੇ ਹਨ; ਸਰਦਾਰਾ ਸਿੰਘ ਨਗੀ ਛਾਪ ਕੇ ਸਾਜਿਆ ਹੈ ਅਰਥ ਦਿੰਦੇ ਹਨ। ਮੂਲ ਪਦ ਦੀ ਯੋਗ ਸ਼ਬਦੀ ਸਮੀਖਿਆ ਅਜੇ ਬਾਕੀ ਹੈ। ਅੱਗੇ ਜਛ, ਗੰਧਰਬ, ਸ਼ੇਸ਼ਨਾਗ ਅਤੇ ਹੋਰ ਸੱਪ ਹਨ।', 'M4')
pair('TKA', 147, 'deep',
    'The two final-line readings differ in grammar: one continues the list of beings, the other turns directly to the nurturer. Both make creaturely strength dependent, but they remain distinguishable. The first line has three witness forms—pinned ਨਗੰ, Harbans Singh’s ਨਰੰ, Sardara Singh’s ਨਗੀ—and the latter is explained as a verb. The draft’s provisional mountain association is its own contextual choice, not agreement claimed from these two commentaries; no witness form is substituted into the original.',
    'ਅੰਤਲੀ ਪੰਕਤੀ ਦੇ ਦੋ ਅਰਥ ਵਿਆਕਰਨ ਵਿੱਚ ਵੱਖ ਹਨ: ਇੱਕ ਜੀਵਾਂ ਦੀ ਸੂਚੀ ਜਾਰੀ ਰੱਖਦਾ ਹੈ, ਦੂਜਾ ਸਿੱਧਾ ਪਾਲਕ ਵੱਲ ਮੁੜਦਾ ਹੈ। ਦੋਵੇਂ ਜੀਵ ਦਾ ਬਲ ਅਧੀਨ ਕਰਦੇ ਹਨ, ਪਰ ਵੱਖ ਪਛਾਣੇ ਰਹਿੰਦੇ ਹਨ। ਪਹਿਲੀ ਪੰਕਤੀ ਵਿੱਚ ਤਿੰਨ ਗਵਾਹੀ-ਰੂਪ ਹਨ: ਮੂਲ ਨਗੰ, ਹਰਬੰਸ ਸਿੰਘ ਦਾ ਨਰੰ ਅਤੇ ਸਰਦਾਰਾ ਸਿੰਘ ਦਾ ਨਗੀ; ਅੰਤਲਾ ਕਿਰਿਆ ਵਜੋਂ ਸਮਝਾਇਆ ਹੈ। ਮਸੌਦੇ ਦਾ ਪਰਬਤ ਨਾਲ ਆਰਜ਼ੀ ਜੋੜ ਆਪਣੀ ਪ੍ਰਸੰਗੀ ਚੋਣ ਹੈ, ਇਨ੍ਹਾਂ ਦੋ ਟੀਕਿਆਂ ਦੀ ਸਹਿਮਤੀ ਦਾ ਦਾਅਵਾ ਨਹੀਂ; ਕੋਈ ਗਵਾਹੀ-ਰੂਪ ਮੂਲ ਦੀ ਥਾਂ ਨਹੀਂ ਰੱਖਿਆ।', 'M4')
word('TKA', 8,
    'Pinned ਨਗੰ remains unchanged. Its provisional association with the mountain series is the lesson’s contextual choice requiring qualified lexical review. Harbans Singh prints ਨਰੰ and gives people; Sardara Singh prints ਨਗੀ and gives fashioned or created. Neither is direct corroboration of a mountain-noun gloss for this final word.',
    'ਮੂਲ ਨਗੰ ਬਦਲਿਆ ਨਹੀਂ। ਪਰਬਤਾਂ ਦੀ ਲੜੀ ਨਾਲ ਇਸ ਦਾ ਆਰਜ਼ੀ ਜੋੜ ਸਿੱਖਿਆ ਦੀ ਪ੍ਰਸੰਗੀ ਚੋਣ ਹੈ ਜਿਸ ਦੀ ਯੋਗ ਸ਼ਬਦੀ ਸਮੀਖਿਆ ਚਾਹੀਦੀ ਹੈ। ਹਰਬੰਸ ਸਿੰਘ ਨਰੰ ਛਾਪ ਕੇ ਮਨੁੱਖ ਅਤੇ ਸਰਦਾਰਾ ਸਿੰਘ ਨਗੀ ਛਾਪ ਕੇ ਸਾਜਿਆ ਹੈ ਕਰਦੇ ਹਨ। ਦੋਹਾਂ ਵਿੱਚੋਂ ਕੋਈ ਇਸ ਅੰਤਲੇ ਪਦ ਦੇ ਪਰਬਤ-ਨਾਂਵ ਅਰਥ ਦੀ ਸਿੱਧੀ ਪੁਸ਼ਟੀ ਨਹੀਂ।', 'M4')
pair('TKA', 149, 'detailed',
    'The One is not subject to sickness, grief or enjoyment of the earth. Kinnars and yakshas recite its praise. Sardara Singh reads the closing ਜੁਅੰ as joining together; Harbans Singh at this locus names a celestial class akin to yakshas. This differs from Harbans Singh’s youths/warriors reading at 141, while Sardara Singh adds no separate bowing sense here.',
    'ਪ੍ਰਭੂ ਰੋਗ, ਸੋਗ ਅਤੇ ਧਰਤੀ ਦੇ ਭੋਗਾਂ ਦੇ ਅਧੀਨ ਨਹੀਂ। ਕਿੰਨਰ ਅਤੇ ਜਛ ਉਸ ਦਾ ਜਾਪ ਕਰਦੇ ਹਨ। ਸਰਦਾਰਾ ਸਿੰਘ ਅੰਤਲੇ ਜੁਅੰ ਨੂੰ ਇਕੱਠੇ ਜੁੜਨਾ ਕਰਦੇ ਹਨ; ਹਰਬੰਸ ਸਿੰਘ ਇਸ ਥਾਂ ਜਛਾਂ ਵਰਗੀ ਦੈਵੀ ਜਾਤ ਲੈਂਦੇ ਹਨ। ਇਹ ਹਰਬੰਸ ਸਿੰਘ ਦੇ 141 ਵਾਲੇ ਜੁਆਨ/ਜੋਧੇ ਅਰਥ ਤੋਂ ਵੱਖ ਹੈ; ਸਰਦਾਰਾ ਸਿੰਘ ਇੱਥੇ ਵੀ ਝੁਕਣ ਦਾ ਵੱਖ ਅਰਥ ਨਹੀਂ ਜੋੜਦੇ।', 'M2', 1)
pair('TKA', 150, 'detailed',
    'The One makes men, women and people named by the older category ਨਿਪੁੰਸਕ, distinct from the male/female pair in this vocabulary. Both Harbans Singh and Sardara Singh gloss it with the historical term ਹੀਜੜੇ; no single modern identity is assumed. Celestial attendants, kinnars, yakshas and snakes are also brought into being.',
    'ਪ੍ਰਭੂ ਨਰ, ਨਾਰੀ ਅਤੇ ਇਸ ਬੋਲੀ ਦੇ ਨਰ-ਨਾਰੀ ਜੋੜ ਤੋਂ ਵੱਖ ਨਿਪੁੰਸਕ ਨਾਂ ਦੀ ਪੁਰਾਣੀ ਸ਼੍ਰੇਣੀ ਦੇ ਮਨੁੱਖ ਬਣਾਉਂਦਾ ਹੈ। ਹਰਬੰਸ ਸਿੰਘ ਅਤੇ ਸਰਦਾਰਾ ਸਿੰਘ ਦੋਵੇਂ ਪੁਰਾਣੇ ਹੀਜੜੇ ਪਦ ਨਾਲ ਅਰਥ ਕਰਦੇ ਹਨ; ਕਿਸੇ ਇੱਕ ਅੱਜ ਦੀ ਪਛਾਣ ਨਾਲ ਬਰਾਬਰੀ ਨਹੀਂ ਮੰਨੀ। ਦੈਵੀ ਗਣ, ਕਿੰਨਰ, ਜਛ ਅਤੇ ਸੱਪ ਵੀ ਉਸ ਦੀ ਰਚਨਾ ਹਨ।', 'A13')
word('TKA', 11,
    'A historical category beside male and female; both Harbans Singh and Sardara Singh gloss it as ਹੀਜੜੇ. The explanation preserves dignity and does not impose a single modern identity. Precise terminology remains for qualified review.',
    'ਨਰ-ਨਾਰੀ ਦੇ ਨਾਲ ਪੁਰਾਣੀ ਸ਼੍ਰੇਣੀ; ਹਰਬੰਸ ਸਿੰਘ ਅਤੇ ਸਰਦਾਰਾ ਸਿੰਘ ਦੋਵੇਂ ਹੀਜੜੇ ਅਰਥ ਕਰਦੇ ਹਨ। ਵਿਆਖਿਆ ਮਾਣ ਕਾਇਮ ਰੱਖਦੀ ਅਤੇ ਇੱਕ ਅੱਜ ਦੀ ਪਛਾਣ ਨਹੀਂ ਥੋਪਦੀ। ਖ਼ਾਸ ਸ਼ਬਦਾਵਲੀ ਯੋਗ ਸਮੀਖਿਆ ਲਈ ਰਹਿੰਦੀ ਹੈ।', 'A13')
pair('TKA', 152, 'detailed',
    'The One creates earth, Meru and sky and makes earth a dwelling place. The next line follows Harbans Singh here as roza fasts, ekadashi observance and the chandrayan lunar fast. Sardara Singh instead reads days and lunar dates including ekadashi, placing the moon in its ordered course. His account is calendrical rather than an explicit list of fasts.',
    'ਪ੍ਰਭੂ ਧਰਤੀ, ਮੇਰੁ ਅਤੇ ਆਕਾਸ਼ ਬਣਾਉਂਦਾ ਅਤੇ ਧਰਤੀ ਨੂੰ ਨਿਵਾਸ ਦੀ ਥਾਂ ਕਰਦਾ ਹੈ। ਅਗਲੀ ਪੰਕਤੀ ਇੱਥੇ ਹਰਬੰਸ ਸਿੰਘ ਅਨੁਸਾਰ ਰੋਜ਼ੇ, ਇਕਾਦਸ਼ੀ ਅਤੇ ਚੰਦ੍ਰਾਇਣ ਵਰਤ ਲੈਂਦੀ ਹੈ। ਸਰਦਾਰਾ ਸਿੰਘ ਦਿਨ ਅਤੇ ਇਕਾਦਸ਼ੀ ਆਦਿ ਚੰਦ ਦੀਆਂ ਤਿੱਥਾਂ ਕਰਦੇ ਅਤੇ ਚੰਦ ਨੂੰ ਨਿਯਮ ਵਿੱਚ ਰੱਖਦੇ ਹਨ। ਉਨ੍ਹਾਂ ਦੀ ਗੱਲ ਦਿਨ-ਤਿੱਥਾਂ ਦੀ ਹੈ, ਵਰਤਾਂ ਦੀ ਖ਼ਾਸ ਸੂਚੀ ਨਹੀਂ।', 'A11')
pair('TKA', 152, 'detailed',
    'The moon is given radiance and the sun its light. Both consulted prints have ਦਿਨੀਸਰ, glossed as sun, where this original has the differently divided ਦਿਨੀ ਸਹਿ. The lesson uses their sun reading provisionally while retaining that textual distinction. The final line names powerful fire and air as creations of the One.',
    'ਚੰਦ ਨੂੰ ਪ੍ਰਕਾਸ਼ ਅਤੇ ਸੂਰਜ ਨੂੰ ਰੌਸ਼ਨੀ ਦਿੱਤੀ ਹੈ। ਦੋਵੇਂ ਵੇਖੇ ਛਪੇ ਪਾਠ ਦਿਨੀਸਰ ਰੱਖ ਕੇ ਸੂਰਜ ਕਰਦੇ ਹਨ, ਜਿੱਥੇ ਇਸ ਮੂਲ ਦੀ ਵੱਖ ਵੰਡ ਦਿਨੀ ਸਹਿ ਹੈ। ਸਿੱਖਿਆ ਇਹ ਪਾਠਕ ਭੇਦ ਰੱਖ ਕੇ ਉਨ੍ਹਾਂ ਦਾ ਸੂਰਜ ਵਾਲਾ ਅਰਥ ਆਰਜ਼ੀ ਤੌਰ ਉੱਤੇ ਲੈਂਦੀ ਹੈ। ਅੰਤਲੀ ਪੰਕਤੀ ਪ੍ਰਚੰਡ ਅੱਗ ਅਤੇ ਪਉਣ ਨੂੰ ਇੱਕ ਦੀ ਰਚਨਾ ਕਹਿੰਦੀ ਹੈ।', 'V6', 1)
pair('TKA', 152, 'deep',
    'In Harbans Singh’s reading, fasting observances stand between habitation and heavenly light, placing human religious time within creation. Sardara Singh’s days-and-lunar-dates reading instead emphasizes the order of time itself. Both keep the next images of moonlight, sunlight, fire and air, but the fasting interpretation is not claimed as their shared wording. The later warning that vows alone cannot liberate remains compatible with either local reading.',
    'ਹਰਬੰਸ ਸਿੰਘ ਦੀ ਪੜ੍ਹਤ ਵਿੱਚ ਨਿਵਾਸ ਅਤੇ ਅਕਾਸ਼ੀ ਚਾਨਣ ਦੇ ਵਿਚਕਾਰ ਵਰਤ ਹਨ, ਜੋ ਮਨੁੱਖੀ ਧਾਰਮਿਕ ਸਮੇਂ ਨੂੰ ਰਚਨਾ ਵਿੱਚ ਰੱਖਦੇ ਹਨ। ਸਰਦਾਰਾ ਸਿੰਘ ਦੇ ਦਿਨ ਅਤੇ ਚੰਦ ਦੀਆਂ ਤਿੱਥਾਂ ਵਾਲੇ ਅਰਥ ਵਿੱਚ ਸਮੇਂ ਦਾ ਆਪਣਾ ਨੇਮ ਅੱਗੇ ਹੈ। ਦੋਵੇਂ ਅਗਲੇ ਚੰਦ-ਚਾਨਣੀ, ਸੂਰਜ-ਰੌਸ਼ਨੀ, ਅੱਗ ਅਤੇ ਪਉਣ ਦੇ ਬਿੰਬ ਰੱਖਦੇ ਹਨ, ਪਰ ਵਰਤਾਂ ਦੀ ਵਿਆਖਿਆ ਨੂੰ ਉਨ੍ਹਾਂ ਦੀ ਸਾਂਝੀ ਬੋਲੀ ਨਹੀਂ ਕਿਹਾ। ਅੱਗੇ ਵਰਤਾਂ ਦੇ ਇਕੱਲੇ ਨਾ ਤਾਰ ਸਕਣ ਦੀ ਚੇਤਾਵਨੀ ਕਿਸੇ ਵੀ ਸਥਾਨਕ ਪੜ੍ਹਤ ਨਾਲ ਰਹਿ ਸਕਦੀ ਹੈ।', 'A11')
pair('TKA', 154, 'deep',
    'The last image prevents purity from becoming spatial absence: the One is not assembled from elements, yet its order extends throughout creation. Both printed witnesses have ਚਤੁਰਦਿਸ where the pinned row has ਚਤ੍ਰ ਦਿਸ; neither supplies a separate lexical gloss, while both running explanations give fourteen worlds. The directional appearance of the wording and that numerical explanation remain a qualified reading question, to be compared with the ਦਿਸ ਚਾਰ / ਦਸ ਚਾਰ difference at 146. No printed form repairs the original here.',
    'ਅੰਤਲਾ ਬਿੰਬ ਸ਼ੁੱਧਤਾ ਨੂੰ ਥਾਂ ਤੋਂ ਗੈਰਹਾਜ਼ਰੀ ਨਹੀਂ ਬਣਨ ਦਿੰਦਾ: ਪ੍ਰਭੂ ਤੱਤ ਜੋੜ ਕੇ ਨਹੀਂ ਬਣਿਆ, ਫਿਰ ਵੀ ਉਸ ਦਾ ਹੁਕਮ ਸਾਰੀ ਰਚਨਾ ਵਿੱਚ ਹੈ। ਦੋਵੇਂ ਛਪੀਆਂ ਗਵਾਹੀਆਂ ਮੂਲ ਚਤ੍ਰ ਦਿਸ ਦੀ ਥਾਂ ਚਤੁਰਦਿਸ ਰੱਖਦੀਆਂ ਹਨ; ਕੋਈ ਵੱਖ ਸ਼ਬਦੀ ਅਰਥ ਨਹੀਂ ਦਿੰਦੀ, ਪਰ ਦੋਵੇਂ ਚੱਲਦੇ ਅਰਥ ਚੌਦਾਂ ਲੋਕ ਕਰਦੇ ਹਨ। ਪਦ ਦੀ ਦਿਸ਼ਾ ਵਾਲੀ ਦਿੱਖ ਅਤੇ ਅੰਕੀ ਵਿਆਖਿਆ ਦਾ ਸਵਾਲ ਯੋਗ ਸਮੀਖਿਆ ਲਈ ਹੈ ਅਤੇ 146 ਦੇ ਦਿਸ ਚਾਰ / ਦਸ ਚਾਰ ਭੇਦ ਨਾਲ ਮਿਲਾਉਣਾ ਹੈ। ਕੋਈ ਛਪਿਆ ਰੂਪ ਇੱਥੇ ਮੂਲ ਨੂੰ ਨਹੀਂ ਸੋਧਦਾ।', 'V7')
word('TKA', 14,
    'Both consulted prints have ਚਤੁਰਦਿਸ against pinned ਚਤ੍ਰ ਦਿਸ and explain the beautiful wheel through fourteen worlds, without a separate lexical gloss of that expression. Compare 146’s directional/numerical difference. The wording and interpretation remain visible for qualified review.',
    'ਦੋਵੇਂ ਵੇਖੇ ਛਪੇ ਪਾਠ ਮੂਲ ਚਤ੍ਰ ਦਿਸ ਦੀ ਥਾਂ ਚਤੁਰਦਿਸ ਰੱਖਦੇ ਅਤੇ ਇਸ ਜੋੜ ਦਾ ਵੱਖ ਸ਼ਬਦੀ ਅਰਥ ਦਿੱਤੇ ਬਿਨਾ ਸੁੰਦਰ ਚੱਕਰ ਚੌਦਾਂ ਲੋਕਾਂ ਵਿੱਚ ਕਰਦੇ ਹਨ। 146 ਦੇ ਦਿਸ਼ਾ/ਅੰਕ ਵਾਲੇ ਭੇਦ ਨਾਲ ਮਿਲਾਓ। ਪਾਠ ਅਤੇ ਵਿਆਖਿਆ ਯੋਗ ਸਮੀਖਿਆ ਲਈ ਸਾਹਮਣੇ ਹਨ।', 'V7')
pair('TKA', 155, 'deep',
    'Creator and destroyer are not divided between two ultimate powers. The stanza holds both within the One addressed by praise. Harbans Singh and Sardara Singh both print ਗੰਜਨ here and both explain the clause through destruction. Their local agreement supports the reading of this preserved word; it does not make creation and dissolution independent sources.',
    'ਰਚਨਹਾਰ ਅਤੇ ਨਾਸਕ ਦੋ ਅੰਤਮ ਸ਼ਕਤੀਆਂ ਵਿੱਚ ਨਹੀਂ ਵੰਡੇ। ਛੰਦ ਦੋਵੇਂ ਉਸਤਤਯੋਗ ਇੱਕ ਵਿੱਚ ਰੱਖਦਾ ਹੈ। ਹਰਬੰਸ ਸਿੰਘ ਅਤੇ ਸਰਦਾਰਾ ਸਿੰਘ ਦੋਵੇਂ ਇੱਥੇ ਗੰਜਨ ਛਾਪਦੇ ਅਤੇ ਉਪਵਾਕ ਦਾ ਅਰਥ ਨਾਸ ਨਾਲ ਕਰਦੇ ਹਨ। ਉਨ੍ਹਾਂ ਦੀ ਸਥਾਨਕ ਸਹਿਮਤੀ ਸੰਭਾਲੇ ਪਦ ਦੀ ਪੜ੍ਹਤ ਨੂੰ ਆਧਾਰ ਦਿੰਦੀ ਹੈ; ਰਚਨਾ ਅਤੇ ਨਾਸ ਨੂੰ ਵੱਖ ਸੁਤੰਤਰ ਮੂਲ ਨਹੀਂ ਬਣਾਉਂਦੀ।', 'M1')
word('TKA', 15,
    'Both Harbans Singh and Sardara Singh print ਗੰਜਨ and explain destruction at this locus. Their word and clause readings directly corroborate the pinned form.',
    'ਹਰਬੰਸ ਸਿੰਘ ਅਤੇ ਸਰਦਾਰਾ ਸਿੰਘ ਦੋਵੇਂ ਇਸ ਥਾਂ ਗੰਜਨ ਛਾਪ ਕੇ ਨਾਸ ਦਾ ਅਰਥ ਕਰਦੇ ਹਨ। ਉਨ੍ਹਾਂ ਦੇ ਪਦ ਅਤੇ ਉਪਵਾਕ ਦੀਆਂ ਪੜ੍ਹਤਾਂ ਮੂਲ ਰੂਪ ਦੀ ਸਿੱਧੀ ਪੁਸ਼ਟੀ ਕਰਦੀਆਂ ਹਨ।', 'M1')
pair('TKA', 156, 'simple',
    'Celestial hosts, snakes and precious gems are created by the One. Its unbroken splendour remains beyond the reach even of accomplished understanding.',
    'ਦੈਵੀ ਸਮੂਹ, ਸੱਪ ਅਤੇ ਕੀਮਤੀ ਰਤਨ ਇੱਕ ਪ੍ਰਭੂ ਦੀ ਰਚਨਾ ਹਨ। ਉਸ ਦੀ ਅਖੰਡ ਸੋਭਾ ਪੂਰੀ ਸਮਝ ਵਾਲਿਆਂ ਦੇ ਪਾਰ ਪਾਉਣ ਤੋਂ ਵੀ ਵੱਡੀ ਹੈ।', 'A12')
pair('TKA', 156, 'detailed',
    'The Divine radiance cannot be broken, and its nature or disposition remains unbroken. Both local commentaries explain ਅਨਗੰਜ through wholeness or continuity, not conquest here. ਬ੍ਰਿਤੰ is disposition or way of being. Even people of complete, discerning intellect cannot discover the One’s final boundary.',
    'ਪ੍ਰਭੂ ਦੀ ਪ੍ਰਭਾ ਭੰਨੀ ਨਹੀਂ ਜਾ ਸਕਦੀ ਅਤੇ ਉਸ ਦੀ ਬਿਰਤੀ ਅਖੰਡ ਰਹਿੰਦੀ ਹੈ। ਦੋਵੇਂ ਸਥਾਨਕ ਟੀਕੇ ਇੱਥੇ ਅਨਗੰਜ ਨੂੰ ਅਟੁੱਟ ਜਾਂ ਅਖੰਡ ਕਰਦੇ ਹਨ, ਜਿੱਤਣ ਦੇ ਅਰਥ ਵਿੱਚ ਨਹੀਂ। ਬ੍ਰਿਤੰ ਸੁਭਾਉ ਜਾਂ ਵਰਤਣ ਦੀ ਬਿਰਤੀ ਹੈ। ਪੂਰੀ ਸੂਝ ਵਾਲੇ ਦਾਨੇ ਵੀ ਇੱਕ ਦਾ ਅੰਤਲਾ ਪਾਰ ਨਹੀਂ ਲੱਭ ਸਕਦੇ।', 'A12', 1)
word('TKA', 16,
    'Disposition or way of being, described here as unbroken. The sense differs from the vows at 160, but spelling alone cannot establish that distinction: Sardara Singh prints ਬ੍ਰਿਤੀ there and Harbans Singh reports that form in older copies. Local context and the named explanations establish the different senses.',
    'ਬਿਰਤੀ ਜਾਂ ਵਰਤਣ ਦਾ ਸੁਭਾਉ, ਜਿਸ ਨੂੰ ਇੱਥੇ ਅਖੰਡ ਕਿਹਾ ਹੈ। ਅਰਥ 160 ਦੇ ਵਰਤਾਂ ਤੋਂ ਵੱਖ ਹੈ, ਪਰ ਹਿਜਾ ਇਕੱਲਾ ਇਹ ਭੇਦ ਸਾਬਤ ਨਹੀਂ ਕਰਦਾ: ਸਰਦਾਰਾ ਸਿੰਘ ਉੱਥੇ ਬ੍ਰਿਤੀ ਛਾਪਦੇ ਅਤੇ ਹਰਬੰਸ ਸਿੰਘ ਪੁਰਾਤਨ ਸਰੂਪਾਂ ਵਿੱਚ ਇਹ ਪਾਠ ਦੱਸਦੇ ਹਨ। ਸਥਾਨਕ ਪ੍ਰਸੰਗ ਅਤੇ ਨਾਂਵਾਲੇ ਅਰਥ ਵੱਖ ਭਾਵਾਂ ਦਾ ਆਧਾਰ ਹਨ।', 'A12 V8')
pair('TKA', 157, 'detailed',
    'Followers of the Vedas and Katebs call the One infinite, in both commentaries’ explanation of this clause. Bhoot and abhoot in the last line name beings composed of elements and beings conceived as immaterial, such as angels in Sardara Singh’s explanation. Neither group reaches the Divine secret.',
    'ਇਸ ਉਪਵਾਕ ਨੂੰ ਦੋਵੇਂ ਟੀਕੇ ਵੇਦਾਂ ਅਤੇ ਕਤੇਬਾਂ ਦੇ ਮੰਨਣ ਵਾਲਿਆਂ ਵੱਲੋਂ ਇੱਕ ਨੂੰ ਅਨੰਤ ਕਹਿਣਾ ਸਮਝਾਉਂਦੇ ਹਨ। ਅੰਤਲੀ ਪੰਕਤੀ ਦੇ ਭੂਤ ਅਤੇ ਅਭੂਤ ਤੱਤਾਂ ਦੇ ਬਣੇ ਜੀਵ ਅਤੇ ਬਿਨਾ ਤੱਤਾਂ ਦੇ ਮੰਨੇ ਜੀਵ ਹਨ, ਜਿਵੇਂ ਸਰਦਾਰਾ ਸਿੰਘ ਦੇ ਅਰਥ ਵਿੱਚ ਫ਼ਰਿਸ਼ਤੇ। ਕੋਈ ਵੀ ਸਮੂਹ ਪ੍ਰਭੂ ਦਾ ਪੂਰਾ ਭੇਦ ਨਹੀਂ ਲੱਭਦਾ।', 'A17', 1)
append_pair('TKA', 158, 'deep',
    'The kalps retain the traditional cosmological scale explained at 128. Calling their duration immense does not deny the explicit traditional measure supplied there; the present argument concerns its inability to command mercy.',
    'ਕਲਪਾਂ ਦਾ ਪਰੰਪਰਾਗਤ ਬ੍ਰਹਿਮੰਡੀ ਪੈਮਾਨਾ ਉਹੀ ਹੈ ਜੋ 128 ਵਿੱਚ ਸਮਝਾਇਆ ਹੈ। ਉਨ੍ਹਾਂ ਦੀ ਅਵਧੀ ਨੂੰ ਵੱਡੀ ਕਹਿਣ ਨਾਲ ਉੱਥੇ ਦਿੱਤਾ ਸਪਸ਼ਟ ਪਰੰਪਰਾਗਤ ਮਾਪ ਨਹੀਂ ਨਕਾਰਿਆ; ਇੱਥੇ ਦਲੀਲ ਇਹ ਹੈ ਕਿ ਸਮਾਂ ਕਿਰਪਾ ਨੂੰ ਮਜਬੂਰ ਨਹੀਂ ਕਰ ਸਕਦਾ।', 'A7')
pair('TKA', 159, 'deep',
    'The answer to the moon’s immense austerity is a changed orientation, not a still longer exercise. The pinned ਜਪਿ is retained. Both consulted witnesses print a ਭਜ reading: Harbans Singh has ਭਜਿ and Sardara Singh ਭਜ. Harbans Singh’s footnote reports ਜਪ as a prevalent alternative and says ਭਜਿ fits with ਤਜਿ; it does not explicitly name rhyme as the reason. The combined printed evidence and the retained original remain visible for qualified textual review.',
    'ਚੰਦ ਦੇ ਵੱਡੇ ਤਪ ਦਾ ਉੱਤਰ ਹੋਰ ਲੰਮਾ ਅਭਿਆਸ ਨਹੀਂ, ਬਦਲੀ ਦਿਸ਼ਾ ਹੈ। ਮੂਲ ਜਪਿ ਰੱਖਿਆ ਹੈ। ਦੋਵੇਂ ਵੇਖੀਆਂ ਗਵਾਹੀਆਂ ਭਜ ਵਾਲਾ ਪਾਠ ਛਾਪਦੀਆਂ ਹਨ: ਹਰਬੰਸ ਸਿੰਘ ਭਜਿ ਅਤੇ ਸਰਦਾਰਾ ਸਿੰਘ ਭਜ। ਹਰਬੰਸ ਸਿੰਘ ਦੀ ਪੈਰ-ਟਿੱਪਣੀ ਜਪ ਨੂੰ ਪ੍ਰਚਲਤ ਵਿਕਲਪ ਦੱਸਦੀ ਅਤੇ ਭਜਿ ਨੂੰ ਤਜਿ ਨਾਲ ਢੁਕਵਾਂ ਕਹਿੰਦੀ ਹੈ; ਕਾਰਨ ਨੂੰ ਖ਼ਾਸ ਤੁਕ ਦਾ ਨਾਂ ਨਹੀਂ ਦਿੰਦੀ। ਇਕੱਠੀ ਛਪੀ ਗਵਾਹੀ ਅਤੇ ਸੰਭਾਲਿਆ ਮੂਲ ਯੋਗ ਪਾਠਕ ਸਮੀਖਿਆ ਲਈ ਸਪਸ਼ਟ ਹਨ।', 'M3')
word('TKA', 20,
    'Pinned ਜਪਿ is unchanged. Harbans Singh prints ਭਜਿ and Sardara Singh ਭਜ. Harbans Singh’s footnote names the alternative ਜਪ and says ਭਜਿ fits ਤਜਿ; the footnote does not explicitly specify rhyme. The witness difference requires qualified review.',
    'ਮੂਲ ਜਪਿ ਬਦਲਿਆ ਨਹੀਂ। ਹਰਬੰਸ ਸਿੰਘ ਭਜਿ ਅਤੇ ਸਰਦਾਰਾ ਸਿੰਘ ਭਜ ਛਾਪਦੇ ਹਨ। ਹਰਬੰਸ ਸਿੰਘ ਦੀ ਪੈਰ-ਟਿੱਪਣੀ ਵਿਕਲਪ ਜਪ ਦੱਸਦੀ ਅਤੇ ਭਜਿ ਨੂੰ ਤਜਿ ਨਾਲ ਢੁਕਵਾਂ ਕਹਿੰਦੀ ਹੈ; ਟਿੱਪਣੀ ਖ਼ਾਸ ਤੁਕ ਦਾ ਕਾਰਨ ਨਹੀਂ ਦਿੰਦੀ। ਗਵਾਹੀਆਂ ਦੇ ਭੇਦ ਦੀ ਯੋਗ ਸਮੀਖਿਆ ਲੋੜੀਂਦੀ ਹੈ।', 'M3')
append_pair('TKA', 160, 'deep',
    'The first line retains ਬ੍ਰਤੀ. Sardara Singh prints ਬ੍ਰਿਤੀ and glosses vows; Harbans Singh prints ਬ੍ਰਤੀ but reports ਬ੍ਰਿਤੀ in older copies in his footnote. That older-copy claim is reported through him, not independently collated here. The similar spelling to ਬ੍ਰਿਤੰ at 156 does not erase the distinct local meanings.',
    'ਪਹਿਲੀ ਪੰਕਤੀ ਦਾ ਬ੍ਰਤੀ ਰੱਖਿਆ ਹੈ। ਸਰਦਾਰਾ ਸਿੰਘ ਬ੍ਰਿਤੀ ਛਾਪ ਕੇ ਵਰਤ ਕਰਦੇ ਹਨ; ਹਰਬੰਸ ਸਿੰਘ ਬ੍ਰਤੀ ਛਾਪਦੇ ਪਰ ਪੈਰ-ਟਿੱਪਣੀ ਵਿੱਚ ਪੁਰਾਤਨ ਸਰੂਪਾਂ ਦਾ ਬ੍ਰਿਤੀ ਪਾਠ ਦੱਸਦੇ ਹਨ। ਪੁਰਾਣੇ ਸਰੂਪਾਂ ਦੀ ਗੱਲ ਉਨ੍ਹਾਂ ਰਾਹੀਂ ਦੱਸੀ ਹੈ; ਇੱਥੇ ਉਨ੍ਹਾਂ ਦਾ ਵੱਖ ਹੱਥਲਿਖਤ ਮਿਲਾਨ ਨਹੀਂ ਕੀਤਾ। 156 ਦੇ ਬ੍ਰਿਤੰ ਨਾਲ ਮਿਲਦਾ ਹਿਜਾ ਵੱਖ ਸਥਾਨਕ ਅਰਥ ਨਹੀਂ ਮਿਟਾਉਂਦਾ।', 'V8')

# References for the newly explicit internal cross-comparisons.
for section, extra in [(6,'h-151-155'), (14,'h-146-150')]:
    p=drafts['TKA']['sections'][section]['deep'][0]
    assign('TKA',f'/sections/{section}/deep/0/sourceIds',p['sourceIds']+[extra],'V7')

# The kalp cross-reference at158 explicitly cites the page actually read for128.
kalp_source = copy.deepcopy(drafts['GAU']['sources'][2])
kalp_source['id'] = 'h-kalp-128'
kalp_source['locator'] = 'Chhand128, PDF97, printed92; padarth definition of kalp as the Puranic day of Brahma, and the complete stanza and running arth. Used only for the explicit traditional-scale cross-reference at158. PDF SHA-256 8e67085d8a0fde79e5e86fd447e2b4fd94eb244dc1636e747478112a397b1aef.'
assign('TKA','/sources',drafts['TKA']['sources']+[kalp_source],'A7')
p=drafts['TKA']['sections'][18]['deep'][0]
assign('TKA','/sections/18/deep/0/sourceIds',p['sourceIds']+['h-kalp-128'],'A7')

# All42 original image files were fully reread during this R1 source-check turn.
inspection = json.loads((B/'research/dasam-akal-ustat-91-160-r1-source-reinspection.json').read_text())
assert len(inspection['sourceImages']) == 42
for image in inspection['sourceImages']:
    assert sha(Path(image['path']).read_bytes()) == image['sha256']
for key, d in drafts.items():
    for i, source in enumerate(d['sources']):
        if source['id'] != 'original':
            assign(key,f'/sources/{i}/inspectedAt',inspection['completedInspectionAt'],'SOURCE_REINSPECTION')
            assign(key,f'/sources/{i}/locator',source['locator']+' R1 rereading and corrections: research/dasam-akal-ustat-91-160-r1-source-reinspection.json and review/claude-akal-ustat-91-160-r1-author-response.json.','SOURCE_REINSPECTION')

# Immutable scripture/identity and all permissions remain precisely as received.
for key,d in drafts.items():
    for field in ['schema','status','publicationAllowed','identity','original','author','review','rights']:
        assert d[field] == originals[key][field], f'Protected field changed: {key}.{field}'
    assert d['publicationAllowed'] is False and set(d['review'].values()) == {'PENDING'}
    assert len(d['wordNotes']) == len(originals[key]['wordNotes'])
    for before, after in zip(originals[key]['sections'],d['sections']):
        assert before['id']==after['id'] and before['lineIds']==after['lineIds']
        for level in ['simple','detailed','deep']:
            assert len(before[level])==len(after[level])
            for p,q in zip(before[level],after[level]): assert p['lineIds']==q['lineIds']
    (B/'drafts/dasam'/f'{key}.json').write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')

operations, changes = changes, []
def emit(key, pointer, before, after, exists=True):
    findings=[]
    for operation in operations:
        if operation['unitId']==key and (operation['pointer']==pointer or pointer.startswith(operation['pointer']+'/')):
            for finding in operation['findings']:
                if finding not in findings: findings.append(finding)
    assert findings, f'Unmapped change: {key}{pointer}'
    changes.append({'unitId':key,'pointer':pointer,'findings':findings,'beforeExists':exists,'before':before,'after':after})
def walk(key, before, after, pointer=''):
    if type(before)!=type(after): emit(key,pointer,before,after); return
    if isinstance(before,dict):
        for field in sorted(before.keys()|after.keys()):
            if field not in before: emit(key,pointer+'/'+field,None,after[field],False)
            elif field not in after: raise AssertionError('Unexpected deletion')
            else: walk(key,before[field],after[field],pointer+'/'+field)
    elif isinstance(before,list):
        for index in range(max(len(before),len(after))):
            if index>=len(before): emit(key,pointer+'/'+str(index),None,after[index],False)
            elif index>=len(after): raise AssertionError('Unexpected array deletion')
            else: walk(key,before[index],after[index],pointer+'/'+str(index))
    elif before!=after: emit(key,pointer,before,after)
for key in drafts: walk(key,originals[key],drafts[key])
changes.sort(key=lambda c:(c['unitId'],c['pointer']))
changes_path=B/'research/dasam-akal-ustat-91-160-r1-changes.json'
changes_path.write_text(json.dumps({'inputRawSha256':EXPECTED,'changeEncoding':'Flat canonical baseline-to-R1 diff; arrays compared by stable index; added final source object explicitly marked beforeExists=false.','changes':changes},ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'status':'R1_FIELDS_WRITTEN_NO_APPROVAL','fieldChanges':len(changes),'proseStringChanges':sum(isinstance(c['after'],str) and ('/text/' in c['pointer'] or '/meaning/' in c['pointer']) for c in changes)},indent=2))
