"""Render the source-bound line view for the two private family editions."""
import hashlib
import json
import re
import unicodedata
from html import escape

def checked_pair(value):
    if not isinstance(value, dict) or not all(isinstance(value.get(l), str) and value[l].strip() for l in ('en', 'pa')):
        raise ValueError('Incomplete bilingual line note')
    if not re.search('[ਁ-੿]', value['pa']):
        raise ValueError('Missing Punjabi text')
    return value

def pair(value):
    checked_pair(value)
    return ''.join(f'<p class="teaching {lang}" lang="{lang}">{escape(value[lang])}</p>' for lang in ('en','pa'))

def labels(en,pa):
    return f'<span class="en">{escape(en)}</span> <span class="pa" lang="pa">{escape(pa)}</span>'

def key(text):
    return ''.join(c for c in unicodedata.normalize('NFD',text) if not c.isspace() and c not in '.,;:!?।॥')

def refs(items):
    links=[]
    for item in items:
        url=item['url']
        if not url.startswith('https://'):
            raise ValueError('Invalid commentary URL')
        locator=str(item.get('locator','')).strip()
        links.append(f'<a href="{escape(url, quote=True)}">{escape(item["label"])}</a>'+(' · '+escape(locator) if locator else ''))
    return '<p class="row-credit"><small>'+ ' · '.join(links)+'</small></p>' if links else ''

def fields(row,meaning):
    out=[pair(meaning)]
    for field,en,pa in [('language','Words in this line','ਇਸ ਪੰਕਤੀ ਦੇ ਸ਼ਬਦ'),('study','Close reading','ਡੂੰਘੀ ਵਿਚਾਰ')]:
        if field in row:
            out.extend(['<h4>'+labels(en,pa)+'</h4>',pair(row[field])])
    if 'credit' in row:
        out.append('<div class="row-credit">'+pair(row['credit'])+'</div>')
    out.append(refs(row.get('refs',[])))
    return ''.join(out)

def scripture(text):
    return '<p class="scripture" lang="pa" xml:space="preserve">'+escape(text)+'</p>'

class LineReading:
    def __init__(self,directory,course):
        self.supplements={b:json.loads((directory/(b+'.json')).read_bytes())['rows']
                          for b in ['japji','jaap','savaiye','rehras','sohila','headings']}
        self.notes=course['closeTextNotes']
        self.used={kind:set() for kind in self.supplements}
        self.used_notes=set()

    def check_coverage(self):
        for kind,rows in self.supplements.items():
            if set(rows)!=self.used[kind]:
                raise ValueError('Unused source-bound notes: '+kind)
        if self.used_notes!=set(self.notes):
            raise ValueError('Missing indexed Nitnem line notes')

    def heading(self,row):
        expected=hashlib.sha256(row['text'].encode()).hexdigest()
        data=self.supplements['headings'][expected]
        self.used['headings'].add(expected)
        if row['sha256']!=expected or data['text']!=row['text']:
            raise ValueError('Heading differs from the source')
        return '<div class="line-note heading-note">'+scripture(row['text'])+pair(data)+'</div>'

    def note(self,bani,row,lesson_meanings):
        rid=row['id']
        digest=hashlib.sha256(row['text'].encode()).hexdigest()
        if row['sha256']!=digest:
            raise ValueError('Source changed at '+rid)
        data=self.supplements.get(bani,{}).get(rid,{})
        if data:
            self.used[bani].add(rid)
        if bani in ('japji','savaiye','sohila'):
            for field in ('language','study'):
                checked_pair(data[field])
        if data and data['sourceSha256']!=digest:
            raise ValueError('Line supplement no longer matches '+rid)
        if 'granthText' in data and key(data['granthText'])!=key(row['text']):
            raise ValueError('Parallel edition mismatch at '+rid)
        if bani=='japji':
            meaning=data['meaning']
        else:
            old=self.notes[bani+'|'+rid]
            self.used_notes.add(bani+'|'+rid)
            if old['kind'].startswith('AGGREGATED_') and not data.get('parts'):
                raise ValueError('Missing constituent notes for '+rid)
            if old['lineId']!=rid or old['sourceSha256']!=digest:
                raise ValueError('Existing line note no longer matches '+rid)
            meaning=lesson_meanings.get(rid,{'en':old['simpleEn'],'pa':old['simplePa']})
        parts=data.get('parts')
        if parts:
            if ''.join(p['text'] for p in parts)!=row['text']:
                raise ValueError('Grouped reading boundary differs at '+rid)
            output=[]
            for p in parts:
                if 'granthText' in p and key(p['text'])!=key(p['granthText']):
                    raise ValueError('Grouped parallel differs at '+rid)
                output.append('<div class="tuk">'+scripture(p['text'])+fields(p,p['meaning'])+'</div>')
            body=''.join(output)
        else:
            body=scripture(row['text'])+fields(data,meaning)
        return '<div class="line-note" data-row="'+escape(rid,quote=True)+'">'+body+'</div>'

    def render(self,bani,unit,lesson,source,first):
        out=['<section id="line-reading" class="level lines"><h2>'+labels('Line by line','ਪੰਕਤੀਵਾਰ ਅਧਿਐਨ')+'</h2>']
        if bani=='jaap' and any(r['id'] in self.supplements['jaap'] for r in unit['lines']):
            out.append('<aside>'+pair({'en':'The additional close readings draw on the Jaggi commentary. Damdami Taksal is the project’s primary traditional framework. Comparison with its teaching on this passage is pending.','pa':'ਵਾਧੂ ਪੰਕਤੀਵਾਰ ਵਿਚਾਰ ਵਿਚ ਜੱਗੀ ਟੀਕੇ ਦੀ ਸਹਾਇਤਾ ਲਈ ਗਈ ਹੈ। ਇਸ ਪ੍ਰੋਜੈਕਟ ਦਾ ਮੁੱਖ ਰਵਾਇਤੀ ਆਧਾਰ ਦਮਦਮੀ ਟਕਸਾਲ ਹੈ। ਇਸ ਪਾਠ ਬਾਰੇ ਟਕਸਾਲੀ ਵਿਆਖਿਆ ਨਾਲ ਤੁਲਨਾ ਅਜੇ ਬਾਕੀ ਹੈ।'})+'</aside>')
        if first:
            out.extend(self.heading(p) for p in source.get('preface',[]))
        indexed={r['id']:r for r in unit['lines']}
        headings=unit.get('metricalHeadings',[])
        order=unit.get('sourceDisplayOrder') or ([{'kind':'heading','index':i} for i in range(len(headings))]
                                                  +[{'kind':'line','id':r['id']} for r in unit['lines']])
        meanings={}
        if bani=='savaiye':
            for r in lesson['lineAlignment']:
                if indexed[r['lineId']]['sha256']!=r['sha256']:
                    raise ValueError('Savaiye line binding mismatch')
                meanings[r['lineId']]=checked_pair(r['meaning'])
        if bani=='anand':
            meanings={r['id']:checked_pair(r) for r in lesson['detailed']['lines']}
            if set(meanings)!=set(indexed):
                raise ValueError('Anand detailed line coverage mismatch')
        for item in order:
            if item['kind']=='line':
                out.append(self.note(bani,indexed[item['id']],meanings))
            else:
                out.append(self.heading(headings[item['index']]))
        out.append('</section>')
        return ''.join(out)
