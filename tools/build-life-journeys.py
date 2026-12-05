#!/usr/bin/env python3
"""Build original Living Wisdom journeys around the existing learning library.

    python3 -B tools/build-life-journeys.py
    python3 -B tools/build-life-journeys.py --check
    python3 -B tools/build-life-journeys.py --content DIR --dry-run

This is a static educational layer: no accounts, browser scripting, saved
answers, diagnosis, or copied source passages. Sources support particular
explanations; checking a source does not approve our teaching or the release.
The shared learning-module registry owns the exact runtime file inventory.
"""
from __future__ import annotations

import argparse
from datetime import date
import html
from html.parser import HTMLParser
import importlib.util
import json
import os
from pathlib import Path
import re
import sys
from urllib.parse import urlsplit

sys.dont_write_bytecode = True
ROOT = Path(__file__).resolve().parents[1]
ROOM = 'psychology/living-wisdom'
SCHEMA = 'glp.life-journeys.v1'
DRAFT = 'AI_ASSISTED_DRAFT_INDEPENDENT_REVIEW_PENDING'
CSP = ("default-src 'none'; script-src 'none'; style-src 'self'; img-src 'self'; font-src 'self'; "
       "connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-src 'none'")
NAME = re.compile(r'^[a-z0-9]+(?:-[a-z0-9]+)*$')
PATH = re.compile(r'^[a-z0-9][a-z0-9/_-]*\.html(?:#[a-zA-Z0-9_-]+)?$')
KINDS = {'psychology', 'practice', 'gurbani', 'wisdom', 'book'}
STATES = {'foundation': 'First journeys available', 'extend-existing': 'Existing lessons to build on', 'planned': 'Further teaching planned'}
INPUTS = ('foundation', 'journeys', 'sources')
JOURNEY_FIELDS = 'id title question summary time audience areas outcomes situation steps practice check nextTime boundaries connections sourceRefs'
# Journeys in these areas also link to the help page's child-safety section from their scope notes.
CHILD_SAFETY_AREAS = {'relationships', 'family-children'}
CHILD_SAFETY_HREF = 'psychology/learn/help.html#child-safety'

# A page can exist in the repository while its workstream is deliberately
# excluded from device delivery. Reuse the packager's inclusion policy rather
# than maintaining a second, potentially broader runtime allowlist here.
_preview_spec = importlib.util.spec_from_file_location('journey_preview_policy', ROOT / 'tools/package-device-preview.py')
_preview_policy = importlib.util.module_from_spec(_preview_spec)
_preview_spec.loader.exec_module(_preview_policy)


def require(ok, message):
    if not ok:
        raise ValueError(message)


def esc(value):
    return html.escape(str(value), quote=True)


def read(path):
    return json.loads(Path(path).read_text(encoding='utf-8'))


def prose(value, label):
    require(isinstance(value, str) and bool(value.strip()), label + ': nonempty text required')
    require('\x00' not in value, label + ': invalid text')
    return value


def texts(value, label, minimum=1):
    require(isinstance(value, list) and len(value) >= minimum, label + ': text list required')
    for item in value:
        prose(item, label)


def records(value, label):
    require(isinstance(value, list) and value, label + ': records required')
    ids = []
    for item in value:
        require(isinstance(item, dict) and NAME.fullmatch(item.get('id', '')), label + ': invalid ID')
        ids.append(item['id'])
    require(len(ids) == len(set(ids)), label + ': duplicate ID')
    return {item['id']: item for item in value}


def fields(record, required, label):
    require(isinstance(record, dict), label + ': object required')
    require(set(record) == set(required.split()), label + ': unexpected or missing fields: ' + ', '.join(sorted(set(record) ^ set(required.split()))))


class Markup(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.ids, self.refs = [], []
        self.tags, self.policies = [], []
        self.bad_attribute = False

    def handle_starttag(self, tag, attrs):
        self.tags.append(tag)
        a = dict(attrs)
        if 'id' in a:
            self.ids.append(a['id'])
        for key in ('href', 'src'):
            if key in a:
                self.refs.append(a[key])
        if any(k.startswith('on') or k == 'style' for k in a):
            self.bad_attribute = True
        if tag == 'meta' and a.get('http-equiv', '').lower() == 'content-security-policy':
            self.policies.append(a.get('content'))


def local_link(href, label, root=ROOT):
    require(isinstance(href, str) and PATH.fullmatch(href), label + ': repo-relative HTML route required')
    require('//' not in href and not any(part in ('.', '..') for part in href.split('/')), label + ': path traversal is forbidden')
    name, _, anchor = href.partition('#')
    target = (root / name).resolve()
    require(target.is_relative_to(root.resolve()), label + ': route escapes repository')
    require(target.is_file(), label + ': missing destination ' + href)
    require(_preview_policy.included(name), label + ': destination is not included in device preview ' + href)
    if anchor:
        parser = Markup()
        parser.feed(target.read_text(encoding='utf-8'))
        require(anchor in parser.ids, label + ': missing anchor ' + href)
    return href


def review_status(value, label):
    fields(value, 'source editorial clinical', label)
    require(value['source'] == 'checked', label + ': source must have been checked')
    require(value['editorial'] == 'pending', label + ': source verification does not approve the lesson')
    require(value['clinical'] in ('pending', 'not-applicable'), label + ': clinical review is not established by this draft build')


def validate(data, root=ROOT):
    foundation, journey_file, source_file = (data[n] for n in INPUTS)
    for name, obj in data.items():
        require(obj.get('schema') == SCHEMA, name + ': unknown schema')
        require(obj.get('editorialStatus') == DRAFT, name + ': independent review remains pending')
    fields(foundation, 'schema editorialStatus title lede pillars areas lifeStages review', 'foundation')
    fields(journey_file, 'schema editorialStatus journeys', 'journeys')
    fields(source_file, 'schema editorialStatus sources', 'sources')
    prose(foundation['title'], 'Foundation title')
    prose(foundation['lede'], 'Foundation introduction')
    review_status(foundation['review'], 'Foundation review')
    sources = records(source_file['sources'], 'Sources')
    for sid, source in sources.items():
        fields(source, 'id title author url kind access checked scope limitations rights review', 'Source ' + sid)
        for key in ('title', 'author', 'kind', 'access', 'scope', 'limitations'):
            prose(source[key], sid + ' ' + key)
        url = urlsplit(source['url'])
        require(url.scheme == 'https' and bool(url.hostname) and not url.username and not url.password, sid + ': HTTPS source required')
        require(re.fullmatch(r'\d{4}-\d{2}-\d{2}', source['checked'] or ''), sid + ': checked date required')
        try:
            date.fromisoformat(source['checked'])
        except ValueError:
            raise ValueError(sid + ': checked date must be a real calendar date') from None
        fields(source['rights'], 'category use', sid + ' rights')
        require(source['rights']['category'] == 'citation-only', sid + ': this foundation cites sources without reproducing their material')
        prose(source['rights']['use'], sid + ' rights use')
        review_status(source['review'], sid + ' review')
    require(len({s['url'] for s in sources.values()}) == len(sources), 'Sources: duplicate URL; reuse one record')
    pillars = records(foundation['pillars'], 'Pillars')
    for p in pillars.values():
        fields(p, 'id title description', 'Pillar ' + p['id'])
        prose(p['title'], 'Pillar title')
        prose(p['description'], 'Pillar description')
    areas = records(foundation['areas'], 'Curriculum areas')
    for a in areas.values():
        fields(a, 'id title pillar summary status existing next doneWhen owner', 'Area ' + a['id'])
        for key in ('title', 'summary', 'owner'):
            prose(a[key], a['id'] + ' ' + key)
        require(a['pillar'] in pillars, a['id'] + ': unknown pillar')
        require(a['status'] in STATES, a['id'] + ': do not advertise an unfinished curriculum as complete')
        require(isinstance(a['existing'], list), a['id'] + ': existing routes list required')
        if a['status'] == 'extend-existing':
            require(a['existing'], a['id'] + ': an existing curriculum needs a real destination')
        for link in a['existing']:
            fields(link, 'href title', a['id'] + ' route')
            prose(link['title'], a['id'] + ' route title')
            local_link(link['href'], a['id'], root)
        texts(a['next'], a['id'] + ' next')
        texts(a['doneWhen'], a['id'] + ' acceptance')
    stages = records(foundation['lifeStages'], 'Life stages')
    for stage in stages.values():
        fields(stage, 'id title audience description areas', stage['id'])
        for key in ('title', 'audience', 'description'):
            prose(stage[key], stage['id'] + ' ' + key)
        require(stage['areas'] and all(a in areas for a in stage['areas']), stage['id'] + ': unknown curriculum area')
    journeys = records(journey_file['journeys'], 'Journeys')
    used_sources = set()
    for jid, j in journeys.items():
        # A journey may carry one safety panel, shown near the top of its page and never collapsed.
        fields(j, JOURNEY_FIELDS + (' safety' if 'safety' in j else ''), 'Journey ' + jid)
        for key in ('title', 'question', 'summary', 'time'):
            prose(j[key], jid + ' ' + key)
        require(j['audience'] == 'adult', jid + ': child-facing lessons need a separate reviewed curriculum')
        require(j['areas'] and all(a in areas for a in j['areas']), jid + ': unknown curriculum area')
        texts(j['outcomes'], jid + ' outcomes')
        texts(j['boundaries'], jid + ' scope')
        require(j['sourceRefs'] and len(set(j['sourceRefs'])) == len(j['sourceRefs']) and all(s in sources for s in j['sourceRefs']), jid + ': unknown, duplicate or missing source reference')
        used_sources.update(j['sourceRefs'])
        fields(j['situation'], 'title paragraphs', jid + ' situation')
        prose(j['situation']['title'], jid + ' situation title')
        texts(j['situation']['paragraphs'], jid + ' situation')
        if 'safety' in j:
            panel = j['safety']
            fields(panel, 'title steps note link sourceRefs', jid + ' safety panel')
            prose(panel['title'], jid + ' safety title')
            texts(panel['steps'], jid + ' safety steps')
            prose(panel['note'], jid + ' safety note')
            fields(panel['link'], 'href label', jid + ' safety link')
            prose(panel['link']['label'], jid + ' safety link label')
            local_link(panel['link']['href'], jid, root)
            require(isinstance(panel['sourceRefs'], list) and all(s in j['sourceRefs'] for s in panel['sourceRefs']), jid + ': safety sources must resolve through the journey')
        steps = records(j['steps'], jid + ' steps')
        require(len(steps) >= 2, jid + ': a journey needs a teaching sequence')
        reserved = {'main', 'situation', 'practice', 'check', 'next-time', 'continue', 'sources', 'scope', 'reflection', 'safety', 'safety-title'}
        require(not (set(steps) & reserved), jid + ': step ID collides with a page section')
        for step in steps.values():
            fields(step, 'id label paragraphs prompts sourceRefs', jid + ' step')
            prose(step['label'], jid + ' step label')
            texts(step['paragraphs'], jid + ' step teaching')
            texts(step['prompts'], jid + ' reflection prompts', 0)
            require(isinstance(step['sourceRefs'], list) and all(s in j['sourceRefs'] for s in step['sourceRefs']), jid + ': step sources must resolve through the journey')
        fields(j['practice'], 'title intro steps note', jid + ' practice')
        for key in ('title', 'intro', 'note'):
            prose(j['practice'][key], jid + ' practice ' + key)
        texts(j['practice']['steps'], jid + ' practice steps')
        fields(j['check'], 'question answer why', jid + ' understanding check')
        for key in ('question', 'answer', 'why'):
            prose(j['check'][key], jid + ' check ' + key)
        fields(j['nextTime'], 'prompt example', jid + ' next time')
        for key in ('prompt', 'example'):
            prose(j['nextTime'][key], jid + ' ' + key)
        require(isinstance(j['connections'], list) and len(j['connections']) >= 2, jid + ': connect the journey to existing learning')
        for c in j['connections']:
            fields(c, 'href title kind reason', jid + ' connection')
            require(c['kind'] in KINDS, jid + ': unknown connection kind')
            prose(c['title'], jid + ' connection title')
            prose(c['reason'], jid + ' connection purpose')
            local_link(c['href'], jid, root)
        # No source text or scripture is accepted in this navigation layer.
        # Explicit record fields above reject quote/text payloads on connections.
    require(used_sources == set(sources), 'Every registered source must support at least one journey')
    if any(CHILD_SAFETY_AREAS & set(j['areas']) for j in journeys.values()):
        local_link(CHILD_SAFETY_HREF, 'Child-safety help link', root)
    for a in areas.values():
        if a['status'] == 'foundation':
            require(any(a['id'] in j['areas'] for j in journeys.values()), a['id'] + ': foundation status needs a real journey')
    return foundation, journeys, sources


def paras(items):
    return ''.join('<p>' + esc(p) + '</p>' for p in items)


def bullets(items, ordered=False):
    tag = 'ol' if ordered else 'ul'
    return '<' + tag + '>' + ''.join('<li>' + esc(x) + '</li>' for x in items) + '</' + tag + '>'


def relative(href):
    name, _, anchor = href.partition('#')
    return os.path.relpath(name, ROOM).replace(os.sep, '/') + ('#' + anchor if anchor else '')


def citations(refs, sources):
    if not refs:
        return ''
    return '<p class="lw-citations">Source context: ' + ' · '.join(
        '<a href="sources.html#' + esc(s) + '">' + esc(sources[s]['author']) + '</a>' for s in refs) + '</p>'


def shell(title, description, body, current=''):
    nav = [('index.html', 'Start here'), ('curriculum.html', 'Learning map'), ('sources.html', 'Sources')]
    top = ('<header class="topbar"><div class="shell"><a class="brand" href="../index.html">ਮਨ · The Mind<small>Living Wisdom</small></a>'
           '<nav class="top-actions" aria-label="Living Wisdom">' + ''.join(
               '<a href="' + href + '"' + (' aria-current="page"' if current == href else '') + '>' + label + '</a>' for href, label in nav) + '</nav></div></header>')
    foot = ('<footer class="footer"><div class="shell"><nav aria-label="Learning references">'
            '<a href="../start-anywhere/index.html">All everyday questions</a><a href="method.html">How these journeys are made</a>'
            '<a href="../practice.html">Reflection room</a><a href="../learn/help.html">Finding support</a></nav>'
            '<p>Original educational writing · AI-assisted draft, not yet independently reviewed. These adult learning journeys do not diagnose or provide treatment.</p>'
            '<p>No accounts, tracking or scores. This page does not collect or save your answers. The reflection room explains its own optional download controls.</p>'
            '</div></footer>')
    return ('<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
            '<meta http-equiv="Content-Security-Policy" content="' + CSP + '"><meta name="referrer" content="no-referrer">'
            '<meta name="color-scheme" content="dark light"><meta name="description" content="' + esc(description) + '">'
            '<title>' + esc(title) + ' · Living Wisdom</title><link rel="stylesheet" href="../room.css">'
            '<link rel="stylesheet" href="living-wisdom.css"></head><body class="living-wisdom">'
            '<a class="skip" href="#main">Skip to the learning</a>' + top + '<main id="main" class="shell lw-main">' + body + '</main>' + foot + '</body></html>\n')


def draft_note():
    return '<p class="lw-review">Educational draft · Source links checked; independent editorial review pending.</p>'


def render_index(foundation, journeys):
    out = ('<header class="hero lw-hero"><p class="eyebrow">Living Wisdom</p><h1>' + esc(foundation['title']) + '</h1>'
           '<p class="intro-line">' + esc(foundation['lede']) + '</p>' + draft_note() + '</header>')
    out += '<section aria-labelledby="choose"><div class="section-heading"><h2 id="choose">What would help you today?</h2><p>Choose one situation. Take your time.</p></div><div class="lw-grid">'
    for j in journeys.values():
        out += ('<article class="card lw-journey-card"><p class="eyebrow">' + esc(j['time']) + '</p><h3><a href="' + j['id'] + '.html">' + esc(j['question']) + '</a></h3>'
                '<p>' + esc(j['summary']) + '</p><p class="lw-card-action"><a href="' + j['id'] + '.html">Begin this journey <span aria-hidden="true">→</span></a></p></article>')
    out += '</div></section>'
    out += ('<section class="lw-how" aria-labelledby="how"><h2 id="how">Make one idea useful</h2><ol class="lw-process">'
            '<li><strong>Notice</strong><span>Start with a familiar moment.</span></li><li><strong>Understand</strong><span>Learn one useful distinction.</span></li>'
            '<li><strong>Try</strong><span>Work through an optional exercise.</span></li><li><strong>Carry it forward</strong><span>Choose a next step and explore the sources.</span></li></ol>'
            '<p>You can read, reflect silently, or use your own notebook. Every journey connects to the lessons already in the library.</p></section>')
    out += '<section class="lw-companion"><div><p class="eyebrow">A connected education</p><h2>One library, many ways to learn</h2><p>The learning map connects life stages, relationships, thinking, wellbeing and spiritual study. It shows which lessons are available and which areas still need development.</p></div><a class="button-link secondary" href="curriculum.html">Explore the learning map</a></section>'
    return shell(foundation['title'], foundation['lede'], out, 'index.html')


def render_journey(j, sources):
    out = ('<article class="lw-reading"><header class="hero lw-hero"><p class="eyebrow">Living Wisdom · ' + esc(j['time']) + '</p>'
           '<h1>' + esc(j['question']) + '</h1><p>' + esc(j['summary']) + '</p>' + draft_note() + '</header>')
    out += '<nav class="lw-jumps" aria-label="Journey sections"><a href="#situation">Start</a><a href="#practice">Try it</a><a href="#check">Check understanding</a><a href="#continue">Go deeper</a></nav>'
    if 'safety' in j:
        panel = j['safety']
        out += ('<aside class="lw-safety" id="safety" aria-labelledby="safety-title"><h2 id="safety-title">' + esc(panel['title']) + '</h2>'
                + bullets(panel['steps'], True) + '<p>' + esc(panel['note']) + '</p><p><a href="' + esc(relative(panel['link']['href'])) + '">'
                + esc(panel['link']['label']) + '</a></p>' + citations(panel['sourceRefs'], sources) + '</aside>')
    out += '<aside class="lw-intention"><h2>What you can take from this</h2>' + bullets(j['outcomes']) + '</aside>'
    out += '<section class="lw-section" id="situation"><p class="eyebrow">An original fictional example</p><h2>' + esc(j['situation']['title']) + '</h2>' + paras(j['situation']['paragraphs']) + '</section>'
    for step in j['steps']:
        out += '<section class="lw-section" id="' + esc(step['id']) + '"><h2>' + esc(step['label']) + '</h2>' + paras(step['paragraphs'])
        if step['prompts']:
            out += '<aside class="lw-reflect"><h3>Pause and consider</h3>' + bullets(step['prompts']) + '</aside>'
        out += citations(step['sourceRefs'], sources) + '</section>'
    p = j['practice']
    out += '<section class="lw-practice" id="practice"><p class="eyebrow">An original, optional exercise</p><h2>' + esc(p['title']) + '</h2><p>' + esc(p['intro']) + '</p>' + bullets(p['steps'], True) + '<p class="quiet-note">' + esc(p['note']) + '</p></section>'
    c = j['check']
    out += ('<section class="lw-section" id="check"><h2>Check your understanding</h2><p>' + esc(c['question']) + '</p>'
            '<details class="lw-answer"><summary>See an explanation</summary><div><p><strong>' + esc(c['answer']) + '</strong></p><p>' + esc(c['why']) + '</p></div></details>'
            '<p class="quiet-note">This is a learning question, without a score or assessment of you.</p></section>')
    out += ('<section class="lw-next" id="next-time"><p class="eyebrow">Carry one idea into life</p><h2>A next step you can choose</h2><p>' + esc(j['nextTime']['prompt']) + '</p>'
            '<p class="lw-example">' + esc(j['nextTime']['example']) + '</p><p>You can leave this as a thought, use your own notebook, or open the existing <a href="../practice.html">reflection room</a>. Your answers are not collected on this page.</p></section>')
    out += '<section class="lw-section" id="continue"><h2>Continue through the library</h2><p>These links keep each subject in its own context. Following a connection does not make the teachings interchangeable.</p><ul class="lw-connections">'
    for c in j['connections']:
        out += '<li><span class="lw-kind">' + esc(c['kind']) + '</span><a href="' + esc(relative(c['href'])) + '">' + esc(c['title']) + '</a><p>' + esc(c['reason']) + '</p></li>'
    out += '</ul></section><section class="lw-section" id="sources"><h2>Return to the sources</h2><p>The exercises and fictional examples are written for this library. The sources explain the ideas and their limits.</p><ul class="lw-source-links">'
    for sid in j['sourceRefs']:
        s = sources[sid]
        out += '<li><a href="' + esc(s['url']) + '" rel="noreferrer">' + esc(s['title']) + '</a><span>' + esc(s['author']) + '</span><a href="sources.html#' + sid + '">What this source supports</a></li>'
    help_links = '<a href="../learn/help.html">Finding support</a>'
    if CHILD_SAFETY_AREAS & set(j['areas']):
        help_links += ' · <a href="' + relative(CHILD_SAFETY_HREF) + '">Keeping a child safe</a>'
    out += '</ul></section><section class="limits" id="scope"><h2>Keep the scope in view</h2>' + bullets(j['boundaries']) + '<p>' + help_links + '</p></section>'
    next_link = ('<a href="curriculum.html">Explore the learning map →</a>' if j['id'] == 'learn-and-remember'
                 else '<a href="learn-and-remember.html">Make the learning last →</a>')
    out += '<nav class="step-nav" aria-label="Next reading"><a href="index.html">← Choose another journey</a>' + next_link + '</nav></article>'
    return shell(j['title'], j['summary'], out)


def render_curriculum(foundation, journeys):
    out = '<header class="hero lw-hero"><p class="eyebrow">The learning map</p><h1>A connected education for life</h1><p>Start with a journey or follow an existing lesson. The map also makes the next pieces of teaching visible, without presenting them as finished.</p>' + draft_note() + '</header>'
    out += '<nav class="lw-jumps" aria-label="Learning map sections"><a href="#pillars">Five pillars</a><a href="#areas">Areas of learning</a><a href="#life-stages">Life stages</a></nav>'
    out += '<section id="pillars"><h2>Five ways into the same library</h2><div class="lw-pillars">'
    for p in foundation['pillars']:
        out += '<article><h3>' + esc(p['title']) + '</h3><p>' + esc(p['description']) + '</p></article>'
    out += '</div></section><section class="lw-section" id="areas"><h2>What is here, and what comes next</h2><p>Available lessons are drafts where their own pages say so. A planned area is a writing brief, not an available course.</p>'
    for a in foundation['areas']:
        out += '<article class="lw-area" id="area-' + a['id'] + '"><p class="lw-state">' + STATES[a['status']] + '</p><h3>' + esc(a['title']) + '</h3><p>' + esc(a['summary']) + '</p>'
        related = [j for j in journeys.values() if a['id'] in j['areas']]
        if related:
            out += '<ul class="lw-available">' + ''.join('<li><a href="' + j['id'] + '.html">Journey: ' + esc(j['title']) + '</a></li>' for j in related) + '</ul>'
        if a['existing']:
            out += '<p class="lw-label">Existing lessons</p><ul class="lw-available">' + ''.join('<li><a href="' + esc(relative(l['href'])) + '">' + esc(l['title']) + '</a></li>' for l in a['existing']) + '</ul>'
        out += '<details class="lw-answer"><summary>What we are building toward</summary><div>' + bullets(a['next']) + '<h4>What complete teaching will include</h4>' + bullets(a['doneWhen']) + '</div></details></article>'
    out += '</section><section class="lw-section" id="life-stages"><h2>Across a lifetime</h2><p>These are curriculum planning lenses. The four guided journeys in this foundation are for adults; a separate curriculum for children still needs age-appropriate authoring and review.</p><div class="lw-stages">'
    for s in foundation['lifeStages']:
        out += '<article><h3>' + esc(s['title']) + '</h3><p>' + esc(s['description']) + '</p><ul>' + ''.join('<li><a href="#area-' + a + '">' + esc(next(x['title'] for x in foundation['areas'] if x['id'] == a)) + '</a></li>' for a in s['areas']) + '</ul></article>'
    out += '</div></section>'
    return shell('Learning map', 'Available lessons and the next areas of learning across the whole library.', out, 'curriculum.html')


def render_sources(sources, journeys):
    out = '<header class="hero lw-hero"><p class="eyebrow">Sources and scope</p><h1>Follow an idea to its source</h1><p>These records explain what we read, what it supports, and what it does not establish. The original pages remain with their authors and institutions.</p>' + draft_note() + '</header>'
    for sid, s in sources.items():
        out += '<article class="lw-source" id="' + sid + '"><p class="eyebrow">' + esc(s['kind']) + '</p><h2>' + esc(s['title']) + '</h2><p>' + esc(s['author']) + '</p><p><a href="' + esc(s['url']) + '" rel="noreferrer">Read the original source</a></p><dl>'
        for label, value in [('What it supports', s['scope']), ('Limits', s['limitations']), ('What was inspected', s['access']), ('Checked', s['checked']), ('How it is used', s['rights']['use'])]:
            out += '<dt>' + esc(label) + '</dt><dd>' + esc(value) + '</dd>'
        out += '</dl><p class="lw-review">Source checked · Our teaching and the release are still awaiting independent review.</p><p class="lw-label">Used in these journeys</p><ul>' + ''.join('<li><a href="' + j['id'] + '.html">' + esc(j['title']) + '</a></li>' for j in journeys.values() if sid in j['sourceRefs']) + '</ul></article>'
    return shell('Sources and scope', 'Source provenance, reading scope and limitations for the Living Wisdom journeys.', out, 'sources.html')


def render_method():
    body = '<header class="hero lw-hero"><p class="eyebrow">How to use this room</p><h1>Learn, try, reflect, return</h1><p>A journey is a short route through a real-life question. It brings together an explanation, an original example, a practice, and ways to study further.</p>' + draft_note() + '</header>'
    sections = [
        ('Begin with your situation', 'Choose a question that fits, or browse the learning map. You can go straight to an exercise, read the whole journey, or follow an existing lesson. The time shown is an editorial reading estimate, not a countdown.'),
        ('Keep different kinds of teaching distinct', 'Source-informed explanations link to a record saying what the source supports. Fictional situations and optional exercises are our own educational writing. Spiritual and philosophical links stay in their own rooms, with their own historical context and review requirements.'),
        ('Give understanding a chance to become action', 'Try explaining one idea before opening its explanation. Choose a small action that fits your circumstances. Later, consider what happened and what you would change. There is no completion score or measure of your character or spiritual life.'),
        ('Use reflections on your terms', 'These pages have no answer fields, accounts or saved responses. You can reflect silently or use a notebook. The existing reflection room offers tab-only writing and explicit download controls; read its privacy note before using it. These pages do not start reminders or scheduled tasks.'),
        ('Read the authors themselves', 'The source page links to original institutions and authors. No workbook, book, modern translation or copyrighted questionnaire is reproduced here. Existing book lessons keep their own edition-specific reading references. This room adds no invented page numbers or quotations.'),
        ('Know what has been reviewed', 'Checking a source is one step. Checking our explanation, its clinical scope where relevant, accessibility and release readiness are separate steps. The foundation is an AI-assisted draft, not yet independently reviewed for publication. Source and technical checks do not imply author endorsement or specialist approval.'),
        ('Return to deeper study', 'The learning map links to available Thoughtology, psychology and Gurbani study, and journeys now also lead into the Wisdom Traditions courses and the World Wisdom library, each kept in its own context. Future family and child lessons will need a dedicated curriculum and review. The original reader and scripture remain under the Gurbani workstream.'),
    ]
    for title, text in sections:
        body += '<section class="lw-section"><h2>' + title + '</h2><p>' + text + '</p></section>'
    body += '<p class="action-row"><a class="button-link" href="index.html">Choose a journey</a><a class="button-link secondary" href="sources.html">Inspect the sources</a></p>'
    return shell('How these journeys are made', 'The teaching, source, privacy and review boundaries of Living Wisdom.', body, 'method.html')


def build(content=None, root=ROOT, data=None):
    if data is None:
        content = Path(content) if content else root / ROOM / 'content'
        data = {n: read(content / (n + '.json')) for n in INPUTS}
    foundation, journeys, sources = validate(data, root)
    pages = {'index.html': render_index(foundation, journeys), 'curriculum.html': render_curriculum(foundation, journeys), 'sources.html': render_sources(sources, journeys), 'method.html': render_method()}
    pages.update({j['id'] + '.html': render_journey(j, sources) for j in journeys.values()})
    manifest = read(root / 'tools/learning-modules.json').get('journeys', {})
    require(manifest.get('room') == ROOM, 'Living Wisdom must be registered in the shared manifest')
    require(set(pages) == {n + '.html' for n in manifest.get('pages', [])}, 'Generated journey pages must equal the exact registration')
    parsed = {}
    for name, text in pages.items():
        parser = Markup()
        parser.feed(text)
        require(parser.policies == [CSP], name + ': exact script-free policy required')
        require(not parser.bad_attribute, name + ': inline styles and event handlers forbidden')
        require(not (set(parser.tags) & {'script', 'iframe', 'audio', 'video', 'form', 'input', 'textarea', 'object', 'embed'}), name + ': no scripts, embeds or answer collection')
        require(len(parser.ids) == len(set(parser.ids)), name + ': duplicate section ID')
        require(parser.tags.count('h1') == 1, name + ': one page heading required')
        parsed[name] = parser
    for name, parser in parsed.items():
        for href in parser.refs:
            url = urlsplit(href)
            if url.scheme:
                require(url.scheme == 'https', name + ': unsafe link scheme')
                continue
            dest = (Path(ROOM) / url.path).as_posix() if url.path else ROOM + '/' + name
            target = Path(os.path.normpath(dest))
            if target.parent.as_posix() == ROOM and target.name in pages:
                if url.fragment:
                    require(url.fragment in parsed[target.name].ids, name + ': broken generated anchor ' + href)
            else:
                require((root / target).resolve().is_relative_to(root.resolve()), name + ': escaping output link')
                require((root / target).is_file(), name + ': broken output link ' + href)
                require(_preview_policy.included(target.as_posix()), name + ': output destination is not included in device preview ' + href)
                if url.fragment:
                    local_link(target.as_posix() + '#' + url.fragment, name, root)
    return {ROOM + '/' + n: text.encode('utf-8') for n, text in pages.items()}, {'journeys': len(journeys), 'pages': len(pages), 'areas': len(foundation['areas']), 'pillars': len(foundation['pillars']), 'sources': len(sources)}


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('--check', action='store_true')
    parser.add_argument('--dry-run', action='store_true')
    parser.add_argument('--content', type=Path)
    args = parser.parse_args()
    try:
        outputs, counts = build(args.content)
        stale = []
        if not args.dry_run:
            for name, data in outputs.items():
                target = ROOT / name
                if args.check:
                    if not target.is_file() or target.read_bytes() != data:
                        stale.append(name)
                else:
                    target.parent.mkdir(parents=True, exist_ok=True)
                    target.write_bytes(data)
        require(not stale, 'Stale generated pages: ' + ', '.join(stale))
        print(json.dumps({'status': 'PASS', 'mode': 'check' if args.check else 'dry-run' if args.dry_run else 'build', **counts}))
    except (ValueError, KeyError, TypeError, OSError) as error:
        print('Living Wisdom: ' + str(error), file=sys.stderr)
        return 1
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
