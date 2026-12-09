// Read-only corpus/draft audit. Writes only a new timestamped audit JSON and Markdown report.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {validateDraft} from '../../../../../tools/full-granth-lesson-intake.mjs';
import {validateLesson} from '../../../../../collections/source-reader/lesson-core.mjs';
import {LESSONS} from '../../../../../collections/source-reader/lesson-data.mjs';
import {verifyManifest, verifyChunk} from '../../../../../collections/source-reader/core.mjs';
import {SOURCES} from '../../../../../collections/source-reader/source-lock.mjs';

const ROOT = fileURLToPath(new URL('../../../../../', import.meta.url));
const W1 = 'evidence/full-granth/authoring/wave-20261129';
const W2 = 'evidence/full-granth/authoring/wave-20261129-02';
const BASE = 'a2add687913ad193774b056f0353951738f7e77c';
const FROZEN_W1 = '1bdef1ef6d0f08b5aed04f15d5818e40802fe4b4';
const LEVELS = ['simple', 'detailed', 'deep'];
const LANGUAGES = ['en', 'pa'];
const inputs = new Map();
const findings = [];
const sha = value => createHash('sha256').update(value).digest('hex');
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const rel = value => path.relative(ROOT, path.resolve(ROOT, value));
const git = (...args) => execFileSync('git', args, {cwd: ROOT, maxBuffer: 32 * 1024 * 1024});
const gitText = (...args) => git(...args).toString('utf8').trim();
const lines = value => value ? value.split('\n').filter(Boolean) : [];
function read(file) {
  const name = rel(file), data = fs.readFileSync(path.join(ROOT, name));
  const record = {path: name, sha256: sha(data), bytes: data.length};
  if (inputs.has(name) && inputs.get(name).sha256 !== record.sha256) {
    findings.push({code: 'INPUT_CHANGED_DURING_READ', path: name});
  }
  inputs.set(name, record);
  return data;
}
const json = file => JSON.parse(read(file));
const exists = file => fs.existsSync(path.resolve(ROOT, file));
function check(ok, code, details = {}) { if (!ok) findings.push({code, ...details}); return ok; }
function resolveEvidenceFile(wave, file) {
  if (path.isAbsolute(file) || /^(?:evidence|collections|content-intake|tools|docs)\//.test(file)) return rel(file);
  return `${wave}/${file}`;
}
function stats(draft, original = draft.original, legacy = false) {
  const paragraphs = Object.fromEntries(LEVELS.map(level => [level,
    draft.sections.reduce((n, section) => n + section[level].length, 0)]));
  const bilingualParagraphs = Object.values(paragraphs).reduce((a, b) => a + b, 0);
  return {groups: 1, sourceRows: original.lines.length, sections: draft.sections.length,
    paragraphsByDepth: paragraphs, bilingualParagraphs, wordNotes: legacy ? 0 : draft.wordNotes.length,
    reflections: 1, teachingNoteReflectionLanguageStrings:
      bilingualParagraphs * 2 + (legacy ? 0 : draft.wordNotes.length * 2) + 2};
}
function sumStats(records) {
  const total = {groups: records.length, sourceRows: 0, sections: 0,
    paragraphsByDepth: {simple: 0, detailed: 0, deep: 0}, bilingualParagraphs: 0,
    wordNotes: 0, reflections: 0, teachingNoteReflectionLanguageStrings: 0};
  for (const record of records) {
    const s = record.counts;
    for (const key of Object.keys(total).filter(key => key !== 'groups' && key !== 'paragraphsByDepth')) total[key] += s[key];
    for (const level of LEVELS) total.paragraphsByDepth[level] += s.paragraphsByDepth[level];
  }
  return total;
}
function stringsFor(draft) {
  const result = [];
  draft.sections.forEach((section, si) => LEVELS.forEach(level => section[level].forEach((p, pi) =>
    LANGUAGES.forEach(language => result.push({pointer: `/sections/${si}/${level}/${pi}/text/${language}`, text: p.text[language]})))));
  draft.wordNotes.forEach((note, ni) => LANGUAGES.forEach(language =>
    result.push({pointer: `/wordNotes/${ni}/meaning/${language}`, text: note.meaning[language]})));
  LANGUAGES.forEach(language => result.push({pointer: `/reflection/${language}`, text: draft.reflection[language]}));
  return result;
}
function scanDrafts(wave) {
  return ['sggs', 'dasam'].flatMap(collection => {
    const directory = `${wave}/drafts/${collection}`;
    if (!exists(directory)) return [];
    return fs.readdirSync(path.join(ROOT, directory)).filter(name => name.endsWith('.json')).sort()
      .map(name => ({path: `${directory}/${name}`, collection, id: name.slice(0, -5)}));
  });
}

const startedAt = new Date().toISOString();
const headAtStart = gitText('rev-parse', 'HEAD');
read(rel(fileURLToPath(import.meta.url)));
for (const file of ['tools/full-granth-lesson-intake.mjs', 'collections/source-reader/core.mjs',
  'collections/source-reader/source-lock.mjs', 'collections/source-reader/lesson-core.mjs',
  'collections/source-reader/lesson-data.mjs']) read(file);

// Verify every pinned source chunk, independently of the progress manifests.
const manifests = new Map(), sourceUnits = new Map(), sourceDescriptors = new Map();
const sourceRows = new Set(), corpus = [];
for (const collection of ['sggs', 'dasam']) {
  const manifestPath = `collections/source-data/${collection}/manifest.json`;
  const manifest = await verifyManifest(read(manifestPath), SOURCES[collection]);
  manifests.set(collection, manifest);
  const seenUnits = new Set(), seenRows = new Set();
  for (const descriptor of manifest.units) sourceDescriptors.set(`${collection}/${descriptor.id}`, descriptor);
  for (const chunk of manifest.chunks) {
    const data = await verifyChunk(read(path.join(path.dirname(manifestPath), chunk.path)), chunk, manifest);
    for (const unit of data.units) {
      const key = `${collection}/${unit.id}`;
      check(!seenUnits.has(unit.id), 'CORPUS_DUPLICATE_GROUP', {key});
      seenUnits.add(unit.id); sourceUnits.set(key, unit);
      for (const row of unit.lines) {
        const rowKey = `${collection}/${row.id}`;
        check(!seenRows.has(row.id), 'CORPUS_DUPLICATE_ROW', {key, rowId: row.id});
        seenRows.add(row.id); sourceRows.add(rowKey);
      }
    }
  }
  const descriptorRows = manifest.units.reduce((n, unit) => n + unit.lineCount, 0);
  check(seenUnits.size === manifest.units.length && seenRows.size === descriptorRows &&
    seenUnits.size === manifest.counts.units && seenRows.size === manifest.counts.lines,
  'CORPUS_TOTAL_MISMATCH', {collection});
  corpus.push({collection, groups: seenUnits.size, sourceRows: seenRows.size,
    pages: manifest.counts.pages, verifiedChunks: manifest.chunks.length,
    manifestSha256: inputs.get(manifestPath).sha256});
}

const catalogPath = 'collections/learning/catalog.json';
const catalog = json(catalogPath);
const inventory = json('content-intake/full-granth/coverage.json');
const batchInventory = json('content-intake/full-granth/batches.json');
const admitted = [];
for (const collection of catalog.collections) {
  for (const group of collection.groups) {
    const key = `${collection.id}/${group.id}`, original = sourceUnits.get(key);
    const descriptor = sourceDescriptors.get(key);
    check(!!original && group.unitSha256 === descriptor?.sha256 &&
      group.lineCount === original.lines.length && same(group.lineIds, original.lines.map(row => row.id)),
    'CATALOG_ORIGINAL_BINDING_MISMATCH', {key});
    if (group.lessonId) admitted.push({key, lessonId: group.lessonId});
  }
}
check(same(admitted.map(item => item.key).sort(), ['sggs/DMP', 'sggs/LLL']), 'ADMISSION_CHANGED', {admitted});
const corpusGroups = corpus.reduce((n, c) => n + c.groups, 0);
const corpusRows = corpus.reduce((n, c) => n + c.sourceRows, 0);
for (const [name, summary] of [['catalog', catalog.summary], ['coverage inventory', inventory.summary],
  ['batch inventory', batchInventory.coverage]]) {
  check(summary.originalGroups === corpusGroups && summary.originalRows === corpusRows &&
    summary.admittedDraftGroups === admitted.length && summary.missingTeachingGroups === corpusGroups - admitted.length &&
    summary.qualifiedApprovedGroups === 0 && summary.writingBatches === batchInventory.batches.length,
  'INVENTORY_SUMMARY_MISMATCH', {name});
}
const batchMembership = new Map();
for (const batch of batchInventory.batches) {
  let rowCount = 0;
  batch.groupIds.forEach((id, index) => {
    const key = `${batch.collectionId}/${id}`, descriptor = sourceDescriptors.get(key);
    check(!!descriptor && batch.groupHashes[index] === descriptor.sha256 && batch.sectionId === descriptor.sectionId,
      'BATCH_ORIGINAL_BINDING_MISMATCH', {batchId: batch.id, key});
    check(!batchMembership.has(key), 'DUPLICATE_BATCH_MEMBERSHIP', {batchId: batch.id, key});
    batchMembership.set(key, batch.id); rowCount += descriptor?.lineCount ?? 0;
  });
  check(batch.groups === batch.groupIds.length && rowCount === batch.sourceRows, 'BATCH_COUNTS_MISMATCH', {batchId: batch.id});
}
const admittedKeys = new Set(admitted.map(item => item.key));
check([...sourceUnits.keys()].every(key => admittedKeys.has(key) ? !batchMembership.has(key) : batchMembership.has(key)) &&
  batchMembership.size === corpusGroups - admittedKeys.size, 'BATCH_UNION_MISMATCH');

const firstManifest = json(`${W1}/manifest.json`);
const secondConfig = json(`${W2}/research/cohorts.json`);
const latestSecondEvidence = {
  'sireeraag-29-40': 'review/claude-sireeraag-29-40-r2-author-response.json',
  'sireeraag-41-52': 'research/sggs-sireeraag-41-52-revision-2.json',
  'sireeraag-53-56': 'review/claude-sireeraag-53-56-author-response-2.json',
  'sireeraag-57-60': 'review/claude-sireeraag-57-60-r2-author-response.json',
  'sireeraag-61-64': 'review/claude-sireeraag-61-64-r2-author-response.json',
  'sireeraag-65-76': 'research/sggs-sireeraag-65-76-revision-1.json',
  'sireeraag-77-88': 'review/claude-sireeraag-77-88-author-response.json',
  'akal-ustat-31-90': 'review/claude-akal-ustat-31-90-post-review-spacing.json'
};
const canonical = [], excluded = [], cohortResults = [], historicalManuscriptDifferences = [];
const canonicalFilesAtStart = [...scanDrafts(W1), ...scanDrafts(W2)];
const configuredPaths = new Set();
const latestExpectedHashes = new Map();

for (const [wave, configs] of [[W1, firstManifest.cohorts], [W2, secondConfig]]) {
  for (const config of configs) {
    const manuscriptPath = `${wave}/${config.manuscript}`;
    const initialReceiptPath = wave === W2 ? `${wave}/${config.initialReceipt}` : `${W1}/manifest.json`;
    const hasManuscript = exists(manuscriptPath), hasReceipt = exists(initialReceiptPath);
    const currentRevision = config.currentRevisionEvidence ?? latestSecondEvidence[config.key];
    const evidencePath = wave === W2 && currentRevision ? `${wave}/${currentRevision}` : initialReceiptPath;
    const completeEvidence = hasManuscript && hasReceipt && exists(evidencePath);
    let manuscript = null, manuscriptSha = null, expectedManuscriptSha = null, currentEvidence = null;
    if (completeEvidence) {
      const data = read(manuscriptPath); manuscript = data.toString('utf8'); manuscriptSha = sha(data);
      currentEvidence = wave === W1 ? firstManifest : json(evidencePath);
      if (wave === W1) expectedManuscriptSha = config.manuscriptSha256;
      else {
        const m = currentEvidence.manuscript ?? currentEvidence.artifacts?.manuscript;
        expectedManuscriptSha = m?.afterSha256 ?? m?.sha256 ?? m?.rawSha256 ?? m?.current?.sha256;
        const initial = evidencePath === initialReceiptPath ? currentEvidence : json(initialReceiptPath);
        const initialSha = initial.manuscript?.sha256 ?? initial.artifacts?.manuscript?.sha256 ?? (Array.isArray(initial.artifacts) ? initial.artifacts.find(a => String(a.path).endsWith(config.manuscript))?.sha256 : undefined);
        if (initialSha && initialSha !== manuscriptSha) historicalManuscriptDifferences.push({cohort: config.key,
          initialReceipt: initialReceiptPath, initialSha256: initialSha, currentSha256: manuscriptSha,
          supersedingEvidence: evidencePath, explanation: 'Historical input receipt is preserved; latest revision evidence is the current comparison.'});
        const records = currentEvidence.files ?? currentEvidence.drafts ?? currentEvidence.canonicalOutputs ?? currentEvidence.units ?? currentEvidence.groups ?? [];
        for (const item of records) {
          const id = item.id ?? item.groupId ?? item.unitId;
          const file = item.path ?? item.file ?? item.draft?.path ?? item.current?.path;
          const expectedSha = item.afterSha256 ?? item.afterRawSha256 ?? item.sha256 ?? item.rawSha256 ?? item.draft?.sha256 ?? item.current?.sha256;
          if (id && file && expectedSha) latestExpectedHashes.set(`${wave}/${config.collection}/${id}`,
            {path: resolveEvidenceFile(wave, file), sha256: expectedSha, evidencePath});
        }
      }
      check(expectedManuscriptSha === manuscriptSha, 'CURRENT_MANUSCRIPT_EVIDENCE_HASH_MISMATCH',
        {cohort: config.key, manuscriptPath, evidencePath, expected: expectedManuscriptSha, actual: manuscriptSha});
    }
    const members = [], missingStrings = [], missingOriginalRows = [];
    for (const id of config.ids) {
      const draftPath = `${wave}/drafts/${config.collection}/${id}.json`;
      configuredPaths.add(draftPath);
      if (!exists(draftPath)) { excluded.push({path: draftPath, cohort: config.key, reason: 'CANONICAL_DRAFT_MISSING'}); continue; }
      const bytes = read(draftPath), draft = JSON.parse(bytes);
      let validation = null, validationError = null;
      try { validation = await validateDraft(draft); } catch (error) { validationError = error.message; }
      const key = `${config.collection}/${id}`;
      check(draft.identity.collectionId === config.collection && draft.identity.unitId === id,
        'DRAFT_PATH_IDENTITY_MISMATCH', {draftPath});
      if (!completeEvidence || validationError) {
        excluded.push({key, path: draftPath, cohort: config.key, sha256: sha(bytes),
          missingCompletionArtifacts: [!hasManuscript && manuscriptPath, !hasReceipt && initialReceiptPath].filter(Boolean),
          validationStatus: validation?.status ?? 'FAILED', validationError,
          reason: !completeEvidence ? 'NO_COMPLETE_MANUSCRIPT_AND_RECEIPT' : 'STRICT_VALIDATION_FAILED'});
        continue;
      }
      const original = sourceUnits.get(key);
      check(same(draft.original, original), 'DRAFT_ORIGINAL_NOT_EXACT', {key});
      const expected = wave === W1 ? firstManifest.units.find(unit => unit.collection === config.collection && unit.id === id) :
        latestExpectedHashes.get(`${wave}/${config.collection}/${id}`);
      check(!!expected && expected.sha256 === sha(bytes), expected ? 'CURRENT_DRAFT_EVIDENCE_HASH_MISMATCH' : 'CURRENT_DRAFT_EVIDENCE_HASH_NOT_PARSED',
        {key, path: draftPath, evidencePath, expected: expected?.sha256, actual: sha(bytes)});
      const groupHeading = `## ${id} — `;
      const groupStart = manuscript.indexOf(groupHeading);
      const nextGroup = groupStart < 0 ? -1 : manuscript.indexOf('\n## ', groupStart + groupHeading.length);
      const groupBody = groupStart < 0 ? manuscript : manuscript.slice(groupStart, nextGroup < 0 ? undefined : nextGroup);
      const stringChecks = stringsFor(draft);
      for (const item of stringChecks) if (!groupBody.includes(item.text)) missingStrings.push({key, pointer: item.pointer});
      for (const row of original.lines) if (!groupBody.includes(row.text)) missingOriginalRows.push({key, rowId: row.id});
      let canonicalHashHeaderChecked = false, sourceMetadataRecordsChecked = 0;
      if (wave === W2) {
        if (groupBody.includes('Canonical draft SHA-256:')) {
          canonicalHashHeaderChecked = true;
          check(groupBody.includes('Canonical draft SHA-256: `'+sha(JSON.stringify(draft))+'`'),
            'MANUSCRIPT_CANONICAL_HASH_HEADER_MISMATCH', {key, manuscriptPath, serialization: 'JSON.stringify(parsed draft)'});
        } else if (groupBody.includes('Canonical SHA-256:')) {
          canonicalHashHeaderChecked = true;
          check(groupBody.includes('Canonical SHA-256: '+sha(bytes)),
            'MANUSCRIPT_CANONICAL_HASH_HEADER_MISMATCH', {key, manuscriptPath, serialization: 'raw canonical file bytes'});
        }
        const fullSourceMetadata = groupBody.includes('  Locator: ') ||
          groupBody.includes('### Sources and review state') || groupBody.includes('### Sources and inspection declarations');
        if (fullSourceMetadata) for (const source of draft.sources) {
          sourceMetadataRecordsChecked++;
          for (const field of ['label', 'url', 'locator', 'inspection', 'inspectedAt']) {
            if (source[field] !== null) check(groupBody.includes(source[field]),
              'MANUSCRIPT_SOURCE_METADATA_MISMATCH', {key, sourceId: source.id, field, manuscriptPath});
          }
        }
      }
      const record = {key, wave: wave === W1 ? 'wave-20261129' : 'wave-20261129-02', cohort: config.key,
        path: draftPath, sha256: sha(bytes), bytes: bytes.length, identity: draft.identity,
        provider: {sectionId: original.sectionId, sectionOrder: original.sectionOrder, authorId: original.authorId,
          pages: sourceDescriptors.get(key).pages}, counts: stats(draft),
        exactOriginalRowIds: original.lines.map(row => row.id),
        exactOriginalSha256: draft.identity.unitSha256,
        sectionsAndEveryDepthCoverAllOriginalRows: true, substantiveLanguageStructure: ['en', 'pa'],
        validationStatus: validation.status, publicationAllowed: draft.publicationAllowed, review: draft.review,
        batchId: batchMembership.get(key) ?? null,
        displayedMetadata: {canonicalHashHeaderChecked, sourceMetadataRecordsChecked,
          scope: 'Full displayed source records only; condensed source summaries are not asserted to reproduce all canonical metadata.'}};
      canonical.push(record); members.push(record);
    }
    check(missingStrings.length === 0, 'MANUSCRIPT_TEACHING_NOTE_REFLECTION_PARITY_MISMATCH',
      {cohort: config.key, manuscriptPath, missingStrings});
    check(missingOriginalRows.length === 0, 'MANUSCRIPT_ORIGINAL_ROW_PARITY_MISMATCH',
      {cohort: config.key, manuscriptPath, missingOriginalRows});
    cohortResults.push({wave: wave === W1 ? 'wave-20261129' : 'wave-20261129-02', key: config.key,
      collection: config.collection, configuredIds: config.ids, includedIds: members.map(member => member.identity.unitId),
      counts: sumStats(members), completionEvidencePresent: completeEvidence,
      manuscript: hasManuscript ? {path: manuscriptPath, actualSha256: manuscriptSha, expectedSha256: expectedManuscriptSha,
        evidencePath, latestEvidenceHashMatches: manuscriptSha === expectedManuscriptSha,
        exactlyOneFinalNewline: manuscript ? /[^\n]\n$/.test(manuscript) : null,
        allTeachingNoteReflectionStringsPresent: missingStrings.length === 0,
        allOriginalRowStringsPresent: missingOriginalRows.length === 0} : null});
  }
}
const unexpectedCanonicalPaths = canonicalFilesAtStart.map(item => item.path).filter(file => !configuredPaths.has(file));
check(unexpectedCanonicalPaths.length === 0, 'UNCONFIGURED_CANONICAL_FILES', {paths: unexpectedCanonicalPaths});
check(scanDrafts(W1).length === firstManifest.units.length, 'FROZEN_WAVE_FILE_COUNT_MISMATCH');

const kkhPath = 'evidence/full-granth/authoring/KKH/candidate.json';
const kkhBytes = read(kkhPath), kkh = JSON.parse(kkhBytes);
const kkhValidation = await validateDraft(kkh);
check(sha(kkhBytes) === '92118e6e8642e56b2ea2e6ddadee8cd3f476ecbfaf141d5974c4314cadb982e3', 'LEGACY_KKH_HASH_CHANGED');
const oldKkh = {key: 'dasam/KKH', wave: 'preexisting-held-candidate', path: kkhPath,
  sha256: sha(kkhBytes), identity: kkh.identity, counts: stats(kkh),
  exactOriginalRowIds: kkh.original.lines.map(row => row.id), validationStatus: kkhValidation.status,
  publicationAllowed: false, review: kkh.review, batchId: batchMembership.get('dasam/KKH')};
const legacyRuntime = [];
for (const lesson of LESSONS) {
  const key = `${lesson.collectionId}/${lesson.unitId}`, original = sourceUnits.get(key);
  validateLesson(structuredClone(lesson), manifests.get(lesson.collectionId), original);
  legacyRuntime.push({key, wave: 'preexisting-admitted-runtime', lessonId: lesson.id,
    path: 'collections/source-reader/lesson-data.mjs', identity: {collectionId: lesson.collectionId,
      editionId: lesson.editionId, manifestSha256: lesson.manifestSha256, unitId: lesson.unitId,
      unitSha256: lesson.unitSha256}, counts: stats(lesson, original, true),
    exactOriginalRowIds: original.lines.map(row => row.id),
    validationStatus: 'VALIDATED_WITH_NATIVE_VALIDATE_LESSON', review: lesson.review,
    admission: 'PREEXISTING_UNCHANGED', note: 'Native runtime schema, not an intake draft; not counted as validateDraft passes.'});
}
const strictDrafts = [...canonical, oldKkh], allLocated = [...strictDrafts, ...legacyRuntime];
const groupOwner = new Map(), rowOwner = new Map(), overlaps = [];
for (const record of allLocated) {
  if (groupOwner.has(record.key)) overlaps.push({kind: 'GROUP', key: record.key,
    owners: [groupOwner.get(record.key), record.path]});
  groupOwner.set(record.key, record.path);
  for (const id of record.exactOriginalRowIds) {
    const rowKey = `${record.key.split('/')[0]}/${id}`;
    if (rowOwner.has(rowKey)) overlaps.push({kind: 'ROW', key: rowKey,
      owners: [rowOwner.get(rowKey), record.path]});
    check(sourceRows.has(rowKey), 'DRAFT_ROW_OUTSIDE_CORPUS', {key: record.key, rowId: id});
    rowOwner.set(rowKey, record.path);
  }
}
check(overlaps.length === 0, 'DRAFT_GROUP_OR_ROW_OVERLAP', {overlaps});
const aggregate = {corpusGroups, corpusRows, firstWave: sumStats(canonical.filter(r => r.wave === 'wave-20261129')),
  secondWave: sumStats(canonical.filter(r => r.wave === 'wave-20261129-02')),
  bothWaves: sumStats(canonical), preexistingHeldKkh: sumStats([oldKkh]),
  allStrictIntakeDrafts: sumStats(strictDrafts), preexistingNativeRuntimeLessons: sumStats(legacyRuntime),
  allLocatedCompletedDraftOrRuntimeGroups: sumStats(allLocated),
  uniqueCoveredGroups: groupOwner.size, uniqueCoveredOriginalRows: rowOwner.size,
  remainingGroupsWithoutLocatedCompletedDraft: corpusGroups - groupOwner.size,
  remainingOriginalRowsWithoutLocatedCompletedDraft: corpusRows - rowOwner.size,
  draftGroupCoveragePercent: groupOwner.size / corpusGroups * 100,
  draftOriginalRowCoveragePercent: rowOwner.size / corpusRows * 100,
  admittedRuntimeGroups: admitted.length, newlyAdmittedRuntimeGroups: 0,
  qualifiedApprovedGroups: 0, excludedIncompleteCanonicalTemplates: excluded.filter(item => item.reason !== 'CANONICAL_DRAFT_MISSING').length,
  pendingUnwrittenConfiguredGroups: excluded.filter(item => item.reason === 'CANONICAL_DRAFT_MISSING').length};
const byCollection = corpus.map(c => ({...c, completed: sumStats(allLocated.filter(r => r.key.startsWith(c.collection + '/')))}));
const bySection = [...new Set(allLocated.map(record => {
  const descriptor = sourceDescriptors.get(record.key); return `${record.key.split('/')[0]}/${descriptor.sectionId}`;
}))].map(sectionKey => {
  const [collection, sectionId] = sectionKey.split('/');
  const records = allLocated.filter(record => record.key.startsWith(collection + '/') && sourceDescriptors.get(record.key).sectionId === sectionId);
  const descriptors = manifests.get(collection).units.filter(unit => unit.sectionId === sectionId);
  return {collection, sectionId, title: manifests.get(collection).sections.find(section => section.id === sectionId)?.name,
    corpusGroups: descriptors.length, corpusRows: descriptors.reduce((n, descriptor) => n + descriptor.lineCount, 0),
    completed: sumStats(records), includedIdsInSourceOrder: descriptors.filter(descriptor => groupOwner.has(`${collection}/${descriptor.id}`)).map(d => d.id)};
});
const batchCoverage = batchInventory.batches.map(batch => {
  const present = batch.groupIds.filter(id => groupOwner.has(`${batch.collectionId}/${id}`));
  return {id: batch.id, collection: batch.collectionId, inventoryGroups: batch.groupIds.length,
    completedGroups: present.length, completedIds: present,
    complete: present.length === batch.groupIds.length};
}).filter(batch => batch.completedGroups > 0);

// Only after the independent recount, compare the root-owned generated progress artifacts.
const progressPath = `${W2}/manifest.json`, progressReadmePath = `${W2}/README.md`;
const progress = json(progressPath), progressReadme = read(progressReadmePath).toString('utf8');
for (const [name, actual, expected] of [
  ['currentWaveCounts', progress.currentWaveCounts, aggregate.secondWave],
  ['combinedNewCounts', progress.combinedNewCounts, aggregate.bothWaves]
]) for (const key of ['groups', 'sourceRows', 'sections', 'bilingualParagraphs', 'wordNotes']) {
  check(actual?.[key] === expected[key], 'GENERATED_PROGRESS_COUNT_MISMATCH', {field: `${name}.${key}`, expected: expected[key], actual: actual?.[key]});
}
const aggregateComparisons = {totalSourceGroups: corpusGroups, totalSourceRows: corpusRows,
  newDraftGroups: canonical.length, allLocatedDraftGroups: groupOwner.size,
  allLocatedDraftSourceRows: rowOwner.size, groupsWithoutLocatedFullThreeLevelDraft: corpusGroups - groupOwner.size,
  sourceRowsWithoutLocatedDraft: corpusRows - rowOwner.size, groupCoveragePercent: aggregate.draftGroupCoveragePercent,
  rowCoveragePercent: aggregate.draftOriginalRowCoveragePercent, newAdmittedGroups: 0, totalAdmittedGroups: 2,
  qualifiedApprovedGroups: 0, newPublishedGroups: 0};
for (const [key, expected] of Object.entries(aggregateComparisons)) check(progress.aggregate?.[key] === expected,
  'GENERATED_PROGRESS_AGGREGATE_MISMATCH', {field: key, expected, actual: progress.aggregate?.[key]});
for (const record of byCollection) {
  const actual = progress.byCollection?.find(item => item.collection === record.collection);
  check(actual?.totalGroups === record.groups && actual?.totalRows === record.sourceRows &&
    actual?.locatedDraftGroups === record.completed.groups && actual?.locatedDraftRows === record.completed.sourceRows &&
    actual?.remainingGroups === record.groups - record.completed.groups,
  'GENERATED_COLLECTION_COUNT_MISMATCH', {collection: record.collection});
}
for (const record of bySection) {
  const actual = progress.sectionCoverage?.find(item => item.collection === record.collection && item.sectionId === record.sectionId);
  check(actual?.sourceGroups === record.corpusGroups && actual?.locatedDraftGroups === record.completed.groups &&
    actual?.completeDraftCoverage === (record.corpusGroups === record.completed.groups),
  'GENERATED_SECTION_COUNT_MISMATCH', {collection: record.collection, sectionId: record.sectionId});
}
for (const record of batchCoverage) {
  const actual = progress.batchDraftCoverage?.find(item => item.id === record.id);
  check(actual?.groups === record.inventoryGroups && same(actual?.draftsPresent, record.completedIds) &&
    actual?.missingDrafts?.length === record.inventoryGroups - record.completedGroups,
  'GENERATED_BATCH_COVERAGE_MISMATCH', {batchId: record.id});
}
const localReadmeLinks = [], externalReadmeLinks = [];
for (const match of progressReadme.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)) {
  const target = match[1];
  if (/^https?:\/\//.test(target)) {externalReadmeLinks.push(target); continue;}
  const file = target.split('#')[0];
  if (!file) continue;
  const resolved = rel(path.resolve(ROOT, W2, decodeURIComponent(file)));
  const present = exists(resolved);
  localReadmeLinks.push({target, resolved, exists: present});
  check(present, 'GENERATED_README_BROKEN_LOCAL_LINK', {target, resolved});
}
const progressEvidenceReferences = [];
function walkEvidence(value) {
  if (!value || typeof value !== 'object') return;
  if (typeof value.path === 'string' && !/^https?:\/\//.test(value.path)) {
    const resolved = resolveEvidenceFile(W2, value.path), present = exists(resolved);
    check(present, 'GENERATED_MANIFEST_MISSING_REFERENCE', {path: value.path, resolved});
    let actualSha256 = null;
    if (present && value.sha256) {
      actualSha256 = sha(read(resolved));
      check(actualSha256 === value.sha256, 'GENERATED_MANIFEST_REFERENCE_HASH_MISMATCH',
        {path: value.path, resolved, expected: value.sha256, actual: actualSha256});
    }
    progressEvidenceReferences.push({path: value.path, resolved, exists: present,
      hashChecked: !!value.sha256, expectedSha256: value.sha256 ?? null, actualSha256});
  }
  for (const item of Object.values(value)) if (item && typeof item === 'object') walkEvidence(item);
}
walkEvidence(progress);
const resultFilesFor = wave => fs.readdirSync(path.join(ROOT, wave, 'review')).filter(name =>
  /(?:-result|-attempt-\d+)\.json$/.test(name)).sort().map(name => `${wave}/review/${name}`);
const resultFilesAtStart = [...resultFilesFor(W1), ...resultFilesFor(W2)];
const resultRecords = resultFilesAtStart.map(file => {
  const result = json(file);
  return {path: file, wave: file.startsWith(W2 + '/') ? 'wave-20261129-02' : 'wave-20261129',
    sha256: inputs.get(file).sha256, subtype: result.subtype, isError: result.is_error,
    successful: result.type === 'result' && result.subtype === 'success' && result.is_error === false &&
      typeof result.result === 'string' && result.result.trim().length > 0};
});
const firstResults = resultRecords.filter(item => item.wave === 'wave-20261129');
const secondResults = resultRecords.filter(item => item.wave === 'wave-20261129-02');
const secondCompleteCohorts = cohortResults.filter(item => item.wave === 'wave-20261129-02' && item.counts.groups > 0);
// Verify ownership of each report. A short numeric cohort can be a prefix of another.
const reportOwners = new Map();
for (const cohort of progress.completedCohorts) {
  const names = [cohort.key, ...(cohort.evidenceAliases ?? [])];
  for (const report of cohort.modelReports ?? []) {
    const basename = path.basename(report.path);
    const owns = names.some(name => basename.startsWith('claude-' + name + '-'));
    check(owns, 'MODEL_REPORT_OWNER_MISMATCH', {key: cohort.key, path: report.path});
    const owner = reportOwners.get(report.path);
    check(owner === undefined || owner === cohort.key, 'MODEL_REPORT_CLAIMED_BY_MULTIPLE_COHORTS', {key: cohort.key, previous: owner, path: report.path});
    reportOwners.set(report.path, cohort.key);
  }
}
const firstPassCohorts = secondCompleteCohorts.filter(cohort => secondResults.some(result => result.successful &&
  result.path === `${W2}/review/claude-${cohort.key}-result.json`));
const cohortsWithFollowups = secondCompleteCohorts.filter(cohort => secondResults.some(result => result.successful &&
  result.path.startsWith(`${W2}/review/claude-${cohort.key}-`) && result.path !== `${W2}/review/claude-${cohort.key}-result.json`));
const modelReportCounts = {currentWaveFirstPassCohorts: firstPassCohorts.length,
  currentWaveFirstPassGroups: firstPassCohorts.reduce((n, cohort) => n + cohort.counts.groups, 0),
  currentWaveSuccessfulReports: secondResults.filter(item => item.successful).length,
  currentWaveFailedReportsPreserved: secondResults.filter(item => !item.successful).length,
  priorWaveSuccessfulReports: firstResults.filter(item => item.successful).length,
  priorWaveFailedReportsPreserved: firstResults.filter(item => !item.successful).length,
  currentWaveCohortsWithFollowups: cohortsWithFollowups.length};
for (const [key, expected] of Object.entries(modelReportCounts)) check(progress.reviewCoverage?.[key] === expected,
  'GENERATED_MODEL_REVIEW_COUNT_MISMATCH', {field: key, expected, actual: progress.reviewCoverage?.[key]});
const generatedProgressComparison = {manifest: inputs.get(progressPath), readme: inputs.get(progressReadmePath),
  independentCountsAgree: !findings.some(finding => /^GENERATED_(?:PROGRESS|COLLECTION|SECTION|BATCH)/.test(finding.code)),
  localReadmeLinks, externalReadmeLinks, externalLinksNotOpened: true,
  progressEvidenceReferences, modelReportCounts, modelResultRecords: resultRecords,
  definitionNotes: [
    `${groupOwner.size} located groups combines ${strictDrafts.length} strict intake drafts (both waves plus held KKH) with ${legacyRuntime.length} separately native-validated preexisting runtime lessons.`,
    `The ${modelReportCounts.currentWaveFirstPassGroups} current-wave groups with saved first-pass process results have model review evidence, not universal correctness or approval. Later amendments must retain their own review scope.`,
    '682 writing batches exclude exactly DMP and LLL, which were already admitted. Batch completion measures located draft coverage, not editorial closure.'
  ]};

const protectedPaths = [catalogPath, 'collections/source-reader/lesson-data.mjs',
  'collections/source-reader/lesson-core.mjs', 'collections/source-reader/source-lock.mjs',
  'collections/source-data/sggs/manifest.json', 'collections/source-data/dasam/manifest.json',
  'content-intake/full-granth/coverage.json', 'content-intake/full-granth/batches.json'];
const protectedEvidence = protectedPaths.map(file => {
  const current = inputs.get(file) ?? (() => { read(file); return inputs.get(file); })();
  const baselineSha256 = sha(git('show', `${BASE}:${file}`));
  check(current.sha256 === baselineSha256, 'PROTECTED_FILE_CHANGED', {path: file});
  return {...current, baselineSha256, matchesBaseline: current.sha256 === baselineSha256};
});
check(inputs.get(catalogPath).sha256 === 'e23da502bd085488dba111185dcbdd35cc60fc78a830672fec6cc75bf1479307', 'PROTECTED_CATALOG_HASH_CHANGED');
const changedTrackedPaths = lines(gitText('diff', '--name-only', BASE, '--'));
const untrackedPaths = lines(gitText('ls-files', '--others', '--exclude-standard'));
const changedOutsideDocsEvidence = changedTrackedPaths.filter(file => !/^(?:docs|evidence)\//.test(file));
const untrackedOutsideDocsEvidence = untrackedPaths.filter(file => !/^(?:docs|evidence)\//.test(file));
const frozenWaveChanges = lines(gitText('diff', '--name-only', FROZEN_W1, '--', W1));
check(changedOutsideDocsEvidence.length === 0, 'BASELINE_CHANGES_OUTSIDE_DOCS_EVIDENCE', {paths: changedOutsideDocsEvidence});
check(untrackedOutsideDocsEvidence.length === 0, 'UNTRACKED_FILES_OUTSIDE_DOCS_EVIDENCE', {paths: untrackedOutsideDocsEvidence});
check(frozenWaveChanges.length === 0, 'FROZEN_FIRST_WAVE_CHANGED', {paths: frozenWaveChanges});

const changedWhileAuditing = [...inputs.values()].flatMap(record => {
  const actual = exists(record.path) ? sha(fs.readFileSync(path.join(ROOT, record.path))) : null;
  return actual === record.sha256 ? [] : [{path: record.path, beforeSha256: record.sha256, afterSha256: actual}];
});
const canonicalFilesAtEnd = [...scanDrafts(W1), ...scanDrafts(W2)];
const resultFilesAtEnd = [...resultFilesFor(W1), ...resultFilesFor(W2)];
check(changedWhileAuditing.length === 0, 'INPUTS_CHANGED_DURING_AUDIT', {changes: changedWhileAuditing});
check(same(canonicalFilesAtStart, canonicalFilesAtEnd), 'CANONICAL_FILE_SET_CHANGED_DURING_AUDIT');
check(same(resultFilesAtStart, resultFilesAtEnd), 'MODEL_RESULT_FILE_SET_CHANGED_DURING_AUDIT');
const endedAt = new Date().toISOString(), headAtEnd = gitText('rev-parse', 'HEAD');
const report = {schema: 'glp.independent-draft-coverage-audit.v1', startedAt, endedAt, headAtStart, headAtEnd,
  status: findings.length ? 'FINDINGS_RECORDED' : 'STRUCTURAL_COVERAGE_VERIFIED',
  author: 'ChatGPT', role: 'Separate structural recount by ChatGPT; this is not independent editorial approval or qualified source review',
  scope: {waves: [W1, W2], preexisting: ['sggs/DMP', 'sggs/LLL', 'dasam/KKH'],
    source: 'Every pinned manifest and all 155 original chunks were cryptographically verified.',
    canonicalDefinition: 'Completed cohort manuscript + receipt/current revision evidence, and a fresh strict intake pass. Historical before/after/review copies are not canonical drafts.',
    manuscriptCheck: 'Current manuscript bytes compared with latest listed author revision evidence (first wave: frozen manifest); every canonical EN/PA teaching, note and reflection string plus original row checked within its group where group headings are present. Displayed current-wave canonical hash headers and full source metadata records are also checked; condensed source summaries are not claimed as full metadata parity.',
    mutation: 'No source, canonical draft, receipt, manuscript, manifest, README, catalog or runtime file was written. Only this audit script and new timestamped audit reports are authored.'},
  aggregate, corpus, byCollection, bySection, cohortResults,
  generatedProgressComparison,
  batches: {inventoryBatches: batchInventory.batches.length, inventoryGroups: batchMembership.size,
    excludesExactlyTheTwoAdmittedGroups: true, touchedBatches: batchCoverage.length,
    fullyDraftedInventoryBatches: batchCoverage.filter(batch => batch.complete).length, coverage: batchCoverage},
  admission: {admitted, newlyAdmitted: [], qualifiedApprovedGroups: 0},
  canonicalDrafts: canonical, preexistingHeldCandidate: oldKkh, preexistingNativeRuntimeLessons: legacyRuntime,
  exclusions: excluded, unexpectedCanonicalPaths, overlaps, historicalManuscriptDifferences,
  protected: {baselineCommit: BASE, frozenFirstWaveCommit: FROZEN_W1, files: protectedEvidence,
    frozenWaveChanges, trackedChangesSinceBaseline: changedTrackedPaths.length,
    changedOutsideDocsEvidence, untrackedOutsideDocsEvidence},
  concurrency: {allReadInputsUnchangedAtEnd: changedWhileAuditing.length === 0, changedWhileAuditing,
    canonicalFileSetUnchanged: same(canonicalFilesAtStart, canonicalFilesAtEnd),
    modelResultFileSetUnchanged: same(resultFilesAtStart, resultFilesAtEnd),
    headChangedDuringAudit: headAtStart !== headAtEnd},
  findings,
  limits: [
    'A strict structural pass verifies identities, unchanged originals, row bindings, bilingual fields and three distinct depth bodies. It does not independently establish clause-level semantic completeness, Punjabi quality, source-reading truth, rights clearance or doctrine.',
    'DMP and LLL use the existing native runtime lesson schema and validateLesson; they are reported separately from strict intake drafts. They were already admitted before both authoring waves.',
    'Model reviews are evidence for further authoring, not qualified Sikh/Punjabi approval. No author or automated check grants publication permission.',
    'The count is a time-bounded filesystem snapshot. Future cohorts and corrections require fresh checks; incomplete templates are excluded even though they preserve original source rows.',
    'Historical initial receipts intentionally preserve prior hashes. A historical hash difference alone is not a current mismatch when the current revision pack matches.',
    'All original corpus rows were checked structurally against their pinned chunk hashes. External commentary and semantic interpretation were not reread for this audit.'
  ], inputs: [...inputs.values()].sort((a, b) => a.path.localeCompare(b.path))};
const stamp = endedAt.replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
// An immutable Git commit preserves each rolling report; the default remains a dated archive.
const currentReport = process.argv.includes('--current');
const outputBase = `${W2}/research/coverage-audit-${currentReport ? 'current' : stamp}`;
function writeReport(extension, bytes) {
  const dest = path.join(ROOT, outputBase + extension);
  if (!currentReport) {
    fs.writeFileSync(dest, bytes, {flag: 'wx'});
    return;
  }
  const temp = dest + '.' + process.pid + '.tmp';
  fs.writeFileSync(temp, bytes, {flag: 'wx'});
  fs.renameSync(temp, dest);
}
const jsonBytes = JSON.stringify(report, null, 2) + '\n';
writeReport('.json', jsonBytes);
const row = (label, count) => `| ${label} | ${count.groups} | ${count.sourceRows} | ${count.sections} | ${count.bilingualParagraphs} | ${count.wordNotes} |`;
const markdown = [
  '# Independent coverage recount', '',
  `Snapshot: ${startedAt}–${endedAt}. HEAD: \`${headAtEnd}\`.`, '',
  `Status: **${report.status}**. Canonical drafts and runtime records were read only.`, '',
  '## Counts', '',
  '| Scope | Groups | Original rows | Sections | Bilingual paragraph pairs | Word notes |',
  '| --- | ---: | ---: | ---: | ---: | ---: |',
  row('Frozen first wave', aggregate.firstWave), row('Completed second wave', aggregate.secondWave),
  row('Both waves', aggregate.bothWaves), row('Preexisting held KKH', aggregate.preexistingHeldKkh),
  row('All strict intake drafts', aggregate.allStrictIntakeDrafts),
  row('Preexisting DMP / LLL native runtime lessons', aggregate.preexistingNativeRuntimeLessons),
  row('All distinct completed groups located', aggregate.allLocatedCompletedDraftOrRuntimeGroups), '',
  `The pinned corpus contains **${corpusGroups} groups / ${corpusRows} original rows**. Located completed material covers **${groupOwner.size} distinct groups / ${rowOwner.size} distinct rows**, leaving **${aggregate.remainingGroupsWithoutLocatedCompletedDraft} groups / ${aggregate.remainingOriginalRowsWithoutLocatedCompletedDraft} rows** without a located completed draft.`, '',
  `There are **${admitted.length} previously admitted runtime lessons, zero newly admitted lessons, and zero qualified approvals**. The writing inventory contains ${batchMembership.size} groups in ${batchInventory.batches.length} batches because DMP and LLL were already admitted.`, '',
  '## Completion and exclusions', '',
  'Only cohorts with complete manuscripts and source receipts or current revision evidence are counted. Their source identities, complete original rows, bilingual three-depth structure, current evidence hashes and manuscript parity are checked separately from semantic review.', '',
  ...excluded.map(item => `- **${item.key ?? item.path}** excluded: ${item.reason}; validator: ${item.validationError ?? item.validationStatus ?? 'not run'}; missing completion artifacts: ${(item.missingCompletionArtifacts ?? []).join(', ') || 'none'}.`), '',
  '## Integrity findings', '',
  `- Group or original-row overlaps across waves and the three old groups: **${overlaps.length}**.`,
  `- Current manuscript/evidence hash mismatches: **${findings.filter(f => f.code === 'CURRENT_MANUSCRIPT_EVIDENCE_HASH_MISMATCH').length}**.`,
  `- Canonical draft/evidence hash mismatches: **${findings.filter(f => f.code === 'CURRENT_DRAFT_EVIDENCE_HASH_MISMATCH').length}**.`,
  `- Teaching/note/reflection manuscript parity failures: **${findings.filter(f => f.code === 'MANUSCRIPT_TEACHING_NOTE_REFLECTION_PARITY_MISMATCH').length}**.`,
  `- Frozen first-wave changed paths: **${frozenWaveChanges.length}**.`,
  `- Protected source, runtime, inventory and catalog baseline comparisons: **${protectedEvidence.every(item => item.matchesBaseline) ? 'all match' : 'see JSON findings'}**.`,
  `- Inputs changed while auditing: **${changedWhileAuditing.length}**.`, '',
  '## Generated progress report comparison', '',
  `${generatedProgressComparison.independentCountsAgree ? 'The generated progress counts agree with this separate recount.' : 'The generated progress counts differ; see findings.'} ${localReadmeLinks.length} local README links and ${progressEvidenceReferences.length} manifest file references were checked. External URLs were not opened.`, '',
  `Saved Claude process records independently total ${modelReportCounts.priorWaveSuccessfulReports} successful plus ${modelReportCounts.priorWaveFailedReportsPreserved} failed in the frozen first wave, and ${modelReportCounts.currentWaveSuccessfulReports} successful plus ${modelReportCounts.currentWaveFailedReportsPreserved} failed in the second wave. The second wave has first-pass records for ${modelReportCounts.currentWaveFirstPassGroups} groups in ${modelReportCounts.currentWaveFirstPassCohorts} cohorts, with follow-up records in ${modelReportCounts.currentWaveCohortsWithFollowups} cohorts. These process counts do not grant approval.`, '',
  ...(findings.length ? ['### Recorded findings', '', ...findings.map(finding => `- \`${finding.code}\`: ${JSON.stringify(finding)}`), ''] : []),
  '## Scope limits', '', ...report.limits.map(limit => '- ' + limit), '',
  `The JSON report contains every included group, exact row IDs, current hashes, cohort and section totals, exclusions, batch membership, baseline comparisons and ${inputs.size} input-file hashes.`, ''
].join('\n').trimEnd() + '\n';
writeReport('.md', markdown);
console.log(JSON.stringify({path: outputBase + '.json', sha256: sha(jsonBytes), markdownPath: outputBase + '.md',
  markdownSha256: sha(markdown), status: report.status, aggregate, findings, exclusions: excluded,
  concurrency: report.concurrency}, null, 2));
