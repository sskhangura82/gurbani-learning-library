"""Bounded, source-checked response to Claude's first Akal31–90 review.
Initial authoring scripts/receipts and the reviewer report are immutable.
This script may only run on the exact reviewed draft bytes.
"""
import json, hashlib
from pathlib import Path
from copy import deepcopy
BASE=Path(__file__).resolve().parents[1]
EXPECTED={'3XH':'e212a93806dc5d4462f9c8044722752f031d5cb2d40a9aa337d0b880767766b6',
          'PHY':'b653d27e74e3841b2f06f867a81b6132b20840b25902b0b14ea77768183f41ff',
          'HS6':'e5ec27c01776071631d8ffda01ec82310d66f50a26eea650f449c88d75782ede'}
D={}; BEFORE={}; EDITS=[]
for uid,expected in EXPECTED.items():
    raw=(BASE/f'drafts/dasam/{uid}.json').read_bytes()
    assert hashlib.sha256(raw).hexdigest()==expected, ('Changed input',uid)
    D[uid]=json.loads(raw);BEFORE[uid]=deepcopy(D[uid])

def setv(uid,path,value,findings):
    keys=path.strip('/').split('/'); obj=D[uid]
    for k in keys[:-1]:obj=obj[int(k)] if isinstance(obj,list) else obj[k]
    key=int(keys[-1]) if isinstance(obj,list) else keys[-1]
    before=deepcopy(obj[key]); assert before!=value,(uid,path,'no change')
    obj[key]=deepcopy(value)
    EDITS.append({'unitId':uid,'pointer':path,'findingIds':findings,'before':before,'after':deepcopy(value)})

def loc(n):
    uid='3XH' if n<=50 else 'PHY' if n<=70 else 'HS6'
    return uid,next(i for i,s in enumerate(D[uid]['sections']) if s['id']==f'chhand-{n}')
def teaching(n,level,i,en,pa,findings):
    uid,si=loc(n)
    for lang,value in [('en',en),('pa',pa)]:setv(uid,f'/sections/{si}/{level}/{i}/text/{lang}',value,findings)
def word(uid,term,en,pa,findings):
    i=next(i for i,w in enumerate(D[uid]['wordNotes']) if w['term']==term)
    for lang,value in [('en',en),('pa',pa)]:setv(uid,f'/wordNotes/{i}/meaning/{lang}',value,findings)
def source(uid,sid,field,value,findings):
    i=next(i for i,s in enumerate(D[uid]['sources']) if s['id']==sid)
    setv(uid,f'/sources/{i}/{field}',value,findings)

teaching(32,'detailed',0,
 'Harbans Singh locally glosses anabhij as unaffected or unsoaked. His word list gives durant as much or great, while his running explanation calls the form boundless; no meaning needs importing from another chhand.',
 'ਹਰਬੰਸ ਸਿੰਘ ਇੱਥੇ ਹੀ ਅਨਭਿਜ ਨੂੰ ਭਿੱਜਣ ਤੋਂ ਰਹਿਤ ਲੈਂਦੇ ਹਨ। ਪਦ-ਅਰਥ ਵਿੱਚ ਦੁਰੰਤ ਬਹੁਤ ਜਾਂ ਮਹਾਨ ਹੈ, ਜਦਕਿ ਚੱਲਦੇ ਅਰਥ ਸਰੂਪ ਨੂੰ ਬੇਅੰਤ ਕਹਿੰਦੇ ਹਨ; ਦੂਜੇ ਛੰਦ ਤੋਂ ਅਰਥ ਲਿਆਉਣ ਦੀ ਲੋੜ ਨਹੀਂ।',['M1','N1'])
teaching(32,'deep',0,
 'Harbans Singh’s Chhand 32 itself prints and explains anabhij as unaffected. His local running explanation also calls the form boundless. From these qualities the stanza moves to devotees, earth, light and learning: freedom from worldly entanglement accompanies sustaining presence rather than indifference to creation.',
 'ਹਰਬੰਸ ਸਿੰਘ ਛੰਦ 32 ਵਿੱਚ ਹੀ ਅਨਭਿੱਜ ਛਾਪ ਕੇ ਭਿੱਜਣ ਤੋਂ ਰਹਿਤ ਸਮਝਾਉਂਦੇ ਹਨ। ਉਨ੍ਹਾਂ ਦੇ ਸਥਾਨਕ ਚੱਲਦੇ ਅਰਥ ਸਰੂਪ ਨੂੰ ਬੇਅੰਤ ਵੀ ਕਹਿੰਦੇ ਹਨ। ਇਨ੍ਹਾਂ ਗੁਣਾਂ ਤੋਂ ਛੰਦ ਭਗਤਾਂ, ਧਰਤੀ, ਚਾਨਣ ਅਤੇ ਵਿਦਿਆ ਵੱਲ ਜਾਂਦਾ ਹੈ: ਸੰਸਾਰੀ ਫਸਾਵੇ ਤੋਂ ਪਰੇ ਹੋਣਾ ਰਚਨਾ ਦੀ ਸੰਭਾਲ ਨਾਲ ਹੈ, ਬੇਪਰਵਾਹੀ ਨਾਲ ਨਹੀਂ।',['M1'])
word('3XH','ਅਨਭਿਜ',
 'Unaffected or unsoaked, explained locally in Harbans Singh’s Chhand 32. His printed ਅਨਭਿੱਜ and the pinned ਅਨਭਿਜ are the same word with a spelling difference. The sense concerns freedom from entanglement, not being uninformed.',
 'ਅਭਿੱਜ ਜਾਂ ਭਿੱਜਣ ਤੋਂ ਰਹਿਤ, ਜਿਸ ਦਾ ਅਰਥ ਹਰਬੰਸ ਸਿੰਘ ਛੰਦ 32 ਵਿੱਚ ਹੀ ਦਿੰਦੇ ਹਨ। ਉਨ੍ਹਾਂ ਦਾ ਅਨਭਿੱਜ ਅਤੇ ਮੂਲ ਅਨਭਿਜ ਸਪੈਲਿੰਗ ਦੇ ਫ਼ਰਕ ਨਾਲ ਇੱਕੋ ਸ਼ਬਦ ਹਨ। ਭਾਵ ਫਸਾਵੇ ਤੋਂ ਰਹਿਤਤਾ ਹੈ, ਅਣਜਾਣ ਹੋਣਾ ਨਹੀਂ।',['M1'])
for lev in ['simple','detailed','deep']:
 for i,p in enumerate(D['3XH']['sections'][2][lev]):
    setv('3XH',f'/sections/2/{lev}/{i}/sourceIds',[x for x in p['sourceIds'] if x!='h-35'],['M1'])
wi=next(i for i,w in enumerate(D['3XH']['wordNotes']) if w['term']=='ਅਨਭਿਜ')
setv('3XH',f'/wordNotes/{wi}/sourceIds',['original','h-32'],['M1'])
source('3XH','h-32','locator',D['3XH']['sources'][2]['locator']+' Rechecked: Chhand 32 itself prints/glosses ਅਨਭਿੱਜ; ਅਨਛਿੱਜ is in Chhand 31 on this page. Durant: word list ਬਹੁਤ; running arth ਬੇਅੰਤ.',['M1','N1'])
source('3XH','h-32','inspectedAt','2026-11-29T21:25:55.000Z',['M1','N1'])

teaching(39,'detailed',0,
 'The list begins with seas, mountains and mountain-kings such as Meru. Harbans Singh glosses bindh simply as mountains and nagindra as Sumeru: even apparently immovable grandeur is many, not ultimate.',
 'ਗਿਣਤੀ ਸਮੁੰਦਰਾਂ, ਪਹਾੜਾਂ ਅਤੇ ਸੁਮੇਰ ਵਰਗੇ ਪਹਾੜ-ਰਾਜਿਆਂ ਤੋਂ ਸ਼ੁਰੂ ਹੁੰਦੀ ਹੈ। ਹਰਬੰਸ ਸਿੰਘ ਬਿੰਧ ਨੂੰ ਪਹਾੜ ਅਤੇ ਨਗਿੰਦ੍ਰ ਨੂੰ ਸੁਮੇਰ ਲੈਂਦੇ ਹਨ: ਅਡੋਲ ਦਿੱਸਦੀ ਵਡਿਆਈ ਵੀ ਅਨੇਕ ਹੈ, ਅੰਤਮ ਨਹੀਂ।',['N5'])
teaching(39,'detailed',2,
 'Goddesses and primordial Kumar sages, such as Sanak and Sanandan, extend the range to celestial and ascetic excellence. Harbans Singh’s local devi gloss is specifically goddesses; Sardara Singh speaks of gods and goddesses.',
 'ਦੇਵੀਆਂ ਅਤੇ ਸਨਕ ਸਨੰਦਨ ਵਰਗੇ ਆਦਿ ਕੁਮਾਰ ਰਿਸ਼ੀ ਗਿਣਤੀ ਨੂੰ ਦੈਵੀ ਅਤੇ ਤਪੱਸਵੀ ਮਹਾਨਤਾ ਤੱਕ ਲੈ ਜਾਂਦੇ ਹਨ। ਹਰਬੰਸ ਸਿੰਘ ਦਾ ਦੇਵਿ ਅਰਥ ਖ਼ਾਸ ਤੌਰ ਉੱਤੇ ਦੇਵੀਆਂ ਹੈ; ਸਰਦਾਰਾ ਸਿੰਘ ਦੇਵ-ਦੇਵੀਆਂ ਲੈਂਦੇ ਹਨ।',['N5'])
setv('3XH','/sections/9/detailed/2/sourceIds',['original','h-39','sardara-16'],['N5'])
teaching(40,'detailed',2,
 'Many Rudras appear as insignificant forms: Harbans Singh explicitly glosses chhudr as tuchh. This lesson frames that smallness in relation to the limitless source, preserving the sharp comparison without extending it into contempt for worshippers.',
 'ਅਨੇਕ ਰੁਦ੍ਰ ਤੁੱਛ ਸਰੂਪਾਂ ਵਜੋਂ ਹਨ: ਹਰਬੰਸ ਸਿੰਘ ਛੁਦ੍ਰ ਦਾ ਸਪਸ਼ਟ ਅਰਥ ਤੁੱਛ ਕਰਦੇ ਹਨ। ਇਹ ਸਿੱਖਿਆ ਉਸ ਛੋਟੇਪਣ ਨੂੰ ਅਪਾਰ ਮੂਲ ਦੇ ਮੁਕਾਬਲੇ ਸਮਝਾਉਂਦੀ ਹੈ; ਤੀਖੀ ਤੁਲਨਾ ਰੱਖਦੀ ਹੈ ਪਰ ਉਸ ਨੂੰ ਭਗਤਾਂ ਦੀ ਹੇਠੀ ਤੱਕ ਨਹੀਂ ਵਧਾਉਂਦੀ।',['N4'])
teaching(41,'detailed',0,
 'Some recite Koka’s teaching about desire and poetry. Harbans Singh identifies Koka as the author of a work on desire, while his running explanation refers to Koka poetry; the range includes literary and worldly arts.',
 'ਕਈ ਕੋਕ ਦੀ ਕਾਮ-ਵਿਸ਼ੇ ਦੀ ਸਿੱਖਿਆ ਅਤੇ ਕਾਵਿ ਉਚਾਰਦੇ ਹਨ। ਹਰਬੰਸ ਸਿੰਘ ਕੋਕ ਨੂੰ ਕਾਮ-ਸ਼ਾਸਤਰ ਦਾ ਕਰਤਾ ਪਛਾਣਦੇ ਹਨ ਅਤੇ ਚੱਲਦੇ ਅਰਥ ਕੋਕ ਕਾਵਿ ਦਾ ਜ਼ਿਕਰ ਕਰਦੇ ਹਨ; ਗਿਣਤੀ ਵਿੱਚ ਸਾਹਿਤਕ ਅਤੇ ਸੰਸਾਰੀ ਕਲਾਵਾਂ ਹਨ।',['N3'])
teaching(43,'detailed',1,
 'Some live on air in the idiom of austerity. Sardara Singh interprets this as difficult tapas; Harbans Singh’s word list gives durant as hard to reach the end of, while his running arth emphasizes countless air-diet practitioners. The draft’s severity emphasis follows Sardara’s explicit reading.',
 'ਕਈ ਤਪ ਦੀ ਬੋਲੀ ਵਿੱਚ ਪਉਣ-ਆਹਾਰੀ ਹਨ। ਸਰਦਾਰਾ ਸਿੰਘ ਇਸ ਨੂੰ ਕਠਿਨ ਤਪ ਲੈਂਦੇ ਹਨ; ਹਰਬੰਸ ਸਿੰਘ ਦੇ ਪਦ-ਅਰਥ ਵਿੱਚ ਦੁਰੰਤ ਦਾ ਅੰਤ ਪਾਉਣਾ ਔਖਾ ਹੈ, ਜਦਕਿ ਚੱਲਦੇ ਅਰਥ ਬੇਅੰਤ ਪਉਣ-ਆਹਾਰੀ ਦੱਸਦੇ ਹਨ। ਇੱਥੇ ਕਠਿਨਤਾ ਦਾ ਜ਼ੋਰ ਸਰਦਾਰਾ ਸਿੰਘ ਦੀ ਸਪਸ਼ਟ ਪੜ੍ਹਤ ਅਨੁਸਾਰ ਹੈ।',['N2'])
setv('3XH','/sections/13/detailed/1/sourceIds',['original','h-43','sardara-16'],['N2'])
teaching(49,'detailed',0,
 'Many recite the Vedas. This explanation follows Sardara Singh’s Brahman reading for Brahm; Harbans Singh’s running arth instead names Brahma reading the Vedas. These are distinct interpretations, not a neutral retention of the same designation.',
 'ਕਈ ਵੇਦ ਰਟਦੇ ਹਨ। ਇਹ ਵਿਆਖਿਆ ਬ੍ਰਹਮ ਲਈ ਸਰਦਾਰਾ ਸਿੰਘ ਦਾ ਬ੍ਰਾਹਮਣ ਅਰਥ ਲੈਂਦੀ ਹੈ; ਹਰਬੰਸ ਸਿੰਘ ਦੇ ਚੱਲਦੇ ਅਰਥ ਇਸ ਦੀ ਥਾਂ ਬ੍ਰਹਮਾ ਨੂੰ ਵੇਦ ਪੜ੍ਹਦੇ ਦੱਸਦੇ ਹਨ। ਇਹ ਵੱਖ ਵਿਆਖਿਆਵਾਂ ਹਨ, ਇੱਕੋ ਨਾਂ ਨੂੰ ਨਿਰਪੱਖ ਰੱਖਣਾ ਨਹੀਂ।',['N6'])
source('3XH','sardara-16','locator',
 'PDF page 16, complete spread, printed pages 28–29; Chhands 37–44 complete, followed by the full Chhand 45 stanza and padarth and the beginning of its arth. Rechecked for 39 goddesses/mountains, 40 chhudr, 41 Koka, 43 difficult tapas and this exact boundary.',['N2','N3','N4','N5','N14'])
source('3XH','sardara-16','inspectedAt','2026-11-29T21:25:55.000Z',['N14'])

teaching(68,'simple',0,
 'You alone are the bearer of restraint and vows, the giver of liberation and the One described through religious understandings. Harbans Singh reads each phrase as a direct declaration about You.',
 'ਤੂੰ ਹੀ ਜਤਧਾਰੀ, ਤੂੰ ਹੀ ਬ੍ਰਤਧਾਰੀ, ਤੂੰ ਹੀ ਮੁਕਤੀ ਕਰਨ ਵਾਲਾ ਅਤੇ ਮਤਾਂ ਵਾਲਾ ਹੈਂ। ਹਰਬੰਸ ਸਿੰਘ ਹਰ ਵਾਕ ਨੂੰ ਸਿੱਧਾ ਤੇਰੇ ਬਾਰੇ ਕਥਨ ਲੈਂਦੇ ਹਨ।',['N7'])
teaching(68,'detailed',0,
 'Jatas addresses You as the bearer of restraint, following Harbans Singh’s jatdhari gloss. It directly predicates disciplined restraint of the One.',
 'ਜਤਸ ਤੈਨੂੰ ਜਤਧਾਰੀ ਕਹਿੰਦਾ ਹੈ, ਹਰਬੰਸ ਸਿੰਘ ਦੇ ਸਥਾਨਕ ਅਰਥ ਅਨੁਸਾਰ। ਇਹ ਸੰਜਮ ਨੂੰ ਸਿੱਧਾ ਇੱਕ ਦਾ ਗੁਣ ਕਹਿੰਦਾ ਹੈ।',['N7'])
teaching(68,'detailed',1,
 'Bratas likewise addresses You as the bearer of vows or observances. The repeated You alone carries the predication, rather than merely pointing away from a human practice.',
 'ਬ੍ਰਤਸ ਵੀ ਤੈਨੂੰ ਬ੍ਰਤ ਜਾਂ ਨੇਮ ਧਾਰਨ ਕਰਨ ਵਾਲਾ ਕਹਿੰਦਾ ਹੈ। ਦੁਹਰਾ ਤੂੰ ਹੀ ਗੁਣ ਦਾ ਸਿੱਧਾ ਕਥਨ ਹੈ, ਕੇਵਲ ਮਨੁੱਖੀ ਕਿਰਿਆ ਤੋਂ ਕਿਸੇ ਹੋਰ ਵੱਲ ਇਸ਼ਾਰਾ ਨਹੀਂ।',['N7'])
teaching(68,'detailed',2,
 'Gatas is interpreted by Harbans Singh as the One who liberates. The line names the giver or agent of release, not only liberation as a state.',
 'ਹਰਬੰਸ ਸਿੰਘ ਗਤਸ ਨੂੰ ਮੁਕਤੀ ਕਰਨ ਵਾਲਾ ਲੈਂਦੇ ਹਨ। ਪੰਕਤੀ ਮੁਕਤੀ ਦੇਣ ਵਾਲੇ ਨੂੰ ਕਹਿੰਦੀ ਹੈ, ਕੇਵਲ ਮੁਕਤੀ ਦੀ ਅਵਸਥਾ ਨੂੰ ਨਹੀਂ।',['N7'])
teaching(68,'detailed',3,
 'Matas addresses You as the One of the mats or religious understandings, in Harbans Singh’s wording. The phrase continues the direct You-statements; it does not explain how every doctrine relates to every other.',
 'ਮਤਸ ਹਰਬੰਸ ਸਿੰਘ ਦੇ ਅਰਥ ਵਿੱਚ ਤੈਨੂੰ ਮਤਾਂ ਜਾਂ ਧਰਮਾਂ ਵਾਲਾ ਕਹਿੰਦਾ ਹੈ। ਇਹ ਸਿੱਧੇ ਤੂੰ-ਕਥਨ ਜਾਰੀ ਰੱਖਦਾ ਹੈ; ਹਰ ਸਿਧਾਂਤ ਦਾ ਹਰ ਦੂਜੇ ਨਾਲ ਸੰਬੰਧ ਨਹੀਂ ਖੋਲ੍ਹਦਾ।',['N7'])
teaching(68,'deep',0,
 'Harbans Singh reads all four lines as direct predicates: You bear restraint, You bear vows, You liberate, You are described through mats. The third line is especially active: the giver of release joins the preceding disciplines. Read with Chhand 50’s Name-foundation, these declarations do not make an isolated human observance automatically effective or all doctrinal propositions interchangeable.',
 'ਹਰਬੰਸ ਸਿੰਘ ਚਾਰੇ ਵਾਕ ਸਿੱਧੇ ਗੁਣ-ਕਥਨ ਲੈਂਦੇ ਹਨ: ਤੂੰ ਜਤਧਾਰੀ, ਤੂੰ ਬ੍ਰਤਧਾਰੀ, ਤੂੰ ਮੁਕਤੀ ਕਰਨ ਵਾਲਾ, ਤੂੰ ਮਤਾਂ ਵਾਲਾ ਹੈਂ। ਤੀਜੀ ਪੰਕਤੀ ਖ਼ਾਸ ਤੌਰ ਉੱਤੇ ਕਰਤਾ ਦੱਸਦੀ ਹੈ: ਪਹਿਲੇ ਸੰਜਮਾਂ ਨਾਲ ਮੁਕਤੀ ਦੇਣ ਵਾਲਾ ਹੈ। ਛੰਦ 50 ਦੇ ਨਾਮ-ਆਧਾਰ ਨਾਲ ਪੜ੍ਹਿਆਂ ਇਹ ਕਿਸੇ ਇਕੱਲੇ ਮਨੁੱਖੀ ਨੇਮ ਨੂੰ ਆਪਣੇ ਆਪ ਫਲਦਾਰ ਜਾਂ ਸਭ ਸਿਧਾਂਤਾਂ ਨੂੰ ਬਦਲਵੇਂ ਨਹੀਂ ਬਣਾਉਂਦਾ।',['N7'])

teaching(71,'detailed',2,
 'If retaining sexual fluid alone proved attainment, the poem asks what distinction that gives over a person named by the historical term hiij, glossed as hijra by Harbans Singh; if bare feet proved it, monkeys would qualify. The bodily comparison must not become a judgment on anyone’s human worth or a fixed definition of modern gender identity.',
 'ਜੇ ਬਿੰਦ ਰੱਖਣਾ ਇਕੱਲਾ ਹੀ ਪ੍ਰਾਪਤੀ ਦਾ ਸਬੂਤ ਹੁੰਦਾ, ਤਾਂ ਛੰਦ ਪੁਰਾਣੇ ਹੀਜ ਪਦ ਨਾਲ ਦੱਸੇ ਵਿਅਕਤੀ ਤੋਂ ਕੀ ਵੱਖਰਾ ਹੋਇਆ ਪੁੱਛਦਾ ਹੈ; ਹਰਬੰਸ ਸਿੰਘ ਇਸ ਨੂੰ ਹੀਜੜੇ ਲੈਂਦੇ ਹਨ। ਜੇ ਨੰਗੇ ਪੈਰ ਕਾਫ਼ੀ ਹੁੰਦੇ ਤਾਂ ਬਾਂਦਰ ਵੀ ਪੂਰੇ ਹੁੰਦੇ। ਇਹ ਸਰੀਰਕ ਤੁਲਨਾ ਕਿਸੇ ਦੀ ਮਨੁੱਖੀ ਕਦਰ ਜਾਂ ਅੱਜ ਦੀ ਲਿੰਗੀ ਪਛਾਣ ਦੀ ਪੱਕੀ ਪਰਿਭਾਸ਼ਾ ਨਹੀਂ ਬਣਾਉਣੀ।',['N10'])
teaching(71,'detailed',3,
 'The line describes the addressed men as subject to woman and adept in lust and anger. Read with those next words, this lesson interprets the captivity ethically as desire dominating them. Without the One’s knowledge, how will they cross over? That framing concerns their passions, not a claim that women themselves prevent spiritual life.',
 'ਪੰਕਤੀ ਸੰਬੋਧੇ ਮਰਦਾਂ ਨੂੰ ਇਸਤ੍ਰੀ ਦੇ ਅਧੀਨ ਅਤੇ ਕਾਮ ਕ੍ਰੋਧ ਵਿੱਚ ਪ੍ਰਵੀਣ ਦੱਸਦੀ ਹੈ। ਅਗਲੇ ਸ਼ਬਦਾਂ ਨਾਲ ਪੜ੍ਹ ਕੇ ਇਹ ਸਿੱਖਿਆ ਉਸ ਅਧੀਨਤਾ ਨੂੰ ਵਾਸਨਾ ਦੇ ਵੱਸ ਹੋਣ ਦੀ ਨੈਤਿਕ ਵਿਆਖਿਆ ਦਿੰਦੀ ਹੈ। ਇੱਕ ਦੇ ਗਿਆਨ ਤੋਂ ਬਿਨਾ ਉਹ ਕਿਵੇਂ ਤਰਨਗੇ? ਇਹ ਸਮਝ ਉਨ੍ਹਾਂ ਦੇ ਵਿਕਾਰਾਂ ਬਾਰੇ ਹੈ, ਇਸਤ੍ਰੀਆਂ ਨੂੰ ਆਤਮਕ ਜੀਵਨ ਦੀ ਰੁਕਾਵਟ ਕਹਿਣ ਬਾਰੇ ਨਹੀਂ।',['N9'])
teaching(73,'detailed',3,
 'A sun-attender is compared with the lotus and a moon-attender with a night-blooming flower. Sardara Singh identifies kavi through that nocturnal flowering; this explanation does not assign a modern plant species. Worship-like orientation alone cannot certify realization.',
 'ਸੂਰਜ ਵੱਲ ਮੂੰਹ ਕਰਨ ਵਾਲਾ ਕਮਲ ਨਾਲ ਅਤੇ ਚੰਦ ਵੱਲ ਵਾਲਾ ਰਾਤ ਨੂੰ ਖਿੜਦੇ ਫੁੱਲ ਨਾਲ ਤੁਲਿਆ ਹੈ। ਸਰਦਾਰਾ ਸਿੰਘ ਕਵੀ ਦੀ ਪਛਾਣ ਰਾਤ ਦੇ ਖਿੜਨ ਰਾਹੀਂ ਕਰਦੇ ਹਨ; ਇੱਥੇ ਆਧੁਨਿਕ ਬੋਟਨੀ ਦੀ ਕੋਈ ਜਾਤੀ ਨਹੀਂ ਮਿਥੀ। ਪੂਜਾ ਵਰਗੀ ਦਿਸ਼ਾ ਇਕੱਲੀ ਪ੍ਰਾਪਤੀ ਦਾ ਸਬੂਤ ਨਹੀਂ।',['N8'])
word('HS6','ਕਵੀ',
 'A night-blooming flower associated with the moon in Sardara Singh’s local explanation; not a poet here. This note follows that description without assigning a modern botanical species.',
 'ਸਰਦਾਰਾ ਸਿੰਘ ਦੇ ਸਥਾਨਕ ਅਰਥ ਵਿੱਚ ਚੰਦ ਨਾਲ ਜੁੜਿਆ ਰਾਤ ਨੂੰ ਖਿੜਦਾ ਫੁੱਲ; ਇੱਥੇ ਕਵਿਤਾ ਲਿਖਣ ਵਾਲਾ ਨਹੀਂ। ਇਹ ਟਿੱਪਣੀ ਉਸ ਵਰਣਨ ਅਨੁਸਾਰ ਹੈ, ਆਧੁਨਿਕ ਬੋਟਨੀ ਦੀ ਕੋਈ ਜਾਤੀ ਮਿਥੇ ਬਿਨਾ।',['N8'])
teaching(74,'detailed',3,
 'The foolish noisily insist on names yet miss the hidden depth and neglect the One whose protection sustains them. Harbans Singh reads rurhi through a loud drum-like display; Sardara Singh reads conventional names. The two images converge on the failure to recognize the actual Sustainer.',
 'ਮੂਰਖ ਨਾਵਾਂ ਦਾ ਰੌਲਾ ਕਰਕੇ ਵੀ ਗੁਪਤ ਭੇਦ ਨਹੀਂ ਜਾਣਦੇ ਅਤੇ ਆਪਣੀ ਰੱਖਿਆ ਕਰਨ ਵਾਲੇ ਦੀ ਪੂਜਾ ਨਹੀਂ ਕਰਦੇ। ਹਰਬੰਸ ਸਿੰਘ ਰੂੜ੍ਹਿ ਨੂੰ ਨਗਾਰੇ ਵਰਗੇ ਉੱਚੇ ਪ੍ਰਦਰਸ਼ਨ ਨਾਲ ਲੈਂਦੇ ਹਨ; ਸਰਦਾਰਾ ਸਿੰਘ ਰਿਵਾਜੀ ਨਾਮ ਕਰਦੇ ਹਨ। ਦੋਵੇਂ ਬਿੰਬ ਅਸਲ ਰਖਵਾਲਾ ਨਾ ਪਛਾਣਨ ਦੀ ਘਾਟ ਵੱਲ ਹਨ।',['N11'])

teaching(78,'detailed',3,
 'Harbans Singh reads Dara as a Persian king and dilisar as Delhi’s king; Mahan Kosh supports the Persian-Dara identification. Sardara Singh instead gives Dara as Iran’s army commander and the next title as lord of forces. Whichever reading is followed, these figures and proud Duryodhana enjoy the earth and finally return to it.',
 'ਹਰਬੰਸ ਸਿੰਘ ਦਾਰਾ ਨੂੰ ਫ਼ਾਰਸ ਦਾ ਰਾਜਾ ਅਤੇ ਦਿਲੀਸਰ ਨੂੰ ਦਿੱਲੀ ਦਾ ਰਾਜਾ ਲੈਂਦੇ ਹਨ; ਮਹਾਨ ਕੋਸ਼ ਫ਼ਾਰਸੀ ਦਾਰੇ ਦੀ ਪਛਾਣ ਦਾ ਸਾਥ ਦਿੰਦਾ ਹੈ। ਸਰਦਾਰਾ ਸਿੰਘ ਦਾਰਾ ਈਰਾਨ ਦੀ ਫ਼ੌਜ ਦਾ ਸੈਨਾਪਤੀ ਅਤੇ ਅਗਲਾ ਪਦ ਦਲਾਂ ਦਾ ਮਾਲਕ ਕਰਦੇ ਹਨ। ਜਿਸ ਪੜ੍ਹਤ ਨੂੰ ਲਿਆ ਜਾਵੇ, ਇਹ ਹਸਤੀਆਂ ਅਤੇ ਹੰਕਾਰੀ ਦੁਰਯੋਧਨ ਧਰਤੀ ਭੋਗ ਕੇ ਅੰਤ ਉਸੇ ਵਿੱਚ ਮਿਲਦੇ ਹਨ।',['M5'])
teaching(78,'deep',0,
 'Sacred eminence and imperial eminence share an embodied limit. The king-versus-commander differences are interpretive alternatives, not proof that a Persian Darius ruled Delhi. Sardara Singh attaches his Delhi-city association to Dilip instead; that separate historical attribution is reported only as his claim. The decisive contrast remains possessing lands while being unable to avoid return to the land itself.',
 'ਧਾਰਮਿਕ ਅਤੇ ਰਾਜਸੀ ਮਹਾਨਤਾ ਦੇਹ ਦੀ ਹੱਦ ਸਾਂਝੀ ਕਰਦੀਆਂ ਹਨ। ਰਾਜੇ ਅਤੇ ਸੈਨਾਪਤੀ ਦੇ ਅਰਥ ਵੱਖ ਵਿਆਖਿਆਵਾਂ ਹਨ, ਫ਼ਾਰਸੀ ਦਾਰੇ ਦੇ ਦਿੱਲੀ ਰਾਜ ਕਰਨ ਦਾ ਸਬੂਤ ਨਹੀਂ। ਸਰਦਾਰਾ ਸਿੰਘ ਦਿੱਲੀ ਵਸਾਉਣ ਦੀ ਗੱਲ ਦਿਲੀਪ ਨਾਲ ਜੋੜਦੇ ਹਨ; ਉਹ ਵੱਖ ਇਤਿਹਾਸਕ ਪਛਾਣ ਕੇਵਲ ਉਨ੍ਹਾਂ ਦੇ ਦਾਅਵੇ ਵਜੋਂ ਦੱਸੀ ਹੈ। ਨਿਰਣਾਇਕ ਭੇਦ ਜ਼ਮੀਨਾਂ ਦਾ ਮਾਲਕ ਹੋ ਕੇ ਵੀ ਜ਼ਮੀਨ ਵਿੱਚ ਮੁੜਨ ਤੋਂ ਨਾ ਬਚ ਸਕਣਾ ਹੈ।',['M5'])
word('HS6','ਦਾਰਾ',
 'Harbans Singh and Mahan Kosh identify a Persian king; Sardara Singh identifies Iran’s army commander and reads the following title as lord of forces. These named alternatives are retained without automatically choosing Dara Shikoh or inventing a Persian-Darius reign in Delhi.',
 'ਹਰਬੰਸ ਸਿੰਘ ਅਤੇ ਮਹਾਨ ਕੋਸ਼ ਫ਼ਾਰਸੀ ਰਾਜਾ ਪਛਾਣਦੇ ਹਨ; ਸਰਦਾਰਾ ਸਿੰਘ ਈਰਾਨ ਦਾ ਸੈਨਾਪਤੀ ਅਤੇ ਅਗਲਾ ਪਦ ਦਲਾਂ ਦਾ ਮਾਲਕ ਲੈਂਦੇ ਹਨ। ਇਹ ਨਾਂਵਾਲੇ ਵਿਕਲਪ ਰੱਖੇ ਹਨ, ਆਪਣੇ ਆਪ ਦਾਰਾ ਸ਼ਿਕੋਹ ਚੁਣੇ ਜਾਂ ਫ਼ਾਰਸੀ ਦਾਰੇ ਦਾ ਦਿੱਲੀ ਰਾਜ ਘੜੇ ਬਿਨਾ।',['M5'])

teaching(79,'detailed',2,
 'Harbans Singh and Sardara Singh both interpret the ill person’s uradh mukh here as lying face-down. Even that prostration-like position does not establish that the mind has bowed to the primal Lord. The comparison distinguishes posture from inward reverence; it does not blame a person for illness.',
 'ਹਰਬੰਸ ਸਿੰਘ ਅਤੇ ਸਰਦਾਰਾ ਸਿੰਘ ਦੋਵੇਂ ਇੱਥੇ ਰੋਗੀ ਦੇ ਉਰਧ ਮੁਖ ਨੂੰ ਮੂੰਧੇ ਮੂੰਹ ਪੈਣਾ ਲੈਂਦੇ ਹਨ। ਡੰਡਉਤ ਵਰਗੀ ਉਹ ਅਵਸਥਾ ਵੀ ਮਨੋਂ ਆਦਿ ਈਸ਼ਵਰ ਅੱਗੇ ਝੁਕਣ ਦਾ ਸਬੂਤ ਨਹੀਂ। ਤੁਲਨਾ ਆਸਣ ਅਤੇ ਅੰਦਰਲੀ ਸ਼ਰਧਾ ਵੱਖ ਕਰਦੀ ਹੈ, ਰੋਗ ਲਈ ਮਨੁੱਖ ਨੂੰ ਦੋਸ਼ ਨਹੀਂ ਦਿੰਦੀ।',['M4'])
teaching(79,'deep',0,
 'The gunner, wrestler and ill person separate bodily resemblance from inward reverence. Both local commentaries interpret uradh mukh here as face-down, making the comparison with prostration explicit; that contextual reading is attributed while the original wording is preserved. The final line locates the ethical failure in desire and deception. The reader is asked to examine the heart’s direction without policing someone’s health or occupation.',
 'ਤੋਪਚੀ, ਪਹਿਲਵਾਨ ਅਤੇ ਰੋਗੀ ਦੇ ਉਦਾਹਰਣ ਸਰੀਰਕ ਮਿਲਾਪ ਨੂੰ ਅੰਦਰਲੀ ਸ਼ਰਧਾ ਤੋਂ ਵੱਖ ਕਰਦੇ ਹਨ। ਦੋਵੇਂ ਸਥਾਨਕ ਟੀਕੇ ਉਰਧ ਮੁਖ ਇੱਥੇ ਮੂੰਧੇ ਮੂੰਹ ਲੈਂਦੇ ਹਨ, ਜਿਸ ਨਾਲ ਡੰਡਉਤ ਦੀ ਤੁਲਨਾ ਸਪਸ਼ਟ ਹੁੰਦੀ ਹੈ; ਇਹ ਪ੍ਰਸੰਗੀ ਅਰਥ ਨਾਂ ਦੇ ਕੇ ਲਿਆ ਹੈ ਅਤੇ ਮੂਲ ਸ਼ਬਦ ਰੱਖੇ ਹਨ। ਅੰਤਲੀ ਪੰਕਤੀ ਨੈਤਿਕ ਘਾਟ ਵਾਸਨਾ ਅਤੇ ਠੱਗੀ ਵਿੱਚ ਰੱਖਦੀ ਹੈ। ਪਾਠਕ ਮਨ ਦੀ ਦਿਸ਼ਾ ਪਰਖੇ, ਕਿਸੇ ਦੀ ਸਿਹਤ ਜਾਂ ਕਿੱਤੇ ਉੱਤੇ ਪਹਿਰਾ ਨਾ ਲਾਏ।',['M4'])
news={'id':'sardara-22','kind':'COMMENTARY','label':'Sardara Singh — Akal Ustat Steek',
 'url':'https://gurmatveechar.com/books/Steeks_and_Teekas/Akal.Ustat.Steek.by.Sardara.Singh.(GurmatVeechar.com).pdf',
 'locator':'PDF page 22, complete spread, printed pages 40–41. Newly inspected for the continuation of Chhand 79: padarth ਉਰਧਮੁਖਿ = ਮੂਧੇ ਮੂੰਹ and running arth likewise places the ill person face-down. Full spread also contains Chhands 80–81 and beginning 82, not newly adopted as other claims. PDF SHA-256 838ba9136d53f47b90f95984e465c015cf791a829097bd8f1f2ee0c556a9edfa.',
 'inspection':'AUTHOR_REPORTS_INSPECTED','inspectedAt':'2026-11-29T21:25:03.000Z'}
setv('HS6','/sources',D['HS6']['sources']+[news],['M4'])
for lev,i in [('detailed',2),('deep',0)]:
 p=D['HS6']['sections'][9][lev][i]
 setv('HS6',f'/sections/9/{lev}/{i}/sourceIds',p['sourceIds']+['sardara-22'],['M4'])

teaching(83,'detailed',0,
 'Sardara Singh explains the jackal’s five cries in the cold season. Harbans Singh instead reports the belief that five cries portend cold and famine, glossing kaal as famine. Elephants and donkeys also cry repeatedly. The numeral remains part of this named animal comparison, not an invented accusation against a community’s prayers.',
 'ਸਰਦਾਰਾ ਸਿੰਘ ਗਿੱਦੜ ਦੀਆਂ ਪੰਜ ਪੁਕਾਰਾਂ ਠੰਢੀ ਰੁੱਤ ਵਿੱਚ ਸਮਝਾਉਂਦੇ ਹਨ। ਹਰਬੰਸ ਸਿੰਘ ਪੰਜ ਪੁਕਾਰਾਂ ਨੂੰ ਸਰਦੀ ਅਤੇ ਕਾਲ ਦੇ ਆਉਣ ਦਾ ਲੋਕ-ਵਿਸ਼ਵਾਸ ਦੱਸਦੇ ਅਤੇ ਕਾਲ ਦਾ ਅਰਥ ਕੈਹਤ ਕਰਦੇ ਹਨ। ਹਾਥੀ ਅਤੇ ਖੋਤੇ ਵੀ ਮੁੜ ਬੋਲਦੇ ਹਨ। ਅੰਕ ਇਸ ਨਾਂਵਾਲੀ ਪਸ਼ੂ-ਤੁਲਨਾ ਵਿੱਚ ਹੈ, ਕਿਸੇ ਭਾਈਚਾਰੇ ਦੀ ਅਰਦਾਸ ਉੱਤੇ ਘੜਿਆ ਇਲਜ਼ਾਮ ਨਹੀਂ।',['N12'])
teaching(83,'deep',0,
 'The counterexamples become grave because the claimed religious means are destructive. If suffering or death alone saved, victims of ordinary violence would automatically demonstrate that claim. The verse instead insists on knowledge, reflection and bhavana. The jackal readings concern season or an omen of cold and famine, as the two commentaries differ; neither supplies a named communal target. The harmful rites remain historical descriptions under criticism, not procedures to imitate.',
 'ਵਿਰੋਧੀ ਉਦਾਹਰਣ ਗੰਭੀਰ ਹੁੰਦੇ ਹਨ ਕਿਉਂਕਿ ਦੱਸੇ ਧਾਰਮਿਕ ਸਾਧਨ ਨੁਕਸਾਨ ਕਰਦੇ ਹਨ। ਜੇ ਦੁੱਖ ਜਾਂ ਮੌਤ ਇਕੱਲੀ ਤਾਰਦੀ, ਤਾਂ ਆਮ ਹਿੰਸਾ ਦੇ ਪੀੜਤ ਆਪਣੇ ਆਪ ਉਸ ਦਾਅਵੇ ਦਾ ਸਬੂਤ ਹੁੰਦੇ। ਪਾਠ ਗਿਆਨ, ਵਿਚਾਰ ਅਤੇ ਭਾਵਨਾ ਮੰਗਦਾ ਹੈ। ਦੋਵੇਂ ਟੀਕਿਆਂ ਦੇ ਫ਼ਰਕ ਅਨੁਸਾਰ ਗਿੱਦੜ ਦਾ ਬਿੰਬ ਰੁੱਤ ਜਾਂ ਸਰਦੀ-ਕਾਲ ਦੇ ਸ਼ਗਨ ਬਾਰੇ ਹੈ; ਕਿਸੇ ਵਿੱਚ ਨਾਂਵਾਲਾ ਭਾਈਚਾਰਕ ਨਿਸ਼ਾਨਾ ਨਹੀਂ। ਨੁਕਸਾਨਦਾਇਕ ਰੀਤਾਂ ਸਮੀਖਿਆ ਹੇਠ ਇਤਿਹਾਸਕ ਵਰਣਨ ਹਨ, ਦੁਹਰਾਉਣ ਦੀਆਂ ਵਿਧੀਆਂ ਨਹੀਂ।',['N12'])

teaching(86,'deep',0,
 'Chhand 85’s one humanity now receives bodily and cultural explanation. The pinned line says ears and names earth, air, fire and water. Harbans Singh’s running arth substitutes teeth and expands to five elements. Sardara Singh keeps ears and glosses the four named materials, but his running arth also says five elements, adding “etc.” to the list. This draft follows the original enumeration rather than either running paraphrase’s expansion.',
 'ਛੰਦ 85 ਦੀ ਇੱਕ ਮਨੁੱਖਤਾ ਨੂੰ ਹੁਣ ਦੇਹ ਅਤੇ ਸੰਸਕ੍ਰਿਤੀ ਦੀ ਵਿਆਖਿਆ ਮਿਲਦੀ ਹੈ। ਮੂਲ ਪੰਕਤੀ ਕੰਨ ਅਤੇ ਮਿੱਟੀ, ਹਵਾ, ਅੱਗ, ਪਾਣੀ ਦੇ ਨਾਂ ਦਿੰਦੀ ਹੈ। ਹਰਬੰਸ ਸਿੰਘ ਦੇ ਚੱਲਦੇ ਅਰਥ ਦੰਦ ਅਤੇ ਪੰਜ ਤੱਤ ਕਰਦੇ ਹਨ। ਸਰਦਾਰਾ ਸਿੰਘ ਕੰਨ ਰੱਖਦੇ ਅਤੇ ਚਾਰ ਨਾਂਵਾਲੇ ਪਦਾਰਥਾਂ ਦੇ ਪਦ-ਅਰਥ ਕਰਦੇ ਹਨ, ਪਰ ਉਨ੍ਹਾਂ ਦੇ ਚੱਲਦੇ ਅਰਥ ਵੀ ਆਦਿ ਜੋੜ ਕੇ ਪੰਜ ਤੱਤ ਕਹਿੰਦੇ ਹਨ। ਇੱਥੇ ਦੋਹਾਂ ਚੱਲਦੇ ਅਰਥਾਂ ਦਾ ਵਾਧਾ ਲੈਣ ਦੀ ਥਾਂ ਮੂਲ ਗਿਣਤੀ ਰੱਖੀ ਹੈ।',['M2'])
teaching(88,'detailed',0,
 'There are many tortoises and fish, and creatures that consume them. Bird young grow wings and fly. Harbans Singh explains achh vachh through Garud or anal-type birds and their young. Sardara Singh prints ਅੰਡ ਵੱਛ (aṇḍ vachh), glosses ਅੰਡ as eggs and ਵੱਛ as young, then explains fledgling birds. The pinned ਅਛ ਵਛ remains unchanged.',
 'ਅਨੇਕ ਕੱਛੂ ਅਤੇ ਮੱਛੀਆਂ ਹਨ ਅਤੇ ਉਨ੍ਹਾਂ ਨੂੰ ਖਾਣ ਵਾਲੇ ਜੀਵ ਵੀ। ਪੰਛੀਆਂ ਦੇ ਬੱਚੇ ਖੰਭ ਲੈ ਕੇ ਉੱਡਦੇ ਹਨ। ਹਰਬੰਸ ਸਿੰਘ ਅਛ ਵਛ ਨੂੰ ਗਰੁੜ ਜਾਂ ਅਨਲ ਕਿਸਮ ਦੇ ਪੰਛੀ ਅਤੇ ਬੱਚੇ ਲੈਂਦੇ ਹਨ। ਸਰਦਾਰਾ ਸਿੰਘ ਅੰਡ ਵੱਛ ਛਾਪ ਕੇ ਅੰਡ ਦਾ ਅਰਥ ਅੰਡੇ ਅਤੇ ਵੱਛ ਦਾ ਬੱਚੇ ਕਰਦੇ ਹਨ, ਫਿਰ ਉੱਡਣ-ਯੋਗ ਪੰਛੀ ਸਮਝਾਉਂਦੇ ਹਨ। ਮੂਲ ਅਛ ਵਛ ਨਹੀਂ ਬਦਲਿਆ।',['M3'])
teaching(88,'deep',0,
 'The source-and-return teaching of Chhand 87 now includes predation and death. None of the habitats exempts life from change. Sardara Singh’s ਅੰਡ ਵੱਛ differs from the pinned ਅਛ ਵਛ; the distinct print and bird-young explanation are recorded without emending the scripture. The light/darkness image completes the movement from appearance to disappearance. Kaal as ultimate power locates life’s dependence and finitude; it does not prescribe violence.',
 'ਛੰਦ 87 ਦੀ ਮੂਲ ਤੋਂ ਉਪਜਣ ਅਤੇ ਮੁੜਨ ਦੀ ਸਿੱਖਿਆ ਹੁਣ ਸ਼ਿਕਾਰ ਅਤੇ ਮੌਤ ਲੈਂਦੀ ਹੈ। ਕੋਈ ਵਾਸ-ਥਾਂ ਜੀਵਨ ਨੂੰ ਬਦਲਾਅ ਤੋਂ ਬਾਹਰ ਨਹੀਂ ਕਰਦੀ। ਸਰਦਾਰਾ ਸਿੰਘ ਦਾ ਅੰਡ ਵੱਛ ਮੂਲ ਅਛ ਵਛ ਤੋਂ ਵੱਖ ਹੈ; ਵੱਖ ਛਪਾਈ ਅਤੇ ਪੰਛੀ-ਬੱਚਿਆਂ ਦਾ ਅਰਥ ਦਰਜ ਹਨ, ਬਾਣੀ ਸੋਧੇ ਬਿਨਾ। ਚਾਨਣ-ਹਨੇਰੇ ਦਾ ਬਿੰਬ ਪ੍ਰਗਟ ਹੋਣ ਤੋਂ ਲੀਨ ਹੋਣ ਦੀ ਚਾਲ ਪੂਰੀ ਕਰਦਾ ਹੈ। ਪਰਮ ਸ਼ਕਤੀ ਵਜੋਂ ਕਾਲ ਜੀਵਨ ਦੀ ਨਿਰਭਰਤਾ ਅਤੇ ਸੀਮਾ ਦੱਸਦਾ ਹੈ, ਹਿੰਸਾ ਦਾ ਹੁਕਮ ਨਹੀਂ।',['M3'])
word('HS6','ਅਛ ਵਛ',
 'Pinned wording preserved. Harbans Singh explains mythic birds and their young; Sardara Singh prints ਅੰਡ ਵੱਛ (aṇḍ vachh), with the explicit padarth ਅੰਡ–ਅੰਡੇ and ਵੱਛ–ਬੱਚੇ. His running arth explains fledgling birds. The alternate print is recorded without changing the original.',
 'ਮੂਲ ਸ਼ਬਦ ਰੱਖੇ ਹਨ। ਹਰਬੰਸ ਸਿੰਘ ਕਥਾਤਮਕ ਪੰਛੀ ਅਤੇ ਬੱਚੇ ਸਮਝਾਉਂਦੇ ਹਨ; ਸਰਦਾਰਾ ਸਿੰਘ ਅੰਡ ਵੱਛ ਛਾਪ ਕੇ ਸਪਸ਼ਟ ਪਦ-ਅਰਥ ਅੰਡ–ਅੰਡੇ ਅਤੇ ਵੱਛ–ਬੱਚੇ ਦਿੰਦੇ ਹਨ। ਚੱਲਦੇ ਅਰਥ ਉੱਡਣ-ਯੋਗ ਪੰਛੀ ਸਮਝਾਉਂਦੇ ਹਨ। ਵੱਖ ਛਪਾਈ ਮੂਲ ਬਦਲੇ ਬਿਨਾ ਦਰਜ ਕੀਤੀ ਹੈ।',['M3'])
source('HS6','sardara-24','locator',
 'PDF page 24, full spread, printed pages 44–45; final 85 arth, full 86–88 and beginning 89. Rechecked: 86 retains ears and four lexical materials, but its running arth says five elements plus ਆਦਿ. At 88 the high-resolution stanza and padarth read ਅੰਡ ਵੱਛ / ਅੰਡ–ਅੰਡੇ, ਵੱਛ–ਬੱਚੇ; the arth explains fledgling birds. This confirms the variant relative to the pinned ਅਛ ਵਛ.',['M2','M3'])
source('HS6','sardara-24','inspectedAt','2026-11-29T21:25:03.000Z',['M2','M3'])
source('HS6','sardara-25','locator',
 'PDF page 25, complete spread, printed pages 46–47; completion 89 and full 90, followed by 91–93 beyond this cohort. At 90, ਸੋਧਿ–ਸੁਧਾਈ ਕਰਦੇ and the running arth about deities purifying themselves corroborate the purification sense used in this draft. No teaching beyond90 is admitted by this source record.',['N13'])
source('HS6','sardara-25','inspectedAt','2026-11-29T21:25:03.000Z',['N13'])

for uid,d in D.items():
    assert d['identity']==BEFORE[uid]['identity'] and d['original']==BEFORE[uid]['original']
    for key in ['status','review','publicationAllowed','rights','author']:assert d[key]==BEFORE[uid][key],(uid,key)
    assert d['publicationAllowed'] is False and set(d['review'].values())=={'PENDING'}
    assert len(d['sources'])<=32
    (BASE/f'drafts/dasam/{uid}.json').write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
(BASE/'review/claude-akal-ustat-31-90-edit-log.json').write_text(json.dumps(EDITS,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'units':list(D),'exactPointerEdits':len(EDITS),'sources':{u:len(d['sources'])for u,d in D.items()},'gates':'ALL_PENDING_PUBLICATION_FALSE'}))
