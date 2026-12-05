"""Bounded correction after a second ChatGPT reading; no formal approval."""
import copy
import hashlib
import json
from pathlib import Path

BASE=Path(__file__).resolve().parents[1]
P=BASE/'drafts/dasam/MJV.json'
raw=P.read_bytes()
assert hashlib.sha256(raw).hexdigest()=='bde8e5fac872549f3d10455fccf1064f3e8ca403d3ad04a0fcb4d5513cbce320'
d=json.loads(raw);old=copy.deepcopy(d);p=d['sections'][2]['deep'][0]['text']
assert d['sections'][2]['id']=='chhand-268'
before=copy.deepcopy(p)
assert 'and expands the image to animals of different sizes.' in p['en']
assert 'ਵੱਡੇ-ਛੋਟੇ ਪਸ਼ੂਆਂ ਤੱਕ ਬਿੰਬ ਫੈਲਾਉਂਦੇ ਹਨ।' in p['pa']
p['en']=p['en'].replace('and expands the image to animals of different sizes.','and develops the scene through forest animals.')
p['pa']=p['pa'].replace('ਵੱਡੇ-ਛੋਟੇ ਪਸ਼ੂਆਂ ਤੱਕ ਬਿੰਬ ਫੈਲਾਉਂਦੇ ਹਨ।','ਜੰਗਲੀ ਪਸ਼ੂਆਂ ਰਾਹੀਂ ਬਿੰਬ ਖੋਲ੍ਹਦੇ ਹਨ।')
restored=copy.deepcopy(d);restored['sections'][2]['deep'][0]['text']=before;assert restored==old
out=(json.dumps(d,ensure_ascii=False,indent=2)+'\n').encode()
record={
 'schema':'glp.authoring.bounded-source-correction.v1',
 'unitId':'MJV',
 'author':'ChatGPT /root',
 'scope':'Two EN/PA strings only, in Chhand268 Deep; initial builder and initial receipt remain immutable historical inputs.',
 'trigger':{'reviewer':'ChatGPT /root/akal_91_corrections','completedAt':'2026-11-29T23:39:29.461Z','scope':'Complete initial MJV canonical draft in both languages; all24 original rows,8 sections,30 teaching pairs,5 word notes,reflection,7 source records and gates; full Harbans237–240 and Sardara53–54, plus a268 crop.','finding':'The source does not support animals of different sizes / ਵੱਡੇ-ਛੋਟੇ ਪਸ਼ੂਆਂ. Remove the size contrast. No other material error was found in this bounded reading.','limit':'Another ChatGPT reading, not Claude review or qualified/editorial approval.'},
 'authorReinspection':{'completedAt':'2026-11-29T23:39:59.000Z','source':'Sardara Singh, Akal Ustat Steek, PDF53, printed99, Chhand268 running arth','scope':'Root had read the complete spread earlier; this amendment additionally visually checks the narrow crop /tmp/mjv-sardara-53-size-word.png. No new full-spread reread is claimed.','cropSha256':'4da74f4f3a3ee334f8050f883b3b6f0057d1560c7507a52056c27b665dffd2f3','finding':'The visible phrase concerns four-legged animals, not size. The correction conservatively retains forest animals without adding a new lexical claim.'},
 'changes':[{'pointer':'/sections/2/deep/0/text/'+lang,'before':before[lang],'after':p[lang]} for lang in ['en','pa']],
 'draft':{'path':'drafts/dasam/MJV.json','beforeSha256':hashlib.sha256(raw).hexdigest(),'sha256':hashlib.sha256(out).hexdigest(),'bytes':len(out)},
 'allOtherCanonicalFieldsUnchanged':True,
 'review':d['review'],'publicationAllowed':False,
 'limits':['No interpretation, original, source record, source-inspection timestamp or publication gate outside the two stated prose strings changed.','The final211–271 cohort receipt must bind this corrected canonical snapshot; the earlier standalone MJV receipt binds the earlier snapshot.']}
rp=BASE/'review/dasam-akal-mjv-source-detail-correction.json'
assert not rp.exists()
P.write_bytes(out);rp.write_text(json.dumps(record,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(record['draft']))
