#!/usr/bin/env node
// Exhaustive named-edition inventory; no generated interpretations or source edits.
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {SOURCES} from '../collections/source-reader/source-lock.mjs';
import {verifyManifest, verifyChunk} from '../collections/source-reader/core.mjs';
import {lessonForUnit} from '../collections/source-reader/lesson-core.mjs';
import {LEVELS, LANGUAGES, PROJECTION, buildCandidateIndex, findCandidates, depthState,
} from './full-granth-model.mjs';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const sha = value => createHash('sha256').update(value).digest('hex');
const populated = value => typeof value === 'string' && value.trim().length > 0;
const paired = value => populated(value?.en) && populated(value?.pa);
const assert = (condition, message) => { if (!condition) throw Error(message); };
const NITNEM = ['jaap', 'savaiye', 'chaupai', 'anand', 'rehras', 'sohila'];
const SALOK = ['salok-mahalla9', 'salok-kabir', 'salok-farid'];
const countFields = units => {
  const keys = [...new Set(units.flatMap(unit => Object.keys(unit.fields || {})))].sort();
  return Object.fromEntries(keys.map(key => [key, Object.fromEntries(LANGUAGES.map(language =>
    [language, units.filter(unit => unit.fields?.[key]?.[language]).length]))]));
};

export async function buildCurriculum({root = ROOT} = {}) {
  const inputs = new Map();
  async function read(name) {
    const bytes = await fs.readFile(path.join(root, name));
    inputs.set(name, {path: name, bytes: bytes.length, sha256: sha(bytes)}); return bytes;
  }
  const json = async name => JSON.parse(await read(name));
  async function wrapped(name, symbol) {
    const source = (await read(name)).toString('utf8');
    const match = source.match(new RegExp('^/\\*[\\s\\S]*?\\*/\\s*window\\.' + symbol + '\\s*=\\s*([\\s\\S]*);\\s*$'));
    assert(match, 'Unsupported frozen source wrapper: ' + name);
    return JSON.parse(match[1]);
  }
  const collections = [], sources = new Map(), sourceIndexes = new Map();
  for (const id of ['sggs', 'dasam']) {
    const binding = SOURCES[id], manifestPath = `collections/source-data/${id}/manifest.json`;
    const manifestBytes = await read(manifestPath);
    const manifest = await verifyManifest(manifestBytes, binding), units = [];
    for (const descriptor of manifest.chunks) {
      const bytes = await fs.readFile(path.join(root, `collections/source-data/${id}/`, descriptor.path));
      const chunk = await verifyChunk(bytes, descriptor, manifest); units.push(...chunk.units);
    }
    assert(units.length === manifest.counts.units, 'Incomplete collection');
    sources.set(id, {manifest, units}); sourceIndexes.set(id, buildCandidateIndex(units));
    const byId = new Map(units.map(unit => [unit.id, unit]));
    const groups = manifest.units.map((descriptor, index) => {
      const unit = byId.get(descriptor.id), native = lessonForUnit(manifest, unit);
      return {id: unit.id, sectionId: unit.sectionId, order: index + 1,
        pages: descriptor.pages, lineCount: unit.lines.length, unitSha256: descriptor.sha256,
        lineIds: unit.lines.map(line => line.id), firstLine: unit.lines[0].text,
        readerPath: `../${id}/${id === 'sggs' ? 'index' : 'read'}.html?page=${descriptor.pages[0]}&unit=${unit.id}`,
        levels: depthState(native ? 'DRAFT' : 'MISSING'), review: {independent: native ? native.review.secondReview : 'NOT_AUTHORED', qualified: 'PENDING'},
        lessonId: native?.id || null, companions: [], batchId: null};
    });
    collections.push({id, title: {en: id === 'sggs' ? 'Sri Guru Granth Sahib Ji' : 'Sri Dasam Granth Sahib',
      pa: id === 'sggs' ? 'ਸ੍ਰੀ ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਜੀ' : 'ਸ੍ਰੀ ਦਸਮ ਗ੍ਰੰਥ ਸਾਹਿਬ'},
      locator: binding.locator, editionId: manifest.editionId,
      manifest: {path: manifestPath, bytes: manifestBytes.length, sha256: binding.sha256},
      counts: {...manifest.counts}, sections: manifest.sections.map(section => ({id: section.id, title: section.name.Latn,
        order: section.order, groups: groups.filter(group => group.sectionId === section.id).length})), groups});
  }
  // Record the exact teaching inputs; these are metadata sources, not imported prose.
  await read('collections/source-reader/lesson-data.mjs');
  await read('collections/source-reader/lesson-core.mjs');
  const courses = [];
  function line(row, field = 'text') {
    assert(populated(row[field]) && row.sha256 === sha(row[field]), 'Standalone original hash mismatch: ' + row.id);
    return {id: row.id, text: row[field], sha256: row.sha256};
  }
  const japjiSource = await wrapped('js/japji-full-data.js', 'GLP_FULL_JAPJI');
  const japjiTeaching = await wrapped('js/japji-lessons.js', 'GLP_JAPJI_LESSONS');
  const japjiMeanings = await wrapped('js/line-meanings.js', 'GLP_LINE_MEANINGS');
  courses.push({id: 'japji', title: {en: 'Japji Sahib', pa: 'ਜਪੁਜੀ ਸਾਹਿਬ'},
    readerPath: '../../full-japji.html', editionId: japjiSource.release,
    sourcePath: 'js/japji-full-data.js', teachingPath: 'js/japji-lessons.js',
    lineMeaningPairs: japjiMeanings.filter(item => populated(item.english) && populated(item.punjabi)).length,
    units: japjiSource.units.map(unit => { const lesson = japjiTeaching.lessons[unit.id];
      return {id: unit.id, title: unit.title, family: 'sggs', lines: unit.lines.map(row => line(row)), authored: !!lesson,
        // The preserved Japji reader may restore a saved occurrence after a
        // fragment jump. Open its own Contents control instead of promising a
        // deep link that its existing restoration logic can override.
        readerPath: '../../full-japji.html', entryMode: 'CHOOSE_PASSAGE_IN_READER',
        navigationNote: 'Open Contents in the Japji reader and choose ' + unit.title + '.',
        fields: {simpleSummary: {en: populated(lesson?.meaningEn), pa: populated(lesson?.meaningPa)},
          directSense: {en: populated(lesson?.directSense), pa: populated(lesson?.directSensePa)},
          context: {en: populated(lesson?.context), pa: populated(lesson?.contextPa)},
          interpretationNotes: {en: populated(lesson?.interpretations), pa: populated(lesson?.interpretationsPa)}}};})});
  const sukhmaniSource = await wrapped('js/sukhmani-data.js', 'GLP_SUKHMANI');
  const sukhmaniTeaching = await wrapped('js/sukhmani-teaching.js', 'GLP_SUKHMANI_TEACHING');
  const sukhmaniStudies = new Map(), sukhmaniUnits = new Map(), sukhmaniOwners = new Map();
  for (const ashtpadi of sukhmaniSource.ashtpadis) for (const row of ashtpadi.lines) {
    if (!sukhmaniUnits.has(row.unitId)) sukhmaniUnits.set(row.unitId, []);
    sukhmaniUnits.get(row.unitId).push(line(row, 'gurmukhi'));
    sukhmaniOwners.set(row.id, row.unitId);
  }
  for (const ashtpadi of Object.values(sukhmaniTeaching.ashtpadis)) {
    for (const item of [ashtpadi.salok, ashtpadi.rahau, ...ashtpadi.pauris].filter(Boolean)) {
      // Some older records omit id. Their explicit occurrence list supplies the
      // identity; neither array position nor a guessed title is used to match.
      assert(Array.isArray(item.sourceIds) && item.sourceIds.length, 'Sukhmani study lacks source occurrences');
      const owners = new Set(item.sourceIds.map(id => sukhmaniOwners.get(id)));
      assert(owners.size === 1 && !owners.has(undefined), 'Sukhmani study crosses source units');
      const id = [...owners][0];
      assert(!item.id || item.id === id, 'Sukhmani study identity differs from its occurrences');
      assert(!sukhmaniStudies.has(id), 'Duplicate Sukhmani study');
      assert(JSON.stringify(item.sourceIds) === JSON.stringify(sukhmaniUnits.get(id).map(row => row.id)),
        'Sukhmani study does not cover its complete existing source unit');
      sukhmaniStudies.set(id, item);
    }
  }
  courses.push({id: 'sukhmani', title: {en: 'Sukhmani Sahib', pa: 'ਸੁਖਮਨੀ ਸਾਹਿਬ'},
    readerPath: '../../sukhmani.html', editionId: sukhmaniSource.schema,
    sourcePath: 'js/sukhmani-data.js', teachingPath: 'js/sukhmani-teaching.js',
    lineMeaningPairs: Object.values(sukhmaniTeaching.meanings).filter(paired).length,
    units: [...sukhmaniUnits].map(([id, lines]) => {const lesson = sukhmaniStudies.get(id);return {
      id, title: lesson?.title?.en || 'Opening heading', family: 'sggs', lines, authored: !!lesson,
      readerPath: '../../sukhmani.html#' + lines[0].id,
      fields: {passageExplanation: {en: populated(lesson?.explanation?.en), pa: populated(lesson?.explanation?.pa)},
        reflection: {en: populated(lesson?.reflection?.en), pa: populated(lesson?.reflection?.pa)}}};})});
  for (const id of [...NITNEM, ...SALOK]) {
    const folder = NITNEM.includes(id) ? 'nitnem' : id, sourcePath = `${folder}/data/${id}.json`;
    const teachingPath = `${folder}/learning/course.${id === 'salok-farid' ? 'draft' : 'complete'}.json`;
    const pack = await json(sourcePath), course = await json(teachingPath);
    const notes = Object.entries(course.closeTextNotes).filter(([key]) => key.startsWith(id + '|'));
    courses.push({id, title: {en: pack.title, pa: pack.titleGurmukhi},
      readerPath: `../../${folder}/index.html?bani=${id}`, editionId: pack.editionId, sourcePath, teachingPath,
      lineMeaningPairs: notes.filter(([, item]) => populated(item.simpleEn) && populated(item.simplePa)).length,
      units: pack.units.map((unit, index) => { const lesson = course.unitLessons[`${id}|${unit.id}`], study = lesson?.study;
        return {id: unit.id, title: unit.title, family: unit.sourceFamily || pack.sourceFamily,
          lines: unit.lines.map(row => line(row)), authored: !!lesson,
          readerPath: `../../${folder}/index.html?bani=${id}&unit=${index + 1}`,
          fields: {simpleSummary: {en: populated(lesson?.simple?.en), pa: populated(lesson?.simple?.pa)},
            closeReading: {en: populated(study?.closeReading), pa: populated(study?.closeReadingPa)},
            interpretationNotes: {en: populated(study?.interpretationCare), pa: populated(study?.interpretationCarePa)},
            reflection: {en: populated(study?.reflection), pa: populated(study?.reflectionPa)}}};})});
  }
  const reconciliation = {schema: 'glp.full-granth-alignment-candidates.v1', comparison: PROJECTION,
    status: 'CANDIDATES_NOT_TEACHING_ADMISSION', scriptureChanged: false, teachingTransplanted: false,
    note: 'All candidates preserve the raw source strings. A unique comparison result is not semantic, scholarly, or edition approval.',
    matches: [], ambiguous: [], unmatched: [], unAuthored: []};
  const groupMaps = new Map(collections.map(collection => [collection.id, new Map(collection.groups.map(group => [group.id, group]))]));
  const companionCourses = [];
  for (const course of courses) {
    let unique = 0, exact = 0, ambiguous = 0, unmatched = 0;
    for (const unit of course.units) {
      assert(sourceIndexes.has(unit.family), 'Unknown standalone source family: ' + unit.id);
      if (!unit.authored) {reconciliation.unAuthored.push({courseId: course.id, unitId: unit.id});continue;}
      const candidates = findCandidates(unit.lines, sourceIndexes.get(unit.family));
      const base = {id: course.id + ':' + unit.id, courseId: course.id, sourceUnitId: unit.id,
        sourcePath: course.sourcePath, sourceFileSha256: inputs.get(course.sourcePath).sha256,
        teachingPath: course.teachingPath, teachingFileSha256: inputs.get(course.teachingPath).sha256,
        sourceEditionId: course.editionId, collectionId: unit.family};
      if (candidates.length > 1) {
        ambiguous++; reconciliation.ambiguous.push({...base,
          candidateLocations: candidates.map(candidate => ({groupId: candidate.group.id, start: candidate.start,
            lineIds: candidate.group.lines.slice(candidate.start, candidate.start + unit.lines.length).map(line => line.id)}))});
      } else if (!candidates.length) {
        unmatched++; reconciliation.unmatched.push({...base, sourceLineIds: unit.lines.map(line => line.id),
          reason: 'NO_UNIQUE_CONTIGUOUS_MATCH_WITH_DECLARED_PROJECTION'});
      } else {
        unique++; const candidate = candidates[0], group = groupMaps.get(unit.family).get(candidate.group.id);
        if (candidate.relation === 'RAW_EXACT_SEQUENCE') exact++;
        const right = candidate.group.lines.slice(candidate.start, candidate.start + unit.lines.length);
        const entry = {...base, groupId: group.id, unitSha256: group.unitSha256, start: candidate.start,
          relation: candidate.relation, scope: candidate.scope, sourceLineIds: unit.lines.map(line => line.id),
          fullReaderLineIds: right.map(line => line.id), status: 'COMPANION_ONLY',
          differences: unit.lines.flatMap((row, offset) => row.text === right[offset].text ? [] : [{
            sourceLineId: row.id, fullReaderLineId: right[offset].id,
            sourceText: row.text, fullReaderText: right[offset].text,
            sourceSha256: sha(row.text), fullReaderSha256: sha(right[offset].text)}])};
        reconciliation.matches.push(entry);
        group.companions.push({id: base.id, courseId: course.id, title: unit.title, readerPath: unit.readerPath,
          sourceEditionId: course.editionId, relation: candidate.relation, scope: candidate.scope,
          coveredRows: right.length, status: 'COMPANION_ONLY',
          ...(unit.entryMode ? {entryMode: unit.entryMode, navigationNote: unit.navigationNote} : {})});
      }
    }
    const authored = course.units.filter(unit => unit.authored);
    companionCourses.push({id: course.id, title: course.title, readerPath: course.readerPath, editionId: course.editionId,
      sourcePath: course.sourcePath, teachingPath: course.teachingPath, sourceUnits: course.units.length,
      authoredStudies: authored.length, lineMeaningPairs: course.lineMeaningPairs,
      fieldCoverage: countFields(authored), alignment: {unique, exact, punctuationCandidates: unique - exact, ambiguous, unmatched},
      status: 'EXISTING_DRAFT_IN_ITS_OWN_EDITION', qualifiedReview: 'PENDING',
      note: 'These fields belong to the existing reader. They do not certify Simple, Detailed and Deep Study coverage in the full collection.'});
  }
  const batches = [];
  for (const collection of collections) {
    let ordinal = 0;
    for (const section of collection.sections) {
      let pending = [];
      function flush() {
        if (!pending.length) return;
        ordinal++;
        const id = `${collection.id}-batch-${String(ordinal).padStart(4, '0')}`;
        pending.forEach(group => group.batchId = id);
        batches.push({id, collectionId: collection.id, editionId: collection.editionId,
          manifestSha256: collection.manifest.sha256, sectionId: section.id, sectionTitle: section.title,
          groupIds: pending.map(group => group.id), groupHashes: pending.map(group => group.unitSha256),
          groups: pending.length, sourceRows: pending.reduce((total, group) => total + group.lineCount, 0),
          languages: LANGUAGES, levels: LEVELS, status: 'NOT_AUTHORED', assignedTo: null,
          note: 'This is a writing inventory, not a launched task or a finished lesson.'}); pending = [];
      }
      for (const group of collection.groups.filter(group => group.sectionId === section.id && !group.lessonId)) {
        if (pending.length && (pending.length >= 24 || pending.reduce((sum, item) => sum + item.lineCount, 0) + group.lineCount > 240)) flush();
        pending.push(group);
      }
      flush();
    }
    collection.counts.admittedDraftGroups = collection.groups.filter(group => group.lessonId).length;
    collection.counts.missingTeachingGroups = collection.groups.filter(group => !group.lessonId).length;
    collection.counts.qualifiedApprovedGroups = 0;
    collection.counts.companionGroups = collection.groups.filter(group => group.companions.length).length;
    collection.counts.batches = batches.filter(batch => batch.collectionId === collection.id).length;
    for (const section of collection.sections) {
      const members = collection.groups.filter(group => group.sectionId === section.id);
      section.admittedDraftGroups = members.filter(group => group.lessonId).length;
      section.companionGroups = members.filter(group => group.companions.length).length;
    }
  }
  const summary = {
    originalGroups: collections.reduce((sum, collection) => sum + collection.counts.units, 0),
    originalRows: collections.reduce((sum, collection) => sum + collection.counts.lines, 0),
    admittedDraftGroups: collections.reduce((sum, collection) => sum + collection.counts.admittedDraftGroups, 0),
    missingTeachingGroups: collections.reduce((sum, collection) => sum + collection.counts.missingTeachingGroups, 0),
    qualifiedApprovedGroups: 0, existingAuthoredStudies: companionCourses.reduce((sum, course) => sum + course.authoredStudies, 0),
    existingLineMeaningPairs: companionCourses.reduce((sum, course) => sum + course.lineMeaningPairs, 0),
    companionCandidates: reconciliation.matches.length,
    companionGroups: collections.reduce((sum, collection) => sum + collection.counts.companionGroups, 0),
    ambiguousCompanionUnits: reconciliation.ambiguous.length,
    unmatchedAuthoredUnits: reconciliation.unmatched.length,
    writingBatches: batches.length
  };
  const catalog = {schema: 'glp.full-granth-curriculum.v1', status: 'INCOMPLETE_TEACHING', languages: LANGUAGES, levels: LEVELS,
    summary, comparison: PROJECTION, collections, companionCourses,
    limitations: [
      'Original-text coverage is complete only for the two named digital editions. Source groups and original records are not counts of verses or independent compositions.',
      'Only the two already admitted SGGS opening groups have source-bound Simple, Detailed and Deep Study drafts in both languages. Draft does not mean reviewed or approved.',
      'Companion candidates open the older standalone reader and its original edition. A pause-mark comparison, exact substring, or source link is not teaching admission or completion.',
      'Existing studies and line meanings use different units and include recurring passages. Do not add those totals to full-reader group coverage.',
      'Writing batches have not been launched. Original passage-specific authoring and independent review remain required; no modern translation or commentary is imported.',
      'Punjabi field coverage is measured separately. The existence of an English study does not establish Punjabi or Deep Study completion.'
    ]};
  const intake = {schema: 'glp.full-granth-writing-inventory.v1', status: 'NOT_LAUNCHED', maximumGroupsPerBatch: 24,
    targetMaximumSourceRowsPerBatch: 240, exception: 'A complete source group is never split; a single larger group stays together.',
    coverage: summary, batches};
  const locks = {schema: 'glp.full-granth-input-lock.v1', comparison: PROJECTION, inputs: [...inputs.values()].sort((a, b) => a.path.localeCompare(b.path))};
  return {catalog, reconciliation, intake, locks};
}

export const OUTPUT_PATHS = Object.freeze([
  'collections/learning/catalog.json',
  'content-intake/full-granth/alignments.json',
  'content-intake/full-granth/batches.json',
  'content-intake/full-granth/inputs.lock.json',
  'content-intake/full-granth/coverage.json'
]);

export async function run({check = false, root = ROOT} = {}) {
  const {catalog, reconciliation, intake, locks} = await buildCurriculum({root});
  const values = [catalog, reconciliation, intake, locks, {schema: 'glp.full-granth-coverage.v1', status: catalog.status,
    summary: catalog.summary, collections: catalog.collections.map(({id, editionId, counts, sections}) => ({id, editionId, counts, sections})),
    companionCourses: catalog.companionCourses, limitations: catalog.limitations}];
  for (const [index, name] of OUTPUT_PATHS.entries()) {
    const expected = Buffer.from(JSON.stringify(values[index]) + '\n'), target = path.join(root, name);
    if (check) assert(expected.equals(await fs.readFile(target)), 'Stale generated curriculum: ' + name);
    else {await fs.mkdir(path.dirname(target), {recursive: true});await fs.writeFile(target, expected);}
  }
  return {status: 'PASS', mode: check ? 'check' : 'write', ...catalog.summary,
    catalogBytes: Buffer.byteLength(JSON.stringify(catalog) + '\n'), outputs: OUTPUT_PATHS};
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  assert(args.length === 0 || (args.length === 1 && args[0] === '--check'), 'Usage: build-full-granth-curriculum.mjs [--check]');
  console.log(JSON.stringify(await run({check: args[0] === '--check'}), null, 2));
}
