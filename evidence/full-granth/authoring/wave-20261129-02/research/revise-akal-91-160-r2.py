"""Bounded R2 source correction; refuses any input other than the stable R1 bytes.

Preserves R1 records and every original, identity, rights and review field.
No gate, catalogue, runtime, merge or publication action is performed.
"""
from pathlib import Path
import copy, datetime, hashlib, json, subprocess

B=Path(__file__).resolve().parent.parent
ROOT=B.parents[3]
BASELINE='73ec2365b834f7da99724e48b19a10323d4c83ff'
EXPECTED={
 'LEZ':'f7971ad0aef921857222cac453f2159b929b8125bc52854992dd96cd2302221b',
 'GAU':'57e30c337547b613943ae2f20841feb7b7d6c117253b0827171e8c5d380b96af',
 'TKA':'7d67d9047d64c001fc5a397692dabeafe3fb670fb0617db0c77af0996a7d004f',
}
sha=lambda b:hashlib.sha256(b).hexdigest()
dump=lambda x:json.dumps(x,ensure_ascii=False,indent=2)+'\n'
source=json.loads((B/'research/dasam-akal-ustat-91-160-r2-source-reinspection.json').read_text())
assert len(source['records'])==12
for r in source['records']:
 assert sha(Path(r['imagePath']).read_bytes())==r['imageSha256']
 assert sha(Path(r['pdfPath']).read_bytes())==r['pdfSha256']
history={str(p.relative_to(B)):sha(p.read_bytes()) for p in B.rglob('*') if p.is_file() and '-r1-' in p.name}
history['research/dasam-akal-ustat-91-160-receipt.json']=sha((B/'research/dasam-akal-ustat-91-160-receipt.json').read_bytes())
before={};drafts={};changes=[]
for id,want in EXPECTED.items():
 raw=(B/f'drafts/dasam/{id}.json').read_bytes()
 assert sha(raw)==want, f'R2 input changed or already revised: {id}'
 before[id]=json.loads(raw);drafts[id]=copy.deepcopy(before[id])

def assign(id,pointer,value,finding):
 obj=drafts[id];bits=pointer.strip('/').split('/')
 for bit in bits[:-1]:obj=obj[int(bit)] if isinstance(obj,list) else obj[bit]
 key=int(bits[-1]) if isinstance(obj,list) else bits[-1]
 old=copy.deepcopy(obj[key]);assert old!=value
 obj[key]=value
 changes.append({'unitId':id,'pointer':pointer,'finding':finding,'before':old,'after':value})

def pair(id,n,level,en,pa,finding,paragraph=0):
 index=next(i for i,s in enumerate(drafts[id]['sections']) if s['id']==f'chhand-{n}')
 for lang,text in [('en',en),('pa',pa)]:assign(id,f'/sections/{index}/{level}/{paragraph}/text/{lang}',text,finding)

pair('LEZ',91,'detailed',
 'No attachment, colour, bodily form or outline encloses the Divine. Nor do possessive affection, anger, deceit or duality govern that One. At this locus both Harbans Singh and Sardara Singh explain ਦ੍ਰੋਹੰ through deceit or treachery and ਦ੍ਵੈਖੰ through ਦਵੈਤ, duality. Harbans Singh reads raag as attachment; Sardara Singh gives the musical sense.',
 'ਮੋਹ ਵਾਲਾ ਰਾਗ, ਰੰਗ, ਸਰੀਰਕ ਰੂਪ ਜਾਂ ਰੇਖਾ ਪ੍ਰਭੂ ਨੂੰ ਨਹੀਂ ਘੇਰਦੇ। ਮੋਹ, ਕ੍ਰੋਧ, ਧੋਖਾ ਅਤੇ ਦ੍ਵੈਤ ਵੀ ਉਸ ਨੂੰ ਨਹੀਂ ਚਲਾਉਂਦੇ। ਇਸ ਥਾਂ ਹਰਬੰਸ ਸਿੰਘ ਅਤੇ ਸਰਦਾਰਾ ਸਿੰਘ ਦੋਵੇਂ ਦ੍ਰੋਹੰ ਨੂੰ ਧੋਖਾ ਜਾਂ ਧਰੋਹ ਅਤੇ ਦ੍ਵੈਖੰ ਨੂੰ ਦਵੈਤ ਕਰਦੇ ਹਨ। ਹਰਬੰਸ ਸਿੰਘ ਰਾਗ ਨੂੰ ਲਗਾਵ ਅਤੇ ਸਰਦਾਰਾ ਸਿੰਘ ਸੰਗੀਤ ਲੈਂਦੇ ਹਨ।',
 'R2-3')
pair('LEZ',110,'deep',
 'Discipline and entanglement coexist in the catalogue, so manifestation is not a certificate of spiritual completion. The stanza invites recognition of the source amid variety while retaining the difference between a practice and the delusion that can accompany enjoyment. Both consulted prints have ਹਰਤਾ, but their local explanations must be distinguished. At110 Harbans Singh’s padarth gives removal, while his running arth gives freedom from diseases; Sardara Singh’s running arth gives disease removal. Support for the pinned ਰਹਿਤਾ therefore comes specifically from Harbans Singh’s running arth here, not from agreement between all these explanations. At115 Harbans Singh’s arth also gives disease removal. Each locus and each layer of commentary remains distinct.',
 'ਗਿਣਤੀ ਵਿੱਚ ਸਾਧਨਾ ਅਤੇ ਫਸਾਵਾ ਇਕੱਠੇ ਹਨ, ਇਸ ਲਈ ਪ੍ਰਗਟ ਹੋਣਾ ਆਤਮਕ ਪੂਰਨਤਾ ਦਾ ਸਰਟੀਫਿਕੇਟ ਨਹੀਂ। ਛੰਦ ਬਹੁਤਾਤ ਵਿੱਚ ਮੂਲ ਪਛਾਣਨ ਲਈ ਕਹਿੰਦਾ ਹੈ, ਪਰ ਸਾਧਨਾ ਅਤੇ ਭੋਗ ਨਾਲ ਆ ਸਕਦੇ ਭਰਮ ਵਿਚਲਾ ਭੇਦ ਰੱਖਦਾ ਹੈ। ਦੋਵੇਂ ਵੇਖੇ ਛਪੇ ਪਾਠ ਹਰਤਾ ਦਿੰਦੇ ਹਨ, ਪਰ ਸਥਾਨਕ ਵਿਆਖਿਆਵਾਂ ਵੱਖ ਰੱਖਣੀਆਂ ਹਨ। 110 ਵਿੱਚ ਹਰਬੰਸ ਸਿੰਘ ਦੇ ਪਦਾਰਥ ਦਾ ਭਾਵ ਦੂਰ ਕਰਨਾ ਹੈ, ਜਦਕਿ ਚੱਲਦਾ ਅਰਥ ਰੋਗਾਂ ਤੋਂ ਰਹਿਤ ਹੋਣਾ ਕਰਦਾ ਹੈ; ਸਰਦਾਰਾ ਸਿੰਘ ਦਾ ਚੱਲਦਾ ਅਰਥ ਰੋਗ ਹਰਨ ਵਾਲਾ ਹੈ। ਇਸ ਲਈ ਮੂਲ ਰਹਿਤਾ ਦਾ ਸਥਾਨਕ ਸਹਾਰਾ ਖ਼ਾਸ ਹਰਬੰਸ ਸਿੰਘ ਦੇ ਇਸ ਚੱਲਦੇ ਅਰਥ ਤੋਂ ਹੈ, ਸਾਰੀਆਂ ਵਿਆਖਿਆਵਾਂ ਦੀ ਸਹਿਮਤੀ ਤੋਂ ਨਹੀਂ। 115 ਵਿੱਚ ਹਰਬੰਸ ਸਿੰਘ ਦਾ ਅਰਥ ਵੀ ਰੋਗ ਦੂਰ ਕਰਨਾ ਹੈ। ਹਰ ਥਾਂ ਅਤੇ ਟੀਕੇ ਦੀ ਹਰ ਪਰਤ ਵੱਖ ਪਛਾਣੀ ਰਹਿੰਦੀ ਹੈ।',
 'R2-1')
for lang,text in {
 'en':'The pinned phrase means free of disease. Both consulted prints have ਹਰਤਾ. At110 Harbans Singh’s padarth gives removal but his running arth gives freedom from disease; Sardara Singh’s arth gives removal. Only the stated Harbans running-arth reading supports the pinned sense locally. Harbans115 also gives removal. No printed variant replaces the original.',
 'pa':'ਮੂਲ ਪਦ ਰੋਗ ਤੋਂ ਰਹਿਤ ਕਹਿੰਦਾ ਹੈ। ਦੋਵੇਂ ਵੇਖੇ ਛਪੇ ਪਾਠ ਹਰਤਾ ਦਿੰਦੇ ਹਨ। 110 ਵਿੱਚ ਹਰਬੰਸ ਸਿੰਘ ਦਾ ਪਦਾਰਥ ਦੂਰ ਕਰਨਾ ਪਰ ਚੱਲਦਾ ਅਰਥ ਰੋਗ-ਰਹਿਤਤਾ ਕਰਦਾ ਹੈ; ਸਰਦਾਰਾ ਸਿੰਘ ਦਾ ਅਰਥ ਰੋਗ ਹਰਨ ਵਾਲਾ ਹੈ। ਇੱਥੇ ਮੂਲ ਅਰਥ ਦਾ ਸਹਾਰਾ ਖ਼ਾਸ ਦੱਸੇ ਹਰਬੰਸ ਸਿੰਘ ਦੇ ਚੱਲਦੇ ਅਰਥ ਤੋਂ ਹੈ। ਹਰਬੰਸ115 ਵਿੱਚ ਵੀ ਦੂਰ ਕਰਨਾ ਹੈ। ਕੋਈ ਛਪਿਆ ਭੇਦ ਮੂਲ ਦੀ ਥਾਂ ਨਹੀਂ ਰੱਖਿਆ।'
}.items():assign('LEZ',f'/wordNotes/11/meaning/{lang}',text,'R2-1')
pair('GAU',128,'detailed',
 'Innumerable sages apply themselves to contemplation of that One, practising arduous Yoga for many kalps. Harbans Singh and Sardara Singh both explain one kalp as a day of Brahma, 4,320,000,000 years. Harbans Singh explicitly names the Puranas at this locus; Sardara Singh here gives the day and figure without that attribution. This traditional cosmological measure supplies the vast scale of the image; it is not presented as a modern scientific dating claim.',
 'ਅਣਗਿਣਤ ਮੁਨੀ ਉਸ ਦੇ ਧਿਆਨ ਲਈ ਜੁਟਦੇ ਅਤੇ ਕਈ ਕਲਪਾਂ ਤੱਕ ਔਖਾ ਜੋਗ ਸਾਧਦੇ ਹਨ। ਹਰਬੰਸ ਸਿੰਘ ਅਤੇ ਸਰਦਾਰਾ ਸਿੰਘ ਦੋਵੇਂ ਇੱਕ ਕਲਪ ਨੂੰ ਬ੍ਰਹਮਾ ਦੇ ਇੱਕ ਦਿਨ, 4 ਅਰਬ 32 ਕਰੋੜ ਵਰ੍ਹਿਆਂ, ਨਾਲ ਸਮਝਾਉਂਦੇ ਹਨ। ਇਸ ਥਾਂ ਹਰਬੰਸ ਸਿੰਘ ਪੁਰਾਣਾਂ ਦਾ ਨਾਂ ਸਪਸ਼ਟ ਲੈਂਦੇ ਹਨ; ਸਰਦਾਰਾ ਸਿੰਘ ਇੱਥੇ ਉਸ ਹਵਾਲੇ ਤੋਂ ਬਿਨਾ ਦਿਨ ਅਤੇ ਅੰਕ ਦਿੰਦੇ ਹਨ। ਇਹ ਪਰੰਪਰਾਗਤ ਬ੍ਰਹਿਮੰਡੀ ਮਾਪ ਬਿੰਬ ਨੂੰ ਵੱਡੀ ਅਵਧੀ ਦਿੰਦਾ ਹੈ; ਇਸ ਨੂੰ ਆਧੁਨਿਕ ਵਿਗਿਆਨਕ ਉਮਰ-ਨਿਰਧਾਰਨ ਦਾ ਦਾਅਵਾ ਨਹੀਂ ਕੀਤਾ।',
 'R2-2',1)

# Preserve the genuine full-range R1 inspectedAt values; add the exact later,
# bounded reinspection to the relevant locators without implying a new full-range read.
for id,sourceid,scope,finding in [
 ('LEZ','h-91-95','PDF80–81, specifically91 and92','R2-3 R2-5'),
 ('LEZ','s-25','complete PDFspread25, specifically91','R2-3'),
 ('LEZ','h-106-110','PDF89, specifically110 and its padarth/arth split','R2-1'),
 ('LEZ','s-28','complete PDFspread28, specifically110','R2-1'),
 ('GAU','h-126-130','PDF97, specifically128','R2-2'),
 ('GAU','s-30','complete PDFspread30, specifically128','R2-2'),
]:
 i=next(i for i,s in enumerate(drafts[id]['sources']) if s['id']==sourceid)
 old=drafts[id]['sources'][i]['locator']
 extra=f" Bounded R2 rereading: {scope}, completed {source['completedAt']}; see research/dasam-akal-ustat-91-160-r2-source-reinspection.json. The inspectedAt field retains the earlier complete-range R1 inspection time."
 assign(id,f'/sources/{i}/locator',old+extra,finding)

# R2-4 was already satisfied in R1; changing it would invent a correction.
s=next(s for s in drafts['TKA']['sections'] if s['id']=='chhand-141')['deep'][0]['text']
assert 'Harbans Singh’s local sky reading' in s['en'] and 'ਸਥਾਨਕ ਆਕਾਸ਼' in s['pa']
assert drafts['TKA']==before['TKA']

for id,d in drafts.items():
 for field in ['schema','status','publicationAllowed','identity','original','title','author','review','rights','reflection']:
  assert d[field]==before[id][field],(id,field)
 assert all(v=='PENDING' for v in d['review'].values()) and d['publicationAllowed'] is False
 assert len(d['sections'])==len(before[id]['sections']) and len(d['wordNotes'])==len(before[id]['wordNotes'])
 for a,b in zip(d['sections'],before[id]['sections']):
  for k in ['id','title','lineIds']:assert a[k]==b[k]
  for level in ['simple','detailed','deep']:
   assert len(a[level])==len(b[level])
   for ap,bp in zip(a[level],b[level]):
    assert ap['lineIds']==bp['lineIds'] and ap['sourceIds']==bp['sourceIds']
 assert len(d['sources'])==len(before[id]['sources'])
 for a,b in zip(d['sources'],before[id]['sources']):
  for k in a:
   if k!='locator':assert a[k]==b[k]
 assert '\ufffd' not in dump(d)
assert len(changes)==14 and sum(c['pointer'].endswith(('/en','/pa')) for c in changes)==8

out=B/'research/dasam-akal-ustat-91-160-r2-changes.json'
assert not out.exists(),'Refusing to overwrite historical R2 change record'
record={'schema':'glp.authoring.bounded-revision.v1','cohort':'Akal Ustat91–160','revision':'R2','author':'ChatGPT','recordedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(timespec='milliseconds').replace('+00:00','Z'),'baselineCommit':BASELINE,'baselineRawSha256':EXPECTED,'sourceInspection':{'path':'research/dasam-akal-ustat-91-160-r2-source-reinspection.json','sha256':sha((B/'research/dasam-akal-ustat-91-160-r2-source-reinspection.json').read_bytes())},'scope':'Only focused recheck section7 items1–5; item4 already satisfied, item5 historical-response correction recorded separately.','changedFields':len(changes),'changedProseStrings':8,'changes':changes,'preservedHistory':history,'publicationAllowed':False,'review':{'independentEditorial':'PENDING','qualifiedGurbani':'PENDING','qualifiedPunjabi':'PENDING'}}
for id,d in drafts.items():
 if d!=before[id]:(B/f'drafts/dasam/{id}.json').write_text(dump(d))
out.write_text(dump(record))
for rel,want in history.items():assert sha((B/rel).read_bytes())==want,rel
print(json.dumps({'changedFields':len(changes),'changedProseStrings':8,'changedBilingualPairs':4,'TKAUnchanged':True,'canonicalRawSha256':{id:sha((B/f'drafts/dasam/{id}.json').read_bytes()) for id in EXPECTED}},indent=2))
