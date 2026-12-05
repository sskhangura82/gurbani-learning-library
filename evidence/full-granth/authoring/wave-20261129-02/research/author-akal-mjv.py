"""Original bilingual closing-group prose. Initial assembly; refuses overwrite."""
import copy
import hashlib
import json
import subprocess
import tempfile
from pathlib import Path

BASE = Path(__file__).resolve().parents[1]
OUT = BASE / 'drafts/dasam/MJV.json'
INSPECTED = '2026-11-29T23:24:25.000Z'
HURL = 'https://gurmatveechar.com/books/Steeks_and_Teekas/Akal.Ustat.Darshan.by.Giani.Harbans.Singh.(GurmatVeechar.com).pdf'
SURL = 'https://gurmatveechar.com/books/Steeks_and_Teekas/Akal.Ustat.Steek.by.Sardara.Singh.(GurmatVeechar.com).pdf'
HSHA = '8e67085d8a0fde79e5e86fd447e2b4fd94eb244dc1636e747478112a397b1aef'
SSHA = '838ba9136d53f47b90f95984e465c015cf791a829097bd8f1f2ee0c556a9edfa'

def pair(en, pa):
    return {'en': en, 'pa': pa}

def para(en, pa, lines, refs):
    return {'text': pair(en, pa), 'lineIds': lines, 'sourceIds': ['original'] + refs}

def build():
    with tempfile.TemporaryDirectory(prefix='glp-mjv-input-') as temp:
        template = Path(temp) / 'MJV.json'
        subprocess.run(['node', 'tools/full-granth-lesson-intake.mjs', 'template', 'dasam', 'MJV', str(template)], cwd=BASE.parents[3], check=True, capture_output=True)
        d = json.loads(template.read_text())
    frozen = copy.deepcopy({k: d[k] for k in ['identity', 'original', 'review', 'rights']})
    d['title'] = pair('Akal Ustat: the final Padhari stanzas and closing lines', 'ਅਕਾਲ ਉਸਤਤ: ਅੰਤਲੇ ਪਾਧੜੀ ਛੰਦ ਅਤੇ ਸਮਾਪਤੀ ਦੀਆਂ ਪੰਕਤੀਆਂ')
    d['author']['name'] = 'ChatGPT — original source-grounded bilingual draft; independent and qualified reviews pending'
    for n in range(237, 241):
        d['sources'].append({'id': f'h-{n}', 'kind': 'COMMENTARY',
            'label': 'Giani Harbans Singh — Akal Ustat Darshan', 'url': HURL,
            'locator': f'Complete PDF page {n}, printed page {n-5}, visually read including verse, pad arth, running arth and any footnotes. MJV: heading and first row of 267 on PDF 237; remaining 267, all 268 and beginning of 269 on 238; continuation of 269, all 270 and beginning of 271 on 239; continuation of 271, unnumbered closing pair and colophon on 240. The footnote on 240 reports an SGPC edition omission; that third edition was not independently inspected. PDF SHA-256 {HSHA}.',
            'inspection': 'AUTHOR_REPORTS_INSPECTED', 'inspectedAt': INSPECTED})
    for n, printed in [(53, '98–99'), (54, '100')]:
        d['sources'].append({'id': f's-{n}', 'kind': 'COMMENTARY',
            'label': 'Sardara Singh — Akal Ustat Steek', 'url': SURL,
            'locator': f'Complete PDF spread {n}, printed page(s) {printed}, visually read including verse, padarth and running arth. MJV: heading, 267–268 and beginning of 269 on spread 53; continuation of 269, 270–271 and closing pair on spread 54. Spread 54 numbers the closing pair 272 and does not print the pinned colophon. These are witnessed differences, not proposed changes to the pinned original. PDF SHA-256 {SSHA}.',
            'inspection': 'AUTHOR_REPORTS_INSPECTED', 'inspectedAt': INSPECTED})
    rows = [r['id'] for r in d['original']['lines']]
    def sec(sid, en, pa, start, stop):
        s = {'id': sid, 'title': pair(en, pa), 'lineIds': rows[start-1:stop], 'simple': [], 'detailed': [], 'deep': []}
        d['sections'].append(s)
        return s
    def add(s, depth, en, pa, refs, span=None):
        lines = s['lineIds'] if span is None else rows[span[0]-1:span[1]]
        s[depth].append(para(en, pa, lines, refs))

    s = sec('heading', 'By Your grace: Padhari metre', 'ਤੇਰੀ ਕਿਰਪਾ ਨਾਲ: ਪਾਧੜੀ ਛੰਦ', 1, 1)
    add(s, 'simple',
        'The invocation places the praise under Divine grace. Padhari names the verse form that follows.',
        'ਮੰਗਲ ਦੇ ਬੋਲ ਉਸਤਤ ਨੂੰ ਪ੍ਰਭੂ ਦੀ ਕਿਰਪਾ ਨਾਲ ਜੋੜਦੇ ਹਨ। ਪਾਧੜੀ ਅੱਗੇ ਆਉਂਦੇ ਛੰਦ-ਰੂਪ ਦਾ ਨਾਂ ਹੈ।', ['h-237', 's-53'])
    add(s, 'detailed',
        'The heading joins an address to the Divine with a metrical name. In the pinned text, five numbered four-line stanzas follow, beginning with the One who does not perish and moving through forests, flowers and the praise of sky and earth. A further two-line ending and a closing notice complete the group.',
        'ਸਿਰਲੇਖ ਪ੍ਰਭੂ ਨੂੰ ਸੰਬੋਧਨ ਨਾਲ ਛੰਦ ਦਾ ਨਾਂ ਜੋੜਦਾ ਹੈ। ਇੱਥੇ ਸੰਭਾਲੇ ਮੂਲ ਪਾਠ ਵਿੱਚ ਅੱਗੇ ਚਾਰ-ਚਾਰ ਪੰਕਤੀਆਂ ਦੇ ਪੰਜ ਅੰਕਿਤ ਛੰਦ ਹਨ। ਉਹ ਅਵਿਨਾਸ਼ੀ ਇੱਕ ਤੋਂ ਸ਼ੁਰੂ ਹੋ ਕੇ ਵਣਾਂ, ਫੁੱਲਾਂ ਅਤੇ ਅਕਾਸ਼-ਧਰਤੀ ਦੀ ਉਸਤਤ ਤੱਕ ਜਾਂਦੇ ਹਨ। ਹੋਰ ਦੋ ਅੰਤਲੀਆਂ ਪੰਕਤੀਆਂ ਅਤੇ ਸਮਾਪਤੀ ਦਾ ਬੋਲ ਇਸ ਸਮੂਹ ਨੂੰ ਪੂਰਾ ਕਰਦੇ ਹਨ।', ['h-237', 's-53'])
    add(s, 'deep',
        'Harbans Singh’s PDF 237 and Sardara Singh’s spread 53 place this heading after the preceding declaration that Divine praise cannot be exhausted. Read in that setting, the renewed invocation marks a further act of praise even as the composition approaches its ending. This is a literary observation about the sequence, not a claim that a closing marker can measure the extent of the Divine.',
        'ਹਰਬੰਸ ਸਿੰਘ ਦੇ PDF 237 ਅਤੇ ਸਰਦਾਰਾ ਸਿੰਘ ਦੇ ਫੈਲਾਅ 53 ਵਿੱਚ ਇਹ ਸਿਰਲੇਖ ਉਸ ਬਿਆਨ ਮਗਰੋਂ ਹੈ ਕਿ ਪ੍ਰਭੂ ਦੀ ਕੀਰਤਿ ਦਾ ਅੰਤ ਨਹੀਂ ਪਾਇਆ ਜਾਂਦਾ। ਉਸ ਸੰਦਰਭ ਵਿੱਚ ਨਵਾਂ ਮੰਗਲ ਰਚਨਾ ਦੇ ਅੰਤ ਨੇੜੇ ਵੀ ਉਸਤਤ ਦੀ ਹੋਰ ਕੋਸ਼ਿਸ਼ ਦਰਸਾਉਂਦਾ ਹੈ। ਇਹ ਲੜੀ ਦੀ ਸਾਹਿਤਕ ਪੜ੍ਹਤ ਹੈ; ਸਮਾਪਤੀ ਦਾ ਨਿਸ਼ਾਨ ਪ੍ਰਭੂ ਦੀ ਹੱਦ ਮਾਪਦਾ ਹੈ, ਅਜਿਹਾ ਦਾਅਵਾ ਨਹੀਂ।', ['h-237', 's-53'])

    s = sec('chhand-267', 'Chhand 267 — Undivided and beyond measure', 'ਛੰਦ 267 — ਦ੍ਵੈਤ ਤੋਂ ਰਹਿਤ ਅਤੇ ਅਮਾਪ', 2, 5)
    add(s, 'simple',
        'The One is undivided, imperishable and unwavering. Neither an ending nor a measure of praise can contain the Divine; even the deities depend on this supreme Lord.',
        'ਇੱਕ ਪ੍ਰਭੂ ਦ੍ਵੈਤ ਤੋਂ ਰਹਿਤ, ਅਵਿਨਾਸ਼ੀ ਅਤੇ ਅਡੋਲ ਹੈ। ਨਾ ਉਸ ਦਾ ਅੰਤ ਹੈ ਅਤੇ ਨਾ ਉਸ ਦੀ ਉਪਮਾ ਦਾ ਮਾਪ; ਦੇਵਤੇ ਵੀ ਇਸ ਸਰਬੋਤਮ ਮਾਲਕ ਦੀ ਪ੍ਰੇਰਨਾ ਅਧੀਨ ਹਨ।', ['h-237', 'h-238', 's-53'])
    add(s, 'detailed',
        'Advai recurs in the first two rows: the praise does not set one competing power against another. Anas and anant speak of freedom from destruction and limit, while the unwavering seat and immeasurable praise express stability and greatness.',
        'ਪਹਿਲੀਆਂ ਦੋ ਪੰਕਤੀਆਂ ਵਿੱਚ ਅਦ੍ਵੈ ਮੁੜਦਾ ਹੈ: ਉਸਤਤ ਇੱਕ ਮੁਕਾਬਲੇ ਦੀ ਤਾਕਤ ਨੂੰ ਦੂਜੀ ਦੇ ਸਾਹਮਣੇ ਨਹੀਂ ਰੱਖਦੀ। ਅਨਾਸ ਅਤੇ ਅਨੰਤ ਨਾਸ ਅਤੇ ਹੱਦ ਤੋਂ ਰਹਿਤ ਹੋਣਾ ਦੱਸਦੇ ਹਨ; ਅਡੋਲ ਆਸਨ ਅਤੇ ਅਤੋਲ ਉਪਮਾ ਟਿਕਾਅ ਤੇ ਵਡਿਆਈ ਪ੍ਰਗਟ ਕਰਦੇ ਹਨ।', ['h-237', 'h-238', 's-53'], (2, 3))
    add(s, 'detailed',
        'The remaining rows join imperishable being with abyakt nath, the Lord beyond ordinary manifestation or description. Both consulted commentators explain ajan bahu here as the one who impels the deities, and sarba pramath through supremacy over all. Their local reading concerns sovereignty rather than a measurement of physical arms.',
        'ਅਗਲੀਆਂ ਪੰਕਤੀਆਂ ਅਛੈ ਸਰੂਪ ਨਾਲ ਅਬ੍ਯਕਤ ਨਾਥ ਜੋੜਦੀਆਂ ਹਨ: ਆਮ ਪ੍ਰਗਟਾਵੇ ਜਾਂ ਬਿਆਨ ਤੋਂ ਪਰੇ ਮਾਲਕ। ਦੋਵੇਂ ਪੜ੍ਹੇ ਟੀਕਾਕਾਰ ਇੱਥੇ ਆਜਾਨ ਬਾਹੁ ਨੂੰ ਦੇਵਤਿਆਂ ਦੇ ਪ੍ਰੇਰਕ ਅਤੇ ਸਰਬਾ ਪ੍ਰਮਾਥ ਨੂੰ ਸਭ ਤੋਂ ਉੱਚੇ ਅਧਿਕਾਰ ਰਾਹੀਂ ਖੋਲ੍ਹਦੇ ਹਨ। ਉਨ੍ਹਾਂ ਦੀ ਸਥਾਨਕ ਪੜ੍ਹਤ ਪ੍ਰਭੂਤਾ ਬਾਰੇ ਹੈ, ਸਰੀਰਕ ਬਾਹਾਂ ਦਾ ਮਾਪ ਨਹੀਂ।', ['h-238', 's-53'], (4, 5))
    add(s, 'deep',
        'The sources place different emphases on abyakt. Harbans Singh at PDF 238 explains it through freedom from a body; Sardara Singh at spread 53 gives the sense of what cannot be adequately said. These readings both resist enclosing the Lord within an ordinary description, but bodiless and unsayable are distinct claims. Keeping the distinction visible also prepares the reader for the crown and fly-whisk imagery of 269, whose pictorial language should not silently cancel this stanza’s qualifications.',
        'ਅਬ੍ਯਕਤ ਉੱਤੇ ਦੋਹਾਂ ਸਰੋਤਾਂ ਦਾ ਜ਼ੋਰ ਵੱਖ ਹੈ। ਹਰਬੰਸ ਸਿੰਘ PDF 238 ਵਿੱਚ ਇਸ ਨੂੰ ਦੇਹ ਤੋਂ ਰਹਿਤ ਹੋਣ ਰਾਹੀਂ ਸਮਝਾਉਂਦੇ ਹਨ; ਸਰਦਾਰਾ ਸਿੰਘ ਫੈਲਾਅ 53 ਵਿੱਚ ਅਕੱਥ, ਪੂਰੀ ਤਰ੍ਹਾਂ ਕਹਿ ਨਾ ਸਕਣ ਦਾ ਭਾਵ ਦਿੰਦੇ ਹਨ। ਦੋਵੇਂ ਪੜ੍ਹਤਾਂ ਮਾਲਕ ਨੂੰ ਆਮ ਬਿਆਨ ਵਿੱਚ ਬੰਨ੍ਹਣ ਤੋਂ ਰੋਕਦੀਆਂ ਹਨ, ਪਰ ਦੇਹ-ਰਹਿਤ ਅਤੇ ਅਕੱਥ ਇੱਕੋ ਦਾਅਵਾ ਨਹੀਂ। ਇਹ ਭੇਦ ਅੱਗੇ 269 ਦੇ ਮੁਕਟ ਅਤੇ ਚੌਰ ਵਾਲੇ ਬਿੰਬ ਸਮਝਣ ਵਿੱਚ ਵੀ ਮਦਦ ਕਰਦਾ ਹੈ; ਉਨ੍ਹਾਂ ਦਾ ਚਿੱਤਰਾਤਮਕ ਬਿਆਨ ਇਸ ਛੰਦ ਦੀਆਂ ਵਿਸ਼ੇਸ਼ਤਾਵਾਂ ਨੂੰ ਅਣਕਿਹਾ ਮਿਟਾ ਨਹੀਂ ਦਿੰਦਾ।', ['h-238', 's-53'])

    s = sec('chhand-268', 'Chhand 268 — The flourishing world', 'ਛੰਦ 268 — ਖਿੜੀ ਹੋਈ ਸ੍ਰਿਸ਼ਟੀ', 6, 9)
    add(s, 'simple',
        'Forests, grasses, birds and deer bring Divine beauty into view. Spring’s flourishing becomes an image of the wise and beautiful One whose presence is found wherever one looks.',
        'ਵਣ, ਤਿਣ, ਪੰਛੀ ਅਤੇ ਹਿਰਨ ਪ੍ਰਭੂ ਦੀ ਸੁੰਦਰਤਾ ਸਾਹਮਣੇ ਲਿਆਉਂਦੇ ਹਨ। ਬਸੰਤ ਦਾ ਖਿੜਾਉ ਉਸ ਸੁੰਦਰ ਸੁਜਾਨ ਦਾ ਬਿੰਬ ਬਣਦਾ ਹੈ ਜਿਸ ਦੀ ਹਾਜ਼ਰੀ ਜਿੱਥੇ ਵੀ ਵੇਖੀਏ ਮਿਲਦੀ ਹੈ।', ['h-238', 's-53'])
    add(s, 'detailed',
        'The opening addresses the sovereign amid the flourishing woods and grasses. Spring’s beauty spreads through the scene. Jah tah repeats the reach of the description: the praise follows life’s flourishing from place to place.',
        'ਸ਼ੁਰੂ ਵਿੱਚ ਖਿੜੇ ਵਣਾਂ ਅਤੇ ਤਿਣਾਂ ਵਿਚਲੇ ਮਾਲਕ ਨੂੰ ਸੰਬੋਧਨ ਹੈ। ਬਸੰਤ ਦੀ ਸੋਭਾ ਦ੍ਰਿਸ਼ ਵਿੱਚ ਫੈਲਦੀ ਹੈ। ਜਹ ਤਹ ਦੀ ਦੁਹਰਾਈ ਬਿਆਨ ਦੀ ਵਿਆਪਕਤਾ ਦੱਸਦੀ ਹੈ: ਜੀਵਨ ਦੇ ਖਿੜਾਉ ਨਾਲ ਉਸਤਤ ਥਾਂ-ਥਾਂ ਜਾਂਦੀ ਹੈ।', ['h-238', 's-53'], (6, 7))
    add(s, 'detailed',
        'The next row brings in innumerable forms of woodland life, explicitly naming birds and deer. The final row returns to flourishing, beauty and understanding. Sujan gives the scene a knowing Divine referent; the stanza is more than a catalogue of attractive scenery.',
        'ਅਗਲੀ ਪੰਕਤੀ ਜੰਗਲ ਦੇ ਬੇਅੰਤ ਜੀਵਨ-ਰੂਪ ਲਿਆਉਂਦੀ ਹੈ ਅਤੇ ਪੰਛੀਆਂ ਤੇ ਹਿਰਨਾਂ ਦਾ ਸਪਸ਼ਟ ਨਾਂ ਲੈਂਦੀ ਹੈ। ਅੰਤਲੀ ਪੰਕਤੀ ਮੁੜ ਖਿੜਾਉ, ਸੁੰਦਰਤਾ ਅਤੇ ਸੂਝ ਵੱਲ ਆਉਂਦੀ ਹੈ। ਸੁਜਾਨ ਇਸ ਦ੍ਰਿਸ਼ ਨੂੰ ਜਾਣਨ ਵਾਲੇ ਪ੍ਰਭੂ ਨਾਲ ਜੋੜਦਾ ਹੈ; ਛੰਦ ਕੇਵਲ ਸੁਹਣੇ ਦ੍ਰਿਸ਼ਾਂ ਦੀ ਸੂਚੀ ਨਹੀਂ।', ['h-238', 's-53'], (8, 9))
    add(s, 'deep',
        'Harbans Singh at PDF 238 unfolds the third row through woods, grasses, birds and deer. Sardara Singh at spread 53 glosses ban tan through forest-dwelling bodies or creatures and expands the image to animals of different sizes. Both retain the explicit birds and deer, but their handling of ban tan differs. The shared literary movement is from flourishing nature to the everywhere-present sujan; the exact lexical divergence should remain open to qualified study.',
        'ਹਰਬੰਸ ਸਿੰਘ PDF 238 ਵਿੱਚ ਤੀਜੀ ਪੰਕਤੀ ਨੂੰ ਵਣਾਂ, ਤਿਣਾਂ, ਪੰਛੀਆਂ ਅਤੇ ਹਿਰਨਾਂ ਰਾਹੀਂ ਖੋਲ੍ਹਦੇ ਹਨ। ਸਰਦਾਰਾ ਸਿੰਘ ਫੈਲਾਅ 53 ਵਿੱਚ ਬਨ ਤਨ ਨੂੰ ਜੰਗਲ ਵਿੱਚ ਰਹਿਣ ਵਾਲੇ ਸਰੀਰਾਂ ਜਾਂ ਜੀਵਾਂ ਰਾਹੀਂ ਸਮਝਾ ਕੇ ਵੱਡੇ-ਛੋਟੇ ਪਸ਼ੂਆਂ ਤੱਕ ਬਿੰਬ ਫੈਲਾਉਂਦੇ ਹਨ। ਦੋਵੇਂ ਸਪਸ਼ਟ ਪੰਛੀਆਂ ਅਤੇ ਹਿਰਨਾਂ ਨੂੰ ਰੱਖਦੇ ਹਨ, ਪਰ ਬਨ ਤਨ ਦੀ ਵਿਆਖਿਆ ਵੱਖ ਹੈ। ਸਾਂਝੀ ਸਾਹਿਤਕ ਚਾਲ ਖਿੜੀ ਕੁਦਰਤ ਤੋਂ ਹਰ ਥਾਂ ਹਾਜ਼ਰ ਸੁਜਾਨ ਵੱਲ ਹੈ; ਖ਼ਾਸ ਸ਼ਬਦੀ ਭੇਦ ਯੋਗ ਅਧਿਐਨ ਲਈ ਖੁੱਲ੍ਹਾ ਰਹਿੰਦਾ ਹੈ।', ['h-238', 's-53'])

    s = sec('chhand-269', 'Chhand 269 — Blossoming as royal homage', 'ਛੰਦ 269 — ਫੁੱਲਾਂ ਦੇ ਖਿੜਾਉ ਵਿੱਚ ਸ਼ਾਹੀ ਆਦਰ', 10, 13)
    add(s, 'simple',
        'Flowers and blossoms move as though they were a crown and a waving fly-whisk. Through this image, nature honours the wondrous Creator who gives sustenance, mercy and generosity.',
        'ਫੁੱਲ ਅਤੇ ਮੌਲੇ ਹੋਏ ਰੁੱਖ ਇਉਂ ਲਹਿਰਾਉਂਦੇ ਹਨ ਜਿਵੇਂ ਮੁਕਟ ਅਤੇ ਝੂਲਦਾ ਚੌਰ ਹੋਣ। ਇਸ ਬਿੰਬ ਵਿੱਚ ਕੁਦਰਤ ਉਸ ਅਚਰਜ ਕਰਤਾਰ ਦਾ ਆਦਰ ਕਰਦੀ ਹੈ ਜੋ ਰਿਜ਼ਕ, ਰਹਿਮ ਅਤੇ ਬਖ਼ਸ਼ਿਸ਼ ਦਿੰਦਾ ਹੈ।', ['h-238', 'h-239', 's-53', 's-54'])
    add(s, 'detailed',
        'The first two rows turn flourishing and swaying into a scene of honour: the commentators read the blossoms as a crown at the forehead and the movement as a fly-whisk above the head. The comparison gives familiar courtly gestures a place within the natural scene.',
        'ਪਹਿਲੀਆਂ ਦੋ ਪੰਕਤੀਆਂ ਖਿੜਾਉ ਅਤੇ ਲਹਿਰਾਉਣ ਨੂੰ ਆਦਰ ਦੇ ਦ੍ਰਿਸ਼ ਵਿੱਚ ਬਦਲਦੀਆਂ ਹਨ। ਟੀਕਾਕਾਰ ਫੁੱਲਾਂ ਨੂੰ ਮੱਥੇ ਦੇ ਮੁਕਟ ਅਤੇ ਹਿਲੋਰ ਨੂੰ ਸਿਰ ਉੱਤੇ ਝੂਲਦੇ ਚੌਰ ਵਾਂਗ ਪੜ੍ਹਦੇ ਹਨ। ਉਪਮਾ ਦਰਬਾਰ ਦੇ ਜਾਣੇ-ਪਛਾਣੇ ਆਦਰ-ਸੰਕੇਤ ਕੁਦਰਤੀ ਦ੍ਰਿਸ਼ ਵਿੱਚ ਲਿਆਉਂਦੀ ਹੈ।', ['h-238', 'h-239', 's-53', 's-54'], (10, 11))
    add(s, 'detailed',
        'The next two rows name the source of this wonder. Raziq points to the giver of livelihood; rahim to mercy. Karuna nidhan calls the Divine a treasury of compassion, and kamal karim joins fullness with generosity. The praise attends to sustaining and giving as well as visible splendour.',
        'ਅਗਲੀਆਂ ਦੋ ਪੰਕਤੀਆਂ ਇਸ ਅਚਰਜ ਦੇ ਸੋਮੇ ਨੂੰ ਨਾਂ ਦਿੰਦੀਆਂ ਹਨ। ਰਾਜਕ ਰੋਜ਼ੀ-ਰਿਜ਼ਕ ਦੇਣ ਵਾਲੇ ਵੱਲ ਅਤੇ ਰਹੀਮ ਦਇਆ ਵੱਲ ਸੰਕੇਤ ਕਰਦਾ ਹੈ। ਕਰੁਣਾ ਨਿਧਾਨ ਪ੍ਰਭੂ ਨੂੰ ਦਇਆ ਦਾ ਖ਼ਜ਼ਾਨਾ ਕਹਿੰਦਾ ਹੈ; ਕਾਮਲ ਕਰੀਮ ਪੂਰਨਤਾ ਨਾਲ ਬਖ਼ਸ਼ਿਸ਼ ਜੋੜਦਾ ਹੈ। ਉਸਤਤ ਦਿਸਦੀ ਸੋਭਾ ਦੇ ਨਾਲ ਪਾਲਣ ਅਤੇ ਦੇਣ ਵੱਲ ਵੀ ਧਿਆਨ ਕਰਦੀ ਹੈ।', ['h-238', 'h-239', 's-53', 's-54'], (12, 13))
    add(s, 'deep',
        'Harbans Singh’s explanation spans PDF 238–239, and Sardara Singh’s spans 53–54; the continuation is needed to see the complete crown and fly-whisk reading. Both treat the movement as a comparison. This supports a reading of nature as an act of homage, while the adjoining names locate sovereignty in provision and compassion. The draft uses that literary relationship without turning the imagined head or crown into a separate claim about a Divine physical body.',
        'ਹਰਬੰਸ ਸਿੰਘ ਦੀ ਵਿਆਖਿਆ PDF 238–239 ਅਤੇ ਸਰਦਾਰਾ ਸਿੰਘ ਦੀ 53–54 ਉੱਤੇ ਫੈਲੀ ਹੈ; ਮੁਕਟ ਅਤੇ ਚੌਰ ਦੀ ਪੂਰੀ ਪੜ੍ਹਤ ਲਈ ਅਗਲਾ ਹਿੱਸਾ ਵੀ ਪੜ੍ਹਨਾ ਲਾਜ਼ਮੀ ਹੈ। ਦੋਵੇਂ ਹਿਲੋਰ ਨੂੰ ਉਪਮਾ ਵਜੋਂ ਲੈਂਦੇ ਹਨ। ਇਸ ਨਾਲ ਕੁਦਰਤ ਨੂੰ ਆਦਰ ਕਰਦੀ ਪੜ੍ਹਨ ਦਾ ਆਧਾਰ ਮਿਲਦਾ ਹੈ; ਨਾਲ ਦੇ ਨਾਂ ਪ੍ਰਭੂਤਾ ਨੂੰ ਰਿਜ਼ਕ ਅਤੇ ਕਰੁਣਾ ਨਾਲ ਜੋੜਦੇ ਹਨ। ਇੱਥੇ ਇਹ ਸਾਹਿਤਕ ਰਿਸ਼ਤਾ ਵਰਤਿਆ ਹੈ, ਕਲਪਿਤ ਸਿਰ ਜਾਂ ਮੁਕਟ ਨੂੰ ਪ੍ਰਭੂ ਦੀ ਸਰੀਰਕ ਦੇਹ ਬਾਰੇ ਵੱਖਰਾ ਦਾਅਵਾ ਨਹੀਂ ਬਣਾਇਆ।', ['h-238', 'h-239', 's-53', 's-54'])

    s = sec('chhand-270', 'Chhand 270 — Power without wrath', 'ਛੰਦ 270 — ਕ੍ਰੋਧ ਤੋਂ ਰਹਿਤ ਸ਼ਕਤੀ', 14, 17)
    add(s, 'simple',
        'Wherever one looks, the beautiful and wise One shines. Immeasurable power is joined to freedom from anger and a treasury of compassion.',
        'ਜਿੱਥੇ ਵੀ ਵੇਖੀਏ, ਸੁੰਦਰ ਸੁਜਾਨ ਦੀ ਸੋਭਾ ਹੈ। ਬੇਅੰਤ ਸ਼ਕਤੀ ਕ੍ਰੋਧ ਤੋਂ ਰਹਿਤ ਹੋਣ ਅਤੇ ਦਇਆ ਦੇ ਖ਼ਜ਼ਾਨੇ ਨਾਲ ਜੁੜੀ ਹੈ।', ['h-239', 's-54'])
    add(s, 'detailed',
        'The stanza begins by directing the gaze outward: wherever one looks, there is Divine splendour. Both commentators again read ajanu bahu through the impelling of deities. Amitoj expresses power beyond measure, and moh describes its attraction.',
        'ਛੰਦ ਨਿਗਾਹ ਨੂੰ ਆਲੇ-ਦੁਆਲੇ ਮੋੜ ਕੇ ਸ਼ੁਰੂ ਕਰਦਾ ਹੈ: ਜਿੱਥੇ ਵੀ ਵੇਖੀਏ, ਪ੍ਰਭੂ ਦੀ ਸੋਭਾ ਹੈ। ਦੋਵੇਂ ਟੀਕਾਕਾਰ ਮੁੜ ਅਜਾਨੁ ਬਾਹੁ ਨੂੰ ਦੇਵਤਿਆਂ ਦੀ ਪ੍ਰੇਰਨਾ ਰਾਹੀਂ ਪੜ੍ਹਦੇ ਹਨ। ਅਮਿਤੋਜ ਅਮਾਪ ਬਲ ਅਤੇ ਮੋਹ ਖਿੱਚ ਲੈਣ ਵਾਲੇ ਗੁਣ ਦਾ ਭਾਵ ਦਿੰਦਾ ਹੈ।', ['h-239', 's-54'], (14, 15))
    add(s, 'detailed',
        'The next row qualifies this power as free of wrath and rich in compassion. The final row returns to the everywhere-flourishing sundar sujan. Its recurrence links this stanza with 268, now adding an explicit ethical quality to the beauty seen throughout creation.',
        'ਅਗਲੀ ਪੰਕਤੀ ਇਸ ਬਲ ਨੂੰ ਰੋਸ ਤੋਂ ਰਹਿਤ ਅਤੇ ਕਰੁਣਾ ਦਾ ਨਿਧਾਨ ਕਹਿੰਦੀ ਹੈ। ਅੰਤਲੀ ਪੰਕਤੀ ਹਰ ਥਾਂ ਪ੍ਰਫੁੱਲਤ ਸੁੰਦਰ ਸੁਜਾਨ ਵੱਲ ਮੁੜਦੀ ਹੈ। ਇਹ ਦੁਹਰਾਈ ਛੰਦ ਨੂੰ 268 ਨਾਲ ਜੋੜਦੀ ਹੈ ਅਤੇ ਹੁਣ ਸ੍ਰਿਸ਼ਟੀ ਵਿੱਚ ਦਿਸਦੀ ਸੁੰਦਰਤਾ ਨਾਲ ਸਪਸ਼ਟ ਨੈਤਿਕ ਗੁਣ ਵੀ ਰੱਖਦੀ ਹੈ।', ['h-239', 's-54'], (16, 17))
    add(s, 'deep',
        'Harbans Singh at PDF 239 and Sardara Singh at spread 54 agree locally in explaining ros through anger and the next phrase through compassion. The stanza therefore supplies its own qualification of the immense power it praises. A close reading should hold the clauses together: sovereignty, attraction, freedom from wrath and compassion are simultaneous features of the address. This observation is tied to the present stanza and does not decide how every martial image elsewhere must be interpreted.',
        'ਹਰਬੰਸ ਸਿੰਘ PDF 239 ਅਤੇ ਸਰਦਾਰਾ ਸਿੰਘ ਫੈਲਾਅ 54 ਵਿੱਚ ਸਥਾਨਕ ਤੌਰ ਉੱਤੇ ਰੋਸ ਨੂੰ ਕ੍ਰੋਧ ਅਤੇ ਅਗਲੇ ਪਦ ਨੂੰ ਦਇਆ ਰਾਹੀਂ ਸਮਝਾਉਣ ਵਿੱਚ ਮਿਲਦੇ ਹਨ। ਇਸ ਲਈ ਛੰਦ ਜਿਸ ਵਿਸ਼ਾਲ ਬਲ ਦੀ ਉਸਤਤ ਕਰਦਾ ਹੈ, ਉਸ ਦਾ ਗੁਣ ਵੀ ਆਪ ਦੱਸਦਾ ਹੈ। ਨੇੜਲੀ ਪੜ੍ਹਤ ਵਿੱਚ ਪਦ ਇਕੱਠੇ ਰਹਿਣ: ਪ੍ਰਭੂਤਾ, ਖਿੱਚ, ਕ੍ਰੋਧ ਤੋਂ ਰਹਿਤ ਹੋਣਾ ਅਤੇ ਕਰੁਣਾ ਸੰਬੋਧਨ ਦੇ ਇਕੱਠੇ ਗੁਣ ਹਨ। ਇਹ ਧਿਆਨ ਮੌਜੂਦਾ ਛੰਦ ਨਾਲ ਬੱਝਾ ਹੈ; ਇਸ ਨਾਲ ਹੋਰ ਥਾਵਾਂ ਦੇ ਹਰ ਜੁੱਧਕ ਬਿੰਬ ਦਾ ਅਰਥ ਆਪਣੇ-ਆਪ ਤੈਅ ਨਹੀਂ ਹੁੰਦਾ।', ['h-239', 's-54'])

    s = sec('chhand-271', 'Chhand 271 — Sky and earth in remembrance', 'ਛੰਦ 271 — ਅਕਾਸ਼ ਅਤੇ ਧਰਤੀ ਦਾ ਸਿਮਰਨ', 18, 21)
    add(s, 'simple',
        'The sovereign of forests and vegetation is great throughout water and land. This compassionate presence shines with complete splendour, and sky and earth are drawn into remembrance.',
        'ਵਣਾਂ ਅਤੇ ਬਨਸਪਤੀ ਦਾ ਮਾਲਕ ਜਲ ਅਤੇ ਥਲ ਵਿੱਚ ਮਹਾਨ ਹੈ। ਦਇਆ ਭਰੀ ਇਹ ਹਾਜ਼ਰੀ ਪੂਰੇ ਪ੍ਰਤਾਪ ਨਾਲ ਚਮਕਦੀ ਹੈ ਅਤੇ ਅਕਾਸ਼-ਧਰਤੀ ਸਿਮਰਨ ਵਿੱਚ ਜੁੜਦੇ ਹਨ।', ['h-239', 'h-240', 's-54'])
    add(s, 'detailed',
        'The opening returns to woods and grasses, then extends the field to water and land. The recurring wherever directs attention to the compassionate One’s presence across these settings. The phrase karuna nidhan holds together the natural imagery and the language of mercy.',
        'ਸ਼ੁਰੂ ਮੁੜ ਵਣਾਂ ਅਤੇ ਤਿਣਾਂ ਵੱਲ ਆਉਂਦਾ ਹੈ, ਫਿਰ ਖੇਤਰ ਜਲ ਅਤੇ ਥਲ ਤੱਕ ਫੈਲਦਾ ਹੈ। ਮੁੜਦਾ ਜਂਹ ਤਂਹ ਇਨ੍ਹਾਂ ਸਾਰੇ ਸਥਾਨਾਂ ਵਿੱਚ ਦਇਆਲ ਪ੍ਰਭੂ ਦੀ ਹਾਜ਼ਰੀ ਵੱਲ ਧਿਆਨ ਕਰਾਉਂਦਾ ਹੈ। ਕਰੁਣਾ ਨਿਧਾਨ ਕੁਦਰਤ ਦੇ ਬਿੰਬ ਅਤੇ ਦਇਆ ਦੀ ਭਾਸ਼ਾ ਇਕੱਠੇ ਰੱਖਦਾ ਹੈ।', ['h-239', 'h-240', 's-54'], (18, 19))
    add(s, 'detailed',
        'Radiance gleams with full glory in the third row. The fourth makes sky and earth participants in jap, remembrance or recitation. The praising voice thus widens beyond one observer: the whole scene is oriented toward the One being praised.',
        'ਤੀਜੀ ਪੰਕਤੀ ਵਿੱਚ ਤੇਜ ਪੂਰੇ ਪ੍ਰਤਾਪ ਨਾਲ ਜਗਮਗਾਉਂਦਾ ਹੈ। ਚੌਥੀ ਅਕਾਸ਼ ਅਤੇ ਧਰਤੀ ਨੂੰ ਜਾਪ, ਸਿਮਰਨ ਜਾਂ ਉਚਾਰਨ ਵਿੱਚ ਸ਼ਾਮਲ ਕਰਦੀ ਹੈ। ਇਸ ਤਰ੍ਹਾਂ ਉਸਤਤ ਦੀ ਆਵਾਜ਼ ਇੱਕ ਵੇਖਣ ਵਾਲੇ ਤੋਂ ਫੈਲ ਜਾਂਦੀ ਹੈ: ਸਾਰਾ ਦ੍ਰਿਸ਼ ਉਸ ਇੱਕ ਵੱਲ ਮੁੜਦਾ ਹੈ ਜਿਸ ਦੀ ਉਸਤਤ ਹੋ ਰਹੀ ਹੈ।', ['h-239', 'h-240', 's-54'], (20, 21))
    add(s, 'deep',
        'Harbans Singh’s running explanation at PDF 239–240 retains sky and earth as remembering the Divine. Sardara Singh at spread 54 explains ambar and jamin through the other world and this world, then speaks of their inhabitants reciting. The first is a cosmic expression; the second makes the participants explicit through an interpretive expansion. Both support a wide reach of praise, but the expansion to inhabitants is Sardara Singh’s named reading rather than additional words in the pinned row.',
        'ਹਰਬੰਸ ਸਿੰਘ PDF 239–240 ਦੇ ਚੱਲਦੇ ਅਰਥ ਵਿੱਚ ਅਕਾਸ਼ ਅਤੇ ਧਰਤੀ ਨੂੰ ਪ੍ਰਭੂ ਦਾ ਸਿਮਰਨ ਕਰਦੇ ਰੱਖਦੇ ਹਨ। ਸਰਦਾਰਾ ਸਿੰਘ ਫੈਲਾਅ 54 ਵਿੱਚ ਅੰਬਰ ਅਤੇ ਜਮੀਨ ਨੂੰ ਪਰਲੋਕ ਤੇ ਇਸ ਲੋਕ ਰਾਹੀਂ ਖੋਲ੍ਹ ਕੇ ਉਨ੍ਹਾਂ ਦੇ ਵਸਨੀਕਾਂ ਨੂੰ ਜਾਪ ਕਰਦੇ ਦੱਸਦੇ ਹਨ। ਪਹਿਲਾ ਸ੍ਰਿਸ਼ਟੀ-ਵਿਆਪੀ ਬਿਆਨ ਹੈ; ਦੂਜਾ ਵਿਆਖਿਆ ਦੇ ਵਿਸਥਾਰ ਨਾਲ ਭਾਗ ਲੈਣ ਵਾਲਿਆਂ ਨੂੰ ਸਪਸ਼ਟ ਕਰਦਾ ਹੈ। ਦੋਵੇਂ ਉਸਤਤ ਦੀ ਵਿਆਪਕਤਾ ਸਮਰਥਦੇ ਹਨ, ਪਰ ਵਸਨੀਕਾਂ ਵਾਲਾ ਵਿਸਥਾਰ ਸਰਦਾਰਾ ਸਿੰਘ ਦੀ ਨਾਂਵਾਲੀ ਪੜ੍ਹਤ ਹੈ, ਸੰਭਾਲੀ ਮੂਲ ਪੰਕਤੀ ਵਿੱਚ ਵਧਾਏ ਸ਼ਬਦ ਨਹੀਂ।', ['h-239', 'h-240', 's-54'])

    s = sec('closing-pair', 'The unnumbered closing pair — The unseen reach of action', 'ਬਿਨਾਂ ਅੰਕ ਦੀ ਅੰਤਲੀ ਜੋੜੀ — ਕਰਮ ਦਾ ਅਦਿੱਖ ਵਿਸਥਾਰ', 22, 23)
    add(s, 'simple',
        'The closing image reaches through seven heavens and seven lower realms. An unseen web of action extends throughout them, carrying the reader beyond what ordinary sight can grasp.',
        'ਅੰਤਲਾ ਬਿੰਬ ਸੱਤ ਅਕਾਸ਼ਾਂ ਅਤੇ ਸੱਤ ਪਤਾਲਾਂ ਤੱਕ ਜਾਂਦਾ ਹੈ। ਕਰਮ ਦਾ ਅਦਿੱਖ ਜਾਲ ਉਨ੍ਹਾਂ ਵਿੱਚ ਫੈਲਿਆ ਹੈ ਅਤੇ ਪੜ੍ਹਨ ਵਾਲੇ ਨੂੰ ਆਮ ਨਿਗਾਹ ਦੀ ਪਹੁੰਚ ਤੋਂ ਪਰੇ ਲੈ ਜਾਂਦਾ ਹੈ।', ['h-240', 's-54'])
    add(s, 'detailed',
        'The first row names the seven heavens and seven nether regions; the second joins pervasion, the unseen and the web of action. Both sources explain jar through a net or web. The resulting cosmic image broadens the preceding water, land, sky and earth. It need not be converted into a modern physical map in order to follow the movement of the praise.',
        'ਪਹਿਲੀ ਪੰਕਤੀ ਸੱਤ ਅਕਾਸ਼ ਅਤੇ ਸੱਤ ਪਤਾਲ ਕਹਿੰਦੀ ਹੈ; ਦੂਜੀ ਫੈਲਾਅ, ਅਦ੍ਰਿਸ਼ਟ ਅਤੇ ਕਰਮ ਦੇ ਜਾਲ ਨੂੰ ਜੋੜਦੀ ਹੈ। ਦੋਵੇਂ ਸਰੋਤ ਜਾਰ ਨੂੰ ਜਾਲ ਰਾਹੀਂ ਸਮਝਾਉਂਦੇ ਹਨ। ਬਣਦਾ ਸ੍ਰਿਸ਼ਟੀ-ਵਿਆਪੀ ਬਿੰਬ ਪਿਛਲੇ ਜਲ, ਥਲ, ਅਕਾਸ਼ ਅਤੇ ਧਰਤੀ ਤੋਂ ਹੋਰ ਫੈਲਦਾ ਹੈ। ਉਸਤਤ ਦੀ ਚਾਲ ਸਮਝਣ ਲਈ ਇਸ ਨੂੰ ਅੱਜ ਦਾ ਭੌਤਿਕ ਨਕਸ਼ਾ ਬਣਾਉਣਾ ਲੋੜੀਂਦਾ ਨਹੀਂ।', ['h-240', 's-54'])
    add(s, 'deep',
        'The commentators differ in what they foreground. Harbans Singh at PDF 240 reads the One who has spread the web of actions as invisibly pervading the realms. Sardara Singh at spread 54 stresses the unseen web of deeds itself and says beings are caught within it. The Divine pervasion and the binding web are related but distinct explanations; the second should not be silently presented as Harbans Singh’s formulation, or the first as the entirety of Sardara Singh’s.',
        'ਟੀਕਾਕਾਰਾਂ ਦਾ ਮੁੱਖ ਜ਼ੋਰ ਵੱਖ ਹੈ। ਹਰਬੰਸ ਸਿੰਘ PDF 240 ਵਿੱਚ ਕਰਮਾਂ ਦਾ ਜਾਲ ਤਾਣਨ ਵਾਲੇ ਇੱਕ ਨੂੰ ਲੋਕਾਂ ਵਿੱਚ ਗੁਪਤ ਰੂਪ ਨਾਲ ਵਿਆਪਕ ਪੜ੍ਹਦੇ ਹਨ। ਸਰਦਾਰਾ ਸਿੰਘ ਫੈਲਾਅ 54 ਵਿੱਚ ਕਰਮਾਂ ਦੇ ਅਦਿੱਖ ਜਾਲ ਉੱਤੇ ਜ਼ੋਰ ਦਿੰਦੇ ਹਨ ਅਤੇ ਜੀਵਾਂ ਨੂੰ ਉਸ ਵਿੱਚ ਫਸਿਆ ਕਹਿੰਦੇ ਹਨ। ਪ੍ਰਭੂ ਦੀ ਵਿਆਪਕਤਾ ਅਤੇ ਬੰਨ੍ਹਦਾ ਜਾਲ ਸੰਬੰਧਿਤ ਪਰ ਵੱਖ ਵਿਆਖਿਆਵਾਂ ਹਨ; ਦੂਜੀ ਨੂੰ ਅਣਕਿਹਾ ਹਰਬੰਸ ਸਿੰਘ ਦਾ ਬਿਆਨ ਜਾਂ ਪਹਿਲੀ ਨੂੰ ਸਰਦਾਰਾ ਸਿੰਘ ਦੀ ਸਾਰੀ ਵਿਆਖਿਆ ਨਹੀਂ ਬਣਾਉਣਾ ਚਾਹੀਦਾ।', ['h-240', 's-54'])
    add(s, 'deep',
        'There is also a visible numbering difference. Harbans Singh’s PDF 240 leaves these two rows without a stanza number, as does the pinned source group. Sardara Singh’s spread 54 numbers the pair 272. The teaching records that difference while retaining the pinned pair as unnumbered; it does not resolve the history of the numbering from these two printed witnesses alone.',
        'ਅੰਕ ਦਾ ਦਿਸਦਾ ਭੇਦ ਵੀ ਹੈ। ਹਰਬੰਸ ਸਿੰਘ ਦੇ PDF 240 ਵਿੱਚ ਇਨ੍ਹਾਂ ਦੋ ਪੰਕਤੀਆਂ ਨਾਲ ਛੰਦ ਦਾ ਅੰਕ ਨਹੀਂ, ਜਿਵੇਂ ਸੰਭਾਲੇ ਮੂਲ ਸਮੂਹ ਵਿੱਚ ਵੀ ਨਹੀਂ। ਸਰਦਾਰਾ ਸਿੰਘ ਦਾ ਫੈਲਾਅ 54 ਜੋੜੀ ਨੂੰ 272 ਅੰਕ ਦਿੰਦਾ ਹੈ। ਇਹ ਅਧਿਐਨ ਭੇਦ ਦਰਜ ਕਰਦਾ ਹੈ ਅਤੇ ਸੰਭਾਲੀ ਜੋੜੀ ਬਿਨਾਂ ਅੰਕ ਹੀ ਰੱਖਦਾ ਹੈ; ਕੇਵਲ ਇਨ੍ਹਾਂ ਦੋ ਛਪੇ ਸਰੋਤਾਂ ਤੋਂ ਅੰਕਾਂ ਦਾ ਇਤਿਹਾਸ ਤੈਅ ਨਹੀਂ ਕਰਦਾ।', ['h-240', 's-54'])

    s = sec('colophon', 'The closing notice', 'ਸਮਾਪਤੀ ਦਾ ਬੋਲ', 24, 24)
    add(s, 'simple',
        'This line marks the completion of the praise composition.',
        'ਇਹ ਪੰਕਤੀ ਉਸਤਤ ਦੀ ਰਚਨਾ ਪੂਰੀ ਹੋਣ ਦਾ ਨਿਸ਼ਾਨ ਹੈ।', ['h-240'])
    add(s, 'detailed',
        'The closing notice states that the ustat is complete. It is distinct from the preceding image of the unseen web and has its own row in the pinned group. The ending of the written composition does not claim that Divine qualities have been exhausted.',
        'ਸਮਾਪਤੀ ਦਾ ਬੋਲ ਉਸਤਤ ਦੇ ਪੂਰੀ ਹੋਣ ਨੂੰ ਦੱਸਦਾ ਹੈ। ਇਹ ਪਿਛਲੇ ਅਦਿੱਖ ਜਾਲ ਦੇ ਬਿੰਬ ਤੋਂ ਵੱਖ ਹੈ ਅਤੇ ਸੰਭਾਲੇ ਸਮੂਹ ਵਿੱਚ ਇਸ ਦੀ ਆਪਣੀ ਪੰਕਤੀ ਹੈ। ਲਿਖਤੀ ਰਚਨਾ ਦਾ ਅੰਤ ਇਹ ਦਾਅਵਾ ਨਹੀਂ ਕਿ ਪ੍ਰਭੂ ਦੇ ਗੁਣ ਮੁੱਕ ਗਏ ਹਨ।', ['h-237', 'h-240'])
    add(s, 'deep',
        'Harbans Singh’s PDF 240 prints and explains the closing notice, while Sardara Singh’s final spread 54 ends after the numbered pair without this notice. Harbans Singh also reports in a footnote that an SGPC-published Akal Ustat volume omits it. The first two observations come from the pages inspected here; the SGPC statement is a mediated report, since that edition was not separately examined. The pinned colophon is preserved without treating these differences as an established account of its origin.',
        'ਹਰਬੰਸ ਸਿੰਘ ਦਾ PDF 240 ਸਮਾਪਤੀ ਦਾ ਬੋਲ ਛਾਪ ਕੇ ਸਮਝਾਉਂਦਾ ਹੈ, ਜਦਕਿ ਸਰਦਾਰਾ ਸਿੰਘ ਦਾ ਅੰਤਲਾ ਫੈਲਾਅ 54 ਅੰਕਿਤ ਜੋੜੀ ਮਗਰੋਂ ਇਸ ਬੋਲ ਬਿਨਾਂ ਮੁੱਕਦਾ ਹੈ। ਹਰਬੰਸ ਸਿੰਘ ਪੈਰ-ਟਿੱਪਣੀ ਵਿੱਚ ਇਹ ਵੀ ਦੱਸਦੇ ਹਨ ਕਿ ਸ਼੍ਰੋਮਣੀ ਕਮੇਟੀ ਤੋਂ ਪ੍ਰਕਾਸ਼ਿਤ ਅਕਾਲ ਉਸਤਤ ਦੀ ਪੋਥੀ ਵਿੱਚ ਇਹ ਦਰਜ ਨਹੀਂ। ਪਹਿਲੀਆਂ ਦੋ ਗੱਲਾਂ ਇੱਥੇ ਪੜ੍ਹੇ ਪੰਨਿਆਂ ਤੋਂ ਹਨ; ਕਮੇਟੀ ਦੀ ਪੋਥੀ ਬਾਰੇ ਗੱਲ ਟੀਕਾਕਾਰ ਰਾਹੀਂ ਮਿਲੀ ਰਿਪੋਰਟ ਹੈ, ਕਿਉਂਕਿ ਉਹ ਐਡੀਸ਼ਨ ਵੱਖਰਾ ਨਹੀਂ ਵੇਖਿਆ। ਸੰਭਾਲਿਆ ਸਮਾਪਤੀ-ਬੋਲ ਕਾਇਮ ਹੈ ਅਤੇ ਇਨ੍ਹਾਂ ਭੇਦਾਂ ਨੂੰ ਉਸ ਦੇ ਆਰੰਭ ਦਾ ਸਾਬਤ ਇਤਿਹਾਸ ਨਹੀਂ ਬਣਾਇਆ।', ['h-240', 's-54'])

    def note(row, term, en, pa, refs):
        d['wordNotes'].append({'lineId': rows[row-1], 'term': term, 'meaning': pair(en, pa), 'sourceIds': ['original'] + refs})
    note(4, 'ਅਬ︀ਯਕਤ',
        'Beyond ordinary manifestation or description. Harbans Singh emphasizes being without a body; Sardara Singh emphasizes being unsayable. The distinction is retained in Deep Study.',
        'ਆਮ ਪ੍ਰਗਟਾਵੇ ਜਾਂ ਬਿਆਨ ਤੋਂ ਪਰੇ। ਹਰਬੰਸ ਸਿੰਘ ਦੇਹ ਤੋਂ ਰਹਿਤ ਹੋਣ ਅਤੇ ਸਰਦਾਰਾ ਸਿੰਘ ਅਕੱਥ ਹੋਣ ਉੱਤੇ ਜ਼ੋਰ ਦਿੰਦੇ ਹਨ। ਭੇਦ ਡੂੰਘੇ ਅਧਿਐਨ ਵਿੱਚ ਰੱਖਿਆ ਹੈ।', ['h-238', 's-53'])
    note(5, 'ਆਜਾਨ ਬਾਹੁ',
        'Both local commentaries read this as the impeller of the deities. This note reports their contextual interpretation rather than inferring a bodily measurement.',
        'ਦੋਵੇਂ ਸਥਾਨਕ ਟੀਕੇ ਇਸ ਨੂੰ ਦੇਵਤਿਆਂ ਦੇ ਪ੍ਰੇਰਕ ਵਜੋਂ ਪੜ੍ਹਦੇ ਹਨ। ਇਹ ਨੋਟ ਉਨ੍ਹਾਂ ਦੀ ਪ੍ਰਸੰਗਿਕ ਵਿਆਖਿਆ ਦੱਸਦਾ ਹੈ, ਸਰੀਰ ਦਾ ਮਾਪ ਨਹੀਂ ਕੱਢਦਾ।', ['h-238', 's-53'])
    note(12, 'ਰਾਜਕ ਰਹੀਮ',
        'The giver of sustenance and the merciful One; the paired qualities turn attention to provision and compassion.',
        'ਰਿਜ਼ਕ ਦੇਣ ਵਾਲਾ ਅਤੇ ਦਇਆਲ; ਜੋੜੇ ਗੁਣ ਪਾਲਣ ਅਤੇ ਰਹਿਮ ਵੱਲ ਧਿਆਨ ਕਰਾਉਂਦੇ ਹਨ।', ['h-239', 's-54'])
    note(16, 'ਰੋਸੰ ਬਿਰਹਤ',
        'Free of anger or wrath. Both commentators use this sense in the present stanza, alongside the treasury of compassion.',
        'ਕ੍ਰੋਧ ਜਾਂ ਰੋਸ ਤੋਂ ਰਹਿਤ। ਮੌਜੂਦਾ ਛੰਦ ਵਿੱਚ ਦੋਵੇਂ ਟੀਕਾਕਾਰ ਇਹ ਭਾਵ ਦਿੰਦੇ ਹਨ, ਨਾਲ ਕਰੁਣਾ ਦਾ ਨਿਧਾਨ ਹੈ।', ['h-239', 's-54'])
    note(23, 'ਕਰਮ ਜਾਰਿ',
        'A web of action or deeds. The sources differ in emphasizing the unseen One who spreads it or the unseen web that binds beings.',
        'ਕਰਮਾਂ ਦਾ ਜਾਲ। ਸਰੋਤਾਂ ਵਿੱਚ ਜ਼ੋਰ ਦਾ ਭੇਦ ਹੈ: ਇਸ ਨੂੰ ਤਾਣਨ ਵਾਲਾ ਅਦਿੱਖ ਇੱਕ, ਜਾਂ ਜੀਵਾਂ ਨੂੰ ਬੰਨ੍ਹਦਾ ਅਦਿੱਖ ਜਾਲ।', ['h-240', 's-54'])
    d['reflection'] = pair(
        'Choose one natural image in these stanzas and trace how the verse joins it to a named Divine quality. Then compare one of the recorded commentary differences without erasing either source’s wording or the pinned original. This is a study exercise, separate from the scripture.',
        'ਇਨ੍ਹਾਂ ਛੰਦਾਂ ਦਾ ਇੱਕ ਕੁਦਰਤੀ ਬਿੰਬ ਚੁਣੋ ਅਤੇ ਵੇਖੋ ਕਿ ਪਦ ਉਸ ਨੂੰ ਪ੍ਰਭੂ ਦੇ ਕਿਹੜੇ ਨਾਂਵਾਲੇ ਗੁਣ ਨਾਲ ਜੋੜਦਾ ਹੈ। ਫਿਰ ਦਰਜ ਟੀਕਾ-ਭੇਦਾਂ ਵਿੱਚੋਂ ਇੱਕ ਦੀ ਤੁਲਨਾ ਕਰੋ, ਬਿਨਾਂ ਕਿਸੇ ਸਰੋਤ ਦੀ ਗੱਲ ਜਾਂ ਸੰਭਾਲੇ ਮੂਲ ਨੂੰ ਮਿਟਾਏ। ਇਹ ਅਧਿਐਨ ਦਾ ਅਭਿਆਸ ਹੈ, ਮੂਲ ਬਾਣੀ ਤੋਂ ਵੱਖ।')
    assert frozen == {k: d[k] for k in frozen}
    assert len(d['sections']) == 8
    assert [x for s in d['sections'] for x in s['lineIds']] == rows
    return d

if __name__ == '__main__':
    if OUT.exists():
        raise SystemExit('Refusing to overwrite canonical MJV draft')
    d = build()
    OUT.parent.mkdir(parents=True, exist_ok=True)
    raw = (json.dumps(d, ensure_ascii=False, indent=2) + '\n').encode()
    OUT.write_bytes(raw)
    print(json.dumps({'path': str(OUT), 'sha256': hashlib.sha256(raw).hexdigest(), 'rows': len(d['original']['lines']), 'sections': len(d['sections']), 'paragraphPairs': sum(len(s[k]) for s in d['sections'] for k in ['simple', 'detailed', 'deep']), 'wordNotes': len(d['wordNotes'])}))
