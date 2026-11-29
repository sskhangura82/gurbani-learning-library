import test from 'node:test';
import assert from 'node:assert/strict';
import {loadLibrary, validateLibrary} from './helpers/yoga-library-check.mjs';

const loaded = await loadLibrary();
const summary = await validateLibrary(loaded);
const clone = () => structuredClone(loaded);
const items = file => loaded.files[file].items;
const find = (file, id) => items(file).find(item => item.id === id);
const rejects = async (change, pattern) => {
  const copy = clone();
  change(copy.files, copy.library);
  await assert.rejects(validateLibrary(copy), pattern);
};

test('the library validates and covers breathing, postures, topics and sequences', () => {
  assert.deepEqual(summary, {breath: 31, posture: 31, topic: 16, sequence: 9, sources: 53, coveredTopics: 47, pendingTopics: 3});
});

test('it is framed as wellbeing practice, separate from Gurmat, with links to the Gurmat rooms', () => {
  const {meta} = loaded.library;
  assert.match(meta.notice.en, /not Sikh practice/);
  assert.deepEqual(meta.gurmatLinks.map(link => link.href), ['gurmat-breath.html', 'simran.html']);
  const where = find('topics.json', 'where-this-sits');
  assert.match(where.paragraphs[0].en, /None of them is presented as Sikh practice/);
  const all = Object.values(loaded.files).flatMap(file => file.items ?? []);
  assert(!JSON.stringify(all).toLowerCase().includes('kundalini'), 'No kundalini teaching');
});

test('chanting cards describe Om and mantra as tradition and offer a plain hum or own word', () => {
  const om = find('breath.json', 'om-chanting');
  assert.match(om.tradition.en, /Hindu and yogic traditions/);
  assert.match(om.tradition.en, /hum without a word, or use a word that is meaningful to you/);
  assert.equal(om.relatedPracticeId, 'humming');
  const chant = find('breath.json', 'chanted-breath');
  assert.match(chant.tradition.en, /not taught here as a technique/);
});

test('book topics have companion mappings while unseen index terms remain explicitly pending', () => {
  const books = Object.fromEntries(loaded.files['book-coverage.json'].books.map(book => [book.book, book]));
  const crawford = books['book-crawford-2024'];
  assert(crawford.topics.every(entry => entry.status === 'covered'));
  for (const topic of ['Yoga for all bodies', 'Meditation', 'Reducing anxiety and stress with breathing', 'Self-care practices', 'Positive affirmations and mantras', 'Winter practice', 'Spring practice', 'Summer practice', 'Autumn practice', 'Self-compassion'])
    assert(crawford.topics.some(entry => entry.topic === topic), topic);
  const handbook = books['book-balasubramanian-2019'];
  for (const topic of ['Dheerga Swasam — deep breathing', 'Pranava Pranayama — Om chanting', 'Anuloma Viloma — alternate-nostril breathing', 'Viloma — stepped alternate-nostril breathing', 'Chandra Nadi — left-nostril breathing', 'Surya Nadi — right-nostril breathing', 'Thirumoolar Pranayama (TMP)', 'Kukriya — panting breathing', 'Kapalabhati — shining skull', 'Ujjayi breathing', 'The nasal cycle', 'Mudras'])
    assert.equal(handbook.topics.find(entry => entry.topic === topic)?.status, 'covered', topic);
  const pending = handbook.topics.filter(entry => entry.status === 'pending-book-photos').map(entry => entry.topic);
  assert.deepEqual(pending, ['Soft palate', 'The word ‘Vang’', 'The rest of the 37 exercises']);
  assert.match(handbook.note.en, /full list of 37 was not available online/);
  assert.doesNotMatch(handbook.note.en, /covered in full/i);
});

test('risk flags include holds in moderate practices, and historical entries have no guide or steps', () => {
  for (const item of items('breath.json').filter(item => ['vigorous', 'retention'].includes(item.level) || item.hasIntentionalHolds)) {
    assert.match(item.skipIf.en, /water/, item.id);
    assert.match(item.skipIf.pa, /ਪਾਣੀ/, item.id);
  }
  assert.deepEqual(items('breath.json').filter(item => item.hasIntentionalHolds).map(item => item.id).sort(), [
    'box-breathing', 'four-seven-eight', 'stepped-breathing', 'thirumoolar', 'hold-after-in', 'hold-after-out',
  ].sort());
  assert(!items('breath.json').some(item => item.hasIntentionalHolds && item.level === 'gentle'));
  const describedOnly = items('breath.json').filter(item => item.level === 'read-only').map(item => item.id);
  assert.deepEqual(describedOnly, ['swooning-breath', 'floating-breath', 'natural-stillness']);
  for (const id of describedOnly) {
    const item = find('breath.json', id);
    assert.deepEqual(item.steps, []);
    assert.equal(item.hasIntentionalHolds, false);
    assert.equal(item.relatedPracticeId, null);
  }
  const history = find('topics.json', 'history-of-postures');
  assert.match(history.paragraphs.at(-1).en, /Not taught in this app: headstand, shoulderstand and plough/);
  for (const id of ['standing-forward-fold', 'downward-dog', 'legs-up-the-wall']) assert(find('postures.json', id).sourceIds.includes('study-jasien-2015'), id);
});

test('breath cards that match a breathing-room practice link to it', () => {
  const links = Object.fromEntries(items('breath.json').filter(item => item.relatedPracticeId).map(item => [item.id, item.relatedPracticeId]));
  assert.deepEqual(links, {
    'deep-breathing': 'belly-breathing', 'equal-breathing': 'even', 'longer-out-breath': 'longer-exhale', 'box-breathing': 'box',
    'resonance-breathing': 'find-your-pace', 'cyclic-sighing': 'cyclic-sigh', 'alternate-nostril': 'alternate-nostril',
    'om-chanting': 'humming', 'bee-breath': 'humming',
  });
});

test('studies carry checkable identifiers and the evidence level matches what is cited', () => {
  const sources = loaded.files['sources.json'].sources;
  for (const source of sources.filter(source => source.kind === 'study')) assert(source.doi || source.pmid, source.id);
  for (const item of [...items('breath.json'), ...items('postures.json')])
    if (item.evidenceLevel !== 'none') assert(item.sourceIds.some(id => id.startsWith('study-')), item.id);
});

test('saliva publications remain one study and are not presented as independent trials', () => {
  const sources = loaded.files['sources.json'].sources;
  const ids = ['study-balasubramanian-2015-ngf', 'study-balasubramanian-2015-proteome', 'study-twal-2016'];
  for (const id of ids) assert.equal(sources.find(source => source.id === id)?.studyGroup, 'saliva-pilot-nct02108769', id);
  const statements = [
    ...find('topics.json', 'saliva-research').paragraphs.map(paragraph => paragraph.en),
    find('breath.json', 'thirumoolar').evidence.en,
    ...sources.filter(source => ids.includes(source.id)).map(source => source.summary.en),
  ].join(' ');
  assert.match(statements, /(?:one|same|single)\b[^.]*\b(?:trial|study|pilot)/i);
  assert.doesNotMatch(statements, /(?:three|3)\s+(?:small\s+)?(?:independent\s+)?randomi[sz]ed\s+(?:studies|trials)|(?:three|3)\s+(?:independent|separate)\s+(?:clinical\s+)?(?:studies|trials)|small randomi[sz]ed trials|20 healthy volunteers each/i);
});

test('related teaching links resolve across kinds without duplicates or self-links', async () => {
  const all = Object.values(loaded.files).flatMap(file => file.items ?? []);
  const byId = new Map(all.map(item => [item.id, item]));
  for (const item of all) {
    assert(Array.isArray(item.relatedIds), item.id);
    assert.equal(new Set(item.relatedIds).size, item.relatedIds.length, item.id);
    for (const id of item.relatedIds) assert(byId.has(id) && id !== item.id, item.id + ' -> ' + id);
  }
  await rejects(files => { delete files['breath.json'].items[0].relatedIds; }, /missing or unexpected fields/);
  await rejects(files => { files['breath.json'].items[0].relatedIds = ['missing-topic']; }, /relatedIds names an unknown item/);
  await rejects(files => { files['breath.json'].items[0].relatedIds = [files['breath.json'].items[0].id]; }, /relatedIds must not refer to itself/);
  await rejects(files => { files['topics.json'].items[0].relatedIds = ['mountain', 'mountain']; }, /relatedIds must be a list of unique/);
});

test('optional evidence scope is bilingual and source groups cannot split the saliva cohort', async () => {
  assert.match(loaded.library.meta.evidenceLevels.none.en, /^No (?:specific )?(?:study|studies) (?:identified|found) (?:here|in this library)$/i);
  const copy = clone();
  delete copy.files['postures.json'].items[0].evidenceScope;
  await validateLibrary(copy);
  await rejects(files => { files['postures.json'].items[0].evidenceScope = {en: 'Evidence from broader programs.'}; }, /missing or unexpected fields/);
  await rejects(files => { files['breath.json'].items[0].evidenceScope = {en: 'Broader research.', pa: 'ਖੋਜ 5'}; }, /Gurmukhi digits/);
  await rejects(files => { files['sources.json'].sources.find(source => source.id === 'study-twal-2016').studyGroup = 'different-trial'; }, /shared saliva studyGroup/);
  await rejects(files => { delete files['sources.json'].sources.find(source => source.id === 'study-twal-2016').studyGroup; }, /shared saliva studyGroup/);
  await rejects(files => { files['sources.json'].sources.find(source => source.id === 'study-twal-2016').studyGroup = 'ਲਾਰ'; }, /ASCII study id/);
});

test('intentional-hold controls cannot be bypassed by a moderate or gentle label', async () => {
  await rejects(files => { files['breath.json'].items.find(item => item.id === 'box-breathing').skipIf.en = 'Pause briefly and relax. Keep the throat soft throughout the practice.'; }, /water in both languages/);
  await rejects(files => { files['breath.json'].items.find(item => item.id === 'four-seven-eight').skipIf.pa = 'ਸਾਹ ਸੌਖਾ ਰੱਖੋ। ਪਰੇਸ਼ਾਨੀ ਹੋਵੇ ਤਾਂ ਅਭਿਆਸ ਰੋਕ ਕੇ ਆਰਾਮ ਕਰੋ।'; }, /water in both languages/);
  await rejects(files => { files['breath.json'].items.find(item => item.id === 'box-breathing').level = 'gentle'; }, /cannot be gentle/);
  await rejects(files => { files['breath.json'].items.find(item => item.id === 'box-breathing').hasIntentionalHolds = false; }, /must declare intentional holds/);
  await rejects(files => { files['breath.json'].items.find(item => item.id === 'hold-after-in').hasIntentionalHolds = false; }, /must declare intentional holds/);
  await rejects(files => { files['breath.json'].items[0].hasIntentionalHolds = 'false'; }, /must be boolean/);
  await rejects(files => { files['breath.json'].items.find(item => item.id === 'floating-breath').relatedPracticeId = 'even'; }, /must not link to a breathing-room guide/);
});

test('routine graphs reject cycles of every tested length before any depth or rendering limit', async () => {
  const note = {en: 'Continue.', pa: 'ਅੱਗੇ ਵਧੋ।'};
  for (const length of [1, 2, 4, 9]) {
    await rejects(files => {
      const routines = files['sequences.json'].items.slice(0, length);
      routines.forEach((routine, index) => { routine.items = [{ref: routines[(index + 1) % length].id, note}]; });
    }, /Routine cycle:/);
  }
});

test('nested routines reject unresolved, descriptive and non-practice steps and excessive depth', async () => {
  const note = {en: 'Continue.', pa: 'ਅੱਗੇ ਵਧੋ।'};
  for (const [target, pattern] of [
    ['missing-practice', /unknown item/],
    ['floating-breath', /described-only practice/],
    ['before-you-begin', /topic as an executable routine step/],
  ]) {
    await rejects(files => {
      const routines = files['sequences.json'].items;
      routines[0].items = [{ref: routines[1].id, note}];
      routines[1].items = [{ref: target, note}];
    }, pattern);
  }
  await rejects(files => {
    const routines = files['sequences.json'].items;
    routines[0].items = [{ref: routines[1].id, note}];
    routines[1].items = [{ref: routines[2].id, note}];
    routines[2].items = [{ref: 'mountain', note}];
  }, /maximum two sequence levels/);
});

test('Punjabi text uses Gurmukhi script and digits, with no gendered first-person verbs', async () => {
  await rejects(files => { files['breath.json'].items[0].summary.pa = 'ਸਾਹ OK'; }, /Latin letters/);
  await rejects(files => { files['breath.json'].items[0].summary.pa = 'ਸਾਹ 5 ਵਾਰ'; }, /Gurmukhi digits/);
  await rejects(files => { files['topics.json'].items[0].paragraphs[0].pa = 'ਮੈਂ ਕੱਲ੍ਹ ਆਵਾਂਗਾ।'; }, /gendered first-person/);
  await rejects(files => { files['topics.json'].items[0].paragraphs[0].pa = 'ਮੈਂ ਅਭਿਆਸ ਕਰਦੀ ਹਾਂ।'; }, /gendered first-person/);
});

test('broken references, missing cautions and uncovered book pointers are rejected', async () => {
  await rejects(files => { files['breath.json'].items[0].sourceIds.push('study-invented'); }, /unknown source/);
  await rejects(files => { files['sequences.json'].items[0].items[0].ref = 'headstand'; }, /unknown item/);
  await rejects(files => { files['breath.json'].items.find(item => item.id === 'skull-shining').skipIf.en = 'Go gently.'; }, /water/);
  await rejects(files => { files['breath.json'].items.find(item => item.id === 'swooning-breath').steps = [{en: 'Breathe in.', pa: 'ਸਾਹ ਅੰਦਰ ਲਓ।'}, {en: 'Hold.', pa: 'ਰੋਕੋ।'}]; }, /must not teach steps/);
  await rejects(files => { files['breath.json'].items[0].books.push({book: 'book-crawford-2024', topic: 'Invented chapter'}); }, /coverage does not record/);
  await rejects(files => { files['breath.json'].items[0].relatedPracticeId = 'kundalini'; }, /missing breathing-room practice/);
  await rejects(files => { files['breath.json'].items.find(item => item.id === 'stepped-breathing').evidenceLevel = 'trials'; }, /without citing a study/);
  await rejects((files, library) => { library.meta.notice.en = 'Wellbeing practices.'; }, /not Sikh practice/);
  await rejects(files => { files['sequences.json'].items[0].items.push({ref: 'floating-breath', note: {en: 'Try it.', pa: 'ਕਰ ਕੇ ਵੇਖੋ।'}}); }, /described-only/);
});
