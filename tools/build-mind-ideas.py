#!/usr/bin/env python3
"""Build the Mind Library idea pages.

First topic: Stress, burnout and recovery. One idea, one home page, one
picture, named links to its neighbours, and four doors in: by topic, by
question, by map and by book.

The pages are static HTML. They carry no script and no inline style, make no
network request and store nothing. Glance, Understand and Study are one
explanation at three depths, switched with plain radio buttons and CSS.

    python3 tools/build-mind-ideas.py            write the pages
    python3 tools/build-mind-ideas.py --check    fail if any page is stale
    python3 tools/build-mind-ideas.py --preview out.html
                                                 also write a one-file preview
    python3 tools/build-mind-ideas.py --room psychology/thoughtology
                                                 build another topic folder

Every rule in check() is a promise the pages make. A page is not built if
one is broken.
"""
from __future__ import annotations
import argparse
import hashlib
import html
import json
import re
import sys
from pathlib import Path

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
import mind_diagrams as dg  # noqa: E402

ROOT = Path(__file__).resolve().parents[1]
ROOM = ROOT / 'psychology/ideas'
OUT = 'psychology/ideas/'
CSP = ("default-src 'none'; script-src 'none'; style-src 'self'; img-src 'self'; font-src 'self'; "
       "connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-src 'none'")
TOKEN = re.compile(r'\{\{fact:([a-z0-9-]+)\}\}')
ALLOWED_NUMBERS = re.compile(r'\b(?:19|20)\d\d\b|ICD-11|95% confidence interval')
GURMUKHI = re.compile('[਀-੿]')
FILES = ('ideas', 'diagrams', 'evidence', 'facts', 'sources', 'links', 'externals', 'questions', 'book-maps')
OPTIONAL_FILES = ('labs',)
STATIC_PAGES = ('index', 'questions', 'map', 'evidence', 'sources')
REVIEW = 'Read by the author on the date shown. Not yet independently reviewed.'
NUMBER_WORDS = ('zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty')


def section_heading(text, frag):
    """The English heading of the element carrying id=frag, or None."""
    m = re.search(r'<(\w+)\b[^>]*\bid="%s"[^>]*>(.*?)</\1>' % re.escape(frag), text, re.S)
    if not m:
        return None
    inner = m.group(2)
    if not re.fullmatch(r'h[1-6]|strong|summary', m.group(1)):
        h = re.search(r'<(h[1-6]|strong|summary)\b[^>]*>(.*?)</\1>', inner, re.S)
        inner = h.group(2) if h else inner
    en = re.search(r'<[^>]*\blang="en"[^>]*>(.*?)</', inner, re.S)
    inner = en.group(1) if en else inner
    return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', inner))).strip() or None


def require(ok, message):
    if not ok:
        raise ValueError(message)


def esc(value):
    return html.escape(str(value), quote=True)


def words(value):
    return len(re.findall(r"[A-Za-z][A-Za-z’'-]*", TOKEN.sub(' ', value)))


def strings(value):
    if isinstance(value, str):
        yield value
    elif isinstance(value, list):
        for item in value:
            yield from strings(item)
    elif isinstance(value, dict):
        for item in value.values():
            yield from strings(item)


class Library:
    """The content, loaded and checked."""

    def __init__(self, content: Path):
        self.raw = {}
        for name in FILES:
            data = (content / (name + '.json')).read_bytes()
            self.raw[name] = data
            setattr(self, name.replace('-', '_'), json.loads(data))
        self.optional = [name for name in OPTIONAL_FILES if (content / (name + '.json')).is_file()]
        for name in self.optional:
            self.raw[name] = (content / (name + '.json')).read_bytes()
        self.labs = json.loads(self.raw['labs'])['labs'] if 'labs' in self.optional else []
        self.hub = self.ideas['hub']
        self.idea_list = sorted(self.ideas['ideas'], key=lambda i: i['order'])
        self.idea = {i['id']: i for i in self.idea_list}
        self.diagram = {d['id']: d for d in self.diagrams['diagrams']}
        self.card = {c['id']: c for c in self.evidence['cards']}
        self.fact = {f['id']: f for f in self.facts['facts']}
        self.source = {s['id']: s for s in self.sources['sources']}
        self.relation = self.links['relations']
        self.link_list = self.links['links']
        self.external = {e['id']: e for e in self.externals['externals']}
        self.question_list = self.questions['questions']
        self.book_list = self.book_maps['books']
        self.book = {b['id']: b for b in self.book_list}
        # Scientific names that contain digits (receptor names such as D1) are declared once in the hub.
        # They are names, not numbers, so they pass the number rule; anything else with a digit still fails.
        self.named_terms = self.hub.get('namedTerms', [])
        for term in self.named_terms:
            require(re.search(r'[A-Za-z\u0370-\u03ff]', term) and len(term) <= 12, 'Named term must be a short name with letters, not a number: ' + term)
        self.named_re = re.compile('|'.join(re.escape(t) for t in sorted(self.named_terms, key=len, reverse=True))) if self.named_terms else None
        self.input_hash = hashlib.sha256(b''.join(self.raw[n] for n in FILES + tuple(self.optional))).hexdigest()
        self.check()

    # -- the checker -------------------------------------------------------
    def tokens_ok(self, value, where):
        for fact_id in TOKEN.findall(value):
            require(fact_id in self.fact, where + ' names an unknown number record: ' + fact_id)
            self.used_facts.add(fact_id)
        loose = ALLOWED_NUMBERS.sub('', TOKEN.sub('', value))
        if self.named_re:
            loose = self.named_re.sub('', loose)
        require(not re.search(r'\d', loose), where + ' has a number typed into the text; move it to facts.json: ' + value[:90])
        require(not GURMUKHI.search(value), where + ' must be English: ' + value[:60])

    def check(self):
        self.used_facts, self.used_cards, self.used_sources, self.used_diagrams = set(), set(), set(), set()
        for name, items in (('idea', self.idea_list), ('diagram', self.diagrams['diagrams']), ('evidence card', self.evidence['cards']),
                            ('number record', self.facts['facts']), ('source', self.sources['sources']),
                            ('external page', self.externals['externals']), ('question', self.question_list)):
            ids = [item['id'] for item in items]
            require(len(ids) == len(set(ids)), 'Each ' + name + ' needs its own id')
        require(not set(self.idea) & set(self.external), 'An idea and an external page share an id')
        require([i['order'] for i in self.idea_list] == list(range(1, len(self.idea_list) + 1)), 'Ideas are numbered in order with no gaps')

        # Sources and number records.
        for source in self.source.values():
            require(source['access'] in self.sources['accessLevels'], source['id'] + ' has an unknown access level')
            require(source.get('cite') and source.get('kind') and re.fullmatch(r'\d{4}-\d\d-\d\d', source.get('checked', '')), source['id'] + ' needs a citation, a kind and a checked date')
            if source['access'] == 'citation-only':
                require('url' not in source, source['id'] + ' was not read, so it carries no link')
            else:
                require(source.get('url', '').startswith('https://'), source['id'] + ' needs an https link')
            if source['access'] == 'inherited':
                require(source.get('inheritedFrom'), source['id'] + ' must say which existing lesson it comes from')
        for fact in self.fact.values():
            for field in ('display', 'what', 'population', 'method', 'sourceId', 'locator', 'limits', 'checked'):
                require(fact.get(field), fact['id'] + ' number record needs ' + field)
            require(fact['sourceId'] in self.source, fact['id'] + ' points at an unknown source')
            require(not GURMUKHI.search(json.dumps(fact, ensure_ascii=False)), fact['id'] + ' must be English')
            self.used_sources.add(fact['sourceId'])

        # Evidence cards.
        for card in self.card.values():
            where = 'Evidence card ' + card['id']
            require(card['category'] in self.evidence['categories'], where + ' has an unknown category')
            require(card['kind'] in self.evidence['kinds'], where + ' has an unknown kind of knowledge')
            require(card['inference'] in self.evidence['inferences'], where + ' has an unknown kind of inference')
            require(card.get('sourceIds'), where + ' needs a source')
            for source_id in card['sourceIds']:
                require(source_id in self.source, where + ' points at an unknown source ' + source_id)
                self.used_sources.add(source_id)
            for field in ('claim', 'design', 'who', 'did', 'found', 'cannot'):
                require(card.get(field, '').strip(), where + ' needs ' + field)
                self.tokens_ok(card[field], where + ' ' + field)
                for fact_id in TOKEN.findall(card[field]):
                    require(self.fact[fact_id]['sourceId'] in card['sourceIds'], where + ' shows a number from a source it does not cite: ' + fact_id)

        # Pictures.
        for diagram in self.diagram.values():
            where = 'Picture ' + diagram['id']
            require(diagram['type'] in dg.TYPES, where + ' has an unknown type')
            require(diagram.get('title') and diagram.get('twin'), where + ' needs a title and a text twin')
            for value in strings({k: v for k, v in diagram.items() if k not in ('id', 'type', 'layout', 'image') and not isinstance(v, (int, float))}):
                if re.fullmatch(r'[a-z0-9-]+', value) and (value in self.fact or value in self.idea or value in self.external or value in self.diagram):
                    continue
                if diagram['type'] == 'timeline' and re.fullmatch(r'\d{4}', value):
                    continue
                self.tokens_ok(value, where)
            if diagram['type'] == 'chart':
                for group in diagram['groups']:
                    for row in group['rows']:
                        require(row['fact'] in self.fact, where + ' charts an unknown number record ' + row['fact'])
                        self.used_facts.add(row['fact'])
            if diagram['type'] == 'map':
                for node in diagram['nodes']:
                    if node.get('link'):
                        require(node['link'] in self.idea or node['link'] in self.external, where + ' links to an unknown page ' + node['link'])
            if diagram['type'] == 'timeline':
                for event in diagram['events']:
                    require(event.get('sourceId') in self.source, where + ' needs a source for ' + event['year'])
                    self.used_sources.add(event['sourceId'])

        # Links between ideas.
        seen, linked = set(), set()
        for link in self.link_list:
            where = 'Link ' + link['from'] + ' ' + link['rel'] + ' ' + link.get('to', link.get('toText', '?'))
            require(link['rel'] in self.relation, where + ' uses a word outside the closed list')
            require(link['from'] in self.idea, where + ' starts from an unknown idea')
            require(('to' in link) != ('toText' in link), where + ' needs exactly one target')
            if 'to' in link:
                require(link['to'] in self.idea or link['to'] in self.external, where + ' points at an unknown page')
                require(link['to'] != link['from'], where + ' points at itself')
                if link['to'] in self.idea:
                    linked.add(link['to'])
            key = (link['from'], link['rel'], link.get('to', link.get('toText')))
            require(key not in seen, where + ' is listed twice')
            seen.add(key)
            linked.add(link['from'])
            require(link.get('statement', '').strip(), where + ' needs a sentence saying what the link means')
            self.tokens_ok(link['statement'], where)
            if self.relation[link['rel']]['claim']:
                require(link.get('evidence'), where + ' makes a claim, so it must name its evidence')
                for card_id in link['evidence']:
                    require(card_id in self.card, where + ' names unknown evidence ' + card_id)
                    require(card_id in self.idea[link['from']]['study']['evidence'] or
                            (link.get('to') in self.idea and card_id in self.idea[link['to']]['study']['evidence']),
                            where + ' cites evidence that neither page shows: ' + card_id)
            else:
                require('evidence' not in link, where + ' is not a claim link and should carry no evidence')
        self.isolated = [i['id'] for i in self.idea_list if i['id'] not in linked]
        require(not self.isolated, 'Ideas with no links at all: ' + ', '.join(self.isolated))
        hub_map = self.diagram['d-hub-map']
        recorded = {(l['from'], l['rel'], l['to']) for l in self.link_list if 'to' in l}
        node_page = {n['id']: n.get('link') for n in hub_map['nodes']}
        for edge in hub_map['edges']:
            require(tuple(edge.get('link', ())) in recorded, 'The map draws a line that is not in links.json: ' + edge['from'] + ' to ' + edge['to'])
            require({edge['link'][0], edge['link'][2]} == {node_page[edge['from']], node_page[edge['to']]}, 'The map line joins different pages from its link: ' + edge['from'] + ' to ' + edge['to'])

        # Ideas.
        for idea in self.idea_list:
            where = 'Idea ' + idea['id']
            require(idea['anchor'] in self.diagram, where + ' needs an anchor picture')
            require(len(idea['glance']) <= 240, where + ' glance line is too long')
            require(3 <= len(idea['minute']) <= 5 and len(idea['steps']) >= 3 and len(idea['checks']) == 3, where + ' needs a one-minute summary, steps and three checks')
            require(len(idea['mixups']) >= 2 and len(idea['showsUp']) >= 2 and len(idea['life']['reading']) >= 2, where + ' needs mix-ups, examples and a worked example')
            require(idea['life']['scenario'].startswith('Fictional example:'), where + ' example must be labelled as fictional')
            if 'urgent' in idea:
                # A visible safety panel, shown at every depth; never a substitute for the help page.
                require(idea['urgent'].get('title') and 2 <= len(idea['urgent'].get('lines', [])) <= 7, where + ' safety panel needs a title and two to seven lines')
            study = idea['study']
            require(len(study['evidence']) >= 2 and len(study['lenses']) >= 2 and study['limits'], where + ' needs evidence, at least two lenses and stated limits')
            page_sources = set()
            for card_id in study['evidence']:
                require(card_id in self.card, where + ' names unknown evidence ' + card_id)
                self.used_cards.add(card_id)
                page_sources.update(self.card[card_id]['sourceIds'])
            for lens in study['lenses']:
                require(lens['kind'] in self.evidence['kinds'], where + ' lens has an unknown kind of knowledge')
                for source_id in lens['sourceIds']:
                    require(source_id in self.source, where + ' lens points at an unknown source ' + source_id)
                    self.used_sources.add(source_id)
            for diagram_id in [idea['anchor']] + idea.get('extra', []) + study.get('diagrams', []):
                require(diagram_id in self.diagram, where + ' names an unknown picture ' + diagram_id)
                require(diagram_id not in self.used_diagrams, 'Picture ' + diagram_id + ' is used on two pages')
                self.used_diagrams.add(diagram_id)
                if self.diagram[diagram_id]['type'] == 'chart':
                    for group in self.diagram[diagram_id]['groups']:
                        for row in group['rows']:
                            require(self.fact[row['fact']]['sourceId'] in page_sources, where + ' charts a number whose source is not on the page: ' + row['fact'])
            idea['_lessons'] = [l['to'] for l in self.link_list if l['from'] == idea['id'] and l['rel'] == 'explained-in' and l['to'] in self.external]
            require(idea['_lessons'], where + ' should point to at least one existing full lesson')
            teaching = {k: v for k, v in idea.items() if k not in ('id', 'order', 'anchor', 'extra', 'study') and not k.startswith('_')}
            teaching['lenses'] = [{k: v for k, v in lens.items() if k not in ('kind', 'sourceIds')} for lens in study['lenses']]
            teaching['limits'] = study['limits']
            for value in strings(teaching):
                self.tokens_ok(value, where)
                for fact_id in TOKEN.findall(value):
                    require(self.fact[fact_id]['sourceId'] in page_sources, where + ' shows a number whose source is not on the page: ' + fact_id)
            idea['_words'] = sum(words(v) for v in strings(teaching))
            require(idea['_words'] >= 450, where + ' is too thin to teach the idea')
        for value in strings(self.hub):
            self.tokens_ok(value, 'Hub')

        # Doors.
        for question in self.question_list:
            require(1 <= len(question['ideas']) <= 3 and all(i in self.idea for i in question['ideas']), 'Question ' + question['id'] + ' must lead to one to three ideas')
            self.tokens_ok(question['q'] + ' ' + question['short'], 'Question ' + question['id'])
        for book in self.book_list:
            where = 'Book map ' + book['id']
            require(book['sourceId'] in self.source, where + ' needs a source')
            self.used_sources.add(book['sourceId'])
            numbers = [c['n'] for c in book['chapters']]
            require(numbers == list(range(1, book['inspection']['chaptersListed'] + 1)), where + ' lists every chapter once, in order')
            require(book['inspection']['chapterTextInspected'] <= len(numbers), where + ' inspection count')
            for chapter in book['chapters']:
                target = (ROOM / chapter['companion']).resolve()
                require(target.is_file(), where + ' companion page is missing: ' + chapter['companion'])
                heading = re.search(r'<h1[^>]*>(.*?)</h1>', target.read_text(encoding='utf-8'), re.S)
                require(heading and html.unescape(re.sub(r'<[^>]+>', '', heading.group(1))).strip() == '%d · %s' % (chapter['n'], chapter['title']),
                        where + ' companion title has changed for chapter %d' % chapter['n'])
                for ref in chapter['ideas']:
                    require(ref['id'] in self.idea, where + ' links chapter %d to an unknown idea' % chapter['n'])
                    self.tokens_ok(ref['why'], where)
                if chapter.get('evidence'):
                    require(chapter['evidence'] in self.card, where + ' names unknown evidence')
                    self.used_cards.add(chapter['evidence'])
            for item in book['differs']:
                self.tokens_ok(item['text'], where)
                if item.get('evidence'):
                    require(item['evidence'] in self.card, where + ' names unknown evidence')
                    self.used_cards.add(item['evidence'])
                if item.get('external'):
                    require(item['external'] in self.external, where + ' names an unknown page')
            for value in strings([book['lede'], book['caution'], book['adds'], book['inspection']['statement']]):
                self.tokens_ok(value, where)

        # Pages that already exist elsewhere in the app. A link may point at one
        # section of a page (href ending in #id); then the page title and the
        # section heading are both recorded and checked, so neither can drift.
        for ext in self.external.values():
            path, _, frag = ext['href'].partition('#')
            target = (ROOM / path).resolve()
            require(str(target).startswith(str(ROOT)) and target.is_file(), 'Linked page is missing: ' + ext['href'])
            text = target.read_text(encoding='utf-8')
            title = re.search(r'<title>(.*?)</title>', text, re.S)
            page_title = html.unescape(title.group(1)).split(' · ')[0].strip() if title else None
            if frag:
                require(re.fullmatch(r'[A-Za-z0-9_-]+', frag), 'Bad section link: ' + ext['href'])
                require(page_title and page_title == ext.get('page'), 'Linked page title has changed: ' + ext['href'])
                require(section_heading(text, frag) == ext.get('section'), 'Linked section has changed or is missing: ' + ext['href'])
                require(isinstance(ext['title'], str) and ext['title'].strip() and '<' not in ext['title'], 'A section link needs a plain label: ' + ext['href'])
            else:
                require(page_title == ext['title'], 'Linked page title has changed: ' + ext['href'])

        # Thought laboratories: branching scenarios with no script.
        lab_ids = [lab['id'] for lab in self.labs]
        require(len(lab_ids) == len(set(lab_ids)) and not set(lab_ids) & (set(self.idea) | set(self.external)), 'Each lab needs its own id')
        for lab in self.labs:
            where = 'Lab ' + lab['id']
            require(lab['scenario'].startswith('Fictional example:'), where + ' scenario must be labelled as fictional')
            require(lab.get('notice'), where + ' must say it is a learning exercise, not an assessment')
            require(len(lab['steps']) >= 2, where + ' needs at least two steps')
            for step in lab['steps']:
                require(2 <= len(step['choices']) <= 5, where + ' each step offers two to five choices')
                for choice in step['choices']:
                    require(choice.get('label') and choice.get('result'), where + ' each choice needs a label and a result')
                    require('score' not in choice and 'diagnosis' not in choice, where + ' gives no scores and no labels')
                    require(not choice.get('idea') or choice['idea'] in self.idea, where + ' choice points at an unknown idea')
            for value in strings({k: v for k, v in lab.items() if k not in ('id', 'ideas')}):
                self.tokens_ok(value, where)
            for idea_id in lab['ideas']:
                require(idea_id in self.idea, where + ' points at an unknown idea ' + idea_id)

        # Nothing unused, nothing orphaned.
        for diagram_id in ('d-hub-map', self.hub.get('timeline', 'd-stress-timeline')):
            self.used_diagrams.add(diagram_id)
        for name, have, used in (('Picture', self.diagram, self.used_diagrams), ('Evidence card', self.card, self.used_cards),
                                 ('Number record', self.fact, self.used_facts), ('Source', self.source, self.used_sources)):
            spare = sorted(set(have) - used)
            require(not spare, name + ' not used anywhere: ' + ', '.join(spare))

    # -- the scoreboard ----------------------------------------------------
    def scoreboard(self):
        access = {}
        for source in self.source.values():
            access[source['access']] = access.get(source['access'], 0) + 1
        categories = {}
        for card in self.card.values():
            categories[card['category']] = categories.get(card['category'], 0) + 1
        claim_links = [l for l in self.link_list if self.relation[l['rel']]['claim']]
        types = sorted({self.diagram[d]['type'] for d in self.used_diagrams})
        book = self.book_list[0] if self.book_list else {'chapters': [], 'inspection': {'chapterTextInspected': 0}}
        return {
            'ideasPlanned': len(self.idea_list), 'ideasWithHomePage': len(self.idea_list),
            'ideasWithAnchorPicture': sum(1 for i in self.idea_list if i['anchor'] in self.diagram),
            'pictures': len(self.used_diagrams), 'pictureTypesUsed': types, 'pictureTypesAvailable': len(dg.TYPES),
            'links': len(self.link_list), 'claimLinks': len(claim_links),
            'claimLinksWithEvidence': sum(1 for l in claim_links if l.get('evidence')), 'isolatedIdeas': len(self.isolated),
            'evidenceCards': len(self.card), 'evidenceByCategory': categories,
            'numberRecords': len(self.fact), 'numbersTiedToSource': len(self.fact),
            'numbersInherited': sum(1 for f in self.fact.values() if f.get('inherited')),
            'sources': len(self.source), 'sourcesByAccess': access,
            'questions': len(self.question_list),
            'bookChaptersListed': len(book['chapters']), 'bookChaptersLinked': sum(1 for c in book['chapters'] if c['ideas']),
            'bookChapterTextInspected': book['inspection']['chapterTextInspected'],
            'englishTeachingWords': sum(i['_words'] for i in self.idea_list),
            'ideasIndependentlyReviewed': 0, 'evidenceCardsIndependentlyReviewed': 0, 'numbersIndependentlyChecked': sum(1 for f in self.fact.values() if f.get('inherited')),
            'testedOnPhysicalIphone': False,
        } | ({'labs': len(self.labs)} if self.labs else {})


class Site:
    """Turns the checked content into pages. One code path serves the
    multi-file app pages and the one-file preview; only links differ."""

    def __init__(self, lib: Library, preview=False):
        self.lib, self.preview = lib, preview
        self.keys = ['index'] + [i['id'] for i in lib.idea_list] + ['questions', 'map'] + [l['id'] for l in lib.labs] + [b['id'] for b in lib.book_list] + ['evidence', 'sources']

    # -- links -------------------------------------------------------------
    def href(self, target, frag=None):
        if target in self.lib.external:
            return None if self.preview else self.lib.external[target]['href']
        require(target in self.keys, 'Unknown page ' + str(target))
        anchor = (target + '--' + frag) if frag else None
        if self.preview:
            return '#' + (anchor or 'p-' + target)
        return target + '.html' + ('#' + anchor if anchor else '')

    def a(self, target, label, frag=None, cls=''):
        url = self.href(target, frag)
        attr = ' class="%s"' % cls if cls else ''
        if url is None:
            return '<span%s>%s <small class="in-app">(opens in the app)</small></span>' % (attr, esc(label))
        return '<a%s href="%s">%s</a>' % (attr, esc(url), esc(label))

    def title_of(self, target):
        lib = self.lib
        if target in lib.idea:
            return lib.idea[target]['title']
        if target in lib.external:
            return lib.external[target]['title']
        if target in lib.book:
            return lib.book[target]['title']
        for lab in lib.labs:
            if lab['id'] == target:
                return lab['title']
        return {'index': lib.hub['title'], 'questions': 'Questions', 'map': 'The map', 'evidence': 'Evidence and scoreboard', 'sources': 'Sources'}[target]

    def inline(self, value, page=None):
        def number(match):
            fact = self.lib.fact[match.group(1)]
            url = self.href('evidence', 'fact-' + fact['id'])
            return '<a class="fact" href="%s" title="Where this number comes from">%s</a>' % (esc(url), esc(fact['display']))
        return TOKEN.sub(number, esc(value))

    def ctx(self):
        return {'facts': self.lib.fact, 'inline': self.inline, 'href': self.href, 'images': {}}

    def figure(self, page, diagram_id, anchor=False):
        diagram = dict(self.lib.diagram[diagram_id])
        diagram['id'] = page + '--' + diagram_id
        return dg.figure(diagram, self.ctx(), anchor)

    # -- shared pieces -----------------------------------------------------
    def chip(self, card_id):
        card = self.lib.card[card_id]
        category = self.lib.evidence['categories'][card['category']]
        return '<span class="ev-badge ev-%s">%s</span>' % (card['category'], esc(category['label']))

    def source_link(self, source_id, short=False):
        source = self.lib.source[source_id]
        label = source['cite'].split('.')[0] if short else source['cite']
        if short:
            year = re.search(r'\b(?:19|20)\d\d\b', source['cite'])
            label = label + (' (' + year.group(0) + ')' if year else '')
        if 'url' in source:
            return '<a href="%s" rel="noreferrer noopener">%s</a>' % (esc(source['url']), esc(label))
        return esc(label)

    def card_html(self, page, card_id, open_=False):
        lib, card = self.lib, self.lib.card[card_id]
        dates = sorted({lib.source[s]['checked'] for s in card['sourceIds']})
        levels = sorted({lib.source[s]['access'] for s in card['sourceIds']})
        out = '<details class="ev ev-card-%s" id="%s--%s"%s><summary>%s<span class="ev-claim">%s</span></summary><dl>' % (
            card['category'], page, card_id, ' open' if open_ else '', self.chip(card_id), self.inline(card['claim']))
        out += '<dt>Kind of knowledge</dt><dd>%s · %s<br><span class="ev-inference">%s</span></dd>' % (
            esc(lib.evidence['kinds'][card['kind']]), esc(card['design']), esc(lib.evidence['inferences'][card['inference']]))
        for label, field in (('Who was studied', 'who'), ('What was done', 'did'), ('What was found', 'found'), ('What it cannot tell us', 'cannot')):
            out += '<dt>%s</dt><dd>%s</dd>' % (label, self.inline(card[field]))
        out += '<dt>Source</dt><dd>%s</dd>' % '<br>'.join(
            '%s <small class="link-kind">%s</small>' % (self.source_link(s, short=True), esc(lib.source[s]['kind'])) for s in card['sourceIds'])
        out += '<dt>Review status</dt><dd>Source access: %s. Checked %s. Not yet independently reviewed.</dd>' % (
            esc(', '.join(level.replace('-', ' ') for level in levels)), esc(', '.join(dates)))
        return out + '</dl></details>'

    def footer(self):
        help_link = self.a('learn-help', 'Finding help')
        return ('<footer class="footer"><div class="shell"><nav aria-label="Library references">%s%s%s</nav>'
                '<p>Original educational pages · AI-assisted draft, not yet independently reviewed. For learning, not for diagnosis or treatment. '
                'No accounts, no tracking, no scoring, and nothing you open or answer is stored.</p></div></footer>'
                % (self.a('evidence', 'Evidence and scoreboard'), self.a('sources', 'Sources'), help_link))

    def topbar(self):
        lib = self.lib
        fourth = self.a(lib.book_list[0]['id'], 'Book') if lib.book_list else self.a(lib.labs[0]['id'], 'Lab') if lib.labs else ''
        home = '#p-index' if self.preview else '../index.html'
        return ('<header class="topbar"><div class="shell"><a class="brand" href="%s">ਮਨ · The Mind<small>Mind Library</small></a>'
                '<nav class="top-actions" aria-label="Four doors into the library">%s%s%s%s</nav></div></header>'
                % (home, self.a('index', 'Topic'), self.a('questions', 'Questions'), self.a('map', 'Map'), fourth))

    # -- idea page ---------------------------------------------------------
    def links_html(self, idea):
        lib, page = self.lib, idea['id']
        groups, order = {}, []
        for link in lib.link_list:
            if link['from'] != page:
                continue
            rel = lib.relation[link['rel']]
            if rel['group'] not in groups:
                groups[rel['group']] = []
                order.append(rel['group'])
            target = self.a(link['to'], self.title_of(link['to'])) if 'to' in link else '<span class="link-text">%s</span>' % esc(link['toText'])
            kind = ''
            if link.get('to') in lib.external:
                kind = ' <small class="link-kind">%s</small>' % esc(lib.external[link['to']]['kind'])
            proof = ''
            if link.get('evidence'):
                proof = '<span class="link-proof">Evidence: ' + ' '.join(
                    '<a href="%s">%s</a>' % (esc(self.href(page if c in idea['study']['evidence'] else link['to'], c)), self.chip(c)) for c in link['evidence']) + '</span>'
            groups[rel['group']].append('<li>%s%s<span class="link-say">%s</span>%s</li>' % (target, kind, self.inline(link['statement']), proof))
        out = ''.join('<div class="link-group"><h3>%s</h3><ul>%s</ul></div>' % (esc(group), ''.join(groups[group])) for group in order)
        incoming = [l for l in lib.link_list if l.get('to') == page]
        if incoming:
            out += '<div class="link-group link-in"><h3>Ideas that point here</h3><ul>' + ''.join(
                '<li>%s <span class="link-rel">%s</span> this idea<span class="link-say">%s</span></li>' % (
                    self.a(l['from'], self.title_of(l['from'])), esc(lib.relation[l['rel']]['phrase']), self.inline(l['statement'])) for l in incoming) + '</ul></div>'
        return out

    def idea_page(self, idea):
        lib, page, n = self.lib, idea['id'], len(self.lib.idea_list)
        study = idea['study']
        out = '<article class="idea" id="%s--glance">' % page
        out += '<header class="idea-head"><p class="eyebrow">%s · Idea %d of %d</p><h1>%s</h1><p class="glance">%s</p></header>' % (
            self.a('index', lib.hub['title']), idea['order'], n, esc(idea['title']), self.inline(idea['glance']))
        if idea.get('urgent'):
            panel = idea['urgent']
            out += '<aside class="care urgent" id="%s--urgent" aria-labelledby="%s--urgent-title"><h2 id="%s--urgent-title">%s</h2>%s<p>%s</p></aside>' % (
                page, page, page, esc(panel['title']), ''.join('<p>%s</p>' % self.inline(line) for line in panel['lines']), self.a('learn-help', 'Finding help'))
        out += '<nav class="zoom" aria-label="How deep do you want to go?">'
        for level, name, hint in ((1, 'Glance', 'one minute'), (2, 'Understand', 'how it works'), (3, 'Study', 'the evidence')):
            out += '<a class="z%d" href="%s"><strong>%s</strong><small>%s</small></a>' % (level, esc(self.href(page, name.lower())), name, hint)
        out += '</nav>'
        out += self.figure(page, idea['anchor'], anchor=True)
        out += '<section class="minute"><h2>In one minute</h2>' + ''.join('<p>%s</p>' % self.inline(line) for line in idea['minute']) + '</section>'
        out += '<p class="deeper only-1"><a href="%s">Understand how it works <span aria-hidden="true">↓</span></a></p>' % esc(self.href(page, 'understand'))

        out += '<div class="lv2" id="%s--understand">' % page
        out += '<section><h2>%s</h2><ol class="steps">%s</ol></section>' % (esc(idea['stepsTitle']), ''.join(
            '<li><strong>%s</strong><span>%s</span></li>' % (esc(step['title']), self.inline(step['text'])) for step in idea['steps']))
        for diagram_id in idea.get('extra', []):
            out += self.figure(page, diagram_id)
        life = idea['life']
        out += '<section class="life"><h2>See it in a life</h2><h3>%s</h3><p class="scenario">%s</p><ul>%s</ul></section>' % (
            esc(life['title']), self.inline(life['scenario']), ''.join('<li>%s</li>' % self.inline(line) for line in life['reading']))
        out += '<section><h2>Where it shows up</h2><ul>%s</ul></section>' % ''.join('<li>%s</li>' % self.inline(line) for line in idea['showsUp'])
        out += '<section><h2>Common mix-ups</h2><dl class="mixups">%s</dl></section>' % ''.join(
            '<div><dt><span class="mix-mark" aria-hidden="true">✕</span> %s</dt><dd>%s</dd></div>' % (self.inline(m['claim']), self.inline(m['correction'])) for m in idea['mixups'])
        if idea.get('care'):
            out += '<aside class="care" aria-label="When to seek care"><p>%s</p><p>%s</p></aside>' % (self.inline(idea['care']), self.a('learn-help', 'Finding help'))
        out += '<section class="checks"><h2>Check yourself</h2><p class="hint">Answer in your head, then open. Nothing is saved or scored.</p>%s</section>' % ''.join(
            '<details><summary>%s</summary><p>%s</p></details>' % (self.inline(c['q']), self.inline(c['a'])) for c in idea['checks'])
        out += '<p class="deeper only-2"><a href="%s">Study the evidence <span aria-hidden="true">↓</span></a></p>' % esc(self.href(page, 'study'))
        out += '</div>'

        out += '<div class="lv3" id="%s--study">' % page
        out += '<section><h2>How sure are we?</h2><p class="hint">Each claim carries a label in words. Open one to see who was studied and what it cannot tell us. %s</p>%s</section>' % (
            self.a('evidence', 'What the labels mean', 'labels'), ''.join(self.card_html(page, card_id) for card_id in study['evidence']))
        for diagram_id in study.get('diagrams', []):
            out += self.figure(page, diagram_id)
        out += '<section><h2>Different lenses</h2><div class="lenses">%s</div></section>' % ''.join(
            '<article><p class="lens-kind">%s</p><h3>%s</h3><p>%s</p><p class="lens-limit"><strong>Limit:</strong> %s</p><p class="source-note">%s</p></article>' % (
                esc(lib.evidence['kinds'][lens['kind']]), esc(lens['name']), self.inline(lens['view']), self.inline(lens['limit']),
                ' · '.join(self.source_link(s, short=True) for s in lens['sourceIds'])) for lens in study['lenses'])
        out += '<section><h2>Limits of this page</h2><ul>%s</ul></section>' % ''.join('<li>%s</li>' % self.inline(line) for line in study['limits'])
        page_sources = []
        for card_id in study['evidence']:
            page_sources += [s for s in lib.card[card_id]['sourceIds'] if s not in page_sources]
        for lens in study['lenses']:
            page_sources += [s for s in lens['sourceIds'] if s not in page_sources]
        out += '<section><h2>Sources</h2><details class="page-sources"><summary>The %d sources behind this page</summary><ol class="source-list">%s</ol><p class="source-note">%s</p></details></section>' % (
            len(page_sources),
            ''.join('<li>%s <small>%s</small></li>' % (self.source_link(s), esc(lib.source[s]['access'].replace('-', ' '))) for s in page_sources),
            self.a('sources', 'What each access level means'))
        out += '</div>'

        out += '<section class="next lv2"><h2>Where next</h2>' + self.links_html(idea)
        out += '<p class="source-note">The longer lessons under “Go deeper” already exist in the library and stay where they are. Their content will be folded into idea pages only after this format is approved, with nothing removed.</p></section>'
        prev = lib.idea_list[idea['order'] - 2] if idea['order'] > 1 else None
        nxt = lib.idea_list[idea['order']] if idea['order'] < n else None
        out += '<nav class="pager" aria-label="The path through this topic">%s%s</nav>' % (
            '<span class="pager-prev"><small>Previous idea</small>%s</span>' % self.a(prev['id'], prev['title']) if prev else '<span class="pager-prev"><small>Start</small>%s</span>' % self.a('index', 'All %s ideas' % NUMBER_WORDS[n]),
            '<span class="pager-next"><small>Next idea</small>%s</span>' % self.a(nxt['id'], nxt['title']) if nxt else '<span class="pager-next"><small>Then</small>%s</span>' % self.a('map', 'See the whole map'))
        return out + '</article>'

    # -- doors -------------------------------------------------------------
    def index_page(self):
        lib, hub, board = self.lib, self.lib.hub, self.lib.scoreboard()
        count = NUMBER_WORDS[len(lib.idea_list)]
        out = '<header class="hub-hero"><p class="eyebrow">%s</p><h1>%s</h1><p class="lede">%s</p><p>%s</p></header>' % (
            esc(hub.get('eyebrow', 'Mind Library · first topic')), esc(hub['title']), self.inline(hub['lede']), self.inline(hub['promise']))
        doors = [('By topic', hub.get('pathDoor', 'Eight ideas in order, from normal function to recovery.'), self.href('index', 'path')),
                 ('By question', 'Start from something you have wondered about.', self.href('questions')),
                 ('By map', 'See how the ideas connect, and what each link means.', self.href('map'))]
        if lib.book_list:
            doors.append(('By book', hub.get('bookDoor', 'Where The Body Keeps the Score touches these ideas.'), self.href(lib.book_list[0]['id'])))
        for lab in lib.labs:
            doors.append(('Thought lab', lab['door'], self.href(lab['id'])))
        out += '<nav class="doors" aria-label="Four doors into the same pages">%s</nav>' % ''.join(
            '<a href="%s"><strong>%s</strong><span>%s</span></a>' % (esc(url), esc(name), esc(say)) for name, say, url in doors)
        out += '<section id="index--path"><h2>The %s ideas</h2><ol class="path">%s</ol></section>' % (count, ''.join(
            '<li><span class="path-n" aria-hidden="true">%d</span><div>%s<p>%s</p><p class="path-kind">Picture: %s</p></div></li>' % (
                idea['order'], self.a(idea['id'], idea['title'], cls='path-title'), self.inline(idea['glance']),
                esc(dg.TYPE_NAMES[lib.diagram[idea['anchor']]['type']].lower())) for idea in lib.idea_list))
        out += '<section><h2>How to read an idea page</h2><ul class="howto">%s</ul></section>' % ''.join('<li>%s</li>' % self.inline(line) for line in hub['howToRead'])
        out += '<section><h2>How the ideas developed</h2>%s</section>' % self.figure('index', hub.get('timeline', 'd-stress-timeline'))
        out += ('<section class="stand"><h2>Where this stands</h2><p class="stand-head"><strong>Independent review: %d of %d ideas.</strong> '
                'The weakest measure is the headline. Every page here is an AI-assisted draft until someone other than its author has checked it.</p><p>%s</p></section>'
                % (board['ideasIndependentlyReviewed'], board['ideasPlanned'], self.a('evidence', 'See the full scoreboard', 'score')))
        return out

    def questions_page(self):
        lib = self.lib
        out = '<header class="hub-hero"><p class="eyebrow">%s · by question</p><h1>Questions people ask</h1><p class="lede">Each question leads to the one or two ideas that answer it. The short answer only points the way; the pages carry the evidence.</p></header>' % self.a('index', lib.hub['title'])
        out += '<ul class="questions">%s</ul>' % ''.join(
            '<li id="questions--%s"><h2>%s</h2><p>%s</p><p class="q-links">%s</p></li>' % (
                q['id'], self.inline(q['q']), self.inline(q['short']), ' '.join(self.a(i, lib.idea[i]['short'], cls='q-link') for i in q['ideas'])) for q in lib.question_list)
        return out

    def map_page(self):
        lib = self.lib
        out = '<header class="hub-hero"><p class="eyebrow">%s · by map</p><h1>How the ideas connect</h1><p class="lede">Every line carries a word that says what kind of link it is. “Goes with” never means “causes”.</p></header>' % self.a('index', lib.hub['title'])
        out += self.figure('map', 'd-hub-map', anchor=True)
        out += '<section><h2>Every link, in words</h2><p class="hint">Links that make a claim show their evidence label. The rest are signposts.</p>'
        for idea in lib.idea_list:
            rows = [l for l in lib.link_list if l['from'] == idea['id'] and not (l['rel'] == 'explained-in')]
            if not rows:
                continue
            out += '<div class="link-group"><h3>%s</h3><ul>' % self.a(idea['id'], idea['title'])
            for link in rows:
                target = self.a(link['to'], self.title_of(link['to'])) if 'to' in link else '<span class="link-text">%s</span>' % esc(link['toText'])
                proof = ' ' + ' '.join(self.chip(c) for c in link.get('evidence', []))
                out += '<li><span class="link-rel">%s</span> %s<span class="link-say">%s</span>%s</li>' % (
                    esc(lib.relation[link['rel']]['phrase']), target, self.inline(link['statement']), proof)
            out += '</ul></div>'
        out += '</section><section><h2>The link words</h2><p class="hint">One closed list. A word marked “needs evidence” cannot be used without a source.</p><dl class="relwords">%s</dl></section>' % ''.join(
            '<div><dt>%s</dt><dd>%s</dd></div>' % (esc(rel['phrase']), 'Needs evidence' if rel['claim'] else 'Signpost') for rel in lib.relation.values())
        return out

    def lab_page(self, lab):
        """A branching scenario built from nested details. No script, no
        score, nothing stored: each choice opens what follows from it."""
        lib = self.lib
        out = '<header class="hub-hero"><p class="eyebrow">%s · thought lab</p><h1>%s</h1><p class="lede">%s</p></header>' % (
            self.a('index', lib.hub['title']), esc(lab['title']), self.inline(lab['lede']))
        out += '<aside class="care lab-notice"><p>%s</p></aside>' % self.inline(lab['notice'])
        out += '<section class="lab-scene"><h2>The situation</h2><p class="scenario">%s</p></section>' % self.inline(lab['scenario'])
        for n, step in enumerate(lab['steps'], 1):
            out += '<section class="lab-step" id="%s--step-%d"><h2><span class="lab-n">Step %s</span> %s</h2>' % (lab['id'], n, NUMBER_WORDS[n], self.inline(step['question']))
            if step.get('hint'):
                out += '<p class="hint">%s</p>' % self.inline(step['hint'])
            out += '<div class="lab-choices">'
            for choice in step['choices']:
                out += '<details class="lab-choice%s"><summary>%s</summary><div class="lab-result"><p>%s</p>' % (
                    ' lab-choice-best' if choice.get('best') else '', self.inline(choice['label']), self.inline(choice['result']))
                if choice.get('idea'):
                    out += '<p class="lab-more">%s</p>' % self.a(choice['idea'], 'Read: ' + lib.idea[choice['idea']]['title'])
                out += '</div></details>'
            out += '</div></section>'
        out += '<section class="lab-take"><h2>What to take away</h2><ul>%s</ul></section>' % ''.join('<li>%s</li>' % self.inline(line) for line in lab['takeaways'])
        out += '<section class="next"><h2>The ideas behind this lab</h2><ul class="lab-ideas">%s</ul></section>' % ''.join(
            '<li>%s<span class="link-say">%s</span></li>' % (self.a(i, lib.idea[i]['title']), self.inline(lib.idea[i]['glance'])) for i in lab['ideas'])
        return out

    def book_page(self, book):
        lib, page = self.lib, book['id']
        out = '<header class="hub-hero"><p class="eyebrow">%s · by book</p><h1>%s</h1><p class="byline">%s, %s</p><p class="lede">%s</p></header>' % (
            self.a('index', lib.hub['title']), esc(book['title']), esc(book['author']), esc(book['year']), self.inline(book['lede']))
        out += '<aside class="care"><h2>%s</h2>%s</aside>' % (esc(book['caution']['title']), ''.join('<p>%s</p>' % self.inline(line) for line in book['caution']['text']))
        out += '<section><h2>What this book adds</h2><ul>%s</ul></section>' % ''.join('<li>%s</li>' % self.inline(line) for line in book['adds'])
        out += '<section><h2>Where it is disputed</h2><ul>'
        for item in book['differs']:
            extra = ''
            if item.get('evidence'):
                extra += ' <a href="%s">%s</a>' % (esc(self.href('evidence', item['evidence'])), self.chip(item['evidence']))
            if item.get('external'):
                extra += ' ' + self.a(item['external'], lib.external[item['external']]['title'])
            out += '<li>%s%s</li>' % (self.inline(item['text']), extra)
        out += '</ul></section>'
        linked = sum(1 for c in book['chapters'] if c['ideas'])
        out += '<section><h2>Chapter by chapter</h2><p class="inspect"><strong>Chapters listed: %d of %d. Linked to an idea: %d. Chapter text inspected for this map: %d.</strong> %s</p><ol class="chapters">' % (
            len(book['chapters']), book['inspection']['chaptersListed'], linked, book['inspection']['chapterTextInspected'], self.inline(book['inspection']['statement']))
        for chapter in book['chapters']:
            companion = '<span class="in-app-title">%s <small class="in-app">(companion page in the app)</small></span>' % esc(chapter['title']) if self.preview else \
                '<a href="%s">%s</a>' % (esc(chapter['companion']), esc(chapter['title']))
            out += '<li value="%d" class="%s"><span class="ch-title">%s</span>' % (chapter['n'], 'ch-linked' if chapter['ideas'] else 'ch-none', companion)
            if chapter['ideas']:
                out += '<ul>' + ''.join('<li>%s<span class="link-say">%s</span></li>' % (self.a(ref['id'], lib.idea[ref['id']]['short']), self.inline(ref['why'])) for ref in chapter['ideas']) + '</ul>'
                if chapter.get('evidence'):
                    out += '<p class="link-proof">Evidence: <a href="%s">%s</a></p>' % (esc(self.href('evidence', chapter['evidence'])), self.chip(chapter['evidence']))
            else:
                out += '<span class="ch-nolink">No link to this topic.</span>'
            out += '</li>'
        out += '</ol></section>'
        out += '<section><h2>The book itself</h2><p>%s</p><p>%s</p></section>' % (self.source_link(book['sourceId']), self.a(book.get('libraryPage', 'page-tbks-book'), 'The existing book page in the library'))
        return out

    def evidence_page(self):
        lib, board = self.lib, self.lib.scoreboard()
        out = '<header class="hub-hero"><p class="eyebrow">%s · evidence</p><h1>Evidence and scoreboard</h1><p class="lede">Every claim, every number and where each came from. Start with what has not been done yet.</p></header>' % self.a('index', lib.hub['title'])

        def bar(label, value, total, note=''):
            return '<li><span class="score-label">%s</span><progress value="%d" max="%d">%d of %d</progress><span class="score-value">%d of %d</span>%s</li>' % (
                esc(label), value, total, value, total, value, total, '<span class="score-note">%s</span>' % esc(note) if note else '')
        access = board['sourcesByAccess']
        read = access.get('abstract', 0) + access.get('sections', 0) + access.get('official-page', 0)
        out += '<section class="score" id="evidence--score"><h2>Where this stands</h2><p class="stand-head"><strong>Weakest measure: independent review, %d of %d ideas.</strong> No page here has been checked by anyone other than its author.</p><ul class="scoreboard">' % (
            board['ideasIndependentlyReviewed'], board['ideasPlanned'])
        out += bar('Ideas checked by an independent reviewer', board['ideasIndependentlyReviewed'], board['ideasPlanned'])
        out += bar('Evidence cards checked by an independent reviewer', board['evidenceCardsIndependentlyReviewed'], board['evidenceCards'])
        if lib.book_list:
            out += bar('Book chapters whose text was inspected for the map', board['bookChapterTextInspected'], board['bookChaptersListed'])
        out += bar('Sources read in full by the author', 0, board['sources'], 'Abstracts and selected sections only. See Sources.')
        out += bar('Sources read at least in part for this build', read, board['sources'],
                   '%d inherited from existing lessons, %d cited as landmarks without being read.' % (access.get('inherited', 0), access.get('citation-only', 0)))
        out += bar('Numbers also checked by a second reader', board['numbersIndependentlyChecked'], board['numberRecords'], 'Only the numbers inherited from existing lessons.')
        out += bar('Numbers tied to a source record', board['numbersTiedToSource'], board['numberRecords'], 'Enforced by the builder.')
        out += bar('Claim links that name their evidence', board['claimLinksWithEvidence'], board['claimLinks'], 'Enforced by the builder.')
        out += bar('Ideas with a home page and an anchor picture', board['ideasWithAnchorPicture'], board['ideasPlanned'])
        out += bar('Picture types in use', len(board['pictureTypesUsed']), board['pictureTypesAvailable'], 'The anatomy type waits for licensed illustrations. No anatomy is drawn by AI.')
        if lib.book_list:
            out += bar('Book chapters linked to an idea', board['bookChaptersLinked'], board['bookChaptersListed'], 'Chapters with no real connection are left unlinked.')
        out += '</ul><p class="source-note">Tested in an emulated phone browser. Not yet tested on a physical iPhone.</p></section>'

        out += '<section id="evidence--labels"><h2>What the labels mean</h2><dl class="legend">%s</dl><h3>Kinds of knowledge</h3><p class="hint">A brain study, a guideline, a theory and a person’s own account are different things, and each card says which it is.</p><ul class="kinds">%s</ul><h3>Kinds of inference</h3><ul class="kinds">%s</ul></section>' % (
            ''.join('<div><dt><span class="ev-badge ev-%s">%s</span></dt><dd>%s</dd></div>' % (key, esc(c['label']), esc(c['meaning'])) for key, c in lib.evidence['categories'].items()),
            ''.join('<li>%s</li>' % esc(v) for v in lib.evidence['kinds'].values()),
            ''.join('<li>%s</li>' % esc(v) for v in lib.evidence['inferences'].values()))
        for key, category in lib.evidence['categories'].items():
            cards = [c for c in lib.evidence['cards'] if c['category'] == key]
            if cards:
                out += '<section><h2>%s <small>(%d)</small></h2>%s</section>' % (esc(category['label']), len(cards), ''.join(self.card_html('evidence', c['id']) for c in cards))
        out += '<section><h2>The numbers</h2><p class="hint">Every number on an idea page is one of these records.</p><div class="facts">%s</div></section>' % ''.join(
            '<article id="evidence--fact-%s"><h3>%s</h3><dl><dt>What it measures</dt><dd>%s</dd><dt>Who</dt><dd>%s</dd><dt>How</dt><dd>%s</dd><dt>Limits</dt><dd>%s</dd><dt>Source</dt><dd>%s<br><small>%s · checked %s%s</small></dd></dl></article>' % (
                f['id'], esc(f['display']), esc(f['what']), esc(f['population']), esc(f['method']), esc(f['limits']), self.source_link(f['sourceId'], short=True),
                esc(f['locator']), esc(f['checked']), ' · also checked by a second reader in the existing lessons' if f.get('inherited') else '') for f in lib.facts['facts'])
        return out

    def sources_page(self):
        lib = self.lib
        out = '<header class="hub-hero"><p class="eyebrow">%s · sources</p><h1>Sources</h1><p class="lede">What was read, how much of it, and when. A source that was not read carries no link.</p></header>' % self.a('index', lib.hub['title'])
        for level, meaning in lib.sources['accessLevels'].items():
            rows = [s for s in lib.sources['sources'] if s['access'] == level]
            if rows:
                out += '<section id="sources--%s"><h2>%s <small>(%d)</small></h2><p class="hint">%s</p><ol class="source-list">%s</ol></section>' % (
                    level, esc(level.replace('-', ' ').capitalize()), len(rows), esc(meaning), ''.join(
                        '<li>%s <small>%s · checked %s%s</small></li>' % (self.source_link(s['id']), esc(s['kind']), esc(s['checked']), ' · ' + esc(s['note']) if s.get('note') else '') for s in rows))
        not_here = lib.hub.get('notHere')
        if not_here:
            out += '<section><h2>What is not here</h2><ul>%s</ul></section>' % ''.join('<li>%s</li>' % self.inline(line) for line in not_here)
        else:
            out += '<section><h2>What is not here</h2><ul><li>No text, table or figure is copied from a modern book or paper. Explanations are original and point to their sources.</li><li>OpenStax is linked for reading only. Nothing from it was imported or adapted.</li><li>No anatomy has been drawn. Brain and body illustrations will be added only from licensed, credited sources.</li></ul></section>'
        return out

    # -- assembling --------------------------------------------------------
    def bodies(self):
        lib = self.lib
        pages = {'index': (lib.hub['title'], self.index_page())}
        for idea in lib.idea_list:
            pages[idea['id']] = (idea['title'], self.idea_page(idea))
        pages['questions'] = ('Questions people ask', self.questions_page())
        pages['map'] = ('How the ideas connect', self.map_page())
        for lab in lib.labs:
            pages[lab['id']] = (lab['title'], self.lab_page(lab))
        for book in lib.book_list:
            pages[book['id']] = (book['title'] + ' · book map', self.book_page(book))
        pages['evidence'] = ('Evidence and scoreboard', self.evidence_page())
        pages['sources'] = ('Sources', self.sources_page())
        require(list(pages) == self.keys, 'Page inventory drifted')
        return pages

    def shell(self, key, title, body):
        return ('<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
                '<meta http-equiv="Content-Security-Policy" content="%s"><meta name="referrer" content="no-referrer"><meta name="color-scheme" content="dark light">'
                '<meta name="description" content="%s · Mind Library: one idea, one picture, named links, evidence you can see."><title>%s · ਮਨ · The Mind</title>'
                '<link rel="stylesheet" href="../room.css"><link rel="stylesheet" href="%s">%s</head><body class="ideas-page"><a class="skip" href="#main">Skip to the page</a>'
                '%s<main class="shell ideas-main" id="main">%s</main>%s</body></html>\n'
                % (CSP, esc(title), esc(title), esc(self.lib.hub.get('stylesheet', 'ideas.css')),
                   ''.join('<link rel="stylesheet" href="%s">' % esc(extra) for extra in self.lib.hub.get('extraStylesheets', [])),
                   self.topbar(), body, self.footer()))


def build(content: Path):
    lib = Library(content)
    site = Site(lib)
    pages = site.bodies()
    out = {OUT + key + '.html': site.shell(key, title, body).encode() for key, (title, body) in pages.items()}
    board = lib.scoreboard()
    catalog = {
        'schema': 'glp.mind.ideas.catalog.v1', 'topic': lib.hub['id'], 'title': lib.hub['title'], 'language': 'en',
        'editorialStatus': lib.ideas['editorialStatus'], 'contentSha256': lib.input_hash,
        'pages': sorted(out), 'scoreboard': board,
        'ideas': [{'id': i['id'], 'order': i['order'], 'title': i['title'], 'englishTeachingWords': i['_words'], 'anchorPicture': i['anchor'],
                   'anchorPictureType': lib.diagram[i['anchor']]['type'], 'evidenceCards': len(i['study']['evidence']), 'lenses': len(i['study']['lenses']),
                   'linksOut': sum(1 for l in lib.link_list if l['from'] == i['id']), 'linksIn': sum(1 for l in lib.link_list if l.get('to') == i['id']),
                   'fullLessons': [lib.external[l]['href'] for l in i['_lessons']], 'independentlyReviewed': False} for i in lib.idea_list],
    }
    out[OUT + 'catalog.json'] = (json.dumps(catalog, ensure_ascii=False, indent=2) + '\n').encode()
    return out, catalog, lib


def preview(lib: Library, target: Path, label: str):
    """One self-contained file for looking at the pages on a phone before
    anything is merged or deployed. Same content, same pictures, same CSS."""
    site = Site(lib, preview=True)
    pages = site.bodies()
    hub = lib.hub
    sheets = [ROOT / 'psychology/room.css', ROOM / hub.get('stylesheet', 'ideas.css')] + [ROOM / extra for extra in hub.get('extraStylesheets', [])] + [ROOM / hub.get('previewStylesheet', 'preview.css')]
    css = '\n'.join(sheet.read_text(encoding='utf-8') for sheet in sheets)
    require('</style' not in css.lower(), 'Stylesheet cannot be inlined')
    body = ''.join('<main class="shell ideas-main pv-page" id="p-%s">%s</main>' % (key, text) for key, (title, text) in pages.items())
    doc = ('<!DOCTYPE html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
           '<meta name="referrer" content="no-referrer"><meta name="color-scheme" content="dark light"><title>%s · Mind Library preview</title><style>%s</style></head>'
           '<body class="ideas-page pv">%s%s<p class="pv-note shell">%s</p>%s</body></html>\n'
           % (esc(lib.hub['title']), css, site.topbar(), body, esc(label), site.footer()))
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(doc, encoding='utf-8')
    return len(doc.encode())


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('--room', default='psychology/ideas', help='topic folder, relative to the repository')
    parser.add_argument('--check', action='store_true', help='fail if a generated page differs from what is on disk')
    parser.add_argument('--content', help='content folder (tests point this at a changed copy); default: the topic folder\'s content')
    parser.add_argument('--dry-run', action='store_true', help='check the content and build in memory; write nothing')
    parser.add_argument('--preview', help='also write a one-file preview to this path')
    parser.add_argument('--preview-label', default='Preview build. Not merged, not deployed.')
    args = parser.parse_args()
    global ROOM, OUT
    ROOM, OUT = ROOT / args.room, args.room.rstrip('/') + '/'
    require(ROOM.resolve().is_relative_to(ROOT / 'psychology') and ROOM.is_dir(), 'Topic folder must be inside psychology/: ' + args.room)
    outputs, catalog, lib = build(Path(args.content) if args.content else ROOM / 'content')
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
    require(not stale, 'Stale idea pages: ' + ', '.join(stale))
    result = {'status': 'PASS', 'mode': 'dry-run' if args.dry_run else 'check' if args.check else 'write', 'pages': len(catalog['pages']),
              'ideas': len(catalog['ideas']), 'englishTeachingWords': catalog['scoreboard']['englishTeachingWords'],
              'evidenceCards': catalog['scoreboard']['evidenceCards'], 'numberRecords': catalog['scoreboard']['numberRecords'],
              'links': catalog['scoreboard']['links'], 'pictureTypes': catalog['scoreboard']['pictureTypesUsed']}
    if args.preview:
        result['previewBytes'] = preview(lib, Path(args.preview), args.preview_label)
    print(json.dumps(result))


if __name__ == '__main__':
    try:
        main()
    except ValueError as error:
        print(json.dumps({'status': 'FAIL', 'reason': str(error)}))
        sys.exit(1)
