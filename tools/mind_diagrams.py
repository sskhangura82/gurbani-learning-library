"""Diagram renderers for the Mind Library idea pages.

Every picture is a small label file: a type from the closed list below and
the words that go on it. The builder draws the picture from that file, so
pictures share one style, work offline and can be checked like text.

SVG types:  process, loop, curve, map, chart, anatomy
HTML types: comparison, timeline, classification, layers

The reader pages allow no script and no inline style, so every colour and
size is set by class in psychology/ideas/ideas.css. Pictures are drawn for a
phone first: the drawing area is 360 units wide and never needs sideways
scrolling.
"""
from __future__ import annotations
import html
import math

TYPES = ('process', 'loop', 'curve', 'map', 'chart', 'anatomy',
         'comparison', 'timeline', 'classification', 'layers')
TYPE_NAMES = {
    'process': 'Steps in order', 'loop': 'A loop that feeds back', 'curve': 'More or less',
    'map': 'How ideas connect', 'chart': 'How many and how sure', 'anatomy': 'Parts and places',
    'comparison': 'This versus that', 'timeline': 'Change over time',
    'classification': 'Kinds and families', 'layers': 'Levels, small to large',
}
W = 360
CHAR = 0.56


def require(ok, message):
    if not ok:
        raise ValueError(message)


def esc(value):
    return html.escape(str(value), quote=True)


def r(value):
    return ('%.1f' % value).rstrip('0').rstrip('.')


def wrap(value, width_px, size=13):
    limit = max(6, int(width_px / (size * CHAR)))
    lines, line = [], ''
    for word in str(value).split():
        if line and len(line) + 1 + len(word) > limit:
            lines.append(line)
            line = word
        else:
            line = (line + ' ' + word).strip()
    if line:
        lines.append(line)
    return lines


def text(x, y, lines, cls='dg-text', anchor='start', lh=17):
    spans = ''.join('<tspan x="%s" dy="%s">%s</tspan>' % (r(x), 0 if i == 0 else lh, esc(line))
                    for i, line in enumerate(lines))
    return '<text class="%s" x="%s" y="%s" text-anchor="%s">%s</text>' % (cls, r(x), r(y), anchor, spans)


def rect(x, y, w, h, cls='dg-box', rx=10):
    return '<rect class="%s" x="%s" y="%s" width="%s" height="%s" rx="%s"/>' % (cls, r(x), r(y), r(w), r(h), rx)


def arrow(x1, y1, x2, y2, cls='dg-arrow', head=7):
    ang = math.atan2(y2 - y1, x2 - x1)
    bx, by = x2 - head * math.cos(ang), y2 - head * math.sin(ang)
    lx, ly = bx - head * .55 * math.sin(ang), by + head * .55 * math.cos(ang)
    qx, qy = bx + head * .55 * math.sin(ang), by - head * .55 * math.cos(ang)
    return ('<line class="%s" x1="%s" y1="%s" x2="%s" y2="%s"/>' % (cls, r(x1), r(y1), r(bx), r(by)) +
            '<polygon class="%s-head" points="%s,%s %s,%s %s,%s"/>' % (cls, r(x2), r(y2), r(lx), r(ly), r(qx), r(qy)))


def svg(did, height, title, body, group=False):
    role = 'group' if group else 'img'
    label = ' aria-label="%s"' % esc(title) if group else ' aria-labelledby="%s-t"' % did
    head = '' if group else '<title id="%s-t">%s</title>' % (did, esc(title))
    return ('<svg class="dg dg-%s" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %d %d" role="%s"%s>%s%s</svg>'
            % (did, W, math.ceil(height), role, label, head, body))


# ---- SVG types -----------------------------------------------------------

def process(did, d, ctx):
    x, bw, y, out = 12, W - 24, 8, []
    steps = d['steps']
    require(len(steps) >= 2, did + ' needs at least two steps')
    for i, step in enumerate(steps):
        chip = step.get('chip', '')
        chip_w = len(chip) * 6.9 + 18 if chip else 0
        lines = wrap(step['label'], bw - 62 - chip_w, 14)
        sub = wrap(step.get('note', ''), bw - 62, 12.5) if step.get('note') else []
        h = 16 + len(lines) * 18 + (len(sub) * 16 + 6 if sub else 0) + 8
        h = max(h, 50)
        out.append(rect(x, y, bw, h))
        out.append('<circle class="dg-num" cx="%s" cy="%s" r="13"/>' % (r(x + 25), r(y + 25)))
        out.append(text(x + 25, y + 30, [str(i + 1)], 'dg-numtext', 'middle'))
        out.append(text(x + 48, y + 26, lines, 'dg-title', lh=18))
        if chip:
            out.append(rect(x + bw - chip_w - 8, y + 9, chip_w, 20, 'dg-chip', 10))
            out.append(text(x + bw - chip_w / 2 - 8, y + 23, [chip], 'dg-chiptext', 'middle'))
        if sub:
            out.append(text(x + 48, y + 26 + len(lines) * 18 + 2, sub, 'dg-sub', lh=16))
        y += h
        if i < len(steps) - 1:
            out.append(arrow(W / 2, y + 3, W / 2, y + 21))
            y += 24
    return svg(did, y + 8, d['title'], ''.join(out))


def loop(did, d, ctx):
    nodes, signals, fb = d['nodes'], d['signals'], d['feedback']
    require(len(signals) == len(nodes) - 1, did + ' needs one signal between each pair of nodes')
    x, bw, y, out, centres, mids = 12, 206, 8, [], [], []
    for i, node in enumerate(nodes):
        lines = wrap(node['label'], bw - 24, 14)
        sub = wrap(node.get('note', ''), bw - 24, 12.5) if node.get('note') else []
        h = max(48, 14 + len(lines) * 18 + (len(sub) * 16 + 4 if sub else 0) + 8)
        out.append(rect(x, y, bw, h))
        out.append(text(x + 12, y + 24, lines, 'dg-title', lh=18))
        if sub:
            out.append(text(x + 12, y + 24 + len(lines) * 18, sub, 'dg-sub', lh=16))
        centres.append(y + h / 2)
        y += h
        if i < len(nodes) - 1:
            out.append(arrow(x + 44, y + 3, x + 44, y + 37))
            out.append(text(x + 58, y + 25, [signals[i]], 'dg-signal'))
            mids.append(y + 20)
            y += 40
    # The feedback path leaves the named signal, runs up the right edge and
    # points back into each target with a minus sign: it turns them down.
    # A loop that feeds itself instead sets "sign": "+".
    fx, start = 330, mids[fb['fromSignal']]
    tops = [centres[t] for t in fb['targets']]
    sig_w = len(signals[fb['fromSignal']]) * 7.4
    out.append('<path class="dg-feedback" d="M %s %s L %s %s L %s %s"/>'
               % (r(x + 62 + sig_w), r(start - 4), fx, r(start - 4), fx, r(min(tops))))
    for top in tops:
        out.append(arrow(fx, top, x + bw + 22, top, 'dg-feedback'))
        out.append('<circle class="dg-minus" cx="%s" cy="%s" r="9"/>' % (r(x + bw + 12), r(top)))
        out.append(text(x + bw + 12, top + 4.5, [fb.get('sign', '−')], 'dg-minustext', 'middle'))
    label = wrap(fb['label'], 84, 12.5)
    ly = (max(tops) + start) / 2 - len(label) * 8 + 8
    out.append(text(fx - 8, ly, label, 'dg-fbtext', 'end', 16))
    return svg(did, y + 8, d['title'], ''.join(out))


def _smooth(pts):
    if len(pts) < 3:
        return 'M ' + ' L '.join('%s %s' % (r(px), r(py)) for px, py in pts)
    path = 'M %s %s' % (r(pts[0][0]), r(pts[0][1]))
    for i in range(len(pts) - 1):
        p0 = pts[i - 1] if i else pts[i]
        p1, p2 = pts[i], pts[i + 1]
        p3 = pts[i + 2] if i + 2 < len(pts) else p2
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        path += ' C %s %s, %s %s, %s %s' % (r(c1[0]), r(c1[1]), r(c2[0]), r(c2[1]), r(p2[0]), r(p2[1]))
    return path


def curve(did, d, ctx):
    panels, out = d['panels'], []
    if d.get('layout') == 'multiples':
        y = 6
        for panel in panels:
            px0, px1, ph = 14, 150, 46
            note = wrap(panel.get('note', ''), W - px1 - 30, 12.5)
            title = wrap(panel['title'], W - 28, 14)
            out.append(text(14, y + 16, title, 'dg-title', lh=18))
            top = y + 8 + len(title) * 18
            base = top + ph
            pts = [(px0 + (px1 - px0) * a / 100, base - ph * b / 100) for a, b in panel['points']]
            out.append('<line class="dg-axis" x1="%s" y1="%s" x2="%s" y2="%s"/>' % (px0, r(base), px1, r(base)))
            out.append('<path class="dg-curve%s" d="%s"/>' % (' dg-curve-ok' if panel.get('ok') else '', _smooth(pts)))
            for ev in panel.get('events', []):
                ex = px0 + (px1 - px0) * ev / 100
                out.append('<polygon class="dg-event" points="%s,%s %s,%s %s,%s"/>'
                           % (r(ex), r(base + 3), r(ex - 4), r(base + 11), r(ex + 4), r(base + 11)))
            out.append(text(px1 + 16, top + 13, note, 'dg-sub', lh=16))
            y = max(base + 16, top + 13 + len(note) * 16) + 12
            out.append('<line class="dg-rule" x1="14" y1="%s" x2="%s" y2="%s"/>' % (r(y - 6), W - 14, r(y - 6)))
        legend = wrap(d.get('legend', ''), W - 50, 12)
        out.append('<polygon class="dg-event" points="20,%s 16,%s 24,%s"/>' % (r(y + 3), r(y + 11), r(y + 11)))
        out.append(text(32, y + 12, legend, 'dg-sub', lh=15))
        return svg(did, y + 10 + len(legend) * 15, d['title'], ''.join(out))
    panel = panels[0]
    x0, x1, y0, y1 = 40, W - 20, 20, 180
    pts = [(x0 + (x1 - x0) * a / 100, y1 - (y1 - y0) * b / 100) for a, b in panel['points']]
    for zone in panel.get('zones', []):
        zx0, zx1 = x0 + (x1 - x0) * zone['from'] / 100, x0 + (x1 - x0) * zone['to'] / 100
        out.append('<rect class="dg-zone dg-zone-%s" x="%s" y="%s" width="%s" height="%s"/>'
                   % (zone.get('tone', 'plain'), r(zx0), y0, r(zx1 - zx0), y1 - y0))
    out.append(arrow(x0, y1, x1 + 6, y1, 'dg-axisarrow', 7))
    out.append(arrow(x0, y1, x0, y0 - 6, 'dg-axisarrow', 7))
    out.append('<path class="dg-curve" d="%s"/>' % _smooth(pts))
    out.append('<text class="dg-axislabel" transform="translate(16 %s) rotate(-90)" text-anchor="middle">%s</text>'
               % (r((y0 + y1) / 2), esc(panel['yLabel'])))
    y = y1 + 18
    for zone in panel.get('zones', []):
        zx0, zx1 = x0 + (x1 - x0) * zone['from'] / 100, x0 + (x1 - x0) * zone['to'] / 100
        out.append(text((zx0 + zx1) / 2, y, wrap(zone['label'], zx1 - zx0 - 6, 12.5), 'dg-zonetitle', 'middle', 15))
    depth = max(len(wrap(z['label'], (x1 - x0) * (z['to'] - z['from']) / 100 - 6, 12.5)) for z in panel['zones'])
    y += depth * 15 + 4
    for zone in panel.get('zones', []):
        zx0, zx1 = x0 + (x1 - x0) * zone['from'] / 100, x0 + (x1 - x0) * zone['to'] / 100
        out.append(text((zx0 + zx1) / 2, y, wrap(zone['note'], zx1 - zx0 - 8, 12), 'dg-sub dg-small', 'middle', 14))
    depth = max(len(wrap(z['note'], (x1 - x0) * (z['to'] - z['from']) / 100 - 8, 12)) for z in panel['zones'])
    y += depth * 14 + 8
    xl = wrap(panel['xLabel'], W - 60, 12.5)
    out.append(text((x0 + x1) / 2, y, xl, 'dg-axislabel', 'middle', 15))
    return svg(did, y + (len(xl) - 1) * 15 + 10, d['title'], ''.join(out))


def _clip(node, tx, ty):
    cx, cy = node['x'] + node['w'] / 2, node['y'] + node['h'] / 2
    dx, dy = tx - cx, ty - cy
    if not dx and not dy:
        return cx, cy
    sx = (node['w'] / 2 + 3) / abs(dx) if dx else float('inf')
    sy = (node['h'] / 2 + 3) / abs(dy) if dy else float('inf')
    s = min(sx, sy)
    return cx + dx * s, cy + dy * s


def _route(a, b, gap=3):
    """A straight line between two boxes. Boxes that sit above one another
    are joined by a vertical line, boxes side by side by a horizontal one,
    and anything else from edge to edge along the line between centres."""
    left, right = max(a['x'], b['x']), min(a['x'] + a['w'], b['x'] + b['w'])
    top, bottom = max(a['y'], b['y']), min(a['y'] + a['h'], b['y'] + b['h'])
    if right - left >= 20:
        x = (left + right) / 2
        if a['y'] < b['y']:
            return x, a['y'] + a['h'] + gap, x, b['y'] - gap
        return x, a['y'] - gap, x, b['y'] + b['h'] + gap
    if bottom - top >= 20:
        y = (top + bottom) / 2
        if a['x'] < b['x']:
            return a['x'] + a['w'] + gap, y, b['x'] - gap, y
        return a['x'] - gap, y, b['x'] + b['w'] + gap, y
    ax, ay = _clip(a, b['x'] + b['w'] / 2, b['y'] + b['h'] / 2)
    bx, by = _clip(b, a['x'] + a['w'] / 2, a['y'] + a['h'] / 2)
    return ax, ay, bx, by


def concept_map(did, d, ctx):
    nodes = {n['id']: n for n in d['nodes']}
    out, labels, height = [], [], 0
    for edge in d['edges']:
        a, b = nodes[edge['from']], nodes[edge['to']]
        ax, ay, bx, by = _route(a, b)
        cls = 'dg-arrow' + (' dg-soft' if edge.get('soft') else '')
        if edge.get('plain'):
            out.append('<line class="%s" x1="%s" y1="%s" x2="%s" y2="%s"/>' % (cls, r(ax), r(ay), r(bx), r(by)))
        else:
            out.append(arrow(ax, ay, bx, by, 'dg-arrow'))
        t = edge.get('at', .5)
        mx, my = ax + (bx - ax) * t + edge.get('dx', 0), ay + (by - ay) * t + edge.get('dy', 0)
        if not edge.get('label'):
            continue
        lines = wrap(edge['label'], edge.get('wrap', 96), 12.5)
        lw = max(len(line) for line in lines) * 6.7 + 10
        lh = len(lines) * 14 + 5
        labels.append(rect(mx - lw / 2, my - lh / 2, lw, lh, 'dg-edgebg', 5) +
                      text(mx, my - lh / 2 + 14, lines, 'dg-edgelabel', 'middle', 14))
    for node in d['nodes']:
        lines = wrap(node['label'], node['w'] - 12, 12.5)
        ty = node['y'] + node['h'] / 2 - (len(lines) - 1) * 7.5 + 4.5
        cls = 'dg-box' + (' dg-box-ext' if node.get('external') else '') + (' dg-box-strong' if node.get('strong') else '')
        body = rect(node['x'], node['y'], node['w'], node['h'], cls) + \
            text(node['x'] + node['w'] / 2, ty, lines, 'dg-nodetext', 'middle', 15)
        href = ctx['href'](node['link']) if node.get('link') else None
        out.append('<a class="dg-link" href="%s">%s</a>' % (esc(href), body) if href else '<g>%s</g>' % body)
        height = max(height, node['y'] + node['h'])
    return svg(did, height + 10, d['title'], ''.join(out) + ''.join(labels), group=True)


def chart(did, d, ctx):
    axis, facts = d['axis'], ctx['facts']
    lo, hi = axis['min'], axis['max']
    x0, x1 = 20, W - 20

    def sx(v):
        return x0 + (x1 - x0) * (v - lo) / (hi - lo)
    out, y, rows = [], 6, []
    for group in d['groups']:
        head = wrap(group['label'], W - 28, 13)
        out.append(text(14, y + 15, head, 'dg-grouphead', lh=16))
        y += len(head) * 16 + 8
        for row in group['rows']:
            fact = facts[row['fact']]
            for key in ('value', 'low', 'high'):
                require(isinstance(fact.get(key), (int, float)), did + ' chart fact needs numeric ' + key + ': ' + row['fact'])
            require(lo <= fact['low'] <= fact['value'] <= fact['high'] <= hi, did + ' chart fact outside axis: ' + row['fact'])
            label = wrap(row['label'], W - 28, 13.5)
            out.append(text(14, y + 14, label, 'dg-title dg-rowlabel', lh=17))
            y += len(label) * 17 + 4
            out.append(text(14, y + 10, [fact['display']], 'dg-sub'))
            y += 22
            out.append('<line class="dg-track" x1="%s" y1="%s" x2="%s" y2="%s"/>' % (x0, r(y), x1, r(y)))
            out.append('<line class="dg-ci" x1="%s" y1="%s" x2="%s" y2="%s"/>' % (r(sx(fact['low'])), r(y), r(sx(fact['high'])), r(y)))
            out.append('<circle class="dg-point" cx="%s" cy="%s" r="5.5"/>' % (r(sx(fact['value'])), r(y)))
            rows.append(y)
            y += 20
        y += 6
    top = rows[0] - 14
    out.insert(0, '<line class="dg-zero" x1="%s" y1="%s" x2="%s" y2="%s"/>' % (r(sx(axis['zero'])), r(top), r(sx(axis['zero'])), r(y)))
    out.append('<line class="dg-axis" x1="%s" y1="%s" x2="%s" y2="%s"/>' % (x0, r(y), x1, r(y)))
    for tick in axis['ticks']:
        out.append('<line class="dg-axis" x1="%s" y1="%s" x2="%s" y2="%s"/>' % (r(sx(tick)), r(y), r(sx(tick)), r(y + 5)))
        out.append(text(sx(tick), y + 19, [('%g' % tick).replace('-', '−')], 'dg-sub dg-small', 'middle'))
    y += 34
    out.append(text(x0, y, wrap(axis['lowLabel'], 150, 12), 'dg-sub dg-small', lh=14))
    out.append(text(x1, y, wrap(axis['zeroLabel'], 130, 12), 'dg-sub dg-small', 'end', 14))
    return svg(did, y + 24, d['title'], ''.join(out))


def anatomy(did, d, ctx):
    """A labelled outline over a licensed illustration.

    This type never draws anatomy itself. It refuses to render unless the
    picture is in the image registry with its source, licence and credit.
    """
    image = ctx.get('images', {}).get(d.get('image'))
    require(image, did + ' anatomy needs a registered, licensed illustration')
    for field in ('path', 'source', 'licence', 'credit', 'checked'):
        require(image.get(field), did + ' image registry record needs ' + field)
    out = ['<image href="%s" x="0" y="0" width="%d" height="%s"/>' % (esc(image['path']), W, r(d['height']))]
    for i, marker in enumerate(d['markers']):
        out.append('<circle class="dg-num" cx="%s" cy="%s" r="11"/>' % (r(marker['x']), r(marker['y'])))
        out.append(text(marker['x'], marker['y'] + 4.5, [str(i + 1)], 'dg-numtext', 'middle'))
    key = '<ol class="dg-key">' + ''.join('<li><strong>%s</strong> %s</li>' % (esc(m['label']), esc(m.get('note', ''))) for m in d['markers']) + '</ol>'
    credit = '<p class="source-note">Illustration: %s · %s</p>' % (esc(image['credit']), esc(image['licence']))
    return svg(did, d['height'], d['title'], ''.join(out)) + key + credit


# ---- HTML types ----------------------------------------------------------

def comparison(did, d, ctx):
    cols = d['columns']
    out = '<table class="dg-compare dg-compare-%d"><caption>%s</caption><thead><tr><th scope="col">%s</th>' % (
        len(cols), esc(d['title']), esc(d.get('rowHead', '')))
    out += ''.join('<th scope="col">%s</th>' % esc(col) for col in cols) + '</tr></thead><tbody>'
    for row in d['rows']:
        require(len(row['cells']) == len(cols), did + ' comparison row width')
        out += '<tr><th scope="row">%s</th>' % esc(row['label'])
        out += ''.join('<td data-label="%s">%s</td>' % (esc(col), ctx['inline'](cell)) for col, cell in zip(cols, row['cells']))
        out += '</tr>'
    return out + '</tbody></table>'


def timeline(did, d, ctx):
    out = '<ol class="dg-timeline" aria-label="%s">' % esc(d['title'])
    for event in d['events']:
        out += '<li><span class="dg-year">%s</span><div><strong>%s</strong><p>%s</p></div></li>' % (
            esc(event['year']), esc(event['title']), ctx['inline'](event['text']))
    return out + '</ol>'


def _branch(node, ctx):
    out = '<li><span class="dg-leaf"><strong>%s</strong>%s</span>' % (
        esc(node['label']), ' <span>' + ctx['inline'](node['note']) + '</span>' if node.get('note') else '')
    if node.get('children'):
        out += '<ul>' + ''.join(_branch(child, ctx) for child in node['children']) + '</ul>'
    return out + '</li>'


def classification(did, d, ctx):
    return '<ul class="dg-tree" aria-label="%s">%s</ul>' % (esc(d['title']), _branch(d['root'], ctx))


def layers(did, d, ctx):
    out = '<ol class="dg-layers" aria-label="%s">' % esc(d['title'])
    for layer in d['layers']:
        out += '<li><strong>%s</strong><span>%s</span></li>' % (esc(layer['label']), ctx['inline'](layer['examples']))
    return out + '</ol>'


RENDER = {'process': process, 'loop': loop, 'curve': curve, 'map': concept_map, 'chart': chart,
          'anatomy': anatomy, 'comparison': comparison, 'timeline': timeline,
          'classification': classification, 'layers': layers}
SVG_TYPES = {'process', 'loop', 'curve', 'map', 'chart', 'anatomy'}


def figure(diagram, ctx, anchor=False):
    """The picture, its caption, its text twin and its honesty note."""
    did, kind = diagram['id'], diagram['type']
    require(kind in RENDER, did + ' has unknown picture type ' + kind)
    require(diagram.get('twin'), did + ' needs a text twin')
    body = RENDER[kind](did, diagram, ctx)
    out = '<figure class="dg-figure%s" id="%s"><div class="dg-stage dg-stage-%s">%s</div>' % (
        ' dg-anchor' if anchor else '', did, kind, body)
    out += '<figcaption><span class="dg-kind">%s</span> <strong>%s</strong>' % (esc(TYPE_NAMES[kind]), esc(diagram['title']))
    if diagram.get('caption'):
        out += ' ' + ctx['inline'](diagram['caption'])
    out += '</figcaption>'
    if kind in SVG_TYPES:
        out += '<details class="dg-twin"><summary>Read this picture as text</summary>' + \
            ''.join('<p>%s</p>' % ctx['inline'](line) for line in diagram['twin']) + '</details>'
    out += '<p class="source-note">%s</p>' % ctx['inline'](diagram.get('honesty', 'Original schematic drawn for this page. Shapes and positions explain an idea; they are not measurements and not anatomy.'))
    return out + '</figure>'
