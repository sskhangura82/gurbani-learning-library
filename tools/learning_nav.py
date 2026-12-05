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
        for door in item.get('doors', []):
            # A door to a companion library that is registered in its own right (World Wisdom).
            if set(door) != {'page', 'title', 'intro'} or not re.fullmatch(r'[a-z0-9]+(?:-[a-z0-9]+)*(?:/[a-z0-9]+(?:-[a-z0-9]+)*)*/index\.html', door['page']):
                raise ValueError('A series door needs a page, a title and an intro: ' + item['id'])
            if not (root / door['page']).is_file():
                raise ValueError('A series door leads to a page that is not built: ' + door['page'])
            bilingual(door['title'], 'door title ' + door['page'])
            bilingual(door['intro'], 'door intro ' + door['page'])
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
        for door in group.get('doors', []):
            href = os.path.relpath(door['page'], directory).replace(os.sep, '/')
            out += '<p><a href="' + esc(href) + '"><strong>' + esc(door['title'][lang]) + '</strong></a> — ' + esc(door['intro'][lang]) + '</p>'
    return out + '</section>' + END


# Practice pages: one generated "what science tells us" block per declared page.
# The Breathing room, the Meditation room and the practice sources page are
# reviewed pages frozen by earlier release gates. The only change allowed on
# them is this block, built from tools/learning-modules.json (practiceLinks)
# and the modules' own idea titles, placed directly after one declared element.
# Removing the exact block recovers the reviewed parent page byte for byte.
PRACTICE_BEGIN = '<!-- mind-learning-practice:start -->'
PRACTICE_END = '<!-- mind-learning-practice:end -->'
PRACTICE_STYLES = ('breathing', 'meditation', 'sources')
START_ROUTE = 'psychology/start-anywhere/index.html#theme-calm'
STUDY_PAGE = 'practice-sources.html'
STUDY_WORD = {'en': 'Research', 'pa': 'ਖੋਜ'}
LIBRARY_WORD = {'en': 'Mind Library', 'pa': 'ਮਨ ਲਾਇਬ੍ਰੇਰੀ'}


def _studies(root):
    """Study summaries on the reviewed practice sources page, by id: their plain heading."""
    text = strip_practice((Path(root) / STUDY_PAGE).read_bytes().decode('utf-8'))
    found = {}
    for m in re.finditer(r'<li id="(study-[a-z0-9-]+)"><h3>([^<]+)</h3>', text):
        if m.group(1) in found:
            raise ValueError('A study summary appears twice: ' + m.group(1))
        found[m.group(1)] = m.group(2)
    return found


def _ideas(root, manifest):
    found = {}
    for entry in manifest['modules']:
        ideas = json.loads((Path(root) / entry['room'] / 'content/ideas.json').read_text(encoding='utf-8'))['ideas']
        for idea in ideas:
            found[entry['id'] + ':' + idea['id']] = (entry['room'] + '/' + idea['id'] + '.html', idea['title'])
    return found


def practice_specs(root):
    """The declared practice pages, validated, keyed by page path."""
    root = Path(root)
    manifest = json.loads((root / 'tools/learning-modules.json').read_text(encoding='utf-8'))
    ideas = _ideas(root, manifest)
    studies = _studies(root)
    specs = {}
    for spec in manifest.get('practiceLinks', []):
        page = spec['page']
        if page in specs or not re.fullmatch(r'[a-z0-9-]+\.html', page) or spec.get('style') not in PRACTICE_STYLES:
            raise ValueError('Bad practice page declaration: ' + str(page))
        for key in ('eyebrow', 'title', 'intro', 'more'):
            bilingual(spec[key], page + ' ' + key)
        if not isinstance(spec.get('after'), str) or not spec['after'].startswith('<'):
            raise ValueError(page + ' needs the opening tag of the element the block follows')
        items = []
        for item in spec['items']:
            if spec['style'] == 'breathing':
                record = json.loads((root / 'practice-data/breathing' / (item['practice'] + '.json')).read_text(encoding='utf-8'))
                label = bilingual(record['name'], page + ' ' + item['practice'])
            else:
                label = bilingual(item['label'], page + ' item')
            refs = item['ideas']
            if not refs or len(set(refs)) != len(refs) or any(r not in ideas for r in refs):
                raise ValueError(page + ' names an unknown or repeated idea page: ' + ', '.join(refs))
            for r in refs:
                if not (root / ideas[r][0]).is_file():
                    raise ValueError('Linked idea page is missing: ' + ideas[r][0])
            study_refs = item.get('studies', [])
            if len(set(study_refs)) != len(study_refs) or any(s not in studies for s in study_refs):
                raise ValueError(page + ' names an unknown or repeated study summary: ' + ', '.join(study_refs))
            here = '' if page == STUDY_PAGE else STUDY_PAGE
            items.append((label, [(here + '#' + s, studies[s]) for s in study_refs], [ideas[r] for r in refs]))
        if not items:
            raise ValueError(page + ' has no practices to link')
        specs[page] = dict(spec, _items=items)
    return specs


def _span(value):
    return ('<span data-lang="en" lang="en">' + esc(value['en']) + '</span><span data-lang="pa" lang="pa">'
            + esc(value['pa']) + '</span>')


def _links(targets):
    return ' · '.join('<a href="' + esc(href) + '" lang="en">' + esc(title) + '</a>' for href, title in targets)


def _grouped(studies, ideas, study_word, library_word):
    # Study headings come from the reviewed page and are already HTML text.
    out = ''
    if studies:
        out = study_word + ': ' + ', '.join('<a href="' + esc(href) + '" lang="en">' + heading + '</a>' for href, heading in studies) + ' · '
    return out + library_word + ': ' + _links(ideas)


def _pa(value):
    return '<span lang="pa">' + esc(value['pa']) + '</span>'


def practice_block(root, page):
    spec = practice_specs(root).get(page)
    if not spec:
        return ''
    style, items = spec['style'], spec['_items']
    if style == 'sources':
        words = [esc(w['en']) + ' / ' + _pa(w) for w in (STUDY_WORD, LIBRARY_WORD)]
        lis = ''.join('<li><strong>' + esc(label['en']) + '</strong> ' + _pa(label) + ' · ' + _grouped(s, t, *words) + '</li>'
                      for label, s, t in items)
        body = ('<section id="science" class="evidence-card" aria-labelledby="science-title"><p class="eyebrow">'
                + esc(spec['eyebrow']['en']) + ' · ' + _pa(spec['eyebrow']) + '</p><h2 id="science-title">'
                + esc(spec['title']['en']) + '</h2><p class="punjabi-heading" lang="pa">' + esc(spec['title']['pa'])
                + '</p><p>' + esc(spec['intro']['en']) + '</p><p class="punjabi-summary" lang="pa">'
                + esc(spec['intro']['pa']) + '</p><ul>' + lis + '</ul><p><a href="' + START_ROUTE + '">'
                + esc(spec['more']['en']) + '</a> · ' + _pa(spec['more']) + '</p></section>')
    else:
        lis = ''.join('<li><strong>' + _span(label) + '</strong> · ' + _grouped(s, t, _span(STUDY_WORD), _span(LIBRARY_WORD)) + '</li>'
                      for label, s, t in items)
        heading = ('<p class="eyebrow">' + _span(spec['eyebrow']) + '</p><h2 id="practice-science-title">' + _span(spec['title']) + '</h2>')
        more = '<a class="source-link" href="' + START_ROUTE + '">' + _span(spec['more']) + '</a>'
        if style == 'breathing':
            body = ('<section class="practice-evidence practice-science" aria-labelledby="practice-science-title"><div>' + heading
                    + '</div><div><p>' + _span(spec['intro']) + '</p><ul class="science-links">' + lis + '</ul>' + more + '</div></section>')
        else:
            body = ('<section class="context-section practice-science" aria-labelledby="practice-science-title"><div class="section-heading"><div>'
                    + heading + '</div><p>' + _span(spec['intro']) + '</p></div><ul class="science-links">' + lis + '</ul><p>' + more + '</p></section>')
    return PRACTICE_BEGIN + body + PRACTICE_END


def element_end(text, opening):
    """Index just after the element that starts with `opening` (unique)."""
    if text.count(opening) != 1:
        raise ValueError('The declared element must appear exactly once: ' + opening)
    start = text.index(opening)
    tag = re.match(r'<([a-z0-9]+)', opening).group(1)
    depth = 0
    for m in re.compile(r'<(/?)' + tag + r'\b[^>]*>').finditer(text, start):
        depth += -1 if m.group(1) else 1
        if depth == 0:
            return m.end()
    raise ValueError('The declared element is not closed: ' + opening)


def strip_practice(text):
    if text.count(PRACTICE_BEGIN) != text.count(PRACTICE_END) or text.count(PRACTICE_BEGIN) > 1:
        raise ValueError('A practice page carries at most one practice block')
    if PRACTICE_BEGIN not in text:
        return text
    a = text.index(PRACTICE_BEGIN)
    b = text.index(PRACTICE_END) + len(PRACTICE_END)
    return text[:a] + text[b:]


def practice_page(root, page, parent_text):
    """The exact expected page: the reviewed parent plus its one block."""
    spec = practice_specs(root)[page]
    if PRACTICE_BEGIN in parent_text or PRACTICE_END in parent_text:
        raise ValueError('The parent page already carries a practice block: ' + page)
    at = element_end(parent_text, spec['after'])
    return parent_text[:at] + practice_block(root, page) + parent_text[at:]


def main():
    import argparse
    import sys
    parser = argparse.ArgumentParser(description='Write or check the practice pages\' "what science tells us" blocks.')
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    root = Path(__file__).resolve().parents[1]
    stale = []
    for page in practice_specs(root):
        path = root / page
        current = path.read_bytes().decode('utf-8')
        expected = practice_page(root, page, strip_practice(current))
        if current != expected:
            if args.check:
                stale.append(page)
            else:
                path.write_bytes(expected.encode('utf-8'))
    if stale:
        print(json.dumps({'status': 'FAIL', 'stale': stale}))
        sys.exit(1)
    print(json.dumps({'status': 'PASS', 'mode': 'check' if args.check else 'write', 'pages': sorted(practice_specs(root))}))


if __name__ == '__main__':
    main()
