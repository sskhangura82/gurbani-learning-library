"""Export registered written drafts by Granth as private, offline EPUB 3 books."""
import argparse
import hashlib
import itertools
import json
import zipfile
from datetime import datetime, timezone
from html import escape
from pathlib import Path
from xml.etree import ElementTree

ROOT = Path(__file__).resolve().parents[5]
WAVES = ROOT / 'evidence/full-granth/authoring'
NAMES = {'sggs': 'Sri Guru Granth Sahib Ji', 'dasam': 'Sri Dasam Granth Sahib Ji'}
LEVELS = [('simple', 'Simple · ਸੌਖੀ ਸਮਝ'), ('detailed', 'Detailed · ਵਿਸਥਾਰ'), ('deep', 'Deep Study · ਡੂੰਘਾ ਅਧਿਐਨ')]
STYLE = 'body{font-family:serif;line-height:1.55;margin:5%}h1,h2,h3{line-height:1.25}h2{margin-top:1.7em}li{margin-bottom:.45em}small{color:#4b5360}blockquote{margin:.8em 0;padding:.1em .9em;border-left:.18em solid #99773e}p[lang=pa]{margin-top:.3em}a{overflow-wrap:anywhere}'

def read(path):
    return json.loads(path.read_bytes())

def pair(text):
    return '<p lang="en">'+escape(text['en'])+'</p><p lang="pa">'+escape(text['pa'])+'</p>'

def page(title,body):
    return '<?xml version="1.0" encoding="utf-8"?><html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" lang="en"><head><title>'+escape(title)+'</title><link rel="stylesheet" href="style.css"/></head><body>'+body+'</body></html>'

def chapter(d,label):
    lines = {r['id']:r for r in d['original']['lines']}
    body = ['<p><small>Unpublished family study draft · ਸਮੀਖਿਆ ਅਧੀਨ</small></p><h1>'+escape(d['title']['en'])+'</h1><p lang="pa">'+escape(d['title']['pa'])+'</p><p>'+escape(label)+'</p>']
    for section in d['sections']:
        body.append('<h2>'+escape(section['title']['en'])+'</h2><p lang="pa">'+escape(section['title']['pa'])+'</p><blockquote lang="pa">')
        for key in section['lineIds']:
            body.append('<p id="line-'+escape(key,quote=True)+'"><small>'+escape(key)+'</small><br/>'+escape(lines[key]['text'])+'</p>')
        body.append('</blockquote>')
        for level,name in LEVELS:
            body.append('<h3>'+name+'</h3>')
            for p in section[level]:
                body.append(pair(p['text']))
                first,last=p['lineIds'][0],p['lineIds'][-1]
                anchors='<a href="#line-'+escape(first,quote=True)+'">'+escape(first)+'</a>'
                if last!=first:
                    anchors+='–<a href="#line-'+escape(last,quote=True)+'">'+escape(last)+'</a>'
                body.append('<small>'+anchors+' · '+escape(', '.join(p['sourceIds']))+'</small>')
    body.append('<h2>Words in context · ਸ਼ਬਦਾਂ ਦੀ ਸਮਝ</h2>')
    for note in d['wordNotes']:
        body.append('<h3 lang="pa">'+escape(note['term'])+'</h3>'+pair(note['meaning']))
    body.append('<h2>Reflection · ਵਿਚਾਰ</h2>'+pair(d['reflection'])+'<h2>Sources · ਸਰੋਤ</h2>')
    for s in d['sources']:
        body.append('<p><a href="'+escape(s['url'],quote=True)+'">'+escape(s['label'])+'</a><br/>'+escape(s['locator'])+'<br/><small>'+escape(s['id'])+'</small></p>')
    return page(d['title']['en'],''.join(body))

def build(collection,out):
    corpus = read(ROOT/f'collections/source-data/{collection}/manifest.json')
    positions = {u['id']:i for i,u in enumerate(corpus['units'])}
    sections = {s['id']:s['name']['Latn'] for s in corpus['sections']}
    written = []
    for name in ('wave-20261129','wave-20261129-02'):
        wave = WAVES/name
        for u in read(wave/'manifest.json')['units']:
            if u['collection']==collection:
                written.append((positions[u['id']],u,wave))
    written.sort(key=lambda row:row[0])
    assert len({i for i,u,wave in written})==len(written)
    name = NAMES[collection]+' · Family study drafts'
    uid = 'urn:glp001:'+collection+':'+hashlib.sha256(''.join(u['sha256'] for _,u,_ in written).encode()).hexdigest()[:24]
    toc=[]; items=[]; spine=[]; chapters=[]; rows=0
    for i,u,wave in written:
        raw=(wave/u['path']).read_bytes()
        assert hashlib.sha256(raw).hexdigest()==u['sha256']
        d=json.loads(raw); group=d['original']; desc=corpus['units'][i]; k=group['id']
        assert k==u['id'] and d['identity']['unitSha256']==desc['sha256'] and not d['publicationAllowed']
        assert [key for s in d['sections'] for key in s['lineIds']]==[line['id'] for line in group['lines']]
        rows+=len(group['lines']); bookpart=sections[group['sectionId']]; number=group['sectionOrder']
        file='group-'+k+'.xhtml'; ident='group-'+k; label=bookpart+' · source group '+str(number)+' · '+k
        if collection=='sggs':label+=' · Ang '+', '.join(map(str,desc['pages']))
        chapters.append((file,chapter(d,label)));toc.append((bookpart,file,str(number)+' · '+d['title']['en']))
        items.append(f'<item id="{ident}" href="{file}" media-type="application/xhtml+xml"/>')
        spine.append(f'<itemref idref="{ident}"/>')
    sections_toc=[]
    for title,entries in itertools.groupby(toc,key=lambda item:item[0]):
        links=''.join('<li><a href="'+f+'">'+escape(t)+'</a></li>' for _,f,t in entries)
        sections_toc.append('<li><span>'+escape(title)+'</span><ol>'+links+'</ol></li>')
    intro=f'<h1>{name}</h1><p>{len(written):,} teaching groups covering {rows:,} pinned source rows in the two written draft waves. Gaps between groups mark unfinished teaching. Source headings and original lines precede their educational explanations.</p><p>English and Punjabi · ਅੰਗਰੇਜ਼ੀ ਅਤੇ ਪੰਜਾਬੀ</p><p>Family review copy. Independent, qualified Gurbani and Punjabi, editorial, rights and release decisions are tracked separately. This book presents draft teaching.</p>'
    nav=page(name,intro+'<nav epub:type="toc"><h2>Contents · ਤਤਕਰਾ</h2><ol>'+''.join(sections_toc)+'</ol></nav>')
    modified=datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')
    package=f'<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="id"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:identifier id="id">{uid}</dc:identifier><dc:title>{name}</dc:title><dc:language>en</dc:language><dc:language>pa</dc:language><dc:creator>GLP-001</dc:creator><meta property="dcterms:modified">{modified}</meta></metadata><manifest><item id="toc" properties="nav" href="contents.xhtml" media-type="application/xhtml+xml"/><item id="css" href="style.css" media-type="text/css"/>{"".join(items)}</manifest><spine><itemref idref="toc"/>{"".join(spine)}</spine></package>'
    target=out/(('SGGS' if collection=='sggs' else 'Dasam-Granth')+'-Family-Study.epub')
    with zipfile.ZipFile(target,'w',zipfile.ZIP_DEFLATED) as z:
        z.writestr('mimetype','application/epub+zip',compress_type=zipfile.ZIP_STORED)
        z.writestr('META-INF/container.xml','<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/package.opf" media-type="application/oebps-package+xml"/></rootfiles></container>')
        z.writestr('OEBPS/contents.xhtml',nav);z.writestr('OEBPS/package.opf',package);z.writestr('OEBPS/style.css',STYLE)
        for f,content in chapters:z.writestr('OEBPS/'+f,content)
    with zipfile.ZipFile(target) as z:
        assert z.testzip() is None
        for f in z.namelist():
            if f.endswith(('.xhtml','.opf','.xml')):ElementTree.fromstring(z.read(f))
    print(f'{target.name}: {len(written)} groups, {rows} source rows, ZIP and XML verified.')

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__);parser.add_argument('output',type=Path)
    out=parser.parse_args().output.resolve();out.mkdir(exist_ok=True,parents=True)
    for collection in NAMES:build(collection,out)
