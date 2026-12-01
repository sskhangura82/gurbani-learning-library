#!/usr/bin/env python3
"""Build the Mind Library listening room from versioned narration scripts.

The voice in this room does not read pages. It reads narration scripts:
one file per piece under psychology/listening/scripts/, each with a version
number, its exact spoken lines, and a record of who approved those words.
The builder turns the scripts into pages and into a register
(spoken-scripts.js). The listening engine speaks only lines found in that
register, for the script and version a page names, and refuses anything else.

A script is not new writing. It must match its source idea word for word:
the idea page's one-line summary, its one-minute version and its three
check-yourself questions, cut into sentences.

The builder refuses to write pages when a promise would be broken:

  1. A script must match its source idea, word for word. If the idea
     changes, the script must be rewritten as a new version and reviewed.
  2. No number is spoken. A number belongs on the reading page, beside its
     source. A spoken line with a digit or a number token is refused.
  3. No Gurmukhi is spoken, and a script marked as containing scripture is
     refused. (The engine also refuses both at run time.)
  4. Every spoken line is one sentence, short enough for a phone's voice.
  5. Approval is honest: a draft names no approver; an approved script names
     who approved exactly these words and when, and the author cannot
     approve its own script.
  6. Every page a piece points to exists.

  python3 tools/build-mind-listening.py                  write pages and register
  python3 tools/build-mind-listening.py --check          fail if anything is stale
  python3 tools/build-mind-listening.py --dry-run        check and build in memory
  python3 tools/build-mind-listening.py --draft-scripts  write a version 1 draft for any idea without a script
  python3 tools/build-mind-listening.py --release-check  fail while any script is still a draft
"""
import argparse
import hashlib
import html
import importlib.util
import json
import re
import sys
from pathlib import Path

sys.dont_write_bytecode = True

TOOLS = Path(__file__).resolve().parent
ROOT = TOOLS.parent
ROOM = ROOT / 'psychology/listening'
OUT = 'psychology/listening/'
SCRIPTS = OUT + 'scripts/'
REGISTER = OUT + 'spoken-scripts.js'
IDEAS = 'psychology/ideas/'
SCRIPT_SCHEMA = 'glp.mind.listening.script.v1'
POLICY = ("default-src 'none'; script-src %s; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'none'; "
          "media-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-src 'none'")
CSP_PIECE = POLICY % "'self'"
CSP_SHELF = POLICY % "'none'"
MAX_LINE = 240
MAX_MINUTES = 5
SENTENCE = re.compile(r'(?<=[.!?])\s+')
GURMUKHI = re.compile('[\\u0a00-\\u0a7f]')
REFLECT = 'Where did this idea show up in your own week?'
COUNT = {1: 'one', 2: 'two', 3: 'three', 4: 'four', 5: 'five', 6: 'six', 7: 'seven', 8: 'eight'}
VOICE_LABEL = ('The voice is one of your device’s own built-in synthetic voices. This page uses only voices your browser reports as on-device, '
               'and the page itself sends nothing.')
FOOTER = ('Original educational pages · AI-assisted draft, not yet independently reviewed. For learning, not for diagnosis or treatment. '
          'No accounts, no tracking, no scoring, and nothing you open, type or answer is stored.')
NEIGHBOURS = ('psychology/room.css', 'psychology/index.html', 'psychology/learn/help.html', 'breathing.html',
              IDEAS + 'index.html', IDEAS + 'evidence.html', IDEAS + 'sources.html')


def load_ideas_builder():
    spec = importlib.util.spec_from_file_location('build_mind_ideas', TOOLS / 'build-mind-ideas.py')
    module = importlib.util.module_from_spec(spec)
    sys.path.insert(0, str(TOOLS))
    sys.modules['build_mind_ideas'] = module
    spec.loader.exec_module(module)
    return module


def require(ok, message):
    if not ok:
        raise ValueError(message)


def esc(value):
    return html.escape(str(value), quote=True)


def check_line(line, where):
    """One spoken line, or a refusal."""
    require(isinstance(line, str) and line == line.strip() and line, where + ' has an empty spoken line')
    require('{{' not in line and not re.search(r'\d', line), where + ' would speak a number. Numbers stay on the reading page, beside their source: ' + line)
    require(not GURMUKHI.search(line), where + ' would hand Gurmukhi to a synthetic voice: ' + line)
    require(line[-1] in '.!?', where + ' has a spoken line that is not a whole sentence: ' + line)
    require(len(line) <= MAX_LINE, where + ' has a spoken line longer than %d characters: %s' % (MAX_LINE, line))
    return line


def sentences(value, where):
    """Cut checked text into lines a voice can speak, or refuse."""
    return [check_line(part.strip(), where) for part in SENTENCE.split(value.strip())]


def sections_from_idea(idea):
    """What a script for this idea must say, word for word."""
    where = idea['id']
    out = [{'kind': 'say', 'heading': 'In one line', 'lines': sentences(idea['glance'], where + ' glance')},
           {'kind': 'say', 'heading': 'The one-minute version',
            'lines': [line for n, para in enumerate(idea['minute']) for line in sentences(para, '%s minute %d' % (where, n + 1))]},
           {'kind': 'reflect', 'prompt': REFLECT}]
    for n, check in enumerate(idea['checks']):
        out.append({'kind': 'check', 'question': sentences(check['q'], '%s check %d question' % (where, n + 1)),
                    'answer': sentences(check['a'], '%s check %d answer' % (where, n + 1))})
    return out


def spoken_lines(sections):
    """Every line the voice may say, in order. A line's place in this list is its number on the page."""
    out = []
    for section in sections:
        if section['kind'] == 'say':
            out += section['lines']
        elif section['kind'] == 'check':
            out += section['question'] + section['answer']
    return out


def lines_digest(lines):
    return hashlib.sha256('\n'.join(lines).encode()).hexdigest()


def draft_script(idea):
    sections = sections_from_idea(idea)
    return {'schema': SCRIPT_SCHEMA, 'id': idea['id'], 'version': 1, 'language': 'en', 'title': idea['title'],
            'source': {'kind': 'mind-idea', 'file': IDEAS + 'content/ideas.json', 'idea': idea['id'], 'fields': ['glance', 'minute', 'checks']},
            'containsScripture': False, 'linesSha256': lines_digest(spoken_lines(sections)),
            'approval': {'status': 'draft', 'approvedBy': None, 'approvedOn': None, 'approvedSha256': None,
                         'note': 'AI-assisted draft. Not independently reviewed.'},
            'sections': sections}


def script_text(script):
    return json.dumps(script, ensure_ascii=False, indent=2) + '\n'


class Piece:
    """One narration script, checked against its source idea."""

    def __init__(self, script, idea, number, total, digest):
        where = 'Script ' + idea['id']
        require(isinstance(script, dict) and script.get('schema') == SCRIPT_SCHEMA, where + ' is not a narration script')
        require(set(script) == {'schema', 'id', 'version', 'language', 'title', 'source', 'containsScripture', 'linesSha256', 'approval', 'sections'},
                where + ' has missing or unknown fields')
        require(script['id'] == idea['id'] and script['title'] == idea['title'], where + ' names a different idea or title')
        require(isinstance(script['version'], int) and not isinstance(script['version'], bool) and script['version'] >= 1, where + ' needs a whole version number')
        require(script['language'] == 'en', where + ' must be English')
        require(script['containsScripture'] is False, where + ' is marked as containing scripture. This room never gives scripture to a synthetic voice.')
        require(script['source'] == {'kind': 'mind-idea', 'file': IDEAS + 'content/ideas.json', 'idea': idea['id'], 'fields': ['glance', 'minute', 'checks']},
                where + ' must name its source idea')
        sections = script['sections']
        require(isinstance(sections, list) and sections, where + ' has no sections')
        for section in sections:
            require(isinstance(section, dict) and section.get('kind') in ('say', 'reflect', 'check'), where + ' has an unknown section')
            for key in {'say': ('lines',), 'check': ('question', 'answer'), 'reflect': ()}[section['kind']]:
                require(isinstance(section.get(key), list) and section[key], where + ' has a section with nothing to say')
                for line in section[key]:
                    check_line(line, where)
        self.spoken = spoken_lines(sections)
        require(len(self.spoken) == len(set(self.spoken)), where + ' would speak the same sentence twice')
        require(sections == sections_from_idea(idea),
                where + ' version %d no longer matches its source idea, word for word. Write the next version of the script and have it reviewed.' % script['version'])
        require(script['linesSha256'] == lines_digest(self.spoken), where + ' records a fingerprint that is not the fingerprint of its lines')
        approval = script['approval']
        require(isinstance(approval, dict) and set(approval) == {'status', 'approvedBy', 'approvedOn', 'approvedSha256', 'note'}, where + ' has a malformed approval record')
        require(approval['status'] in ('draft', 'approved'), where + ' approval status must be draft or approved')
        if approval['status'] == 'draft':
            require(approval['approvedBy'] is None and approval['approvedOn'] is None and approval['approvedSha256'] is None, where + ' is a draft, so it cannot name an approver')
        else:
            require(isinstance(approval['approvedBy'], str) and approval['approvedBy'].strip(), where + ' is marked approved but names no approver')
            require(not re.search('claude', approval['approvedBy'], re.I), where + ' cannot be approved by its own author')
            require(isinstance(approval['approvedOn'], str) and re.fullmatch(r'\d{4}-\d{2}-\d{2}', approval['approvedOn']), where + ' is marked approved but gives no date')
            require(approval['approvedSha256'] == script['linesSha256'], where + ' was approved for different words. Approval covers one exact set of lines.')
        self.id, self.title, self.glance = idea['id'], idea['title'], idea['glance']
        self.version, self.status, self.approval = script['version'], approval['status'], approval
        self.sections, self.number, self.total, self.digest = sections, number, total, digest
        self.pauses = sum(1 for s in sections if s['kind'] in ('reflect', 'check'))
        self.words = sum(len(line.split()) for line in self.spoken)
        seconds = self.words / 150 * 60 + self.pauses * 10
        self.minutes = max(1, round(seconds / 60))
        require(self.minutes <= MAX_MINUTES, where + ' is too long for one listening piece')

    def label(self):
        if self.status == 'approved':
            return 'Narration script version %d. Approved by %s on %s.' % (self.version, self.approval['approvedBy'], self.approval['approvedOn'])
        return 'Narration script version %d. Draft, not yet reviewed or approved.' % self.version


def shell(title, description, csp, body, scripts):
    return ('<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
            '<meta http-equiv="Content-Security-Policy" content="%s"><meta name="referrer" content="no-referrer"><meta name="color-scheme" content="dark light">'
            '<meta name="description" content="%s"><title>%s · ਮਨ · The Mind</title><link rel="stylesheet" href="../room.css"><link rel="stylesheet" href="listening.css"></head>'
            '<body class="ls-page"><a class="skip" href="#main">Skip to the page</a><header class="topbar"><div class="shell">'
            '<a class="brand" href="../index.html">ਮਨ · The Mind<small>Mind Library</small></a><nav class="top-actions" aria-label="Listen or read">'
            '<a href="index.html">Listen</a><a href="../ideas/index.html">Read</a></nav></div></header>%s'
            '<footer class="footer"><div class="shell"><nav aria-label="Library references"><a href="../ideas/evidence.html">Evidence and scoreboard</a>'
            '<a href="../ideas/sources.html">Sources</a><a href="../learn/help.html">Finding help</a></nav><p>%s</p></div></footer>%s</body></html>\n'
            % (csp, esc(description), esc(title), body, esc(FOOTER), ''.join('<script src="%s" defer></script>' % name for name in scripts)))


def piece_page(piece, after):
    counter = iter(range(len(piece.spoken)))

    def line(text, extra=''):
        # Plain text, so a screen reader reads the page as ordinary paragraphs.
        return '<p class="ls-line%s" data-step="say" data-line="%d">%s</p>' % (extra, next(counter), esc(text))

    stage = ('<section class="ls-stage" aria-label="Voice"><div class="ls-light" id="ls-light" aria-hidden="true"></div>'
             '<button type="button" class="ls-btn" id="ls-toggle">Listen</button>'
             '<div class="ls-controls"><div class="ls-field"><label for="ls-voice">Voice</label><select id="ls-voice"><option value="">Looking for an on-device voice</option></select></div>'
             '<div><div class="ls-legend" id="ls-speed-label">Speed</div><div class="ls-speeds" role="group" aria-labelledby="ls-speed-label">'
             '<button type="button" class="ls-chip" id="ls-speed-slow" data-rate="0.85" aria-pressed="false">Slow</button>'
             '<button type="button" class="ls-chip" id="ls-speed-normal" data-rate="1" aria-pressed="true">Normal</button>'
             '<button type="button" class="ls-chip" id="ls-speed-brisk" data-rate="1.15" aria-pressed="false">Brisk</button></div></div></div>'
             '<label class="ls-option" for="ls-light-on"><input type="checkbox" id="ls-light-on" checked> Show the light</label>'
             '<p class="ls-voice-label">%s</p><p class="ls-voice-label">%s</p>'
             '<p class="ls-voice-label">Using a screen reader? You do not need Listen. This page reads as ordinary text.</p>'
             '<p class="ls-needs-script">Listening needs scripts to be allowed for this page. The words below can still be read.</p>'
             '<p class="ls-note" id="ls-note" role="status" hidden></p></section>' % (esc(VOICE_LABEL), esc(piece.label())))
    body, check_number = '', 0
    for section in piece.sections:
        if section['kind'] == 'say':
            body += '<h2>%s</h2>%s' % (esc(section['heading']), ''.join(line(text) for text in section['lines']))
        elif section['kind'] == 'reflect':
            body += ('<div class="ls-card" data-step="wait"><h3>Pause and reflect</h3><p class="ls-ask"><label for="ls-reflection">%s</label></p>'
                     '<textarea id="ls-reflection" autocomplete="off"></textarea><p class="ls-small">This stays on your screen. It is not saved or sent anywhere.</p>'
                     '<button type="button" class="ls-btn" data-continue>Continue listening</button></div>' % esc(section['prompt']))
        else:
            check_number += 1
            if check_number == 1:
                body += '<h2>Check yourself</h2>'
            body += ''.join(line(text, ' ls-q') for text in section['question'])
            body += ('<div class="ls-card" data-step="wait"><p>Think of your answer first.</p>'
                     '<button type="button" class="ls-btn ls-ghost" data-continue>Hear the answer</button></div>'
                     '<details class="ls-answer"><summary>Answer %s</summary>%s</details>' % (COUNT[check_number], ''.join(line(text) for text in section['answer'])))
    pager = '<nav class="ls-pager" aria-label="Where next">'
    pager += '<span><small>Read it</small><a href="../ideas/%s.html">The full page, with its picture and evidence</a></span>' % esc(piece.id)
    if after:
        pager += '<span><small>Next piece</small><a href="%s.html">%s</a></span>' % (esc(after.id), esc(after.title))
    else:
        pager += '<span><small>Finished</small><a href="index.html">All eight pieces</a></span>'
    pager += '</nav>'
    check = ('<details class="ls-check" id="ls-check"><summary>What this device’s voice can do</summary>'
             '<p class="ls-small">A web page only gets the voices a device chooses to share with it. This page uses only the ones reported as on-device.</p><dl>'
             '<dt>Speech available</dt><dd id="ls-c-speech">Not checked</dd><dt>On-device English voices</dt><dd id="ls-c-en">Not checked</dd>'
             '<dt>Online English voices, never used</dt><dd id="ls-c-remote">Not checked</dd><dt>Punjabi voice</dt><dd id="ls-c-pa">Not checked</dd>'
             '<dt>Hindi voice</dt><dd id="ls-c-hi">Not checked</dd><dt>Voice actually started</dt><dd id="ls-c-heard">Not checked</dd></dl></details>')
    main = ('<main class="shell ls-main" id="main" data-script="%s" data-script-version="%d"><header class="ls-head"><p class="eyebrow"><a href="index.html">Listening room</a> · Piece %d of %d</p>'
            '<h1>%s</h1><p class="ls-sub">About %s %s, with pauses for you. The same words as the reading page.</p></header>%s'
            '<section class="ls-piece" aria-label="The piece">%s</section>%s%s</main>'
            % (esc(piece.id), piece.version, piece.number, piece.total, esc(piece.title), COUNT[piece.minutes], 'minute' if piece.minutes == 1 else 'minutes', stage, body, pager, check))
    bar = ('<div class="ls-bar"><div class="ls-bar-in"><button type="button" class="ls-btn ls-ghost" id="ls-prev" aria-label="Back one sentence">Back</button>'
           '<button type="button" class="ls-btn" id="ls-toggle-bar">Listen</button>'
           '<button type="button" class="ls-btn ls-ghost" id="ls-next" aria-label="Skip one sentence">Skip</button>'
           '<span class="ls-status" id="ls-status" role="status">Ready</span></div></div>')
    return shell(piece.title + ' · Listening room', piece.title + ' · Mind Library listening room: a versioned narration script, spoken by your device.',
                 CSP_PIECE, main + bar, ('spoken-scripts.js', 'listening.js'))


def shelf_page(pieces, topic):
    items = ''.join('<li><a href="%s.html"><strong>%s</strong><span>%s</span><small>About %s %s · %d sentences</small></a></li>'
                    % (esc(p.id), esc(p.title), esc(p.glance), COUNT[p.minutes], 'minute' if p.minutes == 1 else 'minutes', len(p.spoken)) for p in pieces)
    rules = ''.join('<li>%s</li>' % esc(text) for text in (
        'A light, not a face. Nothing here looks like a person, and the light can be switched off.',
        'The voice is one of your device’s own synthetic voices. Only voices the browser reports as on-device are used.',
        'The voice reads from a narration script with a version number, not from whatever is on a page. Anything that is not in the script is refused.',
        'A script says only what the reading page says. Numbers stay on the reading page, beside their sources.',
        'It never reads scripture. A line of Gurbani is shown in silence.',
        'Nothing you type or tap is stored.'))
    main = ('<main class="shell ls-main" id="main"><header class="ls-head"><p class="eyebrow">Mind Library</p><h1>Listening room</h1>'
            '<p class="ls-sub">%s, in %s short pieces. Open one and tap Listen. The sentence you are hearing is marked, and the voice stops now and then to ask you something.</p></header>'
            '<ul class="ls-shelf">%s</ul><h2>How this room behaves</h2><ul class="ls-rules">%s</ul>'
            '<nav class="ls-pager" aria-label="Other rooms"><span><small>Read instead</small><a href="../ideas/index.html">All eight ideas, with pictures and evidence</a></span>'
            '<span><small>Breathe</small><a href="../../breathing.html">The breathing room</a></span></nav></main>'
            % (esc(topic), COUNT[len(pieces)], items, rules))
    return shell('Listening room', 'Mind Library listening room: short pieces read aloud by your device, with the spoken sentence marked.', CSP_SHELF, main, ())


def register_source(pieces):
    """The only place the engine takes spoken words from."""
    data = {p.id: {'version': p.version, 'status': p.status, 'lines': p.spoken} for p in pieces}
    return ('/* Generated by tools/build-mind-listening.py from psychology/listening/scripts/. Do not edit by hand.\n'
            '   The listening engine speaks only lines found here, for the script and version a page names. */\n'
            "(function () {\n  'use strict';\n  var scripts = %s;\n"
            '  Object.keys(scripts).forEach(function (id) { Object.freeze(scripts[id].lines); Object.freeze(scripts[id]); });\n'
            '  window.GLP_SPOKEN_SCRIPTS = Object.freeze(scripts);\n}());\n' % json.dumps(data, ensure_ascii=False, indent=1, sort_keys=True))


def build(content: Path, scripts: Path):
    ideas_builder = load_ideas_builder()
    lib = ideas_builder.Library(content)
    for name in NEIGHBOURS:
        require((ROOT / name).is_file(), 'A page the listening room points to is missing: ' + name)
    total = len(lib.idea_list)
    require(total == 8, 'The shelf page says eight pieces; the content has %d' % total)
    expected = {idea['id'] + '.json' for idea in lib.idea_list}
    found = {p.name for p in scripts.iterdir()} if scripts.is_dir() else set()
    require(found == expected, 'The scripts folder must hold exactly one script for each idea. Missing: %s. Unexpected: %s'
            % (', '.join(sorted(expected - found)) or 'none', ', '.join(sorted(found - expected)) or 'none'))
    pieces = []
    for n, idea in enumerate(lib.idea_list, 1):
        raw = (scripts / (idea['id'] + '.json')).read_bytes()
        try:
            script = json.loads(raw)
        except ValueError:
            raise ValueError('Script %s is not valid JSON' % idea['id'])
        require(raw.decode() == script_text(script), 'Script %s is not in the canonical layout this builder writes' % idea['id'])
        pieces.append(Piece(script, idea, n, total, hashlib.sha256(raw).hexdigest()))
    for piece in pieces:
        require((ROOT / IDEAS / (piece.id + '.html')).is_file(), 'The reading page for a piece is missing: ' + piece.id)
    out = {OUT + 'index.html': shelf_page(pieces, lib.hub['title']).encode()}
    for n, piece in enumerate(pieces):
        out[OUT + piece.id + '.html'] = piece_page(piece, pieces[n + 1] if n + 1 < total else None).encode()
    pages = sorted(out)
    out[REGISTER] = register_source(pieces).encode()
    digest = lambda name: hashlib.sha256((ROOM / name).read_bytes()).hexdigest()
    catalog = {
        'schema': 'glp.mind.listening.catalog.v2', 'language': 'en', 'editorialStatus': lib.ideas['editorialStatus'],
        'voice': 'One of the listener’s own device voices (synthetic), chosen only from voices the browser reports as on-device. No recorded or generated audio is shipped.',
        'ideasContentSha256': lib.input_hash, 'engineSha256': digest('listening.js'), 'styleSha256': digest('listening.css'),
        'registerSha256': hashlib.sha256(out[REGISTER]).hexdigest(),
        'pages': pages,
        'pieces': [{'id': p.id, 'order': p.number, 'title': p.title, 'script': SCRIPTS + p.id + '.json', 'scriptVersion': p.version, 'scriptSha256': p.digest,
                    'scriptStatus': p.status, 'approvedBy': p.approval['approvedBy'], 'approvedOn': p.approval['approvedOn'],
                    'spokenSentences': len(p.spoken), 'spokenWords': p.words, 'pauses': p.pauses,
                    'aboutMinutes': p.minutes, 'readingPage': IDEAS + p.id + '.html', 'independentlyReviewed': p.status == 'approved'} for p in pieces],
    }
    out[OUT + 'catalog.json'] = (json.dumps(catalog, ensure_ascii=False, indent=2) + '\n').encode()
    return out, catalog


def draft_scripts(content: Path, scripts: Path):
    lib = load_ideas_builder().Library(content)
    scripts.mkdir(parents=True, exist_ok=True)
    written = []
    for idea in lib.idea_list:
        target = scripts / (idea['id'] + '.json')
        if not target.exists():
            target.write_text(script_text(draft_script(idea)), encoding='utf-8')
            written.append(idea['id'])
    print(json.dumps({'status': 'PASS', 'mode': 'draft-scripts', 'written': written}))


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('--check', action='store_true', help='fail if a generated file differs from what is on disk')
    parser.add_argument('--content', default=str(ROOT / IDEAS / 'content'), help='idea content folder (tests point this at a changed copy)')
    parser.add_argument('--scripts', default=str(ROOT / SCRIPTS), help='narration scripts folder (tests point this at a changed copy)')
    parser.add_argument('--dry-run', action='store_true', help='check the scripts and build in memory; write nothing')
    parser.add_argument('--draft-scripts', action='store_true', help='write a version 1 draft script for any idea that has none; never overwrites')
    parser.add_argument('--release-check', action='store_true', help='fail while any narration script is still a draft')
    args = parser.parse_args()
    if args.draft_scripts:
        draft_scripts(Path(args.content), Path(args.scripts))
        return
    outputs, catalog = build(Path(args.content), Path(args.scripts))
    if args.release_check:
        drafts = [p['id'] for p in catalog['pieces'] if p['scriptStatus'] != 'approved']
        require(not drafts, 'Not releasable. These narration scripts are still drafts: ' + ', '.join(drafts))
    stale = []
    if not args.dry_run and not args.release_check:
        for name, data in outputs.items():
            target = ROOT / name
            if args.check:
                if not target.is_file() or target.read_bytes() != data:
                    stale.append(name)
            else:
                target.parent.mkdir(parents=True, exist_ok=True)
                target.write_bytes(data)
    require(not stale, 'Stale listening files: ' + ', '.join(stale))
    mode = 'release-check' if args.release_check else 'dry-run' if args.dry_run else 'check' if args.check else 'write'
    print(json.dumps({'status': 'PASS', 'mode': mode, 'pages': len(catalog['pages']), 'pieces': len(catalog['pieces']),
                      'drafts': sum(1 for p in catalog['pieces'] if p['scriptStatus'] != 'approved'),
                      'spokenSentences': sum(p['spokenSentences'] for p in catalog['pieces']), 'spokenWords': sum(p['spokenWords'] for p in catalog['pieces'])}))


if __name__ == '__main__':
    try:
        main()
    except ValueError as error:
        print(json.dumps({'status': 'FAIL', 'reason': str(error)}))
        sys.exit(1)
