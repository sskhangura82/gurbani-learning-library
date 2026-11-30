#!/usr/bin/env python3
"""Build original long-form Mind courses. Static, deterministic, no reader script.

The input ledger describes source access, not a claim of professional approval.
--check compares all bytes and never writes output.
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
ROOM = ROOT / 'psychology/courses'
LANGS = ('en','pa')
CSP = "default-src 'none'; script-src 'none'; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-src 'none'"

def require(ok, message):
    if not ok: raise ValueError(message)
def esc(value): return html.escape(str(value), quote=True)
def tr(lang, en, pa): return pa if lang == 'pa' else en
def fn(key, lang): return key + ('-pa' if lang == 'pa' else '') + '.html'
def text(value, lang): return value[lang]
def reference_href(href,lang):
    base,mark,fragment=href.partition('#')
    translated=base[:-5]+'-pa.html' if base.endswith('.html') else base
    if lang=='pa' and translated!=base and (ROOM/translated).is_file():base=translated
    return base+mark+fragment
def help_link(lang):
    return '<a href="../'+fn('about',lang)+'#urgent-help">'+tr(lang,'Finding urgent help','ਤੁਰੰਤ ਮਦਦ ਲੱਭੋ')+'</a>'
def paras(values): return ''.join('<p>'+esc(v)+'</p>' for v in values)
def items(values): return '<ul>'+''.join('<li>'+esc(v)+'</li>' for v in values)+'</ul>'
def link(key, lang, label, css=''): return '<a href="'+esc(fn(key,lang))+'"'+(' class="'+css+'"' if css else '')+'>'+esc(label)+'</a>'
def bi(value, label, array=False):
    require(isinstance(value,dict) and set(value)==set(LANGS),label+' requires English and Punjabi')
    if array:
        require(all(isinstance(value[lang],list) for lang in LANGS),label+' requires bilingual lists')
        require(len(value['en'])==len(value['pa']),label+' matching bilingual list structure')
    for lang in LANGS:
        values=value[lang] if array else [value[lang]]
        require(isinstance(values,list) and len(values)>0,label+' must be substantive')
        for v in values:
            require(isinstance(v,str) and v.strip() and not re.search(r'\b(?:TODO|TBD|PLACEHOLDER)\b',v),label+' cannot contain placeholders')
            if lang=='pa': require(re.search(r'[\u0a00-\u0a7f]',v),label+' Punjabi fields contain Gurmukhi teaching, not identifiers')
def teaching_fields(module,lang):
    fields=[]
    for section in module['sections']: fields+=section['paragraphs'][lang]
    fields+=[module['caseStudy']['scenario'][lang],*module['caseStudy']['analysis'][lang],module['caseStudy']['transfer'][lang]]
    for question in module['checks']: fields += [question['question'][lang],question['answer'][lang],question['rationale'][lang]]
    for misunderstanding in module['misunderstandings']: fields += [misunderstanding['claim'][lang],misunderstanding['response'][lang]]
    fields+=module['exercise']['instructions'][lang]+[module['integration'][lang]]
    return fields
def english_words(module):
    return sum(len(re.findall(r"\b[\w’'-]+\b",value)) for value in teaching_fields(module,'en'))
def punjabi_characters(module):
    return sum(len(re.findall(r"[\u0a00-\u0a7f]",value)) for value in teaching_fields(module,'pa'))

def load():
    inv=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import {COURSE_IDS,COURSE_MODULES,COURSE_LANES,COURSE_HTML} from './tools/mind-course-inventory.mjs'; console.log(JSON.stringify({ids:COURSE_IDS,modules:COURSE_MODULES,lanes:COURSE_LANES,pages:COURSE_HTML}));"],cwd=ROOT,text=True))
    courses=[json.loads((ROOM/'content'/ (lane+'.json')).read_text()) for lane in inv['lanes']]
    require([c['id'] for c in courses]==inv['ids'],'Closed course order')
    all_ids=[m for ids in inv['modules'].values() for m in ids]
    require(len(all_ids)==len(set(all_ids))==70,'Exactly 70 unique declared learning modules')
    require(all(re.fullmatch(r'[a-z0-9-]+',key) for key in [*inv['ids'],*all_ids]),'Safe closed course and module identifiers')
    require(all(key in all_ids for _,_,key in AA_CHAPTERS),'Every AA chapter route resolves')
    for c in courses:
        require(c['schemaVersion']==1,'Course schema1')
        for k in ('title','summary','audience'): bi(c[k],c['id']+':'+k)
        for k in ('orientation','prerequisites'): bi(c[k],c['id']+':'+k,True)
        sources={s['id']:s for s in c['sources']}
        require(len(sources)==len(c['sources']) and sources,'Unique source ledger')
        for s in sources.values():
            require(all(isinstance(s.get(k),str) and s[k].strip() for k in ('id','title','url','kind','access','supports')),'Every source needs provenance and exact access limits')
            u=urlparse(s['url']);require(u.scheme=='https' and u.netloc and not u.username and not u.password,'Sources are explicit HTTPS linkouts')
        require([m['id'] for m in c['modules']]==inv['modules'][c['id']],c['id']+' exact modules and order')
        for m in c['modules']:
            key=m['id']
            for k in ('title','summary','integration'): bi(m[k],key+':'+k)
            for k in ('objectives','furtherStudy'): bi(m[k],key+':'+k,True)
            require(len(m['objectives']['en'])>=3,key+' observable learning objectives')
            require(all(p in all_ids for p in m['prerequisites']),key+' real prerequisites')
            related=m.get('relatedModules',[])
            require(isinstance(related,list) and len(set(related))==len(related) and all(p in all_ids and p!=key for p in related),key+' real distinct related course units')
            require(isinstance(m['minutes'],int) and 10<=m['minutes']<=180,key+' bounded suggested study time')
            require(len(m['sections'])>=5,key+' sustained explanation')
            require(len({s['id'] for s in m['sections']})==len(m['sections']),key+' unique teaching anchors')
            if key=='clinical-risk-referral':require('help-now' in {s['id'] for s in m['sections']},'Risk lesson retains its explicit help section')
            for s in m['sections']:
                require(re.fullmatch(r'[a-z0-9-]+',s['id']),key+' safe section id')
                require(s['id'] not in {'main','worked-case','teaching-answers','readings','course-objectives','course-misunderstandings','course-exercise','course-connections','course-related','course-references'},key+' section avoids reserved page anchors')
                bi(s['title'],key+' heading');bi(s['paragraphs'],key+' teaching',True)
                require(len(s['paragraphs']['en'])==len(s['paragraphs']['pa']),key+' matching bilingual teaching paragraphs')
                require(isinstance(s['sourceIds'],list) and all(x in sources for x in s['sourceIds']),key+' valid section source references')
                require(s['sourceIds'] or s.get('kind')=='original-teaching',key+' source-linked facts or explicitly original teaching')
            case=m['caseStudy']
            for k in ('title','scenario','transfer'): bi(case[k],key+' case '+k)
            bi(case['analysis'],key+' case analysis',True)
            require(len(case['analysis']['en'])>=2,key+' reasoned worked example')
            require(len(m['checks'])>=3,key+' teaching answers')
            for q in m['checks']:
                for k in ('question','answer','rationale'): bi(q[k],key+' check '+k)
            require(len(m['misunderstandings'])>=2,key+' common misreadings')
            for q in m['misunderstandings']:
                for k in ('claim','response'): bi(q[k],key+' misunderstanding '+k)
            for k in ('title','limits'): bi(m['exercise'][k],key+' exercise '+k)
            bi(m['exercise']['instructions'],key+' exercise instructions',True)
            require(m['readings'],key+' assigned reading')
            for r in m['readings']:
                require(r['source'] in sources and r['locator'].strip(),key+' specific reading source')
                bi(r['purpose'],key+' reading purpose')
            require(m['coverage'],key+' declared coverage')
            for cv in m['coverage']:
                require(all(cv.get(k) for k in ('work','range','type')),key+' coverage identifiers')
                bi(cv['note'],key+' coverage note')
            for r in m['referenceLinks']:
                bi(r['label'],key+' reference label')
                require(r['href'].startswith('../') and not r['href'].startswith('../../'),key+' reference stays in Mind Room')
                target=(ROOM/r['href'].split('#')[0]).resolve()
                require(target.is_file() and target.parent==ROOT/'psychology',key+' existing reference target '+r['href'])
            require(english_words(m)>=1000,key+' needs at least 1000 words of substantive teaching/case/answer content')
            require(punjabi_characters(m)>=3000,key+' needs substantive Gurmukhi teaching/case/answer content')
    modules={m['id']:m for c in courses for m in c['modules']}
    visiting,visited=set(),set()
    def visit(key):
        require(key not in visiting,'Prerequisite cycle at '+key)
        if key in visited:return
        visiting.add(key)
        for previous in modules[key]['prerequisites']:visit(previous)
        visiting.remove(key);visited.add(key)
    for key in modules:visit(key)
    return courses,inv

def header(lang,kicker,title,summary):
    return '<header class="course-hero"><p class="eyebrow">'+esc(kicker)+'</p><h1>'+esc(title)+'</h1><p class="lede">'+esc(summary)+'</p></header>'
def shell(key,lang,title,body):
    other='pa' if lang=='en' else 'en'
    return f'''<!doctype html>
<html lang="{lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="{CSP}"><meta name="referrer" content="no-referrer"><meta name="color-scheme" content="dark light"><meta name="description" content="{esc(title)} · {tr(lang,'Original, source-linked learning with worked cases and teaching answers.','ਮੌਲਿਕ ਸਿੱਖਿਆ, ਸਰੋਤ, ਸਮਝਾਏ ਉਦਾਹਰਨ ਅਤੇ ਸਵਾਲਾਂ ਦੇ ਜਵਾਬ।')}"><title>{esc(title)} · ਮਨ · The Mind</title><link rel="stylesheet" href="../room.css"><link rel="stylesheet" href="course.css"></head>
<body class="course-page"><a class="skip" href="#main">{tr(lang,'Skip to content','ਸਿੱਧਾ ਪਾਠ ਵੱਲ ਜਾਓ')}</a><header class="topbar"><div class="shell"><a class="brand" href="../{fn('index',lang)}">ਮਨ · The Mind<small>{tr(lang,'Learning courses','ਅਧਿਐਨ ਦੇ ਪਾਠਕ੍ਰਮ')}</small></a><nav class="top-actions" aria-label="{tr(lang,'Course navigation','ਪਾਠਕ੍ਰਮ ਦੇ ਰਸਤੇ')}">{link('index',lang,tr(lang,'All courses','ਸਾਰੇ ਪਾਠਕ੍ਰਮ'))}{help_link(lang)}<a lang="{other}" hreflang="{other}" href="{esc(fn(key,other))}">{'ਪੰਜਾਬੀ' if other=='pa' else 'English'}</a></nav></div></header>
<main class="shell course-main" id="main">{body}</main><footer class="footer"><div class="shell"><nav aria-label="{tr(lang,'Learning library','ਅਧਿਐਨ ਲਾਇਬ੍ਰੇਰੀ')}">{link('index',lang,tr(lang,'Courses','ਪਾਠਕ੍ਰਮ'))}{link('coverage',lang,tr(lang,'Coverage and further learning','ਦਾਇਰਾ ਅਤੇ ਅੱਗੇ ਦਾ ਅਧਿਐਨ'))}{link('sources',lang,tr(lang,'Sources and access','ਸਰੋਤ ਅਤੇ ਪਹੁੰਚ'))}<a href="../{fn('paths',lang)}">{tr(lang,'Quick reference paths','ਸੰਖੇਪ ਹਵਾਲਿਆਂ ਦੇ ਰਾਹ')}</a></nav><p>{tr(lang,'Original educational writing · AI-assisted editorial draft. Clinical and fluent Punjabi review remain pending. No account, personal records, grading or completion tracking.','ਮੌਲਿਕ ਸਿੱਖਿਆਤਮਕ ਲਿਖਤ · AI ਦੀ ਮਦਦ ਨਾਲ ਬਣਿਆ ਸੰਪਾਦਕੀ ਖਰੜਾ। ਕਲੀਨਿਕਲ ਅਤੇ ਸੁਚੱਜੀ ਪੰਜਾਬੀ ਦੀ ਸਮੀਖਿਆ ਬਾਕੀ ਹੈ। ਕੋਈ ਖਾਤਾ, ਨਿੱਜੀ ਰਿਕਾਰਡ, ਅੰਕ ਜਾਂ ਪੂਰਾ ਕਰਨ ਦੀ ਨਿਗਰਾਨੀ ਨਹੀਂ।')}</p></div></footer></body></html>
'''

def source_links(c,ids,lang):
    if not ids: return '<p class="source-note">'+tr(lang,'Original teaching and interpretation. Use the assigned readings to examine the comparison.','ਮੌਲਿਕ ਸਿੱਖਿਆ ਅਤੇ ਵਿਆਖਿਆ। ਤੁਲਨਾ ਪਰਖਣ ਲਈ ਦਿੱਤੀ ਪੜ੍ਹਤ ਵਰਤੋ।')+'</p>'
    sources={s['id']:s for s in c['sources']}
    return '<p class="source-note">'+tr(lang,'Sources: ','ਸਰੋਤ: ')+' · '.join('<a href="'+esc(fn('sources',lang)+'#'+c['id']+'-'+i)+'"><span lang="en">'+esc(sources[i]['title'])+'</span>'+tr(lang,' — access record',' — ਪਹੁੰਚ ਰਿਕਾਰਡ')+'</a>' for i in ids)+'</p>'
def module_list(c,lang):
    return '<ol class="module-list">'+''.join('<li>'+link(m['id'],lang,m['title'][lang])+'<p>'+esc(m['summary'][lang])+'</p></li>' for m in c['modules'])+'</ol>'
def index_page(courses,lang):
    out=header(lang,tr(lang,'Read · reason · apply','ਪੜ੍ਹੋ · ਵਿਚਾਰੋ · ਵਰਤੋਂ'),tr(lang,'Learn in depth','ਡੂੰਘਾਈ ਨਾਲ ਸਿੱਖੋ'),tr(lang,'Three connected courses, 70 substantial lessons. Begin with AA, study the foundations therapists learn, and examine the books through cases, evidence and interpretation.','ਤਿੰਨ ਜੁੜੇ ਪਾਠਕ੍ਰਮ, 70 ਵਿਸਥਾਰ ਵਾਲੇ ਪਾਠ। AA ਤੋਂ ਸ਼ੁਰੂ ਕਰੋ, ਥੈਰੇਪਿਸਟਾਂ ਦੀ ਸਿੱਖਿਆ ਦੇ ਆਧਾਰ ਪੜ੍ਹੋ ਅਤੇ ਉਦਾਹਰਨਾਂ, ਸਬੂਤਾਂ ਅਤੇ ਵਿਆਖਿਆ ਰਾਹੀਂ ਕਿਤਾਬਾਂ ਨੂੰ ਸਮਝੋ।'))
    out+='<div class="course-cards">'
    for c in courses:
        out+='<article><p class="eyebrow">'+str(len(c['modules']))+' '+tr(lang,'LESSONS','ਪਾਠ')+'</p><h2>'+link(c['id'],lang,c['title'][lang])+'</h2><p>'+esc(c['summary'][lang])+'</p>'+link(c['modules'][0]['id'],lang,tr(lang,'Begin the course','ਪਾਠਕ੍ਰਮ ਸ਼ੁਰੂ ਕਰੋ'),'button-link')+'</article>'
    out+='</div><section class="learning-method"><h2>'+tr(lang,'A way to study','ਪੜ੍ਹਨ ਦਾ ਤਰੀਕਾ')+'</h2>'+items([tr(lang,'Read the objectives, then work through the explanation and fictional case.','ਉਦੇਸ਼ ਪੜ੍ਹੋ, ਫਿਰ ਵਿਆਖਿਆ ਅਤੇ ਕਲਪਿਤ ਉਦਾਹਰਨ ਨੂੰ ਸਮਝੋ।'),tr(lang,'Explain your answer before opening each teaching answer. The reasoning matters more than matching words.','ਹਰ ਸਮਝਾਉਣ ਵਾਲਾ ਜਵਾਬ ਖੋਲ੍ਹਣ ਤੋਂ ਪਹਿਲਾਂ ਆਪਣਾ ਜਵਾਬ ਦੱਸੋ। ਲਫ਼ਜ਼ ਮਿਲਾਉਣ ਤੋਂ ਵੱਧ ਤਰਕ ਮਹੱਤਵ ਰੱਖਦਾ ਹੈ।'),tr(lang,'Use the assigned primary reading beside the lesson. Book companions identify what was inspected; they do not contain the books or recordings.','ਪਾਠ ਦੇ ਨਾਲ ਦਿੱਤੀ ਮੁੱਢਲੀ ਪੜ੍ਹਤ ਵਰਤੋ। ਕਿਤਾਬਾਂ ਦੇ ਸਾਥੀ ਪਾਠ ਦੱਸਦੇ ਹਨ ਕਿ ਕੀ ਵੇਖਿਆ ਗਿਆ ਹੈ; ਉਨ੍ਹਾਂ ਵਿੱਚ ਪੂਰੀਆਂ ਕਿਤਾਬਾਂ ਜਾਂ ਰਿਕਾਰਡਿੰਗਾਂ ਨਹੀਂ ਹਨ।'),tr(lang,'Compare perspectives without making them one theory. AA, clinical psychology, an author’s interpretation and Gurbani retain their own meanings.','ਪਹੁੰਚਾਂ ਦੀ ਤੁਲਨਾ ਕਰੋ ਪਰ ਉਨ੍ਹਾਂ ਨੂੰ ਇੱਕ ਸਿਧਾਂਤ ਨਾ ਬਣਾਓ। AA, ਕਲੀਨਿਕਲ ਮਨੋਵਿਗਿਆਨ, ਲੇਖਕ ਦੀ ਵਿਆਖਿਆ ਅਤੇ ਗੁਰਬਾਣੀ ਦੇ ਆਪਣੇ ਅਰਥ ਕਾਇਮ ਹਨ।')])+'</section>'
    out+='<aside class="editorial"><h2>'+tr(lang,'Learning and professional practice','ਸਿੱਖਿਆ ਅਤੇ ਪੇਸ਼ੇਵਰ ਅਭਿਆਸ')+'</h2><p>'+tr(lang,'These courses explain professional concepts and reasoning. Clinical competence also requires supervised practice, observed feedback, formal assessment and jurisdiction-specific training. The coverage map distinguishes in-app learning, assigned reading and work that needs a qualified setting.','ਇਹ ਪਾਠਕ੍ਰਮ ਪੇਸ਼ੇਵਰ ਧਾਰਨਾਵਾਂ ਅਤੇ ਤਰਕ ਨੂੰ ਸਮਝਾਉਂਦੇ ਹਨ। ਕਲੀਨਿਕਲ ਯੋਗਤਾ ਲਈ ਨਿਗਰਾਨੀ ਹੇਠ ਅਭਿਆਸ, ਵੇਖੇ ਕੰਮ ਉੱਤੇ ਫੀਡਬੈਕ, ਰਸਮੀ ਮੁਲਾਂਕਣ ਅਤੇ ਖੇਤਰ ਅਨੁਸਾਰ ਸਿਖਲਾਈ ਵੀ ਚਾਹੀਦੀ ਹੈ। ਦਾਇਰੇ ਦੀ ਸੂਚੀ ਇੱਥੋਂ ਦੀ ਸਿੱਖਿਆ, ਦਿੱਤੀ ਪੜ੍ਹਤ ਅਤੇ ਯੋਗ ਮਾਹਰ ਵਾਲੇ ਮਾਹੌਲ ਵਿੱਚ ਕਰਨ ਵਾਲੇ ਕੰਮ ਨੂੰ ਵੱਖ ਕਰਦੀ ਹੈ।')+'</p>'+link('coverage',lang,tr(lang,'Open the coverage map','ਦਾਇਰੇ ਦੀ ਸੂਚੀ ਖੋਲ੍ਹੋ'))+'</aside>'
    for c in courses:
        out+='<section class="course-directory"><h2>'+link(c['id'],lang,c['title'][lang])+'</h2>'+module_list(c,lang)+'</section>'
    return out

def course_page(c,lang):
    out=header(lang,str(len(c['modules']))+' '+tr(lang,'substantial lessons','ਵਿਸਥਾਰ ਵਾਲੇ ਪਾਠ'),c['title'][lang],c['summary'][lang])
    out+='<div class="reading-width"><p>'+esc(c['audience'][lang])+'</p>'+paras(c['orientation'][lang])+'<h2>'+tr(lang,'Before you begin','ਸ਼ੁਰੂ ਕਰਨ ਤੋਂ ਪਹਿਲਾਂ')+'</h2>'+items(c['prerequisites'][lang])+'</div>'+module_list(c,lang)
    return out

def module_page(c,m,lang,all_modules):
    index=c['modules'].index(m)
    toc=[('course-objectives',tr(lang,'Learning objectives','ਸਿੱਖਣ ਦੇ ਉਦੇਸ਼'))]
    toc += [(s['id'],s['title'][lang]) for s in m['sections']]
    toc += [('worked-case',tr(lang,'Worked case','ਸਮਝਾਇਆ ਉਦਾਹਰਨ')),('course-misunderstandings',tr(lang,'Common misunderstandings','ਆਮ ਗ਼ਲਤਫ਼ਹਿਮੀਆਂ')),('course-exercise',tr(lang,'Optional learning exercise','ਆਪਣੀ ਮਰਜ਼ੀ ਦਾ ਸਿੱਖਣ ਅਭਿਆਸ')),('teaching-answers',tr(lang,'Questions and teaching answers','ਸਵਾਲ ਅਤੇ ਸਮਝਾਉਣ ਵਾਲੇ ਜਵਾਬ')),('course-connections',tr(lang,'Connect the ideas','ਵਿਚਾਰਾਂ ਨੂੰ ਜੋੜੋ')),('readings',tr(lang,'Assigned reading','ਦਿੱਤੀ ਪੜ੍ਹਤ'))]
    if m.get('relatedModules'):toc.append(('course-related',tr(lang,'Related course learning','ਸੰਬੰਧਿਤ ਪਾਠਕ੍ਰਮ ਦਾ ਅਧਿਐਨ')))
    if m['referenceLinks']:toc.append(('course-references',tr(lang,'Related reference lessons','ਸੰਬੰਧਿਤ ਹਵਾਲਾ ਪਾਠ')))
    out='<nav class="breadcrumbs" aria-label="'+tr(lang,'Course location','ਪਾਠਕ੍ਰਮ ਵਿੱਚ ਥਾਂ')+'">'+link(c['id'],lang,c['title'][lang])+'</nav>'
    out+=header(lang,tr(lang,'Lesson ','ਪਾਠ ')+str(index+1)+tr(lang,' of ',' / ')+str(len(c['modules'])),m['title'][lang],m['summary'][lang])
    out+='<p class="quiet-note">'+tr(lang,'Suggested study time: ','ਸੁਝਾਇਆ ਅਧਿਐਨ ਸਮਾਂ: ')+str(m['minutes'])+tr(lang,' minutes, plus assigned reading. Take the time you need.',' ਮਿੰਟ ਅਤੇ ਦਿੱਤੀ ਪੜ੍ਹਤ। ਆਪਣੀ ਲੋੜ ਮੁਤਾਬਕ ਸਮਾਂ ਲਵੋ।')+'</p>'
    out+='<div class="course-layout"><aside class="contents"><nav aria-label="'+tr(lang,'On this page','ਇਸ ਪੰਨੇ ਉੱਤੇ')+'"><h2>'+tr(lang,'In this lesson','ਇਸ ਪਾਠ ਵਿੱਚ')+'</h2><ol>'+''.join('<li><a href="#'+esc(anchor)+'">'+esc(label)+'</a></li>' for anchor,label in toc)+'</ol></nav></aside><article class="course-reading">'
    out+='<section class="objectives" id="course-objectives"><h2>'+tr(lang,'After studying, explain…','ਪੜ੍ਹਨ ਤੋਂ ਬਾਅਦ ਸਮਝਾਓ…')+'</h2>'+items(m['objectives'][lang])
    if m['prerequisites']:
        out+='<p>'+tr(lang,'Helpful preparation: ','ਮਦਦਗਾਰ ਤਿਆਰੀ: ')+' · '.join(link(k,lang,all_modules[k]['title'][lang]) for k in m['prerequisites'])+'</p>'
    out+='</section>'
    for s in m['sections']:
        out+='<section class="teaching-section" id="'+esc(s['id'])+'"><h2>'+esc(s['title'][lang])+'</h2>'+paras(s['paragraphs'][lang])+('<p>'+help_link(lang)+'</p>' if s['id']=='help-now' else '')+source_links(c,s['sourceIds'],lang)+'</section>'
    cs=m['caseStudy']
    out+='<section class="worked-case" id="worked-case"><p class="eyebrow">'+tr(lang,'Fictional example · original teaching','ਕਲਪਿਤ ਉਦਾਹਰਨ · ਮੌਲਿਕ ਸਿੱਖਿਆ')+'</p><h2>'+esc(cs['title'][lang])+'</h2><p>'+esc(cs['scenario'][lang])+'</p><h3>'+tr(lang,'Reasoning through the case','ਉਦਾਹਰਨ ਨੂੰ ਤਰਕ ਨਾਲ ਸਮਝਣਾ')+'</h3>'+paras(cs['analysis'][lang])+'<h3>'+tr(lang,'Apply the distinction elsewhere','ਇਸ ਫ਼ਰਕ ਨੂੰ ਹੋਰ ਹਾਲਤ ਵਿੱਚ ਵਰਤੋ')+'</h3><p>'+esc(cs['transfer'][lang])+'</p></section>'
    out+='<section id="course-misunderstandings"><h2>'+tr(lang,'Common misunderstandings','ਆਮ ਗ਼ਲਤਫ਼ਹਿਮੀਆਂ')+'</h2><dl class="misunderstandings">'
    for q in m['misunderstandings']:out+='<dt>'+esc(q['claim'][lang])+'</dt><dd>'+esc(q['response'][lang])+'</dd>'
    ex=m['exercise']
    out+='</dl></section><section class="learning-exercise" id="course-exercise"><p class="eyebrow">'+tr(lang,'Optional learning exercise','ਆਪਣੀ ਮਰਜ਼ੀ ਦਾ ਸਿੱਖਣ ਅਭਿਆਸ')+'</p><h2>'+esc(ex['title'][lang])+'</h2>'+items(ex['instructions'][lang])+'<p class="quiet-note">'+esc(ex['limits'][lang])+'</p></section>'
    out+='<section id="teaching-answers"><h2>'+tr(lang,'Questions and teaching answers','ਸਵਾਲ ਅਤੇ ਸਮਝਾਉਣ ਵਾਲੇ ਜਵਾਬ')+'</h2><p>'+tr(lang,'Pause and explain your reasoning. Open an answer when ready. These questions teach concepts; they do not test your mental health or record a score.','ਰੁਕ ਕੇ ਆਪਣਾ ਤਰਕ ਦੱਸੋ। ਤਿਆਰ ਹੋਣ ਉੱਤੇ ਜਵਾਬ ਖੋਲ੍ਹੋ। ਇਹ ਸਵਾਲ ਧਾਰਨਾਵਾਂ ਸਿਖਾਉਂਦੇ ਹਨ; ਤੁਹਾਡੀ ਮਾਨਸਿਕ ਸਿਹਤ ਦੀ ਜਾਂਚ ਨਹੀਂ ਕਰਦੇ ਅਤੇ ਅੰਕ ਨਹੀਂ ਰੱਖਦੇ।')+'</p>'
    for i,q in enumerate(m['checks']):
        out+='<div class="teaching-check"><h3>'+esc(q['question'][lang])+'</h3><details><summary>'+tr(lang,'Read the teaching answer','ਸਮਝਾਉਣ ਵਾਲਾ ਜਵਾਬ ਪੜ੍ਹੋ')+'</summary><p>'+esc(q['answer'][lang])+'</p><p><strong>'+tr(lang,'Why: ','ਕਿਉਂ: ')+'</strong>'+esc(q['rationale'][lang])+'</p></details></div>'
    out+='</section><section id="course-connections"><h2>'+tr(lang,'Connect the ideas','ਵਿਚਾਰਾਂ ਨੂੰ ਜੋੜੋ')+'</h2><p>'+esc(m['integration'][lang])+'</p></section><section id="readings"><h2>'+tr(lang,'Assigned reading and source access','ਦਿੱਤੀ ਪੜ੍ਹਤ ਅਤੇ ਸਰੋਤਾਂ ਦੀ ਪਹੁੰਚ')+'</h2><ul class="readings">'
    sources={s['id']:s for s in c['sources']}
    for r in m['readings']:
        s=sources[r['source']]
        record='<p class="source-note"><a href="'+esc(fn('sources',lang)+'#'+c['id']+'-'+r['source'])+'">'+tr(lang,'Source access record','ਸਰੋਤ ਦੀ ਪਹੁੰਚ ਦਾ ਰਿਕਾਰਡ')+': <span lang="en">'+esc(s['title'])+'</span></a></p>'
        out+='<li><a href="'+esc(s['url'])+'" rel="noreferrer" lang="en">'+esc(s['title'])+'</a><p class="reading-locator" lang="en">'+esc(r['locator'])+'</p><p>'+esc(r['purpose'][lang])+'</p>'+record+'</li>'
    out+='</ul><h3>'+tr(lang,'Take the learning further','ਅਧਿਐਨ ਨੂੰ ਹੋਰ ਅੱਗੇ ਲਿਜਾਓ')+'</h3>'+items(m['furtherStudy'][lang])+'</section>'
    if m.get('relatedModules'):
        out+='<section id="course-related"><h2>'+tr(lang,'Related course learning','ਸੰਬੰਧਿਤ ਪਾਠਕ੍ਰਮ ਦਾ ਅਧਿਐਨ')+'</h2><ul>'+''.join('<li>'+link(key,lang,all_modules[key]['title'][lang])+'</li>' for key in m['relatedModules'])+'</ul></section>'
    if m['referenceLinks']:
        out+='<section id="course-references"><h2>'+tr(lang,'Related reference lessons','ਸੰਬੰਧਿਤ ਹਵਾਲਾ ਪਾਠ')+'</h2><ul>'
        for r in m['referenceLinks']:
            href=reference_href(r['href'],lang)
            out+='<li><a href="'+esc(href)+'">'+esc(r['label'][lang])+'</a></li>'
        out+='</ul></section>'
    out+='<nav class="step-nav" aria-label="'+tr(lang,'Previous and next lesson','ਪਿਛਲਾ ਅਤੇ ਅਗਲਾ ਪਾਠ')+'">'
    if index:out+=link(c['modules'][index-1]['id'],lang,tr(lang,'Previous: ','ਪਿਛਲਾ: ')+c['modules'][index-1]['title'][lang])
    if index+1<len(c['modules']):out+=link(c['modules'][index+1]['id'],lang,tr(lang,'Next: ','ਅਗਲਾ: ')+c['modules'][index+1]['title'][lang])
    else:out+=link(c['id'],lang,tr(lang,'Return to course contents','ਪਾਠਕ੍ਰਮ ਦੀ ਸੂਚੀ ਵੱਲ ਮੁੜੋ'))
    return out+'</nav></article></div>'

AA_CHAPTERS=[('The Doctor’s Opinion','xxv–xxxii','aa-core-doctors-opinion'),('Bill’s Story','1–16','aa-core-bills-story'),('There Is a Solution','17–29','aa-core-solution'),('More About Alcoholism','30–43','aa-core-more-about-alcoholism'),('We Agnostics','44–57','aa-core-agnostics'),('How It Works','58–71','aa-core-step-04'),('Into Action','72–88','aa-core-step-05'),('Working With Others','89–103','aa-core-working-with-others'),('To Wives','104–121','aa-core-to-wives'),('The Family Afterward','122–135','aa-core-family-afterward'),('To Employers','136–150','aa-core-to-employers'),('A Vision for You','151–164','aa-core-vision-spiritual-experience'),('Appendix II: Spiritual Experience','567–568','aa-core-vision-spiritual-experience')]
def coverage_page(courses,lang):
    out=header(lang,tr(lang,'Make the scope visible','ਦਾਇਰਾ ਸਪਸ਼ਟ ਰੱਖੋ'),tr(lang,'What is covered, and how to go further','ਕੀ ਸ਼ਾਮਲ ਹੈ ਅਤੇ ਅੱਗੇ ਕਿਵੇਂ ਵਧਣਾ ਹੈ'),tr(lang,'A complete map of this release’s learning units, source assignments and limits. Reading a topic is different from demonstrating a clinical skill.','ਇਸ ਸੰਸਕਰਣ ਦੇ ਸਿੱਖਣ ਵਾਲੇ ਪਾਠਾਂ, ਦਿੱਤੇ ਸਰੋਤਾਂ ਅਤੇ ਹੱਦਾਂ ਦੀ ਪੂਰੀ ਸੂਚੀ। ਵਿਸ਼ਾ ਪੜ੍ਹਨਾ ਅਤੇ ਕਲੀਨਿਕਲ ਹੁਨਰ ਵਿਖਾਉਣਾ ਵੱਖਰੇ ਕੰਮ ਹਨ।'))
    out+='<section class="reading-width"><h2>'+tr(lang,'Three kinds of learning','ਸਿੱਖਣ ਦੇ ਤਿੰਨ ਰੂਪ')+'</h2>'+items([tr(lang,'Inside the room: original explanation, fictional worked cases, common misunderstandings, exercises and teaching answers. All 70 units are written; none is a placeholder.','ਕਮਰੇ ਦੇ ਅੰਦਰ: ਮੌਲਿਕ ਵਿਆਖਿਆ, ਕਲਪਿਤ ਸਮਝਾਏ ਉਦਾਹਰਨ, ਆਮ ਗ਼ਲਤਫ਼ਹਿਮੀਆਂ, ਅਭਿਆਸ ਅਤੇ ਸਮਝਾਉਣ ਵਾਲੇ ਜਵਾਬ। ਸਾਰੇ 70 ਪਾਠ ਲਿਖੇ ਹੋਏ ਹਨ; ਕੋਈ ਖ਼ਾਲੀ ਥਾਂ ਨਹੀਂ।'),tr(lang,'Alongside the room: the actual book, article, guideline or authorized recording. Source ledgers identify catalogs, excerpts and full guidance separately. A listed chapter is an assigned reading anchor, not a claim that its complete text was reproduced or inspected.','ਕਮਰੇ ਦੇ ਨਾਲ: ਅਸਲ ਕਿਤਾਬ, ਲੇਖ, ਮਾਰਗਦਰਸ਼ਨ ਜਾਂ ਅਧਿਕਾਰਤ ਰਿਕਾਰਡਿੰਗ। ਸਰੋਤ-ਸੂਚੀਆਂ ਕੈਟਾਲਾਗ, ਹਿੱਸਿਆਂ ਅਤੇ ਪੂਰੇ ਮਾਰਗਦਰਸ਼ਨ ਨੂੰ ਵੱਖ ਦੱਸਦੀਆਂ ਹਨ। ਦਰਜ ਅਧਿਆਇ ਦਿੱਤੀ ਪੜ੍ਹਤ ਦਾ ਹਵਾਲਾ ਹੈ, ਉਸ ਦਾ ਪੂਰਾ ਪਾਠ ਇੱਥੇ ਦਿੱਤੇ ਜਾਂ ਵੇਖੇ ਜਾਣ ਦਾ ਦਾਅਵਾ ਨਹੀਂ।'),tr(lang,'In a qualified training setting: observed interviewing, use of restricted assessment instruments, diagnosis, treatment delivery, clinical risk decisions, placement work and supervision. These are explained here but are not certified or practised on people through this site.','ਯੋਗ ਸਿਖਲਾਈ ਵਾਲੇ ਮਾਹੌਲ ਵਿੱਚ: ਨਿਗਰਾਨੀ ਹੇਠ ਇੰਟਰਵਿਊ, ਸੀਮਤ ਮੁਲਾਂਕਣ ਸਾਧਨਾਂ ਦੀ ਵਰਤੋਂ, ਨਿਦਾਨ, ਇਲਾਜ, ਕਲੀਨਿਕਲ ਖ਼ਤਰੇ ਦੇ ਫ਼ੈਸਲੇ, ਮੈਦਾਨੀ ਕੰਮ ਅਤੇ ਨਿਗਰਾਨੀ। ਇੱਥੇ ਇਹ ਸਮਝਾਏ ਜਾਂਦੇ ਹਨ ਪਰ ਪ੍ਰਮਾਣਿਤ ਨਹੀਂ ਕੀਤੇ ਜਾਂਦੇ ਅਤੇ ਇਸ ਸਾਈਟ ਰਾਹੀਂ ਲੋਕਾਂ ਉੱਤੇ ਅਭਿਆਸ ਨਹੀਂ ਕਰਵਾਇਆ ਜਾਂਦਾ।')])+'</section>'
    out+='<section><h2>'+tr(lang,'Big Book: the core through page 164','ਬਿਗ ਬੁੱਕ: ਪੰਨਾ 164 ਤੱਕ ਦਾ ਮੁੱਖ ਭਾਗ')+'</h2><p>'+tr(lang,'Fourth-edition page references. The later personal-story collection is outside this course’s focus. Bill’s Story is inside the first 164 pages; its lesson examines ideas and reasoning without retelling the narrative.','ਚੌਥੇ ਸੰਸਕਰਣ ਦੇ ਪੰਨਾ-ਹਵਾਲੇ। ਬਾਅਦ ਦੀਆਂ ਨਿੱਜੀ ਕਹਾਣੀਆਂ ਦਾ ਸੰਗ੍ਰਹਿ ਇਸ ਪਾਠਕ੍ਰਮ ਦਾ ਕੇਂਦਰ ਨਹੀਂ। Bill’s Story ਪਹਿਲੇ 164 ਪੰਨਿਆਂ ਵਿੱਚ ਹੈ; ਉਸ ਦਾ ਪਾਠ ਕਹਾਣੀ ਦੁਹਰਾਉਣ ਦੀ ਥਾਂ ਵਿਚਾਰਾਂ ਅਤੇ ਤਰਕ ਨੂੰ ਸਮਝਦਾ ਹੈ।')+'</p><div class="table-scroll"><table><caption>'+tr(lang,'Every core chapter has a learning route','ਹਰ ਮੁੱਖ ਅਧਿਆਇ ਲਈ ਸਿੱਖਣ ਦਾ ਰਾਹ')+'</caption><thead><tr><th>'+tr(lang,'Primary reading','ਮੁੱਢਲੀ ਪੜ੍ਹਤ')+'</th><th>'+tr(lang,'Pages','ਪੰਨੇ')+'</th><th>'+tr(lang,'Begin the teaching','ਪਾਠ ਸ਼ੁਰੂ ਕਰੋ')+'</th></tr></thead><tbody>'
    by_id={m['id']:m for c in courses for m in c['modules']}
    for title,pages,key in AA_CHAPTERS:out+='<tr><th scope="row" lang="en">'+esc(title)+'</th><td>'+esc(pages)+'</td><td>'+link(key,lang,by_id[key]['title'][lang])+'</td></tr>'
    out+='</tbody></table></div><p>'+tr(lang,'How It Works and Into Action continue through the individual Step lessons. Steps 1–12 each have a separate unit. Traditions, Concepts and Joe and Charlie have additional study units.','How It Works ਅਤੇ Into Action ਦਾ ਅਧਿਐਨ ਵੱਖਰੇ ਕਦਮਾਂ ਦੇ ਪਾਠਾਂ ਵਿੱਚ ਜਾਰੀ ਹੈ। ਕਦਮ 1–12 ਦਾ ਹਰ ਇੱਕ ਵੱਖਰਾ ਪਾਠ ਹੈ। ਪਰੰਪਰਾਵਾਂ, ਧਾਰਨਾਵਾਂ ਅਤੇ ਜੋਅ ਤੇ ਚਾਰਲੀ ਲਈ ਹੋਰ ਅਧਿਐਨ ਪਾਠ ਹਨ।')+'</p><p><a href="https://www.aa.org/the-big-book" rel="noreferrer">'+tr(lang,'Official AA text, contents and audio','AA ਦਾ ਅਧਿਕਾਰਤ ਪਾਠ, ਸੂਚੀ ਅਤੇ ਆਡੀਓ')+'</a></p></section>'
    for c in courses:
        out+='<section><h2>'+esc(c['title'][lang])+'</h2><div class="coverage-list">'
        for m in c['modules']:
            out+='<article><h3>'+link(m['id'],lang,m['title'][lang])+'</h3><ul>'
            for cv in m['coverage']:out+='<li><span lang="en">'+esc(cv['work']+' · '+cv['range'])+'</span><p>'+esc(cv['note'][lang])+'</p></li>'
            out+='</ul></article>'
        out+='</div></section>'
    return out

def sources_page(courses,lang):
    out=header(lang,tr(lang,'Provenance and interpretation','ਸਰੋਤ ਅਤੇ ਵਿਆਖਿਆ'),tr(lang,'Sources and what was inspected','ਸਰੋਤ ਅਤੇ ਕੀ ਵੇਖਿਆ ਗਿਆ'),tr(lang,'Source records distinguish original texts, standards, guidelines, research, author frameworks and recording catalogs. Titles and technical access notes retain their English wording.','ਸਰੋਤ ਰਿਕਾਰਡ ਮੂਲ ਪਾਠ, ਮਾਪਦੰਡ, ਮਾਰਗਦਰਸ਼ਨ, ਖੋਜ, ਲੇਖਕ ਦੀ ਪਹੁੰਚ ਅਤੇ ਰਿਕਾਰਡਿੰਗ ਕੈਟਾਲਾਗ ਨੂੰ ਵੱਖ ਕਰਦੇ ਹਨ। ਸਿਰਲੇਖ ਅਤੇ ਤਕਨੀਕੀ ਪਹੁੰਚ-ਨੋਟ ਅੰਗਰੇਜ਼ੀ ਵਿੱਚ ਕਾਇਮ ਹਨ।'))
    for c in courses:
        out+='<section><h2>'+esc(c['title'][lang])+'</h2><ol class="source-list">'
        for s in c['sources']:
            out+='<li id="'+esc(c['id']+'-'+s['id'])+'"><a lang="en" href="'+esc(s['url'])+'" rel="noreferrer">'+esc(s['title'])+'</a><p class="tag" lang="en">'+esc(s['kind'])+'</p><p lang="en"><strong>Access inspected: </strong>'+esc(s['access'])+'</p><p lang="en"><strong>Supports: </strong>'+esc(s['supports'])+'</p></li>'
        out+='</ol></section>'
    return out

def build():
    from mind_connections import connect_page
    courses,inv=load();modules={m['id']:m for c in courses for m in c['modules']};outputs={}
    for lang in LANGS:
        pages={'index':(tr(lang,'Learn in depth','ਡੂੰਘਾਈ ਨਾਲ ਸਿੱਖੋ'),index_page(courses,lang)),'coverage':(tr(lang,'Coverage and further learning','ਦਾਇਰਾ ਅਤੇ ਅੱਗੇ ਦਾ ਅਧਿਐਨ'),coverage_page(courses,lang)),'sources':(tr(lang,'Sources and access','ਸਰੋਤ ਅਤੇ ਪਹੁੰਚ'),sources_page(courses,lang))}
        for c in courses:
            pages[c['id']]=(c['title'][lang],course_page(c,lang))
            for m in c['modules']:pages[m['id']]=(m['title'][lang],module_page(c,m,lang,modules))
        for key,(title,body) in pages.items():
            relative='psychology/courses/'+fn(key,lang)
            outputs[relative]=connect_page(ROOT,relative,shell(key,lang,title,body).encode())
    require(sorted(outputs)==inv['pages'],'Exact complete course HTML inventory')
    catalog={'schema':'glp.mind.courses.v1','buildDate':'2026-11-29','editorialStatus':'AI_ASSISTED_DRAFT_CONTENT_REVIEW_PENDING','languages':list(LANGS),'moduleCount':len(modules),'htmlPages':len(inv['pages']),'sourceCount':sum(len(c['sources']) for c in courses),'englishTeachingWords':sum(english_words(m) for m in modules.values()),'punjabiTeachingCharacters':sum(punjabi_characters(m) for m in modules.values()),'courses':[{'id':c['id'],'title':c['title'],'moduleCount':len(c['modules']),'modules':[{'id':m['id'],'title':m['title'],'summary':m['summary'],'englishTeachingWords':english_words(m),'punjabiTeachingCharacters':punjabi_characters(m),'sectionCount':len(m['sections']),'relatedModules':m.get('relatedModules',[]),'teachingAnswers':len(m['checks']),'coverage':m['coverage']} for m in c['modules']]} for c in courses],'pages':inv['pages'],'sourceInputSHA256':{lane:hashlib.sha256((ROOM/'content'/(lane+'.json')).read_bytes()).hexdigest() for lane in inv['lanes']}}
    outputs['psychology/courses/catalog.json']=(json.dumps(catalog,ensure_ascii=False,indent=2)+'\n').encode()
    outputs['tools/preview/course-pages.json']=(json.dumps(inv['pages'],indent=2)+'\n').encode()
    return outputs,catalog
def main():
    parser=argparse.ArgumentParser(description=__doc__);parser.add_argument('--check',action='store_true');args=parser.parse_args()
    outputs,catalog=build();stale=[]
    for name,data in outputs.items():
        target=ROOT/name
        if args.check:
            if not target.is_file() or target.read_bytes()!=data:stale.append(name)
        else:target.parent.mkdir(parents=True,exist_ok=True);target.write_bytes(data)
    require(not stale,'Stale generated course files: '+', '.join(stale))
    print(json.dumps({'status':'PASS','mode':'check' if args.check else 'write','modules':catalog['moduleCount'],'htmlPages':catalog['htmlPages'],'englishTeachingWords':catalog['englishTeachingWords'],'languages':list(LANGS)}))
if __name__=='__main__':main()
