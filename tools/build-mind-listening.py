#!/usr/bin/env python3
"""Build the Mind Library listening room from the checked idea content.

A listening piece is not new writing. It is the idea page's own one-line
summary, its one-minute version and its three check-yourself questions, cut
into sentences so a device's built-in voice can read them one at a time while
the page lights the sentence being spoken.

The builder refuses to write pages when a promise would be broken:

  1. Spoken text comes only from the idea content that the idea builder has
     already checked. Nothing is written here that could be spoken.
  2. No number is spoken. A number belongs on the reading page, beside its
     source. A spoken line with a digit or a number token is refused.
  3. No Gurmukhi is spoken. (The engine also refuses it at run time.)
  4. Every spoken line is one sentence, short enough for a phone's voice.
  5. Every page a piece points to exists.

  python3 tools/build-mind-listening.py            write the pages
  python3 tools/build-mind-listening.py --check    fail if a page is stale
  python3 tools/build-mind-listening.py --dry-run  check and build in memory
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
IDEAS = 'psychology/ideas/'
POLICY = ("default-src 'none'; script-src %s; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'none'; "
          "media-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-src 'none'")
CSP_PIECE = POLICY % "'self'"
CSP_SHELF = POLICY % "'none'"
MAX_LINE = 240
SENTENCE = re.compile(r'(?<=[.!?])\s+')
GURMUKHI = re.compile('[\u0a00-\u0a7f]')
REFLECT = 'Where did this idea show up in your own week?'
COUNT = {1: 'one', 2: 'two', 3: 'three', 4: 'four', 5: 'five', 6: 'six', 7: 'seven', 8: 'eight'}
MAX_MINUTES = 5
VOICE_LABEL = 'The voice is your device’s built-in synthetic voice. Nothing is sent anywhere.'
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


def sentences(value, where):
    """Cut checked text into lines a voice can speak, or refuse."""
    out = []
    for part in SENTENCE.split(value.strip()):
        line = part.strip()
        require(line, where + ' has an empty sentence')
        require('{{' not in line and not re.search(r'\d', line), where + ' would speak a number. Numbers stay on the reading page, beside their source: ' + line)
        require(not GURMUKHI.search(line), where + ' would hand Gurmukhi to a synthetic voice: ' + line)
        require(line[-1] in '.!?', where + ' has a spoken line that is not a whole sentence: ' + line)
        require(len(line) <= MAX_LINE, where + ' has a spoken line longer than %d characters: %s' % (MAX_LINE, line))
        out.append(line)
    return out


class Piece:
    """One idea, as a listener meets it."""

    def __init__(self, idea, number, total):
        where = idea['id']
        self.id, self.title, self.glance = idea['id'], idea['title'], idea['glance']
        self.number, self.total = number, total
        self.one_line = sentences(idea['glance'], where + ' glance')
        self.minute = [line for n, para in enumerate(idea['minute']) for line in sentences(para, '%s minute %d' % (where, n + 1))]
        self.checks = [(sentences(c['q'], '%s check %d question' % (where, n + 1)), sentences(c['a'], '%s check %d answer' % (where, n + 1)))
                       for n, c in enumerate(idea['checks'])]
        self.spoken = self.one_line + self.minute + [line for q, a in self.checks for line in q + a]
        require(len(self.spoken) == len(set(self.spoken)), where + ' would speak the same sentence twice')
        self.pauses = 1 + len(self.checks)
        self.words = sum(len(line.split()) for line in self.spoken)
        seconds = self.words / 150 * 60 + self.pauses * 10
        self.minutes = max(1, round(seconds / 60))
        require(self.minutes <= MAX_MINUTES, where + ' is too long for one listening piece')


def line(text, extra=''):
    return '<button type="button" class="ls-line%s" data-step="say">%s</button>' % (extra, esc(text))


def shell(title, description, csp, body, script):
    return ('<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
            '<meta http-equiv="Content-Security-Policy" content="%s"><meta name="referrer" content="no-referrer"><meta name="color-scheme" content="dark light">'
            '<meta name="description" content="%s"><title>%s · ਮਨ · The Mind</title><link rel="stylesheet" href="../room.css"><link rel="stylesheet" href="listening.css"></head>'
            '<body class="ls-page"><a class="skip" href="#main">Skip to the page</a><header class="topbar"><div class="shell">'
            '<a class="brand" href="../index.html">ਮਨ · The Mind<small>Mind Library</small></a><nav class="top-actions" aria-label="Listen or read">'
            '<a href="index.html">Listen</a><a href="../ideas/index.html">Read</a></nav></div></header>%s'
            '<footer class="footer"><div class="shell"><nav aria-label="Library references"><a href="../ideas/evidence.html">Evidence and scoreboard</a>'
            '<a href="../ideas/sources.html">Sources</a><a href="../learn/help.html">Finding help</a></nav><p>%s</p></div></footer>%s</body></html>\n'
            % (csp, esc(description), esc(title), body, esc(FOOTER), '<script src="listening.js" defer></script>' if script else ''))


def piece_page(piece, before, after):
    stage = ('<section class="ls-stage" aria-label="Voice"><div class="ls-light" id="ls-light" aria-hidden="true"></div>'
             '<button type="button" class="ls-btn" id="ls-toggle">Listen</button>'
             '<div class="ls-controls"><div class="ls-field"><label for="ls-voice">Voice</label><select id="ls-voice"><option value="">Device default</option></select></div>'
             '<div><div class="ls-legend" id="ls-speed-label">Speed</div><div class="ls-speeds" role="group" aria-labelledby="ls-speed-label">'
             '<button type="button" class="ls-chip" id="ls-speed-slow" data-rate="0.85" aria-pressed="false">Slow</button>'
             '<button type="button" class="ls-chip" id="ls-speed-normal" data-rate="1" aria-pressed="true">Normal</button>'
             '<button type="button" class="ls-chip" id="ls-speed-brisk" data-rate="1.15" aria-pressed="false">Brisk</button></div></div></div>'
             '<p class="ls-voice-label">%s</p><p class="ls-needs-script">Listening needs scripts to be allowed for this page. The words below can still be read.</p>'
             '<p class="ls-note" id="ls-note" role="status" hidden></p></section>' % esc(VOICE_LABEL))
    body = '<h2>In one line</h2>' + ''.join(line(text) for text in piece.one_line)
    body += '<h2>The one-minute version</h2>' + ''.join(line(text) for text in piece.minute)
    body += ('<div class="ls-card" data-step="wait"><h3>Pause and reflect</h3><p class="ls-ask"><label for="ls-reflection">%s</label></p>'
             '<textarea id="ls-reflection" autocomplete="off"></textarea><p class="ls-small">This stays on your screen. It is not saved or sent anywhere.</p>'
             '<button type="button" class="ls-btn" data-continue>Continue listening</button></div>' % esc(REFLECT))
    body += '<h2>Check yourself</h2>'
    for n, (question, answer) in enumerate(piece.checks, 1):
        body += ''.join(line(text, ' ls-q') for text in question)
        body += ('<div class="ls-card" data-step="wait"><p>Think of your answer first.</p>'
                 '<button type="button" class="ls-btn ls-ghost" data-continue>Hear the answer</button></div>'
                 '<details class="ls-answer"><summary>Answer %s</summary>%s</details>' % (COUNT[n], ''.join(line(text) for text in answer)))
    pager = '<nav class="ls-pager" aria-label="Where next">'
    pager += '<span><small>Read it</small><a href="../ideas/%s.html">The full page, with its picture and evidence</a></span>' % esc(piece.id)
    if after:
        pager += '<span><small>Next piece</small><a href="%s.html">%s</a></span>' % (esc(after.id), esc(after.title))
    else:
        pager += '<span><small>Finished</small><a href="index.html">All eight pieces</a></span>'
    pager += '</nav>'
    check = ('<details class="ls-check" id="ls-check"><summary>What this device’s voice can do</summary>'
             '<p class="ls-small">A web page only gets the voices a device chooses to share with it.</p><dl>'
             '<dt>Speech available</dt><dd id="ls-c-speech">Not checked</dd><dt>Voices shared</dt><dd id="ls-c-count">Not checked</dd>'
             '<dt>English voices</dt><dd id="ls-c-en">Not checked</dd><dt>Punjabi voice</dt><dd id="ls-c-pa">Not checked</dd>'
             '<dt>Hindi voice</dt><dd id="ls-c-hi">Not checked</dd><dt>Voice actually started</dt><dd id="ls-c-heard">Not checked</dd></dl></details>')
    main = ('<main class="shell ls-main" id="main"><header class="ls-head"><p class="eyebrow"><a href="index.html">Listening room</a> · Piece %d of %d</p>'
            '<h1>%s</h1><p class="ls-sub">About %s %s, with pauses for you. The same words as the reading page.</p></header>%s'
            '<section class="ls-piece" aria-label="The piece">%s</section>%s%s</main>'
            % (piece.number, piece.total, esc(piece.title), COUNT[piece.minutes], 'minute' if piece.minutes == 1 else 'minutes', stage, body, pager, check))
    bar = ('<div class="ls-bar"><div class="ls-bar-in"><button type="button" class="ls-btn ls-ghost" id="ls-prev" aria-label="Back one sentence">Back</button>'
           '<button type="button" class="ls-btn" id="ls-toggle-bar">Listen</button>'
           '<button type="button" class="ls-btn ls-ghost" id="ls-next" aria-label="Skip one sentence">Skip</button>'
           '<span class="ls-status" id="ls-status" role="status">Ready</span></div></div>')
    return shell(piece.title + ' · Listening room', piece.title + ' · Mind Library listening room: the reading page’s own words, spoken by your device.', CSP_PIECE, main + bar, True)


def shelf_page(pieces, topic):
    items = ''.join('<li><a href="%s.html"><strong>%s</strong><span>%s</span><small>About %s %s · %d sentences</small></a></li>'
                    % (esc(p.id), esc(p.title), esc(p.glance), COUNT[p.minutes], 'minute' if p.minutes == 1 else 'minutes', len(p.spoken)) for p in pieces)
    rules = ''.join('<li>%s</li>' % esc(text) for text in (
        'A light, not a face. Nothing here looks like a person.',
        'The voice is your device’s own built-in synthetic voice. Nothing is sent to a voice service.',
        'It says only what the reading page says. Numbers stay on the reading page, beside their sources.',
        'It never reads scripture. If a line of Gurbani ever appears on a page, the voice stays silent and the line is shown.',
        'Nothing you type or tap is stored.'))
    main = ('<main class="shell ls-main" id="main"><header class="ls-head"><p class="eyebrow">Mind Library</p><h1>Listening room</h1>'
            '<p class="ls-sub">%s, in %s short pieces. Open one and tap Listen. The sentence you are hearing is lit, and the voice stops now and then to ask you something.</p></header>'
            '<ul class="ls-shelf">%s</ul><h2>How this room behaves</h2><ul class="ls-rules">%s</ul>'
            '<nav class="ls-pager" aria-label="Other rooms"><span><small>Read instead</small><a href="../ideas/index.html">All eight ideas, with pictures and evidence</a></span>'
            '<span><small>Breathe</small><a href="../../breathing.html">The breathing room</a></span></nav></main>'
            % (esc(topic), COUNT[len(pieces)], items, rules))
    return shell('Listening room', 'Mind Library listening room: short pieces read aloud by your device, with the spoken sentence lit.', CSP_SHELF, main, False)


def build(content: Path):
    ideas_builder = load_ideas_builder()
    lib = ideas_builder.Library(content)
    for name in NEIGHBOURS:
        require((ROOT / name).is_file(), 'A page the listening room points to is missing: ' + name)
    total = len(lib.idea_list)
    require(total == 8, 'The shelf page says eight pieces; the content has %d' % total)
    pieces = [Piece(idea, n, total) for n, idea in enumerate(lib.idea_list, 1)]
    for piece in pieces:
        require((ROOT / IDEAS / (piece.id + '.html')).is_file(), 'The reading page for a piece is missing: ' + piece.id)
    out = {OUT + 'index.html': shelf_page(pieces, lib.hub['title']).encode()}
    for n, piece in enumerate(pieces):
        out[OUT + piece.id + '.html'] = piece_page(piece, pieces[n - 1] if n else None, pieces[n + 1] if n + 1 < total else None).encode()
    digest = lambda name: hashlib.sha256((ROOM / name).read_bytes()).hexdigest()
    catalog = {
        'schema': 'glp.mind.listening.catalog.v1', 'language': 'en', 'editorialStatus': lib.ideas['editorialStatus'],
        'voice': 'The listener’s own device voice (synthetic). No recorded or generated audio is shipped.',
        'ideasContentSha256': lib.input_hash, 'engineSha256': digest('listening.js'), 'styleSha256': digest('listening.css'),
        'pages': sorted(out),
        'pieces': [{'id': p.id, 'order': p.number, 'title': p.title, 'spokenSentences': len(p.spoken), 'spokenWords': p.words, 'pauses': p.pauses,
                    'aboutMinutes': p.minutes, 'readingPage': IDEAS + p.id + '.html', 'independentlyReviewed': False} for p in pieces],
    }
    out[OUT + 'catalog.json'] = (json.dumps(catalog, ensure_ascii=False, indent=2) + '\n').encode()
    return out, catalog


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('--check', action='store_true', help='fail if a generated page differs from what is on disk')
    parser.add_argument('--content', default=str(ROOT / IDEAS / 'content'), help='idea content folder (tests point this at a changed copy)')
    parser.add_argument('--dry-run', action='store_true', help='check the content and build in memory; write nothing')
    args = parser.parse_args()
    outputs, catalog = build(Path(args.content))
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
    require(not stale, 'Stale listening pages: ' + ', '.join(stale))
    print(json.dumps({'status': 'PASS', 'mode': 'dry-run' if args.dry_run else 'check' if args.check else 'write', 'pages': len(catalog['pages']),
                      'pieces': len(catalog['pieces']), 'spokenSentences': sum(p['spokenSentences'] for p in catalog['pieces']),
                      'spokenWords': sum(p['spokenWords'] for p in catalog['pieces'])}))


if __name__ == '__main__':
    try:
        main()
    except ValueError as error:
        print(json.dumps({'status': 'FAIL', 'reason': str(error)}))
        sys.exit(1)
