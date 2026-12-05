"""Pure, byte-bounded navigation overlay for inherited Mind teaching pages.

Only the declared connection block is inserted. The inherited lesson text,
scripts, CSP, IDs and source records remain intact. Removing the exact block
must recover the reviewed parent page, which the preservation gate verifies.
"""
from pathlib import Path
import html
import json
import os
import re
from functools import lru_cache

BEGIN='<!-- mind-connected-learning:start -->'
END='<!-- mind-connected-learning:end -->'
def esc(value):return html.escape(str(value),quote=True)
def fn(key,lang):return key+('-pa' if lang=='pa' else '')+'.html'

@lru_cache(maxsize=4)
def connection_data(root):
    root=Path(root)
    entries=json.loads((root/'psychology/learn/content/connections.json').read_text())
    topics={x['id']:x for x in json.loads((root/'psychology/learn/content/topics.json').read_text())}
    for relative,item in entries.items():
        if not re.fullmatch(r'psychology/(?:courses/)?[a-z0-9-]+\.html',relative):raise ValueError('Invalid bridge path: '+relative)
        if not isinstance(item.get('home',False),bool):raise ValueError('Bridge home must be boolean: '+relative)
        if not isinstance(item.get('topics'),list) or not item['topics'] or len(set(item['topics']))!=len(item['topics']) or not set(item['topics'])<=set(topics):raise ValueError('Nonempty unique known bridge topics required: '+relative)
        if not isinstance(item.get('explanation'),dict) or set(item['explanation'])!={'en','pa'} or not all(isinstance(x,str) and x.strip() for x in item['explanation'].values()):raise ValueError('Bilingual bridge explanation required: '+relative)
        if not re.search(r'[\u0a00-\u0a7f]',item['explanation']['pa']):raise ValueError('Punjabi bridge explanation required: '+relative)
    return entries,topics

def connection_block(root,relative):
    entries,topics=connection_data(str(Path(root).resolve()))
    item=entries.get(relative)
    if item is None:return ''
    lang='pa' if relative.endswith('-pa.html') else 'en'
    en=lang=='en'
    heading='Continue this question across the room' if en else 'ਇਹ ਸਵਾਲ ਕਮਰੇ ਵਿੱਚ ਅੱਗੇ ਪੜ੍ਹੋ'
    if item.get('home'):heading='Explore the connected learning paths' if en else 'ਜੁੜੇ ਅਧਿਐਨ ਦੇ ਰਾਹ ਵੇਖੋ'
    directory=Path(relative).parent
    def url(key):return os.path.relpath('psychology/learn/'+fn(key,lang),directory).replace(os.sep,'/')
    block=BEGIN+'<section class="reading-panel mind-connected-bridge" id="mind-connected-learning"><p class="eyebrow">'+('SCIENCE · BOOKS · CLINICAL REASONING · RECOVERY' if en else 'ਵਿਗਿਆਨ · ਕਿਤਾਬਾਂ · ਕਲੀਨਿਕਲ ਵਿਚਾਰ · ਸਿਹਤਯਾਬੀ')+'</p><h2>'+heading+'</h2><p>'+esc(item['explanation'][lang])+'</p><ul>'
    for key in item['topics']:
        if key not in topics:raise ValueError('Unknown connection topic '+key)
        block+='<li><a href="'+esc(url('topic-'+key))+'">'+esc(topics[key]['title'][lang])+'</a> — '+esc(topics[key]['question'][lang])+'</li>'
    block+='</ul><p><a href="'+esc(url('index'))+'">'+('All connected topics' if en else 'ਸਾਰੇ ਜੁੜੇ ਵਿਸ਼ੇ')+'</a> · <a href="'+esc(url('books'))+'">'+('Books and detailed companions' if en else 'ਕਿਤਾਬਾਂ ਅਤੇ ਵਿਸਥਾਰ ਵਾਲੇ ਸਾਥੀ ਪਾਠ')+'</a></p></section>'+END
    return block

def connect_page(root,relative,content):
    is_bytes=isinstance(content,bytes)
    text=content.decode() if is_bytes else content
    if BEGIN in text or END in text:raise ValueError('Connection overlay already present: '+relative)
    block=connection_block(root,relative)
    if block:
        # After the actual page hero, before the main teaching. No source or
        # individual paragraph gets replaced, and the insertion is deterministic.
        start=text.find('<main')
        if start<0:raise ValueError('Page has no main landmark: '+relative)
        start=text.find('>',start)+1
        hero=re.search(r'<header\b[^>]*class=["\'][^"\']*\b(?:hero|course-hero)\b[^"\']*["\'][^>]*>.*?</header>',text[start:],re.S)
        if hero is None or '<h1' not in hero[0]:raise ValueError('Missing explicit page hero and title: '+relative)
        point=start+hero.end()
        text=text[:point]+block+text[point:]
    # Registered learning modules: one generated entry, directly after the
    # bridge, only on the Mind home pages declared in tools/learning-modules.json.
    from learning_nav import learning_block,BEGIN as LEARNING_BEGIN,END as LEARNING_END
    learning=learning_block(root,relative)
    if learning:
        if not block or text.count(block)!=1 or LEARNING_BEGIN in text or LEARNING_END in text:raise ValueError('Learning entry needs exactly one bridge and no prior entry: '+relative)
        point=text.index(block)+len(block)
        text=text[:point]+learning+text[point:]
    return text.encode() if is_bytes else text

def strip_connection(root,relative,content):
    is_bytes=isinstance(content,bytes);text=content.decode() if is_bytes else content
    block=connection_block(root,relative)
    if block:
        if text.count(block)!=1:raise ValueError('Exact connection block not found once: '+relative)
        text=text.replace(block,'',1)
    elif BEGIN in text or END in text:raise ValueError('Undeclared connection block: '+relative)
    from learning_nav import learning_block,BEGIN as LEARNING_BEGIN,END as LEARNING_END
    learning=learning_block(root,relative)
    if learning:
        if text.count(learning)!=1:raise ValueError('Exact learning entry not found once: '+relative)
        text=text.replace(learning,'',1)
    elif LEARNING_BEGIN in text or LEARNING_END in text:raise ValueError('Undeclared learning entry: '+relative)
    return text.encode() if is_bytes else text
