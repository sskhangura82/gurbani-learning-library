// Focused runtime regressions for the Psychology Room appearance bridge.
// Both application scripts run unchanged against synthetic DOM/history/storage.
// No browser, network, real learning records, or filesystem writes are involved.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const appearanceSource = fs.readFileSync(new URL('../tools/preview/appearance.js', import.meta.url), 'utf8');
const roomSource = fs.readFileSync(new URL('../psychology/room.js', import.meta.url), 'utf8');
const THEME_KEY = 'glp001.home.theme';
const LEGACY_THEME_KEY = 'glp001.nitnem.appearance.v1';
const CANARIES = Object.freeze({
  'glp001.continuous.v2': '{"version":2,"theme":"day","notes":{"line":"SYNTHETIC ਪੰਜਾਬੀ reflection"},"bookmarks":["synthetic-line"]}',
  'glp.synthetic.learning-record': '{"reflection":"SYNTHETIC private writing","progress":{"lesson":"synthetic","position":17}}',
});

class Target {
  listeners = new Map();
  addEventListener(type, callback, options = {}) {
    const entries = this.listeners.get(type) || [];
    entries.push({callback, once: Boolean(options.once)});
    this.listeners.set(type, entries);
  }
  dispatchEvent(event) {
    event.target ||= this;
    event.currentTarget = this;
    event.preventDefault ||= () => { event.defaultPrevented = true; };
    for (const entry of [...(this.listeners.get(event.type) || [])]) {
      entry.callback(event);
      if (entry.once) {
        this.listeners.set(event.type, this.listeners.get(event.type).filter(item => item !== entry));
      }
    }
    return !event.defaultPrevented;
  }
}

class Element extends Target {
  constructor(dataset = {}) {
    super();
    this.dataset = {...dataset};
    this.attributes = new Map();
    this.style = {};
    this.hidden = false;
    this.textContent = '';
  }
  setAttribute(name, value) { this.attributes.set(name, String(value)); }
  getAttribute(name) { return this.attributes.get(name) ?? null; }
  hasAttribute(name) { return this.attributes.has(name); }
  click() { this.dispatchEvent({type: 'click'}); }
}

function environment({shared = true, saved = 'amrit', url = 'https://preview.invalid/review/psychology/aa-01.html?theme=night'} = {}) {
  const data = new Map(Object.entries(CANARIES));
  if (saved !== null) data.set(THEME_KEY, saved);
  const initialData = new Map(data), reads = [], writes = [];
  const win = new Target(), doc = new Target(), media = new Target();
  media.matches = false;
  let current = new URL(url), historyIndex = 0;
  const entries = [current.href];
  const location = {
    get href() { return current.href; },
    get pathname() { return current.pathname; },
    get search() { return current.search; },
    get hash() { return current.hash; },
  };
  const history = {
    get length() { return entries.length; },
    replaceState(_state, _unused, next) {
      current = new URL(next, current);
      entries[historyIndex] = current.href;
    },
    pushState(_state, _unused, next) {
      current = new URL(next, current);
      entries.splice(historyIndex + 1);
      entries.push(current.href);
      historyIndex += 1;
    },
  };
  const toggle = new Element();
  const depths = new Map(['simple', 'detail', 'study'].map(depth => [depth, new Element({depth})]));
  const panels = new Map(['simple', 'detail', 'study'].map(depth => [depth, new Element({depthSection: depth})]));
  const anchor = (href, attribute) => {
    const node = new Element();
    let value = href;
    node.setAttribute(attribute, '');
    Object.defineProperty(node, 'href', {
      get: () => new URL(value, current).href,
      set: next => { value = String(next); },
    });
    return node;
  };
  const roomLink = anchor('index.html#areas', 'data-room-link');
  const languageLink = anchor('aa-01-pa.html', 'data-language');
  doc.documentElement = new Element(shared ? {previewPage: 'psychology-room'} : {});
  doc.documentElement.lang = 'en';
  doc.body = new Element();
  doc.readyState = 'loading';
  doc.getElementById = () => null;
  doc.querySelector = selector => selector === '[data-theme-toggle]' ? toggle : null;
  doc.querySelectorAll = selector => ({
    '[data-depth-section]': [...panels.values()],
    '[data-depth]': [...depths.values()],
    'a[data-room-link],a[data-language]': [roomLink, languageLink],
  })[selector] || [];
  const forbidden = name => () => { throw new Error('Unexpected ' + name + ' access'); };
  const context = vm.createContext({
    document: doc, location, history, URL, URLSearchParams,
    localStorage: {
      getItem(key) { reads.push(key); return data.get(key) ?? null; },
      setItem(key, value) { writes.push([key, String(value)]); data.set(key, String(value)); },
      removeItem: forbidden('storage removal'), clear: forbidden('storage clearing'),
    },
    sessionStorage: {getItem: forbidden('session storage'), setItem: forbidden('session storage')},
    fetch: forbidden('network'), indexedDB: {open: forbidden('IndexedDB')},
    matchMedia: () => media,
    CustomEvent: class {
      constructor(type, init = {}) { this.type = type; this.detail = init.detail; }
    },
    addEventListener: win.addEventListener.bind(win),
    dispatchEvent: win.dispatchEvent.bind(win),
  });
  context.window = context;
  const run = (source, filename) => new vm.Script(source, {filename}).runInContext(context, {timeout: 1000});
  if (shared) run(appearanceSource, 'tools/preview/appearance.js');
  run(roomSource, 'psychology/room.js');
  // Match the preview's synchronous shared script, deferred room script, then
  // DOMContentLoaded. The shared controller calls its render again at this point.
  doc.readyState = 'interactive';
  doc.dispatchEvent({type: 'DOMContentLoaded'});
  doc.readyState = 'complete';
  return {
    context, doc, history, panels, depths, roomLink, languageLink, reads, writes, data, initialData,
    url: () => new URL(current),
    clickDepth: depth => depths.get(depth).click(),
    toggle: () => toggle.click(),
    back() {
      assert.ok(historyIndex > 0, 'the test must have a previous history entry');
      current = new URL(entries[--historyIndex]);
      win.dispatchEvent({type: 'popstate', state: null});
    },
    receiveSharedPreference(value) {
      // A real storage event follows a write made in another document. It must
      // not cause this document to echo that write back into localStorage.
      data.set(THEME_KEY, value);
      win.dispatchEvent({type: 'storage', key: THEME_KEY, newValue: value});
    },
  };
}

function assertTheme(env, expected, {explicitURL = true} = {}) {
  const actual = env.doc.documentElement.dataset.theme;
  // The shared controller names the dark palette "amrit"; the room names it
  // "night". Its post-DOMContentLoaded render may use either dark spelling.
  assert.ok(['day', 'night', 'amrit'].includes(actual), 'a supported theme is rendered');
  assert.equal(actual === 'day' ? 'day' : 'night', expected, 'visible theme');
  const urlTheme = env.url().searchParams.get('theme');
  if (explicitURL) assert.equal(urlTheme, expected, 'current URL reflects the effective theme');
  else assert.notEqual(urlTheme, 'day', 'standalone dark default must not retain an old day parameter');
  for (const link of [env.roomLink, env.languageLink]) {
    assert.equal(new URL(link.href).searchParams.get('theme'), expected, 'navigation carries the effective theme');
    assert.ok(new URL(link.href).pathname.startsWith('/review/psychology/'), 'nested preview prefix is preserved');
  }
}

function assertDepth(env, expected) {
  assert.deepEqual([...env.panels].filter(([, panel]) => !panel.hidden).map(([depth]) => depth), [expected]);
  for (const [depth, link] of env.depths) {
    assert.equal(link.getAttribute('aria-current'), String(depth === expected));
  }
}

function assertLearningUntouched(env, themeValue) {
  const expected = new Map(env.initialData);
  if (themeValue !== undefined) expected.set(THEME_KEY, themeValue);
  assert.deepEqual(env.data, expected, 'all non-appearance storage bytes remain unchanged');
  assert.ok(env.reads.every(key => [THEME_KEY, LEGACY_THEME_KEY].includes(key)), 'only standalone appearance preferences are read');
  assert.ok(env.writes.every(([key]) => key === THEME_KEY), 'only the shared theme preference is written');
}

test('Saved Day normalizes a stale night URL, depth links and Back without writing preferences', () => {
  const env = environment({saved: 'day', url: 'https://preview.invalid/review/psychology/aa-01.html?theme=night&depth=detail&from=review#reading'});
  assertTheme(env, 'day');
  assertDepth(env, 'detail');
  assert.equal(env.history.length, 1, 'initial canonicalization replaces the current entry');
  assert.equal(env.url().searchParams.get('from'), 'review');
  assert.equal(new URL(env.languageLink.href).searchParams.get('depth'), 'detail');
  env.clickDepth('study');
  assertTheme(env, 'day');
  assertDepth(env, 'study');
  assert.equal(new URL(env.languageLink.href).searchParams.get('depth'), 'study');
  env.back();
  assertTheme(env, 'day');
  assertDepth(env, 'detail');
  assert.equal(env.history.length, 2, 'Back canonicalization does not append a history entry');
  assert.deepEqual(env.writes, []);
  assertLearningUntouched(env);
});

test('Each explicit Day or Night click writes the shared preference exactly once', () => {
  const env = environment();
  assertTheme(env, 'night');
  assert.deepEqual(env.writes, []);
  env.toggle();
  assertTheme(env, 'day');
  assert.equal(env.context.GLP_APPEARANCE.get(), 'day');
  assert.deepEqual(env.writes, [[THEME_KEY, 'day']]);
  assertLearningUntouched(env, 'day');
  env.toggle();
  assertTheme(env, 'night');
  assert.equal(env.context.GLP_APPEARANCE.get(), 'amrit');
  assert.deepEqual(env.writes, [[THEME_KEY, 'day'], [THEME_KEY, 'amrit']]);
  assert.equal(env.history.length, 1, 'theme clicks replace the current entry');
  assertLearningUntouched(env, 'amrit');
});

test('Back to an older night entry keeps shared Day and normalizes the next depth navigation', () => {
  const env = environment();
  env.clickDepth('detail');
  env.toggle();
  env.clickDepth('study');
  assert.equal(env.history.length, 3);
  env.back();
  assertTheme(env, 'day');
  assertDepth(env, 'detail');
  env.back();
  assertTheme(env, 'day');
  assertDepth(env, 'simple');
  assert.equal(env.history.length, 3, 'normalizing an older entry must not add another');
  env.clickDepth('detail');
  assertTheme(env, 'day');
  assertDepth(env, 'detail');
  assert.deepEqual(env.writes, [[THEME_KEY, 'day']], 'depth and Back do not save preferences');
  assertLearningUntouched(env, 'day');
});

test('A shared appearance update from another document updates URLs without echoing a storage write', () => {
  const env = environment({saved: 'day'});
  env.clickDepth('study');
  env.receiveSharedPreference('amrit');
  assertTheme(env, 'night');
  assertDepth(env, 'study');
  env.receiveSharedPreference('day');
  assertTheme(env, 'day');
  assertDepth(env, 'study');
  assert.deepEqual(env.writes, []);
  assertLearningUntouched(env, 'day');
});

test('Standalone depth and Back follow URL themes and never read or write saved learning data', () => {
  const env = environment({shared: false, url: 'https://preview.invalid/review/psychology/aa-01.html?from=standalone'});
  assertTheme(env, 'night', {explicitURL: false});
  env.clickDepth('detail');
  env.toggle();
  env.clickDepth('study');
  assertTheme(env, 'day');
  env.back();
  assertTheme(env, 'day');
  assertDepth(env, 'detail');
  env.back();
  assertTheme(env, 'night', {explicitURL: false});
  assertDepth(env, 'simple');
  env.clickDepth('detail');
  assertTheme(env, 'night', {explicitURL: false});
  assertDepth(env, 'detail');
  assert.equal(env.url().searchParams.get('from'), 'standalone');
  assert.deepEqual(env.reads, []);
  assert.deepEqual(env.writes, []);
  assertLearningUntouched(env);
});
