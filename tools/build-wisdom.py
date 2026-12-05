#!/usr/bin/env python3
"""Build the World Wisdom library (GLP-001, Claude's lane) from its registries.

The library lives in wisdom/. Its registries (wisdom/registry/*.json) are the
permanent source registry, quotation registry, rights ledger, teachers,
traditions, books, research institutions, breathing-practice classes and the
human questions. Its content (wisdom/content/*.json) holds the teachings, the
bridge cards and the Daily Wisdom sequence. Every page is generated here; none
is edited by hand.

The builder refuses to write a page when an integrity rule is broken:

  * a quotation shown as a direct quotation must be in the quotation registry,
    classed as a verified original or verified translation, and drawn from a
    source whose rights category allows reuse (public domain, open licence or
    recorded permission);
  * an editorial (our own) translation is always labelled as one and never
    presented as a published translation;
  * disputed or unverified attributions never appear as quotations;
  * a Gurbani perspective on a bridge card is a pointer to the Gurbani lane's
    own page, never text written here; no Gurmukhi appears outside a registered
    non-scripture quotation;
  * breathing practices in class three (teacher supervision) or four
    (historical study only) carry no steps or instructions;
  * every teaching has all three depths and all eight teaching sections;
  * the registry is shared with the Wisdom Traditions courses (the `wisdom`
    series in tools/learning-modules.json): every course source other than a
    Gurbani corpus location names its registry record, with the same link and
    a matching verification status;
  * every link inside the repository resolves, including its section anchor;
  * pages are script-free under the closed learning policy, with no inline
    style or event handler;
  * phrases the mandate rules out (cure claims, Yogi Bhajan or 3HO material,
    a quotation offered as the Hukamnama) do not appear outside the one
    method page that states the rule;
  * every source a shown quotation relies on records four separate layers: the
    underlying work, the named edition or translation, the digital witness
    actually read (with its terms), and the review state (collation and
    language review). A witness with unresolved terms carries the rights
    category witness-unresolved, is labelled beside every quotation that uses
    it, and is listed on the rights page as not yet cleared for release; each
    passage a quotation uses is listed in its source record;
  * source studies of the Vedic texts keep apart what the text says in its own
    setting, later traditions of reading, modern scholarship and modern uses;
    a later or scholarly reading names whose it is and cites its source.

Usage:
  python3 -B tools/build-wisdom.py            write every page
  python3 -B tools/build-wisdom.py --check    fail if any page is stale or missing
  python3 -B tools/build-wisdom.py --pages    print the page list for the manifest
  python3 -B tools/build-wisdom.py --blockers print what is not yet cleared for release (JSON)
"""
from __future__ import annotations

import argparse
import html
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ROOM = ROOT / 'wisdom'
CSP = ("default-src 'none'; script-src 'none'; style-src 'self'; img-src 'self'; font-src 'self'; "
       "connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-src 'none'")
STATUS = 'AI-assisted draft · not yet independently reviewed · not for release'
TODAY = '2026-12-04'

RIGHTS = {'public-domain', 'open-licence', 'permission-granted', 'witness-unresolved', 'copyrighted-reference',
          'restricted-unverified'}
# witness-unresolved: the underlying work is free to reuse but the digital witness actually read has unreviewed
# or unstated terms. It may be shown in this draft, labelled on every page where it appears, and is listed as a
# release blocker until a cleared witness or written permission replaces it.
QUOTABLE_RIGHTS = {'public-domain', 'open-licence', 'permission-granted', 'witness-unresolved'}
# Four separate questions for every source a quotation relies on.
LAYER_STATUS = {
    'work': {'public-domain', 'open-licence', 'in-copyright'},
    'edition': {'public-domain', 'open-licence', 'in-copyright', 'not-applicable'},
    'witness': {'cleared', 'open-licence', 'unresolved'},
}
COLLATION = {'single-witness', 'two-witnesses', 'printed-edition'}
LANGUAGE_REVIEW = {'pending', 'reviewed', 'not-required'}
# How readers have understood a passage, kept in separate, labelled layers.
READING_LAYERS = [('setting', 'In the text and its own setting'),
                  ('later', 'Later traditions of reading'),
                  ('scholarship', 'Modern scholarship'),
                  ('use', 'Modern uses of the passage')]
READING_NOTES = {
    'setting': 'What the passage itself says, read with the verses around it.',
    'later': 'How named schools and commentators read it centuries later. Each view is attributed and cited; other schools disagree.',
    'scholarship': 'What named modern scholars argue from the language and history. Scholars disagree too.',
    'use': 'Applications that later readers, including this library, draw from the passage. They are not the text\'s own claim.'}
CITED_READINGS = {'later', 'scholarship'}
# Traditions whose source studies must keep these layers apart instead of one free paragraph.
LAYERED_TRADITIONS = {'vedic'}
KINDS = {'primary-source', 'traditional-teaching', 'scholarly-interpretation', 'philosophical-proposition',
         'clinical-research', 'preliminary-hypothesis', 'editorial-commentary', 'personal-reflection',
         'reference-work'}
VERIFICATION = {'verified', 'verified-single-witness', 'pending', 'withheld'}
QUOTE_CLASSES = {'verified-original', 'verified-translation', 'editorial-translation', 'paraphrase',
                 'disputed-attribution', 'unverified-attribution'}
SHOWABLE_QUOTES = {'verified-original', 'verified-translation'}
EVIDENCE_WORDS = {'established': 'Established', 'supported': 'Supported, with limits',
                  'mixed': 'Mixed or small evidence', 'contested': 'Contested',
                  'not-established': 'Not established', 'not-testable': 'Not a scientific question'}
PRACTICE_CLASSES = {1: 'Suitable for general introductory education',
                    2: 'Needs adaptation or extra precautions',
                    3: 'Needs a qualified, experienced teacher',
                    4: 'Historical study only'}
SECTIONS = ('simple', 'history', 'deeper', 'practical', 'connections', 'differences', 'continue')
LANG_DIR = {'fa': 'rtl', 'pnb': 'rtl', 'ur': 'rtl', 'ar': 'rtl'}
LANG_NAME = {'fa': 'Persian', 'pa': 'Punjabi (Gurmukhi script)', 'pnb': 'Punjabi (Shahmukhi script)',
             'grc': 'Ancient Greek', 'la': 'Latin', 'pi': 'Pali', 'sa': 'Sanskrit', 'en': 'English',
             'lzh': 'Classical Chinese'}
GURMUKHI = re.compile('[਀-੿]')
# (pattern, reason, pages that may state the rule in words). Verbatim registered
# quotations are historical text and are not scanned.
FORBIDDEN = [
    (re.compile(r'\bcur(?:e|es|ed|ing)\b', re.I), 'no cure claims', {'method.html'}),
    (re.compile(r'kundalini|\b3HO\b|Yogi Bhajan', re.I), 'no Yogi Bhajan or 3HO material', {'method.html'}),
    (re.compile(r'Hukamnama', re.I), 'Daily Wisdom is never presented as a Hukamnama', {'method.html', 'daily.html', 'tradition-gurbani.html'}),
    (re.compile(r'\brewir(?:e|es|ed|ing)\b|\bdetox', re.I), 'no hype vocabulary', {'method.html'}),
    (re.compile(r'\bstreaks?\b|leaderboard', re.I), 'no streaks or leaderboards', {'method.html'}),
]


class BuildError(Exception):
    pass


def esc(value) -> str:
    return html.escape(str(value), quote=True)


def load(name: str) -> dict:
    path = ROOM / name
    try:
        return json.loads(path.read_text(encoding='utf-8'))
    except FileNotFoundError:
        raise BuildError('missing ' + str(path.relative_to(ROOT)))


# --------------------------------------------------------------------------- data

def load_courses():
    """The Wisdom Traditions courses that share this registry: id, room, title and their source records."""
    manifest = json.loads((ROOT / 'tools/learning-modules.json').read_text(encoding='utf-8'))
    out = []
    for m in manifest.get('modules', []):
        if m.get('series') != 'wisdom':
            continue
        room = ROOT / m['room']
        try:
            sources = json.loads((room / 'content/sources.json').read_text(encoding='utf-8'))['sources']
            hub = json.loads((room / 'content/ideas.json').read_text(encoding='utf-8'))['hub']
        except FileNotFoundError as error:
            raise BuildError('course %s is registered but not built: %s' % (m['id'], error))
        ideas = json.loads((room / 'content/ideas.json').read_text(encoding='utf-8'))['ideas']
        lessons = [(i['id'], i['title']) for i in sorted(ideas, key=lambda i: i.get('order', 0))]
        out.append({'id': m['id'], 'room': m['room'], 'title': hub['title'], 'sources': sources, 'lessons': lessons})
    return out


class Library:
    def __init__(self):
        self.errors: list[str] = []
        reg = lambda n: load('registry/' + n + '.json')
        self.sources = {s['id']: s for s in reg('sources')['sources']}
        self.quotes = {q['id']: q for q in reg('quotations')['quotations']}
        self.rights = reg('rights')
        self.teachers = {t['id']: t for t in reg('teachers')['teachers']}
        tr = reg('traditions')['traditions']
        self.traditions = {t['id']: t for t in (tr.values() if isinstance(tr, dict) else tr)}
        self.books = reg('books')
        self.institutions = reg('institutions')
        self.practices = reg('practices')
        self.questions = {q['id']: q for q in reg('questions')['questions']}
        self.question_order = [q['id'] for q in reg('questions')['questions']]
        self.backlog = reg('backlog')
        self.teachings = {t['id']: t for t in load('content/teachings.json')['teachings']}
        self.teaching_order = [t['id'] for t in load('content/teachings.json')['teachings']]
        self.bridges = {b['id']: b for b in load('content/bridges.json')['bridges']}
        self.bridge_order = [b['id'] for b in load('content/bridges.json')['bridges']]
        self.daily = load('content/daily.json')
        self.courses = load_courses()
        self.sections = reg('sections')['sections']

    def err(self, message):
        self.errors.append(message)

    # ----------------------------------------------------------- validation
    def validate(self):
        for sid, s in self.sources.items():
            for key in ('author', 'work', 'language', 'kind', 'rights', 'verification', 'reference'):
                if not s.get(key):
                    self.err('source %s needs %s' % (sid, key))
            if s.get('kind') not in KINDS:
                self.err('source %s: unknown evidence kind %r' % (sid, s.get('kind')))
            if s.get('rights') not in RIGHTS:
                self.err('source %s: unknown rights category %r' % (sid, s.get('rights')))
            if s.get('verification') not in VERIFICATION:
                self.err('source %s: unknown verification %r' % (sid, s.get('verification')))
            if s.get('verification', '').startswith('verified') and not s.get('verifiedOn'):
                self.err('source %s: a verified source records the date it was verified' % sid)
            if s.get('url') and not s['url'].startswith('https://'):
                self.err('source %s: links must be https' % sid)
        for qid, q in self.quotes.items():
            if q.get('class') not in QUOTE_CLASSES:
                self.err('quotation %s: unknown class %r' % (qid, q.get('class')))
            if q.get('teacher') not in self.teachers:
                self.err('quotation %s: unknown teacher' % qid)
            for key in ('originalSource', 'translationSource'):
                if q.get(key) and q[key] not in self.sources:
                    self.err('quotation %s: unknown %s %s' % (qid, key, q[key]))
            if q.get('class') in SHOWABLE_QUOTES:
                srcs = [self.sources.get(q.get(k)) for k in ('originalSource', 'translationSource') if q.get(k)]
                if not srcs:
                    self.err('quotation %s is shown as verified but names no source' % qid)
                for s in srcs:
                    if s and s['rights'] not in QUOTABLE_RIGHTS:
                        self.err('quotation %s: source %s is %s; it may be cited, not quoted' % (qid, s['id'], s['rights']))
                    if s and not s['verification'].startswith('verified'):
                        self.err('quotation %s: source %s is not verified' % (qid, s['id']))
                if q.get('translation') and not q.get('translator'):
                    self.err('quotation %s: a translation names its translator' % qid)
                if not q.get('locus'):
                    self.err('quotation %s: needs its book, chapter, poem, discourse or verse' % qid)
            if q.get('class') == 'editorial-translation' and not q.get('editorialNote'):
                self.err('quotation %s: an editorial translation explains how it was made' % qid)
            if q.get('original') and GURMUKHI.search(q['original']) and self.teachers.get(q.get('teacher'), {}).get('tradition') == 'gurbani':
                self.err('quotation %s: Gurbani text belongs to the Gurbani lane and its scripture governance' % qid)
        self._source_layers()
        for tid, t in self.teachers.items():
            if t.get('tradition') not in self.traditions:
                self.err('teacher %s: unknown tradition' % tid)
            if t.get('kind', 'person') not in ('person', 'text'):
                self.err('teacher %s: kind is a person or an anonymous text' % tid)
            for sid in t.get('sources', []):
                if sid not in self.sources:
                    self.err('teacher %s: unknown source %s' % (tid, sid))
        for tid, t in self.teachings.items():
            self._teaching(tid, t)
        self._sections()
        for bid, b in self.bridges.items():
            self._bridge(bid, b)
        for q in self.questions.values():
            for key in ('bridges', 'teachings'):
                for ref in q.get(key, []):
                    if ref not in (self.bridges if key == 'bridges' else self.teachings):
                        self.err('question %s: unknown %s %s' % (q['id'], key[:-1], ref))
        for item in self.daily['days']:
            q = self.quotes.get(item['quote'])
            if not q or q['class'] not in SHOWABLE_QUOTES:
                self.err('Daily Wisdom %s: only a verified quotation may appear' % item['quote'])
            if item.get('teaching') not in self.teachings:
                self.err('Daily Wisdom %s: needs a teaching for its deeper levels' % item['quote'])
        for p in self.practices['practices']:
            if p['class'] not in PRACTICE_CLASSES:
                self.err('practice %s: unknown class' % p['id'])
            if p['class'] >= 3 and (p.get('steps') or p.get('instructions')):
                self.err('practice %s: class %d practices carry no instructions' % (p['id'], p['class']))
            for sid in p.get('sources', []):
                if sid not in self.sources:
                    self.err('practice %s: unknown source %s' % (p['id'], sid))
        self._courses()
        for b in self.books['books']:
            if b.get('isbn') and b.get('isbnVerified') is not True:
                self.err('book %s: an ISBN is shown only once verified' % b['id'])
            if b.get('pages'):
                self.err('book %s: page references wait for edition-specific verification' % b['id'])
        if self.errors:
            raise BuildError('\n'.join(self.errors))

    def quoted_sources(self):
        """Sources that a shown quotation relies on: source id -> quotation ids."""
        out = {}
        for qid, q in self.quotes.items():
            if q.get('class') not in SHOWABLE_QUOTES:
                continue
            for key in ('originalSource', 'translationSource'):
                if q.get(key) and qid not in out.get(q[key], []):
                    out.setdefault(q[key], []).append(qid)
        return out

    def _source_layers(self):
        """Work, edition, digital witness and review status are four separate questions."""
        quoted = self.quoted_sources()
        for sid, s in self.sources.items():
            where = 'source ' + sid
            layers = s.get('layers')
            if not layers:
                if sid in quoted:
                    self.err(where + ': a quoted source records its work, edition, witness and review layers')
                if s.get('rights') == 'witness-unresolved':
                    self.err(where + ': an unresolved witness is recorded in its witness layer')
                continue
            for key, allowed in LAYER_STATUS.items():
                layer = layers.get(key) or {}
                if layer.get('status') not in allowed:
                    self.err('%s: %s layer status must be one of %s' % (where, key, ', '.join(sorted(allowed))))
                if not layer.get('note'):
                    self.err('%s: %s layer explains itself' % (where, key))
            witness = layers.get('witness') or {}
            if witness.get('status') == 'unresolved' and s.get('rights') != 'witness-unresolved':
                self.err(where + ': its witness terms are unresolved, so its rights category is witness-unresolved, not '
                         + str(s.get('rights')))
            if s.get('rights') == 'witness-unresolved' and witness.get('status') != 'unresolved':
                self.err(where + ': rights say the witness is unresolved but the witness layer does not')
            if witness.get('status') == 'open-licence' and not (witness.get('licence') and witness.get('credit')):
                self.err(where + ': an openly licensed witness names its licence and the credit it asks for')
            if (layers.get('work') or {}).get('status') == 'in-copyright' and s.get('rights') in ('public-domain', 'witness-unresolved'):
                self.err(where + ': a work still in copyright cannot be recorded as free to reuse')
            review = layers.get('review') or {}
            if review.get('collation') not in COLLATION:
                self.err(where + ': review layer records its collation (%s)' % ', '.join(sorted(COLLATION)))
            if review.get('language') not in LANGUAGE_REVIEW:
                self.err(where + ': review layer records the language review (%s)' % ', '.join(sorted(LANGUAGE_REVIEW)))
            if not review.get('note'):
                self.err(where + ': review layer explains itself')
            listed = {qid for p in s.get('passages', []) for qid in p.get('quotes', [])}
            for p in s.get('passages', []):
                if not p.get('locus'):
                    self.err(where + ': each passage names its locus')
                for qid in p.get('quotes', []):
                    if qid not in self.quotes:
                        self.err('%s: passage %s names unknown quotation %s' % (where, p.get('locus'), qid))
            for qid in quoted.get(sid, []):
                if qid not in listed:
                    self.err('%s: quotation %s relies on it but its passage is not listed in the record' % (where, qid))

    def release_blockers(self):
        """What must change before affected material can be represented as fully cleared."""
        quoted = self.quoted_sources()
        originals = {q['originalSource'] for q in self.quotes.values()
                     if q.get('class') in SHOWABLE_QUOTES and q.get('originalSource')}
        out = []
        for sid, s in sorted(self.sources.items()):
            layers = s.get('layers') or {}
            reasons = []
            if (layers.get('witness') or {}).get('status') == 'unresolved':
                reasons.append('the digital witness\'s terms are unresolved')
            if (layers.get('review') or {}).get('language') == 'pending':
                reasons.append('review by a qualified reader of the original language is pending')
            if (layers.get('review') or {}).get('collation') == 'single-witness' and sid in originals:
                reasons.append('the original-language text has been read in one witness only')
            if reasons:
                out.append({'source': sid, 'reasons': reasons, 'quotes': sorted(quoted.get(sid, []))})
        for qid, q in sorted(self.quotes.items()):
            if q.get('editorialTranslation'):
                out.append({'quote': qid, 'reasons': ['shows an AI-assisted study rendering awaiting human review']})
        return out

    def _quote_ok(self, qid, where):
        q = self.quotes.get(qid)
        if not q:
            self.err('%s: unknown quotation %s' % (where, qid))
            return None
        if q['class'] in ('disputed-attribution', 'unverified-attribution', 'paraphrase'):
            self.err('%s: %s is %s and may not be shown as a quotation' % (where, qid, q['class']))
        return q

    def _sections(self):
        seen, rooms = set(), {c['room'] for c in self.courses}
        placed = set()
        for sec in self.sections:
            where = 'section ' + sec.get('id', '?')
            if not sec.get('id') or sec['id'] in seen or not re.fullmatch(r'[a-z]+(?:-[a-z]+)*', sec['id']):
                self.err(where + ': needs a unique lower-case id')
            seen.add(sec.get('id'))
            for key in ('title', 'summary', 'intro', 'planned'):
                if not sec.get(key):
                    self.err(where + ': needs ' + key)
            for room in sec.get('courses', []):
                if room not in rooms:
                    self.err(where + ': course %s is not a registered Wisdom Traditions course' % room)
            for tid in sec.get('teachers', []):
                if tid not in self.teachers:
                    self.err(where + ': unknown teacher or text ' + tid)
                placed.add(tid)
            for bid in sec.get('bridges', []):
                if bid not in self.bridges:
                    self.err(where + ': unknown bridge ' + bid)
            for item in sec.get('links', []):
                self._link(item, where)
        if len(self.sections) != 10:
            self.err('World Wisdom has the founder\'s ten sections; found %d' % len(self.sections))
        for tid in self.teachers:
            if tid not in placed:
                self.err('teacher or text %s belongs to no section, so its source studies would be unreachable from the hub' % tid)

    def _teaching(self, tid, t):
        where = 'teaching ' + tid
        if 'course' in t:
            self._link(t['course'], where + ' course lesson')
            if not str(t['course'].get('href', '')).startswith('../psychology/wisdom-'):
                self.err(where + ': a course lesson lives in a Wisdom Traditions course')
        if t.get('teacher') not in self.teachers:
            self.err(where + ': unknown teacher')
        for qid in t.get('quotes', []):
            self._quote_ok(qid, where)
        if not t.get('quotes'):
            self.err(where + ': begins from an authentic quotation or source passage')
        for key in ('glance', 'understand', 'study'):
            if key not in t:
                self.err(where + ': missing depth ' + key)
        g, u, s = t.get('glance', {}), t.get('understand', {}), t.get('study', {})
        have = {'simple': g.get('simple'), 'history': u.get('history'), 'deeper': u.get('deeper'),
                'practical': u.get('practical'), 'connections': u.get('connections'),
                'differences': s.get('differences'), 'continue': s.get('continue')}
        for key in SECTIONS:
            if not have.get(key):
                self.err('%s: missing section %s' % (where, key))
        if not g.get('reflection', '').strip().endswith('?'):
            self.err(where + ': the first depth ends with one reflection question')
        for c in u.get('connections', []):
            self._link(c, where)
        for c in s.get('continue', []):
            if 'source' in c and c['source'] not in self.sources:
                self.err('%s: unknown source %s' % (where, c['source']))
            if 'href' in c:
                self._link(c, where)
        tradition = self.teachers.get(t.get('teacher'), {}).get('tradition')
        readings = s.get('readings')
        if tradition in LAYERED_TRADITIONS:
            if s.get('interpretations'):
                self.err(where + ': keeps the text, later readings and modern uses apart (readings), not in one paragraph')
            if not readings:
                self.err(where + ': needs readings that separate the text\'s own setting, later readings and modern uses')
        if readings:
            seen = set()
            for r in readings:
                layer = r.get('layer')
                seen.add(layer)
                if layer not in dict(READING_LAYERS):
                    self.err('%s: unknown reading layer %r' % (where, layer))
                if not r.get('text'):
                    self.err(where + ': each reading says something')
                if layer in CITED_READINGS:
                    if not r.get('who'):
                        self.err('%s: a %s reading names whose reading it is' % (where, layer))
                    if not r.get('sources'):
                        self.err('%s: a %s reading cites its source' % (where, layer))
                for sid in r.get('sources', []):
                    if sid not in self.sources:
                        self.err('%s: reading cites unknown source %s' % (where, sid))
            if 'setting' not in seen:
                self.err(where + ': readings begin from the text in its own setting')
        for card in s.get('evidence', []):
            if card.get('level') not in EVIDENCE_WORDS:
                self.err('%s: evidence card needs a level word' % where)
            for sid in card.get('sources', []):
                if sid not in self.sources:
                    self.err('%s: evidence card cites unknown source %s' % (where, sid))
            if not card.get('sources'):
                self.err('%s: every evidence card cites a source' % where)

    def _courses(self):
        """One shared source registry: each course source points at its registry record."""
        for c in self.courses:
            for s in c['sources']:
                where = 'course %s source %s' % (c['id'], s['id'])
                rid = s.get('registry')
                if s.get('access') == 'corpus':
                    if rid:
                        self.err(where + ': a Gurbani corpus location belongs to the Gurbani lane, not this registry')
                    continue
                if not rid:
                    if s.get('access') != 'inherited':
                        self.err(where + ': needs its record in the shared registry (registry field)')
                    continue
                r = self.sources.get(rid)
                if not r:
                    self.err(where + ': unknown registry record ' + rid)
                    continue
                if s.get('url') and r.get('url') and s['url'] != r['url']:
                    self.err(where + ': link differs from registry record ' + rid)
                if s.get('access') == 'citation-only' and r['verification'] != 'pending':
                    self.err(where + ': cited but not read, so registry record %s must be pending' % rid)
                if s.get('access') in ('text-read', 'excerpt', 'abstract', 'official-page') and not r['verification'].startswith('verified'):
                    self.err(where + ': read on %s, so registry record %s must record that verification' % (s.get('checked'), rid))
        for trid, tr in self.traditions.items():
            for item in tr.get('courses', []):
                self._link(item, 'tradition ' + trid)
        for bid, b in self.bridges.items():
            for item in b.get('courses', []):
                self._link(item, 'bridge ' + bid)

    def used_in(self, rid):
        """Courses that cite a registry record, as (title, sources page) pairs."""
        return [(c['title'], '../%s/sources.html' % c['room']) for c in self.courses
                if any(s.get('registry') == rid for s in c['sources'])]

    def _link(self, item, where):
        if not item.get('href') or not item.get('label'):
            self.err(where + ': a connection needs a label and a link')

    def _bridge(self, bid, b):
        where = 'bridge ' + bid
        if b.get('question') not in self.questions:
            self.err(where + ': unknown question')
        if len(b.get('perspectives', [])) < 2:
            self.err(where + ': a bridge compares at least two perspectives')
        for p in b.get('perspectives', []):
            kind = p.get('kind')
            if kind == 'gurbani-pointer':
                if p.get('quote') or p.get('text'):
                    self.err(where + ': a Gurbani perspective points to the Gurbani lane; it carries no text written here')
                if not p.get('href'):
                    self.err(where + ': a Gurbani pointer needs its page')
                for item in p.get('links', []):
                    self._link(item, where)
            elif kind == 'teaching':
                if p.get('teaching') not in self.teachings:
                    self.err(where + ': unknown teaching ' + str(p.get('teaching')))
            elif kind in ('mind-pointer', 'author-pointer'):
                if not p.get('href'):
                    self.err(where + ': a pointer needs its page')
            else:
                self.err(where + ': unknown perspective kind %r' % kind)
            if not p.get('summary'):
                self.err(where + ': each perspective has a short summary')
        for key in ('agreement', 'disagreement', 'assumptions', 'cannot', 'reflection', 'references'):
            if not b.get(key):
                self.err('%s: missing %s' % (where, key))
        for sid in b.get('references', []):
            if sid not in self.sources:
                self.err('%s: unknown source %s' % (where, sid))


# --------------------------------------------------------------------------- rendering

NAV = [('questions.html', 'Questions'), ('teachers.html', 'Teachers'), ('books.html', 'Books'), ('daily.html', 'Daily')]


def page(name, title, body, description, lib_title='World Wisdom'):
    nav = ''.join('<a href="%s">%s</a>' % (h, esc(t)) for h, t in NAV)
    return (
        '<!doctype html>\n<html lang="en"><head><meta charset="utf-8">'
        '<meta name="viewport" content="width=device-width,initial-scale=1">'
        '<meta http-equiv="Content-Security-Policy" content="' + CSP + '">'
        '<meta name="referrer" content="no-referrer"><meta name="color-scheme" content="dark light">'
        '<meta name="description" content="' + esc(description) + '">'
        '<title>' + esc(title) + ' · ' + lib_title + ' · Gurbani Learning Library</title>'
        '<link rel="stylesheet" href="../psychology/room.css"><link rel="stylesheet" href="../psychology/ideas/ideas.css">'
        '<link rel="stylesheet" href="wisdom.css"></head>\n'
        '<body class="ideas-page wisdom-page"><a class="skip" href="#main">Skip to the page</a>'
        '<header class="topbar"><div class="shell"><a class="brand" href="index.html">World Wisdom'
        '<small>Mind, Body &amp; World Wisdom</small></a>'
        '<nav class="top-actions" aria-label="Ways into the library">' + nav + '</nav></div></header>\n'
        '<main class="shell ideas-main wisdom-main" id="main"><p class="wisdom-status">' + esc(STATUS) + '</p>\n'
        + body +
        '\n</main><footer class="footer shell wisdom-foot"><p><a href="index.html">World Wisdom home</a> · '
        '<a href="method.html">How we verify</a> · <a href="sources.html">Sources</a> · '
        '<a href="quotations.html">Quotation registry</a> · <a href="rights.html">Authors and rights</a> · '
        '<a href="research.html">Research registry</a></p>'
        '<p><a href="../psychology/index.html">Mind Library</a> · <a href="../index.html">Library home</a></p>'
        '<p class="hint">Learning, not treatment. Nothing here replaces medical, psychological or religious guidance.</p>'
        '</footer></body></html>\n')


def paras(items, cls=None):
    attr = ' class="%s"' % cls if cls else ''
    if isinstance(items, str):
        items = [items]
    return ''.join('<p%s>%s</p>' % (attr, inline(p)) for p in items)


VARIANTS: set = set()


def inline(text):
    """Escape text, then allow *emphasis* and {pa:...} declared Gurmukhi variants only."""
    out = esc(text)
    out = re.sub(r'\{pa:([^}]+)\}', r'<span class="wvar" lang="pa">\1</span>', out)
    return re.sub(r'\*([^*]+)\*', r'<em>\1</em>', out)


class Renderer:
    def __init__(self, lib: Library):
        self.lib = lib

    def src_label(self, sid):
        s = self.lib.sources[sid]
        bits = [s['author'], s['work']]
        if s.get('translator'):
            bits.append('translated by ' + s['translator'])
        if s.get('edition'):
            bits.append(s['edition'])
        return ', '.join(bits)

    def src_short(self, sid):
        """A short citation that links to the full record on the sources page."""
        s = self.lib.sources[sid]
        return '<a href="sources.html#src-%s">%s</a>' % (esc(sid), esc(s.get('short') or s['author']))

    def src_link(self, sid):
        s = self.lib.sources[sid]
        label = esc(self.src_label(sid))
        ref = ' <span class="hint">(' + esc(s['reference']) + ')</span>' if s.get('reference') else ''
        if s.get('url'):
            return '<a href="sources.html#src-%s">%s</a>%s' % (esc(sid), label, ref)
        return '<a href="sources.html#src-%s">%s</a>%s' % (esc(sid), label, ref)

    def quote_block(self, qid, full=False):
        q = self.lib.quotes[qid]
        out = ('<figure class="wq" id="%s" data-quote="%s">' % (esc(qid), esc(qid))) if full else '<figure class="wq" data-quote="%s">' % esc(qid)
        text = q.get('originalFull') if full and q.get('originalFull') else q.get('original')
        shown_lines = 0
        if text:
            lang = q.get('language', 'en')
            d = LANG_DIR.get(lang, 'ltr')
            raw = text.split('\n')
            shown_lines = len(raw)
            if d == 'rtl':  # Persian couplets: one hemistich per line, a gap between couplets
                lines = ''.join('<span class="wq-couplet">%s</span>' % ''.join('<span class="wq-line">%s</span>' % esc(h.strip()) for h in l.split(' / ')) for l in raw)
            else:
                lines = ''.join('<span class="wq-line">%s</span>' % esc(l) for l in raw)
            out += ('<blockquote class="wq-original" lang="%s" dir="%s"><p>%s</p></blockquote>'
                    % (esc(lang if lang != 'pnb' else 'pa-Arab'), d, lines))
            out += '<p class="wq-lang">Original · %s</p>' % esc(LANG_NAME.get(lang, lang))
        if q.get('translit'):
            out += '<p class="wq-translit"><span class="wq-tag">Transliteration</span> %s</p>' % esc(q['translit'])
        trans = q.get('translationFull') if full and q.get('translationFull') else q.get('translation')
        if trans:
            lines = ''.join('<span class="wq-line">%s</span>' % esc(l) for l in trans.split('\n'))
            tag = 'Study rendering' if q['class'] == 'editorial-translation' else 'Translation'
            out += '<blockquote class="wq-translation"><p>%s</p></blockquote>' % lines
            who = q.get('translator', '')
            out += '<p class="wq-tag-line"><span class="wq-tag">%s</span> %s</p>' % (esc(tag), esc(who))
        if q.get('editorialTranslation'):
            ed = q['editorialTranslation'].split('\n')
            if not full and shown_lines:
                ed = ed[:shown_lines]
            lines = ''.join('<span class="wq-line">%s</span>' % esc(l) for l in ed)
            out += ('<blockquote class="wq-translation wq-editorial"><p>%s</p></blockquote>'
                    '<p class="wq-tag-line"><span class="wq-tag">Study rendering</span> drafted line by line with AI '
                    'assistance for this library. It is not a published or independently verified translation; review by a '
                    'qualified reader of the original language is pending.</p>' % lines)
        status = self.text_status(q)
        if status:
            out += '<ul class="wq-status">' + ''.join('<li>%s</li>' % x for x in status) + '</ul>'
        name = self.lib.teachers[q['teacher']]['name']
        work = q.get('work', '')
        if work and work.lower() in name.lower():
            work = ''  # a text's page name already says which work it is
        cite = [esc(name), esc(work), esc(q.get('locus', ''))]
        out += '<figcaption>%s · <a href="quotations.html#%s">%s</a></figcaption>' % (
            ' · '.join(c for c in cite if c), esc(qid), esc(CLASS_WORDS[q['class']]))
        return out + '</figure>'

    def text_status(self, q):
        """Plain labels for the standing of the text actually shown: witness terms, credit and review."""
        out = []
        for key, what in (('originalSource', 'Original text'), ('translationSource', 'Translation')):
            src = self.lib.sources.get(q.get(key) or '')
            if not src or not src.get('layers'):
                continue
            witness, review = src['layers']['witness'], src['layers']['review']
            bits = []
            if witness['status'] == 'unresolved':
                bits.append('read in a digital witness whose terms are not yet resolved, so it is shown in this draft only and '
                            'will be replaced by a cleared witness, or used with permission, before release')
            elif witness['status'] == 'open-licence':
                lic = witness['licence']
                bits.append('%s, <a href="%s" rel="noopener">%s</a>' % (esc(witness['credit']), esc(lic['url']), esc(lic['name'])))
            if key == 'originalSource':
                if review['collation'] == 'single-witness':
                    bits.append('not yet collated with a second witness')
                if review['language'] == 'pending':
                    bits.append('awaiting review by a qualified reader of the original language')
            if bits:
                out.append('<span class="hint">%s:</span> %s.' % (what, '; '.join(bits)))
        return out

    def connections(self, items):
        out = '<ul class="wlinks">'
        for c in items:
            note = ' <span class="hint">%s</span>' % inline(c['note']) if c.get('note') else ''
            out += '<li><a href="%s">%s</a>%s</li>' % (esc(c['href']), esc(c['label']), note)
        return out + '</ul>'

    # --------------------------------------------------------- teaching page
    def teaching(self, tid):
        t = self.lib.teachings[tid]
        teacher = self.lib.teachers[t['teacher']]
        trad = self.lib.traditions[teacher['tradition']]
        g, u, s = t['glance'], t['understand'], t['study']
        pid = esc(tid)
        out = '<article class="idea wisdom-teaching" id="%s--glance">' % pid
        out += ('<header class="idea-head"><p class="eyebrow"><a href="teacher-%s.html">%s</a> · '
                '<a href="tradition-%s.html">%s</a></p><h1>%s</h1><p class="glance">%s</p></header>'
                % (esc(teacher['id']), esc(teacher['name']), esc(trad['id']), esc(trad['name']), esc(t['title']), inline(t['lede'])))
        if t.get('course'):
            out += ('<p class="wcourse">Source study. To learn the whole idea step by step, see the course lesson '
                    '<a href="%s">%s</a>.</p>' % (esc(t['course']['href']), esc(t['course']['label'])))
        out += ('<nav class="zoom" aria-label="How deep do you want to go?">'
                '<a class="z1" href="teaching-%s.html#%s--glance"><strong>Discover</strong><small>a few minutes</small></a>'
                '<a class="z2" href="teaching-%s.html#%s--understand"><strong>Understand</strong><small>context and meaning</small></a>'
                '<a class="z3" href="teaching-%s.html#%s--study"><strong>Deep study</strong><small>sources and debates</small></a></nav>'
                % (pid, pid, pid, pid, pid, pid))
        out += '<section class="minute"><h2>The original teaching</h2>'
        for qid in t['quotes'][:1]:
            out += self.quote_block(qid)
        out += '</section>'
        out += '<section><h2>Simple understanding</h2>' + paras(g['simple']) + '</section>'
        out += '<section class="wreflect"><h2>Reflect</h2><p>%s</p></section>' % inline(g['reflection'])
        out += ('<p class="deeper only-1"><a href="teaching-%s.html#%s--understand">Understand the context '
                '<span aria-hidden="true">↓</span></a></p>' % (pid, pid))
        out += '<div class="lv2" id="%s--understand">' % pid
        out += '<section><h2>Historical context</h2>' + paras(u['history']) + '</section>'
        out += '<section><h2>Deeper understanding</h2>' + paras(u['deeper']) + '</section>'
        out += '<section><h2>Practical relevance</h2>' + paras(u['practical']) + '</section>'
        out += '<section><h2>Connections</h2>' + self.connections(u['connections']) + '</section>'
        out += ('<p class="deeper only-2"><a href="teaching-%s.html#%s--study">Go to deep study '
                '<span aria-hidden="true">↓</span></a></p></div>' % (pid, pid))
        out += '<div class="lv3" id="%s--study">' % pid
        out += '<section><h2>The full passage</h2>'
        for qid in t['quotes']:
            out += self.quote_block(qid, full=True)
        if s.get('textNotes'):
            out += '<h3>Reading the text</h3>' + paras(s['textNotes'])
        out += '</section>'
        if s.get('readings'):
            out += '<section class="wreadings"><h2>How readers have understood it</h2>'
            for key, label in READING_LAYERS:
                items = [r for r in s['readings'] if r['layer'] == key]
                if not items:
                    continue
                out += '<h3>%s</h3><p class="hint">%s</p>' % (esc(label), esc(READING_NOTES[key]))
                for r in items:
                    who = '<strong>%s:</strong> ' % esc(r['who']) if r.get('who') else ''
                    cite = ('<br><span class="source-note">Source: %s</span>' % '; '.join(self.src_short(x) for x in r['sources'])
                            if r.get('sources') else '')
                    out += '<p class="wread wread-%s">%s%s%s</p>' % (esc(key), who, inline(r['text']), cite)
            out += '</section>'
        elif s.get('interpretations'):
            out += '<section><h2>How readers have understood it</h2>' + paras(s['interpretations']) + '</section>'
        out += '<section><h2>Important differences</h2>' + paras(s['differences']) + '</section>'
        if s.get('evidence'):
            out += '<section><h2>What research can and cannot say</h2>' + self.evidence(s['evidence']) + '</section>'
        out += '<section><h2>Continue learning</h2><ul class="wlinks">'
        for c in s['continue']:
            if 'source' in c:
                out += '<li>%s%s</li>' % (self.src_link(c['source']), (' — ' + inline(c['note'])) if c.get('note') else '')
            else:
                out += '<li><a href="%s">%s</a>%s</li>' % (esc(c['href']), esc(c['label']), (' — ' + inline(c['note'])) if c.get('note') else '')
        out += '</ul></section></div></article>'
        related = [b for b in self.lib.bridge_order if any(p.get('teaching') == tid for p in self.lib.bridges[b]['perspectives'])]
        if related:
            out += '<section class="next"><h2>Compare across traditions</h2><ul class="wlinks">'
            for b in related:
                out += '<li><a href="bridge-%s.html">%s</a></li>' % (esc(b), esc(self.lib.bridges[b]['title']))
            out += '</ul></section>'
        return page('teaching-' + tid, t['title'], out, t['lede'])

    def evidence(self, cards):
        out = '<div class="wcards">'
        for c in cards:
            out += ('<div class="wcard wlevel-%s"><p class="wcard-level">%s</p><p><strong>%s</strong></p>%s'
                    '<p class="source-note">%s</p></div>' % (
                        esc(c['level']), esc(EVIDENCE_WORDS[c['level']]), inline(c['claim']), paras(c.get('detail', [])),
                        '; '.join(self.src_link(sid) for sid in c['sources'])))
        return out + '</div>'

    # --------------------------------------------------------- bridge page
    def bridge(self, bid):
        b = self.lib.bridges[bid]
        q = self.lib.questions[b['question']]
        out = ('<header class="idea-head"><p class="eyebrow"><a href="questions.html#%s">Connected Wisdom · %s</a></p>'
               '<h1>%s</h1><p class="glance">%s</p></header>' % (esc(q['id']), esc(q['question']), esc(b['title']), inline(b['lede'])))
        out += '<section><h2>The human question</h2>' + paras(b['framing']) + '</section>'
        out += '<section><h2>Perspectives</h2><div class="wpersp">'
        for i, p in enumerate(b['perspectives']):
            letter = 'ABCDEF'[i]
            if p['kind'] == 'teaching':
                t = self.lib.teachings[p['teaching']]
                teacher = self.lib.teachers[t['teacher']]
                head = '%s · %s' % (esc(teacher['name']), esc(self.lib.traditions[teacher['tradition']]['name']))
                body = ''
                if t['quotes']:
                    body += self.quote_block(t['quotes'][0])
                body += paras(p['summary'])
                body += '<p><a href="teaching-%s.html">Open the teaching</a></p>' % esc(t['id'])
            elif p['kind'] == 'gurbani-pointer':
                head = 'Gurbani'
                body = paras(p['summary'], 'wpointer')
                body += '<p><a href="%s">%s</a></p>' % (esc(p['href']), esc(p['label']))
                if p.get('links'):
                    body += '<ul class="wlinks">' + ''.join('<li><a href="%s">%s</a></li>' % (esc(x['href']), esc(x['label']))
                                                           for x in p['links']) + '</ul>'
                body += '<p class="hint">Gurbani text and teaching are written and reviewed in the Gurbani lane. This card links there and does not interpret scripture.</p>'
            else:
                head = esc(p['label'])
                body = paras(p['summary']) + '<p><a href="%s">%s</a></p>' % (esc(p['href']), esc(p.get('linkLabel', 'Open')))
            out += '<div class="wp"><p class="wp-tag">Perspective %s</p><h3>%s</h3>%s</div>' % (letter, head, body)
        out += '</div></section>'
        out += '<section><h2>Where they genuinely agree</h2>' + paras(b['agreement']) + '</section>'
        out += '<section><h2>Where they differ</h2>' + paras(b['disagreement']) + '</section>'
        out += '<section><h2>Different starting assumptions</h2>' + paras(b['assumptions']) + '</section>'
        if b.get('science'):
            out += '<section><h2>What science can say</h2>' + paras(b['science']) + '</section>'
        out += '<section><h2>What science cannot settle</h2>' + paras(b['cannot']) + '</section>'
        out += '<section class="wreflect"><h2>Reflect</h2><ul>' + ''.join('<li>%s</li>' % inline(r) for r in b['reflection']) + '</ul></section>'
        if b.get('courses'):
            out += '<section><h2>Study further, step by step</h2>' + self.connections(b['courses']) + '</section>'
        out += '<section><h2>References</h2><ul class="wlinks">' + ''.join('<li>%s</li>' % self.src_link(s) for s in b['references']) + '</ul></section>'
        return page('bridge-' + bid, b['title'], out, b['lede'])

    # --------------------------------------------------------- index pages
    def home(self):
        lib = self.lib
        out = ('<header class="hub-hero"><p class="eyebrow">Mind, Body &amp; World Wisdom</p><h1>World Wisdom</h1>'
               '<p class="lede">Teachings from the world’s philosophers, poets and contemplative traditions, read from their own sources, '
               'with the history, meaning and disagreements that make them worth studying. Each tradition keeps its own voice. '
               'Gurbani remains the distinct foundation of this library; its texts live in the Gurbani readers.</p></header>')
        out += '<section><h2>The ten sections</h2><ul class="wdoors">'
        for sec in lib.sections:
            out += '<li><a href="section-%s.html">%s</a> <span class="hint">%s</span></li>' % (esc(sec['id']), esc(sec['title']), inline(sec['summary']))
        out += '</ul></section>'
        out += '<section><h2>Begin with a question</h2><ul class="wdoors">'
        for qid in lib.question_order:
            q = lib.questions[qid]
            if q.get('bridges') or q.get('teachings'):
                out += '<li><a href="question-%s.html">%s</a></li>' % (esc(qid), esc(q['question']))
        out += '</ul><p><a href="questions.html">All twenty human questions</a></p></section>'
        courses = [c for c in lib.courses]
        if courses:
            out += ('<section><h2>Study a tradition step by step</h2><p>The Wisdom Traditions courses teach a tradition idea by idea, '
                    'at three depths, with each comparison to Gurbani kept as a study note.</p><ul class="wdoors">' + ''.join(
                        '<li><a href="../%s/index.html">%s</a></li>' % (esc(c['room']), esc(c['title'])) for c in courses) + '</ul></section>')
        out += ('<section><h2>Other ways in</h2><ul class="wdoors">'
                '<li><a href="teachers.html">By teacher</a></li><li><a href="traditions.html">By tradition</a></li>'
                '<li><a href="books.html">Great Books &amp; Teachers</a></li><li><a href="daily.html">Daily Wisdom</a></li>'
                '<li><a href="breathing-classes.html">How breathing practices are classified</a></li>'
                '<li><a href="map.html">Map of connections</a></li></ul></section>')
        out += ('<section><h2>Three depths on every teaching</h2><p><strong>Discover</strong> takes a few minutes: the teaching, '
                'a plain explanation and one question to reflect on. <strong>Understand</strong> adds history, meaning, practical '
                'relevance and connections. <strong>Deep study</strong> gives the full passage in its original language, how readers '
                'have understood it, where traditions differ and where to read next.</p></section>')
        return page('index', 'World Wisdom', out, 'Teachings from the world’s philosophers, poets and contemplative traditions, read from their own sources.')

    def section_teachings(self, sec):
        return [x for x in self.lib.teaching_order if self.lib.teachings[x]['teacher'] in sec.get('teachers', [])]

    def section(self, sec):
        lib = self.lib
        out = ('<header class="idea-head"><p class="eyebrow"><a href="index.html">World Wisdom</a></p><h1>%s</h1>'
               '<p class="glance">%s</p></header>' % (esc(sec['title']), inline(sec['summary'])))
        out += '<section><h2>About this section</h2>' + paras(sec['intro']) + '</section>'
        for room in sec.get('courses', []):
            c = next(c for c in lib.courses if c['room'] == room)
            out += ('<section><h2>Study step by step</h2><p><a href="../%s/index.html">%s</a>: a course in %d lessons, '
                    'each at three depths with its sources.</p><ol class="wlinks">' % (esc(room), esc(c['title']), len(c['lessons'])))
            out += ''.join('<li><a href="../%s/%s.html">%s</a></li>' % (esc(room), esc(slug), esc(title)) for slug, title in c['lessons'])
            out += '</ol></section>'
        mine = self.section_teachings(sec)
        if mine:
            out += ('<section><h2>Read the sources</h2><p>Source studies: each begins from one passage, checked against a named '
                    'edition or witness, shown in its original language where the library has it, and then explained at three depths.</p>'
                    '<ul class="wdoors">')
            for x in mine:
                t = lib.teachings[x]
                q = lib.quotes[t['quotes'][0]]
                out += '<li><a href="teaching-%s.html">%s</a> <span class="hint">%s</span></li>' % (
                    esc(x), esc(t['title']), esc(q.get('locus', '')))
            out += '</ul></section>'
        if sec.get('teachers'):
            out += '<section><h2>Teachers and texts</h2><ul class="wlinks">' + ''.join(
                '<li><a href="teacher-%s.html">%s</a></li>' % (esc(tid), esc(lib.teachers[tid]['name'])) for tid in sec['teachers']) + '</ul></section>'
        if sec.get('bridges'):
            out += '<section><h2>Compare with other traditions</h2><ul class="wlinks">' + ''.join(
                '<li><a href="bridge-%s.html">%s</a></li>' % (esc(b), esc(lib.bridges[b]['title'])) for b in sec['bridges']) + '</ul></section>'
        if sec.get('links'):
            out += '<section><h2>More in this section</h2>' + self.connections(sec['links']) + '</section>'
        out += '<section><h2>Planned next</h2>' + paras(sec['planned']) + '</section>'
        return page('section-' + sec['id'], sec['title'], out, sec['summary'])

    def questions_page(self):
        lib = self.lib
        out = ('<header class="hub-hero"><p class="eyebrow">Connected Wisdom</p><h1>Twenty human questions</h1>'
               '<p class="lede">Choose a question and see how different traditions and the sciences approach it, side by side, '
               'without pretending they say the same thing. Questions still being prepared say which perspectives are planned.</p></header>')
        out += '<ol class="wquestions">'
        for qid in lib.question_order:
            q = lib.questions[qid]
            ready = q.get('bridges') or q.get('teachings')
            planned = ', '.join(q.get('planned', []))
            if ready:
                out += '<li id="%s"><a href="question-%s.html"><strong>%s</strong></a><br><span class="hint">%s</span></li>' % (
                    esc(qid), esc(qid), esc(q['question']), esc(q['note']))
            else:
                already = ''
                if q.get('alsoIn'):
                    already = '<br>Already in this library: ' + ' · '.join(
                        '<a href="%s">%s</a>' % (esc(a['href']), esc(a['label'])) for a in q['alsoIn'])
                still = ('Being prepared. Planned perspectives: %s.' % planned) if planned else 'A bridge card is being prepared.'
                out += '<li id="%s"><strong>%s</strong><br><span class="hint">%s</span>%s</li>' % (
                    esc(qid), esc(q['question']), esc(still), already)
        out += '</ol>'
        return page('questions', 'Twenty human questions', out, 'Connected Wisdom: human questions explored across traditions and sciences.')

    def question(self, qid):
        lib = self.lib
        q = lib.questions[qid]
        out = ('<header class="idea-head"><p class="eyebrow"><a href="questions.html">Connected Wisdom</a></p><h1>%s</h1>'
               '<p class="glance">%s</p></header>' % (esc(q['question']), inline(q['note'])))
        if q.get('bridges'):
            out += '<section><h2>Bridge cards</h2><ul class="wlinks">'
            for b in q['bridges']:
                out += '<li><a href="bridge-%s.html">%s</a> — %s</li>' % (esc(b), esc(lib.bridges[b]['title']), inline(lib.bridges[b]['lede']))
            out += '</ul></section>'
        if q.get('teachings'):
            out += '<section><h2>Teachings</h2><ul class="wlinks">'
            for t in q['teachings']:
                tt = lib.teachings[t]
                out += '<li><a href="teaching-%s.html">%s</a> <span class="hint">%s</span></li>' % (esc(t), esc(tt['title']), esc(lib.teachers[tt['teacher']]['name']))
            out += '</ul></section>'
        if q.get('alsoIn'):
            out += '<section><h2>Also in this library</h2>' + self.connections(q['alsoIn']) + '</section>'
        if q.get('planned'):
            out += '<section><h2>Still being prepared</h2><p>%s</p></section>' % esc('Planned perspectives: ' + ', '.join(q['planned']) + '.')
        return page('question-' + qid, q['question'], out, q['note'])

    def teachers_page(self):
        lib = self.lib
        out = ('<header class="hub-hero"><p class="eyebrow">By teacher</p><h1>Teachers and texts</h1>'
               '<p class="lede">Each teacher appears in their own historical, religious and linguistic setting. Some traditions speak through '
               'anonymous scriptures rather than a named teacher; those texts have pages of their own. Inclusion is for study; '
               'it is not an endorsement of every teaching or claim.</p></header>')
        for trid, tr in lib.traditions.items():
            members = [t for t in lib.teachers.values() if t['tradition'] == trid]
            if not members:
                continue
            out += '<section><h2><a href="tradition-%s.html">%s</a></h2><ul class="wlinks">' % (esc(trid), esc(tr['name']))
            for t in members:
                out += '<li><a href="teacher-%s.html">%s</a> <span class="hint">%s</span></li>' % (esc(t['id']), esc(t['name']), esc(t['dates']))
            out += '</ul></section>'
        return page('teachers', 'Teachers and texts', out, 'Teachers and scriptures of the World Wisdom library, by tradition.')

    def teacher(self, tid):
        lib = self.lib
        t = lib.teachers[tid]
        tr = lib.traditions[t['tradition']]
        out = ('<header class="idea-head"><p class="eyebrow"><a href="tradition-%s.html">%s</a></p><h1>%s</h1>'
               '<p class="glance">%s</p></header>' % (esc(tr['id']), esc(tr['name']), esc(t['name']), inline(t['summary'])))
        is_text = t.get('kind') == 'text'
        out += '<section><h2>%s</h2>' % ('Origin and setting' if is_text else 'Life and setting')
        out += paras(t['life']) + '<p class="hint">%s: %s</p></section>' % ('Dating' if is_text else 'Dates', esc(t['dates']))
        out += '<section><h2>%s</h2><ul>' % ('Parts and related texts' if is_text else 'Principal works')
        out += ''.join('<li>%s</li>' % inline(w) for w in t['works']) + '</ul></section>'
        if t.get('pointer'):
            out += '<section><h2>Where to read</h2>%s<p><a href="%s">%s</a></p></section>' % (paras(t['pointer']['note'], 'wpointer'), esc(t['pointer']['href']), esc(t['pointer']['label']))
        mine = [x for x in lib.teaching_order if lib.teachings[x]['teacher'] == tid]
        if mine:
            out += '<section><h2>Teachings in this library</h2><ul class="wlinks">' + ''.join(
                '<li><a href="teaching-%s.html">%s</a></li>' % (esc(x), esc(lib.teachings[x]['title'])) for x in mine) + '</ul></section>'
        out += '<section><h2>Read with care</h2>' + paras(t['cautions']) + '</section>'
        out += '<section><h2>Sources</h2><ul class="wlinks">' + ''.join('<li>%s</li>' % self.src_link(s) for s in t['sources']) + '</ul></section>'
        return page('teacher-' + tid, t['name'], out, t['summary'])

    def traditions_page(self):
        lib = self.lib
        out = ('<header class="hub-hero"><p class="eyebrow">By tradition</p><h1>Traditions</h1>'
               '<p class="lede">Each tradition is presented on its own terms. Comparisons live on bridge cards, where differences are named.</p></header>')
        out += '<ul class="wlinks">' + ''.join('<li><a href="tradition-%s.html">%s</a> — %s</li>' % (esc(k), esc(v['name']), inline(v['summary'])) for k, v in lib.traditions.items()) + '</ul>'
        return page('traditions', 'Traditions', out, 'Traditions represented in the World Wisdom library.')

    def tradition(self, trid):
        lib = self.lib
        tr = lib.traditions[trid]
        out = ('<header class="idea-head"><p class="eyebrow"><a href="traditions.html">Traditions</a></p><h1>%s</h1>'
               '<p class="glance">%s</p></header>' % (esc(tr['name']), inline(tr['summary'])))
        out += '<section><h2>Context</h2>' + paras(tr['context']) + '</section>'
        if tr.get('pointer'):
            out += '<section><h2>Where to read</h2><p><a href="%s">%s</a></p></section>' % (esc(tr['pointer']['href']), esc(tr['pointer']['label']))
        if tr.get('courses'):
            out += '<section><h2>Structured courses</h2><p>Step-by-step courses in the Mind Library, each idea at three depths with its sources.</p>' + self.connections(tr['courses']) + '</section>'
        members = [t for t in lib.teachers.values() if t['tradition'] == trid]
        if members:
            heading = 'Texts' if all(t.get('kind') == 'text' for t in members) else 'Teachers'
            out += '<section><h2>%s</h2><ul class="wlinks">' % heading + ''.join('<li><a href="teacher-%s.html">%s</a></li>' % (esc(t['id']), esc(t['name'])) for t in members) + '</ul></section>'
            mine = [x for x in lib.teaching_order if lib.teachers[lib.teachings[x]['teacher']]['tradition'] == trid]
            if mine:
                out += '<section><h2>Teachings in this library</h2><ul class="wlinks">' + ''.join(
                    '<li><a href="teaching-%s.html">%s</a></li>' % (esc(x), esc(lib.teachings[x]['title'])) for x in mine) + '</ul></section>'
        out += '<section><h2>Planned next</h2>' + paras(tr['planned']) + '</section>'
        return page('tradition-' + trid, tr['name'], out, tr['summary'])

    def daily_page(self):
        lib = self.lib
        d = lib.daily
        out = ('<header class="hub-hero"><p class="eyebrow">Daily Wisdom</p><h1>A reflection for any day</h1>'
               '<p class="lede">%s</p></header>' % inline(d['intro']))
        out += '<p class="wnote">%s</p>' % inline(d['boundary'])
        for i, item in enumerate(d['days']):
            t = lib.teachings[item['teaching']]
            out += '<section class="wday" id="day-%d"><h2>Reflection %s</h2>' % (i + 1, esc(item['label']))
            out += self.quote_block(item['quote'])
            out += paras(item['explain']) + '<p class="wreflect-q">%s</p>' % inline(item['question'])
            out += ('<p><a href="teaching-%s.html#%s--understand">Understand</a> · '
                    '<a href="teaching-%s.html#%s--study">Deep study</a></p></section>' % (esc(t['id']), esc(t['id']), esc(t['id']), esc(t['id'])))
        return page('daily', 'Daily Wisdom', out, 'One authentic teaching, a short explanation and a question, with deeper levels a tap away.')

    def books_page(self):
        lib = self.lib
        b = lib.books
        out = ('<header class="hub-hero"><p class="eyebrow">Great Books &amp; Teachers</p><h1>Great Books &amp; Teachers</h1>'
               '<p class="lede">%s</p></header>' % inline(b['intro']))
        out += '<section><h2>The Author First policy</h2><ul>' + ''.join('<li>%s</li>' % inline(p) for p in b['policy']) + '</ul></section>'
        groups = {}
        for book in b['books']:
            groups.setdefault(book['area'], []).append(book)
        for area in b['areas']:
            items = groups.get(area['id'], [])
            out += '<section id="area-%s"><h2>%s</h2><ul class="wbooks">' % (esc(area['id']), esc(area['name']))
            for book in items:
                status = ''
                if book.get('study'):
                    status = ' — <a href="%s">%s</a>' % (esc(book['study']['href']), esc(book['study']['label']))
                else:
                    status = ' <span class="hint">Registered; study not yet written.</span>'
                title = '<em>%s</em>' % esc(book['title']) if book.get('title') else esc(book.get('topic', ''))
                out += '<li><strong>%s</strong> · %s%s</li>' % (esc(book['author']), title, status)
            out += '</ul></section>'
        out += '<section><h2>Page references</h2>' + paras(b['pageRule']) + '</section>'
        out += '<section><h2>Your own books: a private reading workflow</h2>' + paras(b['privateWorkflow']) + '</section>'
        return page('books', 'Great Books & Teachers', out, 'An educational companion to great books, never a substitute for them.')

    def breathing_page(self):
        lib = self.lib
        p = lib.practices
        out = ('<header class="hub-hero"><p class="eyebrow">Breathing &amp; respiratory physiology</p><h1>How breathing practices are classified</h1>'
               '<p class="lede">%s</p></header>' % inline(p['intro']))
        for c, label in PRACTICE_CLASSES.items():
            items = [x for x in p['practices'] if x['class'] == c]
            out += '<section id="class-%d"><h2>Class %d · %s</h2>%s<ul class="wpractice">' % (c, c, esc(label), paras(p['classNotes'][str(c)]))
            for x in items:
                link = ' <a href="%s">%s</a>' % (esc(x['href']), esc(x.get('linkLabel', 'Open'))) if x.get('href') else ''
                out += '<li id="practice-%s"><strong>%s</strong> <span class="hint">%s</span><br>%s%s</li>' % (
                    esc(x['id']), esc(x['name']), esc(x.get('origin', '')), inline(x['reason']), link)
            out += '</ul></section>'
        out += '<section><h2>Always</h2><ul>' + ''.join('<li>%s</li>' % inline(r) for r in p['always']) + '</ul></section>'
        return page('breathing-classes', 'How breathing practices are classified', out, p['intro'])

    def sources_page(self):
        lib = self.lib
        out = ('<header class="hub-hero"><p class="eyebrow">Source registry</p><h1>Sources</h1>'
               '<p class="lede">Every source this library quotes or cites, with its edition, translator, rights category and '
               'verification status. A source that is cited but not quoted may still be under copyright. This one registry also '
               'serves the Wisdom Traditions courses; each record they use names the course.</p></header>')
        out += '<dl class="wsources">'
        for sid, s in sorted(lib.sources.items(), key=lambda kv: (kv[1]['author'], kv[1]['work'])):
            rows = [('Language', s['language']), ('Translator', s.get('translator')), ('Edition', s.get('edition')),
                    ('Year', s.get('year')), ('Reference', s.get('reference')), ('Lineage', s.get('lineage')),
                    ('Kind', KIND_WORDS[s['kind']]), ('Rights', RIGHTS_WORDS[s['rights']]),
                    ('Verification', '%s%s' % (VER_WORDS[s['verification']], (' on ' + s['verifiedOn']) if s.get('verifiedOn') else '')),
                    ('Witness read', s.get('witness')), ('Notes', s.get('notes'))]
            out += '<dt id="src-%s">%s — <em>%s</em></dt><dd><ul>' % (esc(sid), esc(s['author']), esc(s['work']))
            for k, v in rows:
                if v:
                    out += '<li><span class="hint">%s:</span> %s</li>' % (esc(k), inline(v))
            layers = s.get('layers')
            if layers:
                for key, label in (('work', 'The work itself'), ('edition', 'This edition or translation'),
                                   ('witness', 'The digital witness read')):
                    layer = layers[key]
                    out += '<li><span class="hint">%s:</span> %s. %s</li>' % (
                        esc(label), esc(LAYER_WORDS[key][layer['status']]), inline(layer['note']))
                review = layers['review']
                out += '<li><span class="hint">Review:</span> %s; %s. %s</li>' % (
                    esc(COLLATION_WORDS[review['collation']]), esc(LANGUAGE_WORDS[review['language']]), inline(review['note']))
            if s.get('passages'):
                out += '<li><span class="hint">Passages used:</span> %s</li>' % '; '.join(
                    '%s (%s)' % (esc(p['locus']), ', '.join('<a href="quotations.html#%s">%s</a>' % (esc(x), esc(x)) for x in p['quotes']))
                    if p.get('quotes') else esc(p['locus']) for p in s['passages'])
            if s.get('url'):
                out += '<li><a href="%s" rel="noopener">%s</a></li>' % (esc(s['url']), esc(s['url']))
            used = lib.used_in(sid)
            if used:
                out += '<li><span class="hint">Also cited in the Wisdom Traditions courses:</span> %s</li>' % ' · '.join(
                    '<a href="%s">%s</a>' % (esc(href), esc(title)) for title, href in used)
            out += '</ul></dd>'
        out += '</dl>'
        return page('sources', 'Sources', out, 'The permanent source registry of the World Wisdom library.')

    def quotations_page(self):
        lib = self.lib
        out = ('<header class="hub-hero"><p class="eyebrow">Quotation registry</p><h1>Quotations and their standing</h1>'
               '<p class="lede">Only verified originals and verified translations appear as quotations on teaching pages. '
               'Popular sayings that cannot be traced to a source are recorded here so they are not used by mistake.</p></header>')
        for cls in ['verified-original', 'verified-translation', 'editorial-translation', 'paraphrase', 'disputed-attribution', 'unverified-attribution']:
            items = [q for q in lib.quotes.values() if q['class'] == cls]
            if not items:
                continue
            out += '<section><h2>%s</h2>%s<ul class="wquotes">' % (esc(CLASS_WORDS[cls]), paras(CLASS_NOTES[cls]))
            for q in items:
                teacher = lib.teachers[q['teacher']]['name']
                shown = q.get('translation') or q.get('original') or ''
                if cls in ('disputed-attribution', 'unverified-attribution'):
                    shown = q.get('popularForm', '')
                srcs = '; '.join(self.src_link(q[k]) for k in ('originalSource', 'translationSource') if q.get(k))
                body = '<li class="wqreg" id="%s"><strong>%s</strong> · %s · %s<br><span class="wq-reg">%s</span>' % (
                    esc(q['id']), esc(teacher), esc(q.get('work', '')), esc(q.get('locus', '')), esc(shown[:240] + ('…' if len(shown) > 240 else '')))
                if q.get('context'):
                    body += '<br><span class="hint">%s</span>' % inline(q['context'])
                if q.get('finding'):
                    body += '<br><span class="hint">%s</span>' % inline(q['finding'])
                if srcs:
                    body += '<br><span class="source-note">%s</span>' % srcs
                out += body + '</li>'
            out += '</ul></section>'
        return page('quotations', 'Quotation registry', out, 'The quotation registry: every quotation with its source, translator and verification status.')

    def rights_page(self):
        r = self.lib.rights
        out = ('<header class="hub-hero"><p class="eyebrow">Authors and rights</p><h1>Authors first</h1>'
               '<p class="lede">%s</p></header>' % inline(r['intro']))
        for cat in r['categories']:
            out += '<section id="rights-%s"><h2>%s</h2>%s</section>' % (esc(cat['id']), esc(cat['name']), paras(cat['rule']))
        out += '<section><h2>Principles</h2><ul>' + ''.join('<li>%s</li>' % inline(p) for p in r['principles']) + '</ul></section>'
        out += '<section><h2>Future partnerships</h2>' + paras(r['partnerships']) + '</section>'
        blockers = self.lib.release_blockers()
        out += ('<section id="not-yet-cleared"><h2>Not yet cleared for release</h2>'
                '<p>This draft shows some texts that are not yet fully cleared. They are labelled wherever they appear, and '
                'none of them may be presented as fully cleared until the reason listed here is resolved.</p><ul>')
        for b in blockers:
            if 'source' in b:
                quotes = (' Shown in: %s.' % ', '.join('<a href="quotations.html#%s">%s</a>' % (esc(x), esc(x)) for x in b['quotes'])
                          if b['quotes'] else '')
                out += '<li>%s: %s.%s</li>' % (self.src_link(b['source']), esc('; '.join(b['reasons'])), quotes)
            else:
                out += '<li><a href="quotations.html#%s">%s</a>: %s.</li>' % (esc(b['quote']), esc(b['quote']), esc('; '.join(b['reasons'])))
        out += '</ul></section>'
        return page('rights', 'Authors and rights', out, 'How this library respects authors, translators and publishers.')

    def research_page(self):
        lib = self.lib
        inst = lib.institutions
        out = ('<header class="hub-hero"><p class="eyebrow">Research registry</p><h1>Institutions, traditions and the research backlog</h1>'
               '<p class="lede">%s</p></header>' % inline(inst['intro']))
        for group in inst['groups']:
            out += '<section><h2>%s</h2><ul class="winst">' % esc(group['name'])
            for i in group['items']:
                out += '<li><strong>%s</strong>%s<br><span class="hint">%s</span></li>' % (
                    esc(i['name']), (' · ' + esc(i['place'])) if i.get('place') else '', esc(i['status']))
            out += '</ul></section>'
        out += '<section><h2>Prioritised backlog</h2><ol class="wbacklog">'
        for item in lib.backlog['items']:
            out += '<li><strong>%s</strong> <span class="hint">%s</span><br>%s</li>' % (esc(item['title']), esc(item['lane']), inline(item['why']))
        out += '</ol></section>'
        return page('research', 'Research registry', out, 'Research candidates and the prioritised backlog for the World Wisdom library.')

    def method_page(self):
        m = self.lib.rights['method']
        out = ('<header class="hub-hero"><p class="eyebrow">How we verify</p><h1>How this library checks what it says</h1>'
               '<p class="lede">%s</p></header>' % inline(m['intro']))
        for sec in m['sections']:
            out += '<section><h2>%s</h2>%s</section>' % (esc(sec['title']), paras(sec['body']))
        out += '<section><h2>Evidence words used on cards</h2><dl>' + ''.join(
            '<dt>%s</dt><dd>%s</dd>' % (esc(EVIDENCE_WORDS[k]), esc(v)) for k, v in m['evidenceWords'].items()) + '</dl></section>'
        out += '<section><h2>Never</h2><ul>' + ''.join('<li>%s</li>' % inline(x) for x in m['never']) + '</ul></section>'
        return page('method', 'How we verify', out, 'How the World Wisdom library verifies sources, quotations, translations and claims.')

    def map_page(self):
        lib = self.lib
        out = ('<header class="hub-hero"><p class="eyebrow">Map of connections</p><h1>How the pieces connect</h1>'
               '<p class="lede">Start from any human question. Each one opens onto the bridge cards and teachings that address it, '
               'and each teaching opens onto its teacher, tradition and sources. A simple list keeps it readable on a phone.</p></header>')
        out += '<div class="wmap">'
        for qid in lib.question_order:
            q = lib.questions[qid]
            if not (q.get('bridges') or q.get('teachings')):
                continue
            out += '<section class="wmap-q"><h2><a href="question-%s.html">%s</a></h2><ul>' % (esc(qid), esc(q['question']))
            for b in q.get('bridges', []):
                br = lib.bridges[b]
                out += '<li><a href="bridge-%s.html">Bridge: %s</a><ul>' % (esc(b), esc(br['title']))
                for p in br['perspectives']:
                    if p['kind'] == 'teaching':
                        t = lib.teachings[p['teaching']]
                        out += '<li><a href="teaching-%s.html">%s</a> · <a href="teacher-%s.html">%s</a></li>' % (
                            esc(t['id']), esc(t['title']), esc(t['teacher']), esc(lib.teachers[t['teacher']]['name']))
                    else:
                        out += '<li><a href="%s">%s</a></li>' % (esc(p['href']), esc(p.get('label') or 'Gurbani'))
                out += '</ul></li>'
            for t in q.get('teachings', []):
                if any(lib.bridges[b] for b in q.get('bridges', []) if any(p.get('teaching') == t for p in lib.bridges[b]['perspectives'])):
                    continue
                out += '<li><a href="teaching-%s.html">%s</a></li>' % (esc(t), esc(lib.teachings[t]['title']))
            out += '</ul></section>'
        out += '</div>'
        return page('map', 'Map of connections', out, 'A readable map of the questions, bridges, teachings and teachers in the World Wisdom library.')

    # --------------------------------------------------------- all pages
    def all_pages(self):
        lib = self.lib
        pages = {
            'index.html': self.home(), 'questions.html': self.questions_page(), 'teachers.html': self.teachers_page(),
            'traditions.html': self.traditions_page(), 'daily.html': self.daily_page(), 'books.html': self.books_page(),
            'breathing-classes.html': self.breathing_page(), 'sources.html': self.sources_page(),
            'quotations.html': self.quotations_page(), 'rights.html': self.rights_page(), 'research.html': self.research_page(),
            'method.html': self.method_page(), 'map.html': self.map_page(),
        }
        for tid in lib.teaching_order:
            pages['teaching-%s.html' % tid] = self.teaching(tid)
        for sec in lib.sections:
            pages['section-%s.html' % sec['id']] = self.section(sec)
        for bid in lib.bridge_order:
            pages['bridge-%s.html' % bid] = self.bridge(bid)
        for qid in lib.question_order:
            q = lib.questions[qid]
            if q.get('bridges') or q.get('teachings'):
                pages['question-%s.html' % qid] = self.question(qid)
        for tid in lib.teachers:
            pages['teacher-%s.html' % tid] = self.teacher(tid)
        for trid in lib.traditions:
            pages['tradition-%s.html' % trid] = self.tradition(trid)
        return pages


CLASS_WORDS = {'verified-original': 'Verified original', 'verified-translation': 'Verified translation',
               'editorial-translation': 'Our working translation', 'paraphrase': 'Paraphrase',
               'disputed-attribution': 'Disputed attribution', 'unverified-attribution': 'Unverified attribution'}
CLASS_NOTES = {
    'verified-original': 'Checked word for word against a named edition or witness of the original-language text.',
    'verified-translation': 'Checked word for word against a named, reusable translation.',
    'editorial-translation': 'A study rendering prepared for this library, labelled wherever it appears and awaiting review.',
    'paraphrase': 'A restatement in our own words. Never shown inside quotation marks.',
    'disputed-attribution': 'Scholars question whether this teacher said it. Recorded here so it is not used as a quotation.',
    'unverified-attribution': 'Circulates widely under this name, but no source has been found. Never used as a quotation.'}
KIND_WORDS = {'primary-source': 'Primary historical source', 'traditional-teaching': 'Traditional teaching',
              'scholarly-interpretation': 'Scholarly interpretation', 'philosophical-proposition': 'Philosophical proposition',
              'clinical-research': 'Clinical research', 'preliminary-hypothesis': 'Preliminary scientific hypothesis',
              'editorial-commentary': 'Original educational commentary', 'personal-reflection': 'Personal reflection',
              'reference-work': 'Reference work'}
LAYER_WORDS = {
    'work': {'public-domain': 'Public domain', 'open-licence': 'Openly licensed', 'in-copyright': 'In copyright'},
    'edition': {'public-domain': 'Public domain', 'open-licence': 'Openly licensed', 'in-copyright': 'In copyright',
                'not-applicable': 'No separate edition (the witness is the edition)'},
    'witness': {'cleared': 'Terms checked: free to reuse', 'open-licence': 'Openly licensed: credit and conditions followed',
                'unresolved': 'Terms unresolved: draft use only, a release blocker'}}
COLLATION_WORDS = {'single-witness': 'read in one witness', 'two-witnesses': 'checked in two independent witnesses',
                   'printed-edition': 'collated with a printed edition'}
LANGUAGE_WORDS = {'pending': 'review by a qualified reader of the original language is pending',
                  'reviewed': 'reviewed by a qualified reader of the original language',
                  'not-required': 'no separate language review needed for an English text'}
RIGHTS_WORDS = {'public-domain': 'Public domain (checked for this edition or translation)',
                'open-licence': 'Openly licensed (conditions followed)', 'permission-granted': 'Permission granted (recorded)',
                'witness-unresolved': 'Work free to reuse, but the digital witness read has unresolved terms: draft only',
                'copyrighted-reference': 'Copyrighted: cited and explained, not reproduced',
                'restricted-unverified': 'Restricted or unverified: not published'}
VER_WORDS = {'verified': 'Verified', 'verified-single-witness': 'Verified against one digital witness; collation pending',
             'pending': 'Pending', 'withheld': 'Withheld until verified'}


# --------------------------------------------------------------------------- page checks

TAG = re.compile(r'<[^>]+>')
HREF = re.compile(r'href="([^"]*)"')
ID = re.compile(r'\sid="([^"]+)"')


def visible_text(doc):
    doc = re.sub(r'<(script|style)\b.*?</\1>', ' ', doc, flags=re.S | re.I)
    return html.unescape(TAG.sub(' ', doc))


def check_pages(pages):
    errors = []
    generated_ids = {name: set(ID.findall(doc)) for name, doc in pages.items()}
    for name, doc in pages.items():
        if re.search(r'<script\b', doc, re.I) or re.search(r'\son[a-z]+\s*=', doc, re.I) or re.search(r'\sstyle\s*=', doc, re.I):
            errors.append(name + ': scripts, event handlers and inline styles are not allowed')
        if doc.count('Content-Security-Policy') != 1 or CSP not in doc:
            errors.append(name + ': exact closed policy required')
        for iframe in ('<iframe', '<embed', '<object', '<form', '<input'):
            if iframe in doc:
                errors.append(name + ': no ' + iframe[1:])
        stripped = re.sub(r'<figure class="wq"[^>]*data-quote="[^"]+"[^>]*>.*?</figure>', ' ', doc, flags=re.S)
        stripped = re.sub(r'<li class="wqreg" id="[^"]+">.*?</li>', ' ', stripped, flags=re.S)
        text = visible_text(stripped)
        for pattern, why, allowed in FORBIDDEN:
            m = pattern.search(text)
            if m and name not in allowed:
                errors.append('%s: %s (found %r)' % (name, why, m.group(0)))
        # Gurmukhi appears only inside registered non-scripture quotations, or as a
        # spelling variant that a registered quotation declares.
        for m in re.finditer(r'<span class="wvar" lang="pa">([^<]*)</span>', stripped):
            if m.group(1) not in VARIANTS:
                errors.append('%s: undeclared Gurmukhi variant %r' % (name, m.group(1)))
        stripped = re.sub(r'<span class="wvar" lang="pa">[^<]*</span>', ' ', stripped)
        if GURMUKHI.search(visible_text(stripped)):
            errors.append(name + ': Gurmukhi text outside a registered non-scripture quotation')
        ids = ID.findall(doc)
        if len(ids) != len(set(ids)):
            errors.append(name + ': duplicate element ids')
        for href in HREF.findall(doc):
            href = html.unescape(href)
            if href.startswith('https://'):
                continue
            if href.startswith(('http://', 'javascript:', 'data:', '//')):
                errors.append('%s: link not allowed: %s' % (name, href))
                continue
            path, _, frag = href.partition('#')
            target_name = path or name
            if '/' not in target_name and target_name in pages:
                if frag and frag not in generated_ids[target_name]:
                    errors.append('%s: missing anchor %s' % (name, href))
                continue
            target = (ROOM / target_name).resolve()
            try:
                target.relative_to(ROOT)
            except ValueError:
                errors.append('%s: link leaves the repository: %s' % (name, href))
                continue
            if not target.is_file():
                errors.append('%s: broken link %s' % (name, href))
                continue
            if frag:
                body = target.read_text(encoding='utf-8', errors='replace')
                if ('id="%s"' % frag) not in body:
                    errors.append('%s: missing anchor %s' % (name, href))
    return errors


# --------------------------------------------------------------------------- main

def build():
    lib = Library()
    lib.validate()
    VARIANTS.clear()
    VARIANTS.update(v for q in lib.quotes.values() for v in q.get('variants', []))
    pages = Renderer(lib).all_pages()
    errors = check_pages(pages)
    if errors:
        raise BuildError('\n'.join(errors))
    return pages


def manifest_pages():
    data = json.loads((ROOT / 'tools/learning-modules.json').read_text(encoding='utf-8'))
    w = data.get('wisdom') or {}
    return w


def main(argv=None):
    ap = argparse.ArgumentParser()
    ap.add_argument('--check', action='store_true')
    ap.add_argument('--pages', action='store_true')
    ap.add_argument('--blockers', action='store_true', help='print what is not yet cleared for release, as JSON')
    args = ap.parse_args(argv)
    if args.blockers:
        lib = Library()
        try:
            lib.validate()
        except BuildError as e:
            print('build-wisdom: refused\n' + str(e), file=sys.stderr)
            return 1
        print(json.dumps(lib.release_blockers(), indent=2, ensure_ascii=False))
        return 0
    try:
        pages = build()
    except BuildError as e:
        print('build-wisdom: refused\n' + str(e), file=sys.stderr)
        return 1
    names = sorted(n[:-5] for n in pages)
    if args.pages:
        print(json.dumps(names))
        return 0
    reg = manifest_pages()
    if reg and sorted(reg.get('pages', [])) != names:
        missing = sorted(set(names) - set(reg.get('pages', [])))
        extra = sorted(set(reg.get('pages', [])) - set(names))
        print('build-wisdom: tools/learning-modules.json wisdom.pages does not match the built pages; '
              'missing %s, extra %s' % (missing, extra), file=sys.stderr)
        return 1
    on_disk = {p.name for p in ROOM.glob('*.html')}
    if args.check:
        stale = [n for n, d in pages.items() if not (ROOM / n).is_file() or (ROOM / n).read_text(encoding='utf-8') != d]
        extra = sorted(on_disk - set(pages))
        if stale or extra:
            print('build-wisdom: stale %s, unexpected %s' % (stale, extra), file=sys.stderr)
            return 1
        print('build-wisdom: %d pages current' % len(pages))
        return 0
    for n in sorted(on_disk - set(pages)):
        (ROOM / n).unlink()
    for n, d in pages.items():
        (ROOM / n).write_text(d, encoding='utf-8')
    print('build-wisdom: wrote %d pages' % len(pages))
    return 0


if __name__ == '__main__':
    sys.exit(main())
