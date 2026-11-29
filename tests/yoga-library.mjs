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

test('every topic verified for both books is covered, and unseen index terms are marked pending', () => {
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
});

test('higher-risk practices carry cautions, and the most extreme are described without steps', () => {
  for (const item of items('breath.json').filter(item => ['vigorous', 'retention'].includes(item.level))) assert.match(item.skipIf.en, /water/, item.id);
  const describedOnly = items('breath.json').filter(item => item.level === 'read-only').map(item => item.id);
  assert.deepEqual(describedOnly, ['swooning-breath', 'floating-breath', 'natural-stillness']);
  for (const id of describedOnly) assert.deepEqual(find('breath.json', id).steps, []);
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
