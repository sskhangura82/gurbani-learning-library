// Registry of draft learning modules that sit on top of the connected Mind
// release (the Mind Science gate in tests/helpers/mind-science-scope.mjs).
//
// Register a module once, in tools/learning-modules.json. This file turns that
// manifest into exact file lists. The release gate then:
//   - accepts exactly these files as new application files, and no others;
//   - accepts exactly LEARNING_TOOLS as new tooling, pinned by digest in
//     tests/fixtures/learning-module-tool-digests.json;
//   - requires every module page to be script-free with the strict policy;
//   - requires the generated Mind home entry and nothing else on parent pages;
//   - requires the fresh worker version and the exact offline inventory;
//   - still rejects deleted parent files, changed protected bytes, unknown
//     files inside a module folder, executable additions and cache drift.
//
// Each entry lists its pages by name. There are no folder wildcards: a file
// that is not listed is an undeclared addition and fails the gate.
import fs from 'node:fs';
import {IDEAS_CSP} from './mind-ideas-inventory.mjs';
import {SCIENCE_VERSION,SCIENCE_OFFLINE_ASSETS} from './mind-science-inventory.mjs';

const manifest = JSON.parse(fs.readFileSync(new URL('./learning-modules.json', import.meta.url), 'utf8'));
const IDEA_CONTENT = ['ideas', 'diagrams', 'evidence', 'facts', 'sources', 'links', 'externals', 'questions', 'book-maps'];
const DOORS = ['index', 'questions', 'map', 'evidence', 'sources'];
const NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ROOM = /^psychology\/[a-z0-9]+(?:-[a-z0-9]+)*$/;

function fail(message) { throw new Error('tools/learning-modules.json: ' + message); }
if (manifest.schema !== 'glp.learning-modules.v1') fail('unknown schema');
if (manifest.workerParentVersion !== SCIENCE_VERSION) fail('worker parent must be the connected Mind release');
if (typeof manifest.workerVersion !== 'string' || !/^[0-9.]+-[a-z0-9-]+$/.test(manifest.workerVersion) || manifest.workerVersion === SCIENCE_VERSION) fail('a fresh worker version is required');
const seriesIds = (manifest.series || []).map(s => s.id);

function module(entry) {
  const {id, series, room, question, ideas, extraPages, extraFiles, runtimeFiles, labs} = entry;
  if (!NAME.test(id) || !ROOM.test(room) || !seriesIds.includes(series)) fail('bad module identity: ' + id);
  if (typeof question !== 'string' || !question.trim().endsWith('?')) fail('each module starts from one everyday question: ' + id);
  for (const name of [...ideas, ...extraPages]) if (!NAME.test(name) || DOORS.includes(name)) fail('bad page name in ' + id + ': ' + name);
  for (const name of extraFiles) if (!/^[a-z0-9-]+\.css$/.test(name)) fail('extra files are stylesheets only: ' + name);
  if (!runtimeFiles.every(name => extraFiles.includes(name))) fail('runtime files must be declared files: ' + id);
  if (typeof labs !== 'boolean') fail('labs must be true or false: ' + id);
  const content = [...IDEA_CONTENT, ...(labs ? ['labs'] : [])].map(name => room + '/content/' + name + '.json');
  const pages = [...ideas, ...DOORS, ...extraPages].map(name => room + '/' + name + '.html');
  return Object.freeze({
    id, series, room, question, ideas: Object.freeze([...ideas]),
    pages: Object.freeze([...pages].sort()),
    runtime: Object.freeze([...pages, ...runtimeFiles.map(name => room + '/' + name)].sort()),
    files: Object.freeze([...pages, ...content, room + '/catalog.json', ...extraFiles.map(name => room + '/' + name)].sort()),
  });
}

export const LEARNING_MODULES = Object.freeze(manifest.modules.map(module));
if (new Set(LEARNING_MODULES.map(m => m.id)).size !== LEARNING_MODULES.length) fail('duplicate module id');
if (new Set(LEARNING_MODULES.map(m => m.room)).size !== LEARNING_MODULES.length) fail('one room per module');

// Connected science lessons that registered modules link to. Each one carries a
// generated "Go further" section listing those idea pages (written by
// tools/build-mind-science.py from the same content files). These pages, and
// only these, change in place; tests/learning-modules.mjs checks the two agree.
// Computed on request, so loading the registry alone reads no module content.
// The shared help page gains one child-safety section (checkpoint D cross-review,
// 5 December 2026; Living Wisdom owns the wording, with clinical cross-review).
// These two pages, and only this section, change; removing the section must
// give back the page exactly as it was before.
export const HELP_PAGE_CHANGES = Object.freeze(['psychology/learn/help-pa.html', 'psychology/learn/help.html']);
export const CHILD_SAFETY_BEGIN = '<section id="child-safety" class="urgent-help">';
export function withoutChildSafety(text) {
  const start = text.indexOf(CHILD_SAFETY_BEGIN);
  if (start < 0 || text.indexOf(CHILD_SAFETY_BEGIN, start + 1) >= 0) throw new Error('expected exactly one child-safety section');
  const end = text.indexOf('</section>', start) + '</section>'.length;
  return text.slice(0, start) + text.slice(end);
}
// A second declared section: help by region (founder-authorised update of
// 5 December 2026, Thoughtology lane; contacts checked against official pages
// that day). It sits between the urgent-help and child-safety sections. The
// page may change only by these two sections: removing exactly one of each
// must give back the page exactly as it was before.
export const REGIONAL_HELP_BEGIN = '<section id="help-by-region" class="urgent-help">';
export const REGIONAL_HELP_REGIONS = Object.freeze(['help-us', 'help-canada', 'help-uk', 'help-india', 'help-elsewhere']);
export function withoutRegionalHelp(text) {
  const start = text.indexOf(REGIONAL_HELP_BEGIN);
  if (start < 0 || text.indexOf(REGIONAL_HELP_BEGIN, start + 1) >= 0) throw new Error('expected exactly one regional help section');
  const end = text.indexOf('</section>', start) + '</section>'.length;
  if (text.slice(start + REGIONAL_HELP_BEGIN.length, end).includes('<section')) throw new Error('regional help section must not nest sections');
  return text.slice(0, start) + text.slice(end);
}
export function withoutDeclaredHelpSections(text) {
  return withoutChildSafety(withoutRegionalHelp(text));
}

let backlinkCache = null;
export function learningBacklinkPages() {
  if (backlinkCache) return backlinkCache;
  const pages = new Set();
  const readJson = file => JSON.parse(fs.readFileSync(new URL('../' + file, import.meta.url), 'utf8'));
  for (const m of LEARNING_MODULES) {
    const ideaIds = new Set(readJson(m.room + '/content/ideas.json').ideas.map(i => i.id));
    const externals = new Map(readJson(m.room + '/content/externals.json').externals.map(e => [e.id, e]));
    for (const link of readJson(m.room + '/content/links.json').links) {
      const ext = externals.get(link.to);
      if (!ext || !ideaIds.has(link.from)) continue;
      const parts = [];
      for (const part of (m.room + '/' + ext.href.split('#')[0]).split('/')) part === '..' ? parts.pop() : part !== '.' && parts.push(part);
      const target = parts.join('/');
      if (!/^psychology\/learn\/[a-z0-9-]+\.html$/.test(target) || target === 'psychology/learn/help.html') continue;
      pages.add(target); pages.add(target.replace(/\.html$/, '-pa.html'));
    }
  }
  backlinkCache = Object.freeze([...pages].sort());
  return backlinkCache;
}

// Reviewed practice pages that carry one generated "what science tells us" block
// (tools/learning_nav.py, practiceLinks in the manifest). The release gate
// requires each to equal its reviewed parent plus exactly that block.
const PRACTICE_PAGE = /^[a-z0-9-]+\.html$/;
export const LEARNING_PRACTICE_PAGES = Object.freeze((manifest.practiceLinks || []).map(spec => {
  if (!PRACTICE_PAGE.test(spec.page)) fail('bad practice page: ' + spec.page);
  if (!['breathing', 'meditation', 'sources'].includes(spec.style)) fail('bad practice style: ' + spec.page);
  if (!Array.isArray(spec.items) || !spec.items.length || !spec.items.every(item => Array.isArray(item.ideas) && item.ideas.length)) fail('practice links need ideas: ' + spec.page);
  return spec.page;
}).sort());
if (new Set(LEARNING_PRACTICE_PAGES).size !== LEARNING_PRACTICE_PAGES.length) fail('a practice page is declared twice');

// The start page: one library of every module's everyday questions. It has its
// own room, its pages by name and its curated routes file; nothing else.
function library(entry) {
  if (!entry) fail('the library start page must be registered');
  const {room, pages, content} = entry;
  if (!ROOM.test(room) || LEARNING_MODULES.some(m => m.room === room)) fail('the library needs its own room');
  if (JSON.stringify(pages) !== JSON.stringify(['index'])) fail('the library has one page, index');
  if (JSON.stringify(content) !== JSON.stringify(['routes'])) fail('the library has one content file, routes');
  for (const key of ['title', 'intro']) {
    const value = entry[key] || {};
    if (Object.keys(value).sort().join() !== 'en,pa' || !value.en.trim() || !/[\u0A00-\u0A7F]/.test(value.pa)) fail('the library needs English and Punjabi ' + key);
  }
  const html = pages.map(name => room + '/' + name + '.html');
  return Object.freeze({
    room, pages: Object.freeze(html), runtime: Object.freeze(html),
    files: Object.freeze([...html, ...content.map(name => room + '/content/' + name + '.json')].sort()),
  });
}
export const LEARNING_LIBRARY = library(manifest.library);

// The World Wisdom library: its own room, every page by name, its registries and
// content files, and one stylesheet. Built only by tools/build-wisdom.py, which
// refuses unverified quotations, Gurbani text written outside the Gurbani lane,
// instructions for supervised breathing practices and broken links. Its pages and
// stylesheet are on the phone-preview list and in the offline cache; its registry
// and content JSON (build inputs) stay out of the cache. Its canonical hub is
// linked from the main library, phone preview, Mind home and Start Anywhere.
const WISDOM_CONTENT = /^(?:registry|content)\/[a-z]+$/;
function wisdom(entry) {
  if (!entry) return Object.freeze({room: 'wisdom', pages: Object.freeze([]), runtime: Object.freeze([]), files: Object.freeze([])});
  const {room, pages, content, extraFiles} = entry;
  if (room !== 'wisdom') fail('the World Wisdom library lives in wisdom/');
  if (!Array.isArray(pages) || !pages.length || new Set(pages).size !== pages.length || !pages.every(n => NAME.test(n))) fail('bad World Wisdom page list');
  if (!pages.includes('index')) fail('the World Wisdom library needs an index page');
  if (!Array.isArray(content) || !content.length || !content.every(n => WISDOM_CONTENT.test(n))) fail('bad World Wisdom content list');
  if (JSON.stringify(extraFiles) !== JSON.stringify(['wisdom.css'])) fail('the World Wisdom library has one stylesheet, wisdom.css');
  const html = pages.map(n => room + '/' + n + '.html');
  return Object.freeze({
    room, pages: Object.freeze([...html].sort()),
    runtime: Object.freeze([...html, room + '/wisdom.css'].sort()),
    files: Object.freeze([...html, ...content.map(n => room + '/' + n + '.json'), room + '/wisdom.css'].sort()),
  });
}
export const WISDOM = wisdom(manifest.wisdom);
export const WISDOM_PAGES = WISDOM.pages;

// Living Wisdom sequences existing teaching into practical learning journeys.
// Its exact application files and runtime assets remain distinct from the
// source JSON used to build them. No folder glob grants publication scope.
function journeys(entry) {
  if (!entry) return Object.freeze({room: 'psychology/living-wisdom', pages: Object.freeze([]), runtime: Object.freeze([]), files: Object.freeze([])});
  const {room, pages, content, extraFiles, door} = entry;
  if (room !== 'psychology/living-wisdom') fail('Living Wisdom lives in psychology/living-wisdom/');
  const expectedPages = ['index', 'anger-and-repair', 'thinking-in-circles', 'values-into-action', 'learn-and-remember', 'raising-a-hard-subject', 'apology-and-repair', 'family-expectations', 'receiving-correction', 'saying-no', 'reaching-out-again', 'repair-with-a-child', 'after-a-slip', 'ageing-parent-care', 'when-a-loved-one-uses-again', 'friendship-after-big-changes', 'curriculum', 'sources', 'method'];
  if (!Array.isArray(pages) || JSON.stringify(pages) !== JSON.stringify(expectedPages)) fail('Living Wisdom needs its exact declared page list');
  if (JSON.stringify(content) !== JSON.stringify(['foundation', 'journeys', 'sources'])) fail('Living Wisdom needs foundation, journeys and sources content');
  if (JSON.stringify(extraFiles) !== JSON.stringify(['living-wisdom.css'])) fail('Living Wisdom has one stylesheet, living-wisdom.css');
  if (!door || Object.keys(door).sort().join() !== 'intro,label,title' || Object.values(door).some(value => typeof value !== 'string' || !value.trim() || /[<>]/.test(value))) fail('Living Wisdom needs a plain-text draft door');
  if (door.label !== 'DRAFT · INDEPENDENT REVIEW PENDING') fail('Living Wisdom door must retain its independent-review status');
  const html = pages.map(name => room + '/' + name + '.html');
  const styles = extraFiles.map(name => room + '/' + name);
  return Object.freeze({
    room, pages: Object.freeze([...html].sort()),
    runtime: Object.freeze([...html, ...styles].sort()),
    files: Object.freeze([...html, ...content.map(name => room + '/content/' + name + '.json'), ...styles].sort()),
  });
}
export const JOURNEYS = journeys(manifest.journeys);
export const JOURNEY_PAGES = JOURNEYS.pages;

// The Gurbani workstream has its own root room and bilingual teaching. Its
// exact files share the static-page delivery contract without becoming a Mind
// module or widening the psychology module path grammar.
export const GURMAT_STEMS = Object.freeze(['index', 'mind-and-haumai', 'five-thieves', 'naam-and-attention', 'hukam-and-responsibility', 'virtues-in-life', 'seva-and-sangat', 'daily-path', 'words-in-context', 'sources']);
function gurmat(entry) {
  if (!entry || Object.keys(entry).sort().join() !== 'content,extraFiles,pages,room' || entry.room !== 'gurmat') fail('Gurmat needs its exact root-room registration');
  const pages = GURMAT_STEMS.flatMap(name => [name, name + '-pa']);
  const content = ['guide', 'sources', ...GURMAT_STEMS.filter(name => !['index', 'sources'].includes(name))];
  if (JSON.stringify(entry.pages) !== JSON.stringify(pages)) fail('Gurmat needs its exact bilingual page list');
  if (JSON.stringify(entry.content) !== JSON.stringify(content)) fail('Gurmat needs its exact teaching and source inputs');
  if (JSON.stringify(entry.extraFiles) !== JSON.stringify(['gurmat.css'])) fail('Gurmat has one stylesheet, gurmat.css');
  const html = pages.map(name => 'gurmat/' + name + '.html');
  const runtime = [...html, 'gurmat/gurmat.css'].sort();
  return Object.freeze({
    room: 'gurmat', pages: Object.freeze([...html].sort()),
    runtime: Object.freeze(runtime),
    files: Object.freeze([...runtime, ...content.map(name => 'gurmat/content/' + name + '.json')].sort()),
  });
}
export const GURMAT = gurmat(manifest.gurmat);
export const GURMAT_PAGES = GURMAT.pages;

// Only these two entrances receive the generated Gurmat doorway. Removing the
// exact block must recover every inherited byte. The source-home gate compares
// against its immutable parent; the preview-template test does the same.
export const GURMAT_HOME_PAGES = Object.freeze(['index.html', 'tools/preview/guide.template']);
export const GURMAT_HOME_BEGIN = '<!-- gurmat-guide-door:start -->';
export const GURMAT_HOME_END = '<!-- gurmat-guide-door:end -->';
const GURMAT_HOME_ANCHORS = Object.freeze({
  'index.html': '<section class="today-quiet" aria-labelledby="quiet-title">',
  'tools/preview/guide.template': '<section class="home-rooms" id="rooms" aria-labelledby="rooms-title">',
});
export function gurmatHomeBlock(page) {
  if (!GURMAT_HOME_PAGES.includes(page)) fail('undeclared Gurmat doorway page: ' + page);
  const body = page === 'index.html'
    ? '<section class="availability-note" aria-labelledby="gurmat-guide-title"><span class="availability-label">GURMAT · DAILY LIVING</span><h2 id="gurmat-guide-title">Understand the mind. Carry the learning into life.</h2><p>Study haumai, the five thieves, Naam, Hukam, virtues and seva through complete Gurbani passages. Find a daily path through reading, remembrance and reflection.</p><p><a class="primary-link" href="gurmat/index.html">Explore in English →</a> · <a href="gurmat/index-pa.html" lang="pa">ਪੰਜਾਬੀ ਵਿੱਚ ਪੜ੍ਹੋ →</a></p><p>Educational study drafts · Independent review pending.</p></section>'
    : '<section class="home-discover" aria-labelledby="gurmat-guide-title"><div class="quiet-heading"><p class="smallline">GURMAT · DAILY LIVING</p><h2 id="gurmat-guide-title">Bring Gurbani into daily life.</h2></div><div class="discover-list"><a href="gurmat/index.html"><span class="discover-name">Explore the Gurmat guide</span><span class="discover-copy">The mind, Naam, Hukam, virtues, seva and a daily reading path · Study drafts</span></a><a href="gurmat/index-pa.html" lang="pa"><span class="discover-name">ਗੁਰਮਤਿ ਅਧਿਐਨ ਪੰਜਾਬੀ ਵਿੱਚ</span><span class="discover-copy">ਮਨ, ਨਾਮ, ਹੁਕਮ, ਗੁਣ, ਸੇਵਾ ਅਤੇ ਰੋਜ਼ਾਨਾ ਪਾਠ ਦਾ ਰਾਹ · ਅਧਿਐਨ ਡ੍ਰਾਫਟ</span></a></div></section>';
  return GURMAT_HOME_BEGIN + body + GURMAT_HOME_END;
}
export function gurmatHomePage(page, source) {
  if (typeof source !== 'string' || !GURMAT_HOME_PAGES.includes(page)) fail('Gurmat doorway needs a declared page and source text');
  const block = gurmatHomeBlock(page), anchor = GURMAT_HOME_ANCHORS[page];
  const count = value => source.split(value).length - 1;
  const starts = count(GURMAT_HOME_BEGIN), ends = count(GURMAT_HOME_END);
  if (starts || ends) {
    if (starts !== 1 || ends !== 1 || count(block) !== 1) fail('Gurmat doorway must match its exact generated block');
    source = source.replace(block, '');
  }
  if (source.split(anchor).length !== 2) fail('Gurmat doorway needs one exact declared anchor');
  return source.replace(anchor, block + anchor);
}

// One additional, explicitly declared navigation block; the separate Gurmat
// doorway is preserved byte-for-byte. Both surfaces lead to the same hub.
export const WORLD_WISDOM_HOME_BEGIN = '<!-- world-wisdom-door:start -->';
export const WORLD_WISDOM_HOME_END = '<!-- world-wisdom-door:end -->';
const WORLD_WISDOM_HOME_ANCHORS = Object.freeze({
  'index.html': '</section>\n\n<section data-view-panel="read" hidden aria-labelledby="read-title">',
  'tools/preview/guide.template': '  <a href="listen/index.html"><span class="discover-name">Listen Along',
});
export function worldWisdomHomeBlock(page) {
  if (!GURMAT_HOME_PAGES.includes(page)) fail('undeclared World Wisdom doorway page: ' + page);
  if (!WISDOM.runtime.includes('wisdom/index.html')) fail('World Wisdom hub is not registered for delivery');
  const body = page === 'index.html'
    ? '<section class="availability-note" aria-labelledby="world-wisdom-title"><span class="availability-label">LEARN ACROSS TRADITIONS · STUDY DRAFT</span><h2 id="world-wisdom-title">World Wisdom <span lang="pa">ਵਿਸ਼ਵ ਗਿਆਨ</span></h2><p>Explore scriptures, philosophers, poets and teachers in their own contexts. Current lessons are in English and await independent review.</p><p><a id="world-wisdom-card" class="primary-link" href="wisdom/index.html">Open World Wisdom <span aria-hidden="true">→</span></a></p></section>'
    : '<a id="world-wisdom-card" href="wisdom/index.html"><span class="discover-name">World Wisdom <span lang="pa">ਵਿਸ਼ਵ ਗਿਆਨ</span></span><span class="discover-copy">Scriptures, philosophers, poets and teachers in their own contexts · English study drafts; independent review pending</span></a>';
  return WORLD_WISDOM_HOME_BEGIN + body + WORLD_WISDOM_HOME_END + '\n';
}
export function worldWisdomHomePage(page, source) {
  if (typeof source !== 'string' || !GURMAT_HOME_PAGES.includes(page)) fail('World Wisdom doorway needs a declared page and source text');
  const block = worldWisdomHomeBlock(page), anchor = WORLD_WISDOM_HOME_ANCHORS[page];
  const count = value => source.split(value).length - 1;
  const starts = count(WORLD_WISDOM_HOME_BEGIN), ends = count(WORLD_WISDOM_HOME_END);
  if (starts || ends) {
    if (starts !== 1 || ends !== 1 || count(block) !== 1) fail('World Wisdom doorway must match its exact generated block');
    source = source.replace(block, '');
  }
  if (source.split(anchor).length !== 2) fail('World Wisdom doorway needs one exact declared anchor');
  return source.replace(anchor, block + anchor);
}
export function learningHomePage(page, source) {
  return worldWisdomHomePage(page, gurmatHomePage(page, source));
}

// Application files added by all registered modules, the start page, World
// Wisdom, the Living Wisdom foundation and the distinct Gurmat guide.
export const LEARNING_ADDITIONS = Object.freeze([...LEARNING_MODULES.flatMap(m => m.files), ...LEARNING_LIBRARY.files, ...WISDOM.files, ...JOURNEYS.files, ...GURMAT.files].sort());
// Every cached module, start and journey page, for page-safety and preview checks.
export const LEARNING_PAGES = Object.freeze([...LEARNING_MODULES.flatMap(m => m.pages), ...LEARNING_LIBRARY.pages, ...WISDOM_PAGES, ...JOURNEY_PAGES, ...GURMAT_PAGES].sort());
// Parent pages that carry the one generated entry block (and nothing else new).
export const LEARNING_ENTRY_PAGES = Object.freeze([...manifest.entry.pages].sort());
// New tooling that builds and checks the modules. Byte-pinned by the gate.
export const LEARNING_TOOLS = Object.freeze([
  'tools/build-mind-ideas.py', 'tools/mind_diagrams.py', 'tools/mind-ideas-inventory.mjs',
  'tools/thoughtology-inventory.mjs', 'tools/learning-modules.mjs', 'tools/learning-modules.json',
  'tools/learning_nav.py', 'tools/preview/learning-pages.json', 'tools/build-start-anywhere.py',
  'tools/build-wisdom.py', 'tools/build-life-journeys.py', 'tools/build-gurmat-guide.mjs',
].sort());
// Module pages use the same closed, script-free policy as the Mind pages.
export const LEARNING_CSP = IDEAS_CSP;

// Offline: the learning layer is a fresh worker release on top of the
// connected Mind release. It adds the module pages, the start page and the
// stylesheets they load; build inputs (content JSON, catalogs) stay out of the cache.
export const LEARNING_VERSION = manifest.workerVersion;
export const LEARNING_OFFLINE_ADDITIONS = Object.freeze([...LEARNING_MODULES.flatMap(m => m.runtime), ...LEARNING_LIBRARY.runtime, ...WISDOM.runtime, ...JOURNEYS.runtime, ...GURMAT.runtime].map(name => './' + name).sort());
// The current release: what sw.js must declare today.
export const CURRENT_WORKER_VERSION = LEARNING_VERSION;
export const CURRENT_OFFLINE_ASSETS = Object.freeze([...SCIENCE_OFFLINE_ASSETS, ...LEARNING_OFFLINE_ADDITIONS].sort());
if (new Set(CURRENT_OFFLINE_ASSETS).size !== CURRENT_OFFLINE_ASSETS.length) fail('offline asset collision');
