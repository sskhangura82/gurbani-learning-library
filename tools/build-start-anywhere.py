#!/usr/bin/env python3
"""Build the Mind Library start page: one library of everyday questions.

    python3 tools/build-start-anywhere.py            write the page
    python3 tools/build-start-anywhere.py --check    fail if the page is stale
    python3 tools/build-start-anywhere.py --content DIR
                                                     read routes from a copy (tests)

Every question from every module registered in tools/learning-modules.json
appears once, in one of the everyday themes listed in
psychology/start-anywhere/content/routes.json. Each question opens a route:
the idea pages that answer it, then the lessons, books, practices, labs and
help pages those ideas already link to. Nothing is written by hand on the
route itself; it is read from each module's own content files.

The page is static HTML with no script and no inline style, like the module
pages. It is refused if a question is missing or listed twice, if a route
names a page that does not exist, or if a link kind has no declared layer.
"""
from __future__ import annotations
import argparse
import html
import json
import os
import re
import sys
from pathlib import Path

sys.dont_write_bytecode = True
ROOT = Path(__file__).resolve().parents[1]
CSP = ("default-src 'none'; script-src 'none'; style-src 'self'; img-src 'self'; font-src 'self'; "
       "connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-src 'none'")
DRAFT = 'AI_ASSISTED_DRAFT_INDEPENDENT_REVIEW_PENDING'
NAME = re.compile(r'^[a-z0-9]+(?:-[a-z0-9]+)*$')
STYLES = ('../room.css', '../ideas/ideas.css', '../thoughtology/thoughtology.css')
JOURNEY_BEGIN = '<!-- living-wisdom-door:start -->'
JOURNEY_END = '<!-- living-wisdom-door:end -->'


def require(ok, message):
    if not ok:
        raise ValueError(message)


def esc(value):
    return html.escape(str(value), quote=True)


def text(value, where):
    require(isinstance(value, str) and value.strip(), where + ' needs text')
    require('{{' not in value and '<' not in value, where + ' must be plain text')
    require(not re.search(r'\d', value), where + ' has a number typed into it')
    return value


def load(path):
    return json.loads(Path(path).read_text(encoding='utf-8'))


def journey_door():
    """One bounded entrance; existing question routes remain byte-preserved."""
    entry = load(ROOT / 'tools/learning-modules.json').get('journeys')
    if entry is None:
        return ''
    require(entry.get('room') == 'psychology/living-wisdom', 'Journey door needs the registered Living Wisdom room')
    door = entry.get('door') or {}
    require(set(door) == {'label', 'title', 'intro'}, 'Journey door needs its exact text fields')
    for key, value in door.items():
        text(value, 'Journey door ' + key)
    require(door['label'] == 'DRAFT · INDEPENDENT REVIEW PENDING', 'Journey door must retain draft review status')
    require((ROOT / entry['room'] / 'index.html').is_file(), 'Journey door destination is not built')
    return (JOURNEY_BEGIN + '<section class="reading-panel" id="living-wisdom-door" aria-labelledby="living-wisdom-title">'
            '<p class="eyebrow">%s</p><h2 id="living-wisdom-title">%s</h2><p>%s</p>'
            '<p><a class="q-link" href="../living-wisdom/index.html">Explore Living Wisdom</a></p></section>'
            % (esc(door['label']), esc(door['title']), esc(door['intro'])) + JOURNEY_END)


def read_library(content: Path):
    manifest = load(ROOT / 'tools/learning-modules.json')
    library = manifest.get('library') or {}
    room = library.get('room')
    require(isinstance(room, str) and NAME.match(room.split('/')[-1] or '') and room.startswith('psychology/'), 'tools/learning-modules.json needs a library room')
    routes = load(content / 'routes.json')
    require(routes.get('schema') == 'glp.mind.start-anywhere.v1', 'Unknown routes schema')
    require(routes.get('editorialStatus') == DRAFT, 'The start page is a draft until independently reviewed')
    for key in ('title', 'lede', 'note', 'safety'):
        text(routes.get(key), 'Start page ' + key)

    modules = {}
    for entry in manifest['modules']:
        mid, mroom = entry['id'], entry['room']
        c = ROOT / mroom / 'content'
        ideas = {i['id']: i for i in load(c / 'ideas.json')['ideas']}
        externals = {e['id']: e for e in load(c / 'externals.json')['externals']}
        links = load(c / 'links.json')['links']
        questions = load(c / 'questions.json')['questions']
        labs = load(c / 'labs.json')['labs'] if (c / 'labs.json').is_file() else []
        catalog = load(ROOT / mroom / 'catalog.json')
        require(catalog.get('editorialStatus') == DRAFT, 'Module status changed; update the start page wording: ' + mid)
        modules[mid] = {'id': mid, 'room': mroom, 'title': catalog['title'], 'ideas': ideas, 'externals': externals,
                        'links': links, 'questions': {q['id']: q for q in questions}, 'labs': labs}

    labels = routes.get('moduleLabels') or {}
    require(set(labels) == set(modules), 'Every registered module needs exactly one label on the start page')
    for mid, label in labels.items():
        require(isinstance(label, str) and label.strip() and not re.search(r'\d', label), 'Bad module label: ' + mid)

    layers, kind_layer = [], {}
    for layer in routes['layers']:
        require(NAME.match(layer['id']), 'Bad layer id')
        text(layer['label'], 'Layer label')
        for kind in layer['kinds']:
            require(kind not in kind_layer, 'A link kind belongs to one layer only: ' + kind)
            kind_layer[kind] = layer['id']
        layers.append(layer)

    seen, themes = set(), []
    for theme in routes['themes']:
        require(NAME.match(theme['id']), 'Bad theme id')
        text(theme['title'], 'Theme title ' + theme['id'])
        text(theme['intro'], 'Theme intro ' + theme['id'])
        require(theme['questions'], 'Theme without questions: ' + theme['id'])
        for ref in theme['questions']:
            mid, _, qid = ref.partition(':')
            require(mid in modules and qid in modules[mid]['questions'], 'Unknown question ' + ref)
            require(ref not in seen, 'Question listed twice: ' + ref)
            seen.add(ref)
        themes.append(theme)
    every = {m + ':' + q for m in modules for q in modules[m]['questions']}
    require(seen == every, 'Every module question must appear once; missing: ' + ', '.join(sorted(every - seen)))
    require(len({t['id'] for t in themes}) == len(themes), 'Duplicate theme id')
    return room, routes, modules, labels, layers, kind_layer, themes


def route(room, modules, labels, layers, kind_layer, ref):
    """The pages one question leads to, read from the module's own links."""
    mid, _, qid = ref.partition(':')
    mod = modules[mid]
    q = mod['questions'][qid]
    here = Path(room)

    def rel(path):
        target = ROOT / path
        require(target.is_file(), 'Route points at a missing page: ' + path)
        return os.path.relpath(path, here).replace(os.sep, '/')

    starts = []
    for idea_id in q['ideas']:
        require(idea_id in mod['ideas'], ref + ' names an unknown idea ' + idea_id)
        starts.append((rel(mod['room'] + '/' + idea_id + '.html'), mod['ideas'][idea_id]['short']))
    start_paths = {p for p, _ in starts}

    grouped = {layer['id']: [] for layer in layers}
    seen = set(start_paths)
    for link in mod['links']:
        if link['from'] not in q['ideas'] or link.get('to') not in mod['externals']:
            continue
        ext = mod['externals'][link['to']]
        require(ext['kind'] in kind_layer, 'Link kind has no layer on the start page: ' + ext['kind'])
        page, _, frag = ext['href'].partition('#')
        path = os.path.normpath(os.path.join(mod['room'], page)).replace(os.sep, '/')
        href = rel(path) + ('#' + frag if frag else '')
        if href in seen:
            continue
        seen.add(href)
        grouped[kind_layer[ext['kind']]].append((href, ext['title'], ext['kind']))

    labs = []
    for lab in mod['labs']:
        if set(lab['ideas']) & set(q['ideas']):
            labs.append((rel(mod['room'] + '/' + lab['id'] + '.html'), lab['title']))
    return q, starts, grouped, labs


def render(room, routes, modules, labels, layers, kind_layer, themes):
    out = ['<header class="hub-hero"><p class="eyebrow">Mind Library · start anywhere</p><h1>%s</h1><p class="lede">%s</p><p>%s</p></header>'
           % (esc(routes['title']), esc(routes['lede']), esc(routes['note']))]
    out.append(journey_door())
    out.append('<p class="source-note"><strong>%s</strong> <a href="#theme-safety">Safety questions</a> · <a href="../learn/help.html">Finding help</a></p>'
               % esc(routes['safety']))
    out.append('<nav class="q-links" aria-label="Everyday themes">%s</nav>' % ''.join(
        '<a class="q-link" href="#theme-%s">%s</a>' % (esc(t['id']), esc(t['title'])) for t in themes))
    counts = {'questions': 0, 'routes': 0}
    for theme in themes:
        out.append('<section class="start-theme" id="theme-%s"><h2>%s</h2><p>%s</p>' % (esc(theme['id']), esc(theme['title']), esc(theme['intro'])))
        for ref in theme['questions']:
            q, starts, grouped, labs = route(room, modules, labels, layers, kind_layer, ref)
            mid, _, qid = ref.partition(':')
            counts['questions'] += 1
            body = '<p>%s</p>' % esc(q['short'])
            body += '<p class="hint">From %s</p>' % esc(labels[mid])
            body += '<p class="q-links">%s</p>' % ''.join('<a class="q-link" href="%s">%s</a>' % (esc(h), esc(t)) for h, t in starts)
            for layer in layers:
                items = grouped[layer['id']]
                if not items:
                    continue
                body += '<p class="lab-n">%s</p><ul class="lab-ideas">%s</ul>' % (esc(layer['label']), ''.join(
                    '<li><a href="%s">%s</a> <small class="link-kind">%s</small></li>' % (esc(h), esc(t), esc(k)) for h, t, k in items))
                counts['routes'] += len(items)
            if labs:
                body += '<p class="lab-n">Try it</p><ul class="lab-ideas">%s</ul>' % ''.join(
                    '<li><a href="%s">%s</a> <small class="link-kind">Practice lab, no scoring</small></li>' % (esc(h), esc(t)) for h, t in labs)
                counts['routes'] += len(labs)
            counts['routes'] += len(starts)
            out.append('<details id="%s--%s"><summary>%s</summary>%s</details>' % (esc(mid), esc(qid), esc(q['q']), body))
        out.append('</section>')
    return ''.join(out), counts


def shell(title, body):
    top = ('<header class="topbar"><div class="shell"><a class="brand" href="../index.html">ਮਨ · The Mind<small>Mind Library</small></a>'
           '<nav class="top-actions" aria-label="Library rooms"><a href="../thoughtology/index.html">Thoughtology</a>'
           '<a href="../ideas/index.html">Stress</a><a href="../learn/help.html">Help</a></nav></div></header>')
    foot = ('<footer class="footer"><div class="shell"><nav aria-label="Library references"><a href="../learn/help.html">Finding help</a></nav>'
            '<p>Original educational pages · AI-assisted draft, not yet independently reviewed. For learning, not for diagnosis or treatment. '
            'No accounts, no tracking, no scoring, and nothing you open or answer is stored.</p></div></footer>')
    return ('<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
            '<meta http-equiv="Content-Security-Policy" content="%s"><meta name="referrer" content="no-referrer"><meta name="color-scheme" content="dark light">'
            '<meta name="description" content="%s · Mind Library: every everyday question, routed to the pages that answer it."><title>%s · ਮਨ · The Mind</title>%s</head>'
            '<body class="ideas-page"><a class="skip" href="#main">Skip to the page</a>%s<main class="shell ideas-main" id="main">%s</main>%s</body></html>\n'
            % (CSP, esc(title), esc(title), ''.join('<link rel="stylesheet" href="%s">' % s for s in STYLES), top, body, foot))


def build(content: Path):
    room, routes, modules, labels, layers, kind_layer, themes = read_library(content)
    body, counts = render(room, routes, modules, labels, layers, kind_layer, themes)
    page = shell(routes['title'], body)
    for href in re.findall(r'href="([^"#]+)', page):
        require((ROOT / room / href).resolve().is_file(), 'Broken link on the start page: ' + href)
    require('<script' not in page.lower() and not re.search(r'<[^>]*\s(?:style|on[a-z]+)\s*=', page, re.I), 'The start page must be script-free')
    return room, {room + '/index.html': page.encode()}, counts, len(themes), len(modules)


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('--check', action='store_true', help='fail if the page differs from what is on disk')
    parser.add_argument('--content', help='routes folder (tests point this at a changed copy)')
    parser.add_argument('--dry-run', action='store_true', help='check and build in memory; write nothing')
    args = parser.parse_args()
    manifest = load(ROOT / 'tools/learning-modules.json')
    room = (manifest.get('library') or {}).get('room', '')
    content = Path(args.content) if args.content else ROOT / room / 'content'
    room, outputs, counts, themes, modules = build(content)
    stale = []
    if not args.dry_run:
        for name, data in outputs.items():
            target = ROOT / name
            if args.check:
                if not target.is_file() or target.read_bytes() != data:
                    stale.append(name)
            else:
                target.write_bytes(data)
    require(not stale, 'Stale start page: ' + ', '.join(stale))
    print(json.dumps({'status': 'PASS', 'mode': 'dry-run' if args.dry_run else 'check' if args.check else 'write',
                      'modules': modules, 'themes': themes, 'questions': counts['questions'], 'routeLinks': counts['routes']}))


if __name__ == '__main__':
    try:
        main()
    except ValueError as error:
        print(json.dumps({'status': 'FAIL', 'reason': str(error)}))
        sys.exit(1)
