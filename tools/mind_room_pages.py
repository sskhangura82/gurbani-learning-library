"""Static comparison and historical-reader pages for the existing Mind Room.

Gurbani is read only from the pinned local edition. Historical text is rendered
as inert, escaped text. No reader network request, storage, or new script.
"""
from __future__ import annotations
import hashlib
import html
import json
from pathlib import Path
from urllib.parse import urlparse, parse_qs

MANIFEST = 'collections/source-data/sggs/manifest.json'
MANIFEST_SHA256 = '04da157b5e7ba85ce0fe35aae983baba3284bc75990be374e556ab3c52da5def'
EDITION = 'shabados-5.0.0-next.0-SGGS-SSA2'
CONNECTION_IDS = ('connection-ego-defenses','connection-shame','connection-fear-worry',
                  'connection-anger','connection-suffering-trauma','connection-responsibility-repair')
HISTORY_IDS = ('tbks-reading-evidence','polyvagal-evidence','diagnosis-now-next',
               'history-freud','history-william-james','history-carl-rogers','history-attachment')

def require(ok, message):
    if not ok:
        raise ValueError(message)

def e(value): return html.escape(str(value), quote=True)
def tr(lang, en, pa): return pa if lang == 'pa' else en
def title(value, lang): return value[lang] if isinstance(value, dict) else value
def filename(key, lang): return key + ('-pa' if lang == 'pa' else '') + '.html'
def link(key, lang, label, css=''):
    return '<a data-room-link href="'+filename(key,lang)+'"'+(' class="'+css+'"' if css else '')+'>'+e(label)+'</a>'
def para(text): return '<p>'+e(text)+'</p>'

class MindPages:
    def __init__(self, root: Path, lessons):
        self.root, self.lessons = root, lessons
        raw=(root/MANIFEST).read_bytes()
        require(hashlib.sha256(raw).hexdigest()==MANIFEST_SHA256,'Pinned Gurbani manifest bytes changed')
        self.manifest=json.loads(raw)
        self.units={u['id']:u for u in self.manifest['units']}
        self.chunks={c['id']:c for c in self.manifest['chunks']}
        self.loaded={}
        self.contexts={}
        for key in CONNECTION_IDS:
            require(key in lessons,'Missing comparison lesson '+key)
            self.contexts[key]=self.validate_binding(lessons[key]['gurbani'])
        path=root/'psychology/library/catalog.json'
        self.library=json.loads(path.read_bytes())
        require(self.library['schema']=='glp.psychology.library.v1','Historical library schema')
        books=self.library['books']
        require(len(books)==3 and len({b['id'] for b in books})==3,'Three exact historical editions')
        self.local_books={}
        for book in books:
            require(book['mode'] in ('local-full-text','external-full-text'),'Historical reader mode')
            require(book['companion'] in lessons,'Historical companion exists')
            require(book['readerUrl'].startswith('https://') and book['sourceUrl'].startswith('https://'),'Historical source URLs')
            for field in ('title','summary','readingNote','rightsNotice','accessLabel'):
                require(all(isinstance(book[field].get(lang),str) and book[field][lang].strip() for lang in ('en','pa')),'Bilingual historical field '+field)
            if book['mode']=='local-full-text':
                require(book['id']=='james-varieties-1902','Only the verified James edition is imported')
                require(book['textPath']=='psychology/library/texts/james-1902.json','Closed historical text path')
                raw=(root/book['textPath']).read_bytes()
                require(hashlib.sha256(raw).hexdigest()==book['textSha256'],'Historical text must match its source receipt')
                text=json.loads(raw)
                require(text['schema']=='glp.psychology.library-text.v1' and text['id']==book['id'],'Historical text identity')
                require(text['language']=='en' and len(text['pages'])>400,'Complete English source pagination')
                ids=[p['id'] for p in text['pages']]
                require(len(set(ids))==len(ids),'Unique historical page identifiers')
                require(all(p['text'] is not None and isinstance(p['text'],str) for p in text['pages']),'Source text on each page')
                require(all(t['pageId'] in ids for t in text['toc']),'Every contents link has a source page')
                require(len(text['toc'])==19,'All nineteen source contents entries, including the grouped twenty lectures')
                self.local_books[book['id']]=(book,text)
        require(set(self.local_books)=={'james-varieties-1902'},'One complete local historical edition')

    def load_unit(self, unit_id):
        require(unit_id in self.units,'Unknown Gurbani unit '+unit_id)
        meta=self.units[unit_id]
        chunk=self.chunks[meta['chunkId']]
        if chunk['id'] not in self.loaded:
            path=self.root/Path(MANIFEST).parent/chunk['path']
            raw=path.read_bytes()
            require(len(raw)==chunk['bytes'] and hashlib.sha256(raw).hexdigest()==chunk['sha256'],'Gurbani chunk bytes '+chunk['id'])
            self.loaded[chunk['id']]=json.loads(raw)
        unit=next((u for u in self.loaded[chunk['id']]['units'] if u['id']==unit_id),None)
        require(unit is not None,'Missing Gurbani source unit')
        digest=hashlib.sha256(json.dumps(unit,ensure_ascii=False,separators=(',',':')).encode()).hexdigest()
        require(digest==meta['sha256'],'Gurbani unit fingerprint '+unit_id)
        return unit,meta

    def validate_binding(self, binding):
        require(binding['collectionId']=='sggs' and binding['editionId']==EDITION,'Named Gurbani edition')
        require(binding['manifestPath']==MANIFEST,'Pinned Gurbani manifest path')
        require(binding['manifestSha256']==MANIFEST_SHA256 and binding['manifestBytes']==1116397,'Comparison pins exact manifest')
        units={}
        for context in binding['contextUnits']:
            unit,meta=self.load_unit(context['id'])
            require(context['sha256']==meta['sha256'],'Comparison source fingerprint')
            require(context['id'] not in units,'Unique comparison context units')
            units[context['id']]=unit
        require(units and binding['focusGroups'],'Complete comparison source binding')
        for focus in binding['focusGroups']:
            require(focus['unitId'] in units,'Focus belongs to complete context')
            ids=[line['id'] for line in units[focus['unitId']]['lines']]
            require(focus['lineIds'] and len(set(focus['lineIds']))==len(focus['lineIds']),'Unique selected source rows')
            require(all(key in ids for key in focus['lineIds']),'Selected source rows exist')
            require(focus['lineIds']==[key for key in ids if key in focus['lineIds']],'Source row order preserved')
        url=urlparse(binding['readerHref'])
        query=parse_qs(url.query)
        require(url.path=='../collections/sggs/index.html' and not url.scheme and not url.netloc,'Local full-context reader')
        require(query.get('unit',[''])[0] in units,'Reader targets the bound passage')
        focus_line=query.get('line',[''])[0]
        target=units[query['unit'][0]]
        require(any(line['id']==focus_line and str(line['page'])==query.get('page',[''])[0] for line in target['lines']),'Reader targets exact source row and Ang')
        return units

    def gurbani_panel(self, key, lang):
        if key not in self.contexts: return ''
        binding=self.lessons[key]['gurbani'];units=self.contexts[key]
        out='<section class="gurbani-context" aria-labelledby="gurbani-heading" data-source-edition="'+EDITION+'">'
        out+='<p class="eyebrow">'+tr(lang,'Gurbani · original text','ਗੁਰਬਾਣੀ · ਮੂਲ ਪਾਠ')+'</p><h2 id="gurbani-heading">'+e(binding['locator'][lang])+'</h2>'
        for focus in binding['focusGroups']:
            out+='<p class="gurbani-focus-label quiet-note">'+e(focus['label'][lang])+'</p>'
            out+='<blockquote lang="pa" class="gurbani-lines">'
            for line in units[focus['unitId']]['lines']:
                if line['id'] in focus['lineIds']:
                    out+='<p data-original-line="'+e(line['id'])+'">'+e(line['text'])+'</p>'
            out+='</blockquote>'
        out+='<p class="quiet-note">'+tr(lang,'The text is taken from the library’s named digital edition. The comparison below is an editorial interpretation, not a clinical claim or an authoritative translation.','ਪਾਠ ਲਾਇਬ੍ਰੇਰੀ ਦੇ ਪਛਾਣੇ ਡਿਜੀਟਲ ਸੰਸਕਰਣ ਤੋਂ ਲਿਆ ਹੈ। ਹੇਠਾਂ ਦਿੱਤੀ ਤੁਲਨਾ ਸੰਪਾਦਕੀ ਵਿਆਖਿਆ ਹੈ, ਕਲੀਨਿਕਲ ਦਾਅਵਾ ਜਾਂ ਅਧਿਕਾਰਤ ਅਨੁਵਾਦ ਨਹੀਂ।')+'</p>'
        out+='<details class="source-context"><summary>'+tr(lang,'Read the complete source passage','ਪੂਰਾ ਮੂਲ ਪ੍ਰਸੰਗ ਪੜ੍ਹੋ')+'</summary>'
        for context in binding['contextUnits']:
            out+='<div data-source-unit="'+e(context['id'])+'" data-source-sha256="'+e(context['sha256'])+'"><h3>'+e(context['label'][lang])+'</h3><div lang="pa" class="gurbani-lines">'
            for line in units[context['id']]['lines']:
                out+='<p data-context-line="'+e(line['id'])+'">'+e(line['text'])+'</p>'
            out+='</div></div>'
        out+='</details><p><a href="'+e(binding['readerHref'])+'">'+tr(lang,'Open this passage in the complete Gurbani reader','ਇਹ ਪ੍ਰਸੰਗ ਪੂਰੇ ਗੁਰਬਾਣੀ ਪਾਠਕ ਵਿੱਚ ਖੋਲ੍ਹੋ')+'</a></p></section>'
        return out

    def connections_page(self, lang):
        out='<header class="hero"><p class="eyebrow">'+tr(lang,'Explore a life question','ਜੀਵਨ ਦੇ ਸਵਾਲ ਤੋਂ ਸ਼ੁਰੂ ਕਰੋ')+'</p><h1>'+tr(lang,'Connections, with room for difference','ਫ਼ਰਕ ਕਾਇਮ ਰੱਖ ਕੇ ਸੰਬੰਧ')+'</h1>'
        out+=para(tr(lang,'Take one ordinary human experience and read it through Gurbani, clinical psychology, AA and the authors. Each lesson names the perspective, explains where the comparison helps, and leaves differences visible.','ਇੱਕ ਆਮ ਮਨੁੱਖੀ ਅਨੁਭਵ ਨੂੰ ਗੁਰਬਾਣੀ, ਕਲੀਨਿਕਲ ਮਨੋਵਿਗਿਆਨ, AA ਅਤੇ ਲੇਖਕਾਂ ਦੀਆਂ ਪਹੁੰਚਾਂ ਰਾਹੀਂ ਵੇਖੋ। ਹਰ ਪਾਠ ਪਹੁੰਚ ਦਾ ਨਾਂ ਦੱਸਦਾ ਹੈ, ਤੁਲਨਾ ਦੀ ਮਦਦ ਸਮਝਾਉਂਦਾ ਹੈ ਅਤੇ ਫ਼ਰਕ ਸਪਸ਼ਟ ਰੱਖਦਾ ਹੈ।'))+'</header>'
        out+='<div class="cards connection-cards">'
        for key in CONNECTION_IDS:
            lesson=self.lessons[key]
            out+='<article class="card"><h2>'+link(key,lang,lesson['title'][lang])+'</h2>'+para(lesson['summary'][lang])+'</article>'
        out+='</div><section class="perspective-guide"><h2>'+tr(lang,'How to read a comparison','ਤੁਲਨਾ ਕਿਵੇਂ ਪੜ੍ਹਨੀ ਹੈ')+'</h2><dl>'
        labels=[('Gurbani','ਗੁਰਬਾਣੀ','Read the complete passage in its spiritual and scriptural context.','ਪੂਰੇ ਪ੍ਰਸੰਗ ਨੂੰ ਉਸ ਦੇ ਰੂਹਾਨੀ ਅਤੇ ਗੁਰਬਾਣੀ ਦੇ ਸੰਦਰਭ ਵਿੱਚ ਪੜ੍ਹੋ।'),
                ('Clinical psychology','ਕਲੀਨਿਕਲ ਮਨੋਵਿਗਿਆਨ','Ask which claim, population and outcome the evidence addresses.','ਪੁੱਛੋ ਕਿ ਸਬੂਤ ਕਿਸ ਦਾਅਵੇ, ਲੋਕਾਂ ਦੇ ਸਮੂਹ ਅਤੇ ਨਤੀਜੇ ਬਾਰੇ ਹਨ।'),
                ('AA','AA','Understand the recovery fellowship’s language and practices in their own setting.','ਰਿਕਵਰੀ ਦੀ ਸੰਗਤ ਦੀ ਭਾਸ਼ਾ ਅਤੇ ਅਭਿਆਸ ਨੂੰ ਉਸ ਦੇ ਆਪਣੇ ਸੰਦਰਭ ਵਿੱਚ ਸਮਝੋ।'),
                ('Authors and theories','ਲੇਖਕ ਅਤੇ ਸਿਧਾਂਤ','Treat a named framework as that author’s perspective, with its stated limits.','ਨਾਂ ਦਿੱਤੇ ਢਾਂਚੇ ਨੂੰ ਉਸ ਲੇਖਕ ਦੀ ਪਹੁੰਚ ਅਤੇ ਦੱਸੀਆਂ ਹੱਦਾਂ ਨਾਲ ਪੜ੍ਹੋ।'),
                ('Your reflection','ਤੁਹਾਡਾ ਵਿਚਾਰ','Choose what to explore. An educational prompt is optional and has no score.','ਆਪਣੀ ਮਰਜ਼ੀ ਨਾਲ ਚੁਣੋ ਕਿ ਕੀ ਵੇਖਣਾ ਹੈ। ਸਿੱਖਣ ਵਾਲਾ ਸਵਾਲ ਆਪਣੀ ਚੋਣ ਹੈ ਅਤੇ ਇਸ ਦੇ ਕੋਈ ਅੰਕ ਨਹੀਂ।')]
        for en,pa,en_d,pa_d in labels: out+='<dt>'+tr(lang,en,pa)+'</dt><dd>'+tr(lang,en_d,pa_d)+'</dd>'
        out+='</dl><p>'+link('practice',lang,tr(lang,'Open the private reflection space','ਨਿੱਜੀ ਵਿਚਾਰ-ਲਿਖਤ ਖੋਲ੍ਹੋ'))+'</p></section>'
        return out

    def library_page(self, lang):
        out='<header class="hero"><p class="eyebrow">'+tr(lang,'Read an author','ਲੇਖਕ ਨੂੰ ਪੜ੍ਹੋ')+'</p><h1>'+tr(lang,'Books, ideas and original editions','ਕਿਤਾਬਾਂ, ਵਿਚਾਰ ਅਤੇ ਮੂਲ ਸੰਸਕਰਣ')+'</h1>'
        out+=para(tr(lang,'Read the original companions at three depths, follow a book’s learning path, or open a historical source. Modern companions explain ideas in original language and point you to the books.','ਮੌਲਿਕ ਸਾਥੀ ਪਾਠ ਤਿੰਨ ਪੱਧਰਾਂ ਉੱਤੇ ਪੜ੍ਹੋ, ਕਿਤਾਬ ਦੇ ਅਧਿਐਨ ਰਾਹ ਵਿੱਚ ਜਾਓ ਜਾਂ ਇਤਿਹਾਸਕ ਸਰੋਤ ਖੋਲ੍ਹੋ। ਆਧੁਨਿਕ ਕਿਤਾਬਾਂ ਦੇ ਸਾਥੀ ਪਾਠ ਆਪਣੇ ਸ਼ਬਦਾਂ ਵਿੱਚ ਵਿਚਾਰ ਸਮਝਾਉਂਦੇ ਹਨ ਅਤੇ ਕਿਤਾਬਾਂ ਵੱਲ ਰਾਹ ਦਿੰਦੇ ਹਨ।'))+'</header>'
        paths=[('path-body-keeps-score','The Body Keeps the Score','The Body Keeps the Score'),('path-brene-brown','Brené Brown','ਬ੍ਰੇਨੇ ਬ੍ਰਾਊਨ'),('path-jung','Carl Jung','ਕਾਰਲ ਯੁੰਗ'),('path-therapy-books','Therapy, relationships and meaning','ਥੈਰੇਪੀ, ਰਿਸ਼ਤੇ ਅਤੇ ਅਰਥ')]
        out+='<nav class="path-links" aria-label="'+tr(lang,'Book learning paths','ਕਿਤਾਬਾਂ ਦੇ ਅਧਿਐਨ ਰਾਹ')+'">'+''.join(link(key,lang,tr(lang,en,pa)) for key,en,pa in paths)+'</nav>'
        out+='<section><h2>'+tr(lang,'Historical reading shelf','ਇਤਿਹਾਸਕ ਕਿਤਾਬਾਂ ਦਾ ਭਾਗ')+'</h2><div class="historical-books">'
        for book in self.library['books']:
            out+='<article class="historical-book" id="'+e(book['id'])+'"><p class="eyebrow">'+e(book['author'])+' · '+str(book['edition']['year'])+'</p><h3>'+e(book['title'][lang])+'</h3>'+para(book['summary'][lang])+para(book['readingNote'][lang])
            out+='<div class="action-row">'+link(book['companion'],lang,tr(lang,'Read the companion','ਸਾਥੀ ਪਾਠ ਪੜ੍ਹੋ'),'button-link secondary')
            if book['mode']=='local-full-text': out+=link('library-james',lang,tr(lang,'Open the complete original','ਪੂਰਾ ਮੂਲ ਪਾਠ ਖੋਲ੍ਹੋ'),'button-link')
            else: out+='<a class="button-link" href="'+e(book['readerUrl'])+'" rel="noreferrer">'+e(book['accessLabel'][lang])+'</a>'
            out+='</div><p class="quiet-note">'+e(book['rightsNotice'][lang])+'</p><p class="quiet-note"><a href="'+e(book['sourceUrl'])+'" rel="noreferrer">'+tr(lang,'Edition and source record','ਸੰਸਕਰਣ ਅਤੇ ਸਰੋਤ ਦਾ ਰਿਕਾਰਡ')+'</a></p>'
            out+='<details class="source-context"><summary>'+tr(lang,'Edition and reuse sources','ਸੰਸਕਰਣ ਅਤੇ ਮੁੜ ਵਰਤੋਂ ਦੇ ਸਰੋਤ')+'</summary>'
            for rights in book['rights']:
                out+='<h4>'+e(rights['jurisdiction'])+'</h4>'+para(title(rights['basis'],lang))+'<ul>'
                for url in rights.get('sourceUrls',[]):
                    require(url.startswith('https://'),'Rights source URL')
                    out+='<li><a rel="noreferrer" href="'+e(url)+'">'+e(urlparse(url).netloc)+'</a></li>'
                out+='</ul>'
            out+='</details></article>'
        out+='</div></section><section class="related"><h2>'+tr(lang,'Read the ideas in context','ਵਿਚਾਰਾਂ ਨੂੰ ਸੰਦਰਭ ਵਿੱਚ ਪੜ੍ਹੋ')+'</h2><ul>'
        for key in HISTORY_IDS: out+='<li>'+link(key,lang,self.lessons[key]['title'][lang])+'</li>'
        return out+'</ul></section>'

    def james_page(self, lang):
        book,text=self.local_books['james-varieties-1902']
        out='<div class="reading-layout historical-reader"><header class="hero"><p class="eyebrow">William James · 1902 · '+tr(lang,'Original English text','ਮੂਲ ਅੰਗਰੇਜ਼ੀ ਪਾਠ')+'</p><h1>'+e(book['title'][lang])+'</h1>'+para(book['readingNote'][lang])+'</header>'
        out+='<aside class="editorial">'+para(tr(lang,'This is an historical English edition, reproduced from a digitized source. The Punjabi view translates the navigation and reading context, not the original book. Scanned-text recognition can contain mistakes; compare a doubtful word with the linked scan. Historical language and theories reflect their period.','ਇਹ ਡਿਜੀਟਲ ਸਰੋਤ ਤੋਂ ਲਿਆ ਇਤਿਹਾਸਕ ਅੰਗਰੇਜ਼ੀ ਸੰਸਕਰਣ ਹੈ। ਪੰਜਾਬੀ ਰੂਪ ਵਿੱਚ ਰਸਤੇ ਅਤੇ ਪੜ੍ਹਨ ਦਾ ਸੰਦਰਭ ਪੰਜਾਬੀ ਵਿੱਚ ਹਨ, ਮੂਲ ਕਿਤਾਬ ਦਾ ਅਨੁਵਾਦ ਨਹੀਂ। ਸਕੈਨ ਤੋਂ ਬਣੇ ਲਿਖਤੀ ਪਾਠ ਵਿੱਚ ਗਲਤੀਆਂ ਹੋ ਸਕਦੀਆਂ ਹਨ; ਸ਼ੱਕ ਵਾਲਾ ਸ਼ਬਦ ਜੁੜੇ ਸਕੈਨ ਨਾਲ ਮਿਲਾਓ। ਇਤਿਹਾਸਕ ਭਾਸ਼ਾ ਅਤੇ ਸਿਧਾਂਤ ਆਪਣੇ ਸਮੇਂ ਨੂੰ ਦਰਸਾਉਂਦੇ ਹਨ।'))+para(book['rightsNotice'][lang])+'</aside>'
        out+='<div class="action-row">'+link('history-william-james',lang,tr(lang,'Read the companion','ਸਾਥੀ ਪਾਠ ਪੜ੍ਹੋ'),'button-link secondary')+'<a class="button-link secondary" href="'+e(book['readerUrl'])+'" rel="noreferrer">'+tr(lang,'Compare the original scan','ਮੂਲ ਸਕੈਨ ਨਾਲ ਮਿਲਾਓ')+'</a></div>'
        out+='<nav class="path-contents" id="book-contents" aria-label="'+tr(lang,'Book contents','ਕਿਤਾਬ ਦੀ ਸੂਚੀ')+'"><h2>'+tr(lang,'Choose a lecture or section','ਲੈਕਚਰ ਜਾਂ ਭਾਗ ਚੁਣੋ')+'</h2><ol>'
        for item in text['toc']: out+='<li><a href="#'+e(item['pageId'])+'">'+e(title(item['title'],lang))+'</a></li>'
        out+='</ol></nav><p class="quiet-note">'+tr(lang,'Use your browser’s Find command to search the complete text. Page labels follow the source scan.','ਪੂਰੇ ਪਾਠ ਵਿੱਚ ਲੱਭਣ ਲਈ ਬ੍ਰਾਊਜ਼ਰ ਦਾ Find ਵਰਤੋ। ਪੰਨਿਆਂ ਦੇ ਨਾਂ ਸਰੋਤ ਸਕੈਨ ਅਨੁਸਾਰ ਹਨ।')+'</p><div class="source-book" lang="en">'
        for page in text['pages']:
            label=page.get('printedPage')
            label='Page '+str(label) if label is not None else 'Scan leaf '+str(page['leaf'])
            out+='<section class="source-book-page" id="'+e(page['id'])+'" data-source-leaf="'+str(page['leaf'])+'"><h2>'+e(label)+'</h2><div class="source-transcript">'+e(page['text'])+'</div><a class="book-back" href="#book-contents">Contents</a> · <a class="book-back" rel="noreferrer" href="'+e(book['sourceUrl'].rstrip('/')+'/page/leaf'+str(page['leaf'])+'/mode/1up')+'">Source scan</a></section>'
        out+='</div><p>'+link('library',lang,tr(lang,'Return to the reading shelf','ਕਿਤਾਬਾਂ ਦੇ ਭਾਗ ਵਿੱਚ ਮੁੜੋ'))+'</p></div>'
        return out
