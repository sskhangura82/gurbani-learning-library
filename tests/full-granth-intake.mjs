// Adversarial synthetic prose, using real immutable source identities only.
// Passing this suite does not review any religious explanation.
import assert from 'node:assert/strict';
import test from 'node:test';
import {authoringTemplate, validateDraft} from '../tools/full-granth-lesson-intake.mjs';

async function synthetic(collection = 'sggs', id = 'LLL') {
  const draft = structuredClone(await authoringTemplate(collection, id));
  draft.title = {en: 'Synthetic structural fixture only', pa: 'ਕੇਵਲ ਬਣਾਵਟੀ ਪਰਖ ਦਾ ਨਮੂਨਾ'};
  draft.author.name = 'SYNTHETIC TEST FIXTURE';
  draft.sources.push({id: 'synthetic', kind: 'COMMENTARY', label: 'Invented fixture reference; not research',
    url: 'https://example.org/synthetic-fixture', locator: 'Synthetic fixture paragraph',
    inspection: 'AUTHOR_REPORTS_INSPECTED', inspectedAt: '2026-01-01T00:00:00.000Z'});
  const lineIds = draft.original.lines.map(row => row.id);
  draft.sections = [{id: 'test', title: draft.title, lineIds,
    simple: [{text: {en: 'SYNTHETIC simple fixture for structural testing only.', pa: 'ਕੇਵਲ ਬਣਾਵਟੀ ਪਰਖ ਲਈ ਇਹ ਸਰਲ ਨਮੂਨਾ ਹੈ।'}, lineIds, sourceIds: ['original']}],
    detailed: [{text: {en: 'SYNTHETIC detailed fixture for structural testing only.', pa: 'ਕੇਵਲ ਬਣਾਵਟੀ ਪਰਖ ਲਈ ਇਹ ਵਿਸਥਾਰ ਵਾਲਾ ਨਮੂਨਾ ਹੈ।'}, lineIds, sourceIds: ['original', 'synthetic']}],
    deep: [{text: {en: 'SYNTHETIC deep fixture for structural testing only.', pa: 'ਕੇਵਲ ਬਣਾਵਟੀ ਪਰਖ ਲਈ ਇਹ ਡੂੰਘਾ ਨਮੂਨਾ ਹੈ।'}, lineIds, sourceIds: ['original', 'synthetic']}]}];
  draft.reflection = {en: 'SYNTHETIC question; not a religious teaching.', pa: 'ਬਣਾਵਟੀ ਸਵਾਲ ਹੈ, ਧਾਰਮਿਕ ਸਿੱਖਿਆ ਨਹੀਂ।'};
  return draft;
}

test('An empty template fails and a complete synthetic shape remains an unapproved draft', async () => {
  await assert.rejects(() => validateDraft({}), /INTAKE_SCHEMA/);
  const empty = await authoringTemplate('sggs', 'LLL');
  await assert.rejects(() => validateDraft(empty), /INTAKE_BILINGUAL_PROSE/);
  const result = await validateDraft(await synthetic());
  assert.equal(result.status, 'STRUCTURALLY_VALID_DRAFT_ONLY');
  assert.equal(result.publicationAllowed, false);
  assert.equal(result.sourceRows, 6);
  assert.equal(result.review.independentEditorial, 'PENDING');
  assert.match(result.limits, /not independently verified/);
});

test('Changing a scripture character or swapping the corpus cannot reuse a draft source receipt', async () => {
  for (const mutate of [
    d => { d.original.lines[0].text += 'x'; },
    d => { d.identity.collectionId = 'dasam'; },
    d => { d.identity.editionId = 'invented'; },
    d => { d.identity.unitSha256 = '0'.repeat(64); },
    d => { d.original.lines.reverse(); }
  ]) {
    const draft = await synthetic(); mutate(draft);
    await assert.rejects(() => validateDraft(draft), /INTAKE_(?:ORIGINAL_CHANGED|UNKNOWN_UNIT|SOURCE_IDENTITY)/);
  }
});

test('Every depth needs both languages, complete owned rows and named research references', async () => {
  for (const mutate of [
    d => { d.sections[0].deep = []; },
    d => { d.sections[0].simple[0].text.pa = ''; },
    d => { d.sections[0].deep[0].text.pa = d.sections[0].deep[0].text.en; },
    d => { d.sections[0].detailed[0].lineIds = d.sections[0].lineIds.slice(1); },
    d => { d.sections[0].deep[0].sourceIds = ['original']; },
    d => { d.sections[0].detailed[0].sourceIds.push('invented'); },
    d => { d.sections[0].simple[0].text.en = 'TODO'; },
    d => { d.sections[0].deep = structuredClone(d.sections[0].detailed); }
  ]) {
    const draft = await synthetic(); mutate(draft);
    await assert.rejects(() => validateDraft(draft), /INTAKE_/);
  }
});

test('Own declarations cannot promote review, release or copied-commentary rights', async () => {
  for (const mutate of [
    d => { d.publicationAllowed = true; },
    d => { d.status = 'COMPLETE_APPROVED'; },
    d => { d.review.independentEditorial = 'APPROVED'; },
    d => { d.review.qualifiedGurbani = 'APPROVED'; },
    d => { d.rights.copiedModernCommentary = true; },
    d => { d.sources[1].inspection = 'URL_LISTED_ONLY'; },
    d => { d.sources[1].inspectedAt = '2999-01-01T00:00:00.000Z'; },
    d => { d.sources[1].url = 'javascript:alert(1)'; },
    d => { d.sources[1].url = ['https://example.org/fixture']; },
    d => { d.sources[1].url = {href: 'https://example.org/fixture'}; },
    d => { d.sources[1].url = ' https://example.org/fixture'; }
  ]) {
    const draft = await synthetic(); mutate(draft);
    await assert.rejects(() => validateDraft(draft), /INTAKE_/);
  }
});

test('Damaged Unicode in authored prose is rejected without changing the original text', async () => {
  const draft = await synthetic();
  const original = structuredClone(draft.original);
  draft.sections[0].simple[0].text.pa += ' ਸ\ufffd਼ਾਹ';
  await assert.rejects(() => validateDraft(draft), /INTAKE_BILINGUAL_PROSE/);
  assert.deepEqual(draft.original, original);
});

test('Sections cannot omit, duplicate or borrow source rows and word notes use exact written terms', async () => {
  for (const mutate of [
    d => { d.sections.push(structuredClone(d.sections[0])); d.sections[1].id = 'duplicate-ownership'; },
    d => { d.sections[0].lineIds = d.sections[0].lineIds.slice(1); },
    d => { d.sections[0].simple[0].lineIds = ['FOREIGN']; },
    d => { d.wordNotes.push({lineId: d.original.lines[0].id, term: 'INVENTED WORD',
      meaning: {en: 'Synthetic word note', pa: 'ਬਣਾਵਟੀ ਲਫ਼ਜ਼ ਦਾ ਨੋਟ'}, sourceIds: ['synthetic']}); }
  ]) {
    const draft = await synthetic(); mutate(draft);
    await assert.rejects(() => validateDraft(draft), /INTAKE_/);
  }
});
