"""Check the delivered EPUB and offline HTML against all seven pinned Nitnem sources."""
import argparse
import json
import re
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from xml.etree import ElementTree as ET
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[1]
BANIS = ('japji', 'jaap', 'savaiye', 'chaupai', 'anand', 'rehras', 'sohila')
NS = '{http://www.w3.org/1999/xhtml}'
OPF = '{http://www.idpf.org/2007/opf}'

class BookData(HTMLParser):
    def __init__(self):
        super().__init__()
        self.active = False
        self.data = ''
    def handle_starttag(self, tag, attrs):
        if tag=='script':
            self.active = dict(attrs).get('id')=='book-data'
    def handle_endtag(self, tag):
        if tag=='script':
            self.active = False
    def handle_data(self, data):
        if self.active:
            self.data += data

def study_sections(body):
    return {e.get('class','')[6:]:e for e in body.findall(NS+'section') if e.get('class','').startswith('level ')}

def originals(heading, unit, preface):
    rows = {r['id']:r for r in unit['lines']}
    headings = unit.get('metricalHeadings', [])
    if unit.get('sourceDisplayOrder'):
        ordered = [rows[v['id']] if v['kind']=='line' else headings[v['index']] for v in unit['sourceDisplayOrder']]
    else:
        ordered = headings + unit['lines']
    display = preface + ordered
    return [r['text'] for r in display] if heading else [r.get('id') for r in display]

def scriptures(element):
    return [p.text for p in element.iter(NS+'p') if p.get('class')=='scripture']

def validate(directory):
    parser = BookData()
    parser.feed((directory/'Nitnem-Family-Study.html').read_text())
    browser_rows = json.loads(parser.data)
    src_units = []
    for bani in BANIS:
        if bani=='japji':
            raw=(ROOT/'js/japji-full-data.js').read_text()
            pack=json.loads(raw[raw.index('{'):raw.rindex('}')+1])
        else:
            pack=json.loads((ROOT/'nitnem/data'/f'{bani}.json').read_bytes())
        for i,unit in enumerate(pack['units']):
            src_units.append((bani,unit,[] if i else pack.get('preface',[])))
    counts=Counter()
    with ZipFile(directory/'Nitnem-Family-Study.epub') as z:
        assert z.testzip() is None and z.infolist()[0].filename=='mimetype' and z.infolist()[0].compress_type==0
        toc=ET.fromstring(z.read('OEBPS/contents.xhtml'))
        links=[a.get('href') for a in toc.findall('.//'+NS+'nav//'+NS+'a')]
        package=ET.fromstring(z.read('OEBPS/book.opf'))
        targets={it.get('id'):it.get('href') for it in package.find(OPF+'manifest')}
        assert all('OEBPS/'+f in z.namelist() for f in targets.values())
        assert [targets[it.get('idref')] for it in package.find(OPF+'spine')]==['contents.xhtml']+links
        for (bani,unit,preface),browser_row,link in zip(src_units,browser_rows,links,strict=True):
            assert (browser_row['bani'],browser_row['id'])==(bani,unit['id'])
            page=ET.fromstring(z.read('OEBPS/'+link)).find(NS+'body')
            html_page=ET.fromstring('<body xmlns="http://www.w3.org/1999/xhtml">'+browser_row['html']+'</body>')
            assert set(study_sections(page))=={'simple','detailed','deep','lines'}
            assert all(ET.tostring(v)==ET.tostring(study_sections(html_page)[k]) for k,v in study_sections(page).items())
            original=page.find(NS+'section[@class="source-reading"]')
            assert scriptures(original)==originals(True,unit,preface)
            line_view=study_sections(page)['lines']
            assert [d.get('data-row') for d in line_view.findall(NS+'div')]==originals(False,unit,preface)
            assert any(a.get('href')=='#line-reading' for a in page.iter(NS+'a')) and line_view.get('id')=='line-reading'
            for d,raw in zip(line_view.findall(NS+'div'),originals(True,unit,preface),strict=True):
                assert ''.join(scriptures(d))==raw
                parts=d.findall(NS+'div[@class="tuk"]')
                if parts:
                    counts['grouped']+=1
                    counts['constituents']+=len(parts)
                for sub in parts or [d]:
                    for lang in ('en','pa'):
                        fields=[p.text for p in sub.findall(NS+'p') if p.get('lang')==lang]
                        assert fields and all(text and text.strip() for text in fields)
                        if lang=='pa':
                            assert all(re.search('[ਁ-੿]',text) for text in fields)
                        if bani in ('japji','savaiye','sohila') and d.get('data-row'):
                            assert len(fields)>=3
                counts['indexed' if d.get('data-row') else 'preface_or_metre']+=1
            counts['passages']+=1
    assert counts==dict(passages=369,indexed=1746,preface_or_metre=36,grouped=27,constituents=167),counts
    print(dict(counts))
if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('directory',type=Path)
    validate(parser.parse_args().directory)
