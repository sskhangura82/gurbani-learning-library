/* A source-linked catalog. It never edits scripture, attaches candidate teaching,
   stores reading data, or changes the original readers' saved learning. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const root = document.documentElement;
  const PAGE_SIZE = 24;
  const LEVELS = Object.freeze(['simple', 'detailed', 'deep']);
  const LEVEL_NAMES = Object.freeze({simple: ['Simple', 'ਸਰਲ'], detailed: ['Detailed', 'ਵਿਸਥਾਰ'], deep: ['Deep Study', 'ਡੂੰਘਾ ਅਧਿਐਨ']});
  const FIELD_NAMES = Object.freeze({simpleSummary: 'Simple summaries', directSense: 'Direct readings', closeReading: 'Close readings', context: 'Context', interpretationNotes: 'Interpretation notes', passageExplanation: 'Passage explanations', reflection: 'Reflection'});
  const ROOT_URL = new URL('../../', location.href);
  const DESTINATIONS = Object.freeze({
    'collections/sggs/index.html': {query: ['page', 'unit', 'line'], hash: false},
    'collections/dasam/read.html': {query: ['page', 'unit', 'line'], hash: false},
    'collections/dasam/index.html': {query: [], hash: false},
    'full-japji.html': {query: [], hash: /^#section-[a-z0-9-]+$/},
    'sukhmani.html': {query: [], hash: /^#sukhmani\.[a-z0-9.]+$/},
    'nitnem/index.html': {query: ['bani', 'unit'], hash: false},
    'salok-kabir/index.html': {query: ['bani', 'unit'], hash: false},
    'salok-mahalla9/index.html': {query: ['bani', 'unit'], hash: false},
    'salok-farid/index.html': {query: ['bani', 'unit'], hash: false}
  });
  let catalog = null;
  let collections = new Map();
  let courses = new Map();
  let state = null;
  let resultTotal = 0;

  function need(condition, message) { if (!condition) throw new Error(message); }
  function object(value) { return value !== null && typeof value === 'object' && !Array.isArray(value); }
  function boundedText(value, max = 2000) { return typeof value === 'string' && value.length > 0 && value.length <= max && !/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/u.test(value); }
  function integer(value, min = 0, max = 200000) { return Number.isSafeInteger(value) && value >= min && value <= max; }
  function number(value) { return value.toLocaleString('en-US'); }
  function node(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }
  function validReaderURL(value) {
    need(boundedText(value, 700) && !/[\\\s]/u.test(value) && !/^[a-z][a-z0-9+.-]*:/i.test(value) && !value.startsWith('//'), 'A reader link is unavailable.');
    const url = new URL(value, location.href);
    need(url.origin === ROOT_URL.origin && url.pathname.startsWith(ROOT_URL.pathname), 'A reader link is outside this library.');
    const relative = url.pathname.slice(ROOT_URL.pathname.length);
    const rules = Object.hasOwn(DESTINATIONS, relative) && DESTINATIONS[relative];
    need(rules, 'A reader destination is unavailable.');
    for (const [key, val] of url.searchParams) {
      need(rules.query.includes(key) && url.searchParams.getAll(key).length === 1, 'A reader location is unavailable.');
      need(/^[a-zA-Z0-9-]{1,80}$/.test(val), 'A reader location is unavailable.');
      if (key === 'page') need(/^[1-9]\d{0,3}$/.test(val), 'A reader page is unavailable.');
      if (key === 'unit' && !relative.startsWith('collections/')) need(/^[1-9]\d{0,3}$/.test(val), 'A study passage is unavailable.');
    }
    need(!url.hash || rules.hash && rules.hash.test(url.hash), 'A reader anchor is unavailable.');
    return url.href;
  }
  function readerLink(path, label, className) {
    const anchor = node('a', className, label);
    anchor.href = validReaderURL(path);
    return anchor;
  }
  function hasNativeStudy(group) { return group.lessonId !== null; }
  function pageLabel(collection, group) {
    const first = group.pages[0], last = group.pages[group.pages.length - 1];
    return `${collection.locator} ${first}${first === last ? '' : '–' + last}`;
  }
  function collectionById(id) { const value = collections.get(id); need(value, 'That collection is not available.'); return value; }
  function groupById(collection, id) { return collection.groupIndex.get(id); }

  function validateCatalog(value) {
    need(object(value) && value.schema === 'glp.full-granth-curriculum.v1' && value.status === 'INCOMPLETE_TEACHING', 'The catalog version could not be checked.');
    need(JSON.stringify(value.languages) === JSON.stringify(['en', 'pa']) && JSON.stringify(value.levels) === JSON.stringify(LEVELS), 'The teaching levels could not be checked.');
    need(Array.isArray(value.collections) && value.collections.length === 2 && Array.isArray(value.companionCourses) && value.companionCourses.length <= 30, 'The catalog is incomplete.');
    const checkedCourses = new Map();
    for (const course of value.companionCourses) {
      need(object(course) && boundedText(course.id, 80) && !checkedCourses.has(course.id) && object(course.title) && boundedText(course.title.en, 300) && boundedText(course.title.pa, 300), 'An existing reader could not be checked.');
      need(integer(course.authoredStudies, 0, 2000) && integer(course.lineMeaningPairs, 0, 10000) && boundedText(course.editionId, 160) && object(course.fieldCoverage), 'A reader coverage record could not be checked.');
      need(course.status === 'EXISTING_DRAFT_IN_ITS_OWN_EDITION' && course.qualifiedReview === 'PENDING', 'A reader review record could not be checked.');
      validReaderURL(course.readerPath);
      for (const [field, counts] of Object.entries(course.fieldCoverage)) need(Object.hasOwn(FIELD_NAMES, field) && object(counts) && integer(counts.en, 0, course.authoredStudies) && integer(counts.pa, 0, course.authoredStudies), 'A reader language record could not be checked.');
      checkedCourses.set(course.id, course);
    }
    const checkedCollections = new Map();
    for (const collection of value.collections) {
      need(object(collection) && ['sggs', 'dasam'].includes(collection.id) && !checkedCollections.has(collection.id), 'A collection could not be checked.');
      need(object(collection.title) && boundedText(collection.title.en, 300) && boundedText(collection.title.pa, 300) && boundedText(collection.editionId, 200), 'The collection name could not be checked.');
      need(collection.locator === (collection.id === 'sggs' ? 'Ang' : 'Page'), 'The collection locator could not be checked.');
      need(object(collection.counts) && integer(collection.counts.units, 1, 20000) && integer(collection.counts.lines, 1) && integer(collection.counts.pages, 1, 2000), 'The source coverage could not be checked.');
      need(Array.isArray(collection.sections) && collection.sections.length > 0 && collection.sections.length <= 100 && Array.isArray(collection.groups) && collection.groups.length === collection.counts.units, 'The source groups are incomplete.');
      const sections = new Map();
      for (const section of collection.sections) {
        need(object(section) && boundedText(section.id, 80) && !sections.has(section.id) && boundedText(section.title, 700), 'A section could not be checked.');
        sections.set(section.id, section);
      }
      const groups = new Map(); let rows = 0, admitted = 0, companionGroups = 0;
      for (const group of collection.groups) {
        need(object(group) && /^[A-Z0-9]{1,20}$/.test(group.id) && !groups.has(group.id) && sections.has(group.sectionId), 'A source group could not be checked.');
        need(integer(group.lineCount, 1, 2000) && Array.isArray(group.lineIds) && group.lineIds.length === group.lineCount && new Set(group.lineIds).size === group.lineCount && group.lineIds.every(id => /^[A-Z0-9]{1,20}$/.test(id)), 'Source row identities could not be checked.');
        need(Array.isArray(group.pages) && group.pages.length > 0 && group.pages.every(page => integer(page, 1, collection.counts.pages)), 'Source page labels could not be checked.');
        need(boundedText(group.firstLine, 20000) && /^[a-f0-9]{64}$/.test(group.unitSha256), 'The original opening line could not be checked.');
        const reader = new URL(validReaderURL(group.readerPath));
        need(reader.pathname === new URL(collection.id === 'sggs' ? '../sggs/index.html' : '../dasam/read.html', location.href).pathname && reader.searchParams.get('unit') === group.id && reader.searchParams.get('page') === String(group.pages[0]), 'A full-reader source location could not be checked.');
        need(group.lessonId === null || boundedText(group.lessonId, 160), 'A lesson identity could not be checked.');
        need(object(group.levels) && object(group.review) && group.review.qualified === 'PENDING', 'A lesson status could not be checked.');
        for (const language of ['en', 'pa']) {
          need(object(group.levels[language]), 'Language availability could not be checked.');
          for (const level of LEVELS) need(group.levels[language][level] === (group.lessonId === null ? 'MISSING' : 'DRAFT'), 'A lesson status is inconsistent.');
        }
        need(Array.isArray(group.companions) && group.companions.length <= 500, 'The study companions could not be checked.');
        for (const companion of group.companions) {
          need(object(companion) && checkedCourses.has(companion.courseId) && boundedText(companion.title, 600) && boundedText(companion.sourceEditionId, 200), 'An existing study could not be checked.');
          need(companion.status === 'COMPANION_ONLY' && ['RAW_EXACT_SEQUENCE', 'PAUSE_MARK_PROJECTION'].includes(companion.relation) && ['WHOLE_GROUP', 'PARTIAL_GROUP'].includes(companion.scope), 'A companion status could not be checked.');
          need(integer(companion.coveredRows, 1, group.lineCount), 'Companion scope could not be checked.');
          if (companion.entryMode === 'CHOOSE_PASSAGE_IN_READER') need(boundedText(companion.navigationNote, 1200), 'The companion navigation instructions are unavailable.');
          else if (companion.navigationNote !== undefined) need(boundedText(companion.navigationNote, 1200), 'The companion navigation instructions could not be checked.');
          validReaderURL(companion.readerPath);
        }
        rows += group.lineCount; admitted += Number(hasNativeStudy(group)); companionGroups += Number(group.companions.length > 0);
        groups.set(group.id, group);
      }
      need(rows === collection.counts.lines && admitted === collection.counts.admittedDraftGroups && companionGroups === collection.counts.companionGroups && collection.counts.qualifiedApprovedGroups === 0 && collection.counts.missingTeachingGroups === collection.groups.length - admitted, 'The coverage totals are inconsistent.');
      checkedCollections.set(collection.id, {...collection, sectionIndex: sections, groupIndex: groups});
    }
    return {collections: checkedCollections, courses: checkedCourses};
  }

  async function readCatalog() {
    const expectedBytes = Number(root.dataset.catalogBytes), expectedHash = root.dataset.catalogSha256;
    need(integer(expectedBytes, 1, 20 * 1024 * 1024) && /^[a-f0-9]{64}$/.test(expectedHash), 'The catalog verification details are unavailable.');
    need(typeof globalThis.crypto?.subtle?.digest === 'function', 'This browser cannot verify the study catalog.');
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 25000);
    try {
      const response = await fetch(new URL('catalog.json', location.href), {credentials: 'omit', cache: 'no-store', redirect: 'error', signal: controller.signal});
      need(response.ok && !response.redirected && response.body, 'The study catalog could not be loaded.');
      const length = response.headers.get('content-length'), encoding = response.headers.get('content-encoding');
      if (length !== null && (!encoding || encoding === 'identity')) need(/^\d+$/.test(length) && Number(length) === expectedBytes, 'The catalog download is incomplete.');
      const bytes = new Uint8Array(expectedBytes), reader = response.body.getReader(); let offset = 0;
      try {
        while (true) {
          const {done, value} = await reader.read(); if (done) break;
          need(value instanceof Uint8Array && offset + value.length <= expectedBytes, 'The catalog download is larger than expected.');
          bytes.set(value, offset); offset += value.length;
        }
      } catch (error) { await reader.cancel().catch(() => {}); throw error; }
      finally { reader.releaseLock(); }
      need(offset === expectedBytes, 'The catalog download is incomplete.');
      const digest = await crypto.subtle.digest('SHA-256', bytes);
      const actual = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
      need(actual === expectedHash, 'The downloaded catalog does not match this library version.');
      return JSON.parse(new TextDecoder('utf-8', {fatal: true}).decode(bytes));
    } finally { clearTimeout(timeout); }
  }

  function defaultState(collection = 'sggs') { return {collection, unit: null, section: '', page: '', query: '', study: 'all', list: 1}; }
  function parseRoute(search) {
    need(search.length <= 1200, 'This study link is too long. Clear the filters to begin again.');
    const params = new URLSearchParams(search), allowed = ['collection', 'unit', 'section', 'page', 'q', 'study', 'list'];
    for (const key of params.keys()) need(allowed.includes(key) && params.getAll(key).length === 1, 'This study link contains an unsupported or repeated setting. Clear the filters to begin again.');
    const next = defaultState(params.get('collection') || 'sggs');
    const collection = collectionById(next.collection);
    next.unit = params.get('unit') || null;
    next.section = params.get('section') || '';
    next.page = params.get('page') || '';
    next.query = (params.get('q') || '').trim();
    next.study = params.get('study') || 'all';
    if (params.has('list')) {
      need(/^[1-9]\d{0,4}$/.test(params.get('list')), 'That result page is not available. Clear the filters to begin again.');
      next.list = Number(params.get('list'));
    }
    need(!next.unit || groupById(collection, next.unit), 'That source group is not in this collection. Choose the collection again or clear the filters.');
    need(!next.section || collection.sectionIndex.has(next.section), 'That section is not in this collection. Clear the filters to begin again.');
    need(!next.page || /^[1-9]\d{0,3}$/.test(next.page) && Number(next.page) <= collection.counts.pages, `Enter a ${collection.locator.toLowerCase()} from 1 to ${collection.counts.pages}.`);
    need(next.query.length <= 160 && !/[\u0000-\u001f\u007f]/u.test(next.query), 'The search text is not available. Use up to 160 visible characters.');
    need(['all', 'available', 'native'].includes(next.study), 'That study filter is not available. Clear the filters to begin again.');
    return next;
  }
  function serialize(next) {
    const params = new URLSearchParams({collection: next.collection});
    if (next.unit) params.set('unit', next.unit);
    if (next.section) params.set('section', next.section);
    if (next.page) params.set('page', next.page);
    if (next.query) params.set('q', next.query);
    if (next.study !== 'all') params.set('study', next.study);
    if (next.list !== 1) params.set('list', String(next.list));
    return '?' + params.toString();
  }
  function selectedGroups(collection, next) {
    const query = next.query.toLocaleLowerCase('en-US');
    return collection.groups.filter(group => (!next.section || group.sectionId === next.section)
      && (!next.page || group.pages.includes(Number(next.page)))
      && (next.study !== 'available' || hasNativeStudy(group) || group.companions.length > 0)
      && (next.study !== 'native' || hasNativeStudy(group))
      && (!query || group.firstLine.toLocaleLowerCase('en-US').includes(query) || group.id.toLocaleLowerCase('en-US').includes(query)
        || collection.sectionIndex.get(group.sectionId).title.toLocaleLowerCase('en-US').includes(query)));
  }
  function routeFailure(error) {
    $('route-error').textContent = error instanceof Error ? error.message : 'This study link is unavailable. Clear the filters to begin again.';
    $('route-error').hidden = false;
    $('results').replaceChildren(); $('selected-reading').replaceChildren();
    $('library-content').hidden = true;
    $('result-count').textContent = ''; $('result-page').textContent = '';
    $('previous-results').disabled = true; $('next-results').disabled = true;
    $('load-status').textContent = 'No passage has been selected from this link.';
    state = null;
  }
  function updateControls(collection, next) {
    for (const id of ['sggs', 'dasam']) $('choose-' + id).setAttribute('aria-pressed', String(id === next.collection));
    const section = $('section'); section.replaceChildren(node('option', '', 'All sections'));
    section.firstChild.value = '';
    for (const entry of collection.sections) {
      const option = node('option', '', entry.title); option.value = entry.id; section.append(option);
    }
    section.value = next.section;
    $('query').value = next.query; $('source-page').value = next.page; $('study').value = next.study;
    $('source-page-label').textContent = collection.locator;
    $('source-page').max = String(collection.counts.pages);
    $('source-page').setAttribute('aria-label', collection.locator + ' number, or leave empty for all');
    const context = $('collection-context');
    context.replaceChildren(document.createTextNode(`${number(collection.counts.units)} complete source groups · ${collection.locator === 'Ang' ? 'Angs' : 'Pages'} 1–${collection.counts.pages}. `));
    context.append(readerLink(collection.id === 'sggs' ? '../sggs/index.html' : '../dasam/read.html', 'Open the full original reader'));
  }
  function renderResults(collection, groups, next) {
    resultTotal = groups.length;
    const pages = Math.max(1, Math.ceil(resultTotal / PAGE_SIZE));
    need(next.list <= pages, 'That result page no longer has passages. Clear the filters or start at the first result page.');
    $('results-heading').textContent = next.study === 'all' ? 'Passages to explore' : 'Available study';
    $('result-count').textContent = `${number(resultTotal)} ${resultTotal === 1 ? 'group' : 'groups'}`;
    const fragment = document.createDocumentFragment();
    const visible = groups.slice((next.list - 1) * PAGE_SIZE, next.list * PAGE_SIZE);
    for (const group of visible) {
      const choose = node('button', 'result-button'); choose.type = 'button';
      choose.dataset.unit = group.id; choose.setAttribute('aria-pressed', String(group.id === next.unit));
      choose.append(node('span', 'result-context', `${collection.sectionIndex.get(group.sectionId).title} · ${pageLabel(collection, group)}`));
      const opening = node('span', 'result-line gurmukhi', group.firstLine); opening.lang = 'pa-Guru'; choose.append(opening);
      const foot = node('span', 'result-foot');
      foot.append(node('span', '', `${number(group.lineCount)} source rows · ${group.id}`));
      if (hasNativeStudy(group)) foot.append(node('span', 'available-label', 'Three-level draft'));
      else if (group.companions.length > 0) foot.append(node('span', 'available-label', 'Existing study companion'));
      else foot.append(node('span', '', 'Original text'));
      choose.append(foot); choose.addEventListener('click', () => navigate({...next, unit: group.id}, 'reading'));
      fragment.append(choose);
    }
    if (!visible.length) fragment.append(node('p', 'result-empty', 'No passages match these filters. Try a section name, a different opening word, or clear the filters.'));
    $('results').replaceChildren(fragment);
    $('result-page').textContent = `${next.list} of ${pages}`;
    $('previous-results').disabled = next.list <= 1;
    $('next-results').disabled = next.list >= pages;
  }
  function coverageList(group) {
    const list = node('ul', 'level-list');
    for (const level of LEVELS) {
      const item = node('li', 'level-item');
      const name = node('span', 'level-name', LEVEL_NAMES[level][0]);
      const punjabi = node('span', '', LEVEL_NAMES[level][1]); punjabi.lang = 'pa-Guru'; name.append(punjabi); item.append(name);
      for (const [language, label] of [['en', 'English'], ['pa', 'ਪੰਜਾਬੀ']]) {
        const row = node('div', 'language-status'); const languageLabel = node('span', '', label);
        if (language === 'pa') languageLabel.lang = 'pa-Guru';
        const draft = group.levels[language][level] === 'DRAFT';
        row.append(languageLabel, node('span', draft ? 'draft' : 'pending', draft ? 'Draft available' : 'Teaching pending')); item.append(row);
      }
      list.append(item);
    }
    return list;
  }
  function courseCoverage(course) {
    const detail = node('details', 'companion-details');
    detail.append(node('summary', '', 'Language coverage in this reader'));
    detail.append(node('p', '', `These counts describe ${course.title.en} as a whole, not only the selected passage. Its study fields are not interchangeable with the three levels above.`));
    for (const [field, counts] of Object.entries(course.fieldCoverage)) detail.append(node('p', '', `${FIELD_NAMES[field]}: English ${counts.en}/${course.authoredStudies}; Punjabi ${counts.pa}/${course.authoredStudies}.`));
    return detail;
  }
  function renderReading(collection, group) {
    const target = $('selected-reading');
    if (!group) {
      const intro = node('div', 'empty-reading'); intro.append(node('p', 'eyebrow', 'A place to begin'));
      const title = node('h2', '', 'Choose a passage.'); title.id = 'selected-title'; title.tabIndex = -1;
      intro.append(title, node('p', '', 'Open a source group to read its complete original text and find the study associated with it.'), node('p', 'quiet-note', 'A source group can span more than one Ang or page. The original reader keeps it together.'));
      target.replaceChildren(intro); return;
    }
    const fragment = document.createDocumentFragment();
    fragment.append(node('p', 'eyebrow', pageLabel(collection, group)));
    const title = node('h2', '', collection.sectionIndex.get(group.sectionId).title); title.id = 'selected-title'; title.tabIndex = -1; fragment.append(title);
    fragment.append(node('p', 'selected-context', `Source group ${group.id} · ${number(group.lineCount)} original source rows`));
    fragment.append(node('p', 'source-label', 'First source line'));
    const original = node('p', 'selected-original gurmukhi', group.firstLine); original.lang = 'pa-Guru'; fragment.append(original);
    const actions = node('div', 'reading-actions');
    actions.append(readerLink(group.readerPath, 'Read the complete original', 'reading-action'));
    if (hasNativeStudy(group)) actions.append(readerLink(group.readerPath, 'Open the three-level study', 'secondary-action'));
    fragment.append(actions);
    if (group.pages.length > 1) fragment.append(node('p', 'quiet-note', 'This group continues across page boundaries. The original reader opens all of its rows together.'));
    const study = node('section', 'study-section');
    study.append(node('h3', '', 'Teaching for this source group'));
    study.append(node('p', 'study-introduction', hasNativeStudy(group)
      ? 'The complete original reader has a study disclosure beneath this group. Open it to choose English or Punjabi, then a level.'
      : 'The original text is ready to read. Teaching at these three levels has not yet been attached to this exact source group.'));
    study.append(coverageList(group));
    if (hasNativeStudy(group)) study.append(node('p', 'review-note', 'AI-assisted educational draft. Independent content review and qualified review are pending.'));
    else study.append(node('p', 'review-note', 'A pending level is not counted as a completed lesson.'));
    fragment.append(study);
    const companions = node('section', 'companion-section');
    companions.append(node('h3', '', 'Study in an existing reader'));
    if (group.companions.length) {
      companions.append(node('p', 'companion-introduction', 'These companions open their own source editions and existing teaching. Their text overlaps this group, but they have not been admitted as its three-level lesson.'));
      const list = node('ul', 'companions'), usedCourses = new Set();
      for (const companion of group.companions) {
        const item = node('li'); const course = courses.get(companion.courseId); usedCourses.add(course.id);
        const manualEntry = companion.entryMode === 'CHOOSE_PASSAGE_IN_READER';
        if (manualEntry) item.append(node('p', 'companion-passage-title', `${course.title.en} · ${companion.title}`));
        item.append(readerLink(companion.readerPath, manualEntry ? 'Open Japji reader' : `${course.title.en} · ${companion.title}`, 'companion-link'));
        if (companion.navigationNote) item.append(node('p', 'companion-navigation-note', companion.navigationNote));
        item.append(node('p', 'companion-scope', companion.scope === 'PARTIAL_GROUP' ? `Companion for ${companion.coveredRows} of this group’s ${group.lineCount} source rows` : 'Companion spans this group’s source rows'));
        const details = node('details', 'companion-details'); details.append(node('summary', '', 'Edition and comparison'));
        details.append(node('p', '', companion.relation === 'RAW_EXACT_SEQUENCE'
          ? 'The compared original rows match exactly. This comparison alone does not approve the interpretation or attach it to a different reader.'
          : 'The compared text agrees after the provider’s pause marks and spacing are set aside for comparison. The original texts remain unchanged; this is an edition-comparison candidate.'));
        details.append(node('p', 'edition-value', 'Existing reader edition: ' + companion.sourceEditionId));
        item.append(details); list.append(item);
      }
      if (group.companions.length > 6) {
        const all = node('details', 'companion-details');
        all.append(node('summary', '', `Show all ${group.companions.length} study companions`), list);
        companions.append(all);
      } else companions.append(list);
      for (const id of usedCourses) companions.append(courseCoverage(courses.get(id)));
      companions.append(node('p', 'quiet-note', 'Existing material remains educational draft content. Review of a source match and review of its teaching are separate.'));
    } else companions.append(node('p', 'companion-introduction', 'No existing teaching companion has a sufficiently specific recorded match here. You can continue reading the complete original or use the Bani study library below.'));
    fragment.append(companions);
    const edition = node('section', 'edition-section'), detail = node('details');
    detail.append(node('summary', '', 'Source and scope'));
    detail.append(node('p', 'edition-value', 'Full-reader edition: ' + collection.editionId));
    detail.append(node('p', '', 'The source group and page labels follow the named digital edition. A source-group count is not a count of verses or independently identified compositions.'));
    detail.append(node('p', '', 'This catalog does not settle attribution differences or change source text. The original reader carries its source notice and recorded limits.'));
    edition.append(detail); fragment.append(edition);
    target.replaceChildren(fragment);
  }
  function renderCourses() {
    const container = $('course-list'); if (!container) return;
    const fragment = document.createDocumentFragment();
    for (const course of courses.values()) {
      const article = node('article', 'course-card');
      const title = node('h3'); title.append(readerLink(course.readerPath, course.title.en));
      const punjabi = node('p', 'course-pa', course.title.pa); punjabi.lang = 'pa-Guru';
      article.append(title, punjabi, node('p', 'course-summary', `${number(course.authoredStudies)} passage-study drafts · ${number(course.lineMeaningPairs)} English/Punjabi line notes`), courseCoverage(course));
      fragment.append(article);
    }
    container.replaceChildren(fragment); $('existing-courses').hidden = false;
  }
  function render(next, focus) {
    const collection = collectionById(next.collection), groups = selectedGroups(collection, next);
    updateControls(collection, next);
    renderResults(collection, groups, next);
    renderReading(collection, next.unit ? groupById(collection, next.unit) : null);
    state = next;
    $('route-error').hidden = true; $('route-error').textContent = '';
    $('library-content').hidden = false;
    $('load-status').textContent = `${collection.title.en}. ${number(groups.length)} matching source groups. Existing study links retain their original editions.`;
    document.title = next.unit ? `${pageLabel(collection, groupById(collection, next.unit))} · Study · Gurbani Learning Library` : `${collection.title.en} · Study · Gurbani Learning Library`;
    if (focus) {
      const target = $(focus === 'reading' ? 'selected-title' : 'results-heading');
      target.scrollIntoView({block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
      target.focus({preventScroll: true});
    }
  }
  function navigate(next, focus) {
    try {
      const search = serialize(next), checked = parseRoute(search);
      // Check result bounds before changing the address, so invalid actions never
      // leave a new URL pointing at stale content.
      const matches = selectedGroups(collectionById(checked.collection), checked);
      need(checked.list <= Math.max(1, Math.ceil(matches.length / PAGE_SIZE)), 'That result page is not available.');
      const url = new URL(location.href); url.search = search; url.hash = '';
      if (url.href !== location.href) history.pushState(null, '', url);
      render(checked, focus);
    } catch (error) { routeFailure(error); }
  }
  $('appearance').addEventListener('click', event => {
    const dark = root.dataset.theme !== 'dark'; root.dataset.theme = dark ? 'dark' : 'light';
    event.currentTarget.setAttribute('aria-pressed', String(dark));
    event.currentTarget.textContent = dark ? 'Day appearance' : 'Night appearance';
  });
  for (const id of ['sggs', 'dasam']) $('choose-' + id).addEventListener('click', () => { if (catalog) navigate(defaultState(id)); });
  $('filters').addEventListener('submit', event => {
    event.preventDefault(); if (!catalog) return;
    const collection = state?.collection || [...collections.keys()].find(id => $('choose-' + id).getAttribute('aria-pressed') === 'true') || 'sggs';
    navigate({...defaultState(collection), section: $('section').value, page: $('source-page').value, query: $('query').value.trim(), study: $('study').value}, 'results');
  });
  $('clear').addEventListener('click', () => { if (catalog) navigate(defaultState(state?.collection || 'sggs'), 'results'); });
  $('previous-results').addEventListener('click', () => { if (state && state.list > 1) navigate({...state, list: state.list - 1}, 'results'); });
  $('next-results').addEventListener('click', () => { if (state && state.list * PAGE_SIZE < resultTotal) navigate({...state, list: state.list + 1}, 'results'); });
  window.addEventListener('popstate', () => { if (catalog) { try { render(parseRoute(location.search)); } catch (error) { routeFailure(error); } } });

  async function start() {
    try {
      const raw = await readCatalog(), verified = validateCatalog(raw);
      collections = verified.collections; courses = verified.courses; catalog = raw;
      for (const id of ['sggs', 'dasam']) {
        const collection = collections.get(id);
        $('choose-' + id).disabled = false;
        $(id + '-summary').textContent = `${collection.locator === 'Ang' ? 'Angs' : 'Pages'} 1–${collection.counts.pages} · Complete original text`;
      }
      for (const control of $('filters').querySelectorAll('input,select,button')) control.disabled = false;
      renderCourses();
      try { render(parseRoute(location.search)); }
      catch (error) { updateControls(collections.get('sggs'), defaultState()); $('library-content').hidden = false; routeFailure(error); }
      $('browse').setAttribute('aria-busy', 'false');
    } catch (error) {
      catalog = null; state = null;
      $('browse').setAttribute('aria-busy', 'false');
      $('library-content').hidden = true; $('results').replaceChildren(); $('selected-reading').replaceChildren();
      for (const id of ['sggs', 'dasam']) { $('choose-' + id).disabled = true; $(id + '-summary').textContent = 'Study catalog unavailable'; }
      for (const control of $('filters').querySelectorAll('input,select,button')) control.disabled = true;
      $('load-status').textContent = 'The study catalog could not be verified. Reconnect and reload to try again. The original readers are still available from All readings.';
      $('route-error').textContent = error instanceof Error && error.name !== 'AbortError' ? error.message : 'The catalog download was interrupted.';
      $('route-error').hidden = false;
    }
  }
  void start();
})();
