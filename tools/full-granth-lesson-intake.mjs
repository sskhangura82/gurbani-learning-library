// Source-bound draft intake. A structural pass is never editorial approval.
import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {SOURCES} from '../collections/source-reader/source-lock.mjs';
import {verifyManifest, verifyChunk, verifiedSourceIdentity} from '../collections/source-reader/core.mjs';

const ROOT = new URL('../', import.meta.url);
const LEVELS = ['simple', 'detailed', 'deep'];
const LANGUAGES = ['en', 'pa'];
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const need = (condition, code) => { if (!condition) throw Error(code); };
const hash = value => createHash('sha256').update(value).digest('hex');
function object(value, fields, code = 'INTAKE_SCHEMA') {
  need(value && typeof value === 'object' && !Array.isArray(value), code);
  need(same(Object.keys(value).sort(), [...fields].sort()), code);
}
function prose(value, code = 'INTAKE_TEXT', min = 1, max = 12000) {
  need(typeof value === 'string' && value.trim().length >= min && value.length <= max, code);
  need(!/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\u202a-\u202e\u2066-\u2069\ufffd]/u.test(value), code);
  for (const char of value) need(char.codePointAt(0) < 0xd800 || char.codePointAt(0) > 0xdfff, code);
  need(!/^(?:TODO|TBD|PENDING|MISSING|INSERT(?: HERE)?|PLACEHOLDER|\.\.\.)$/i.test(value.trim()), code);
}
function bilingual(value, min = 1) {
  object(value, LANGUAGES);
  for (const lang of LANGUAGES) prose(value[lang], 'INTAKE_BILINGUAL_PROSE', min);
  need(/[A-Za-z]/.test(value.en) && /[\u0a00-\u0a7f]/u.test(value.pa), 'INTAKE_BILINGUAL_PROSE');
}
function ids(value, allowed, code) {
  need(Array.isArray(value) && value.length && new Set(value).size === value.length
    && value.every(id => allowed.includes(id))
    && same(value, allowed.filter(id => value.includes(id))), code);
}
function safeReference(value) {
  need(typeof value === 'string' && value.length > 0 && value.length <= 2400
    && value === value.trim() && !/[\u0000-\u0020\u007f]/u.test(value), 'INTAKE_SOURCE_URL');
  let url;
  try { url = new URL(value); } catch { throw Error('INTAKE_SOURCE_URL'); }
  need(url.protocol === 'https:' && !url.username && !url.password, 'INTAKE_SOURCE_URL');
}

export async function verifiedGroup(collectionId, unitId, {root = ROOT} = {}) {
  need(Object.hasOwn(SOURCES, collectionId), 'INTAKE_COLLECTION');
  need(typeof unitId === 'string' && /^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/.test(unitId), 'INTAKE_UNIT');
  const binding = SOURCES[collectionId];
  const sourceDirectory = new URL('collections/source-reader/', root);
  const manifestURL = new URL(binding.path, sourceDirectory);
  const manifest = await verifyManifest(await fs.readFile(manifestURL), binding);
  const descriptor = manifest.units.find(unit => unit.id === unitId);
  need(descriptor, 'INTAKE_UNKNOWN_UNIT');
  const chunkInfo = manifest.chunks.find(chunk => chunk.id === descriptor.chunkId);
  const chunk = await verifyChunk(await fs.readFile(new URL(chunkInfo.path, manifestURL)), chunkInfo, manifest);
  const unit = chunk.units.find(item => item.id === unitId);
  const identity = verifiedSourceIdentity(manifest, unit);
  return {manifest, unit, identity};
}

export async function authoringTemplate(collectionId, unitId) {
  const {unit, identity} = await verifiedGroup(collectionId, unitId);
  return {
    schema: 'glp.full-granth-lesson-draft.v1', status: 'AI_ASSISTED_DRAFT',
    publicationAllowed: false, identity, original: unit,
    title: {en: '', pa: ''},
    author: {name: '', method: 'ORIGINAL_SOURCE_GROUNDED_EXPLANATION'},
    sources: [{id: 'original', kind: 'ORIGINAL_EDITION',
      label: SOURCES[collectionId].title + ' · Shabad OS 5.0.0-next.0',
      url: 'https://www.shabados.com/docs/database/sources/',
      locator: 'Source group ' + unitId + '; ' + SOURCES[collectionId].locator + ' ' + [...new Set(unit.lines.map(row => row.page))].join(', '),
      inspection: 'PINNED_ORIGINAL_VERIFIED', inspectedAt: null}],
    sections: [], wordNotes: [], reflection: {en: '', pa: ''},
    review: {independentEditorial: 'PENDING', qualifiedGurbani: 'PENDING', qualifiedPunjabi: 'PENDING'},
    rights: {kind: 'ORIGINAL_EXPLANATION', copiedModernCommentary: false}
  };
}

export async function validateDraft(draft, {root = ROOT} = {}) {
  object(draft, ['schema', 'status', 'publicationAllowed', 'identity', 'original', 'title', 'author',
    'sources', 'sections', 'wordNotes', 'reflection', 'review', 'rights']);
  need(draft.schema === 'glp.full-granth-lesson-draft.v1' && draft.status === 'AI_ASSISTED_DRAFT'
    && draft.publicationAllowed === false, 'INTAKE_DRAFT_ONLY');
  object(draft.identity, ['collectionId', 'editionId', 'manifestSha256', 'unitId', 'unitSha256']);
  const {unit, identity} = await verifiedGroup(draft.identity.collectionId, draft.identity.unitId, {root});
  need(same(draft.identity, identity), 'INTAKE_SOURCE_IDENTITY');
  need(same(draft.original, unit), 'INTAKE_ORIGINAL_CHANGED');
  bilingual(draft.title);
  object(draft.author, ['name', 'method']); prose(draft.author.name, 'INTAKE_AUTHOR', 1, 240);
  need(draft.author.method === 'ORIGINAL_SOURCE_GROUNDED_EXPLANATION', 'INTAKE_AUTHOR');
  object(draft.review, ['independentEditorial', 'qualifiedGurbani', 'qualifiedPunjabi']);
  need(Object.values(draft.review).every(status => status === 'PENDING'), 'INTAKE_REVIEW_CANNOT_SELF_APPROVE');
  object(draft.rights, ['kind', 'copiedModernCommentary']);
  need(draft.rights.kind === 'ORIGINAL_EXPLANATION' && draft.rights.copiedModernCommentary === false, 'INTAKE_RIGHTS');
  need(Array.isArray(draft.sources) && draft.sources.length >= 2 && draft.sources.length <= 32, 'INTAKE_RESEARCH_SOURCES');
  const sources = new Map();
  for (const source of draft.sources) {
    object(source, ['id', 'kind', 'label', 'url', 'locator', 'inspection', 'inspectedAt']);
    need(typeof source.id === 'string' && /^[a-z0-9][a-z0-9.-]{0,79}$/.test(source.id)
      && !sources.has(source.id), 'INTAKE_SOURCE_ID');
    prose(source.label); prose(source.locator); safeReference(source.url);
    if (source.id === 'original') {
      need(source.kind === 'ORIGINAL_EDITION' && source.inspection === 'PINNED_ORIGINAL_VERIFIED'
        && source.url === 'https://www.shabados.com/docs/database/sources/'
        && source.inspectedAt === null, 'INTAKE_ORIGINAL_REFERENCE');
    } else {
      need(['COMMENTARY', 'HISTORICAL_RESEARCH', 'LEXICON'].includes(source.kind)
        && source.inspection === 'AUTHOR_REPORTS_INSPECTED', 'INTAKE_INSPECTION');
      need(typeof source.inspectedAt === 'string' && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(source.inspectedAt)
        && !Number.isNaN(Date.parse(source.inspectedAt)) && new Date(source.inspectedAt).toISOString() === source.inspectedAt
        && Date.parse(source.inspectedAt) <= Date.now(), 'INTAKE_INSPECTION_DATE');
    }
    sources.set(source.id, source);
  }
  need(sources.has('original'), 'INTAKE_ORIGINAL_REFERENCE');
  const lineIds = unit.lines.map(row => row.id), owned = [], sectionIds = new Set();
  need(Array.isArray(draft.sections) && draft.sections.length && draft.sections.length <= unit.lines.length, 'INTAKE_SECTIONS');
  for (const section of draft.sections) {
    object(section, ['id', 'title', 'lineIds', ...LEVELS]);
    need(typeof section.id === 'string' && /^[a-z0-9][a-z0-9.-]{0,79}$/.test(section.id)
      && !sectionIds.has(section.id), 'INTAKE_SECTION_ID');
    sectionIds.add(section.id); bilingual(section.title); ids(section.lineIds, lineIds, 'INTAKE_SECTION_LINES');
    owned.push(...section.lineIds);
    const levelBodies = new Map();
    for (const level of LEVELS) {
      need(Array.isArray(section[level]) && section[level].length > 0 && section[level].length <= 200, 'INTAKE_MISSING_LEVEL');
      const covered = new Set();
      for (const paragraph of section[level]) {
        object(paragraph, ['text', 'lineIds', 'sourceIds']); bilingual(paragraph.text, 12);
        ids(paragraph.lineIds, section.lineIds, 'INTAKE_PARAGRAPH_LINES');
        for (const id of paragraph.lineIds) covered.add(id);
        need(Array.isArray(paragraph.sourceIds) && paragraph.sourceIds.includes('original')
          && new Set(paragraph.sourceIds).size === paragraph.sourceIds.length
          && paragraph.sourceIds.every(id => sources.has(id)), 'INTAKE_PARAGRAPH_SOURCES');
      }
      need(section.lineIds.every(id => covered.has(id)), 'INTAKE_LEVEL_COVERAGE');
      if (level !== 'simple') need(section[level].some(paragraph => paragraph.sourceIds.some(id => id !== 'original')), 'INTAKE_RESEARCH_REFERENCE');
      for (const language of LANGUAGES) {
        const body = section[level].map(paragraph => paragraph.text[language]).join('\n').trim();
        const key = language + ':' + body;
        need(!levelBodies.has(key), 'INTAKE_DEPTHS_MUST_DIFFER'); levelBodies.set(key, level);
      }
    }
  }
  need(same(owned, lineIds), 'INTAKE_WHOLE_GROUP_COVERAGE');
  need(Array.isArray(draft.wordNotes) && draft.wordNotes.length <= unit.lines.length * 24, 'INTAKE_WORD_NOTES');
  for (const note of draft.wordNotes) {
    object(note, ['lineId', 'term', 'meaning', 'sourceIds']);
    const line = unit.lines.find(row => row.id === note.lineId);
    prose(note.term, 'INTAKE_WORD_TERM', 1, 500);
    need(line && line.text.includes(note.term), 'INTAKE_WORD_ANCHOR'); bilingual(note.meaning);
    need(Array.isArray(note.sourceIds) && note.sourceIds.length > 0
      && new Set(note.sourceIds).size === note.sourceIds.length
      && note.sourceIds.every(id => sources.has(id)), 'INTAKE_WORD_SOURCE');
  }
  bilingual(draft.reflection);
  return {status: 'STRUCTURALLY_VALID_DRAFT_ONLY', publicationAllowed: false,
    identity, sections: draft.sections.length, sourceRows: unit.lines.length,
    levels: LEVELS, languages: LANGUAGES, draftSha256: hash(JSON.stringify(draft)),
    review: {...draft.review},
    limits: 'Source identity and structure verified. Author source-inspection and original-authorship declarations are not independently verified. Semantic, doctrinal, rights and Punjabi review remain pending; this does not admit a runtime lesson.'};
}

async function main() {
  const args = process.argv.slice(2);
  if (args[0] === 'template' && args.length === 4) {
    const draft = await authoringTemplate(args[1], args[2]);
    await fs.writeFile(args[3], JSON.stringify(draft, null, 2) + '\n', {flag: 'wx'});
    console.log(JSON.stringify({status: 'EMPTY_AUTHORING_TEMPLATE', path: args[3], identity: draft.identity,
      warning: 'This template is incomplete and must fail validate until original teaching and research are supplied.'}));
  } else if (args[0] === 'validate' && args.length === 2) {
    const stat = await fs.stat(args[1]); need(stat.size <= 8 * 1024 * 1024, 'INTAKE_FILE_TOO_LARGE');
    const text = await fs.readFile(args[1], 'utf8');
    console.log(JSON.stringify(await validateDraft(JSON.parse(text)), null, 2));
  } else throw Error('Usage: node tools/full-granth-lesson-intake.mjs template <sggs|dasam> <unit> <new-output.json> | validate <draft.json>');
}
if (process.argv[1] === fileURLToPath(import.meta.url)) main().catch(error => { console.error(error.message); process.exitCode = 1; });
