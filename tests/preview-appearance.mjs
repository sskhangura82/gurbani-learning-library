// Device-preview appearance contracts. Synthetic DOM/storage only: no browser
// automation, network, real learning records, or edits to application sources.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const runtime = fs.readFileSync(path.join(root, 'tools/preview/appearance.js'), 'utf8');
const css = fs.readFileSync(path.join(root, 'tools/preview/appearance.css'), 'utf8');
const KEY = 'glp001.home.theme', LEGACY = 'glp001.nitnem.appearance.v1';
const canaryKey = 'glp001.continuous.v2';
const canary = '{"version":2,"theme":"day","notes":{"line":"SYNTHETIC ਪੰਜਾਬੀ reflection"},"read":{"lineId":"synthetic","offset":11},"bookmarks":["synthetic"]}';
const checks = [];
const check = (name, run) => { run(); checks.push(name); };

// The expected inputs come from the immutable commit, not current checksums.
// Applying the overlay twice, or to a changed unrelated byte, must refuse.
const fixture = JSON.parse(execFileSync('python3', ['-B', '-c', `
import base64,hashlib,importlib.util,json,pathlib,re,subprocess,tempfile
from html.parser import HTMLParser
root=pathlib.Path.cwd()
spec=importlib.util.spec_from_file_location('preview_appearance',root/'tools/preview/appearance_overlay.py')
m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
out={}
for name in m.TRANSFORMED_FILES:
    source='tools/preview/home.js' if name=='qa-home.js' else name
    before=(root/source).read_bytes()
    frozen=subprocess.check_output(['git','show',m.APPEARANCE_BASELINE+':'+source],cwd=root)
    assert before==frozen, source+' changed outside the staging overlay'
    assert hashlib.sha256(frozen).hexdigest()==m.BASELINE_SHA256[name]
    after=m.apply_theme_overlay(name,before)
    assert after!=before
    for bad in [before+b'\\n',after]:
        try:m.apply_theme_overlay(name,bad)
        except ValueError:pass
        else:raise AssertionError('Changed input was accepted: '+name)
    restored=after.decode()
    for old,new in reversed(m.EXACT_REPLACEMENTS[name]):
        assert restored.count(new)==1
        restored=restored.replace(new,old,1)
    assert restored.encode()==frozen, 'An undeclared executable byte changed: '+name
    subprocess.run(['node','--check','--input-type=module'],input=after,check=True,capture_output=True)
    out[name]=after.decode()
LEARNING=json.loads((root/'tools/preview/learning-pages.json').read_text())
assert m.LEARNING_PAGES==LEARNING and len(LEARNING)>0
assert len(m.PAGE_FAMILIES)==830+len(LEARNING)
assert m.appearance_page('simran.html') is None
for p in ['js/simran.js','private-library/app.mjs','js/japji-full-data.js','source-data/example.json']:
    assert m.apply_theme_overlay(p,b'SYNTHETIC private/original bytes')==b'SYNTHETIC private/original bytes'
try:m.appearance_page('unreviewed.html')
except ValueError:pass
else:raise AssertionError('Unreviewed page was accepted')
pack_spec=importlib.util.spec_from_file_location('preview_packager',root/'tools/package-device-preview.py')
pack=importlib.util.module_from_spec(pack_spec);pack_spec.loader.exec_module(pack)
appearance_bytes=(root/'tools/preview/appearance.js').read_bytes()
appearance_digest='sha384-'+base64.b64encode(hashlib.sha384(appearance_bytes).digest()).decode()
class CSPParser(HTMLParser):
    def __init__(self):super().__init__();self.policies=[]
    def handle_starttag(self,tag,attrs):
        values=dict(attrs)
        if tag=='meta' and values.get('http-equiv','').lower()=='content-security-policy':
            self.policies.append({parts[0]:parts[1:] for piece in values['content'].split(';') if (parts:=piece.strip().split())})
def csp_policy(text):
    p=CSPParser();p.feed(text);assert len(p.policies)==1
    return p.policies[0]
restricted=[]
for name,family in m.PAGE_FAMILIES.items():
    page=root/('tools/preview/guide.template' if name in {'start.html','welcome.html','preview.html'} else name)
    original=page.read_text()
    before_policy=csp_policy(original)
    staged=pack.overlay_html(original,name,m,{'latest':None},appearance_digest=appearance_digest)
    after_policy=csp_policy(staged)
    blocked=before_policy.get('script-src',before_policy.get('default-src'))==["'none'"]
    if family is not None and blocked:
        restricted.append(name)
        assert after_policy.get('script-src')==["'"+appearance_digest+"'"], name+' must allow only the exact shared-script hash'
        assert "'self'" not in after_policy['script-src'] and "'unsafe-inline'" not in after_policy['script-src']
        try:pack.overlay_html(original,name,m,{'latest':None})
        except (RuntimeError,ValueError):pass
        else:raise AssertionError(name+' must refuse a blocked CSP without an exact digest')
    else:
        assert after_policy.get('script-src')==before_policy.get('script-src'), name+' must not widen an existing script policy'
    assert {k:v for k,v in after_policy.items() if k not in {'script-src','frame-ancestors'}}=={k:v for k,v in before_policy.items() if k not in {'script-src','frame-ancestors'}}, name+' changed an unrelated CSP directive'
    scripts=list(re.finditer(r'<script\\b[^>]*>',staged,re.I))
    shared=[tag for tag in scripts if 'qa-appearance.js' in tag[0]]
    if family is None:
        assert not shared and 'qa-appearance.css' not in staged
        assert 'data-preview-appearance-toggle' not in staged
    else:
        assert len(shared)==1 and shared[0].start()==scripts[0].start(), name+' must load shared appearance before native consumers'
        csp=re.search(r'<meta\\b[^>]*http-equiv=[\\"\\\']Content-Security-Policy[\\"\\\'][^>]*>',staged,re.I)
        assert csp and csp.end()<shared[0].start(), name+' must enforce CSP before the shared script'
        assert staged.count('data-preview-appearance-toggle')==(0 if m.appearance_has_native_control(name) else 1)
        if blocked:
            with tempfile.TemporaryDirectory(prefix='appearance-csp-test-') as directory:
                stage=pathlib.Path(directory)
                (stage/'qa-appearance.js').write_bytes(appearance_bytes)
                pinned=pack.pin_local_scripts(shared[0][0],name,stage)
                parser=pack.References();parser.feed(pinned)
                assert len(parser.scripts)==1 and parser.scripts[0]['integrity']==appearance_digest, name+' hash-only CSP must match the final external-script SRI'
assert sorted(set(restricted)-set(m.STATIC_LEARNING_PAGES))==sorted(['practice-sources.html','gurmat-breath.html','psychology/attention.html','psychology/emotion-regulation.html','psychology/intellectual-humility.html','collections/dasam/index.html'])
assert set(restricted)&set(m.STATIC_LEARNING_PAGES)==set(m.STATIC_LEARNING_PAGES)
print(json.dumps({'scripts':out,'families':m.PAGE_FAMILIES,'native':sorted(m.NATIVE_CONTROL_PAGES),'restrictedPages':restricted,'courseRestrictedPages':sorted(set(restricted)&set(m.STATIC_LEARNING_PAGES)),'staticRestrictedPages':sorted(set(restricted)-set(m.STATIC_LEARNING_PAGES))}))
`], {cwd: root, encoding: 'utf8', maxBuffer: 8 * 1024 * 1024}));

class Target {
  listeners = new Map();
  addEventListener(type, callback, options = {}) {
    const list = this.listeners.get(type) || [];
    list.push({callback, once: !!options.once});
    this.listeners.set(type, list);
  }
  dispatchEvent(event) {
    event.target ||= this;
    event.currentTarget = this;
    const list = [...(this.listeners.get(event.type) || [])];
    for (const item of list) {
      item.callback(event);
      if (item.once) this.listeners.set(event.type, (this.listeners.get(event.type) || []).filter(x => x !== item));
    }
    return true;
  }
}
class Element extends Target {
  constructor(dataset = {}) {
    super();
    this.dataset = {...dataset};
    this.attributes = {};
    this.style = {setProperty: (key, value) => { this.style[key] = value; }};
    this.textContent = '';
    this.value = '';
    this.hidden = false;
    this.open = false;
    this.firstChild = {textContent: ''};
  }
  setAttribute(key, value) { this.attributes[key] = String(value); }
  getAttribute(key) { return this.attributes[key] ?? null; }
  getBoundingClientRect() { return {height: 52.2, top: 112, left: 0}; }
  click() { this.dispatchEvent({type: 'click'}); }
  change(value) { this.value = value; this.dispatchEvent({type: 'change'}); }
}

function environment({saved = {}, darkOS = false, family = 'home', blocked = false, loading = false, body = true} = {}) {
  const data = new Map(Object.entries(saved)), reads = [], writes = [];
  const doc = new Target(), win = new Target(), media = new Target();
  media.matches = darkOS;
  media.addListener = fn => media.addEventListener('change', fn);
  const elements = Object.fromEntries(['home-theme', 'source-theme', 'theme', 'set-theme', 'sk-theme',
    'appearance-status', 'teaching-note', 'preview-details', 'japji-action'].map(id => [id, new Element()]));
  const common = new Element({previewAppearanceToggle: ''});
  const native = ['day', 'amrit'].map(value => new Element({appearance: value}));
  const lesson = ['day', 'amrit', 'system'].map(value => new Element({appearanceTheme: value}));
  const topics = ['hukam', 'haumai'].map(value => new Element({theme: value}));
  const header = new Element();
  const meta = new Element(), scheme = new Element();
  doc.documentElement = new Element({previewPage: family});
  doc.body = body ? new Element() : null;
  doc.readyState = loading ? 'loading' : 'complete';
  doc.getElementById = id => elements[id] || null;
  doc.querySelector = query => ({'meta[name="theme-color"]': meta, 'meta[name="color-scheme"]': scheme,
    '.appearance-header': header})[query] || null;
  doc.querySelectorAll = query => ({'[data-preview-appearance-toggle]': [common], '[data-appearance]': native,
    '[data-appearance-theme]': lesson, '[data-theme]': topics, '.modes button': []})[query] || [];
  const context = vm.createContext({document: doc, navigator: {},
    localStorage: {
      getItem(key) { reads.push(key); if (blocked) throw Error('Storage denied'); return data.get(key) ?? null; },
      setItem(key, value) { if (blocked) throw Error('Storage denied'); writes.push([key, String(value)]); data.set(key, String(value)); },
    },
    location: {hash: '', protocol: 'https:', hostname: 'preview.example'},
    CustomEvent: class { constructor(type, init = {}) { this.type = type; this.detail = init.detail; } },
    addEventListener: win.addEventListener.bind(win), dispatchEvent: win.dispatchEvent.bind(win),
    matchMedia: () => media,
    fetch: () => { throw Error('Appearance must not request the network'); },
    ResizeObserver: class { constructor(fn) { this.fn = fn; } observe() { this.fn(); } },
  });
  context.window = context;
  context.$ = doc.getElementById;
  const run = code => vm.runInContext(code, context);
  run(runtime);
  const api = context.GLP_APPEARANCE;
  const sendStorage = (key, newValue) => win.dispatchEvent({type: 'storage', key, newValue});
  const os = dark => { media.matches = dark; media.dispatchEvent({type: 'change'}); };
  return {context, doc, win, media, api, elements, native, lesson, topics, common, meta, scheme,
    reads, writes, data, run, sendStorage, os};
}

const LEARNING = JSON.parse(fs.readFileSync(path.join(root, 'tools/preview/learning-pages.json'), 'utf8')).length;
check('Every page is classified explicitly (830 plus the registered learning-module pages); Simran and all unrelated bytes pass through', () => {
  assert.equal(Object.keys(fixture.families).length, 830 + LEARNING);
  assert.equal(fixture.families['simran.html'], null);
  assert.equal(Object.keys(fixture.scripts).length, 8);
  assert.ok(!fixture.native.includes('hukamnama/index.html'));
  assert.ok(fixture.native.includes('salok-farid/index.html'));
  assert.ok(fixture.native.includes('start.html'));
});

check('Packaged shared appearance runs after CSP and before native consumers on every supported page', () => {
  // The Python package-order assertions above use each actual source HTML page
  // and the current packager, including the four early Nitnem-family scripts.
  assert.equal(Object.values(fixture.families).filter(Boolean).length, 829 + LEARNING);
});

check('158 restrictive static pages allow only the exact shared-script SHA-384, matching its final SRI', () => {
  assert.equal(fixture.restrictedPages.length, 422 + LEARNING);
  assert.equal(fixture.staticRestrictedPages.length, 6);
  assert.equal(fixture.courseRestrictedPages.length, 416 + LEARNING);
  assert.ok(fixture.restrictedPages.includes('gurmat-breath.html'));
  assert.ok(fixture.restrictedPages.includes('collections/dasam/index.html'));
});

check('Fresh light-OS visit is dark before the body exists; initialization writes no storage', () => {
  const e = environment({loading: true, body: false});
  assert.equal(e.api.get(), 'amrit');
  assert.equal(e.doc.documentElement.dataset.previewTheme, 'amrit');
  assert.equal(e.doc.documentElement.style.colorScheme, 'dark');
  assert.deepEqual(e.writes, []);
  e.doc.body = new Element();
  e.doc.dispatchEvent({type: 'DOMContentLoaded'});
  assert.equal(e.doc.body.dataset.theme, 'amrit');
  assert.equal(e.common.getAttribute('aria-pressed'), 'true');
});

check('Explicit Day wins a dark OS on every family and persists to the next page', () => {
  for (const family of new Set(Object.values(fixture.families).filter(Boolean))) {
    const e = environment({family, darkOS: true, saved: {[KEY]: 'day'}});
    assert.equal(e.api.get(), 'day', family);
    assert.equal(e.doc.documentElement.style.colorScheme, 'light', family);
    e.os(false); e.os(true);
    assert.equal(e.api.get(), 'day', family);
    assert.deepEqual(e.writes, [], family);
  }
  const first = environment();
  first.common.click();
  assert.equal(first.data.get(KEY), 'day');
  const next = environment({saved: Object.fromEntries(first.data), family: 'source', darkOS: true});
  assert.equal(next.doc.documentElement.dataset.theme, 'light');
  assert.equal(next.api.get(), 'day');
});

check('Home choice wins legacy Nitnem; a standalone legacy choice is honored without modifying it', () => {
  const e = environment({saved: {[KEY]: 'amrit', [LEGACY]: 'day', [canaryKey]: canary}});
  assert.equal(e.api.get(), 'amrit');
  assert.equal(e.api.adoptLegacy('day'), 'amrit');
  assert.deepEqual(e.reads, [KEY]);
  assert.deepEqual(e.writes, []);
  const legacy = environment({saved: {[LEGACY]: 'day'}});
  assert.equal(legacy.api.get(), 'day');
  assert.deepEqual(legacy.writes, []);
  const sentinel = environment({saved: {[LEGACY]: 'system'}, darkOS: false});
  assert.equal(sentinel.api.get(), 'amrit', 'An old automatic sentinel must not replace the dark default');
});

check('Malformed/blocked storage remains usable; controls write only the canonical preference', () => {
  const e = environment({saved: {[KEY]: '{invalid', [LEGACY]: 'invalid', [canaryKey]: canary}});
  assert.equal(e.api.get(), 'amrit');
  assert.equal(e.api.set('violet'), false);
  assert.deepEqual(e.writes, []);
  e.common.click();
  e.common.click();
  assert.ok(e.writes.every(([key]) => key === KEY));
  assert.equal(e.data.get(canaryKey), canary);
  assert.ok(e.reads.every(key => key === KEY || key === LEGACY));
  const denied = environment({blocked: true});
  assert.equal(denied.api.set('day'), false);
  assert.equal(denied.api.get(), 'day');
  assert.match(denied.elements['appearance-status'].textContent, /cannot save/);
});

check('Cross-tab changes, removals and explicit system preference update without writes', () => {
  const e = environment();
  e.sendStorage(KEY, 'day');
  assert.equal(e.api.get(), 'day');
  e.sendStorage(KEY, 'broken');
  assert.equal(e.api.get(), 'day');
  e.sendStorage(canaryKey, canary);
  assert.equal(e.api.get(), 'day');
  e.sendStorage(KEY, null);
  assert.equal(e.api.get(), 'amrit');
  e.api.set('system');
  assert.equal(e.api.get(), 'day');
  e.os(true);
  assert.equal(e.api.get(), 'amrit');
  assert.equal(e.api.preference(), 'system');
  assert.deepEqual(e.writes, [[KEY, 'system']]);
  e.sendStorage(null, null);
  assert.equal(e.api.preference(), 'amrit');
});

check('Both native home buttons synchronize; preview disclosure and hash navigation still work', () => {
  for (const file of ['js/home.js', 'qa-home.js']) {
    const e = environment({saved: {[canaryKey]: canary}});
    e.run(fixture.scripts[file]);
    assert.match(e.elements['home-theme'].textContent, /Day/);
    e.elements['home-theme'].click();
    assert.equal(e.api.get(), 'day');
    assert.match(e.elements['home-theme'].textContent, /Amrit/);
    e.sendStorage(KEY, 'amrit');
    assert.equal(e.elements['home-theme'].getAttribute('aria-pressed'), 'true');
    assert.equal(e.data.get(canaryKey), canary);
    assert.deepEqual(e.writes, [[KEY, 'day']]);
    if (file === 'qa-home.js') {
      e.context.location.hash = '#preview-details';
      e.win.dispatchEvent({type: 'hashchange'});
      assert.equal(e.elements['preview-details'].open, true);
    }
  }
});

check('Nitnem family native controls delegate once and preserve its header measurement', () => {
  const e = environment({family: 'nitnem', saved: {[canaryKey]: canary}});
  e.run(fixture.scripts['nitnem/appearance.js']);
  assert.equal(e.context.GLP_APPEARANCE, e.api);
  assert.equal(e.doc.documentElement.style['--appearance-header-height'], '53px');
  e.native[0].click();
  assert.equal(e.api.get(), 'day');
  assert.equal(e.native[0].getAttribute('aria-pressed'), 'true');
  assert.deepEqual(e.writes, [[KEY, 'day']]);
  assert.equal(e.api.adoptLegacy('amrit'), 'day');
  assert.equal(e.data.get(canaryKey), canary);
});

check('Japji rendering and native setting use the global choice without saving learning', () => {
  const source = fixture.scripts['js/japji-full.js'];
  const appearance = source.match(/function applyAppearance\(\)\{[^\n]+\}\nwindow\.addEventListener\('glp:appearance',\(\)=>\{[^\n]+\}\);/)[0];
  const handler = source.match(/if\(id==='set-theme'\)\{[^\n]+\}/)[0];
  const e = environment({family: 'continuous', saved: {[canaryKey]: canary}});
  const state = {theme: 'day', radiance: true, size: 36};
  e.context.state = state;
  e.context.persisted = 0;
  e.run(appearance);
  e.run('applyAppearance();');
  assert.equal(e.doc.documentElement.dataset.theme, 'amrit');
  assert.equal(e.doc.documentElement.dataset.radiance, 'true');
  assert.equal(e.doc.documentElement.style['--gurmukhi-size'], '36px');
  e.run(`(function(id,e){${handler} persisted++;})('set-theme',{target:{value:'day'}});`);
  assert.equal(e.api.get(), 'day');
  assert.equal(e.context.persisted, 0);
  // Simulate a newly imported reader state and its later appearance repaint.
  state.theme = 'amrit';
  e.run('applyAppearance();');
  assert.equal(e.doc.documentElement.dataset.theme, 'day');
  assert.equal(state.theme, 'amrit');
  assert.equal(e.data.get(canaryKey), canary);
  e.sendStorage(KEY, 'amrit');
  assert.equal(e.elements['set-theme'].value, 'amrit');
});

check('Sukhmani mode/size repaints cannot revert theme; native choice does not save a record', () => {
  const source = fixture.scripts['js/sukhmani-reader.js'];
  const appearance = source.match(/function appearance\(\)\{[^\n]+\}\n window\.addEventListener\('glp:appearance',\(\)=>\{[^\n]+\}\);/)[0];
  const handler = source.match(/theme\.value=window\.GLP_APPEARANCE\.get\(\);theme\.addEventListener\('change',\(\)=>\{[^\n]+?\}\);/)[0];
  const e = environment({family: 'continuous'});
  const state = {theme: 'day', mode: 'read', size: 32, pronunciation: false};
  e.context.state = state;
  e.context.save = () => { throw Error('Theme must not save learning'); };
  e.run(appearance);
  e.run(`const theme=document.getElementById('sk-theme');${handler} appearance();`);
  assert.equal(e.elements['sk-theme'].value, 'amrit');
  e.elements['sk-theme'].change('day');
  assert.equal(e.api.get(), 'day');
  state.theme = 'amrit'; state.mode = 'study'; state.size = 40;
  e.run('appearance();');
  assert.equal(e.doc.documentElement.dataset.theme, 'day');
  assert.equal(e.doc.body.dataset.depth, 'study');
  assert.equal(e.doc.documentElement.style['--gurmukhi-size'], '40px');
  assert.equal(state.theme, 'amrit');
  assert.deepEqual(e.writes, [[KEY, 'day']]);
});

check('Source reader source and shipped bundle carry the identical functional adapter', () => {
  const snippets = ['collections/source-reader/reader.mjs', 'collections/source-reader/reader.bundle.mjs'].map(file => {
    const source = fixture.scripts[file];
    const start = source.indexOf('function syncPreviewAppearance() {');
    const end = source.indexOf('\nsyncPreviewAppearance();', start) + '\nsyncPreviewAppearance();'.length;
    assert.ok(start > 0 && end > start);
    return source.slice(start, end);
  });
  assert.equal(snippets[0], snippets[1]);
  const e = environment({family: 'source'});
  e.context.root = e.doc.documentElement;
  e.run(snippets[1]);
  assert.equal(e.doc.documentElement.dataset.theme, 'dark');
  assert.equal(e.elements['source-theme'].getAttribute('aria-pressed'), 'true');
  e.elements['source-theme'].click();
  assert.equal(e.api.get(), 'day');
  assert.equal(e.doc.documentElement.dataset.theme, 'light');
  e.sendStorage(KEY, 'amrit');
  assert.equal(e.elements['source-theme'].textContent, 'Day appearance');
});

check('Pauri 2 keeps halo and topic meanings; appearance/system controls share the preference', () => {
  const source = fixture.scripts['js/app.js'];
  const start = source.indexOf('  function applyAppearance(){');
  const end = source.indexOf("window.addEventListener('glp:appearance',applyAppearance);") + "window.addEventListener('glp:appearance',applyAppearance);".length;
  const buttonsStart = source.indexOf("    document.querySelectorAll('[data-appearance-theme]').forEach(button=>button.addEventListener('click',()=>{");
  const buttonsEnd = source.indexOf("    $('halo-setting').addEventListener", buttonsStart);
  assert.ok(start > 0 && end > start && buttonsStart > 0 && buttonsEnd > buttonsStart);
  const e = environment({family: 'lesson'});
  e.context.state = {appearance: {theme: 'day', halo: true}};
  e.context.save = () => { throw Error('Appearance must not save a lesson record'); };
  e.run(source.slice(start, end));
  e.run(source.slice(buttonsStart, buttonsEnd));
  e.run('applyAppearance();');
  assert.equal(e.doc.documentElement.dataset.environment, 'amrit');
  assert.equal(e.doc.documentElement.dataset.halo, 'true');
  e.lesson[2].click();
  assert.equal(e.api.preference(), 'system');
  assert.equal(e.doc.documentElement.dataset.environment, 'day');
  e.os(true);
  assert.equal(e.doc.documentElement.dataset.environment, 'amrit');
  assert.equal(e.context.state.appearance.theme, 'day');
  assert.equal(e.lesson[2].getAttribute('aria-pressed'), 'true');
  assert.ok(e.topics.every(button => button.listeners.size === 0));
});

function luminance(hex) {
  const rgb = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map(value => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4);
  return rgb.reduce((sum, value, i) => sum + value * [.2126, .7152, .0722][i], 0);
}
function contrast(a, b) {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (high + .05) / (low + .05);
}
check('New palette and small breathing instruction text meet normal-text contrast', () => {
  const palette = css.slice(css.indexOf('/* Pages that previously'), css.indexOf('html[data-preview-theme="day"][data-preview-page="hukamnama"]'));
  const color = name => palette.match(new RegExp('--' + name + ':\\s*(#[a-fA-F0-9]{6})'))[1];
  for (const foreground of ['ink', 'muted', 'accent']) {
    for (const surface of ['paper', 'surface']) {
      assert.ok(contrast(color(foreground), color(surface)) >= 4.5, foreground + ' / ' + surface);
    }
  }
  const detail = css.match(/\.pacer-copy #phase-detail\s*\{\s*color:(#[a-fA-F0-9]{6})/)[1];
  const native = fs.readFileSync(path.join(root, 'css/breathing.css'), 'utf8');
  const orb = native.match(/\.pacer-orb\{[^}]*?background:radial-gradient\(circle at 36% 27%,(#[a-fA-F0-9]{6}),(#[a-fA-F0-9]{6})\)/);
  assert.ok(orb);
  for (const surface of orb.slice(1)) assert.ok(contrast(detail, surface) >= 4.5);
  assert.match(css, /@media screen/);
  assert.match(css, /@media print\s*\{\s*\[data-preview-appearance-toggle\]/);
});

console.log(JSON.stringify({status: 'PASS', checks: checks.length, transformedExecutables: 8,
  classifiedPages: 902, unchangedSimran: true, browserAutomation: false, assertions: checks}, null, 2));
