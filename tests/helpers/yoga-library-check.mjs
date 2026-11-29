// Validate the yoga & pranayama content library (practice-data/yoga-library).
// The JSON records are the editable source. This checker enforces the content
// rules the app relies on; it writes nothing. Run: node tests/helpers/yoga-library-check.mjs
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

export const ROOT = path.resolve(fileURLToPath(new URL('../../', import.meta.url)));
export const LIBRARY_DIRECTORY = path.join(ROOT, 'practice-data/yoga-library');
export const SCHEMA = 'glp.yoga-library.v1';
const FILES = ['breath.json', 'postures.json', 'topics.json', 'sequences.json', 'sources.json', 'book-coverage.json'];
const ITEM_FILES = {breath: 'breath.json', posture: 'postures.json', topic: 'topics.json', sequence: 'sequences.json'};
const KEYS = {
  breath: ['kind', 'id', 'order', 'group', 'level', 'name', 'sanskrit', 'summary', 'steps', 'rhythm', 'easier', 'skipIf', 'tradition', 'evidence', 'evidenceLevel', 'sourceIds', 'books', 'relatedPracticeId', 'relatedIds', 'hasIntentionalHolds'],
  posture: ['kind', 'id', 'order', 'group', 'level', 'name', 'sanskrit', 'summary', 'steps', 'breathCue', 'hold', 'easier', 'skipIf', 'tradition', 'evidence', 'evidenceLevel', 'sourceIds', 'books', 'relatedIds'],
  topic: ['kind', 'id', 'order', 'group', 'name', 'summary', 'paragraphs', 'sourceIds', 'books', 'relatedIds'],
  sequence: ['kind', 'id', 'order', 'name', 'summary', 'minutes', 'items', 'note', 'sourceIds', 'books', 'relatedIds'],
};
const OPTIONAL_KEYS = {breath: ['evidenceScope'], posture: ['evidenceScope'], topic: [], sequence: []};
const LOCALIZED = {
  breath: ['name', 'summary', 'rhythm', 'easier', 'skipIf', 'tradition', 'evidence'],
  posture: ['name', 'summary', 'breathCue', 'hold', 'easier', 'skipIf', 'tradition', 'evidence'],
  topic: ['name', 'summary'],
  sequence: ['name', 'summary', 'note'],
};
const SOURCE_KEYS = new Set(['id', 'kind', 'cite', 'title', 'year', 'summary', 'url', 'doi', 'pmid', 'pmcid', 'isbn', 'existingAnchor', 'studyGroup']);
const ID = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/u;
const SALIVA_REPORTS = ['study-balasubramanian-2015-ngf', 'study-balasubramanian-2015-proteome', 'study-twal-2016'];
const SALIVA_STUDY_GROUP = 'saliva-pilot-nct02108769';
const KNOWN_HOLD_PRACTICES = new Set(['box-breathing', 'four-seven-eight', 'stepped-breathing', 'thirumoolar', 'hold-after-in', 'hold-after-out']);
// First-person verb endings that mark the speaker's gender (for example ਕਰਾਂਗਾ / ਕਰਦੀ ਹਾਂ).
const GENDERED_FIRST_PERSON = /(?:ਦਾ|ਦੀ|ਿਆ|ਈ) ਹਾਂ(?![਀-੿])|ਾਂਗਾ|ਾਂਗੀ|ਵਾਂਗਾ|ਵਾਂਗੀ|ਊਂਗਾ|ਊਂਗੀ/u;
const STATUSES = new Set(['covered', 'pending-book-photos']);

function fail(message) { throw new Error('Yoga library: ' + message); }
function plain(value, name) {
  if (!value || typeof value !== 'object' || Array.isArray(value) || Object.getPrototypeOf(value) !== Object.prototype) fail(name + ' must be a plain object.');
}
function exactKeys(value, expected, name) {
  plain(value, name);
  const found = Object.keys(value).sort();
  if (JSON.stringify(found) !== JSON.stringify([...expected].sort())) fail(name + ' has missing or unexpected fields.');
}
function requiredAndOptionalKeys(value, required, optional, name) {
  plain(value, name);
  if (required.some(key => !Object.hasOwn(value, key)) || Object.keys(value).some(key => !required.includes(key) && !optional.includes(key))) fail(name + ' has missing or unexpected fields.');
}
export function checkText(value, name, max = 2000) {
  if (typeof value !== 'string' || !value.trim() || value !== value.trim() || value.length > max || /[<>\u0000-\u001f]/u.test(value) || value.includes('  ')) fail(name + ' must be nonempty plain text.');
}
export function checkLocalized(value, name) {
  exactKeys(value, ['en', 'pa'], name);
  checkText(value.en, name + '.en');
  checkText(value.pa, name + '.pa');
  if (!/[਀-੿]/u.test(value.pa)) fail(name + '.pa must be written in Gurmukhi.');
  if (/[A-Za-z]/u.test(value.pa)) fail(name + '.pa must not contain Latin letters.');
  if (/[0-9]/u.test(value.pa)) fail(name + '.pa must use Gurmukhi digits.');
  if (GENDERED_FIRST_PERSON.test(value.pa)) fail(name + '.pa uses a gendered first-person verb.');
}

export async function loadLibrary(directory = LIBRARY_DIRECTORY) {
  const read = async name => JSON.parse(await fs.readFile(path.join(directory, name), 'utf8'));
  const library = await read('library.json');
  const files = {};
  for (const name of FILES) files[name] = await read(name);
  const present = (await fs.readdir(directory)).filter(name => name.endsWith('.json')).sort();
  return {library, files, present};
}

async function sourceAnchors() {
  const html = await fs.readFile(path.join(ROOT, 'practice-sources.html'), 'utf8');
  return new Set([...html.matchAll(/\bid="((?:study|text)-[a-z0-9-]+)"/g)].map(match => match[1]));
}
async function breathingRoomIds() {
  const names = await fs.readdir(path.join(ROOT, 'practice-data/breathing'));
  return new Set(names.filter(name => name.endsWith('.json') && name !== 'interface.json').map(name => name.slice(0, -5)));
}
async function pageExists(href) {
  try { await fs.access(path.join(ROOT, href)); return true; } catch { return false; }
}

export async function validateLibrary(loaded, context = {}) {
  const {library, files, present} = loaded;
  const anchors = context.sourceAnchors ?? await sourceAnchors();
  const roomIds = context.breathingRoomIds ?? await breathingRoomIds();
  exactKeys(library, ['schema', 'meta', 'files'], 'library.json');
  if (library.schema !== SCHEMA) fail('Unsupported schema in library.json.');
  if (JSON.stringify(library.files) !== JSON.stringify(FILES)) fail('library.json must list the six data files in order.');
  if (present && JSON.stringify(present) !== JSON.stringify(['library.json', ...FILES].sort())) fail('Unexpected or missing files in the library folder.');
  const meta = library.meta;
  exactKeys(meta, ['title', 'notice', 'gurmatLinks', 'kinds', 'groups', 'levels', 'evidenceLevels'], 'meta');
  checkLocalized(meta.title, 'meta.title');
  checkLocalized(meta.notice, 'meta.notice');
  if (!/not Sikh practice/u.test(meta.notice.en)) fail('The notice must say these practices are not Sikh practice.');
  for (const link of meta.gurmatLinks) {
    exactKeys(link, ['href', 'label'], 'meta.gurmatLinks');
    checkLocalized(link.label, 'meta.gurmatLinks.label');
    if (!(await pageExists(link.href))) fail('Gurmat link target is missing: ' + link.href);
  }
  for (const table of ['kinds', 'levels', 'evidenceLevels']) for (const [key, label] of Object.entries(meta[table])) checkLocalized(label, 'meta.' + table + '.' + key);
  for (const [kind, groups] of Object.entries(meta.groups)) for (const [key, label] of Object.entries(groups)) checkLocalized(label, 'meta.groups.' + kind + '.' + key);

  for (const name of FILES) if (files[name].schema !== SCHEMA) fail('Unsupported schema in ' + name + '.');

  // Sources
  const sources = new Map();
  for (const source of files['sources.json'].sources) {
    plain(source, 'source');
    if (Object.keys(source).some(key => !SOURCE_KEYS.has(key))) fail('Unexpected source field in ' + source.id + '.');
    if (typeof source.id !== 'string' || !/^(?:book|text|study)-[a-z0-9-]+$/u.test(source.id)) fail('Invalid source id.');
    if (!source.id.startsWith(source.kind + '-')) fail('Source kind does not match id: ' + source.id);
    if (sources.has(source.id)) fail('Duplicate source: ' + source.id);
    checkText(source.cite, source.id + '.cite', 400);
    checkText(source.title, source.id + '.title', 400);
    if (!Number.isSafeInteger(source.year)) fail(source.id + ' needs a year.');
    checkLocalized(source.summary, source.id + '.summary');
    if (source.url !== undefined && !/^https:\/\/[^\s"<>]+$/u.test(source.url)) fail(source.id + ' url must be https.');
    if (source.kind === 'study' && !source.url) fail(source.id + ' needs a link to the study.');
    if (source.doi !== undefined && !/^10\.\d{4,9}\/\S+$/u.test(source.doi)) fail(source.id + ' has a malformed DOI.');
    if (source.pmid !== undefined && !/^\d{6,9}$/u.test(source.pmid)) fail(source.id + ' has a malformed PMID.');
    if (source.studyGroup !== undefined && (source.kind !== 'study' || typeof source.studyGroup !== 'string' || !ID.test(source.studyGroup))) fail(source.id + ' studyGroup must be an ASCII study id on a research source.');
    if (source.existingAnchor !== undefined) {
      if (source.existingAnchor !== 'practice-sources.html#' + source.id) fail(source.id + ' existing anchor must point at its own id.');
      if (!anchors.has(source.id)) fail('Existing anchor is not on the sources page: ' + source.id);
    }
    sources.set(source.id, source);
  }
  // These publications reanalyse the same 20-person trial. Keep their identity
  // together so a count of papers cannot silently become a count of trials.
  for (const id of SALIVA_REPORTS) if (sources.get(id)?.studyGroup !== SALIVA_STUDY_GROUP) fail(id + ' must retain the shared saliva studyGroup.');

  // Items
  const items = new Map();
  const all = [];
  for (const [kind, name] of Object.entries(ITEM_FILES)) {
    const list = files[name].items;
    if (!Array.isArray(list) || !list.length) fail(name + ' must list items.');
    list.forEach((item, index) => {
      requiredAndOptionalKeys(item, KEYS[kind], OPTIONAL_KEYS[kind], name + ' item');
      if (item.kind !== kind) fail(item.id + ' is in the wrong file.');
      if (typeof item.id !== 'string' || !ID.test(item.id)) fail('Invalid item id in ' + name + '.');
      if (items.has(item.id)) fail('Duplicate item id: ' + item.id);
      if (item.order !== index + 1) fail(item.id + ' order must follow file order.');
      items.set(item.id, item);
      all.push(item);
    });
  }
  const used = new Set();
  for (const item of all) {
    const id = item.id;
    for (const field of LOCALIZED[item.kind]) checkLocalized(item[field], id + '.' + field);
    if (!Array.isArray(item.relatedIds) || new Set(item.relatedIds).size !== item.relatedIds.length) fail(id + ' relatedIds must be a list of unique item ids.');
    for (const relatedId of item.relatedIds) {
      if (relatedId === id) fail(id + ' relatedIds must not refer to itself.');
      if (!items.has(relatedId)) fail(id + ' relatedIds names an unknown item: ' + relatedId);
    }
    if (item.kind !== 'sequence' && !meta.groups[item.kind][item.group]) fail(id + ' has an unknown group.');
    if (!Array.isArray(item.sourceIds) || new Set(item.sourceIds).size !== item.sourceIds.length) fail(id + ' sourceIds must be unique.');
    if (item.kind !== 'sequence' && !item.sourceIds.length) fail(id + ' needs at least one source.');
    for (const source of item.sourceIds) {
      if (!sources.has(source)) fail(id + ' cites an unknown source: ' + source);
      used.add(source);
    }
    if (!Array.isArray(item.books)) fail(id + ' books must be a list.');
    for (const pointer of item.books) {
      exactKeys(pointer, ['book', 'topic'], id + '.books');
      if (sources.get(pointer.book)?.kind !== 'book') fail(id + ' points at an unknown book.');
      checkText(pointer.topic, id + '.books.topic', 200);
    }
    if (item.kind === 'breath' || item.kind === 'posture') {
      if (!meta.levels[item.level]) fail(id + ' has an unknown level.');
      if (item.kind === 'posture' && ['retention', 'read-only'].includes(item.level)) fail(id + ' has a breath-only level.');
      if (!meta.evidenceLevels[item.evidenceLevel]) fail(id + ' has an unknown evidence level.');
      if (Object.hasOwn(item, 'evidenceScope')) checkLocalized(item.evidenceScope, id + '.evidenceScope');
      if (item.sanskrit !== null) checkText(item.sanskrit, id + '.sanskrit', 200);
      if (!Array.isArray(item.steps)) fail(id + ' steps must be a list.');
      if (item.level === 'read-only') { if (item.steps.length) fail(id + ' is described only and must not teach steps.'); }
      else if (item.steps.length < 2 || item.steps.length > 12) fail(id + ' needs two to twelve steps.');
      item.steps.forEach((step, index) => checkLocalized(step, id + '.steps[' + index + ']'));
      if (new Set(item.steps.map(step => step.en)).size !== item.steps.length) fail(id + ' repeats a step.');
      if (item.evidenceLevel !== 'none' && !item.sourceIds.some(source => source.startsWith('study-'))) fail(id + ' claims research evidence without citing a study.');
      if (['vigorous', 'retention'].includes(item.level) || item.hasIntentionalHolds === true) {
        if (!/(?:never|do not|don't|avoid)[^.]*\bwater\b/iu.test(item.skipIf.en) || !/ਪਾਣੀ/u.test(item.skipIf.pa) || !/(?:ਕਦੇ|ਨਾ)/u.test(item.skipIf.pa)) fail(id + ' must warn against practising in water in both languages.');
        if (item.skipIf.en.length < 40 || item.skipIf.pa.length < 40) fail(id + ' needs a fuller bilingual caution.');
      }
      if (item.level === 'read-only' && item.skipIf.en.length < 40) fail(id + ' needs a fuller caution.');
    }
    if (item.kind === 'breath') {
      if (typeof item.hasIntentionalHolds !== 'boolean') fail(id + ' hasIntentionalHolds must be boolean.');
      if (KNOWN_HOLD_PRACTICES.has(id) && !item.hasIntentionalHolds) fail(id + ' must declare intentional holds.');
      if (item.hasIntentionalHolds && item.level === 'gentle') fail(id + ' cannot be gentle while teaching intentional holds.');
      if (item.level === 'read-only' && item.hasIntentionalHolds) fail(id + ' describes history only and cannot teach intentional holds.');
      if (item.level === 'retention' && !item.hasIntentionalHolds) fail(id + ' retention practice must declare intentional holds.');
      if (item.level === 'read-only' && item.relatedPracticeId !== null) fail(id + ' is described only and must not link to a breathing-room guide.');
      if (item.relatedPracticeId !== null && !roomIds.has(item.relatedPracticeId)) fail(id + ' links to a missing breathing-room practice.');
    }
    if (item.kind === 'topic') {
      if (!Array.isArray(item.paragraphs) || item.paragraphs.length < 1 || item.paragraphs.length > 8) fail(id + ' needs one to eight paragraphs.');
      item.paragraphs.forEach((paragraph, index) => checkLocalized(paragraph, id + '.paragraphs[' + index + ']'));
    }
    if (item.kind === 'sequence') {
      if (!Number.isSafeInteger(item.minutes) || item.minutes < 1 || item.minutes > 60) fail(id + ' minutes must be 1 to 60.');
      if (!Array.isArray(item.items) || !item.items.some(step => step.ref)) fail(id + ' needs steps that name practices.');
      item.items.forEach((step, index) => {
        exactKeys(step, ['ref', 'note'], id + '.items');
        checkLocalized(step.note, id + '.items[' + index + '].note');
        if (step.ref !== null) {
          if (!items.has(step.ref)) fail(id + ' refers to an unknown item: ' + step.ref);
          const target = items.get(step.ref);
          if (target.kind === 'topic') fail(id + ' includes a topic as an executable routine step.');
          if (target.kind === 'breath' && target.level === 'read-only') fail(id + ' includes a described-only practice.');
        }
      });
    }
  }
  // Validate the full routine graph before checking its depth. In particular,
  // a cycle of any length must fail rather than overflow a recursive renderer.
  const state = new Map();
  const depths = new Map();
  const visitSequence = (sequence, trail = []) => {
    if (state.get(sequence.id) === 'visiting') fail('Routine cycle: ' + [...trail, sequence.id].join(' -> '));
    if (state.get(sequence.id) === 'done') return depths.get(sequence.id);
    state.set(sequence.id, 'visiting');
    let depth = 1;
    for (const step of sequence.items) {
      if (step.ref === null) continue;
      const target = items.get(step.ref);
      if (target.kind === 'sequence') depth = Math.max(depth, 1 + visitSequence(target, [...trail, sequence.id]));
    }
    state.set(sequence.id, 'done');
    depths.set(sequence.id, depth);
    return depth;
  };
  for (const sequence of all.filter(item => item.kind === 'sequence')) visitSequence(sequence);
  for (const [id, depth] of depths) if (depth > 2) fail(id + ' nests sequences too deeply (maximum two sequence levels).');
  for (const id of sources.keys()) if (!used.has(id) && !id.startsWith('book-')) fail('Source is never cited: ' + id);

  // Book coverage
  const coverage = files['book-coverage.json'].books;
  const covered = new Map();
  for (const book of coverage) {
    exactKeys(book, ['book', 'note', 'topics'], 'coverage');
    if (sources.get(book.book)?.kind !== 'book') fail('Coverage names an unknown book.');
    checkLocalized(book.note, 'coverage.' + book.book + '.note');
    const seen = new Set();
    for (const entry of book.topics) {
      exactKeys(entry, ['topic', 'items', 'note', 'status'], 'coverage topic');
      checkText(entry.topic, 'coverage topic', 200);
      if (seen.has(entry.topic)) fail('Repeated coverage topic: ' + entry.topic);
      seen.add(entry.topic);
      if (!STATUSES.has(entry.status)) fail('Unknown coverage status: ' + entry.status);
      if (entry.note !== null) checkLocalized(entry.note, 'coverage note');
      if (entry.status === 'covered' && !entry.items.length) fail('Covered topic lists no items: ' + entry.topic);
      if (entry.status !== 'covered' && (entry.items.length || entry.note === null)) fail('Pending topic must list no items and explain why: ' + entry.topic);
      for (const id of entry.items) {
        if (!items.has(id)) fail('Coverage names an unknown item: ' + id);
        covered.set(book.book + '\u0000' + entry.topic + '\u0000' + id, true);
      }
    }
  }
  for (const source of sources.values()) if (source.kind === 'book' && !coverage.some(book => book.book === source.id)) fail('Book has no coverage record: ' + source.id);
  for (const item of all) for (const pointer of item.books)
    if (!covered.has(pointer.book + '\u0000' + pointer.topic + '\u0000' + item.id)) fail(item.id + ' points at a book topic that coverage does not record.');

  const count = kind => all.filter(item => item.kind === kind).length;
  return {
    breath: count('breath'), posture: count('posture'), topic: count('topic'), sequence: count('sequence'), sources: sources.size,
    coveredTopics: coverage.reduce((sum, book) => sum + book.topics.filter(entry => entry.status === 'covered').length, 0),
    pendingTopics: coverage.reduce((sum, book) => sum + book.topics.filter(entry => entry.status !== 'covered').length, 0),
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const summary = await validateLibrary(await loadLibrary());
  console.log('Yoga library OK: ' + JSON.stringify(summary));
}
