"""Pure entry block that links the Mind home to the registered learning modules.

The block is generated only from tools/learning-modules.json and each module's
own catalog. It is inserted once, directly after the connected-learning bridge
on the declared Mind home pages, and nowhere else. Removing the exact block
recovers the reviewed parent page, which the release gate verifies.
"""
from pathlib import Path
import html
import json
import os
import re
from functools import lru_cache

BEGIN = '<!-- mind-learning-modules:start -->'
END = '<!-- mind-learning-modules:end -->'
DRAFT = 'AI_ASSISTED_DRAFT_INDEPENDENT_REVIEW_PENDING'
GURMUKHI = re.compile(r'[਀-੿]')


def esc(value):
    return html.escape(str(value), quote=True)


def bilingual(value, label):
    if not isinstance(value, dict) or set(value) != {'en', 'pa'} or not all(isinstance(x, str) and x.strip() for x in value.values()):
        raise ValueError('English and Punjabi text required: ' + label)
    if not GURMUKHI.search(value['pa']) or GURMUKHI.search(value['en']):
        raise ValueError('Punjabi text must be Gurmukhi and English text must not be: ' + label)
    return value


@lru_cache(maxsize=4)
def learning_data(root):
    root = Path(root)
    manifest = json.loads((root / 'tools/learning-modules.json').read_text())
    if manifest.get('schema') != 'glp.learning-modules.v1':
        raise ValueError('Unknown learning-module manifest')
    entry = manifest['entry']
    pages = entry['pages']
    if not pages or len(set(pages)) != len(pages) or not all(re.fullmatch(r'psychology/index(?:-pa)?\.html', p) for p in pages):
        raise ValueError('The learning entry belongs only on the Mind home pages')
    for key in ('eyebrow', 'title', 'note'):
        bilingual(entry[key], 'entry ' + key)
    series = []
    for item in manifest['series']:
        bilingual(item['title'], 'series title ' + item['id'])
        bilingual(item['intro'], 'series intro ' + item['id'])
        series.append(item)
    modules = []
    for item in manifest['modules']:
        catalog = json.loads((root / item['room'] / 'catalog.json').read_text())
        if catalog.get('editorialStatus') != DRAFT:
            raise ValueError('The entry labels every module a draft; update it when review status changes: ' + item['id'])
        if not isinstance(catalog.get('title'), str) or not catalog['title'].strip():
            raise ValueError('Module title required: ' + item['id'])
        if not item['question'].endswith('?'):
            raise ValueError('Module question required: ' + item['id'])
        modules.append({'id': item['id'], 'series': item['series'], 'room': item['room'],
                        'title': catalog['title'], 'question': item['question']})
    if {m['series'] for m in modules} != {s['id'] for s in series}:
        raise ValueError('Every series has modules and every module has a series')
    library = manifest.get('library')
    if not library or not re.fullmatch(r'psychology/[a-z0-9]+(?:-[a-z0-9]+)*', library.get('room', '')):
        raise ValueError('The library start page must be registered')
    bilingual(library['title'], 'library title')
    bilingual(library['intro'], 'library intro')
    return tuple(pages), entry, tuple(series), tuple(modules), library


def learning_block(root, relative):
    pages, entry, series, modules, library = learning_data(str(Path(root).resolve()))
    if relative not in pages:
        return ''
    lang = 'pa' if relative.endswith('-pa.html') else 'en'
    directory = Path(relative).parent
    english = ' lang="en"' if lang == 'pa' else ''
    out = BEGIN + '<section class="reading-panel mind-learning-modules" id="mind-learning-modules">'
    out += '<p class="eyebrow">' + esc(entry['eyebrow'][lang]) + '</p><h2>' + esc(entry['title'][lang]) + '</h2>'
    out += '<p>' + esc(entry['note'][lang]) + '</p>'
    start = os.path.relpath(library['room'] + '/index.html', directory).replace(os.sep, '/')
    out += '<p><a href="' + esc(start) + '"><strong>' + esc(library['title'][lang]) + '</strong></a> — ' + esc(library['intro'][lang]) + '</p>'
    for group in series:
        out += '<h3>' + esc(group['title'][lang]) + '</h3><p>' + esc(group['intro'][lang]) + '</p><ul' + english + '>'
        for item in modules:
            if item['series'] != group['id']:
                continue
            href = os.path.relpath(item['room'] + '/index.html', directory).replace(os.sep, '/')
            out += '<li><a href="' + esc(href) + '">' + esc(item['title']) + '</a> — ' + esc(item['question']) + '</li>'
        out += '</ul>'
    return out + '</section>' + END
