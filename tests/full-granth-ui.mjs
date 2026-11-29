// Focused UI contract checks against the actual classic script and catalog.
// The small DOM below checks behavior and text placement, not browser layout,
// native control rendering, Safari, assistive technology, or device acceptance.
import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs/promises';
import vm from 'node:vm';
import {createHash, webcrypto} from 'node:crypto';

const read = name => fs.readFile(new URL('../' + name, import.meta.url), 'utf8');
const [script, html, css, catalogText] = await Promise.all([
  'collections/learning/learning.js', 'collections/learning/index.html',
  'collections/learning/learning.css', 'collections/learning/catalog.json'
].map(read));
const catalogBytes = Buffer.from(catalogText);
const catalog = JSON.parse(catalogText);
const startAnchor = '  void start();';
assert.equal(script.split(startAnchor).length - 1, 1, 'one explicit startup call is exposed only inside this test VM');
const instrumented = script.replace(startAnchor, `  globalThis.UI_TEST = {
    validateCatalog, validReaderURL, parseRoute, selectedGroups, defaultState,
    render, navigate, routeFailure, readCatalog, start,
    install(value) { const checked = validateCatalog(value); collections = checked.collections; courses = checked.courses; catalog = value; },
    collection(id) { return collections.get(id); }
  };`);

class Element {
  constructor(tagName, document) {
    this.tagName = tagName.toLowerCase(); this.ownerDocument = document;
    this.children = []; this.attributes = new Map(); this.dataset = {};
    this.listeners = new Map(); this.className = ''; this.value = '';
    this.hidden = false; this.disabled = false; this._text = ''; this._id = '';
  }
  set id(value) { this._id = value; this.ownerDocument.elements.set(value, this); }
  get id() { return this._id; }
  set textContent(value) { this.children = []; this._text = String(value); }
  get textContent() { return this._text + this.children.map(child => child.textContent).join(''); }
  set innerHTML(_) { throw Error('Unsafe DOM HTML assignment'); }
  set outerHTML(_) { throw Error('Unsafe DOM HTML assignment'); }
  append(...children) {
    for (const child of children) {
      if (child.tagName === '#fragment') { this.append(...child.children); child.children = []; }
      else { this.children.push(child); child.parentNode = this; }
    }
  }
  replaceChildren(...children) { this.children = []; this._text = ''; this.append(...children); }
  get firstChild() { return this.children[0] || null; }
  setAttribute(name, value) { this.attributes.set(name, String(value)); }
  getAttribute(name) { return this.attributes.get(name) ?? null; }
  addEventListener(name, handler) { if (!this.listeners.has(name)) this.listeners.set(name, []); this.listeners.get(name).push(handler); }
  fire(name) { for (const handler of this.listeners.get(name) || []) handler({currentTarget: this, preventDefault() {}}); }
  querySelectorAll(selector) {
    const names = selector.split(',');
    return descendants(this).filter(child => names.includes(child.tagName));
  }
  scrollIntoView() { this.ownerDocument.lastScrolled = this; }
  focus() { this.ownerDocument.activeElement = this; }
}
function descendants(element) { return element.children.flatMap(child => [child, ...descendants(child)]); }
function classNodes(element, name) { return descendants(element).filter(child => child.className.split(/\s+/).includes(name)); }

function harness({search = '', bytes = catalogBytes, advertisedBytes = bytes.length} = {}) {
  const document = {
    elements: new Map(), title: '', activeElement: null,
    getElementById(id) { return this.elements.get(id) || null; },
    createElement(name) {
      assert.ok(!['script', 'iframe', 'object', 'embed', 'img'].includes(name.toLowerCase()), 'catalog rendering creates no executable or fetching elements');
      return new Element(name, this);
    },
    createDocumentFragment() { return new Element('#fragment', this); },
    createTextNode(text) { const child = new Element('#text', this); child.textContent = text; return child; },
    write() { throw Error('Unsafe document.write'); }
  };
  Object.defineProperty(document, 'cookie', {get() { throw Error('Unexpected cookie read'); }, set() { throw Error('Unexpected cookie write'); }});
  document.documentElement = new Element('html', document);
  document.documentElement.dataset = {
    theme: 'dark',
    catalogBytes: html.match(/data-catalog-bytes="(\d+)"/)[1],
    catalogSha256: html.match(/data-catalog-sha256="([a-f0-9]+)"/)[1]
  };
  for (const match of html.matchAll(/<([a-z][a-z0-9-]*)\b([^>]*\bid="([^"]+)"[^>]*)>/gi)) {
    const child = new Element(match[1], document); child.id = match[3];
    child.hidden = /\shidden(?:\s|$)/.test(match[2]); child.disabled = /\sdisabled(?:\s|$)/.test(match[2]);
    const pressed = match[2].match(/aria-pressed="([^"]+)"/); if (pressed) child.setAttribute('aria-pressed', pressed[1]);
  }
  const $ = id => document.getElementById(id);
  $('filters').append(...['section', 'query', 'source-page', 'study', 'find', 'clear'].map($));
  const location = {href: 'https://example.test/glp001-iphone-test/collections/learning/index.html' + search, search};
  const calls = {fetch: [], history: [], listeners: new Map()};
  const context = {
    document, location, URL, URLSearchParams, TextDecoder, TextEncoder,
    Uint8Array, AbortController, crypto: webcrypto, setTimeout, clearTimeout,
    matchMedia: () => ({matches: true}),
    fetch: async (url, options) => {
      calls.fetch.push({url: String(url), options});
      return new Response(bytes, {status: 200, headers: {'content-length': String(advertisedBytes)}});
    },
    history: {pushState(_state, _title, url) { calls.history.push(String(url)); location.href = String(url); location.search = new URL(url).search; }},
    window: {addEventListener(name, handler) { calls.listeners.set(name, handler); }},
    console
  };
  for (const name of ['localStorage', 'sessionStorage']) Object.defineProperty(context, name, {get() { throw Error('Unexpected personal storage use'); }});
  vm.createContext(context, {codeGeneration: {strings: false, wasm: false}});
  vm.runInContext(instrumented, context, {filename: 'collections/learning/learning.js', timeout: 5000});
  return {api: context.UI_TEST, document, calls, location, $};
}

test('The actual catalog download is bounded, digest-checked and has no authenticated or cross-site request', async () => {
  const h = harness();
  const read = await h.api.readCatalog();
  assert.equal(read.schema, 'glp.full-granth-curriculum.v1');
  assert.equal(h.calls.fetch.length, 1);
  assert.equal(h.calls.fetch[0].url, 'https://example.test/glp001-iphone-test/collections/learning/catalog.json');
  assert.equal(h.calls.fetch[0].options.credentials, 'omit');
  assert.equal(h.calls.fetch[0].options.redirect, 'error');
  assert.equal(h.calls.fetch[0].options.cache, 'no-store');
  const changed = Buffer.from(catalogBytes); changed[changed.length - 2] ^= 1;
  await assert.rejects(() => harness({bytes: changed}).api.readCatalog(), /does not match/);
  await assert.rejects(() => harness({bytes: catalogBytes.subarray(0, catalogBytes.length - 1), advertisedBytes: catalogBytes.length}).api.readCatalog(), /incomplete/);
  await assert.rejects(() => harness({advertisedBytes: catalogBytes.length + 1}).api.readCatalog(), /incomplete/);
});

test('The closed URL resolver accepts all real reader paths and rejects unsafe or unsupported destinations', () => {
  const h = harness(); h.api.install(catalog);
  let checked = 0;
  for (const collection of catalog.collections) for (const group of collection.groups) {
    h.api.validReaderURL(group.readerPath); checked += 1;
    for (const companion of group.companions) { h.api.validReaderURL(companion.readerPath); checked += 1; }
  }
  for (const course of catalog.companionCourses) { h.api.validReaderURL(course.readerPath); checked += 1; }
  assert.equal(checked, 11865);
  for (const url of ['https://evil.test/foo', '//evil.test/foo', 'javascript:alert(1)',
    '../../private-library/index.html', '../../nitnem/index.html?bani=jaap&unit=x',
    '../../nitnem/index.html?bani=jaap&unit=1&unit=2', '../../sukhmani.html#javascript:alert(1)',
    '../../nitnem/index.html?bani=jaap&redirect=https://evil.test', '..\\sggs\\index.html']) {
    assert.throws(() => h.api.validReaderURL(url), /unavailable|outside/, url);
  }
});

test('Catalog validation refuses invented approval, inconsistent level counts and broken source ownership', () => {
  const h = harness(); h.api.validateCatalog(catalog);
  const mutate = edit => { const value = structuredClone(catalog); edit(value); assert.throws(() => h.api.validateCatalog(value)); };
  mutate(value => { value.collections[1].groups[0].levels.en.simple = 'DRAFT'; });
  mutate(value => { value.collections[0].groups[0].levels.pa.deep = 'APPROVED'; });
  mutate(value => { value.companionCourses[0].qualifiedReview = 'APPROVED'; });
  mutate(value => { value.collections[0].groups[0].sectionId = 'foreign-section'; });
  mutate(value => { value.collections[0].groups[0].readerPath = '../sggs/index.html?page=1&unit=LLL'; });
  mutate(value => { value.collections[0].groups[0].lineIds.pop(); });
  mutate(value => { value.collections[0].groups[0].companions[0].status = 'ADMITTED'; });
});

test('Route parsing preserves source identity and rejects duplicate, foreign and out-of-range locations', () => {
  const h = harness(); h.api.install(catalog);
  assert.equal(h.api.parseRoute('?collection=sggs&unit=LLL').unit, 'LLL');
  assert.equal(h.api.parseRoute('?collection=dasam&unit=KKH').unit, 'KKH');
  assert.equal(h.api.parseRoute('?collection=sggs&page=1430').page, '1430');
  for (const search of ['?collection=x', '?collection=sggs&unit=KKH', '?collection=sggs&unit=DMP&unit=LLL',
    '?collection=sggs&page=1431', '?collection=dasam&page=0', '?collection=sggs&study=approved',
    '?collection=sggs&unsupported=1', '?collection=sggs&list=-1', '?collection=sggs&section=unknown']) {
    assert.throws(() => h.api.parseRoute(search), /not|unsupported|from|available/, search);
  }
});

test('The existing-study filter includes companions while only DMP and LLL qualify as native three-level drafts', () => {
  const h = harness(); h.api.install(catalog);
  const sggs = h.api.collection('sggs'), dasam = h.api.collection('dasam');
  const native = h.api.selectedGroups(sggs, {...h.api.defaultState('sggs'), study: 'native'});
  assert.deepEqual(Array.from(native, group => group.id), ['DMP', 'LLL']);
  assert.equal(h.api.selectedGroups(dasam, {...h.api.defaultState('dasam'), study: 'native'}).length, 0);
  const available = ['sggs', 'dasam'].flatMap(id => Array.from(h.api.selectedGroups(h.api.collection(id), {...h.api.defaultState(id), study: 'available'})));
  assert.equal(available.length, 637);
  assert.ok(available.every(group => group.lessonId !== null || group.companions.length > 0));
  assert.ok(available.some(group => group.lessonId === null && group.companions.length > 0));
  const search = h.api.selectedGroups(sggs, {...h.api.defaultState(), query: 'LLL'});
  assert.deepEqual(Array.from(search, group => group.id), ['LLL']);
  const spanning = sggs.groups.find(group => group.pages.length > 1);
  const page = h.api.selectedGroups(sggs, {...h.api.defaultState(), page: String(spanning.pages.at(-1))});
  assert.ok(page.some(group => group.id === spanning.id && group.lineCount === spanning.lineCount), 'page filtering keeps the whole source group');
});

test('The rendered study keeps original text intact, six level/language statuses separate and the result list bounded', () => {
  const h = harness(); h.api.install(catalog);
  h.api.render(h.api.parseRoute('?collection=sggs&unit=LLL'));
  const original = catalog.collections[0].groups.find(group => group.id === 'LLL');
  const displayed = classNodes(h.$('selected-reading'), 'selected-original');
  assert.equal(displayed.length, 1); assert.equal(displayed[0].textContent, original.firstLine);
  assert.equal(classNodes(h.$('selected-reading'), 'level-item').length, 3);
  assert.equal(classNodes(h.$('selected-reading'), 'language-status').length, 6);
  assert.equal(classNodes(h.$('selected-reading'), 'draft').length, 6);
  assert.ok(h.$('results').children.length <= 30);
  h.api.render(h.api.parseRoute('?collection=dasam&unit=QED'));
  assert.equal(classNodes(h.$('selected-reading'), 'draft').length, 0);
  assert.equal(classNodes(h.$('selected-reading'), 'pending').length, 6);
  assert.match(h.$('selected-reading').textContent, /have not been admitted/);
});

test('Japji links explicitly open Contents in the existing reader instead of claiming a working passage anchor', () => {
  const h = harness(); h.api.install(catalog);
  h.api.render(h.api.parseRoute('?collection=sggs&unit=DMP'));
  const manual = catalog.collections[0].groups.find(group => group.id === 'DMP').companions.filter(companion => companion.courseId === 'japji');
  assert.equal(manual.length, 3);
  const links = classNodes(h.$('selected-reading'), 'companion-link').filter(link => link.textContent === 'Open Japji reader');
  assert.equal(links.length, 3);
  assert.ok(links.every(link => link.href === 'https://example.test/glp001-iphone-test/full-japji.html'));
  for (const companion of manual) {
    assert.equal(companion.entryMode, 'CHOOSE_PASSAGE_IN_READER');
    assert.match(companion.navigationNote, /Open Contents/);
    assert.ok(h.$('selected-reading').textContent.includes(companion.navigationNote));
    assert.ok(classNodes(h.$('selected-reading'), 'companion-passage-title').some(title => title.textContent.endsWith(companion.title)));
  }
});

test('Invalid navigation clears and hides stale text; recovery and direct selection restore focus and a shareable route', () => {
  const h = harness(); h.api.install(catalog);
  h.api.navigate({...h.api.defaultState('sggs'), unit: 'DMP'}, 'reading');
  assert.equal(h.$('library-content').hidden, false);
  assert.ok(h.$('selected-reading').textContent.includes('DMP'));
  assert.equal(h.document.activeElement.id, 'selected-title');
  const before = h.calls.history.length;
  h.api.navigate({...h.api.defaultState('sggs'), unit: 'DOESNOTEXIST'}, 'reading');
  assert.equal(h.$('library-content').hidden, true);
  assert.equal(h.$('selected-reading').textContent, '');
  assert.equal(h.$('results').children.length, 0);
  assert.equal(h.$('route-error').hidden, false);
  assert.equal(h.calls.history.length, before, 'invalid navigation does not replace the last valid address');
  h.api.navigate({...h.api.defaultState('sggs'), unit: 'LLL'}, 'reading');
  assert.equal(h.$('library-content').hidden, false);
  assert.equal(h.$('route-error').hidden, true);
  assert.equal(new URL(h.location.href).searchParams.get('unit'), 'LLL');
  assert.equal(h.document.activeElement.id, 'selected-title');
});

test('Text payloads cannot create executable elements, personal storage writes or dynamic HTML', () => {
  const value = structuredClone(catalog);
  const marker = '<img src=x onerror="globalThis.unwanted=1">';
  value.collections[0].groups[0].firstLine = marker; // Synthetic hostile text, not a source amendment.
  const h = harness(); h.api.install(value);
  h.api.render(h.api.parseRoute('?collection=sggs&unit=DMP'));
  assert.equal(classNodes(h.$('selected-reading'), 'selected-original')[0].textContent, marker);
  assert.ok(!descendants(h.$('selected-reading')).some(element => ['img', 'script', 'iframe', 'object', 'embed'].includes(element.tagName)));
  assert.equal(h.calls.fetch.length, 0, 'rendering does not request source links or providers');
  assert.equal(h.calls.history.length, 0, 'rendering alone does not change the address');
});

test('A failed catalog verification removes prior rendered availability and source text', async () => {
  const changed = Buffer.from(catalogBytes); changed[changed.length - 2] ^= 1;
  const h = harness({bytes: changed}); h.api.install(catalog);
  h.api.render(h.api.parseRoute('?collection=sggs&unit=DMP'));
  await h.api.start();
  assert.equal(h.$('library-content').hidden, true);
  assert.equal(h.$('results').textContent, ''); assert.equal(h.$('selected-reading').textContent, '');
  assert.equal(h.$('choose-sggs').disabled, true); assert.equal(h.$('choose-dasam').disabled, true);
  assert.match(h.$('load-status').textContent, /could not be verified/);
});

test('The long detail panel uses normal document flow, and HTML pins match the exact catalog and script', () => {
  const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(match => match[1].split(',').some(selector => selector.trim() === '.selected-reading'));
  assert.ok(rules.some(match => /position\s*:\s*static\b/.test(match[2])), 'normal flow prevents an oversized detail panel becoming unreachable');
  assert.ok(rules.every(match => !/position\s*:\s*(sticky|fixed)\b/.test(match[2])), 'the detail panel cannot be pinned above its lower content');
  assert.ok(!/\.selected-reading[^{}]*\{[^{}]*overflow(?:-y)?\s*:\s*(auto|scroll)/.test(css), 'the fix does not introduce a second reading scroll area');
  assert.ok(html.includes('data-catalog-sha256="' + createHash('sha256').update(catalogBytes).digest('hex') + '"'));
  assert.ok(html.includes('data-catalog-bytes="' + catalogBytes.length + '"'));
  assert.ok(html.includes('integrity="sha384-' + createHash('sha384').update(script).digest('base64') + '"'));
});
