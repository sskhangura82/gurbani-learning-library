"""Source-bound author corrections; actual Claude review remains incomplete.

Run from the wave directory's research folder. This is an immutable one-shot
revision: exact input hashes, bilingual before/after evidence and protected-field
assertions prevent the old builder from silently reintroducing corrected prose.
"""
import copy
import hashlib
import json
from datetime import datetime, timezone
from pathlib import Path

BASE = Path(__file__).resolve().parents[1]
EXPECTED = {
    'QJ3': '5d6c774e5c713eb6bc659c0b7a522a092155e7b9e59b46d9ea870eda2bac4768',
    'GT0': '5670f122b384269f6062ad9a5e154ed49fd6cd518b151817576cefa178914fb4',
    'YWE': 'f29bae7d82a18c416cd176ffc59ec99c64dd7480cd88ba84753a394e0a9309d3',
    'SN9': 'e6310df712ed27216e045dce1be7aea33d33dcb74e0d0707e58bfaedd9933e52',
    'MJV': 'a6adda8e5b989b3120904783d745ae6b3fc9fe6576e3932871f658da3b9841fc',
}
raw = {k: (BASE / f'drafts/dasam/{k}.json').read_bytes() for k in EXPECTED}
for k, v in raw.items():
    assert hashlib.sha256(v).hexdigest() == EXPECTED[k], f'Input changed: {k}'
drafts = {k: json.loads(v) for k, v in raw.items()}
before = copy.deepcopy(drafts)
changes = []


def set_pair(code, pointer, en, pa, issues, evidence):
    keys = pointer.strip('/').split('/')
    obj = drafts[code]
    for key in keys[:-1]:
        obj = obj[int(key)] if isinstance(obj, list) else obj[key]
    key = int(keys[-1]) if isinstance(obj, list) else keys[-1]
    old = copy.deepcopy(obj[key])
    new = {'en': en, 'pa': pa}
    assert old != new
    obj[key] = new
    changes.append({'unitId': code, 'pointer': pointer, 'before': old,
                    'after': new, 'issueIds': issues, 'evidence': evidence})


def pair(code, n, tier, i, en, pa, issues, evidence):
    sid = 'heading' if n == 'heading' else f'chhand-{n}'
    si = next(i for i, s in enumerate(drafts[code]['sections']) if s['id'] == sid)
    set_pair(code, f'/sections/{si}/{tier}/{i}/text', en, pa, issues, evidence)


def note(code, n, en, pa, issues, evidence):
    start = {'QJ3': 211, 'GT0': 231, 'YWE': 243, 'SN9': 253}[code]
    set_pair(code, f'/wordNotes/{n-start}/meaning', en, pa, issues, evidence)


pair('QJ3', 'heading', 'detailed', 0,
     'Tva prasad invokes grace, and the heading names a long Tribhangi verse form. The pinned title reads ਦੀਘਰ; the inspected commentaries print ਦੀਰਘ. The pinned text and Harbans Singh carry local counts one to twenty beside cumulative 211–230; Sardara Singh prints the cumulative numbers alone. The repeated refrain holds changing images of battle, beauty, rescue and dharam together.',
     'ਤ੍ਵ ਪ੍ਰਸਾਦਿ ਕਿਰਪਾ ਦਾ ਸੰਬੋਧਨ ਹੈ ਅਤੇ ਸਿਰਲੇਖ ਲੰਮੇ ਤ੍ਰਿਭੰਗੀ ਛੰਦ ਦਾ ਨਾਂ ਹੈ। ਮੂਲ ਸਿਰਲੇਖ ਦੀਘਰ ਹੈ; ਵੇਖੇ ਟੀਕੇ ਦੀਰਘ ਛਾਪਦੇ ਹਨ। ਮੂਲ ਪਾਠ ਅਤੇ ਹਰਬੰਸ ਸਿੰਘ ਵਿੱਚ ਸਥਾਨਕ ਅੰਕ ਇੱਕ ਤੋਂ ਵੀਹ ਨਾਲ ਲਗਾਤਾਰ 211–230 ਹਨ; ਸਰਦਾਰਾ ਸਿੰਘ ਕੇਵਲ ਲਗਾਤਾਰ ਅੰਕ ਛਾਪਦੇ ਹਨ। ਮੁੜਦੀ ਟੇਕ ਜੁੱਧ, ਛਬਿ, ਉੱਧਾਰ ਅਤੇ ਧਰਮ ਦੇ ਬਦਲਦੇ ਬਿੰਬ ਇਕੱਠੇ ਰੱਖਦੀ ਹੈ।',
     ['M12'], ['Harbans PDF195–213; Sardara PDF42–43, printed80–83; numbering apparatus'])
pair('QJ3', 211, 'deep', 0,
     'The feminine and martial imagery remains visible in Harbans Singh’s reading of Divine power through Durga/Chandi imagery. His local arth supplies the lexical interpretation here. Sardara Singh withholds arth for 211–230 while reporting disagreement about their placement, but his print still supplies textual evidence: at 211 it reads ਗੂੜੁ ਮਤੇ where the pinned row has ਗੂੜ੍ਹ ਗਤੇ. This difference is recorded without changing the original or assigning Sardara an explanation he does not give. The named asura combat is presented as the poem’s mythic imagery.',
     'ਹਰਬੰਸ ਸਿੰਘ ਦੀ ਦੁਰਗਾ/ਚੰਡੀ ਦੇ ਬਿੰਬਾਂ ਰਾਹੀਂ ਰੱਬੀ ਸ਼ਕਤੀ ਵਾਲੀ ਪੜ੍ਹਤ ਵਿੱਚ ਇਸਤ੍ਰੀ-ਰੂਪੀ ਅਤੇ ਜੁੱਧਕ ਬਿੰਬ ਦਿੱਸਦੇ ਰਹਿੰਦੇ ਹਨ। ਇੱਥੇ ਸ਼ਬਦੀ ਵਿਆਖਿਆ ਦਾ ਆਧਾਰ ਉਨ੍ਹਾਂ ਦਾ ਸਥਾਨਕ ਅਰਥ ਹੈ। ਸਰਦਾਰਾ ਸਿੰਘ ਸਥਾਨ ਬਾਰੇ ਮਤਭੇਦ ਦੱਸ ਕੇ 211–230 ਦੇ ਅਰਥ ਨਹੀਂ ਦਿੰਦੇ, ਪਰ ਉਨ੍ਹਾਂ ਦੀ ਛਪਾਈ ਪਾਠਕ ਸਬੂਤ ਦਿੰਦੀ ਹੈ: 211 ਉੱਤੇ ਮੂਲ ਗੂੜ੍ਹ ਗਤੇ ਦੇ ਸਾਹਮਣੇ ਗੂੜੁ ਮਤੇ ਹੈ। ਇਹ ਫ਼ਰਕ ਮੂਲ ਬਦਲੇ ਜਾਂ ਸਰਦਾਰਾ ਨੂੰ ਨਾ ਦਿੱਤਾ ਅਰਥ ਸੌਂਪੇ ਬਿਨਾ ਦਰਜ ਹੈ। ਨਾਂਵਾਲੇ ਅਸੁਰਾਂ ਨਾਲ ਜੰਗ ਕਾਵਿ ਦੇ ਮਿਥਕ ਬਿੰਬਾਂ ਵਜੋਂ ਪੇਸ਼ ਹੈ।',
     ['M12'], ['Sardara PDF42, printed80–81; note2 and Chhand211 printed verse'])
pair('QJ3', 212, 'simple', 0,
     'Chand, Mund and Dhum appear among the adversaries overcome, while the refrain again names Mahishasur. The praise joins forceful courage to rescue of the fallen and extends above and below through the realms.',
     'ਚੰਡ, ਮੁੰਡ ਅਤੇ ਧੂਮ ਹਾਰੇ ਵਿਰੋਧੀਆਂ ਵਿੱਚ ਆਉਂਦੇ ਹਨ ਅਤੇ ਟੇਕ ਫਿਰ ਮਹਿਖਾਸੁਰ ਦਾ ਨਾਂ ਲੈਂਦੀ ਹੈ। ਉਸਤਤ ਪ੍ਰਚੰਡ ਜਿਗਰੇ ਨੂੰ ਪਤਿਤਾਂ ਦੇ ਉੱਧਾਰ ਨਾਲ ਜੋੜ ਕੇ ਲੋਕਾਂ ਵਿੱਚ ਉੱਪਰ ਅਤੇ ਹੇਠਾਂ ਤੱਕ ਫੈਲਦੀ ਹੈ।',
     ['M1'], ['Harbans PDF197, printed192, Chhand212 padarth and complete arth'])
pair('QJ3', 212, 'detailed', 0,
     'The first row praises the breaking of asuras and punishment of unruly forces. Harbans Singh explains ਮਤੇ through bull-like mettle; he does not supply a separate ਮਹਿਖ headword here. In the next row he identifies Dhum as Dhumralochan alongside Chand and Mund. Mahishasur is named explicitly in the refrain, so that adversary should not be imported as Harbans’s local gloss of ਮਹਿਖ ਮਤੇ.',
     'ਪਹਿਲੀ ਪੰਕਤੀ ਅਸੁਰਾਂ ਨੂੰ ਤੋੜਨ ਅਤੇ ਉਦੰਡ ਬਲਾਂ ਨੂੰ ਦੰਡਣ ਦੀ ਉਸਤਤ ਕਰਦੀ ਹੈ। ਹਰਬੰਸ ਸਿੰਘ ਮਤੇ ਨੂੰ ਸੰਢੇ ਵਰਗੇ ਜਿਗਰੇ ਰਾਹੀਂ ਖੋਲ੍ਹਦੇ ਹਨ; ਇੱਥੇ ਮਹਿਖ ਦਾ ਵੱਖ ਪਦਾਰਥ ਨਹੀਂ ਦਿੰਦੇ। ਅਗਲੀ ਪੰਕਤੀ ਵਿੱਚ ਚੰਡ ਅਤੇ ਮੁੰਡ ਨਾਲ ਧੂਮ ਨੂੰ ਧੂਮ੍ਰਲੋਚਨ ਪਛਾਣਦੇ ਹਨ। ਮਹਿਖਾਸੁਰ ਦਾ ਨਾਂ ਟੇਕ ਵਿੱਚ ਸਪਸ਼ਟ ਹੈ; ਉਸ ਵਿਰੋਧੀ ਨੂੰ ਮਹਿਖ ਮਤੇ ਦਾ ਹਰਬੰਸ ਦਾ ਸਥਾਨਕ ਅਰਥ ਨਹੀਂ ਬਣਾਉਣਾ।',
     ['M1'], ['Harbans PDF197, printed192'])
pair('QJ3', 214, 'detailed', 1,
     'The arrow-stream strikes the wicked. Harbans Singh prints ਪੁਸਟ ਪ੍ਰਕਰਖਣ and explains delight given to nourished or flourishing beings; his running arth does not restrict them to fighters. This is an attributed reading beside the pinned ਪੁਸਟ ਪ੍ਰਹਰਖਣਿ. The final row extends acclaim through the realms, with its sky/lower-realm wording discussed below.',
     'ਤੀਰਾਂ ਦੀ ਧਾਰ ਦੁਸ਼ਟਾਂ ਉੱਤੇ ਪੈਂਦੀ ਹੈ। ਹਰਬੰਸ ਸਿੰਘ ਪੁਸਟ ਪ੍ਰਕਰਖਣ ਛਾਪ ਕੇ ਪੁਸ਼ਟ ਜਾਂ ਵਧੇ-ਫੁਲੇ ਜੀਵਾਂ ਨੂੰ ਖ਼ੁਸ਼ੀ ਦੇਣਾ ਕਰਦੇ ਹਨ; ਉਨ੍ਹਾਂ ਦਾ ਚੱਲਦਾ ਅਰਥ ਉਨ੍ਹਾਂ ਨੂੰ ਕੇਵਲ ਜੋਧੇ ਨਹੀਂ ਕਹਿੰਦਾ। ਇਹ ਮੂਲ ਪੁਸਟ ਪ੍ਰਹਰਖਣਿ ਦੇ ਨਾਲ ਨਾਂ-ਸਹਿਤ ਪੜ੍ਹਤ ਹੈ। ਅੰਤਲੀ ਪੰਕਤੀ ਲੋਕਾਂ ਵਿੱਚ ਜੈ ਫੈਲਾਉਂਦੀ ਹੈ; ਅਕਾਸ਼ ਅਤੇ ਹੇਠਲੇ ਲੋਕ ਦਾ ਪਾਠਕ ਭੇਦ ਹੇਠਾਂ ਦੱਸਿਆ ਹੈ।',
     ['M3'], ['Harbans PDF198–199, printed193–194; actual214 gloss on199, not204'])
pair('QJ3', 214, 'deep', 0,
     'The pinned ending has ਭੂਮ ਅਕਾਸ. Both Harbans Singh and Sardara Singh print ਰਸਾਤਲ at the corresponding place, naming the lower realm instead of sky. At the earlier phrase, Harbans prints ਪ੍ਰਕਰਖਣ, whereas Sardara prints ਪ੍ਰਹਰਖਣ. Harbans supplies the delight-giving explanation; Sardara’s text-only witness confirms a form, not that meaning. These differences remain in the commentary apparatus while every pinned word is retained.',
     'ਮੂਲ ਅੰਤ ਭੂਮ ਅਕਾਸ ਹੈ। ਹਰਬੰਸ ਸਿੰਘ ਅਤੇ ਸਰਦਾਰਾ ਸਿੰਘ ਦੋਵੇਂ ਉਸੇ ਥਾਂ ਰਸਾਤਲ ਛਾਪਦੇ ਹਨ, ਜੋ ਅਕਾਸ਼ ਦੀ ਥਾਂ ਹੇਠਲੇ ਲੋਕ ਦਾ ਨਾਂ ਹੈ। ਪਹਿਲੇ ਪਦ ਵਿੱਚ ਹਰਬੰਸ ਪ੍ਰਕਰਖਣ ਅਤੇ ਸਰਦਾਰਾ ਪ੍ਰਹਰਖਣ ਛਾਪਦੇ ਹਨ। ਖ਼ੁਸ਼ੀ ਦੇਣ ਦਾ ਅਰਥ ਹਰਬੰਸ ਦਿੰਦੇ ਹਨ; ਸਰਦਾਰਾ ਦਾ ਕੇਵਲ ਛਪਿਆ ਪਾਠ ਪਦ-ਰੂਪ ਦਾ ਗਵਾਹ ਹੈ, ਉਸ ਅਰਥ ਦਾ ਨਹੀਂ। ਇਹ ਫ਼ਰਕ ਵਿਆਖਿਆ ਵਿੱਚ ਦਰਜ ਹਨ ਅਤੇ ਮੂਲ ਦਾ ਹਰ ਪਦ ਅਬਦਲ ਹੈ।',
     ['M2', 'M3', 'M12'], ['Harbans PDF198–199, printed193–194; Sardara PDF42, printed81'])
note('QJ3', 214,
     'Harbans Singh prints ਪੁਸਟ ਪ੍ਰਕਰਖਣ and explains giving delight to nourished or flourishing beings. Sardara prints ਪ੍ਰਹਰਖਣ without a local arth. The pinned ਪ੍ਰਹਰਖਣਿ is retained; neither a destruction gloss nor a restriction to fighters is supplied by this source passage.',
     'ਹਰਬੰਸ ਸਿੰਘ ਪੁਸਟ ਪ੍ਰਕਰਖਣ ਛਾਪ ਕੇ ਪੁਸ਼ਟ ਜਾਂ ਵਧੇ-ਫੁਲੇ ਜੀਵਾਂ ਨੂੰ ਖ਼ੁਸ਼ੀ ਦੇਣਾ ਕਰਦੇ ਹਨ। ਸਰਦਾਰਾ ਪ੍ਰਹਰਖਣ ਛਾਪਦੇ ਹਨ ਪਰ ਸਥਾਨਕ ਅਰਥ ਨਹੀਂ ਦਿੰਦੇ। ਮੂਲ ਪ੍ਰਹਰਖਣਿ ਰੱਖਿਆ ਹੈ; ਇਸ ਸਰੋਤੀ ਪਾਠ ਤੋਂ ਨਾਸ ਕਰਨਾ ਜਾਂ ਕੇਵਲ ਜੋਧਿਆਂ ਵਾਲੀ ਪਾਬੰਦੀ ਨਹੀਂ ਮਿਲਦੀ।',
     ['M3'], ['Harbans PDF198–199; Sardara PDF42'])
pair('QJ3', 217, 'deep', 0,
     'The pinned row reads ਦਾੜ੍ਹੀ ਪ੍ਰਦੰਤੇ. Both inspected prints read ਦਾੜਵੀ ਪ੍ਰਦੰਤੇ at this point; Harbans Singh develops a comparison between beautiful teeth and pomegranate seeds. His explanation depends on that different word form and is not a settled literal gloss of ਦਾੜ੍ਹੀ. Sardara’s matching printed form has no accompanying arth. The movement from broken pride to dharam’s flag remains, while the exact epithet stays open for qualified textual review.',
     'ਮੂਲ ਪੰਕਤੀ ਦਾੜ੍ਹੀ ਪ੍ਰਦੰਤੇ ਹੈ। ਇਸ ਥਾਂ ਦੋਵੇਂ ਵੇਖੀਆਂ ਛਪਾਈਆਂ ਦਾੜਵੀ ਪ੍ਰਦੰਤੇ ਦਿੰਦੀਆਂ ਹਨ; ਹਰਬੰਸ ਸਿੰਘ ਸੁੰਦਰ ਦੰਦਾਂ ਅਤੇ ਅਨਾਰ ਦੇ ਦਾਣਿਆਂ ਦਾ ਤੁਲਨਾਤਮਕ ਬਿੰਬ ਖੋਲ੍ਹਦੇ ਹਨ। ਉਨ੍ਹਾਂ ਦਾ ਅਰਥ ਉਸ ਵੱਖ ਪਦ-ਰੂਪ ਉੱਤੇ ਟਿਕਿਆ ਹੈ, ਦਾੜ੍ਹੀ ਦਾ ਪੱਕਾ ਸ਼ਾਬਦਿਕ ਪਦਾਰਥ ਨਹੀਂ। ਸਰਦਾਰਾ ਦੀ ਮਿਲਦੀ ਛਪੀ ਲਿਖਤ ਨਾਲ ਅਰਥ ਨਹੀਂ ਦਿੱਤਾ। ਟੁੱਟੇ ਹੰਕਾਰ ਤੋਂ ਧਰਮ ਦੀ ਧੁਜ ਤੱਕ ਦੀ ਚਾਲ ਰਹਿੰਦੀ ਹੈ ਅਤੇ ਇਹ ਖ਼ਾਸ ਪਦ ਯੋਗ ਪਾਠਕ ਸਮੀਖਿਆ ਲਈ ਖੁੱਲ੍ਹਾ ਹੈ।',
     ['M4', 'M12'], ['Harbans PDF201–202, printed196–197; Sardara PDF42–43, printed81–82'])
note('QJ3', 217,
     'The pinned ਦਾੜ੍ਹੀ is retained. Harbans and Sardara print ਦਾੜਵੀ; Harbans uses the pomegranate-and-teeth comparison. That explanation remains dependent on the different printed word, with qualified review pending.',
     'ਮੂਲ ਦਾੜ੍ਹੀ ਰੱਖਿਆ ਹੈ। ਹਰਬੰਸ ਅਤੇ ਸਰਦਾਰਾ ਦਾੜਵੀ ਛਾਪਦੇ ਹਨ; ਹਰਬੰਸ ਅਨਾਰ ਅਤੇ ਦੰਦਾਂ ਦੀ ਤੁਲਨਾ ਕਰਦੇ ਹਨ। ਉਹ ਅਰਥ ਵੱਖ ਛਪੇ ਪਦ ਉੱਤੇ ਟਿਕਿਆ ਹੈ ਅਤੇ ਯੋਗ ਸਮੀਖਿਆ ਬਾਕੀ ਹੈ।',
     ['M4'], ['Harbans PDF201; Sardara PDF42'])
pair('QJ3', 221, 'simple', 0,
     'The battle portrait gives the eyes an arrow’s sharpness and the flowing locks a mare’s swiftness. Whip and axe are held in the hand; lightning, a lion-like waist and fear-causing force surround the refrain of victory over Raktasur and Sumbh.',
     'ਜੁੱਧਕ ਚਿੱਤਰ ਵਿੱਚ ਨੈਣਾਂ ਦੀ ਤਿੱਖਿਆਈ ਤੀਰਾਂ ਨਾਲ ਅਤੇ ਲਹਿਰਾਉਂਦੀਆਂ ਜ਼ੁਲਫ਼ਾਂ ਦੀ ਤੇਜ਼ੀ ਘੋੜੀ ਨਾਲ ਤੁਲੀ ਹੈ। ਹੱਥ ਵਿੱਚ ਕੋਰੜਾ ਅਤੇ ਕੁਹਾੜਾ ਹਨ; ਬਿਜਲੀ, ਸ਼ੇਰ ਵਰਗਾ ਲੱਕ ਅਤੇ ਭੈ ਪਾਉਣ ਵਾਲਾ ਬਲ ਰਕਤਾਸੁਰ ਤੇ ਸੁੰਭ ਉੱਤੇ ਜਿੱਤ ਦੀ ਟੇਕ ਨਾਲ ਹਨ।',
     ['M5', 'M6'], ['Harbans PDF204–205, printed199–200'])
pair('QJ3', 221, 'detailed', 0,
     'Harbans Singh’s running arth connects the lively eyes and serpent-like locks to comparisons: the eyes are sharper than arrows, and the locks move more swiftly than a mare. Thus the mare and arrows function within the portrait, rather than as a separate mount and armament list. The next row puts whip and axe in the hand and returns to rescue from hell and uplift of the lowly.',
     'ਹਰਬੰਸ ਸਿੰਘ ਦਾ ਚੱਲਦਾ ਅਰਥ ਚੰਚਲ ਨੈਣਾਂ ਅਤੇ ਸੱਪ ਵਰਗੀਆਂ ਜ਼ੁਲਫ਼ਾਂ ਨਾਲ ਤੁਲਨਾਵਾਂ ਜੋੜਦਾ ਹੈ: ਨੈਣ ਤੀਰਾਂ ਨਾਲੋਂ ਤਿੱਖੇ ਅਤੇ ਜ਼ੁਲਫ਼ਾਂ ਘੋੜੀ ਨਾਲੋਂ ਤੇਜ਼ ਹਨ। ਇਸ ਲਈ ਘੋੜੀ ਅਤੇ ਤੀਰ ਚਿੱਤਰ ਦੀਆਂ ਉਪਮਾਵਾਂ ਹਨ, ਵੱਖ ਸਵਾਰੀ ਅਤੇ ਸ਼ਸਤ੍ਰਾਂ ਦੀ ਸੂਚੀ ਨਹੀਂ। ਅਗਲੀ ਪੰਕਤੀ ਹੱਥ ਵਿੱਚ ਕੋਰੜਾ ਤੇ ਕੁਹਾੜਾ ਰੱਖ ਕੇ ਨਰਕ ਤੋਂ ਬਚਾਉਣ ਅਤੇ ਅਧਮ ਨੂੰ ਉਠਾਉਣ ਵੱਲ ਮੁੜਦੀ ਹੈ।',
     ['M6'], ['Harbans PDF204–205, full Chhand221 padarth and arth'])
pair('QJ3', 221, 'detailed', 1,
     'Lightning and a lion-like waist heighten beauty and force. Harbans Singh then describes causing fear, rather than being fearless, alongside the fierce account. The final row names Raktasur and twice names Sumbh in the pinned wording. Both occurrences are retained, with the witnesses’ different second name explained below.',
     'ਬਿਜਲੀ ਅਤੇ ਸ਼ੇਰ ਵਰਗਾ ਲੱਕ ਛਬਿ ਅਤੇ ਬਲ ਵਧਾਉਂਦੇ ਹਨ। ਹਰਬੰਸ ਸਿੰਘ ਫਿਰ ਕ੍ਰੂਰ ਕਥਾ ਨਾਲ ਭੈ ਪੈਦਾ ਕਰਨਾ ਦੱਸਦੇ ਹਨ, ਨਿਡਰ ਹੋਣਾ ਨਹੀਂ। ਅੰਤਲੀ ਪੰਕਤੀ ਰਕਤਾਸੁਰ ਅਤੇ ਮੂਲ ਲਿਖਤ ਵਿੱਚ ਦੋ ਵਾਰ ਸੁੰਭ ਦਾ ਨਾਂ ਲੈਂਦੀ ਹੈ। ਦੋਵੇਂ ਮੌਜੂਦਗੀਆਂ ਰੱਖੀਆਂ ਹਨ ਅਤੇ ਗਵਾਹਾਂ ਦਾ ਵੱਖ ਦੂਜਾ ਨਾਂ ਹੇਠਾਂ ਦੱਸਿਆ ਹੈ।',
     ['M5'], ['Harbans PDF205, printed200'])
pair('QJ3', 222, 'detailed', 0,
     'Lotus eyes appear beside relief from worry and tightened armour. The next row adds a lightning-like smile and parrot-like nose. Harbans Singh’s running arth continues with fine feet and beautiful clothing before returning to the devouring of the wicked.',
     'ਕਮਲ-ਨੈਣ ਚਿੰਤਾ ਤੋਂ ਛੁਟਕਾਰੇ ਅਤੇ ਕੱਸੇ ਕਵਚ ਨਾਲ ਆਉਂਦੇ ਹਨ। ਅਗਲੀ ਪੰਕਤੀ ਬਿਜਲੀ ਵਰਗਾ ਹਾਸਾ ਅਤੇ ਤੋਤੇ ਵਰਗਾ ਨੱਕ ਜੋੜਦੀ ਹੈ। ਹਰਬੰਸ ਸਿੰਘ ਦਾ ਚੱਲਦਾ ਅਰਥ ਸੁੰਦਰ ਪੈਰ ਅਤੇ ਸੋਹਣੀ ਪੁਸ਼ਾਕ ਤੋਂ ਦੁਸ਼ਟਾਂ ਨੂੰ ਗ੍ਰਸਣ ਵੱਲ ਜਾਂਦਾ ਹੈ।',
     ['M6', 'O222'], ['Harbans PDF205–206, printed200–201'])
pair('QJ3', 222, 'detailed', 1,
     'Beautiful, lively limbs and a connection with the Vedas are followed by a stride compared with a mare’s swiftness in Harbans Singh’s arth. The stanza then returns to cutting down asuras. The refrain joins Mahishasur’s defeat to primal, beginningless and unfathomable qualities, keeping bodily imagery beside transcendent praise.',
     'ਹਰਬੰਸ ਸਿੰਘ ਦੇ ਅਰਥ ਵਿੱਚ ਚੰਚਲ ਸੁੰਦਰ ਅੰਗ ਅਤੇ ਵੇਦਾਂ ਨਾਲ ਪ੍ਰਸੰਗ ਪਿੱਛੋਂ ਚਾਲ ਦੀ ਘੋੜੀ ਦੀ ਤੇਜ਼ੀ ਨਾਲ ਤੁਲਨਾ ਹੈ। ਛੰਦ ਫਿਰ ਅਸੁਰਾਂ ਨੂੰ ਖੰਡਣ ਵੱਲ ਮੁੜਦਾ ਹੈ। ਟੇਕ ਮਹਿਖਾਸੁਰ ਦੀ ਹਾਰ ਨਾਲ ਆਦਿ, ਅਨਾਦਿ ਅਤੇ ਅਗਾਧ ਗੁਣ ਜੋੜ ਕੇ ਦੇਹੀ ਬਿੰਬ ਨੂੰ ਹੱਦਾਂ ਤੋਂ ਪਰੇ ਉਸਤਤ ਨਾਲ ਰੱਖਦੀ ਹੈ।',
     ['M6'], ['Harbans PDF206, printed201'])
pair('QJ3', 222, 'deep', 0,
     'Harbans Singh’s padarth names britan as a daitya, while his running arth reads the corresponding expression as relieving sadness; the following ਸੋਚ clause also supports the distress theme. His nose comparison gives ਨਾਸੇ its local bodily sense. Both Harbans and Sardara print ਪ੍ਰਿਅੰਗੀ beside the pinned ਪ੍ਰਅੰਗੀ, and Sardara prints ਸੁਭ੍ਰਿਤ ਸੁਬਾਸੇ in the attire phrase. Sardara’s forms are textual evidence only because he withholds arth for this sequence.',
     'ਹਰਬੰਸ ਸਿੰਘ ਦੇ ਪਦਾਰਥ ਵਿੱਚ ਬ੍ਰਿਤਨ ਦੈਤ ਹੈ, ਪਰ ਚੱਲਦੇ ਅਰਥ ਵਿੱਚ ਉਸੇ ਪਦ ਨਾਲ ਉਦਾਸੀ ਹਟਾਉਣਾ ਹੈ; ਅਗਲਾ ਸੋਚ ਉਪਵਾਕ ਵੀ ਚਿੰਤਾ ਦਾ ਵਿਸ਼ਾ ਸਪਸ਼ਟ ਕਰਦਾ ਹੈ। ਉਨ੍ਹਾਂ ਦੀ ਨੱਕ ਵਾਲੀ ਤੁਲਨਾ ਨਾਸੇ ਦਾ ਸਥਾਨਕ ਦੇਹੀ ਅਰਥ ਦਿੰਦੀ ਹੈ। ਮੂਲ ਪ੍ਰਅੰਗੀ ਦੇ ਨਾਲ ਹਰਬੰਸ ਅਤੇ ਸਰਦਾਰਾ ਦੋਵੇਂ ਪ੍ਰਿਅੰਗੀ ਛਾਪਦੇ ਹਨ; ਪੁਸ਼ਾਕ ਵਾਲੇ ਪਦ ਵਿੱਚ ਸਰਦਾਰਾ ਸੁਭ੍ਰਿਤ ਸੁਬਾਸੇ ਦਿੰਦੇ ਹਨ। ਸਰਦਾਰਾ ਦੇ ਰੂਪ ਕੇਵਲ ਪਾਠਕ ਸਬੂਤ ਹਨ, ਕਿਉਂਕਿ ਉਹ ਇਸ ਲੜੀ ਦੇ ਅਰਥ ਨਹੀਂ ਦਿੰਦੇ।',
     ['M12', 'O222'], ['Harbans PDF205–206; Sardara PDF43, printed82'])
pair('QJ3', 223, 'detailed', 1,
     'The third row returns to burning hostile forces. Harbans Singh reads ਮਨ ਤਨ ਰਿੱਝੈ as the enemies’ mind and body being scorched or tormented, then explains ਸਭੈ ਨ ਭੱਜੈ as not fleeing from among the warriors. This resistance is part of the battle portrait. The ending invokes Chand’s defeat and the primal light.',
     'ਤੀਜੀ ਪੰਕਤੀ ਵੈਰੀ ਬਲਾਂ ਨੂੰ ਸਾੜਨ ਵੱਲ ਮੁੜਦੀ ਹੈ। ਹਰਬੰਸ ਸਿੰਘ ਮਨ ਤਨ ਰਿੱਝੈ ਨੂੰ ਵੈਰੀਆਂ ਦੇ ਮਨ-ਤਨ ਸੜਨ ਜਾਂ ਦੁਖੀ ਹੋਣ ਵਜੋਂ ਲੈ ਕੇ ਸਭੈ ਨ ਭੱਜੈ ਨੂੰ ਜੋਧਿਆਂ ਵਿਚੋਂ ਨਾ ਭੱਜਣਾ ਕਰਦੇ ਹਨ। ਇਹ ਡਟਣਾ ਜੁੱਧਕ ਚਿੱਤਰ ਦਾ ਹਿੱਸਾ ਹੈ। ਅੰਤ ਚੰਡ ਦੀ ਹਾਰ ਅਤੇ ਆਦਿ ਪ੍ਰਕਾਸ਼ ਦਾ ਸੰਬੋਧਨ ਕਰਦਾ ਹੈ।',
     ['M7'], ['Harbans PDF206–207, printed201–202; complete Chhand223'])
pair('QJ3', 223, 'deep', 0,
     'The stanza shifts the affected subject from a heart receiving peace to hostile armies under assault. Harbans Singh’s local battle reading of ਰਿੱਝੈ and his non-flight explanation preserve that shift. Sardara supplies no arth; his printed close of the third row reads ਹਰੋ ਹਰੰ against the pinned ਰੋਹ ਰਣੰ. This textual difference is recorded without making it a second commentary on Harbans’s reading.',
     'ਛੰਦ ਅਸਰ ਸਹਿਣ ਵਾਲੇ ਨੂੰ ਸੁਖ ਪਾਉਂਦੇ ਹਿਰਦੇ ਤੋਂ ਵਾਰ ਹੇਠ ਵੈਰੀ ਦਲਾਂ ਵੱਲ ਬਦਲਦਾ ਹੈ। ਹਰਬੰਸ ਸਿੰਘ ਦੀ ਰਿੱਝੈ ਦੀ ਸਥਾਨਕ ਜੰਗੀ ਪੜ੍ਹਤ ਅਤੇ ਨਾ ਭੱਜਣ ਦਾ ਅਰਥ ਉਹ ਮੋੜ ਰੱਖਦੇ ਹਨ। ਸਰਦਾਰਾ ਅਰਥ ਨਹੀਂ ਦਿੰਦੇ; ਤੀਜੀ ਪੰਕਤੀ ਦੇ ਅੰਤ ਉਨ੍ਹਾਂ ਦੀ ਛਪਾਈ ਮੂਲ ਰੋਹ ਰਣੰ ਦੇ ਸਾਹਮਣੇ ਹਰੋ ਹਰੰ ਹੈ। ਇਹ ਪਾਠਕ ਫ਼ਰਕ ਹਰਬੰਸ ਦੇ ਅਰਥ ਦੀ ਦੂਜੀ ਵਿਆਖਿਆ ਬਣਾਏ ਬਿਨਾ ਦਰਜ ਹੈ।',
     ['M7', 'M12'], ['Harbans PDF207; Sardara PDF43, printed82'])
pair('QJ3', 224, 'simple', 0,
     'Sword-battle, resistance to the wicked and fierce wrath form the opening. The praise then reaches beyond a battlefield: the power that destroys the world is also addressed as overcoming dissolution itself.',
     'ਸ਼ੁਰੂ ਤਲਵਾਰ ਦੇ ਜੁੱਧ, ਦੁਸ਼ਟ-ਵਿਰੋਧ ਅਤੇ ਪ੍ਰਚੰਡ ਰੋਹ ਨੂੰ ਇਕੱਠੇ ਰੱਖਦਾ ਹੈ। ਉਸਤਤ ਫਿਰ ਜੰਗ-ਭੂਮੀ ਤੋਂ ਅੱਗੇ ਜਾਂਦੀ ਹੈ: ਜਗਤ ਦਾ ਸੰਹਾਰ ਕਰਨ ਵਾਲੀ ਸ਼ਕਤੀ ਪ੍ਰਲੈ ਨੂੰ ਵੀ ਮਿਟਾਉਣ ਵਾਲੀ ਸੰਬੋਧੀ ਹੈ।',
     ['M8'], ['Harbans PDF207–208, printed202–203'])
pair('QJ3', 224, 'detailed', 0,
     'Chachari prajodhan places the address in armed conflict, followed by resistance to the wicked. For ਰੋਸ ਅਰੋਧਨ, Harbans Singh gives ਰੋਸ as wrath and ਅਰੋਧਨ as stopping, then writes ਰੋਹ ਨਾਲ ਰੁਕਣ ਵਾਲੀ in the running arth. The relation is not a clear instruction to control one’s own anger and remains qualified here. Dhumralochan’s defeat follows beside overcoming dissolution, destroying the world and pure understanding.',
     'ਚਾਚਰੀ ਪ੍ਰਜੋਧਨ ਸੰਬੋਧਨ ਨੂੰ ਸ਼ਸਤ੍ਰ-ਜੁੱਧ ਵਿੱਚ ਰੱਖਦਾ ਹੈ, ਜਿਸ ਪਿੱਛੋਂ ਦੁਸ਼ਟ-ਵਿਰੋਧ ਹੈ। ਰੋਸ ਅਰੋਧਨ ਲਈ ਹਰਬੰਸ ਸਿੰਘ ਰੋਸ ਨੂੰ ਰੋਹ ਅਤੇ ਅਰੋਧਨ ਨੂੰ ਰੁਕਣ ਵਾਲੀ ਕਰਕੇ ਚੱਲਦੇ ਅਰਥ ਵਿੱਚ ਰੋਹ ਨਾਲ ਰੁਕਣ ਵਾਲੀ ਲਿਖਦੇ ਹਨ। ਇਸ ਦਾ ਸਬੰਧ ਆਪਣਾ ਕ੍ਰੋਧ ਕਾਬੂ ਕਰਨ ਦੀ ਸਪਸ਼ਟ ਹਦਾਇਤ ਨਹੀਂ ਬਣਦਾ ਅਤੇ ਇੱਥੇ ਯੋਗ ਵਿਚਾਰ ਲਈ ਖੁੱਲ੍ਹਾ ਹੈ। ਫਿਰ ਧੂਮ੍ਰਲੋਚਨ ਦੀ ਹਾਰ ਨਾਲ ਪ੍ਰਲੈ ਦਾ ਨਾਸ, ਜਗਤ ਦਾ ਸੰਹਾਰ ਅਤੇ ਸੁੱਧ ਮਤਿ ਹਨ।',
     ['M8'], ['Harbans PDF207, printed202; padarth and running arth, continuing208'])
pair('QJ3', 224, 'detailed', 1,
     'Jalpa jayanti introduces another name or epithet before the crushing of enemies and burning of the wicked. Harbans Singh takes ਮਤੇ through ਮਸਤੀ, an intense exuberance, rather than firmness of resolve. The refrain returns to the primal and unfathomable course. By addressing the ending of worlds, the movement exceeds any single named battlefield.',
     'ਜਾਲਪਾ ਜਯੰਤੀ ਵੈਰੀ ਮਥਣ ਅਤੇ ਦੁਸ਼ਟ ਸਾੜਨ ਤੋਂ ਪਹਿਲਾਂ ਹੋਰ ਨਾਂ ਜਾਂ ਵਿਸ਼ੇਸ਼ਣ ਲਿਆਉਂਦਾ ਹੈ। ਹਰਬੰਸ ਸਿੰਘ ਮਤੇ ਨੂੰ ਮਸਤੀ, ਗਾੜ੍ਹੇ ਉਲਾਸ, ਰਾਹੀਂ ਲੈਂਦੇ ਹਨ, ਪੱਕੇ ਇਰਾਦੇ ਵਜੋਂ ਨਹੀਂ। ਟੇਕ ਆਦਿ ਅਤੇ ਅਗਾਧ ਗਤੀ ਵੱਲ ਮੁੜਦੀ ਹੈ। ਲੋਕਾਂ ਦੇ ਅੰਤ ਨੂੰ ਸੰਬੋਧ ਕੇ ਚਾਲ ਕਿਸੇ ਇੱਕ ਨਾਂਵਾਲੀ ਜੰਗ-ਭੂਮੀ ਤੋਂ ਵੱਡੀ ਹੋ ਜਾਂਦੀ ਹੈ।',
     ['M10'], ['Harbans PDF207–208, printed202–203'])
pair('QJ3', 224, 'deep', 0,
     'Harbans Singh explains pralai prajunsan as overcoming dissolution itself. For Jalpa his padarth gives discourse or its activity and a goddess associated with Jalpagiri, while his running arth uses speech-goddess language. The local padarth does not explicitly identify Jalpa as Chandi. These are attributed commentarial descriptions; the geographical identification is not independently verified. Sardara’s withheld arth leaves the theological relation open for qualified consideration.',
     'ਹਰਬੰਸ ਸਿੰਘ ਪ੍ਰਲੈ ਪ੍ਰਜੁੰਸਨ ਨੂੰ ਪ੍ਰਲੈ ਦਾ ਹੀ ਨਾਸ ਕਰਨਾ ਲੈਂਦੇ ਹਨ। ਜਾਲਪਾ ਲਈ ਉਨ੍ਹਾਂ ਦਾ ਪਦਾਰਥ ਚਰਚਾ ਜਾਂ ਉਸ ਦੀ ਬ੍ਰਿਤੀ ਅਤੇ ਜਲਪਾਗਿਰੀ ਨਾਲ ਜੁੜੀ ਦੇਵੀ ਦਿੰਦਾ ਹੈ; ਚੱਲਦੇ ਅਰਥ ਵਿੱਚ ਬਾਣੀ-ਦੇਵੀ ਦੀ ਬੋਲੀ ਹੈ। ਸਥਾਨਕ ਪਦਾਰਥ ਜਾਲਪਾ ਨੂੰ ਸਪਸ਼ਟ ਚੰਡੀ ਨਹੀਂ ਕਹਿੰਦਾ। ਇਹ ਟੀਕਾਕਾਰ ਦੇ ਨਾਂ-ਸਹਿਤ ਵਰਣਨ ਹਨ; ਭੂਗੋਲਕ ਪਛਾਣ ਵੱਖ ਜਾਂਚੀ ਨਹੀਂ। ਸਰਦਾਰਾ ਦੇ ਅਰਥ ਨਾ ਦੇਣ ਕਾਰਨ ਧਾਰਮਿਕ ਸਬੰਧ ਯੋਗ ਵਿਚਾਰ ਲਈ ਖੁੱਲ੍ਹਾ ਹੈ।',
     ['M9'], ['Harbans PDF207–208, printed202–203'])
pair('QJ3', 225, 'detailed', 0,
     'Harbans Singh reads ਖਤ੍ਰੀਆਣ through the mettle or honour associated with Kshatriyas, beside the arrow-bearing ਖਤੰਗੀ. Abhai, abhangi and anangi immediately deny fear, breakage and confinement to a body. The next row names Briralachh and Chhachhur as overcome adversaries and intensifies the radiant force.',
     'ਹਰਬੰਸ ਸਿੰਘ ਖਤ੍ਰੀਆਣ ਨੂੰ ਖੱਤਰੀਆਂ ਵਰਗੀ ਅਣਖ ਰਾਹੀਂ ਲੈਂਦੇ ਹਨ; ਨਾਲ ਤੀਰ ਧਾਰਨ ਵਾਲੀ ਖਤੰਗੀ ਹੈ। ਅਭੈ, ਅਭੰਗੀ ਅਤੇ ਅਨੰਗੀ ਤੁਰੰਤ ਡਰ, ਟੁੱਟਣ ਅਤੇ ਦੇਹ ਵਿੱਚ ਬੱਝਣ ਨੂੰ ਨਕਾਰਦੇ ਹਨ। ਅਗਲੀ ਪੰਕਤੀ ਬ੍ਰਿੜਲਾਛ ਅਤੇ ਚਛੁਰ ਨੂੰ ਹਾਰੇ ਵਿਰੋਧੀ ਲੈਂਦੀ ਅਤੇ ਪ੍ਰਚੰਡ ਤੇਜ ਵਧਾਉਂਦੀ ਹੈ।',
     ['O225'], ['Harbans PDF208–209, printed203–204'])
pair('QJ3', 225, 'deep', 0,
     'Harbans Singh’s ਖਤ੍ਰੀਆਣ gloss concerns Kshatriya-like mettle, not a caste’s physical appearance. The adjoining anangi keeps embodied warrior imagery beside explicit freedom from embodiment. His running arth treats Chhachhur as the adversary here; an unusual isolated padarth must not displace that clear clause. Sardara prints the stanza without a local lexical explanation. No literal genealogy of the Divine is inferred from these images.',
     'ਹਰਬੰਸ ਸਿੰਘ ਦਾ ਖਤ੍ਰੀਆਣ ਪਦਾਰਥ ਖੱਤਰੀਆਂ ਵਰਗੀ ਅਣਖ ਦਾ ਹੈ, ਜਾਤ ਦੇ ਦੇਹੀ ਰੂਪ ਦਾ ਨਹੀਂ। ਨਾਲ ਅਨੰਗੀ ਜੋਧੇ ਦੇ ਦੇਹੀ ਬਿੰਬ ਨੂੰ ਦੇਹ ਤੋਂ ਸਪਸ਼ਟ ਸੁਤੰਤਰਤਾ ਨਾਲ ਰੱਖਦਾ ਹੈ। ਉਨ੍ਹਾਂ ਦਾ ਚੱਲਦਾ ਅਰਥ ਇੱਥੇ ਚਛੁਰ ਨੂੰ ਵਿਰੋਧੀ ਲੈਂਦਾ ਹੈ; ਅਨੋਖਾ ਇਕੱਲਾ ਪਦਾਰਥ ਉਸ ਸਪਸ਼ਟ ਉਪਵਾਕ ਦੀ ਥਾਂ ਨਾ ਲਵੇ। ਸਰਦਾਰਾ ਛੰਦ ਛਾਪਦੇ ਹਨ ਪਰ ਸਥਾਨਕ ਸ਼ਬਦੀ ਅਰਥ ਨਹੀਂ ਦਿੰਦੇ। ਇਨ੍ਹਾਂ ਬਿੰਬਾਂ ਤੋਂ ਪ੍ਰਭੂ ਦੀ ਸ਼ਾਬਦਿਕ ਵੰਸ਼ਾਵਲੀ ਨਹੀਂ ਕੱਢੀ।',
     ['O225'], ['Harbans PDF208, printed203'])
pair('QJ3', 226, 'detailed', 0,
     'Harbans Singh reads ਉਨਤਨ ਨਾਸੇ as an elevated or long nose, set between lightning and radiant light, with unequalled strength following. The next row moves to striking daityas and raining arrows, then to making the wicked hearts pound and having roots reaching the underworld. His local arth therefore gives both an effect on the enemies and an image of deep rootedness.',
     'ਹਰਬੰਸ ਸਿੰਘ ਉਨਤਨ ਨਾਸੇ ਨੂੰ ਉੱਚਾ ਜਾਂ ਲੰਮਾ ਨੱਕ ਕਰਦੇ ਹਨ, ਜੋ ਬਿਜਲੀ ਅਤੇ ਜੋਤਿ ਦੇ ਪ੍ਰਕਾਸ਼ ਵਿਚਕਾਰ ਹੈ; ਪਿੱਛੋਂ ਅਤੁਲ ਬਲ ਹੈ। ਅਗਲੀ ਪੰਕਤੀ ਦੈਤਾਂ ਉੱਤੇ ਵਾਰ ਅਤੇ ਤੀਰਾਂ ਦੀ ਵਰਖਾ ਤੋਂ ਦੁਸ਼ਟਾਂ ਦੇ ਦਿਲ ਧੜਕਾਉਣ ਅਤੇ ਪਤਾਲ ਤੱਕ ਜੜ੍ਹਾਂ ਹੋਣ ਵੱਲ ਜਾਂਦੀ ਹੈ। ਇਸ ਲਈ ਉਨ੍ਹਾਂ ਦਾ ਸਥਾਨਕ ਅਰਥ ਵੈਰੀਆਂ ਉੱਤੇ ਅਸਰ ਅਤੇ ਡੂੰਘੀਆਂ ਜੜ੍ਹਾਂ ਦਾ ਬਿੰਬ ਦੋਵੇਂ ਦਿੰਦਾ ਹੈ।',
     ['M11'], ['Harbans PDF209, printed204'])
pair('QJ3', 226, 'deep', 0,
     'The word ਨਾਸੇ has a local nose sense in Harbans Singh’s arth. Sardara’s text-only witness prints ਉੱਨਤ ਨਾਸੇ beside the pinned ਉਨਤਨ ਨਾਸੇ, a form difference that does not itself supply an interpretation. Bol nibahan and sant panahan then connect beauty and weapons with keeping one’s word and sheltering saints. The enemies’ pounding hearts and roots in the underworld are retained as distinct images.',
     'ਹਰਬੰਸ ਸਿੰਘ ਦੇ ਅਰਥ ਵਿੱਚ ਨਾਸੇ ਦਾ ਸਥਾਨਕ ਅਰਥ ਨੱਕ ਹੈ। ਸਰਦਾਰਾ ਦਾ ਕੇਵਲ ਛਪਿਆ ਪਾਠ ਮੂਲ ਉਨਤਨ ਨਾਸੇ ਦੇ ਸਾਹਮਣੇ ਉੱਨਤ ਨਾਸੇ ਦਿੰਦਾ ਹੈ; ਪਦ-ਰੂਪ ਦਾ ਇਹ ਫ਼ਰਕ ਆਪਣੇ ਆਪ ਵਿਆਖਿਆ ਨਹੀਂ ਦਿੰਦਾ। ਬੋਲ ਨਿਬਾਹਣਿ ਅਤੇ ਸੰਤ ਪਨਾਹਣਿ ਫਿਰ ਛਬਿ ਅਤੇ ਸ਼ਸਤ੍ਰਾਂ ਨੂੰ ਬਚਨ ਨਿਭਾਉਣ ਤੇ ਸੰਤਾਂ ਦੀ ਪਨਾਹ ਨਾਲ ਜੋੜਦੇ ਹਨ। ਵੈਰੀਆਂ ਦੇ ਧੜਕਦੇ ਦਿਲ ਅਤੇ ਪਤਾਲ ਦੀਆਂ ਜੜ੍ਹਾਂ ਵੱਖ ਬਿੰਬਾਂ ਵਜੋਂ ਰਹਿੰਦੇ ਹਨ।',
     ['M11', 'M12'], ['Harbans PDF209; Sardara PDF43, printed83'])
pair('QJ3', 227, 'deep', 0,
     'Harbans Singh’s circumambulation reading places deference to the saintly beside martial supremacy. His sword sense for sarang likewise belongs to this local explanation. Sardara leaves the meanings unexplained but prints ਅਰਿ ਦਲ ਸਾਰੇ where the pinned row reads ਅਰਿ ਦਲ ਗਾਹੇ. That wording is recorded as a textual alternative, without treating it as agreement with Harbans’s reading or changing the pinned source.',
     'ਹਰਬੰਸ ਸਿੰਘ ਦੀ ਪਰਿਕ੍ਰਮਾ ਵਾਲੀ ਪੜ੍ਹਤ ਸਾਧ ਜਨਾਂ ਅੱਗੇ ਆਦਰ ਵਿੱਚ ਝੁਕਣ ਨੂੰ ਜੁੱਧਕ ਸਰਬਲਤਾ ਨਾਲ ਰੱਖਦੀ ਹੈ। ਸਾਰੰਗ ਦਾ ਤਲਵਾਰ ਅਰਥ ਵੀ ਇਸ ਸਥਾਨਕ ਵਿਆਖਿਆ ਦਾ ਹੈ। ਸਰਦਾਰਾ ਅਰਥ ਨਹੀਂ ਦਿੰਦੇ, ਪਰ ਮੂਲ ਅਰਿ ਦਲ ਗਾਹੇ ਵਾਲੀ ਥਾਂ ਅਰਿ ਦਲ ਸਾਰੇ ਛਾਪਦੇ ਹਨ। ਇਹ ਲਿਖਤ ਪਾਠਕ ਵਿਕਲਪ ਵਜੋਂ ਦਰਜ ਹੈ; ਇਸ ਨੂੰ ਹਰਬੰਸ ਦੇ ਅਰਥ ਨਾਲ ਸਹਿਮਤੀ ਨਹੀਂ ਬਣਾਇਆ ਅਤੇ ਮੂਲ ਨਹੀਂ ਬਦਲਿਆ।',
     ['M12'], ['Sardara PDF43, printed83'])
pair('QJ3', 228, 'deep', 0,
     'Harbans Singh’s padarth distinguishes ਬਾਘ, a lion, from ਬਬੰਕੈ, roaring; his running arth expands the scene to a horse roaring like a lion. The pinned animal word remains unchanged. Sardara gives no arth, but prints ਗਰਬ ਮਹੀਲੀ beside the pinned ਗਰਬ ਗਹੀਲੀ in the opening row. These local differences are kept visible while the stanza’s causation, pride and repeated sounds retain their own sequence.',
     'ਹਰਬੰਸ ਸਿੰਘ ਦਾ ਪਦਾਰਥ ਬਾਘ ਨੂੰ ਸ਼ੇਰ ਅਤੇ ਬਬੰਕੈ ਨੂੰ ਗਰਜਣਾ ਕਰਕੇ ਵੱਖ ਕਰਦਾ ਹੈ; ਚੱਲਦਾ ਅਰਥ ਸ਼ੇਰ ਵਾਂਗ ਗਰਜਦੀ ਘੋੜੀ ਤੱਕ ਦ੍ਰਿਸ਼ ਵਧਾਉਂਦਾ ਹੈ। ਮੂਲ ਪਸ਼ੂ-ਪਦ ਅਬਦਲ ਹੈ। ਸਰਦਾਰਾ ਅਰਥ ਨਹੀਂ ਦਿੰਦੇ, ਪਰ ਪਹਿਲੀ ਪੰਕਤੀ ਵਿੱਚ ਮੂਲ ਗਰਬ ਗਹੀਲੀ ਦੇ ਸਾਹਮਣੇ ਗਰਬ ਮਹੀਲੀ ਛਾਪਦੇ ਹਨ। ਇਹ ਸਥਾਨਕ ਫ਼ਰਕ ਦਿੱਸਦੇ ਰਹਿੰਦੇ ਹਨ ਅਤੇ ਛੰਦ ਦੇ ਕਾਰਨ, ਹੰਕਾਰ ਤੇ ਮੁੜਦੀਆਂ ਧੁਨੀਆਂ ਆਪਣਾ ਕ੍ਰਮ ਰੱਖਦੇ ਹਨ।',
     ['M12', 'O228'], ['Harbans PDF211, printed206; Sardara PDF43, printed83'])
note('QJ3', 228,
     'Harbans Singh’s padarth gives ਬਾਘ as lion; the adjacent ਬਬੰਕੈ supplies the roar. His running arth expands this to a horse roaring like a lion. The expansion does not replace the pinned animal word.',
     'ਹਰਬੰਸ ਸਿੰਘ ਦੇ ਪਦਾਰਥ ਵਿੱਚ ਬਾਘ ਸ਼ੇਰ ਹੈ; ਨਾਲ ਦਾ ਬਬੰਕੈ ਗਰਜਣਾ ਦਿੰਦਾ ਹੈ। ਚੱਲਦਾ ਅਰਥ ਇਸ ਨੂੰ ਸ਼ੇਰ ਵਾਂਗ ਗਰਜਦੀ ਘੋੜੀ ਤੱਕ ਵਧਾਉਂਦਾ ਹੈ। ਉਹ ਵਿਸਤਾਰ ਮੂਲ ਪਸ਼ੂ-ਪਦ ਦੀ ਥਾਂ ਨਹੀਂ ਲੈਂਦਾ।',
     ['O228'], ['Harbans PDF211, printed206'])
pair('QJ3', 229, 'detailed', 1,
     'Harbans Singh describes a face more beautiful than the moon, followed by another repetition of rescue from hell and uplift of the fallen, then Mund’s defeat. The refrain returns to Mahishasur, Dhum and the primal account. Repeated rescue is therefore as structurally prominent as repeated combat.',
     'ਹਰਬੰਸ ਸਿੰਘ ਚੰਦ ਨਾਲੋਂ ਸੁੰਦਰ ਮੁਖ ਦੱਸਦੇ ਹਨ, ਜਿਸ ਨਾਲ ਫਿਰ ਨਰਕ ਤੋਂ ਬਚਾਉਣਾ ਅਤੇ ਪਤਿਤ ਉਠਾਉਣਾ ਦੁਹਰਿਆ ਹੈ; ਪਿੱਛੋਂ ਮੁੰਡ ਦੀ ਹਾਰ ਹੈ। ਟੇਕ ਮਹਿਖਾਸੁਰ, ਧੂਮ ਅਤੇ ਆਦਿ ਕਥਾ ਵੱਲ ਮੁੜਦੀ ਹੈ। ਇਸ ਲਈ ਬਣਤਰ ਵਿੱਚ ਮੁੜਦਾ ਉੱਧਾਰ ਮੁੜਦੇ ਜੁੱਧ ਜਿੰਨਾ ਹੀ ਉੱਘਾ ਹੈ।',
     ['O229'], ['Harbans PDF211–212, printed206–207'])

pair('GT0', 231, 'deep', 0,
     'The commentaries differ in the speaker’s action: Harbans Singh develops a request that the Divine explain, while Sardara Singh’s arth has the speaker undertake the description. The pinned ਤੁਮ ਕਹੋ remains, and the main explanation follows its request-form. Harbans prints ਤ੍ਰੈਣ ਤੰਤ and Sardara ਤ੍ਰੈਨ ਤੰਤ. Their padarths also differ: Harbans relates ਤ੍ਰੈਣ to essence or principle and ਤੰਤ to greatness; Sardara takes ਤ੍ਰੈਨ as of that Creator and ਤੰਤ as principle or reality. The measure-of-understanding clause does not warrant an invented three-part cosmology.',
     'ਟੀਕਿਆਂ ਵਿੱਚ ਵਕਤਾ ਦੀ ਕਰਨੀ ਵੱਖ ਹੈ: ਹਰਬੰਸ ਸਿੰਘ ਪ੍ਰਭੂ ਤੋਂ ਦੱਸਣ ਦੀ ਬੇਨਤੀ ਖੋਲ੍ਹਦੇ ਹਨ; ਸਰਦਾਰਾ ਸਿੰਘ ਦੇ ਅਰਥ ਵਿੱਚ ਵਕਤਾ ਆਪ ਵਰਣਨ ਕਰਦਾ ਹੈ। ਮੂਲ ਤੁਮ ਕਹੋ ਰਹਿੰਦਾ ਅਤੇ ਮੁੱਖ ਵਿਆਖਿਆ ਉਸ ਦੇ ਬੇਨਤੀ-ਰੂਪ ਨਾਲ ਹੈ। ਹਰਬੰਸ ਤ੍ਰੈਣ ਤੰਤ ਅਤੇ ਸਰਦਾਰਾ ਤ੍ਰੈਨ ਤੰਤ ਛਾਪਦੇ ਹਨ। ਪਦਾਰਥ ਵੀ ਵੱਖ ਹਨ: ਹਰਬੰਸ ਤ੍ਰੈਣ ਨੂੰ ਨਿਚੋੜ ਜਾਂ ਸਿਧਾਂਤ ਅਤੇ ਤੰਤ ਨੂੰ ਬਹੁਤ ਵੱਡਾ ਕਰਦੇ ਹਨ; ਸਰਦਾਰਾ ਤ੍ਰੈਨ ਨੂੰ ਉਸ ਕਰਤਾਰ ਦਾ ਅਤੇ ਤੰਤ ਨੂੰ ਸਿਧਾਂਤ ਜਾਂ ਹਕੀਕਤ ਲੈਂਦੇ ਹਨ। ਜਥਾ ਮਤ ਵਾਲਾ ਉਪਵਾਕ ਘੜੀ ਤਿੰਨ-ਹਿੱਸਿਆਂ ਦੀ ਸ੍ਰਿਸ਼ਟੀ-ਵਿਚਾਰਧਾਰਾ ਦਾ ਆਧਾਰ ਨਹੀਂ।',
     ['M14'], ['Harbans PDF213, printed208; Sardara PDF43, printed83'])
note('GT0', 231,
     'Harbans prints ਤ੍ਰੈਣ ਤੰਤ and Sardara ਤ੍ਰੈਨ ਤੰਤ. Harbans’s padarth connects ਤ੍ਰੈਣ with essence; Sardara reads of that Creator, followed by ਤੰਤ as principle. The pinned wording is retained.',
     'ਹਰਬੰਸ ਤ੍ਰੈਣ ਤੰਤ ਅਤੇ ਸਰਦਾਰਾ ਤ੍ਰੈਨ ਤੰਤ ਛਾਪਦੇ ਹਨ। ਹਰਬੰਸ ਦਾ ਪਦਾਰਥ ਤ੍ਰੈਣ ਨੂੰ ਤੱਤ ਨਾਲ ਜੋੜਦਾ ਹੈ; ਸਰਦਾਰਾ ਉਸ ਕਰਤਾਰ ਦਾ, ਅਤੇ ਤੰਤ ਨੂੰ ਤੱਤ ਕਰਦੇ ਹਨ। ਮੂਲ ਲਿਖਤ ਰੱਖੀ ਹੈ।',
     ['M14'], ['Harbans PDF213; Sardara PDF43'])
pair('GT0', 233, 'deep', 0,
     'The knowing subject differs between the arths. Harbans Singh describes all living beings as knowing the One’s existence; Sardara Singh describes all beings as known to the One. The main teaching keeps the relation visible without making one actor a consensus. Both readings lead to the direct question asking the mind why it does not serve.',
     'ਅਰਥਾਂ ਵਿੱਚ ਜਾਣਨ ਦਾ ਕਰਤਾ ਵੱਖ ਹੈ। ਹਰਬੰਸ ਸਿੰਘ ਸਭ ਜੀਵਾਂ ਨੂੰ ਇੱਕ ਦੀ ਹੋਂਦ ਜਾਣਨ ਵਾਲੇ ਕਰਦੇ ਹਨ; ਸਰਦਾਰਾ ਸਿੰਘ ਸਭ ਜੀਵਾਂ ਨੂੰ ਇੱਕ ਦੀ ਗਿਆਤ ਵਿੱਚ ਦੱਸਦੇ ਹਨ। ਮੁੱਖ ਸਿੱਖਿਆ ਸਬੰਧ ਦਿੱਸਦਾ ਰੱਖਦੀ ਹੈ; ਇੱਕ ਕਰਤਾ ਸਭ ਦੀ ਸਹਿਮਤੀ ਨਹੀਂ ਬਣਾਇਆ। ਦੋਵੇਂ ਪੜ੍ਹਤਾਂ ਮਨ ਨੂੰ ਸਿੱਧੇ ਪੁੱਛਣ ਤੱਕ ਜਾਂਦੀਆਂ ਹਨ ਕਿ ਸੇਵਾ ਕਿਉਂ ਨਹੀਂ ਕਰਦਾ।',
     ['M15'], ['Harbans PDF214, printed209; Sardara PDF44, printed84'])
note('GT0', 233,
     'Harbans Singh has creatures knowing the One’s existence; Sardara Singh has creatures known to the One. These different assignments of the knowing subject are retained.',
     'ਹਰਬੰਸ ਸਿੰਘ ਵਿੱਚ ਜੀਵ ਇੱਕ ਦੀ ਹੋਂਦ ਜਾਣਦੇ ਹਨ; ਸਰਦਾਰਾ ਸਿੰਘ ਵਿੱਚ ਜੀਵ ਇੱਕ ਦੀ ਗਿਆਤ ਵਿੱਚ ਹਨ। ਜਾਣਨ ਦੇ ਕਰਤੇ ਦੀਆਂ ਇਹ ਵੱਖ ਚੋਣਾਂ ਰੱਖੀਆਂ ਹਨ।',
     ['M15'], ['Harbans PDF214; Sardara PDF44'])
pair('GT0', 235, 'deep', 0,
     'Both Harbans Singh and Sardara Singh explain ਅਨਾਸ here as freedom from destruction. This local sense of imperishability fits the surrounding denial of decay. Repeated words for light and endurance develop constancy beyond changing bodily conditions. Their subject is the praised Divine form, so they do not promise that a human body will be free of illness or grief.',
     'ਹਰਬੰਸ ਸਿੰਘ ਅਤੇ ਸਰਦਾਰਾ ਸਿੰਘ ਦੋਵੇਂ ਇੱਥੇ ਅਨਾਸ ਨੂੰ ਨਾਸ ਤੋਂ ਰਹਿਤਤਾ ਕਰਦੇ ਹਨ। ਅਵਿਨਾਸ਼ਤਾ ਦਾ ਇਹ ਸਥਾਨਕ ਅਰਥ ਨਾਲ ਆਉਂਦੇ ਛਿੱਜਣ ਦੇ ਨਕਾਰ ਨਾਲ ਮਿਲਦਾ ਹੈ। ਪ੍ਰਕਾਸ਼ ਅਤੇ ਟਿਕਾਅ ਦੇ ਮੁੜਦੇ ਪਦ ਬਦਲਦੀਆਂ ਦੇਹੀ ਹਾਲਤਾਂ ਤੋਂ ਪਰੇ ਅਡੋਲਤਾ ਖੋਲ੍ਹਦੇ ਹਨ। ਉਨ੍ਹਾਂ ਦਾ ਵਿਸ਼ਾ ਉਸਤਤ ਕੀਤਾ ਰੱਬੀ ਸਰੂਪ ਹੈ; ਮਨੁੱਖੀ ਸਰੀਰ ਨੂੰ ਰੋਗ ਜਾਂ ਸੋਗ ਤੋਂ ਰਹਿਤ ਹੋਣ ਦਾ ਵਾਅਦਾ ਨਹੀਂ।',
     ['M16'], ['Harbans PDF214–215, printed209–210; Sardara PDF44, printed84'])
note('GT0', 235,
     'Both local explanations give freedom from destruction. The surrounding light, fear and death clauses support imperishability at this occurrence.',
     'ਦੋਵੇਂ ਸਥਾਨਕ ਅਰਥ ਨਾਸ ਤੋਂ ਰਹਿਤਤਾ ਦੇ ਹਨ। ਨਾਲ ਦੇ ਪ੍ਰਕਾਸ਼, ਭੈ ਅਤੇ ਮੌਤ ਵਾਲੇ ਉਪਵਾਕ ਇਸ ਥਾਂ ਅਵਿਨਾਸ਼ਤਾ ਦਾ ਅਰਥ ਮਜ਼ਬੂਤ ਕਰਦੇ ਹਨ।',
     ['M16'], ['Harbans PDF214–215; Sardara PDF44'])
pair('GT0', 240, 'detailed', 0,
     'Urdham, birahat and sudham move through exaltation, being without or free, and purity. Sardara Singh specifies freedom from the bond of rahit, while Harbans Singh gives the broader without/devoid sense. The next row joins wisdom, the difficult apaal epithet and unmatched battle-strength; Harbans explains apaal through freedom from nurture.',
     'ਉਰਧੰ, ਬਿਰਹਤ ਅਤੇ ਸੁਧੰ ਉਚਾਈ, ਰਹਿਤ ਜਾਂ ਬਿਨਾ ਹੋਣ ਅਤੇ ਪਵਿੱਤਰਤਾ ਰਾਹੀਂ ਜਾਂਦੇ ਹਨ। ਸਰਦਾਰਾ ਸਿੰਘ ਰਹਿਤ ਦੇ ਬੰਧਨ ਤੋਂ ਸੁਤੰਤਰਤਾ ਸਪਸ਼ਟ ਕਰਦੇ ਹਨ; ਹਰਬੰਸ ਸਿੰਘ ਬਿਨਾ ਜਾਂ ਰਹਿਤ ਦਾ ਖੁੱਲ੍ਹਾ ਅਰਥ ਦਿੰਦੇ ਹਨ। ਅਗਲੀ ਪੰਕਤੀ ਬੁੱਧਿ, ਔਖਾ ਅਪਾਲ ਪਦ ਅਤੇ ਅਨੂਪ ਜੁੱਧ-ਬਲ ਜੋੜਦੀ ਹੈ; ਹਰਬੰਸ ਅਪਾਲ ਨੂੰ ਪਾਲਣਾ ਤੋਂ ਰਹਿਤਤਾ ਕਰਦੇ ਹਨ।',
     ['M17'], ['Harbans PDF216, printed211; Sardara PDF45, printed86'])
pair('GT0', 240, 'deep', 0,
     'The pinned ਅਪਾਲ is also Harbans Singh’s printed form and is explained through freedom from nurture. Sardara instead prints ਅਪਾਰ and gives boundlessness. These are related theological claims with different lexical bases, and the original remains unchanged. At ਬਿਰਹਤ, only Sardara explicitly names the bond of rahit; Harbans’s broader gloss does not establish the same external-rule interpretation. Neither local description is a direction for the learner to abandon ethical conduct.',
     'ਮੂਲ ਅਪਾਲ ਹਰਬੰਸ ਸਿੰਘ ਦੀ ਛਪੀ ਲਿਖਤ ਵੀ ਹੈ ਅਤੇ ਪਾਲਣਾ ਤੋਂ ਰਹਿਤਤਾ ਰਾਹੀਂ ਖੁੱਲ੍ਹਦਾ ਹੈ। ਸਰਦਾਰਾ ਅਪਾਰ ਛਾਪ ਕੇ ਬੇਅੰਤਤਾ ਦਿੰਦੇ ਹਨ। ਸਬੰਧਤ ਧਾਰਮਿਕ ਗੱਲਾਂ ਦੇ ਸ਼ਬਦੀ ਆਧਾਰ ਵੱਖ ਹਨ ਅਤੇ ਮੂਲ ਅਬਦਲ ਹੈ। ਬਿਰਹਤ ਉੱਤੇ ਕੇਵਲ ਸਰਦਾਰਾ ਰਹਿਤ ਦਾ ਬੰਧਨ ਸਪਸ਼ਟ ਕਰਦੇ ਹਨ; ਹਰਬੰਸ ਦਾ ਖੁੱਲ੍ਹਾ ਪਦਾਰਥ ਉਹੀ ਬਾਹਰਲੀ ਰੀਤ ਵਾਲੀ ਵਿਆਖਿਆ ਸਿੱਧ ਨਹੀਂ ਕਰਦਾ। ਕੋਈ ਸਥਾਨਕ ਵਰਣਨ ਸਿੱਖਣ ਵਾਲੇ ਨੂੰ ਨੇਕ ਕਰਨੀ ਛੱਡਣ ਦੀ ਹਦਾਇਤ ਨਹੀਂ।',
     ['M17'], ['Harbans PDF216; Sardara PDF45'])
pair('GT0', 241, 'deep', 0,
     'At the final dokh clause, Harbans Singh emphasizes suffering and Sardara Singh sins. These are local alternatives, not one fixed equivalent for every occurrence. The pinned ਬਨ ਤਨ also differs from Sardara’s printed ਮਹਿਬਨ, which he explains through forests. That exact difference stays in the apparatus while the original remains. The stanza’s movement from unbounded sovereignty to care for vulnerable beings is preserved.',
     'ਅੰਤਲੇ ਦੋਖ ਉਪਵਾਕ ਵਿੱਚ ਹਰਬੰਸ ਸਿੰਘ ਦੁੱਖ ਅਤੇ ਸਰਦਾਰਾ ਸਿੰਘ ਪਾਪ ਲੈਂਦੇ ਹਨ। ਇਹ ਸਥਾਨਕ ਵਿਕਲਪ ਹਨ, ਹਰ ਥਾਂ ਲਈ ਇੱਕੋ ਅਟੱਲ ਬਦਲ ਨਹੀਂ। ਮੂਲ ਬਨ ਤਨ ਵੀ ਸਰਦਾਰਾ ਦੇ ਛਪੇ ਮਹਿਬਨ ਤੋਂ ਵੱਖ ਹੈ, ਜਿਸ ਨੂੰ ਉਹ ਜੰਗਲਾਂ ਰਾਹੀਂ ਖੋਲ੍ਹਦੇ ਹਨ। ਉਹ ਸਹੀ ਫ਼ਰਕ ਵਿਆਖਿਆ ਵਿੱਚ ਰਹਿੰਦਾ ਅਤੇ ਮੂਲ ਅਬਦਲ ਹੈ। ਛੰਦ ਦਾ ਬੇਅੰਤ ਅਧਿਕਾਰ ਤੋਂ ਨਿਰਬਲ ਜੀਵਾਂ ਦੀ ਸੰਭਾਲ ਵੱਲ ਮੋੜ ਰੱਖਿਆ ਹੈ।',
     ['O241'], ['Sardara PDF45, printed86; Harbans local arth already recorded'])

pair('YWE', 243, 'detailed', 1,
     'Water and land receive sustenance without a calculation that first withholds provision. The final row names the giver as merciful to the lowly, then stresses giving even while seeing dokhan. Harbans Singh glosses that word as faults or blemishes and describes seeing beings’ faults; Sardara speaks of wrongdoers and their sins. The enemy sense belongs to ganiman in the first row, not to Harbans’s final dokhan gloss.',
     'ਜਲ-ਥਲ ਨੂੰ ਐਸੇ ਹਿਸਾਬ ਤੋਂ ਬਿਨਾ ਪਾਲਣਾ ਮਿਲਦੀ ਹੈ ਜੋ ਪਹਿਲਾਂ ਰਸਦ ਰੋਕ ਦੇਵੇ। ਅੰਤਲੀ ਪੰਕਤੀ ਦਾਤੇ ਨੂੰ ਦੀਨ ਦਇਆਲ ਕਹਿ ਕੇ ਦੋਖਨ ਵੇਖਦਿਆਂ ਵੀ ਦੇਣ ਉੱਤੇ ਜ਼ੋਰ ਕਰਦੀ ਹੈ। ਹਰਬੰਸ ਸਿੰਘ ਉਸ ਪਦ ਨੂੰ ਦੋਸ਼ ਜਾਂ ਦੂਸ਼ਣ ਕਰਕੇ ਜੀਵਾਂ ਦੇ ਔਗੁਣ ਵੇਖਣਾ ਦੱਸਦੇ ਹਨ; ਸਰਦਾਰਾ ਦੋਸ਼ੀਆਂ ਅਤੇ ਉਨ੍ਹਾਂ ਦੇ ਪਾਪਾਂ ਦੀ ਗੱਲ ਕਰਦੇ ਹਨ। ਵੈਰੀ ਦਾ ਅਰਥ ਪਹਿਲੀ ਪੰਕਤੀ ਦੇ ਗਨੀਮਨ ਦਾ ਹੈ, ਹਰਬੰਸ ਦੇ ਅੰਤਲੇ ਦੋਖਨ ਪਦਾਰਥ ਦਾ ਨਹੀਂ।',
     ['M18'], ['Harbans PDF218, printed213; Sardara PDF46–47, printed87'])
pair('YWE', 247, 'deep', 0,
     'Both inspected prints have ਅਛੈ at the end of the second row, matching the pinned form. Sardara glosses it as imperishable; Harbans gives no separate local headword for it here. Jan/ajan does have distinct local expansions: Harbans’s wise and foolish, Sardara’s conscious and inert. Care reaches across those differences before the hearer is called away from wavering.',
     'ਦੋਵੇਂ ਵੇਖੀਆਂ ਛਪਾਈਆਂ ਦੂਜੀ ਪੰਕਤੀ ਦੇ ਅੰਤ ਅਛੈ ਦਿੰਦੀਆਂ ਹਨ, ਜੋ ਮੂਲ ਰੂਪ ਨਾਲ ਮਿਲਦਾ ਹੈ। ਸਰਦਾਰਾ ਇਸ ਨੂੰ ਨਾਸ ਤੋਂ ਰਹਿਤ ਕਰਦੇ ਹਨ; ਹਰਬੰਸ ਇੱਥੇ ਇਸ ਦਾ ਵੱਖ ਸਥਾਨਕ ਪਦਾਰਥ ਨਹੀਂ ਦਿੰਦੇ। ਜਾਨ/ਅਜਾਨ ਦੇ ਸਥਾਨਕ ਵਿਸਤਾਰ ਵੱਖ ਹਨ: ਹਰਬੰਸ ਦੇ ਸਿਆਣੇ ਅਤੇ ਮੂਰਖ, ਸਰਦਾਰਾ ਦੇ ਚੇਤਨ ਅਤੇ ਜੜ੍ਹ। ਸੰਭਾਲ ਉਨ੍ਹਾਂ ਭੇਦਾਂ ਪਾਰ ਪਹੁੰਚਦੀ ਹੈ ਅਤੇ ਫਿਰ ਸੁਣਨ ਵਾਲੇ ਨੂੰ ਡੋਲਣ ਤੋਂ ਮੁੜਨ ਦੀ ਸੱਦ ਹੈ।',
     ['M19'], ['Harbans PDF221, printed216; Sardara PDF47, printed88'])
note('YWE', 247,
     'Both inspected prints match the pinned ਅਛੈ. Sardara’s explicit gloss is imperishable; Harbans has no separate headword for this term at 247. The witness agreement concerns the printed form; the explicit local explanation is Sardara’s.',
     'ਦੋਵੇਂ ਵੇਖੇ ਛਾਪੇ ਮੂਲ ਅਛੈ ਨਾਲ ਮਿਲਦੇ ਹਨ। ਸਰਦਾਰਾ ਦਾ ਸਪਸ਼ਟ ਪਦਾਰਥ ਨਾਸ ਤੋਂ ਰਹਿਤ ਹੈ; ਹਰਬੰਸ 247 ਉੱਤੇ ਇਸ ਪਦ ਦਾ ਵੱਖ ਪਦਾਰਥ ਨਹੀਂ ਦਿੰਦੇ। ਗਵਾਹਾਂ ਦੀ ਸਹਿਮਤੀ ਛਪੇ ਰੂਪ ਦੀ ਹੈ; ਸਪਸ਼ਟ ਸਥਾਨਕ ਵਿਆਖਿਆ ਸਰਦਾਰਾ ਦੀ ਹੈ।',
     ['M19'], ['Harbans PDF221; Sardara PDF47'])

pair('SN9', 260, 'detailed', 1,
     'The third row names death’s death, affliction of enemies and nurture of friends, then ਬ੍ਰਿਧਤਾ as a dwelling of greatness in the local commentaries. The final questions return to yoga’s device, radiance’s tantra, an enchanting mantra and complete illumination. These questions hold action, sustaining care and overwhelming splendour together.',
     'ਤੀਜੀ ਪੰਕਤੀ ਕਾਲ ਦੇ ਕਾਲ, ਵੈਰੀ ਸਾਲਣ ਅਤੇ ਮਿੱਤਰ ਪਾਲਣ ਦਾ ਨਾਂ ਲੈ ਕੇ ਸਥਾਨਕ ਟੀਕਿਆਂ ਅਨੁਸਾਰ ਬ੍ਰਿਧਤਾ ਨੂੰ ਵਡਿਆਈ ਦਾ ਨਿਵਾਸ ਕਰਦੀ ਹੈ। ਅੰਤਲੇ ਸਵਾਲ ਫਿਰ ਜੋਗ ਦੇ ਜੰਤਰ, ਤੇਜ ਦੇ ਤੰਤਰ, ਮੋਹਨੀ ਮੰਤਰ ਅਤੇ ਪੂਰਨ ਪ੍ਰਕਾਸ਼ ਵੱਲ ਮੁੜਦੇ ਹਨ। ਇਹ ਸਵਾਲ ਕਰਨੀ, ਪਾਲਣਾ ਅਤੇ ਪ੍ਰਚੰਡ ਤੇਜ ਇਕੱਠੇ ਰੱਖਦੇ ਹਨ।',
     ['A260'], ['Harbans PDF231–232, printed226–227; Sardara PDF51, printed95'])
pair('SN9', 260, 'deep', 0,
     'Both commentaries locally explain ਅਭੂਤ as undoing anger. Their ਬ੍ਰਿਧਤਾ-related glosses give greatness; Harbans’s text and Sardara’s padarth both contain the r-bearing form. Sardara’s verse block omits the friend-nurture/greatness half-line, although his padarth and arth explain it; it also repeats ਤੇਜ ਕੋ ਪ੍ਰਕਾਸੀ where the pinned text and Harbans have the excellence-giving phrase. The complete pinned rows remain, with these print/arth discrepancies disclosed.',
     'ਦੋਵੇਂ ਟੀਕੇ ਸਥਾਨਕ ਅਭੂਤ ਨੂੰ ਕ੍ਰੋਧ ਦਾ ਨਾਸ ਕਰਨਾ ਲੈਂਦੇ ਹਨ। ਉਨ੍ਹਾਂ ਦੇ ਬ੍ਰਿਧਤਾ ਨਾਲ ਜੁੜੇ ਅਰਥ ਵਡਿਆਈ ਦਿੰਦੇ ਹਨ; ਹਰਬੰਸ ਦੇ ਪਾਠ ਅਤੇ ਸਰਦਾਰਾ ਦੇ ਪਦਾਰਥ ਦੋਵਾਂ ਵਿੱਚ ਰ ਵਾਲਾ ਰੂਪ ਹੈ। ਸਰਦਾਰਾ ਦੇ ਪਦ-ਭਾਗ ਵਿੱਚ ਮਿੱਤਰ-ਪਾਲਣਾ ਅਤੇ ਵਡਿਆਈ ਵਾਲੀ ਅੱਧੀ ਪੰਕਤੀ ਨਹੀਂ, ਪਰ ਪਦਾਰਥ ਅਤੇ ਅਰਥ ਉਸ ਨੂੰ ਖੋਲ੍ਹਦੇ ਹਨ; ਮੂਲ ਅਤੇ ਹਰਬੰਸ ਦੇ ਖ਼ੂਬੀ ਦੇਣ ਵਾਲੇ ਪਦ ਦੀ ਥਾਂ ਤੇਜ ਕੋ ਪ੍ਰਕਾਸੀ ਵੀ ਦੁਹਰਿਆ ਹੈ। ਪੂਰੀਆਂ ਮੂਲ ਪੰਕਤੀਆਂ ਰਹਿੰਦੀਆਂ ਹਨ ਅਤੇ ਛਪਾਈ ਤੇ ਅਰਥ ਦੇ ਇਹ ਫ਼ਰਕ ਦੱਸੇ ਹਨ।',
     ['A260'], ['Harbans PDF231–232; Sardara PDF51, complete260 verse, padarth and arth'])
note('SN9', 260,
     'Both local glosses give greatness. Harbans’s print includes the r-bearing form, and Sardara supplies ਬ੍ਰਿਧਤਾ in his padarth although the relevant half-line is absent from his verse block. The local explanation of greatness is retained beside the complete original row.',
     'ਦੋਵੇਂ ਸਥਾਨਕ ਅਰਥ ਵਡਿਆਈ ਦਿੰਦੇ ਹਨ। ਹਰਬੰਸ ਦੀ ਛਪਾਈ ਵਿੱਚ ਰ ਵਾਲਾ ਰੂਪ ਹੈ; ਸਰਦਾਰਾ ਦੇ ਪਦਾਰਥ ਵਿੱਚ ਬ੍ਰਿਧਤਾ ਹੈ, ਭਾਵੇਂ ਪਦ-ਭਾਗ ਵਿੱਚ ਸਬੰਧਤ ਅੱਧੀ ਪੰਕਤੀ ਨਹੀਂ। ਵਡਿਆਈ ਦਾ ਸਥਾਨਕ ਅਰਥ ਪੂਰੀ ਮੂਲ ਪੰਕਤੀ ਨਾਲ ਰੱਖਿਆ ਹੈ।',
     ['A260'], ['Harbans PDF231; Sardara PDF51'])
pair('SN9', 261, 'deep', 0,
     'Both arths read the final phrase as neither woman nor man. At the desire clause, Harbans Singh speaks of chastising desire, while Sardara Singh gives fulfilling desires. Harbans interprets the kings phrase through adornment, while Sardara speaks of establishing kings. These distinct choices remain attributed. The gender denial concerns a limit on describing the Divine and does not diminish human dignity.',
     'ਦੋਵੇਂ ਅਰਥ ਅੰਤਲੇ ਪਦ ਨੂੰ ਨਾ ਇਸਤ੍ਰੀ ਨਾ ਪੁਰਖ ਲੈਂਦੇ ਹਨ। ਕਾਮਨਾ ਵਾਲੇ ਉਪਵਾਕ ਵਿੱਚ ਹਰਬੰਸ ਸਿੰਘ ਕਾਮਨਾ ਨੂੰ ਦੰਡ ਦੇਣਾ ਕਰਦੇ ਹਨ; ਸਰਦਾਰਾ ਸਿੰਘ ਕਾਮਨਾਵਾਂ ਪੂਰੀਆਂ ਕਰਨਾ ਦਿੰਦੇ ਹਨ। ਰਾਜਿਆਂ ਵਾਲੇ ਪਦ ਵਿੱਚ ਹਰਬੰਸ ਸ਼ੋਭਾ ਦੇਣਾ ਅਤੇ ਸਰਦਾਰਾ ਸਥਾਪਿਤ ਕਰਨਾ ਲੈਂਦੇ ਹਨ। ਇਹ ਵੱਖ ਚੋਣਾਂ ਨਾਂ-ਸਹਿਤ ਹਨ। ਲਿੰਗ ਦਾ ਨਕਾਰ ਪ੍ਰਭੂ ਦੇ ਵਰਣਨ ਦੀ ਹੱਦ ਨਾਲ ਹੈ ਅਤੇ ਮਨੁੱਖੀ ਮਰਿਆਦਾ ਘੱਟ ਨਹੀਂ ਕਰਦਾ।',
     ['A261'], ['Harbans PDF232–233, printed227–228, plus native-pixel detail232; Sardara PDF51–52, printed95–96'])

# Preserve every field outside the recorded pairs, including all original rows,
# identities, source records and their historical consultation timestamps.
restored = copy.deepcopy(drafts)
for change in reversed(changes):
    keys = change['pointer'].strip('/').split('/')
    obj = restored[change['unitId']]
    for key in keys[:-1]:
        obj = obj[int(key)] if isinstance(obj, list) else obj[key]
    key = int(keys[-1]) if isinstance(obj, list) else keys[-1]
    obj[key] = change['before']
assert restored == before
assert drafts['MJV'] == before['MJV']
for code, d in drafts.items():
    for field in ('identity', 'original', 'sources', 'review', 'publicationAllowed', 'status', 'rights'):
        assert d[field] == before[code][field], (code, field)
    assert d['publicationAllowed'] is False
    assert all(v == 'PENDING' for v in d['review'].values())

stamp = datetime.now(timezone.utc).isoformat()
outputs = {}
for code, d in drafts.items():
    if d == before[code]:
        outputs[code] = {'beforeSha256': EXPECTED[code], 'sha256': EXPECTED[code], 'changed': False}
        continue
    data = (json.dumps(d, ensure_ascii=False, indent=2) + '\n').encode()
    outputs[code] = {'beforeSha256': EXPECTED[code], 'sha256': hashlib.sha256(data).hexdigest(), 'bytes': len(data), 'changed': True}

report = {
    'schema': 'glp.authoring.source-correction-continuation.v1',
    'cohort': 'dasam-akal-ustat-211-271', 'revision': 'continuation-r1',
    'author': 'ChatGPT /root/akal_corrections', 'recordedAt': stamp,
    'scope': 'Author corrections after actual incomplete Claude Opus review; no independent closure or formal approval.',
    'initialReview': 'review/claude-akal-ustat-211-271-result.json',
    'initialReviewComplete': False,
    'sourceReinspection': 'research/dasam-akal-ustat-211-271-continuation-r1-source-amendment.json',
    'claudeContinuation': {'status': 'BLOCKED_WEEKLY_LIMIT', 'attemptCount': 2, 'apiErrorStatus': 429, 'modelTokens': 0,
        'message': "You've hit your weekly limit · resets 9am (America/Los_Angeles)",
        'completedReview': False, 'retryAgainThisTurn': False},
    'changes': changes, 'changedBilingualPairs': len(changes), 'changedStrings': len(changes)*2,
    'drafts': outputs,
    'protectedFieldsUnchanged': True, 'publicationAllowed': False,
    'formalGates': {'independentEditorial': 'PENDING', 'qualifiedGurbani': 'PENDING', 'qualifiedPunjabi': 'PENDING'},
    'limits': [
        'Initial Claude review explicitly omitted GT0 tail, YWE252 and tail, and all SN9 teaching. No completed continuation review was obtained.',
        'Corrections and disputed reviewer suggestions are author judgments checked against named local page images, not new Claude findings.',
        'The initial receipt and builder remain immutable historical inputs; this revision supersedes their contradicted prose claims only.',
        'All original source rows, identities, structural counts, source citations and formal gates are preserved.',
        'A fresh bounded independent review of the revised prose and completion of unread scope remain outstanding.'
    ]
}
rp = BASE / 'review/dasam-akal-ustat-211-271-continuation-r1-response.json'
assert not rp.exists(), 'Do not overwrite revision evidence'
for code, d in drafts.items():
    if outputs[code]['changed']:
        (BASE / f'drafts/dasam/{code}.json').write_text(json.dumps(d, ensure_ascii=False, indent=2)+'\n')
rp.write_text(json.dumps(report, ensure_ascii=False, indent=2)+'\n')
md = ['# Akal Ustat 211–271 — continuation r1 author correction pack', '',
      f'Recorded: {stamp}', '',
      'Author corrections only. Actual Claude review remains incomplete; two bounded completion attempts failed at the weekly limit (429, zero model tokens). All formal gates remain PENDING and publication is false.', '',
      '## Exact bilingual before/after changes', '']
for c in changes:
    md += [f"### {c['unitId']} {c['pointer']} — {', '.join(c['issueIds'])}", '',
           'Evidence: ' + '; '.join(c['evidence']), '']
    for lang in ('en', 'pa'):
        md += [f'**{lang.upper()} before**', '', c['before'][lang], '', f'**{lang.upper()} after**', '', c['after'][lang], '']
(BASE/'review/dasam-akal-ustat-211-271-continuation-r1-before-after.md').write_text('\n'.join(md)+'\n')
print(json.dumps({'recordedAt': stamp, 'changedBilingualPairs': len(changes), 'drafts': outputs}, ensure_ascii=False))
