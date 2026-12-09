"""Export the registered individual-line studies at an immutable revision."""
from pathlib import Path
from collections import defaultdict
from xml.etree import ElementTree as ET
import datetime
import hashlib
import html
import json
import subprocess
import sys
import tempfile
import zipfile

repo = Path(__file__).resolve().parents[1]
revision = subprocess.check_output(['git', 'rev-parse', sys.argv[1]+'^{commit}'], cwd=repo, text=True).strip()
output = Path(sys.argv[2]).expanduser()
output.mkdir(parents=True, exist_ok=True)
root = 'evidence/full-granth/line-study-20261205'
esc = html.escape

def raw(path):
    return subprocess.check_output(['git', 'show', revision+':'+path], cwd=repo)

def read(path):
    return json.loads(raw(path))

def pair(value):
    return '<p lang="en">'+esc(value['en'])+'</p><p lang="pa">'+esc(value['pa'])+'</p>'

def page(title, body):
    return '<?xml version="1.0" encoding="UTF-8"?><html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" lang="en" xml:lang="en"><head><title>'+esc(title)+'</title><link rel="stylesheet" href="style.css"/></head><body>'+body+'</body></html>'

def chapter(draft, section):
    sources = {r['id']:r for r in draft['sources']}
    output = ['<p><small>Line-by-line study draft · ਸਮੀਖਿਆ ਅਧੀਨ</small></p>', '<h1>'+esc(draft['title']['en'])+'</h1><p lang="pa">'+esc(draft['title']['pa'])+'</p>', '<p>'+esc(section)+'</p>']
    if draft['collection'] == 'dasam':
        output += [pair({
            'en': 'Damdami Taksal is the primary traditional framework for this project. Passage-specific Taksal comparison remains pending. The named commentaries are supplementary sources.',
            'pa': 'ਇਸ ਪ੍ਰੋਜੈਕਟ ਦੀ ਰਵਾਇਤੀ ਸਿੱਖਿਆ ਦਾ ਮੁੱਖ ਆਧਾਰ ਦਮਦਮੀ ਟਕਸਾਲ ਹੈ। ਪੰਕਤੀ-ਵਿਸ਼ੇਸ਼ ਟਕਸਾਲੀ ਵਿਆਖਿਆ ਨਾਲ ਤੁਲਨਾ ਅਜੇ ਬਾਕੀ ਹੈ। ਦਿੱਤੇ ਟੀਕੇ ਸਹਾਇਕ ਸਰੋਤ ਹਨ।'
        })]
    if draft['collection'] == 'sggs':
        output += [pair({
            'en': 'Darpan is the primary grammatical witness and Faridkot a traditional comparator. Passage-specific comparison with authenticated Damdami Taksal teaching is pending.',
            'pa': 'ਦਰਪਣ ਮੁੱਖ ਵਿਆਕਰਨਕ ਸਰੋਤ ਅਤੇ ਫ਼ਰੀਦਕੋਟੀ ਟੀਕਾ ਰਵਾਇਤੀ ਤੁਲਨਾ ਦਾ ਸਰੋਤ ਹੈ। ਪ੍ਰਮਾਣਿਤ ਪੰਕਤੀ-ਵਿਸ਼ੇਸ਼ ਦਮਦਮੀ ਟਕਸਾਲੀ ਵਿਆਖਿਆ ਨਾਲ ਤੁਲਨਾ ਬਾਕੀ ਹੈ।'
        })]
    if draft.get('sourceLimitations'):
        output += [pair(draft['sourceLimitations'])]
    for original, row in zip(draft['original']['lines'], draft['lines']):
        output += ['<section id="line-'+esc(row['lineId'])+'">', '<h2 lang="pa">'+esc(original['text'])+'</h2>']
        for field, label in [('meaning','Meaning · ਭਾਵ'),('language','Language and interpretation · ਸ਼ਬਦ ਤੇ ਵਿਆਖਿਆ'),('study','Close study · ਡੂੰਘੀ ਵਿਚਾਰ')]:
            output += ['<h3>'+label+'</h3>', pair(row[field])]
        references = [(asset, row['lineId']) for asset in row['sources']]
        references += [(c['asset'], c['lineId']) for c in row.get('contextSources', [])]
        references += [(k, sources[k]['locator']) for k in row.get('externalSourceIds', [])]
        output += ['<p><small>Source row '+esc(row['lineId'])+' · '+('Ang ' if draft['collection']=='sggs' else 'Source page ')+str(original['page'])+'</small></p>']
        if references:
            output += ['<p><small>'+ ' · '.join('<a href="'+esc(sources[key]['url'],quote=True)+'">'+esc(sources[key]['label'])+'</a> ('+esc(locator)+')' for key,locator in references)+'</small></p>']
        else:
            output += ['<p><small>Primary text and context. Commentary review pending.</small></p>']
        output += ['</section>']
    output += ['<h2>Study questions · ਅਧਿਐਨ ਦੇ ਸਵਾਲ</h2>']
    output += [pair(q) for q in draft['questions']]
    if draft['openQuestions']:
        output += ['<h2>Questions for review · ਸਮੀਖਿਆ ਲਈ ਸਵਾਲ</h2>']
        output += [pair(q) for q in draft['openQuestions']]
    output += ['<p><a href="contents.xhtml">Contents · ਤਤਕਰਾ</a></p>']
    return page(draft['title']['en'], ''.join(output))

manifest = read(root+'/manifest.json')
ns={'h':'http://www.w3.org/1999/xhtml','o':'http://www.idpf.org/2007/opf'}
css='body{font-family:serif;line-height:1.6;margin:5%}h1,h2,h3{line-height:1.35}h2{margin-top:1.8em}h3{font-size:1em;margin-bottom:.3em}p{margin-top:.4em}section{border-top:1px solid #bbb;margin-top:1.7em;padding-top:.5em}small{font-size:.8em;color:#505050}a{overflow-wrap:anywhere}li{margin:.6em 0}'
for col, title, filename in [('sggs','Sri Guru Granth Sahib Ji','SGGS-Line-by-Line-Deep-Study.epub'),('dasam','Sri Dasam Granth Sahib Ji','Dasam-Line-by-Line-Deep-Study.epub')]:
    corpus=read('collections/source-data/'+col+'/manifest.json')
    sections={s['id']:s['name']['Latn'] for s in corpus['sections']}
    section_order={s['id']:s['order'] for s in corpus['sections']}
    entries=sorted([r for r in manifest['units'] if r['collection']==col],key=lambda r:(section_order[r['sectionId']],r['sectionOrder']))
    stats=next(r for r in manifest['byCollection'] if r['collection']==col)
    toc=['<h1>'+title+'</h1>', '<h2>Line-by-line deep study · ਪੰਕਤੀਵਾਰ ਡੂੰਘਾ ਅਧਿਐਨ</h2>', '<p>English and Punjabi teaching with a separate meaning, language explanation and close reading for each included line.</p>', '<p lang="pa">ਹਰੇਕ ਸ਼ਾਮਲ ਪੰਕਤੀ ਦਾ ਭਾਵ, ਸ਼ਬਦਾਂ ਦੀ ਵਿਆਖਿਆ ਤੇ ਡੂੰਘੀ ਵਿਚਾਰ ਅੰਗਰੇਜ਼ੀ ਅਤੇ ਪੰਜਾਬੀ ਵਿਚ ਹੈ।</p>', '<p>'+str(stats['rows'])+' of '+str(stats['totalRows'])+' original rows ('+format(stats['rowDraftCoveragePercent'],'.4f')+'%) in '+str(stats['groups'])+' passages. Qualified Gurbani and Punjabi review is pending. This is the developing line-by-line manuscript.</p>', '<p lang="pa">ਪੰਕਤੀਵਾਰ ਅਧਿਐਨ ਦੀ ਲਿਖਾਈ ਜਾਰੀ ਹੈ। ਯੋਗ ਵਿਦਵਾਨਾਂ ਦੀ ਸਮੀਖਿਆ ਅਜੇ ਬਾਕੀ ਹੈ।</p>', '<p><small>Manuscript revision '+revision[:12]+'</small></p>', '<nav epub:type="toc"><h2>Contents · ਤਤਕਰਾ</h2><ol>']
    documents={}
    for entry in entries:
        data=raw(root+'/'+entry['path']);assert hashlib.sha256(data).hexdigest()==entry['sha256']
        draft=json.loads(data);uid=entry['id'];path='group-'+uid+'.xhtml'
        toc+=['<li><a href="'+path+'">'+esc(sections[entry['sectionId']])+' · '+esc(draft['title']['en'])+' · <span lang="pa">'+esc(draft['title']['pa'])+'</span></a></li>']
        documents[path]=chapter(draft,sections[entry['sectionId']])
    toc+=['</ol></nav>'];documents['contents.xhtml']=page(title,''.join(toc))
    now=datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')
    op=['<?xml version="1.0" encoding="UTF-8"?><package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="id"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:identifier id="id">urn:glp001:line-study:'+col+':'+revision+'</dc:identifier><dc:title>'+title+' · Line-by-line study drafts</dc:title><dc:language>en</dc:language><dc:language>pa</dc:language><dc:creator>GLP-001</dc:creator><meta property="dcterms:modified">'+now+'</meta></metadata><manifest><item id="toc" properties="nav" href="contents.xhtml" media-type="application/xhtml+xml"/><item id="style" href="style.css" media-type="text/css"/>']
    op+=['<item id="g-'+x['id']+'" href="group-'+x['id']+'.xhtml" media-type="application/xhtml+xml"/>' for x in entries]
    op+=['</manifest><spine><itemref idref="toc"/>']+['<itemref idref="g-'+x['id']+'"/>' for x in entries]+['</spine></package>']
    target=output/filename;temporary=target.with_suffix('.building')
    with zipfile.ZipFile(temporary,'w',zipfile.ZIP_DEFLATED) as z:
        z.writestr('mimetype','application/epub+zip',compress_type=zipfile.ZIP_STORED)
        z.writestr('META-INF/container.xml','<?xml version="1.0"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/package.opf" media-type="application/oebps-package+xml"/></rootfiles></container>')
        z.writestr('OEBPS/package.opf',''.join(op));z.writestr('OEBPS/style.css',css)
        for path,body in documents.items():z.writestr('OEBPS/'+path,body)
    with zipfile.ZipFile(temporary) as z:
        assert z.testzip() is None
        assert z.infolist()[0].filename=='mimetype' and z.infolist()[0].compress_type==zipfile.ZIP_STORED
        toc_xml=ET.fromstring(z.read('OEBPS/contents.xhtml'))
        assert [a.get('href') for a in toc_xml.findall('.//h:nav//h:a',ns)]==['group-'+x['id']+'.xhtml' for x in entries]
        checked=0
        for entry in entries:
            draft=read(root+'/'+entry['path']);doc=ET.fromstring(z.read('OEBPS/group-'+entry['id']+'.xhtml'))
            rendered=doc.findall('h:body/h:section',ns)
            assert [r.get('id') for r in rendered]==['line-'+r['lineId'] for r in draft['lines']]
            for node,original,row in zip(rendered,draft['original']['lines'],draft['lines']):
                assert node.find('h:h2',ns).text==original['text']
                teaching=[p.text for p in node.findall('h:p',ns) if p.get('lang') in ('en','pa')]
                assert teaching==[row[f][lang] for f in ('meaning','language','study') for lang in ('en','pa')]
                checked+=1
        assert checked==stats['rows']
    temporary.replace(target)
    print(json.dumps({'file':str(target),'groups':len(entries),'rows':checked,'sha256':hashlib.sha256(target.read_bytes()).hexdigest()},ensure_ascii=False),flush=True)
