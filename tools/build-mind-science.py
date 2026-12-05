#!/usr/bin/env python3
"""Render connected Mind learning from a closed bilingual curriculum.

The content ledger is educational provenance, not a clinical approval. All
figures and pages work without JavaScript; no reader state is collected.
"""
from __future__ import annotations
import argparse
import hashlib
import html
import json
import re
import subprocess
import sys
from pathlib import Path
from urllib.parse import urlparse
sys.dont_write_bytecode = True
ROOT = Path(__file__).resolve().parents[1]
ROOM = ROOT / 'psychology/learn'
CONTENT = ROOM / 'content'
LANGS = ('en', 'pa')
CSP = "default-src 'none'; script-src 'none'; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-src 'none'"
TOKEN = re.compile(r'\{\{fact:([a-z0-9-]+)\}\}')
LABELS = {'Strong':'ਮਜ਼ਬੂਤ','Moderate':'ਦਰਮਿਆਨਾ','Early':'ਸ਼ੁਰੂਆਤੀ','Insight':'ਵਿਆਖਿਆਤਮਕ ਵਿਚਾਰ','Disputed':'ਬਹਿਸ ਅਧੀਨ'}
ROOM_LINKS = {'breathing': ('../../breathing.html', 'Breathing Room', 'ਸਾਹ ਦਾ ਕਮਰਾ'), 'simran': ('../../simran.html', 'Simran Room', 'ਸਿਮਰਨ ਕਮਰਾ')}

def require(ok, message):
    if not ok: raise ValueError(message)
def esc(s): return html.escape(str(s), quote=True)
def tr(lang, en, pa): return pa if lang == 'pa' else en
def fn(key, lang): return key + ('-pa' if lang == 'pa' else '') + '.html'
def bi(value, name, array=False):
    require(isinstance(value, dict) and set(value) == set(LANGS), name + ': English and Punjabi required')
    if array:
        require(all(isinstance(value[x], list) and value[x] for x in LANGS), name + ': nonempty bilingual arrays')
        require(len(value['en']) == len(value['pa']), name + ': bilingual cardinality')
    en=' '.join(value['en']) if array else value['en']
    pa=' '.join(value['pa']) if array else value['pa']
    require(sorted(TOKEN.findall(en)) == sorted(TOKEN.findall(pa)), name + ': identical bilingual empirical facts')
    pairs=zip(value['en'],value['pa']) if array else [(en,pa)]
    for a,b in pairs:
        if len(a)>120:require(len(b)>=len(a)*.25,name+': Punjabi passage cannot be a token-length stub')
    for lang in LANGS:
        for s in value[lang] if array else [value[lang]]:
            require(isinstance(s, str) and s.strip(), name + ': substantive text')
            require('\ufffd' not in s, name + ': no encoding replacement characters')
            require(not re.search(r'\b(?:TODO|TBD|PLACEHOLDER)\b', s), name + ': no placeholders')
            if lang == 'pa': require(re.search(r'[\u0a00-\u0a7f]', s), name + ': Gurmukhi teaching required')
def validate_reading_locator(value, name):
    if isinstance(value, str):
        require(value.strip(), name + ': nonempty reading locator')
    else:
        bi(value, name)
def reading_locator_html(value, lang):
    if isinstance(value, str):
        return '<p lang="en">'+esc(value)+'</p>'
    return '<p lang="'+lang+'">'+esc(value[lang])+'</p>'
def strings(value):
    if isinstance(value, str): yield value
    elif isinstance(value, list):
        for v in value: yield from strings(v)
    elif isinstance(value, dict):
        for v in value.values(): yield from strings(v)
def verify_number_claims(m):
    # Dates, chapter/Step labels and fictional examples are not effect estimates.
    # The detector is deliberately narrower than a ban on all digits. Semantic
    # source review remains required for spelled-out numbers and causal claims.
    material={'simple':m['simple'],'sections':m['sections'],'claims':m.get('claims',[]),'conversations':m['conversations'],'integration':m['integration']}
    exceptions=m.get('numericLabels',[])
    allowed_kinds={'named-model','reading-locator','anatomy','misconception-label'}
    for e in exceptions:require(e.get('kind') in allowed_kinds and e.get('literal') and e.get('reason'),m['id']+' bounded numeric label explanation')
    patterns=[r'\d+(?:[.,]\d+)?\s*(?:%|percent\b|per cent\b)',r'\b(?:RR|OR|HR|SMD|NNT|CI)\s*[=:]?\s*\d',r'\b\d[\d,]*(?:\.\d+)?\s+(?:participants|patients|respondents|subjects|studies|trials|cohorts|scans|cases)\b']
    for value in strings(material):
        s=TOKEN.sub('',value)
        for e in exceptions:s=s.replace(e['literal'],'')
        for pattern in patterns:require(not re.search(pattern,s,re.I),m['id']+' unregistered empirical numerical claim: '+s[:180])
def english_words(m):
    vals=[p for s in m['sections'] for p in s['paragraphs']['en']]
    vals += [m['caseStudy']['scenario']['en'], *m['caseStudy']['analysis']['en'], m['caseStudy']['transfer']['en'],m['integration']['en']]
    vals += [q[k]['en'] for q in m['checks'] for k in ('question','answer','rationale')]
    vals += [q[k]['en'] for q in m['misunderstandings'] for k in ('claim','response')]
    vals += m['exercise']['instructions']['en']
    return sum(len(re.findall(r"\b[\w’'-]+\b",s)) for s in vals)
def gurmukhi_count(m):
    vals=[p for s in m['sections'] for p in s['paragraphs']['pa']]
    vals += [m['caseStudy']['scenario']['pa'],*m['caseStudy']['analysis']['pa'],m['caseStudy']['transfer']['pa']]
    vals += [m['integration']['pa'],*[q[k]['pa'] for q in m['checks'] for k in ('question','answer','rationale')],*[q[k]['pa'] for q in m['misunderstandings'] for k in ('claim','response')],*m['exercise']['instructions']['pa']]
    return sum(len(re.findall(r'[\u0a00-\u0a7f]',s)) for s in vals)
def read_json(name): return json.loads((CONTENT / name).read_text())
def href(key, lang, external=False):
    if key in MODULES or key in INV['courses'] or key in INV['special'] or key in {'topic-'+t for t in INV['topics']}:
        return fn(key,lang)
    if key in OLD_MODULES: return '../courses/' + fn(key,lang)
    if key in REFERENCE: return '../' + fn(key,lang)
    raise ValueError('Unknown learning destination: '+key)
def anchor(key, lang, label=None):
    if label is None:
        item=MODULES.get(key) or OLD_MODULES.get(key) or REFERENCE.get(key)
        require(item is not None,'No title for learning destination: '+key)
        label=item['title'][lang]
    return '<a href="'+esc(href(key,lang))+'">'+esc(label)+'</a>'
def fact_text(value, lang):
    def sub(m):
        key=m.group(1); require(key in FACTS, 'Unknown fact '+key)
        return '<a class="fact" href="'+fn('evidence',lang)+'#'+esc(key)+'">'+esc(FACTS[key]['display'][lang])+'</a>'
    out=[]; pos=0
    for m in TOKEN.finditer(value):
        out.append(esc(value[pos:m.start()]));out.append(sub(m));pos=m.end()
    out.append(esc(value[pos:]));return ''.join(out)
def paras(values,lang): return ''.join('<p>'+fact_text(v,lang)+'</p>' for v in values)
def items(values,lang): return '<ul>'+''.join('<li>'+fact_text(v,lang)+'</li>' for v in values)+'</ul>'
def source_links(ids,lang):
    if not ids: return '<p class="source-note">'+tr(lang,'Original teaching comparison. The interpretations remain distinct.','ਮੌਲਿਕ ਸਿੱਖਿਆਤਮਕ ਤੁਲਨਾ। ਵਿਆਖਿਆਵਾਂ ਆਪਣੇ ਵੱਖਰੇ ਅਰਥ ਰੱਖਦੀਆਂ ਹਨ।')+'</p>'
    return '<p class="source-note">'+tr(lang,'Evidence and reading: ','ਸਬੂਤ ਅਤੇ ਪੜ੍ਹਤ: ')+' · '.join('<a href="'+fn('sources',lang)+'#'+esc(i)+'"><span lang="en">'+esc(SOURCES[i]['title'])+'</span>'+tr(lang,' — access and limits',' — ਪਹੁੰਚ ਅਤੇ ਹੱਦਾਂ')+'</a>' for i in ids)+'</p>'
def hero(kicker,title,summary,lang):
    return '<header class="learn-hero"><p class="eyebrow">'+esc(kicker)+'</p><h1>'+esc(title)+'</h1><p class="lede">'+fact_text(summary,lang)+'</p></header>'
def shell(key,title,body,lang):
    other='pa' if lang=='en' else 'en'
    return f'''<!doctype html>
<html lang="{lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="{CSP}"><meta name="referrer" content="no-referrer"><meta name="color-scheme" content="dark light"><meta name="description" content="{esc(title)} · {tr(lang,'Connected learning with science, books, clinical reasoning and recovery.','ਵਿਗਿਆਨ, ਕਿਤਾਬਾਂ, ਕਲੀਨਿਕਲ ਵਿਚਾਰ ਅਤੇ ਸਿਹਤਯਾਬੀ ਨਾਲ ਜੁੜਿਆ ਅਧਿਐਨ।')}"><title>{esc(title)} · ਮਨ · The Mind</title><link rel="stylesheet" href="../room.css"><link rel="stylesheet" href="../courses/course.css"><link rel="stylesheet" href="learn.css"></head><body class="course-page learn-page"><a class="skip" href="#main">{tr(lang,'Skip to learning','ਸਿੱਧਾ ਪਾਠ ਵੱਲ ਜਾਓ')}</a><header class="topbar"><div class="shell"><a class="brand" href="../{fn('index',lang)}">ਮਨ · The Mind<small>{tr(lang,'Connected learning','ਜੁੜਿਆ ਅਧਿਐਨ')}</small></a><nav class="top-actions" aria-label="{tr(lang,'Learning navigation','ਅਧਿਐਨ ਦੇ ਰਸਤੇ')}"><a href="{fn('index',lang)}">{tr(lang,'Explore topics','ਵਿਸ਼ੇ ਵੇਖੋ')}</a><a href="{fn('books',lang)}">{tr(lang,'Books','ਕਿਤਾਬਾਂ')}</a><a href="{fn('help',lang)}">{tr(lang,'Finding help','ਮਦਦ ਲੱਭੋ')}</a><a lang="{other}" hreflang="{other}" href="{fn(key,other)}">{'ਪੰਜਾਬੀ' if other=='pa' else 'English'}</a></nav></div></header><main class="shell learn-main" id="main">{body}</main><footer class="footer"><div class="shell"><nav aria-label="{tr(lang,'Learning references','ਅਧਿਐਨ ਦੇ ਹਵਾਲੇ')}"><a href="{fn('coverage',lang)}">{tr(lang,'Learning map','ਅਧਿਐਨ ਦਾ ਨਕਸ਼ਾ')}</a><a href="{fn('evidence',lang)}">{tr(lang,'Study findings in context','ਸੰਦਰਭ ਵਿੱਚ ਖੋਜ ਦੇ ਨਤੀਜੇ')}</a><a href="{fn('sources',lang)}">{tr(lang,'Sources and access','ਸਰੋਤ ਅਤੇ ਪਹੁੰਚ')}</a><a href="{fn('glossary',lang)}">{tr(lang,'Glossary','ਸ਼ਬਦਾਵਲੀ')}</a></nav><p>{tr(lang,'Original educational companions · AI-assisted draft. Clinical and fluent Punjabi review remain pending. No accounts, personal records, scoring or progress tracking.','ਮੌਲਿਕ ਸਿੱਖਿਆਤਮਕ ਸਾਥੀ ਪਾਠ · AI ਦੀ ਮਦਦ ਨਾਲ ਬਣਿਆ ਖਰੜਾ। ਕਲੀਨਿਕਲ ਅਤੇ ਸੁਭਾਵਿਕ ਪੰਜਾਬੀ ਦੀ ਸਮੀਖਿਆ ਬਾਕੀ ਹੈ। ਕੋਈ ਖਾਤਾ, ਨਿੱਜੀ ਰਿਕਾਰਡ, ਅੰਕ ਜਾਂ ਤਰੱਕੀ ਦੀ ਨਿਗਰਾਨੀ ਨਹੀਂ।')}</p></div></footer></body></html>
'''
def module_cards(keys,lang,numbered=False):
    tag='ol' if numbered else 'ul'
    return '<'+tag+' class="study-route">'+''.join('<li>'+anchor(k,lang)+'<p>'+fact_text((MODULES.get(k) or OLD_MODULES.get(k) or REFERENCE.get(k)).get('summary',{}).get(lang,''),lang)+'</p></li>' for k in keys)+'</'+tag+'>'
def conversations(m,lang):
    out='<section id="conversation" class="conversation"><p class="eyebrow">'+tr(lang,'Put the perspectives in conversation','ਨਜ਼ਰੀਆਂ ਵਿਚਕਾਰ ਗੱਲਬਾਤ')+'</p><h2>'+tr(lang,'What agrees, what differs, and what follows','ਕੀ ਮਿਲਦਾ ਹੈ, ਕੀ ਵੱਖ ਹੈ ਅਤੇ ਅੱਗੇ ਕੀ')+'</h2><div class="lens-grid">'
    for c in m['conversations']:
        out+='<article><h3>'+esc(c['lens'][lang])+'</h3><p>'+fact_text(c['claim'][lang],lang)+'</p><p><strong>'+tr(lang,'Evidence and comparison: ','ਸਬੂਤ ਅਤੇ ਤੁਲਨਾ: ')+'</strong>'+fact_text(c['evidence'][lang],lang)+'</p><p><strong>'+tr(lang,'Keep this distinction: ','ਇਹ ਫ਼ਰਕ ਕਾਇਮ ਰੱਖੋ: ')+'</strong>'+fact_text(c['limit'][lang],lang)+'</p>'+source_links(c['sourceIds'],lang)
        if c['links']:out+='<ul>'+''.join('<li>'+anchor(k,lang)+'</li>' for k in c['links'])+'</ul>'
        out+='</article>'
    return out+'</div></section>'
def figure_block(fig,lang):
    svg=figure_svg(fig,lang)
    out='<figure class="learning-figure" id="figure-'+fig['id']+'"><div class="diagram-scroll" tabindex="0" role="group" aria-label="'+esc(fig['title'][lang])+'">'+svg+'</div><figcaption><strong>'+esc(fig['title'][lang])+'</strong> '+esc(fig['description'][lang])+'</figcaption>'
    out+='<div class="figure-explainers">'
    for node in fig['nodes']:
        out+='<details><summary>'+esc(node['label'][lang])+'</summary><p>'+esc(node['explanation'][lang])+'</p></details>'
    out+='</div><p class="source-note">'+tr(lang,'Original schematic. Position and line length are explanatory, not measurements of a person. Open each label for its meaning.','ਮੌਲਿਕ ਸਮਝਾਉਣ ਵਾਲਾ ਚਿੱਤਰ। ਥਾਂ ਅਤੇ ਲਕੀਰ ਦੀ ਲੰਬਾਈ ਕਿਸੇ ਵਿਅਕਤੀ ਦਾ ਮਾਪ ਨਹੀਂ। ਹਰ ਲੇਬਲ ਖੋਲ੍ਹ ਕੇ ਅਰਥ ਪੜ੍ਹੋ।')+'</p></figure>'
    return out
# Draft learning modules registered in tools/learning-modules.json link into
# these lessons. Each lesson they link to lists those idea pages in return, so
# the library reads both ways. Read from the modules' own content files; the
# --check run fails if a module changes its links and the lessons are not rebuilt.
LEARNING_BACKLINKS={}
def load_learning_backlinks():
    LEARNING_BACKLINKS.clear()
    manifest=json.loads((ROOT/'tools/learning-modules.json').read_text())
    for entry in manifest['modules']:
        room=entry['room'];c=ROOT/room/'content'
        ideas=json.loads((c/'ideas.json').read_text());hub=ideas['hub']
        label=hub.get('eyebrow') or ('Stress room · '+hub['title'])
        order={i['id']:n for n,i in enumerate(ideas['ideas'])};titles={i['id']:i['title'] for i in ideas['ideas']}
        exts={e['id']:e for e in json.loads((c/'externals.json').read_text())['externals']}
        for link in json.loads((c/'links.json').read_text())['links']:
            ext=exts.get(link.get('to'))
            if not ext or link['from'] not in titles:continue
            page=(ROOT/room/ext['href'].partition('#')[0]).resolve()
            if page.parent!=ROOM.resolve() or not page.name.endswith('.html'):continue
            key=page.name[:-5]
            if key=='help':continue
            href='../'+room.split('/',1)[1]+'/'+link['from']+'.html'
            require((ROOT/room/(link['from']+'.html')).is_file(),'Backlinked idea page exists: '+href)
            item=(manifest['modules'].index(entry),order[link['from']],href,titles[link['from']],label)
            LEARNING_BACKLINKS.setdefault(key,[])
            if item not in LEARNING_BACKLINKS[key]:LEARNING_BACKLINKS[key].append(item)
    for key in LEARNING_BACKLINKS:LEARNING_BACKLINKS[key].sort()
def learning_backlinks(key,lang):
    items=LEARNING_BACKLINKS.get(key)
    if not items:return ''
    out='<section id="thoughtology-links"><h2>'+tr(lang,'Go further: idea pages that build on this lesson','ਅੱਗੇ ਵਧੋ: ਇਸ ਪਾਠ ਉੱਤੇ ਬਣੇ ਵਿਚਾਰ-ਪੰਨੇ')+'</h2><p class="source-note">'+tr(lang,'Short idea pages from the Thoughtology modules and the Stress room. AI-assisted drafts; independent review is pending.','ਥੌਟੋਲੋਜੀ ਮਾਡਿਊਲਾਂ ਅਤੇ ਤਣਾਅ ਵਾਲੇ ਕਮਰੇ ਦੇ ਛੋਟੇ ਵਿਚਾਰ-ਪੰਨੇ, ਅੰਗਰੇਜ਼ੀ ਵਿੱਚ। AI ਦੀ ਮਦਦ ਨਾਲ ਬਣੇ ਖਰੜੇ; ਸੁਤੰਤਰ ਸਮੀਖਿਆ ਬਾਕੀ ਹੈ।')+'</p><ul class="study-route">'
    for _,_,href,title,label in items:
        out+='<li><a lang="en" href="'+esc(href)+'">'+esc(title)+'</a><p lang="en">'+esc(label)+'</p></li>'
    return out+'</ul></section>'
def module_page(c,m,lang):
    out=hero(c['title'][lang],m['title'][lang],m['summary'][lang],lang)
    out+='<nav class="depth-nav" aria-label="'+tr(lang,'Choose a depth','ਡੂੰਘਾਈ ਚੁਣੋ')+'"><a href="#read">'+tr(lang,'Read','ਪੜ੍ਹੋ')+'</a><a href="#understand">'+tr(lang,'Understand','ਸਮਝੋ')+'</a><a href="#deep-study">'+tr(lang,'Deep study','ਡੂੰਘਾ ਅਧਿਐਨ')+'</a><a href="#conversation">'+tr(lang,'Connect the perspectives','ਨਜ਼ਰੀਏ ਜੋੜੋ')+'</a></nav>'
    out+='<section id="read" class="read-layer"><h2>'+tr(lang,'The idea in everyday language','ਰੋਜ਼ਾਨਾ ਬੋਲੀ ਵਿੱਚ ਵਿਚਾਰ')+'</h2>'+paras(m['simple'][lang],lang)+'</section>'
    if m.get('careFlags'):
        out+='<aside class="urgent-help" aria-labelledby="care-considerations"><h2 id="care-considerations">'+tr(lang,'When assessment or prompt help matters','ਜਦੋਂ ਮੁਲਾਂਕਣ ਜਾਂ ਤੁਰੰਤ ਮਦਦ ਮਹੱਤਵਪੂਰਨ ਹੈ')+'</h2>'+items([x[lang] for x in m['careFlags']],lang)+'<p><a href="'+fn('help',lang)+'#urgent-help">'+tr(lang,'Find urgent support','ਤੁਰੰਤ ਸਹਾਰਾ ਲੱਭੋ')+'</a></p></aside>'
    out+='<section class="objectives"><h2>'+tr(lang,'What you will learn','ਤੁਸੀਂ ਕੀ ਸਿੱਖੋਗੇ')+'</h2>'+items(m['objectives'][lang],lang)+'</section>'
    if m['prerequisites']:out+='<aside class="prerequisites"><h2>'+tr(lang,'Useful preparation','ਲਾਭਕਾਰੀ ਤਿਆਰੀ')+'</h2>'+module_cards(m['prerequisites'],lang)+'</aside>'
    out+='<nav class="lesson-contents" aria-label="'+tr(lang,'In this lesson','ਇਸ ਪਾਠ ਵਿੱਚ')+'"><h2>'+tr(lang,'Follow the question','ਸਵਾਲ ਦੇ ਨਾਲ ਚੱਲੋ')+'</h2><ol>'+''.join('<li><a href="#'+s['id']+'">'+esc(s['title'][lang])+'</a></li>' for s in m['sections'])+'</ol></nav><div id="understand" class="teaching-body">'
    deep=False
    for i,s in enumerate(m['sections']):
        if not deep and (s.get('level')=='study' or i==max(2,len(m['sections'])//2)):
            out+='<h2 id="deep-study" class="depth-heading">'+tr(lang,'Deep study: examine the explanation','ਡੂੰਘਾ ਅਧਿਐਨ: ਵਿਆਖਿਆ ਪਰਖੋ')+'</h2>';deep=True
        out+='<section id="'+s['id']+'"><h2>'+esc(s['title'][lang])+'</h2>'+paras(s['paragraphs'][lang],lang)+source_links(s['sourceIds'],lang)+'</section>'
    if not deep:out+='<h2 id="deep-study">'+tr(lang,'Deep study','ਡੂੰਘਾ ਅਧਿਐਨ')+'</h2>'
    out+='</div>'
    for fig in FIGURES:
        if m['id'] in fig['modules']:out+=figure_block(fig,lang)
    if m.get('claims'):
        out+='<section class="claim-cards"><h2>'+tr(lang,'How strongly can we say this?','ਇਹ ਗੱਲ ਕਿੰਨੇ ਭਰੋਸੇ ਨਾਲ ਕਹੀ ਜਾ ਸਕਦੀ ਹੈ?')+'</h2><p>'+tr(lang,'These editorial labels describe individual claims. They are separate from any formal certainty rating reported by a study.','ਇਹ ਸੰਪਾਦਕੀ ਲੇਬਲ ਖ਼ਾਸ ਦਾਅਵਿਆਂ ਲਈ ਹਨ। ਇਹ ਕਿਸੇ ਅਧਿਐਨ ਦੇ ਰਸਮੀ ਸਬੂਤ-ਦਰਜੇ ਤੋਂ ਵੱਖ ਹਨ।')+'</p>'
        for cl in m['claims']:
            out+='<article><span class="tag">'+esc(cl['label'] if lang=='en' else LABELS[cl['label']])+'</span><p>'+fact_text(cl['text'][lang],lang)+'</p><p>'+fact_text(cl['limit'][lang],lang)+'</p>'+source_links(cl['sourceIds'],lang)+'</article>'
        out+='</section>'
    out+=conversations(m,lang)
    case=m['caseStudy'];out+='<section id="worked-case" class="worked-case"><p class="eyebrow">'+tr(lang,'Fictional worked case','ਕਲਪਿਤ ਸਮਝਾਇਆ ਉਦਾਹਰਨ')+'</p><h2>'+esc(case['title'][lang])+'</h2><p>'+fact_text(case['scenario'][lang],lang)+'</p>'+paras(case['analysis'][lang],lang)+'<p class="transfer">'+fact_text(case['transfer'][lang],lang)+'</p></section>'
    out+='<section id="misreadings"><h2>'+tr(lang,'Common misunderstandings','ਆਮ ਗ਼ਲਤਫ਼ਹਿਮੀਆਂ')+'</h2>'
    for q in m['misunderstandings']:out+='<details><summary>'+esc(q['claim'][lang])+'</summary><p>'+fact_text(q['response'][lang],lang)+'</p></details>'
    out+='</section><section id="practice"><h2>'+esc(m['exercise']['title'][lang])+'</h2>'+items(m['exercise']['instructions'][lang],lang)+'<p class="limits">'+fact_text(m['exercise']['limits'][lang],lang)+'</p></section>'
    out+='<section id="reasoning-checks"><h2>'+tr(lang,'Check your understanding','ਆਪਣੀ ਸਮਝ ਪਰਖੋ')+'</h2><p>'+tr(lang,'Think through the question, then open the explanation. There is no score or saved response.','ਸਵਾਲ ਉੱਤੇ ਵਿਚਾਰ ਕਰੋ, ਫਿਰ ਵਿਆਖਿਆ ਖੋਲ੍ਹੋ। ਕੋਈ ਅੰਕ ਜਾਂ ਸੰਭਾਲਿਆ ਜਵਾਬ ਨਹੀਂ।')+'</p>'
    for q in m['checks']:out+='<details><summary>'+esc(q['question'][lang])+'</summary><p><strong>'+tr(lang,'Answer: ','ਜਵਾਬ: ')+'</strong>'+fact_text(q['answer'][lang],lang)+'</p><p>'+fact_text(q['rationale'][lang],lang)+'</p></details>'
    out+='</section><section id="put-together"><h2>'+tr(lang,'Put the learning together','ਸਿੱਖਿਆ ਨੂੰ ਇਕੱਠਾ ਸਮਝੋ')+'</h2><p>'+fact_text(m['integration'][lang],lang)+'</p></section><section id="readings"><h2>'+tr(lang,'Read alongside this lesson','ਇਸ ਪਾਠ ਦੇ ਨਾਲ ਪੜ੍ਹੋ')+'</h2><ol>'
    for r in m['readings']:
        out+='<li><a href="'+fn('sources',lang)+'#'+esc(r['source'])+'"><span lang="en">'+esc(SOURCES[r['source']]['title'])+'</span></a>'+reading_locator_html(r['locator'],lang)+'<p>'+fact_text(r['purpose'][lang],lang)+'</p></li>'
    out+='</ol>'+items(m['furtherStudy'][lang],lang)+'</section><section id="continue-learning"><h2>'+tr(lang,'Follow the connections','ਸੰਬੰਧਾਂ ਨਾਲ ਅੱਗੇ ਵਧੋ')+'</h2><div class="topic-chips">'+''.join('<a href="'+fn('topic-'+t,lang)+'">'+esc(TOPICS[t]['title'][lang])+'</a>' for t in m['topicIds'])+'</div>'
    if m.get('relatedModules'):out+=module_cards(m['relatedModules'],lang)
    if m.get('roomLinks'):
        out+='<h3>'+tr(lang,'Optional practice rooms','ਚੋਣਵੇਂ ਅਭਿਆਸ ਕਮਰੇ')+'</h3><ul>'
        for key in m['roomLinks']:
            url,en,pa=ROOM_LINKS[key]
            out+='<li><a href="'+url+'">'+esc(tr(lang,en,pa))+'</a></li>'
        out+='</ul>'
    return out+'</section>'+learning_backlinks(m['id'],lang)
def topic_page(t,lang):
    out=hero(tr(lang,'One question, several perspectives','ਇੱਕ ਸਵਾਲ, ਕਈ ਨਜ਼ਰੀਏ'),t['title'][lang],t['question'][lang],lang)+paras(t['introduction'][lang],lang)
    out+='<section class="topic-dialogue"><h2>'+tr(lang,'Read the ideas together','ਵਿਚਾਰਾਂ ਨੂੰ ਇਕੱਠੇ ਪੜ੍ਹੋ')+'</h2><div class="lens-grid">'
    for row in t['lenses']:
        out+='<article><h3>'+esc(row['name'][lang])+'</h3><p>'+esc(row['point'][lang])+'</p><p class="limits">'+esc(row['difference'][lang])+'</p></article>'
    out+='</div></section><section><h2>'+tr(lang,'A connected study route','ਜੁੜਿਆ ਅਧਿਐਨ-ਰਾਹ')+'</h2>'+module_cards(t['route'],lang,True)+'</section>'
    connected=[m['id'] for m in MODULES.values() if t['id'] in m['topicIds'] and m['id'] not in t['route']]
    if connected:out+='<section><h2>'+tr(lang,'Explore the question further','ਸਵਾਲ ਨੂੰ ਹੋਰ ਡੂੰਘਾਈ ਨਾਲ ਵੇਖੋ')+'</h2>'+module_cards(connected,lang)+'</section>'
    if t.get('referenceLessons'):out+='<section><h2>'+tr(lang,'Quick references and earlier connections','ਸੰਖੇਪ ਹਵਾਲੇ ਅਤੇ ਪਹਿਲੇ ਸੰਬੰਧ')+'</h2>'+module_cards(t['referenceLessons'],lang)+'</section>'
    return out+learning_backlinks('topic-'+t['id'],lang)
def index_page(lang):
    out=hero(tr(lang,'Science · books · care · recovery','ਵਿਗਿਆਨ · ਕਿਤਾਬਾਂ · ਸੰਭਾਲ · ਸਿਹਤਯਾਬੀ'),tr(lang,'Understand the mind in context','ਮਨ ਨੂੰ ਸੰਦਰਭ ਵਿੱਚ ਸਮਝੋ'),tr(lang,'Start with a human question. Follow it through the science, influential books, clinical reasoning and recovery practice.','ਮਨੁੱਖੀ ਸਵਾਲ ਤੋਂ ਸ਼ੁਰੂ ਕਰੋ। ਵਿਗਿਆਨ, ਪ੍ਰਭਾਵਸ਼ਾਲੀ ਕਿਤਾਬਾਂ, ਕਲੀਨਿਕਲ ਵਿਚਾਰ ਅਤੇ ਸਿਹਤਯਾਬੀ ਦੇ ਅਭਿਆਸ ਨਾਲ ਅੱਗੇ ਵਧੋ।'),lang)
    out+='<div class="topic-grid">'+''.join('<article><h2><a href="'+fn('topic-'+t['id'],lang)+'">'+esc(t['title'][lang])+'</a></h2><p>'+esc(t['question'][lang])+'</p></article>' for t in TOPICS.values())+'</div>'
    out+='<section><h2>'+tr(lang,'Study a complete path','ਪੂਰਾ ਅਧਿਐਨ-ਰਾਹ ਚੁਣੋ')+'</h2><div class="course-cards">'
    for c in COURSES:out+='<article><p class="eyebrow">'+str(len(c['modules']))+' '+tr(lang,'LESSONS','ਪਾਠ')+'</p><h3><a href="'+fn(c['id'],lang)+'">'+esc(c['title'][lang])+'</a></h3><p>'+esc(c['summary'][lang])+'</p></article>'
    out+='</div></section><section><h2>'+tr(lang,'The foundation already in the room','ਕਮਰੇ ਦੇ ਮੌਜੂਦਾ ਆਧਾਰ')+'</h2><div class="course-cards">'
    for c in OLD_COURSES:out+='<article><h3><a href="../courses/'+fn(c['id'],lang)+'">'+esc(c['title'][lang])+'</a></h3><p>'+esc(c['summary'][lang])+'</p></article>'
    out+='</div><p>'+tr(lang,'The AA path includes every core chapter through printed page 164, each Step, the Traditions, Concepts, and a Joe and Charlie listening guide. The book path already includes sustained study of The Body Keeps the Score, Brené Brown and Carl Jung.','AA ਦੇ ਰਾਹ ਵਿੱਚ ਛਪੇ ਪੰਨਾ 164 ਤੱਕ ਦੇ ਸਾਰੇ ਮੁੱਖ ਅਧਿਆਇ, ਹਰ ਕਦਮ, ਪਰੰਪਰਾਵਾਂ, ਧਾਰਨਾਵਾਂ ਅਤੇ ਜੋਅ ਤੇ ਚਾਰਲੀ ਦੀ ਸੁਣਨ-ਗਾਈਡ ਹਨ। ਕਿਤਾਬਾਂ ਦੇ ਰਾਹ ਵਿੱਚ The Body Keeps the Score, ਬ੍ਰੇਨੇ ਬਰਾਊਨ ਅਤੇ ਕਾਰਲ ਯੁੰਗ ਦਾ ਵਿਸਥਾਰ ਵਾਲਾ ਅਧਿਐਨ ਪਹਿਲਾਂ ਹੀ ਹੈ।')+'</p></section>'
    return out
def course_page(c,lang):
    out=hero(tr(lang,'A sustained learning path','ਵਿਸਥਾਰ ਵਾਲਾ ਅਧਿਐਨ-ਰਾਹ'),c['title'][lang],c['summary'][lang],lang)+paras(c['orientation'][lang],lang)
    return out+'<section><h2>'+tr(lang,'Learning sequence','ਸਿੱਖਣ ਦਾ ਕ੍ਰਮ')+'</h2>'+module_cards([m['id'] for m in c['modules']],lang,True)+'</section>'
def books_page(lang):
    out=hero(tr(lang,'Read, compare, question','ਪੜ੍ਹੋ, ਤੁਲਨਾ ਕਰੋ, ਸਵਾਲ ਪੁੱਛੋ'),tr(lang,'Books in conversation','ਕਿਤਾਬਾਂ ਵਿਚਕਾਰ ਗੱਲਬਾਤ'),tr(lang,'Substantial original companions, scientific context, reading assignments and explicit access limits. Choose a book or follow its ideas into a shared topic.','ਵਿਸਥਾਰ ਵਾਲੇ ਮੌਲਿਕ ਸਾਥੀ ਪਾਠ, ਵਿਗਿਆਨਕ ਸੰਦਰਭ, ਦਿੱਤੀ ਪੜ੍ਹਤ ਅਤੇ ਪਹੁੰਚ ਦੀਆਂ ਸਪਸ਼ਟ ਹੱਦਾਂ। ਕਿਤਾਬ ਚੁਣੋ ਜਾਂ ਉਸ ਦੇ ਵਿਚਾਰਾਂ ਨਾਲ ਸਾਂਝੇ ਵਿਸ਼ੇ ਵੱਲ ਵਧੋ।'),lang)
    out+='<p>'+tr(lang,'The original books remain the primary reading. A companion covers concepts and critical questions; it does not reproduce the complete copyrighted text, its stories, or licensed worksheets. Source records distinguish a full text from a catalog, contents page or authorized excerpt.','ਮੂਲ ਕਿਤਾਬਾਂ ਮੁੱਢਲੀ ਪੜ੍ਹਤ ਹਨ। ਸਾਥੀ ਪਾਠ ਸੰਕਲਪ ਅਤੇ ਪਰਖ ਦੇ ਸਵਾਲ ਸਮਝਾਉਂਦਾ ਹੈ; ਪੂਰੀ ਕਾਪੀਰਾਈਟ ਵਾਲੀ ਕਿਤਾਬ, ਕਹਾਣੀਆਂ ਜਾਂ ਲਾਇਸੈਂਸ ਵਾਲੀਆਂ ਵਰਕਸ਼ੀਟਾਂ ਦੁਹਰਾਉਂਦਾ ਨਹੀਂ। ਸਰੋਤ ਰਿਕਾਰਡ ਪੂਰੇ ਪਾਠ ਨੂੰ ਕੈਟਾਲਾਗ, ਵਿਸ਼ਾ-ਸੂਚੀ ਜਾਂ ਅਧਿਕਾਰਤ ਅੰਸ਼ ਤੋਂ ਵੱਖ ਕਰਦੇ ਹਨ।')+'</p><div class="book-grid">'
    formats={'book':('Book','ਕਿਤਾਬ'),'historical-book':('Historical book','ਇਤਿਹਾਸਕ ਕਿਤਾਬ'),'official-recovery-book':('Official AA book','AA ਦੀ ਅਧਿਕਾਰਤ ਕਿਤਾਬ'),'official-recovery-text':('Official AA text collection','AA ਦੇ ਅਧਿਕਾਰਤ ਪਾਠਾਂ ਦਾ ਸੰਗ੍ਰਹਿ'),'audio-series':('Audio study series','ਆਡੀਓ ਅਧਿਐਨ ਲੜੀ')}
    for b in BOOKS:
        label=formats[b.get('format','book')]
        out+='<article id="'+esc(b['id'])+'"><p class="eyebrow">'+tr(lang,*label)+'</p><p lang="en">'+esc(b['author'])+'</p><h2 lang="en">'+esc(b['title'])+'</h2><p>'+esc(b['coverageNote'][lang])+'</p>'+module_cards(b['modules'],lang)+'<details><summary>'+tr(lang,'Edition, source and coverage limits','ਸੰਸਕਰਣ, ਸਰੋਤ ਅਤੇ ਦਾਇਰੇ ਦੀਆਂ ਹੱਦਾਂ')+'</summary><p lang="en">'+esc(b['edition'])+'</p><p>'+esc(b['accessLimit'][lang])+'</p><p><a href="'+esc(b['officialUrl'])+'" rel="noreferrer">'+tr(lang,'Source: ','ਸਰੋਤ: ')+esc(b['title'])+'</a></p>'
        if b.get('readerUrl') and b['readerUrl']!=b['officialUrl']:
            out+='<p><a href="'+esc(b['readerUrl'])+'" rel="noreferrer">'+tr(lang,'Open this reading edition','ਪੜ੍ਹਨ ਲਈ ਇਹ ਸੰਸਕਰਣ ਖੋਲ੍ਹੋ')+'</a></p>'
        if b.get('legacyPath'):
            relative='../'+b['legacyPath'].removeprefix('psychology/')
            if lang=='pa':relative=relative.removesuffix('.html')+'-pa.html'
            out+='<p><a href="'+esc(relative)+'">'+tr(lang,'Read the existing room companion','ਕਮਰੇ ਦਾ ਮੌਜੂਦਾ ਸਾਥੀ ਪਾਠ ਪੜ੍ਹੋ')+'</a></p>'
        out+='</details></article>'
    return out+'</div>'
def evidence_page(lang):
    out=hero(tr(lang,'A finding needs its context','ਨਤੀਜੇ ਨੂੰ ਸੰਦਰਭ ਚਾਹੀਦਾ ਹੈ'),tr(lang,'Study findings and their limits','ਅਧਿਐਨ ਦੇ ਨਤੀਜੇ ਅਤੇ ਉਨ੍ਹਾਂ ਦੀਆਂ ਹੱਦਾਂ'),tr(lang,'Every linked numerical finding has a named population, method, outcome and source. Return links take you to the lessons where it is explained.','ਹਰ ਲਿੰਕ ਕੀਤੇ ਅੰਕੜੇ ਨਾਲ ਆਬਾਦੀ, ਵਿਧੀ, ਨਤੀਜਾ ਅਤੇ ਸਰੋਤ ਹਨ। ਵਾਪਸੀ ਦੇ ਲਿੰਕ ਉਸ ਦੀ ਵਿਆਖਿਆ ਵਾਲੇ ਪਾਠ ਤੱਕ ਲੈ ਜਾਂਦੇ ਹਨ।'),lang)
    out+='<section><h2>'+tr(lang,'Read the labels correctly','ਲੇਬਲ ਠੀਕ ਤਰ੍ਹਾਂ ਪੜ੍ਹੋ')+'</h2><dl>'
    definitions=[('Strong','Several appropriate sources support this specific claim; generalization still has limits.','ਕਈ ਢੁਕਵੇਂ ਸਰੋਤ ਇਸ ਖ਼ਾਸ ਦਾਅਵੇ ਨੂੰ ਸਹਾਰਾ ਦਿੰਦੇ ਹਨ; ਲਾਗੂ ਕਰਨ ਦੀਆਂ ਹੱਦਾਂ ਫਿਰ ਵੀ ਹਨ।'),('Moderate','Useful evidence with meaningful limitations or variation.','ਲਾਭਕਾਰੀ ਸਬੂਤ, ਨਾਲ ਮਹੱਤਵਪੂਰਨ ਹੱਦਾਂ ਜਾਂ ਫ਼ਰਕ।'),('Early','Promising or preliminary evidence that needs further testing.','ਉਮੀਦ ਵਾਲੇ ਜਾਂ ਸ਼ੁਰੂਆਤੀ ਸਬੂਤ ਜਿਨ੍ਹਾਂ ਦੀ ਹੋਰ ਜਾਂਚ ਚਾਹੀਦੀ ਹੈ।'),('Insight','An interpretive, philosophical or practice framework, not an experimentally established mechanism.','ਵਿਆਖਿਆਤਮਕ, ਦਾਰਸ਼ਨਿਕ ਜਾਂ ਅਭਿਆਸ ਦੀ ਪਹੁੰਚ; ਪ੍ਰਯੋਗ ਨਾਲ ਸਥਾਪਿਤ ਕਾਰਨ-ਵਿਧੀ ਨਹੀਂ।'),('Disputed','Substantive disagreement about the claim, measurement or explanation.','ਦਾਅਵੇ, ਮਾਪ ਜਾਂ ਵਿਆਖਿਆ ਬਾਰੇ ਮਹੱਤਵਪੂਰਨ ਅਸਹਿਮਤੀ।')]
    for label,en,pa in definitions:out+='<dt>'+esc(label if lang=='en' else LABELS[label])+'</dt><dd>'+tr(lang,en,pa)+'</dd>'
    out+='</dl><p>'+tr(lang,'These are editorial teaching labels. A study’s formal GRADE rating is reported separately for its exact outcome. A book or person never receives a single scientific score.','ਇਹ ਸੰਪਾਦਕੀ ਸਿੱਖਿਆਤਮਕ ਲੇਬਲ ਹਨ। ਅਧਿਐਨ ਦਾ ਰਸਮੀ GRADE ਦਰਜਾ ਉਸ ਦੇ ਖ਼ਾਸ ਨਤੀਜੇ ਲਈ ਵੱਖ ਦਿੱਤਾ ਜਾਂਦਾ ਹੈ। ਕਿਤਾਬ ਜਾਂ ਵਿਅਕਤੀ ਨੂੰ ਇੱਕੋ ਵਿਗਿਆਨਕ ਅੰਕ ਨਹੀਂ ਮਿਲਦਾ।')+'</p></section>'
    for f in FACTS.values():
        out+='<article class="fact-record" id="'+esc(f['id'])+'"><h2>'+esc(f['display'][lang])+'</h2><dl>'
        for k,en,pa in [('estimand','What was estimated','ਕੀ ਅੰਦਾਜ਼ਾ ਲਗਾਇਆ ਗਿਆ'),('population','Who was studied','ਕਿਨ੍ਹਾਂ ਦਾ ਅਧਿਐਨ ਹੋਇਆ'),('method','How it was studied','ਅਧਿਐਨ ਕਿਵੇਂ ਹੋਇਆ'),('locator','Exact source location','ਸਰੋਤ ਵਿੱਚ ਸਹੀ ਥਾਂ'),('certainty','Certainty and scope','ਭਰੋਸਾ ਅਤੇ ਦਾਇਰਾ'),('limitations','Limits on interpretation','ਵਿਆਖਿਆ ਦੀਆਂ ਹੱਦਾਂ')]:
            v=f[k];out+='<dt>'+tr(lang,en,pa)+'</dt><dd'+(' lang="en"' if isinstance(v,str) else '')+'>'+esc(v if isinstance(v,str) else v[lang])+'</dd>'
        out+='</dl>'+source_links([f['sourceId']],lang)
        used=[m['id'] for m in MODULES.values() if '{{fact:'+f['id']+'}}' in json.dumps(m,ensure_ascii=False)]
        if used:out+='<h3>'+tr(lang,'Where this finding is taught','ਇਹ ਨਤੀਜਾ ਕਿੱਥੇ ਸਮਝਾਇਆ ਗਿਆ ਹੈ')+'</h3>'+module_cards(used,lang)
        out+='</article>'
    return out
def sources_page(lang):
    out=hero(tr(lang,'A source is not an endorsement','ਸਰੋਤ ਦਾ ਅਰਥ ਪੂਰੀ ਹਮਾਇਤ ਨਹੀਂ'),tr(lang,'Sources and what was inspected','ਸਰੋਤ ਅਤੇ ਕੀ ਵੇਖਿਆ ਗਿਆ'),tr(lang,'Research reports, clinical guidelines and author frameworks answer different questions. These records state the actual material used and the limits of access.','ਖੋਜ ਰਿਪੋਰਟਾਂ, ਕਲੀਨਿਕਲ ਮਾਰਗਦਰਸ਼ਨ ਅਤੇ ਲੇਖਕਾਂ ਦੀਆਂ ਪਹੁੰਚਾਂ ਵੱਖਰੇ ਸਵਾਲਾਂ ਦੇ ਜਵਾਬ ਦਿੰਦੀਆਂ ਹਨ। ਇਹ ਰਿਕਾਰਡ ਵਰਤੀ ਅਸਲ ਸਮੱਗਰੀ ਅਤੇ ਪਹੁੰਚ ਦੀਆਂ ਹੱਦਾਂ ਦੱਸਦੇ ਹਨ।'),lang)+'<ol class="source-list">'
    for s in SOURCES.values():out+='<li id="'+esc(s['id'])+'"><a lang="en" rel="noreferrer" href="'+esc(s['url'])+'">'+esc(s['title'])+'</a><p class="tag" lang="en">'+esc(s['kind'])+'</p><p lang="en"><strong>Access inspected: </strong>'+esc(s['access'])+'</p><p lang="en"><strong>Supports and limits: </strong>'+esc(s['supports'])+'</p></li>'
    return out+'</ol>'
def glossary_page(lang):
    out=hero(tr(lang,'Keep the meanings clear','ਅਰਥ ਸਪਸ਼ਟ ਰੱਖੋ'),tr(lang,'A connected glossary','ਜੁੜੀ ਸ਼ਬਦਾਵਲੀ'),tr(lang,'Definitions point back to full lessons. Similar words may mean different things in physiology, psychology, AA and a particular author’s work.','ਪਰਿਭਾਸ਼ਾਵਾਂ ਪੂਰੇ ਪਾਠਾਂ ਨਾਲ ਜੁੜੀਆਂ ਹਨ। ਇੱਕੋ ਵਰਗੇ ਸ਼ਬਦ ਸਰੀਰ-ਵਿਗਿਆਨ, ਮਨੋਵਿਗਿਆਨ, AA ਅਤੇ ਕਿਸੇ ਲੇਖਕ ਦੀ ਲਿਖਤ ਵਿੱਚ ਵੱਖਰੇ ਅਰਥ ਰੱਖ ਸਕਦੇ ਹਨ।'),lang)+'<dl class="glossary">'
    for g in GLOSSARY:out+='<dt id="'+esc(g['id'])+'">'+esc(g['term'][lang])+'</dt><dd>'+esc(g['definition'][lang])+' '+anchor(g['module'],lang,tr(lang,'Study ','ਅਧਿਐਨ: ')+g['term'][lang])+'</dd>'
    return out+'</dl><p><a href="../'+fn('glossary',lang)+'">'+tr(lang,'Open the earlier Mind Room glossary','ਮਨ ਕਮਰੇ ਦੀ ਪਹਿਲੀ ਸ਼ਬਦਾਵਲੀ ਖੋਲ੍ਹੋ')+'</a></p>'
def regional_help(lang):
    # Help by region: contacts checked against official pages on 5 December 2026 (Thoughtology lane,
    # founder-authorised update). One declared section; the urgent-help and child-safety sections stay as they are.
    def row(label_en, label_pa, body):
        return '<li><strong>'+tr(lang,label_en,label_pa)+'</strong> '+body+'</li>'
    def tel(number, shown=None):
        return '<a href="tel:'+number.replace('-','')+'">'+(shown or number)+'</a>'
    en = lambda s: '<span lang="en">'+s+'</span>'
    both = lambda number, shown=None: (tel(number, shown)+' ਉੱਤੇ ਫ਼ੋਨ ਕਰੋ ਜਾਂ ਸੁਨੇਹਾ ਭੇਜੋ') if lang == 'pa' else ('call or text '+tel(number, shown))
    text_to = lambda word, number: ('ਜਾਂ '+word+' ਲਿਖ ਕੇ <a href="sms:'+number+'">'+number+'</a> ਉੱਤੇ ਸੁਨੇਹਾ ਭੇਜੋ') if lang == 'pa' else ('or text '+word+' to <a href="sms:'+number+'">'+number+'</a>')
    call = lambda number, shown=None: (tel(number, shown)+' ਉੱਤੇ ਫ਼ੋਨ ਕਰੋ') if lang == 'pa' else ('call '+tel(number, shown))
    out='<section id="help-by-region" class="urgent-help"><h2>'+tr(lang,'Find help where you are','ਜਿੱਥੇ ਤੁਸੀਂ ਹੋ, ਉੱਥੇ ਮਦਦ ਲੱਭੋ')+'</h2>'
    out+='<p>'+tr(lang,'If someone\'s life is in danger, call your local emergency number first. The contacts below were checked against official pages on 5 December 2026 and are labelled by country; they do not work across borders.','ਜੇ ਕਿਸੇ ਦੀ ਜਾਨ ਖ਼ਤਰੇ ਵਿੱਚ ਹੈ, ਪਹਿਲਾਂ ਆਪਣੇ ਇਲਾਕੇ ਦੇ ਐਮਰਜੈਂਸੀ ਨੰਬਰ ਉੱਤੇ ਫ਼ੋਨ ਕਰੋ। ਹੇਠਾਂ ਦਿੱਤੇ ਸੰਪਰਕ 5 ਦਸੰਬਰ 2026 ਨੂੰ ਅਧਿਕਾਰਤ ਪੰਨਿਆਂ ਨਾਲ ਜਾਂਚੇ ਗਏ ਹਨ ਅਤੇ ਦੇਸ਼ ਅਨੁਸਾਰ ਲਿਖੇ ਗਏ ਹਨ; ਇਹ ਦੂਜੇ ਦੇਸ਼ਾਂ ਵਿੱਚ ਕੰਮ ਨਹੀਂ ਕਰਦੇ।')+'</p>'
    out+='<p>'+tr(lang,'Choose where you are:','ਆਪਣਾ ਦੇਸ਼ ਚੁਣੋ:')+' <a href="#help-us">'+tr(lang,'United States','ਸੰਯੁਕਤ ਰਾਜ ਅਮਰੀਕਾ')+'</a> · <a href="#help-canada">'+tr(lang,'Canada','ਕੈਨੇਡਾ')+'</a> · <a href="#help-uk">'+tr(lang,'United Kingdom','ਯੂਨਾਈਟਿਡ ਕਿੰਗਡਮ')+'</a> · <a href="#help-india">'+tr(lang,'India','ਭਾਰਤ')+'</a> · <a href="#help-elsewhere">'+tr(lang,'Another country','ਕੋਈ ਹੋਰ ਦੇਸ਼')+'</a></p>'
    # United States
    out+='<h3 id="help-us">'+tr(lang,'United States','ਸੰਯੁਕਤ ਰਾਜ ਅਮਰੀਕਾ')+'</h3><ul>'
    out+=row('Emergency:','ਐਮਰਜੈਂਸੀ:',tel('911'))
    out+=row('Suicide and crisis:','ਖ਼ੁਦਕੁਸ਼ੀ ਦੇ ਵਿਚਾਰ ਅਤੇ ਸੰਕਟ:',en('988 Suicide &amp; Crisis Lifeline')+': '+both('988')+', '+tr(lang,'or chat at','ਜਾਂ ਇੱਥੇ ਗੱਲ ਕਰੋ:')+' <a href="https://988lifeline.org/chat/" rel="noreferrer">988lifeline.org/chat</a>. '+tr(lang,'Free and confidential at any hour, for suicidal thoughts, emotional distress, or mental health, alcohol or drug concerns.','ਦਿਨ-ਰਾਤ, ਮੁਫ਼ਤ ਅਤੇ ਗੁਪਤ; ਖ਼ੁਦਕੁਸ਼ੀ ਦੇ ਵਿਚਾਰਾਂ, ਭਾਵਨਾਤਮਕ ਪਰੇਸ਼ਾਨੀ, ਜਾਂ ਮਾਨਸਿਕ ਸਿਹਤ, ਸ਼ਰਾਬ ਜਾਂ ਨਸ਼ੇ ਦੀਆਂ ਚਿੰਤਾਵਾਂ ਲਈ।'))
    out+=row('Overdose:','ਵੱਧ ਖ਼ੁਰਾਕ (ਓਵਰਡੋਜ਼):',tr(lang,'Call','ਹੁਣੇ')+' '+tel('911')+' '+tr(lang,'now. Signs include: cannot be woken; slow, shallow or no breathing; choking, gurgling or snoring sounds; blue or grey lips or nails; very small pupils. If you have naloxone, give it straight away following the pack; if breathing has not come back after 2 to 3 minutes, give another dose as the pack directs. Never delay the call, rescue breaths or CPR to give naloxone or to wait for it to work. If the person is breathing, lay them on their side and stay with them until help arrives.','ਉੱਤੇ ਫ਼ੋਨ ਕਰੋ। ਨਿਸ਼ਾਨੀਆਂ: ਜਗਾਇਆ ਨਹੀਂ ਜਾ ਸਕਦਾ; ਸਾਹ ਹੌਲੀ, ਹਲਕਾ ਜਾਂ ਬੰਦ; ਘੁਟਣ, ਗੜਗੜਾਹਟ ਜਾਂ ਘੁਰਾੜਿਆਂ ਵਰਗੀਆਂ ਆਵਾਜ਼ਾਂ; ਨੀਲੇ ਜਾਂ ਸਲੇਟੀ ਬੁੱਲ੍ਹ ਜਾਂ ਨਹੁੰ; ਅੱਖਾਂ ਦੀਆਂ ਬਹੁਤ ਛੋਟੀਆਂ ਪੁਤਲੀਆਂ। ਜੇ ਤੁਹਾਡੇ ਕੋਲ ਨੈਲੋਕਸੋਨ ਹੈ, ਪੈਕ ਦੀਆਂ ਹਦਾਇਤਾਂ ਮੁਤਾਬਕ ਤੁਰੰਤ ਦਿਓ; ਜੇ 2 ਤੋਂ 3 ਮਿੰਟ ਬਾਅਦ ਸਾਹ ਵਾਪਸ ਨਾ ਆਵੇ, ਪੈਕ ਦੀਆਂ ਹਦਾਇਤਾਂ ਮੁਤਾਬਕ ਹੋਰ ਖ਼ੁਰਾਕ ਦਿਓ। ਨੈਲੋਕਸੋਨ ਦੇਣ ਜਾਂ ਉਸ ਦੇ ਅਸਰ ਦੀ ਉਡੀਕ ਕਰਨ ਲਈ ਫ਼ੋਨ, ਬਚਾਅ ਸਾਹ ਜਾਂ CPR ਵਿੱਚ ਕਦੇ ਦੇਰ ਨਾ ਕਰੋ। ਜੇ ਵਿਅਕਤੀ ਸਾਹ ਲੈ ਰਿਹਾ ਹੈ, ਉਸ ਨੂੰ ਇੱਕ ਪਾਸੇ ਲਿਟਾਓ ਅਤੇ ਮਦਦ ਆਉਣ ਤੱਕ ਨਾਲ ਰਹੋ।')+' '+en('Poison Help')+', '+tel('1-800-222-1222')+', '+tr(lang,'answers questions about poisoning at any hour in over 100 languages; for someone who cannot be woken or is not breathing, call 911 instead.','ਦਿਨ-ਰਾਤ, 100 ਤੋਂ ਵੱਧ ਭਾਸ਼ਾਵਾਂ ਵਿੱਚ ਜ਼ਹਿਰ ਬਾਰੇ ਸਵਾਲਾਂ ਦੇ ਜਵਾਬ ਦਿੰਦੀ ਹੈ; ਜੇ ਕੋਈ ਜਾਗ ਨਹੀਂ ਰਿਹਾ ਜਾਂ ਸਾਹ ਨਹੀਂ ਲੈ ਰਿਹਾ, ਇਸ ਦੀ ਥਾਂ 911 ਉੱਤੇ ਫ਼ੋਨ ਕਰੋ।'))
    out+=row('Dangerous withdrawal:','ਖ਼ਤਰਨਾਕ ਨਸ਼ਾ-ਛੱਡਣ ਲੱਛਣ:',tr(lang,'After heavy, regular drinking, or for people taking benzodiazepines, stopping suddenly can cause dangerous withdrawal, including seizures. Get a medical assessment before stopping. For seizures, severe confusion or hallucinations, call 911.','ਲਗਾਤਾਰ ਭਾਰੀ ਸ਼ਰਾਬ ਪੀਣ ਤੋਂ ਬਾਅਦ, ਜਾਂ ਬੈਂਜ਼ੋਡਾਇਆਜ਼ੇਪੀਨ ਦਵਾਈਆਂ ਲੈਣ ਵਾਲਿਆਂ ਲਈ, ਅਚਾਨਕ ਛੱਡਣ ਨਾਲ ਦੌਰਿਆਂ ਸਮੇਤ ਖ਼ਤਰਨਾਕ ਲੱਛਣ ਹੋ ਸਕਦੇ ਹਨ। ਛੱਡਣ ਤੋਂ ਪਹਿਲਾਂ ਡਾਕਟਰੀ ਜਾਂਚ ਕਰਵਾਓ। ਦੌਰੇ, ਬਹੁਤ ਜ਼ਿਆਦਾ ਉਲਝਣ, ਜਾਂ ਜੋ ਨਹੀਂ ਹੈ ਉਹ ਦਿਸਣ ਜਾਂ ਸੁਣਨ ਲੱਗੇ ਤਾਂ 911 ਉੱਤੇ ਫ਼ੋਨ ਕਰੋ।'))
    out+=row('Substance-use treatment:','ਨਸ਼ੇ ਦਾ ਇਲਾਜ:',en('SAMHSA National Helpline')+': '+call('1-800-662-4357')+' ('+en('TTY')+' '+tel('1-800-487-4889')+'), '+tr(lang,'free and confidential at any hour, in English and Spanish, for treatment referral and information; it does not provide counselling. You can also text your ZIP code to 435748.','ਦਿਨ-ਰਾਤ, ਮੁਫ਼ਤ ਅਤੇ ਗੁਪਤ, ਅੰਗਰੇਜ਼ੀ ਅਤੇ ਸਪੇਨੀ ਵਿੱਚ; ਇਹ ਇਲਾਜ ਲਈ ਹਵਾਲੇ ਅਤੇ ਜਾਣਕਾਰੀ ਦਿੰਦੀ ਹੈ, ਸਲਾਹ-ਮਸ਼ਵਰਾ (ਕਾਊਂਸਲਿੰਗ) ਨਹੀਂ। ਤੁਸੀਂ ਆਪਣਾ ZIP ਕੋਡ 435748 ਉੱਤੇ ਸੁਨੇਹੇ ਵਿੱਚ ਵੀ ਭੇਜ ਸਕਦੇ ਹੋ।'))
    out+=row('Domestic violence:','ਘਰੇਲੂ ਹਿੰਸਾ:',en('National Domestic Violence Hotline')+': '+call('1-800-799-7233')+' '+text_to('START','88788')+', '+tr(lang,'at any hour; message and data rates may apply. If you are in immediate danger, call 911.','ਦਿਨ-ਰਾਤ; ਸੁਨੇਹਿਆਂ ਉੱਤੇ ਸੁਨੇਹੇ ਅਤੇ ਡਾਟਾ ਦੇ ਖ਼ਰਚੇ ਲੱਗ ਸਕਦੇ ਹਨ। ਜੇ ਤੁਸੀਂ ਤੁਰੰਤ ਖ਼ਤਰੇ ਵਿੱਚ ਹੋ, 911 ਉੱਤੇ ਫ਼ੋਨ ਕਰੋ।'))
    out+=row('Child safety:','ਬੱਚੇ ਦੀ ਸੁਰੱਖਿਆ:','<a href="#child-safety">'+tr(lang,'Keeping a child safe, below','ਹੇਠਾਂ: ਬੱਚੇ ਦੀ ਸੁਰੱਖਿਆ')+'</a>')
    out+='</ul>'
    # Canada
    out+='<h3 id="help-canada">'+tr(lang,'Canada','ਕੈਨੇਡਾ')+'</h3><ul>'
    out+=row('Emergency:','ਐਮਰਜੈਂਸੀ:',tel('911')+'. '+tr(lang,'Also call 911 for an overdose or dangerous withdrawal, or if you or a child are in immediate danger.','ਓਵਰਡੋਜ਼, ਖ਼ਤਰਨਾਕ ਨਸ਼ਾ-ਛੱਡਣ ਲੱਛਣਾਂ, ਜਾਂ ਜੇ ਤੁਸੀਂ ਜਾਂ ਕੋਈ ਬੱਚਾ ਤੁਰੰਤ ਖ਼ਤਰੇ ਵਿੱਚ ਹੋ, ਤਾਂ ਵੀ 911 ਉੱਤੇ ਫ਼ੋਨ ਕਰੋ।'))
    out+=row('Suicide and crisis:','ਖ਼ੁਦਕੁਸ਼ੀ ਦੇ ਵਿਚਾਰ ਅਤੇ ਸੰਕਟ:',en('9-8-8 Suicide Crisis Helpline')+': '+both('988','9-8-8')+', '+tr(lang,'free, at any hour, in English and French.','ਮੁਫ਼ਤ, ਦਿਨ-ਰਾਤ, ਅੰਗਰੇਜ਼ੀ ਅਤੇ ਫ਼ਰਾਂਸੀਸੀ ਵਿੱਚ।'))
    out+=row('Children and young people:','ਬੱਚੇ ਅਤੇ ਨੌਜਵਾਨ:',en('Kids Help Phone')+': '+call('1-800-668-6868')+' '+text_to('CONNECT','686868')+', '+tr(lang,'at any hour.','ਦਿਨ-ਰਾਤ।'))
    out+=row('Indigenous Peoples:','ਮੂਲਵਾਸੀ ਲੋਕ:',en('Hope for Wellness Helpline')+': '+tel('1-855-242-3310')+', '+tr(lang,'at any hour.','ਦਿਨ-ਰਾਤ।'))
    out+=row('Finding local services:','ਨੇੜਲੀਆਂ ਸੇਵਾਵਾਂ ਲੱਭਣਾ:',tr(lang,'call','ਜ਼ਿਆਦਾਤਰ ਕੈਨੇਡਾ ਵਿੱਚ')+' '+tel('211')+' '+tr(lang,'in most parts of Canada. Canadian substance-use treatment, domestic violence and child-protection lines have not yet been checked for this page, so none are listed.','ਉੱਤੇ ਫ਼ੋਨ ਕਰੋ। ਇਸ ਪੰਨੇ ਲਈ ਕੈਨੇਡਾ ਦੀਆਂ ਨਸ਼ਾ-ਇਲਾਜ, ਘਰੇਲੂ ਹਿੰਸਾ ਅਤੇ ਬਾਲ-ਸੁਰੱਖਿਆ ਲਾਈਨਾਂ ਅਜੇ ਜਾਂਚੀਆਂ ਨਹੀਂ ਗਈਆਂ, ਇਸ ਲਈ ਕੋਈ ਨਹੀਂ ਦਿੱਤੀ ਗਈ।'))
    out+='</ul>'
    # United Kingdom
    out+='<h3 id="help-uk">'+tr(lang,'United Kingdom','ਯੂਨਾਈਟਿਡ ਕਿੰਗਡਮ')+'</h3><ul>'
    out+=row('Emergency:','ਐਮਰਜੈਂਸੀ:',tel('999')+' '+tr(lang,'or go to A&amp;E if someone\'s life is at risk, for example after serious self-injury or an overdose, or if you cannot keep yourself or someone else safe. Also call 999 for dangerous withdrawal or if a child is in immediate danger.','ਜਾਂ ਹਸਪਤਾਲ ਦੇ ਐਮਰਜੈਂਸੀ ਵਿਭਾਗ (A&amp;E) ਜਾਓ, ਜੇ ਕਿਸੇ ਦੀ ਜਾਨ ਖ਼ਤਰੇ ਵਿੱਚ ਹੈ, ਜਿਵੇਂ ਗੰਭੀਰ ਸੱਟ ਜਾਂ ਓਵਰਡੋਜ਼ ਤੋਂ ਬਾਅਦ, ਜਾਂ ਜੇ ਤੁਸੀਂ ਆਪਣੇ ਆਪ ਨੂੰ ਜਾਂ ਕਿਸੇ ਹੋਰ ਨੂੰ ਸੁਰੱਖਿਅਤ ਨਹੀਂ ਰੱਖ ਸਕਦੇ। ਖ਼ਤਰਨਾਕ ਨਸ਼ਾ-ਛੱਡਣ ਲੱਛਣਾਂ ਜਾਂ ਬੱਚੇ ਦੇ ਤੁਰੰਤ ਖ਼ਤਰੇ ਵਿੱਚ ਹੋਣ ਉੱਤੇ ਵੀ 999 ਉੱਤੇ ਫ਼ੋਨ ਕਰੋ।'))
    out+=row('Urgent mental health help (England):','ਤੁਰੰਤ ਮਾਨਸਿਕ ਸਿਹਤ ਮਦਦ (ਇੰਗਲੈਂਡ):',en('NHS 111')+': '+call('111')+' '+tr(lang,'and choose the mental health option, or use 111 online.','ਅਤੇ ਮਾਨਸਿਕ ਸਿਹਤ ਵਾਲਾ ਵਿਕਲਪ ਚੁਣੋ, ਜਾਂ 111 ਔਨਲਾਈਨ ਵਰਤੋ।'))
    out+=row('Someone to talk to:','ਗੱਲ ਕਰਨ ਲਈ:',en('Samaritans')+': '+tel('116123','116 123')+', '+tr(lang,'confidential support from trained volunteers about anything troubling you.','ਸਿਖਲਾਈ ਪ੍ਰਾਪਤ ਵਲੰਟੀਅਰਾਂ ਵੱਲੋਂ ਕਿਸੇ ਵੀ ਪਰੇਸ਼ਾਨੀ ਬਾਰੇ ਗੁਪਤ ਸਹਾਰਾ।'))
    out+=row('Not yet listed:','ਅਜੇ ਦਰਜ ਨਹੀਂ:',tr(lang,'UK substance-use treatment, domestic abuse and child-protection lines, and services specific to Scotland, Wales and Northern Ireland, have not yet been checked for this page.','ਇਸ ਪੰਨੇ ਲਈ ਯੂਕੇ ਦੀਆਂ ਨਸ਼ਾ-ਇਲਾਜ, ਘਰੇਲੂ ਦੁਰਵਿਹਾਰ ਅਤੇ ਬਾਲ-ਸੁਰੱਖਿਆ ਲਾਈਨਾਂ, ਅਤੇ ਸਕਾਟਲੈਂਡ, ਵੇਲਜ਼ ਅਤੇ ਉੱਤਰੀ ਆਇਰਲੈਂਡ ਦੀਆਂ ਖ਼ਾਸ ਸੇਵਾਵਾਂ ਅਜੇ ਜਾਂਚੀਆਂ ਨਹੀਂ ਗਈਆਂ।'))
    out+='</ul>'
    # India
    out+='<h3 id="help-india">'+tr(lang,'India','ਭਾਰਤ')+'</h3><ul>'
    out+=row('Emergency:','ਐਮਰਜੈਂਸੀ:',tel('112')+', '+tr(lang,'the single national emergency number for police, fire, ambulance and other emergencies. Also call 112 for an overdose, dangerous withdrawal, or if a woman or child is in immediate danger.','ਪੁਲਿਸ, ਅੱਗ, ਐਂਬੂਲੈਂਸ ਅਤੇ ਹੋਰ ਐਮਰਜੈਂਸੀਆਂ ਲਈ ਇੱਕੋ ਰਾਸ਼ਟਰੀ ਐਮਰਜੈਂਸੀ ਨੰਬਰ। ਓਵਰਡੋਜ਼, ਖ਼ਤਰਨਾਕ ਨਸ਼ਾ-ਛੱਡਣ ਲੱਛਣਾਂ, ਜਾਂ ਕਿਸੇ ਔਰਤ ਜਾਂ ਬੱਚੇ ਦੇ ਤੁਰੰਤ ਖ਼ਤਰੇ ਵਿੱਚ ਹੋਣ ਉੱਤੇ ਵੀ 112 ਉੱਤੇ ਫ਼ੋਨ ਕਰੋ।'))
    out+=row('Mental health support:','ਮਾਨਸਿਕ ਸਿਹਤ ਸਹਾਰਾ:',en('Tele MANAS')+', '+tr(lang,'the national tele-mental health helpline:','ਰਾਸ਼ਟਰੀ ਟੈਲੀ-ਮਾਨਸਿਕ ਸਿਹਤ ਹੈਲਪਲਾਈਨ:')+' '+tel('14416')+' '+tr(lang,'or','ਜਾਂ')+' '+tel('1-800-891-4416')+', '+tr(lang,'toll-free, at any hour, in several Indian languages.','ਟੋਲ-ਫ਼੍ਰੀ, ਦਿਨ-ਰਾਤ, ਕਈ ਭਾਰਤੀ ਭਾਸ਼ਾਵਾਂ ਵਿੱਚ।'))
    out+=row('Not yet listed:','ਅਜੇ ਦਰਜ ਨਹੀਂ:',tr(lang,'Indian substance-use treatment, domestic violence and child-protection lines have not yet been checked for this page.','ਇਸ ਪੰਨੇ ਲਈ ਭਾਰਤ ਦੀਆਂ ਨਸ਼ਾ-ਇਲਾਜ, ਘਰੇਲੂ ਹਿੰਸਾ ਅਤੇ ਬਾਲ-ਸੁਰੱਖਿਆ ਲਾਈਨਾਂ ਅਜੇ ਜਾਂਚੀਆਂ ਨਹੀਂ ਗਈਆਂ।'))
    out+='</ul>'
    # Elsewhere
    out+='<h3 id="help-elsewhere">'+tr(lang,'Another country','ਕੋਈ ਹੋਰ ਦੇਸ਼')+'</h3>'
    out+='<p>'+tr(lang,'Call your local emergency number for any danger to life, including an overdose or dangerous withdrawal, and contact local health services for crisis and treatment support. Contacts for other countries have not yet been checked for this page, so none are listed; the numbers above do not work elsewhere.','ਜਾਨ ਨੂੰ ਕਿਸੇ ਵੀ ਖ਼ਤਰੇ ਲਈ, ਓਵਰਡੋਜ਼ ਜਾਂ ਖ਼ਤਰਨਾਕ ਨਸ਼ਾ-ਛੱਡਣ ਲੱਛਣਾਂ ਸਮੇਤ, ਆਪਣੇ ਇਲਾਕੇ ਦੇ ਐਮਰਜੈਂਸੀ ਨੰਬਰ ਉੱਤੇ ਫ਼ੋਨ ਕਰੋ, ਅਤੇ ਸੰਕਟ ਤੇ ਇਲਾਜ ਲਈ ਸਥਾਨਕ ਸਿਹਤ ਸੇਵਾਵਾਂ ਨਾਲ ਸੰਪਰਕ ਕਰੋ। ਇਸ ਪੰਨੇ ਲਈ ਹੋਰ ਦੇਸ਼ਾਂ ਦੇ ਸੰਪਰਕ ਅਜੇ ਜਾਂਚੇ ਨਹੀਂ ਗਏ, ਇਸ ਲਈ ਕੋਈ ਨਹੀਂ ਦਿੱਤਾ ਗਿਆ; ਉੱਪਰ ਦਿੱਤੇ ਨੰਬਰ ਹੋਰ ਥਾਵਾਂ ਉੱਤੇ ਕੰਮ ਨਹੀਂ ਕਰਦੇ।')+'</p>'
    out+='<p class="source-note">'+tr(lang,'The guidance on this page opens without a connection; the outside websites need one. Contacts checked on 5 December 2026 against:','ਇਸ ਪੰਨੇ ਦੀ ਸੇਧ ਇੰਟਰਨੈੱਟ ਤੋਂ ਬਿਨਾਂ ਵੀ ਖੁੱਲ੍ਹਦੀ ਹੈ; ਬਾਹਰਲੀਆਂ ਵੈੱਬਸਾਈਟਾਂ ਲਈ ਕਨੈਕਸ਼ਨ ਚਾਹੀਦਾ ਹੈ। ਸੰਪਰਕ 5 ਦਸੰਬਰ 2026 ਨੂੰ ਇਨ੍ਹਾਂ ਨਾਲ ਜਾਂਚੇ ਗਏ:')+' '
    links=[('https://www.cdc.gov/stop-overdose/response/index.html','CDC: responding to an overdose'),
           ('https://988lifeline.org/','988 Suicide &amp; Crisis Lifeline'),
           ('https://www.samhsa.gov/find-help/helplines/national-helpline','SAMHSA National Helpline'),
           ('https://www.thehotline.org/','National Domestic Violence Hotline'),
           ('https://poisonhelp.hrsa.gov/','HRSA Poison Help'),
           ('https://crtc.gc.ca/eng/phone/988.htm','CRTC: 9-8-8 in Canada'),
           ('https://988.ca/','9-8-8 Suicide Crisis Helpline'),
           ('https://mentalhealthcommission.ca/catalyst/988-launches-in-canada/','Mental Health Commission of Canada'),
           ('https://www.nhs.uk/nhs-services/mental-health-services/get-urgent-help-for-mental-health','NHS: get urgent help for mental health'),
           ('https://112.gov.in/about','Emergency Response Support System 112'),
           ('https://pib.gov.in/PressReleasePage.aspx?PRID=2022057','Ministry of Health and Family Welfare: Tele MANAS')]
    out+=' · '.join('<a href="'+u+'" rel="noreferrer">'+en(t)+'</a>' for u,t in links)
    out+='. '+tr(lang,'The overdose and withdrawal steps match the recovery module\'s lessons, which cite the CDC, the American Heart Association, NIAAA and the FDA.','ਓਵਰਡੋਜ਼ ਅਤੇ ਨਸ਼ਾ-ਛੱਡਣ ਬਾਰੇ ਕਦਮ ਸਿਹਤਯਾਬੀ ਮੋਡੀਊਲ ਦੇ ਪਾਠਾਂ ਨਾਲ ਮੇਲ ਖਾਂਦੇ ਹਨ, ਜੋ CDC, American Heart Association, NIAAA ਅਤੇ FDA ਦਾ ਹਵਾਲਾ ਦਿੰਦੇ ਹਨ।')+'</p></section>'
    return out
def help_page(lang):
    out=hero(tr(lang,'Support alongside learning','ਸਿੱਖਣ ਦੇ ਨਾਲ ਸਹਾਰਾ'),tr(lang,'Finding the right help','ਢੁਕਵੀਂ ਮਦਦ ਲੱਭੋ'),tr(lang,'Learning can help you ask better questions. Immediate danger, serious physical symptoms and rapidly changing mental state need real-time care.','ਸਿੱਖਣ ਨਾਲ ਚੰਗੇ ਸਵਾਲ ਪੁੱਛਣ ਵਿੱਚ ਮਦਦ ਮਿਲਦੀ ਹੈ। ਤੁਰੰਤ ਖ਼ਤਰੇ, ਗੰਭੀਰ ਸਰੀਰਕ ਲੱਛਣਾਂ ਅਤੇ ਤੇਜ਼ੀ ਨਾਲ ਬਦਲਦੀ ਮਾਨਸਿਕ ਹਾਲਤ ਲਈ ਉਸੇ ਵੇਲੇ ਸੰਭਾਲ ਚਾਹੀਦੀ ਹੈ।'),lang)
    out+='<section id="urgent-help" class="urgent-help"><h2>'+tr(lang,'When help is urgent','ਜਦੋਂ ਮਦਦ ਤੁਰੰਤ ਚਾਹੀਦੀ ਹੈ')+'</h2><p>'+tr(lang,'If someone may act on thoughts of suicide, cannot stay safe, has taken an overdose, is severely confused, or has dangerous withdrawal symptoms, contact local emergency services or go to the nearest emergency department. Stay with a trusted person when possible. Alcohol or sedative withdrawal can require medical care; a self-help practice is not a detoxification plan.','ਜੇ ਕੋਈ ਖ਼ੁਦਕੁਸ਼ੀ ਦੇ ਵਿਚਾਰਾਂ ਉੱਤੇ ਅਮਲ ਕਰ ਸਕਦਾ ਹੈ, ਸੁਰੱਖਿਅਤ ਨਹੀਂ ਰਹਿ ਸਕਦਾ, ਵੱਧ ਦਵਾਈ ਲੈ ਲਈ ਹੈ, ਬਹੁਤ ਉਲਝਣ ਵਿੱਚ ਹੈ ਜਾਂ ਨਸ਼ਾ ਛੱਡਣ ਦੇ ਖ਼ਤਰਨਾਕ ਲੱਛਣ ਹਨ, ਸਥਾਨਕ ਐਮਰਜੈਂਸੀ ਸੇਵਾ ਜਾਂ ਨੇੜਲੇ ਐਮਰਜੈਂਸੀ ਵਿਭਾਗ ਨਾਲ ਸੰਪਰਕ ਕਰੋ। ਹੋ ਸਕੇ ਤਾਂ ਭਰੋਸੇਯੋਗ ਵਿਅਕਤੀ ਨਾਲ ਰਹੋ। ਸ਼ਰਾਬ ਜਾਂ ਸ਼ਾਂਤ ਕਰਨ ਵਾਲੀਆਂ ਦਵਾਈਆਂ ਛੱਡਣ ਵੇਲੇ ਡਾਕਟਰੀ ਸੰਭਾਲ ਲੋੜੀਂਦੀ ਹੋ ਸਕਦੀ ਹੈ; ਸਵੈ-ਸਹਾਇਤਾ ਅਭਿਆਸ ਨਸ਼ਾ ਉਤਾਰਨ ਦੀ ਯੋਜਨਾ ਨਹੀਂ।')+'</p><h3>'+tr(lang,'United States and territories','ਸੰਯੁਕਤ ਰਾਜ ਅਮਰੀਕਾ ਅਤੇ ਇਸ ਦੇ ਖੇਤਰ')+'</h3><p><span lang="en">988 Suicide &amp; Crisis Lifeline</span> · <a href="tel:988">988</a> · <a href="sms:988">'+tr(lang,'Text 988','988 ਨੂੰ ਸੁਨੇਹਾ')+'</a> · <a href="https://988lifeline.org/chat/" rel="noreferrer">https://988lifeline.org/chat/</a></p><p>'+tr(lang,'Outside the United States, contact your local emergency or mental-health crisis service. The US number above is not presented as an international service.','ਅਮਰੀਕਾ ਤੋਂ ਬਾਹਰ ਆਪਣੀ ਸਥਾਨਕ ਐਮਰਜੈਂਸੀ ਜਾਂ ਮਾਨਸਿਕ ਸੰਕਟ ਸੇਵਾ ਨਾਲ ਸੰਪਰਕ ਕਰੋ। ਉੱਪਰ ਦਿੱਤਾ ਅਮਰੀਕੀ ਨੰਬਰ ਅੰਤਰਰਾਸ਼ਟਰੀ ਸੇਵਾ ਵਜੋਂ ਨਹੀਂ ਦਿੱਤਾ ਗਿਆ।')+'</p></section>'
    out+=regional_help(lang)
    # Child safety: United States contacts checked on the date shown; other regions are listed only after their official contacts are checked.
    out+=('<section id="child-safety" class="urgent-help"><h2>'+tr(lang,'Keeping a child safe','ਬੱਚੇ ਦੀ ਸੁਰੱਖਿਆ')+'</h2>'
        '<p>'+tr(lang,'If a child is in danger right now, call your local emergency number. In the United States, call 911.','ਜੇ ਕੋਈ ਬੱਚਾ ਇਸ ਵੇਲੇ ਖ਼ਤਰੇ ਵਿੱਚ ਹੈ, ਆਪਣੇ ਇਲਾਕੇ ਦੇ ਐਮਰਜੈਂਸੀ ਨੰਬਰ ਉੱਤੇ ਫ਼ੋਨ ਕਰੋ। ਸੰਯੁਕਤ ਰਾਜ ਅਮਰੀਕਾ ਵਿੱਚ 911 ਉੱਤੇ ਫ਼ੋਨ ਕਰੋ।')+'</p>'
        '<p>'+tr(lang,'If you are afraid you might hurt a child: if it is safe to do so, make sure the child is with another safe adult or in a safe place, step away, and call for help. If the child is in danger now, call emergency services.','ਜੇ ਤੁਹਾਨੂੰ ਡਰ ਹੈ ਕਿ ਤੁਸੀਂ ਕਿਸੇ ਬੱਚੇ ਨੂੰ ਨੁਕਸਾਨ ਪਹੁੰਚਾ ਸਕਦੇ ਹੋ: ਜੇ ਅਜਿਹਾ ਕਰਨਾ ਸੁਰੱਖਿਅਤ ਹੋਵੇ, ਯਕੀਨੀ ਬਣਾਓ ਕਿ ਬੱਚਾ ਕਿਸੇ ਹੋਰ ਸੁਰੱਖਿਅਤ ਬਾਲਗ ਕੋਲ ਜਾਂ ਸੁਰੱਖਿਅਤ ਥਾਂ ਉੱਤੇ ਹੈ, ਆਪ ਪਰੇ ਹਟੋ ਅਤੇ ਮਦਦ ਲਈ ਫ਼ੋਨ ਕਰੋ। ਜੇ ਬੱਚਾ ਇਸ ਵੇਲੇ ਖ਼ਤਰੇ ਵਿੱਚ ਹੈ, ਐਮਰਜੈਂਸੀ ਸੇਵਾ ਨੂੰ ਫ਼ੋਨ ਕਰੋ।')+'</p>'
        '<p>'+tr(lang,'Choose where you are:','ਆਪਣਾ ਦੇਸ਼ ਚੁਣੋ:')+' <a href="#child-safety-us">'+tr(lang,'United States','ਸੰਯੁਕਤ ਰਾਜ ਅਮਰੀਕਾ')+'</a> · <a href="#child-safety-elsewhere">'+tr(lang,'Another country','ਕੋਈ ਹੋਰ ਦੇਸ਼')+'</a></p>'
        '<h3 id="child-safety-us">'+tr(lang,'United States (contacts checked on 5 December 2026)','ਸੰਯੁਕਤ ਰਾਜ ਅਮਰੀਕਾ (ਸੰਪਰਕ 5 ਦਸੰਬਰ 2026 ਨੂੰ ਜਾਂਚੇ ਗਏ)')+'</h3><ul>'
        '<li>'+tr(lang,'Immediate danger:','ਤੁਰੰਤ ਖ਼ਤਰਾ:')+' <a href="tel:911">911</a></li>'
        '<li><span lang="en">Childhelp National Child Abuse Hotline</span>: '+tr(lang,'call','ਫ਼ੋਨ ਕਰੋ')+' <a href="tel:18004224453">1-800-422-4453</a>, '+tr(lang,'or text GO to','ਜਾਂ GO ਲਿਖ ਕੇ ਸੁਨੇਹਾ ਭੇਜੋ')+' <a href="sms:18004224453">1-800-422-4453</a>. '
        +tr(lang,'Counsellors offer crisis support, information and referrals at any hour, with interpreters for many languages; message and data rates may apply to texts. It is support and advice, not an emergency service.','ਸਲਾਹਕਾਰ ਦਿਨ-ਰਾਤ ਸੰਕਟ ਵਿੱਚ ਸਹਾਰਾ, ਜਾਣਕਾਰੀ ਅਤੇ ਅਗਲੀ ਮਦਦ ਲਈ ਹਵਾਲੇ ਦਿੰਦੇ ਹਨ, ਅਤੇ ਕਈ ਭਾਸ਼ਾਵਾਂ ਲਈ ਦੁਭਾਸ਼ੀਏ ਉਪਲਬਧ ਹਨ; ਸੁਨੇਹਿਆਂ ਉੱਤੇ ਸੁਨੇਹੇ ਅਤੇ ਡਾਟਾ ਦੇ ਖ਼ਰਚੇ ਲੱਗ ਸਕਦੇ ਹਨ। ਇਹ ਸਹਾਰਾ ਅਤੇ ਸਲਾਹ ਹੈ, ਐਮਰਜੈਂਸੀ ਸੇਵਾ ਨਹੀਂ।')+'</li>'
        '<li>'+tr(lang,'To report suspected abuse or neglect, contact your state\'s child protective services or the police. The Child Welfare Information Gateway lists each state\'s reporting line:','ਸ਼ੱਕੀ ਦੁਰਵਿਹਾਰ ਜਾਂ ਅਣਗਹਿਲੀ ਦੀ ਰਿਪੋਰਟ ਲਈ ਆਪਣੇ ਸੂਬੇ ਦੀ ਬਾਲ ਸੁਰੱਖਿਆ ਸੇਵਾ (CPS) ਜਾਂ ਪੁਲਿਸ ਨਾਲ ਸੰਪਰਕ ਕਰੋ। Child Welfare Information Gateway ਹਰ ਸੂਬੇ ਦੀ ਰਿਪੋਰਟ ਲਾਈਨ ਦੀ ਸੂਚੀ ਦਿੰਦਾ ਹੈ:')+' <a href="https://www.childwelfare.gov/state-child-abuse-and-neglect-reporting-numbers/" rel="noreferrer"><span lang="en">State Child Abuse and Neglect Reporting Numbers</span></a></li></ul>'
        '<p>'+tr(lang,'Each service has its own rules about privacy and about what it must pass on to others; you can ask about them before you share details.','ਹਰ ਸੇਵਾ ਦੇ ਨਿੱਜਤਾ ਅਤੇ ਜਾਣਕਾਰੀ ਅੱਗੇ ਦੇਣ ਬਾਰੇ ਆਪਣੇ ਨਿਯਮ ਹਨ; ਵੇਰਵੇ ਦੱਸਣ ਤੋਂ ਪਹਿਲਾਂ ਤੁਸੀਂ ਉਨ੍ਹਾਂ ਬਾਰੇ ਪੁੱਛ ਸਕਦੇ ਹੋ।')+'</p>'
        '<p>'+tr(lang,'If you are a child or teenager and someone is hurting you or making you feel unsafe, tell an adult you trust, such as a teacher, school counsellor, relative or doctor. In the United States you can also call or text Childhelp.','ਜੇ ਤੁਸੀਂ ਬੱਚੇ ਜਾਂ ਕਿਸ਼ੋਰ ਹੋ ਅਤੇ ਕੋਈ ਤੁਹਾਨੂੰ ਦੁੱਖ ਪਹੁੰਚਾ ਰਿਹਾ ਹੈ ਜਾਂ ਅਸੁਰੱਖਿਅਤ ਮਹਿਸੂਸ ਕਰਵਾ ਰਿਹਾ ਹੈ, ਕਿਸੇ ਭਰੋਸੇਯੋਗ ਬਾਲਗ ਨੂੰ ਦੱਸੋ, ਜਿਵੇਂ ਅਧਿਆਪਕ, ਸਕੂਲ ਸਲਾਹਕਾਰ, ਰਿਸ਼ਤੇਦਾਰ ਜਾਂ ਡਾਕਟਰ। ਸੰਯੁਕਤ ਰਾਜ ਅਮਰੀਕਾ ਵਿੱਚ ਤੁਸੀਂ Childhelp ਨੂੰ ਫ਼ੋਨ ਜਾਂ ਸੁਨੇਹਾ ਵੀ ਕਰ ਸਕਦੇ ਹੋ।')+'</p>'
        '<h3 id="child-safety-elsewhere">'+tr(lang,'Another country','ਕੋਈ ਹੋਰ ਦੇਸ਼')+'</h3>'
        '<p>'+tr(lang,'If a child is in danger, call your local emergency number, and contact your country\'s child protection service or the police. Contacts outside the United States have not yet been checked for this page, so none are listed; the United States numbers above do not work elsewhere.','ਜੇ ਕੋਈ ਬੱਚਾ ਖ਼ਤਰੇ ਵਿੱਚ ਹੈ, ਆਪਣੇ ਇਲਾਕੇ ਦੇ ਐਮਰਜੈਂਸੀ ਨੰਬਰ ਉੱਤੇ ਫ਼ੋਨ ਕਰੋ ਅਤੇ ਆਪਣੇ ਦੇਸ਼ ਦੀ ਬਾਲ ਸੁਰੱਖਿਆ ਸੇਵਾ ਜਾਂ ਪੁਲਿਸ ਨਾਲ ਸੰਪਰਕ ਕਰੋ। ਇਸ ਪੰਨੇ ਲਈ ਅਮਰੀਕਾ ਤੋਂ ਬਾਹਰ ਦੇ ਸੰਪਰਕ ਅਜੇ ਜਾਂਚੇ ਨਹੀਂ ਗਏ, ਇਸ ਲਈ ਕੋਈ ਨਹੀਂ ਦਿੱਤਾ ਗਿਆ; ਉੱਪਰ ਦਿੱਤੇ ਅਮਰੀਕੀ ਨੰਬਰ ਹੋਰ ਥਾਵਾਂ ਉੱਤੇ ਕੰਮ ਨਹੀਂ ਕਰਦੇ।')+'</p>'
        '<p class="source-note">'+tr(lang,'The guidance on this page opens without a connection; the outside websites need one. United States contacts checked against','ਇਸ ਪੰਨੇ ਦੀ ਸੇਧ ਇੰਟਰਨੈੱਟ ਤੋਂ ਬਿਨਾਂ ਵੀ ਖੁੱਲ੍ਹਦੀ ਹੈ; ਬਾਹਰਲੀਆਂ ਵੈੱਬਸਾਈਟਾਂ ਲਈ ਕਨੈਕਸ਼ਨ ਚਾਹੀਦਾ ਹੈ। ਅਮਰੀਕੀ ਸੰਪਰਕ ਇਨ੍ਹਾਂ ਨਾਲ ਜਾਂਚੇ ਗਏ:')+' <a href="https://www.childwelfare.gov/how-report-child-abuse-and-neglect" rel="noreferrer"><span lang="en">Child Welfare Information Gateway</span></a> · <a href="https://childhelphotline.org/text/" rel="noreferrer"><span lang="en">Childhelp</span></a></p></section>')
    out+='<section><h2>'+tr(lang,'Preparing for an ordinary appointment','ਆਮ ਮੁਲਾਕਾਤ ਦੀ ਤਿਆਰੀ')+'</h2>'+items([tr(lang,'Describe what changed, when it began and how it affects daily life. Include sleep, substances, physical health and prescribed or nonprescribed medicines.','ਦੱਸੋ ਕੀ ਬਦਲਿਆ, ਕਦੋਂ ਸ਼ੁਰੂ ਹੋਇਆ ਅਤੇ ਰੋਜ਼ਾਨਾ ਜੀਵਨ ਉੱਤੇ ਕੀ ਅਸਰ ਹੈ। ਨੀਂਦ, ਨਸ਼ੇ, ਸਰੀਰਕ ਸਿਹਤ ਅਤੇ ਸਾਰੀਆਂ ਦਵਾਈਆਂ ਬਾਰੇ ਦੱਸੋ।'),tr(lang,'Ask which explanations are being considered, what would change the assessment and how benefits and harms of care will be reviewed.','ਪੁੱਛੋ ਕਿਹੜੀਆਂ ਵਿਆਖਿਆਵਾਂ ਵਿਚਾਰੀਆਂ ਜਾ ਰਹੀਆਂ ਹਨ, ਕਿਹੜੀ ਜਾਣਕਾਰੀ ਮੁਲਾਂਕਣ ਬਦਲੇਗੀ ਅਤੇ ਸੰਭਾਲ ਦੇ ਲਾਭ ਤੇ ਨੁਕਸਾਨ ਕਿਵੇਂ ਪਰਖੇ ਜਾਣਗੇ।'),tr(lang,'Bring a trusted supporter if you want one. Share spiritual and cultural preferences without assuming that every clinician or recovery group uses the same approach.','ਜੇ ਚਾਹੋ ਤਾਂ ਭਰੋਸੇਯੋਗ ਸਹਾਇਕ ਨਾਲ ਲੈ ਜਾਓ। ਆਪਣੀਆਂ ਰੂਹਾਨੀ ਅਤੇ ਸੱਭਿਆਚਾਰਕ ਪਸੰਦਾਂ ਦੱਸੋ; ਹਰ ਚਿਕਿਤਸਕ ਜਾਂ ਸਿਹਤਯਾਬੀ ਸਮੂਹ ਇੱਕੋ ਪਹੁੰਚ ਨਹੀਂ ਵਰਤਦਾ।')],lang)+'</section>'
    return out
def coverage_page(lang):
    out=hero(tr(lang,'See the whole learning map','ਪੂਰਾ ਅਧਿਐਨ-ਨਕਸ਼ਾ ਵੇਖੋ'),tr(lang,'Coverage and learning routes','ਦਾਇਰਾ ਅਤੇ ਸਿੱਖਣ ਦੇ ਰਾਹ'),tr(lang,'The expansion adds 108 substantial lessons to 70 existing course units and 171 quick-reference lessons. Topic hubs connect them without counting the same lesson twice.','ਇਹ ਵਾਧਾ ਮੌਜੂਦਾ 70 ਪਾਠਕ੍ਰਮ ਇਕਾਈਆਂ ਅਤੇ 171 ਸੰਖੇਪ ਹਵਾਲਾ ਪਾਠਾਂ ਨਾਲ 108 ਵਿਸਥਾਰ ਵਾਲੇ ਪਾਠ ਜੋੜਦਾ ਹੈ। ਵਿਸ਼ਾ-ਕੇਂਦਰ ਇੱਕੋ ਪਾਠ ਨੂੰ ਦੁਬਾਰਾ ਗਿਣੇ ਬਿਨਾਂ ਉਨ੍ਹਾਂ ਨੂੰ ਜੋੜਦੇ ਹਨ।'),lang)
    for c in COURSES:
        out+='<section><h2>'+esc(c['title'][lang])+'</h2>'+module_cards([m['id'] for m in c['modules']],lang)+'</section>'
    out+='<section><h2>'+tr(lang,'Reading, training and practice','ਪੜ੍ਹਤ, ਸਿਖਲਾਈ ਅਤੇ ਅਭਿਆਸ')+'</h2><p>'+tr(lang,'This is a substantial educational curriculum, not an accredited professional qualification. Clinical competence also requires supervised assessment, observed practice, feedback, ethical accountability and jurisdiction-specific training. Book companions do not replace access to the original works. Coverage is explicit so missing topics can be added without pretending that one room exhausts an entire field.','ਇਹ ਵਿਸਥਾਰ ਵਾਲਾ ਸਿੱਖਿਆਤਮਕ ਪਾਠਕ੍ਰਮ ਹੈ, ਮਾਨਤਾ ਪ੍ਰਾਪਤ ਪੇਸ਼ਾਵਰ ਯੋਗਤਾ ਨਹੀਂ। ਕਲੀਨਿਕਲ ਹੁਨਰ ਲਈ ਨਿਗਰਾਨੀ ਹੇਠ ਮੁਲਾਂਕਣ, ਵੇਖਿਆ ਅਭਿਆਸ, ਫੀਡਬੈਕ, ਨੈਤਿਕ ਜ਼ਿੰਮੇਵਾਰੀ ਅਤੇ ਇਲਾਕੇ ਅਨੁਸਾਰ ਸਿਖਲਾਈ ਵੀ ਲੋੜੀਂਦੀ ਹੈ। ਸਾਥੀ ਪਾਠ ਮੂਲ ਕਿਤਾਬਾਂ ਦੀ ਪਹੁੰਚ ਦੀ ਥਾਂ ਨਹੀਂ ਲੈਂਦੇ। ਦਾਇਰਾ ਸਪਸ਼ਟ ਹੈ ਤਾਂ ਜੋ ਬਾਕੀ ਵਿਸ਼ੇ ਜੋੜੇ ਜਾ ਸਕਣ; ਇੱਕ ਕਮਰਾ ਪੂਰੇ ਖੇਤਰ ਨੂੰ ਖ਼ਤਮ ਨਹੀਂ ਕਰਦਾ।')+'</p></section>'
    return out
def wrap_label(value,width=20):
    words=value.split();lines=[];line=''
    for word in words:
        if line and len(line)+1+len(word)>width:lines.append(line);line=word
        else:line=(line+' '+word).strip()
    if line:lines.append(line)
    return lines
def figure_svg(fig,lang):
    w,h=fig.get('width',720),fig.get('height',430)
    nodes={n['id']:n for n in fig['nodes']}
    out='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+str(w)+' '+str(h)+'" role="img" aria-labelledby="'+fig['id']+'-title '+fig['id']+'-desc"><title id="'+fig['id']+'-title">'+esc(fig['title'][lang])+'</title><desc id="'+fig['id']+'-desc">'+esc(fig['description'][lang])+'</desc><rect width="'+str(w)+'" height="'+str(h)+'" rx="18" fill="#f4f0e7"/>'
    for e in fig.get('edges',[]):
        a,b=nodes[e[0]],nodes[e[1]];ax,ay=a['x']+a.get('w',180)/2,a['y']+a.get('h',62)/2;bx,by=b['x']+b.get('w',180)/2,b['y']+b.get('h',62)/2
        out+='<path d="M '+str(ax)+' '+str(ay)+' L '+str(bx)+' '+str(by)+'" stroke="#756851" stroke-width="3" fill="none"/>'
    for n in fig['nodes']:
        x,y,nw,nh=n['x'],n['y'],n.get('w',180),n.get('h',62)
        out+='<rect x="'+str(x)+'" y="'+str(y)+'" width="'+str(nw)+'" height="'+str(nh)+'" rx="10" fill="#fffdf8" stroke="#527063" stroke-width="2"/>'
        lines=wrap_label(n['label'][lang],n.get('wrap',22));fy=y+nh/2-(len(lines)-1)*10
        out+='<text text-anchor="middle" fill="#20372e" font-family="system-ui, Noto Sans Gurmukhi, sans-serif" font-size="17">'+''.join('<tspan x="'+str(x+nw/2)+'" y="'+str(fy+i*20)+'">'+esc(line)+'</tspan>' for i,line in enumerate(lines))+'</text>'
    return out+'</svg>'
def load():
    global INV,COURSES,MODULES,OLD_COURSES,OLD_MODULES,REFERENCE,SOURCES,FACTS,TOPICS,FIGURES,GLOSSARY,BOOKS
    INV=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import {SCIENCE_COURSES,SCIENCE_MODULES,SCIENCE_TOPICS,SCIENCE_SPECIAL,SCIENCE_HTML,SCIENCE_FIGURES} from './tools/mind-science-inventory.mjs'; console.log(JSON.stringify({courses:SCIENCE_COURSES,modules:SCIENCE_MODULES,topics:SCIENCE_TOPICS,special:SCIENCE_SPECIAL,pages:SCIENCE_HTML,figures:SCIENCE_FIGURES}));"],cwd=ROOT,text=True))
    COURSES=[read_json(x+'.json') for x in INV['courses']]
    OLD_COURSES=[json.loads(p.read_text()) for p in sorted((ROOT/'psychology/courses/content').glob('*.json'))]
    OLD_MODULES={m['id']:m for c in OLD_COURSES for m in c['modules']}
    REFERENCE={m['id']:m for m in json.loads((ROOT/'psychology/catalog.json').read_text())['lessons']}
    MODULES={m['id']:m for c in COURSES for m in c['modules']};require(len(MODULES)==108,'Exactly108 unique new lessons')
    require(len(OLD_MODULES)==70 and len(REFERENCE)==171,'Exact inherited learning coverage')
    require(not set(MODULES)&(set(OLD_MODULES)|set(REFERENCE)),'No identity collisions with prior lessons')
    reserved_pages=set(INV['courses'])|set(INV['special'])|{'topic-'+t for t in INV['topics']}
    require(not reserved_pages & (set(MODULES)|set(OLD_MODULES)|set(REFERENCE)),'No learning destination shadows another page')
    topics=read_json('topics.json');TOPICS={t['id']:t for t in topics};require(list(TOPICS)==INV['topics'],'Exact12 topic hubs')
    load_learning_backlinks()
    sources=[s for c in COURSES for s in c['sources']];SOURCES={}
    for s in sources:
        require(all(isinstance(s.get(k),str) and s[k].strip() for k in ('id','title','url','kind','access','supports')),'Complete source provenance')
        require(re.fullmatch('[a-z0-9-]+',s['id']),s['id']+' safe source ID')
        u=urlparse(s['url']);require(u.scheme=='https' and u.netloc and not u.username and not u.password,s['id']+' explicit HTTPS source')
        if s['id'] in SOURCES:require(SOURCES[s['id']]==s,s['id']+' duplicate source must be byte-equivalent')
        SOURCES[s['id']]=s
    facts=read_json('facts.json');FACTS={f['id']:f for f in facts};require(len(FACTS)==len(facts),'Unique fact identifiers')
    for f in facts:
        require(re.fullmatch('[a-z0-9-]+',f['id']),'Safe fact id')
        require(isinstance(f['display'],dict) and set(f['display'])==set(LANGS) and all(isinstance(f['display'][l],str) and f['display'][l].strip() for l in LANGS),f['id']+' bilingual numeric display')
        for k in ('value','estimand','population','method','sourceId','locator','certainty','limitations','checked'):require(k in f and f[k] not in ('',None),f['id']+' '+k+' required')
        require(f['sourceId'] in SOURCES,f['id']+' real source');require(f.get('independentlyChecked') is True,f['id']+' needs independent numerical verification')
        require(re.fullmatch(r'\d{4}-\d{2}-\d{2}',f['checked']) and isinstance(f.get('checkedBy'),str) and f['checkedBy'].strip(),f['id']+' dated named independent check')
    all_links=set(MODULES)|set(OLD_MODULES)|set(REFERENCE)
    for c in COURSES:
        require(c['id'] in INV['courses'],'Declared course');require([m['id'] for m in c['modules']]==INV['modules'][c['id']],c['id']+' exact module order')
        for k in ('title','summary','audience'):bi(c[k],c['id']+k)
        for k in ('orientation','prerequisites'):bi(c[k],c['id']+k,True)
        for m in c['modules']:
            key=m['id']
            for k in ('title','summary','integration'):bi(m[k],key+k)
            for k in ('simple','objectives','furtherStudy'):bi(m[k],key+k,True)
            require(len(m['simple']['en'])>=2,key+' read layer');require(len(m['objectives']['en'])>=3,key+' objectives')
            require(len(m['sections'])>=5,key+' sustained teaching');require(len(m['checks'])>=3,key+' reasoning checks');require(len(m['misunderstandings'])>=2,key+' common misreadings')
            require(english_words(m)>=1000,key+' at least1000 substantive teaching words');require(gurmukhi_count(m)>=3000,key+' substantive Punjabi teaching')
            section_ids=[s['id'] for s in m['sections']];require(len(set(section_ids))==len(section_ids),key+' unique sections')
            reserved={'main','read','understand','deep-study','conversation','worked-case','misreadings','practice','reasoning-checks','put-together','readings','continue-learning'}
            require(not set(section_ids)&reserved,key+' reserved anchors')
            for s in m['sections']:
                require(re.fullmatch('[a-z0-9-]+',s['id']),key+' safe section id');bi(s['title'],key+' heading');bi(s['paragraphs'],key+' teaching',True)
                require(s['sourceIds'] and set(s['sourceIds'])<=set(SOURCES),key+' actual teaching sources')
            for k in ('title','scenario','transfer'):bi(m['caseStudy'][k],key+' case '+k)
            bi(m['caseStudy']['analysis'],key+' case analysis',True);require(len(m['caseStudy']['analysis']['en'])>=2,key+' reasoned case')
            for q in m['checks']:
                for k in ('question','answer','rationale'):bi(q[k],key+' check '+k)
            for q in m['misunderstandings']:
                for k in ('claim','response'):bi(q[k],key+' misunderstanding '+k)
            for flag in m.get('careFlags',[]):bi(flag,key+' care flag')
            for k in ('title','limits'):bi(m['exercise'][k],key+' exercise '+k)
            bi(m['exercise']['instructions'],key+' exercise',True)
            require(m['topicIds'] and set(m['topicIds'])<=set(TOPICS),key+' real shared topics')
            require(len(m['conversations'])>=2,key+' integrated perspectives')
            for v in m['conversations']:
                for k in ('lens','claim','evidence','limit'):bi(v[k],key+' conversation '+k)
                require(set(v['sourceIds'])<=set(SOURCES),key+' conversation source');require(set(v['links'])<=all_links,key+' conversation destinations')
            require(len(m.get('claims',[]))>=3,key+' at least3 individually labeled claims')
            for cl in m['claims']:
                bi(cl['text'],key+' claim');bi(cl['limit'],key+' claim limit');require(cl['label'] in LABELS,key+' valid editorial label');require(set(cl['sourceIds'])<=set(SOURCES),key+' claim sources')
                require(cl['label']=='Insight' or cl['sourceIds'],key+' empirical claims need actual sources')
            require(set(m['prerequisites'])<=all_links and key not in m['prerequisites'],key+' valid prerequisites')
            require(set(m.get('relatedModules',[]))<=all_links,key+' related lessons')
            require(isinstance(m.get('roomLinks',[]),list) and set(m.get('roomLinks',[]))<=set(ROOM_LINKS),key+' known practice rooms')
            require(m['readings'],key+' assigned reading')
            for r in m['readings']:
                require(r['source'] in SOURCES,key+' actual reading source')
                validate_reading_locator(r['locator'],key+' exact reading locator')
                bi(r['purpose'],key+' reading purpose')
            for s in strings(m):
                require(all(x in FACTS for x in TOKEN.findall(s)),key+' resolved fact references')
                require(not re.search(r'\{\{(?!fact:)',s),key+' unknown template token')
            verify_number_claims(m)
    used_facts={token for m in MODULES.values() for text in strings(m) for token in TOKEN.findall(text)}
    require(set(FACTS)==used_facts,'Every registered finding is used in a lesson; no missing or orphan facts')
    active,done=set(),set()
    def visit(k):
        if k not in MODULES or k in done:return
        require(k not in active,'Prerequisite cycle: '+k);active.add(k)
        for p in MODULES[k]['prerequisites']:visit(p)
        active.remove(k);done.add(k)
    for k in MODULES:visit(k)
    for t in topics:
        for k in ('title','question'):bi(t[k],t['id']+k)
        bi(t['introduction'],t['id']+' introduction',True);require(set(t['route'])<=all_links,t['id']+' valid learning route')
        require(len(t['lenses'])>=3,t['id']+' at least3 perspectives')
        for row in t['lenses']:
            for k in ('name','point','difference'):bi(row[k],t['id']+k)
        require(set(t.get('referenceLessons',[]))<=all_links,t['id']+' valid references')
    FIGURES=read_json('figures.json');require([f['id'] for f in FIGURES]==['v'+str(i).zfill(2) for i in range(1,26)],'Exact25 original figures')
    for f in FIGURES:
        bi(f['title'],f['id']+' title');bi(f['description'],f['id']+' description');require(set(f['modules'])<=set(MODULES),f['id']+' valid destinations')
        ids=[n['id'] for n in f['nodes']];require(len(ids)==len(set(ids)),f['id']+' unique nodes')
        for n in f['nodes']:
            bi(n['label'],f['id']+' label');bi(n['explanation'],f['id']+' explanation')
            for lang in LANGS:
                lines=wrap_label(n['label'][lang],n.get('wrap',20))
                require(max(map(len,lines))<=n.get('wrap',20) and len(lines)*20+14<=n.get('h',62),f['id']+' label fits node in '+lang)
        for a,b in f.get('edges',[]):require(a in ids and b in ids,f['id']+' real edge')
    GLOSSARY=read_json('glossary.json')
    require(len({g['id'] for g in GLOSSARY})==len(GLOSSARY),'Unique glossary identifiers')
    for g in GLOSSARY:require(re.fullmatch(r'[a-z0-9-]+',g['id']),'Safe glossary identifier')
    for g in GLOSSARY:bi(g['term'],g['id']+' term');bi(g['definition'],g['id']+' definition');require(g['module'] in all_links,g['id']+' context')
    BOOKS=read_json('books.json');require(len({b['id'] for b in BOOKS})==len(BOOKS),'Unique books')
    for b in BOOKS:
        for k in ('title','author','edition','officialUrl'):require(b.get(k),b['id']+k)
        for k in ('coverageNote','accessLimit'):bi(b[k],b['id']+k)
        require(b['officialUrl'].startswith('https://'),b['id']+' official source');require(b['modules'] and set(b['modules'])<=all_links,b['id']+' companion lessons')
        require(b.get('format','book') in {'book','historical-book','official-recovery-book','official-recovery-text','audio-series'},b['id']+' known reading format')
        if b.get('readerUrl'):require(b['readerUrl'].startswith('https://'),b['id']+' safe edition link')
        if b.get('legacyPath'):
            require(re.fullmatch(r'psychology/[a-z0-9-]+\.html',b['legacyPath']),b['id']+' bounded local companion')
            require((ROOT/b['legacyPath']).is_file() and (ROOT/(b['legacyPath'][:-5]+'-pa.html')).is_file(),b['id']+' bilingual local companion exists')
    return COURSES
def build():
    load();out={}
    for lang in LANGS:
        pages={'index':(tr(lang,'Connected learning','ਜੁੜਿਆ ਅਧਿਐਨ'),index_page(lang)),'books':(tr(lang,'Books in conversation','ਕਿਤਾਬਾਂ ਵਿਚਕਾਰ ਗੱਲਬਾਤ'),books_page(lang)),'evidence':(tr(lang,'Study findings in context','ਸੰਦਰਭ ਵਿੱਚ ਖੋਜ ਦੇ ਨਤੀਜੇ'),evidence_page(lang)),'sources':(tr(lang,'Sources and access','ਸਰੋਤ ਅਤੇ ਪਹੁੰਚ'),sources_page(lang)),'glossary':(tr(lang,'Glossary','ਸ਼ਬਦਾਵਲੀ'),glossary_page(lang)),'help':(tr(lang,'Finding help','ਮਦਦ ਲੱਭੋ'),help_page(lang)),'coverage':(tr(lang,'Learning map','ਅਧਿਐਨ ਦਾ ਨਕਸ਼ਾ'),coverage_page(lang))}
        for c in COURSES:
            pages[c['id']]=(c['title'][lang],course_page(c,lang))
            for m in c['modules']:pages[m['id']]=(m['title'][lang],module_page(c,m,lang))
        for t in TOPICS.values():pages['topic-'+t['id']]=(t['title'][lang],topic_page(t,lang))
        for key,(title,body) in pages.items():out['psychology/learn/'+fn(key,lang)]=shell(key,title,body,lang).encode()
        for fig in FIGURES:out['psychology/learn/figures/'+fig['id']+('-pa' if lang=='pa' else '')+'.svg']=figure_svg(fig,lang).encode()
    require(sorted(x for x in out if x.endswith('.html'))==INV['pages'],'Exact HTML inventory')
    require(sorted(x for x in out if x.endswith('.svg'))==INV['figures'],'Exact figure inventory')
    catalog={'schema':'glp.mind.connected.v1','editorialStatus':'AI_ASSISTED_DRAFT_CONTENT_REVIEW_PENDING','languages':list(LANGS),'moduleCount':len(MODULES),'scienceModules':84,'bookModules':24,'topicCount':len(TOPICS),'bookCount':sum(b.get('format','book') in {'book','historical-book','official-recovery-book'} for b in BOOKS),'readingEntryCount':len(BOOKS),'figureCount':len(FIGURES),'htmlPages':len(INV['pages']),'sourceCount':len(SOURCES),'factCount':len(FACTS),'englishTeachingWords':sum(english_words(m) for m in MODULES.values()),'pages':INV['pages'],'courses':[{'id':c['id'],'title':c['title'],'modules':[{'id':m['id'],'title':m['title'],'englishTeachingWords':english_words(m),'punjabiTeachingCharacters':gurmukhi_count(m),'topics':m['topicIds'],'sectionCount':len(m['sections']),'conversationCount':len(m['conversations']),'checks':len(m['checks'])} for m in c['modules']]} for c in COURSES],'sourceInputSHA256':{p.name:hashlib.sha256(p.read_bytes()).hexdigest() for p in sorted(CONTENT.glob('*.json'))}}
    out['psychology/learn/catalog.json']=(json.dumps(catalog,ensure_ascii=False,indent=2)+'\n').encode()
    out['tools/preview/science-pages.json']=(json.dumps(INV['pages'],indent=2)+'\n').encode()
    return out,catalog
def main():
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('--check',action='store_true');args=p.parse_args()
    outputs,catalog=build();stale=[]
    for name,data in outputs.items():
        target=ROOT/name
        if args.check:
            if not target.is_file() or target.read_bytes()!=data:stale.append(name)
        else:target.parent.mkdir(parents=True,exist_ok=True);target.write_bytes(data)
    require(not stale,'Stale connected-learning outputs: '+', '.join(stale))
    print(json.dumps({'status':'PASS','mode':'check' if args.check else 'write','modules':catalog['moduleCount'],'htmlPages':catalog['htmlPages'],'englishTeachingWords':catalog['englishTeachingWords'],'facts':catalog['factCount'],'languages':list(LANGS)}))
if __name__=='__main__':main()
