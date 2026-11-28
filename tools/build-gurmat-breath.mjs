#!/usr/bin/env node
// Build-time only. The lesson page contains no script, fetch, storage or timer.
// Quotations are read exclusively from the existing authenticated SGGS corpus.
import assert from 'node:assert/strict';
import {readFile, writeFile, mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {resolve, dirname} from 'node:path';
import vm from 'node:vm';
import {SOURCES} from '../collections/source-reader/source-lock.mjs';
import {verifyManifest, verifyChunk, formatRoute, parseRoute, lineForRoute, verifiedSourceIdentity} from '../collections/source-reader/core.mjs';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const DATA_PATH = 'practice-data/gurmat-breath.json';
export const PAGE_PATH = 'gurmat-breath.html';
export const REPORT_PATH = 'evidence/meditation-review-r3/gurmat/source-verification.json';
const SECTION_IDS = ['remembrance', 'daily-life', 'breath-control', 'love-and-shabad', 'rahao'];
const EXPECTED_UNITS = ['G4N', 'RR5', '3UX', '8YE', 'F3C', '3Q6', '19D'];
const RAHAAO = ['KDKN', 'NP4K'];
const digest = input => createHash('sha256').update(input).digest('hex');
const same = (left, right, message) => assert.deepEqual(left, right, message);
const escape = value => String(value).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const englishWithPunjabi = value => escape(value).replace(/[\u0a00-\u0a7f]+(?:[ \u200c\u200d]+[\u0a00-\u0a7f]+)*/gu, text => `<span lang="pa">${text}</span>`);
export const withoutPausePunctuation = text => text.replace(/[.,;]/g, '').replace(/\s+/g, ' ').trim();
// Presentation only: never applied to quotations, routes or source identifiers.
const punjabiNumeral = value => String(value).replace(/[0-9]/g, digit => '੦੧੨੩੪੫੬੭੮੯'[Number(digit)]);

function fields(value, names, label) {
  assert(value && typeof value === 'object' && !Array.isArray(value), `${label}: expected object`);
  same(Object.keys(value).sort(), [...names].sort(), `${label}: unexpected or missing fields`);
}
function bilingual(value, label) {
  fields(value, ['en', 'pa'], label);
  assert(typeof value.en === 'string' && value.en.trim().length > 5, `${label}: English explanation required`);
  assert(typeof value.pa === 'string' && /[\u0a00-\u0a7f]/u.test(value.pa), `${label}: Punjabi explanation required`);
  assert(!/[<>]/.test(value.en + value.pa), `${label}: plain text required`);
}

export async function loadCorpus(root = ROOT) {
  const binding = SOURCES.sggs;
  const sourceRoot = resolve(root, 'collections/source-data/sggs');
  const manifest = await verifyManifest(await readFile(resolve(sourceRoot, 'manifest.json')), binding);
  const byUnit = new Map(), byLine = new Map(), orderedLines = [];
  // Keep source verification in corpus order so global line ownership is checked.
  for (const descriptor of manifest.chunks) {
    const chunk = await verifyChunk(await readFile(resolve(sourceRoot, descriptor.path)), descriptor, manifest);
    for (const unit of chunk.units) {
      byUnit.set(unit.id, unit);
      for (const line of unit.lines) {
        const entry = {unit, line};
        assert(!byLine.has(line.id), 'Duplicate source line');
        byLine.set(line.id, entry); orderedLines.push(entry);
      }
    }
  }
  same({units: byUnit.size, lines: orderedLines.length, pages: manifest.counts.pages}, {units: 5549, lines: 60555, pages: 1430}, 'Corpus coverage');
  return {manifest, byUnit, byLine, orderedLines};
}

export function readerLink(corpus, unit, line) {
  const search = formatRoute({page: line.page, unitId: unit.id, lineId: line.id});
  assert.equal(lineForRoute(corpus.manifest, parseRoute(search, corpus.manifest), unit), line, 'Reader link must resolve to exact verified row');
  return `collections/sggs/index.html${search}`;
}

export function validateLesson(data, corpus) {
  fields(data, ['schema', 'version', 'editorialStatus', 'source', 'title', 'introduction', 'editorialNote', 'sections', 'concordance', 'reflection', 'appBoundary'], 'lesson');
  assert.equal(data.schema, 'glp.gurmat-breath.lesson.v1');
  assert.equal(data.version, 1);
  assert.equal(data.editorialStatus, 'EDITORIAL_DRAFT');
  same(data.source, {collectionId: SOURCES.sggs.collectionId, editionId: SOURCES.sggs.editionId,
    manifestPath: 'collections/source-data/sggs/manifest.json', bytes: SOURCES.sggs.bytes, sha256: SOURCES.sggs.sha256}, 'Pinned source binding');
  ['title', 'introduction', 'editorialNote', 'appBoundary'].forEach(key => bilingual(data[key], key));
  assert(Array.isArray(data.sections));
  same(data.sections.map(section => section.id), SECTION_IDS, 'Lesson sections and stable anchors');
  same(data.sections.flatMap(section => section.contextUnits.map(unit => unit.id)), EXPECTED_UNITS, 'Complete context selection');
  const contextRows = [];
  for (const section of data.sections) {
    fields(section, ['id', 'title', 'locator', 'contextUnits', 'focusGroups', 'paragraphs', 'takeaway', 'sources'], section.id);
    ['title', 'locator', 'takeaway'].forEach(key => bilingual(section[key], `${section.id}.${key}`));
    assert(Array.isArray(section.paragraphs) && section.paragraphs.length >= 2, 'Substantive explanation required');
    section.paragraphs.forEach((item, index) => bilingual(item, `${section.id}.paragraphs.${index}`));
    const contextIds = new Set(section.contextUnits.map(unit => unit.id));
    for (const descriptor of section.contextUnits) {
      fields(descriptor, ['id', 'sha256', 'label'], 'context unit');
      bilingual(descriptor.label, 'context label');
      const unit = corpus.byUnit.get(descriptor.id);
      assert(unit, 'Context unit absent from verified source');
      assert.equal(verifiedSourceIdentity(corpus.manifest, unit).unitSha256, descriptor.sha256, 'Context unit digest mismatch');
      contextRows.push(...unit.lines.map(line => ({unit, line})));
    }
    assert(Array.isArray(section.focusGroups) && section.focusGroups.length > 0, 'Quotation group required');
    for (const group of section.focusGroups) {
      fields(group, ['label', 'unitId', 'lineIds'], 'quotation group');
      bilingual(group.label, 'quotation label');
      assert(contextIds.has(group.unitId), 'Focus quotation must have full context');
      const unit = corpus.byUnit.get(group.unitId);
      assert(Array.isArray(group.lineIds) && group.lineIds.length >= 2, 'Contextual quotation required');
      const lines = group.lineIds.map(id => unit.lines.find(line => line.id === id));
      assert(lines.every(Boolean), 'Quotation line absent from its context unit');
      lines.slice(1).forEach((line, i) => assert.equal(line.order, lines[i].order + 1, 'Focus quotation must be contiguous and ordered'));
    }
    assert(Array.isArray(section.sources) && section.sources.length > 0, 'Named interpretive sources required');
    for (const source of section.sources) {
      fields(source, ['label', 'url'], 'interpretive source');
      assert(typeof source.label === 'string' && source.label.length > 10);
      const url = new URL(source.url);
      assert(url.protocol === 'https:' && ['www.gurugranthdarpan.net', 'www.srigranth.org'].includes(url.hostname), 'Named source URL');
    }
  }
  const rahao = data.sections.find(section => section.id === 'rahao');
  same(rahao.focusGroups[1]?.lineIds, RAHAAO, 'Both lines of the Rahao stanza are required');
  assert.equal(corpus.byUnit.get('19D').lines.filter(line => line.text.includes('ਰਹਾਉ')).length, 1, 'Expected Rahao marker');
  assert(corpus.byLine.get('NP4K').line.text.includes('ਰਹਾਉ'), 'Rahao endpoint');
  fields(data.concordance, ['query', 'expectedCount', 'lineIds', 'description'], 'concordance');
  bilingual(data.concordance.description, 'concordance.description');
  assert.equal(data.concordance.query, 'ਸਾਸਿ ਗਿਰਾਸਿ');
  assert.equal(data.concordance.expectedCount, 23, 'Defined phrase count');
  const matches = corpus.orderedLines.filter(({line}) => line.text.includes(data.concordance.query));
  const normalized = corpus.orderedLines.filter(({line}) => withoutPausePunctuation(line.text).includes(data.concordance.query));
  same(matches.map(({line}) => line.id), data.concordance.lineIds, 'Exact phrase concordance, with omissions and additions refused');
  same(normalized.map(({line}) => line.id), data.concordance.lineIds, 'Pause-normalized phrase concordance');
  assert.equal(matches.length, data.concordance.expectedCount);
  fields(data.reflection, ['title', 'introduction', 'questions'], 'reflection');
  bilingual(data.reflection.title, 'reflection.title');
  bilingual(data.reflection.introduction, 'reflection.introduction');
  assert(Array.isArray(data.reflection.questions) && data.reflection.questions.length === 3);
  data.reflection.questions.forEach((item, index) => bilingual(item, `reflection.questions.${index}`));
  // Exercise the production reader's route validator for every exposed source row.
  for (const {unit, line} of [...contextRows, ...matches]) readerLink(corpus, unit, line);
  return {contextRows, matches};
}

export async function verifySukhmaniWitness(corpus, root = ROOT) {
  const script = await readFile(resolve(root, 'js/sukhmani-data.js'), 'utf8');
  const box = {window: {}};
  vm.runInNewContext(script, box, {timeout: 5000, filename: 'sukhmani-data.js'});
  const ashtpadi = box.window.GLP_SUKHMANI.ashtpadis.find(item => item.id === 'sukhmani.a24');
  assert(ashtpadi, 'Local Sukhmani Ashtpadi 24');
  const pairs = [['G4N', 'sukhmani.a24.salok'], ['RR5', 'sukhmani.a24.p01']];
  const witnesses = [];
  for (const [unitId, groupId] of pairs) {
    const unit = corpus.byUnit.get(unitId);
    const group = ashtpadi.groups.find(item => item.id === groupId);
    assert(group, 'Local Sukhmani source group');
    const lines = group.lineIds.map(id => ashtpadi.lines.find(line => line.id === id));
    assert.equal(lines.length, unit.lines.length, 'Complete Sukhmani context coverage');
    lines.forEach((line, index) => {
      assert(line, 'Local Sukhmani line');
      assert.equal(withoutPausePunctuation(line.gurmukhi), withoutPausePunctuation(unit.lines[index].text), 'Cross-edition word sequence');
      assert.equal(line.ang, unit.lines[index].page);
      witnesses.push({sggsLineId: unit.lines[index].id, sukhmaniLineId: line.id, sourceId: line.sourceId, sourceLineSha256: line.sha256});
    });
  }
  return {comparison: 'Word sequence after removing SSA2 comma, full stop and semicolon pause punctuation and collapsing whitespace; display still uses exact SSA2 bytes.', rows: witnesses};
}

function twoLanguages(value, className = 'bilingual') {
  return `<div class="${className}"><div lang="en"><p>${englishWithPunjabi(value.en)}</p></div><div lang="pa"><p>${escape(value.pa)}</p></div></div>`;
}
function title(value, level = 2, id = '') {
  return `<h${level}${id ? ` id="${id}"` : ''}><span lang="en">${englishWithPunjabi(value.en)}</span><span lang="pa">${escape(value.pa)}</span></h${level}>`;
}
function quoteLine(unit, line) {
  return `<p class="gurbani-line" data-unit-id="${unit.id}" data-line-id="${line.id}" lang="pa">${escape(line.text)}</p>`;
}
function sourceAnchor(corpus, unit, line, text) {
  return `<a class="reader-link" href="${escape(readerLink(corpus, unit, line))}">${englishWithPunjabi(text)}</a>`;
}
function quote(corpus, unit, lineIds, label, kind = 'focus') {
  const lines = lineIds.map(id => unit.lines.find(line => line.id === id));
  const first = lines[0], last = lines.at(-1);
  const angs = first.page === last.page ? String(first.page) : `${first.page}–${last.page}`;
  return `<figure class="scripture" data-quote-kind="${kind}">
<figcaption><span>${escape(label.en)}</span><span lang="pa">${escape(label.pa)}</span></figcaption>
<blockquote>${lines.map(line => quoteLine(unit, line)).join('\n')}</blockquote>
<div class="quote-reference"><span><span lang="pa">ਸ੍ਰੀ ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਜੀ</span> · Ang ${angs}</span>${sourceAnchor(corpus, unit, first, 'Open this passage · ਪੂਰਾ ਪਾਠ ਖੋਲ੍ਹੋ')}</div>
</figure>`;
}

export function renderLesson(data, corpus) {
  const {matches} = validateLesson(data, corpus);
  const sections = data.sections.map((section, index) => {
    const focus = section.focusGroups.map(group => quote(corpus, corpus.byUnit.get(group.unitId), group.lineIds, group.label)).join('\n');
    const context = section.contextUnits.map(descriptor => {
      const unit = corpus.byUnit.get(descriptor.id);
      return quote(corpus, unit, unit.lines.map(line => line.id), descriptor.label, 'context');
    }).join('\n');
    return `<section class="lesson-section" id="${section.id}" aria-labelledby="${section.id}-title">
<p class="eyebrow">Reading ${index + 1} · <span lang="pa">ਪਾਠ ${punjabiNumeral(index + 1)}</span></p>
${title(section.title, 2, `${section.id}-title`)}
<p class="locator"><span>${escape(section.locator.en)}</span><span lang="pa">${escape(section.locator.pa)}</span></p>
${focus}
<div class="reading-label"><span>Original editorial explanation</span><span lang="pa">ਸੰਪਾਦਕੀ ਵਿਆਖਿਆ</span></div>
${section.paragraphs.map(paragraph => twoLanguages(paragraph)).join('\n')}
${twoLanguages(section.takeaway, 'bilingual takeaway')}
<details class="full-context"><summary><span>Read the complete surrounding passage</span><span lang="pa">ਸੰਦਰਭ ਸਮੇਤ ਪੂਰਾ ਪਾਠ ਪੜ੍ਹੋ</span></summary>
<p class="context-note">Exact source wording and punctuation, in the edition’s order. <span lang="pa">ਸੰਸਕਰਣ ਦੇ ਕ੍ਰਮ ਵਿੱਚ ਹੂ-ਬ-ਹੂ ਸ਼ਬਦਾਵਲੀ ਅਤੇ ਠਹਿਰਾਉ-ਚਿੰਨ੍ਹ।</span></p>
${context}</details>
<details class="source-note"><summary><span>Named commentary &amp; source references</span><span lang="pa">ਵਿਆਖਿਆ ਅਤੇ ਸਰੋਤਾਂ ਦੇ ਹਵਾਲੇ</span></summary>
<p>For comparison: Prof. Sahib Singh’s Punjabi commentary. The explanations above are independently written. <span lang="pa">ਤੁਲਨਾ ਲਈ ਪ੍ਰੋ. ਸਾਹਿਬ ਸਿੰਘ ਦੀ ਪੰਜਾਬੀ ਵਿਆਖਿਆ। ਉੱਪਰਲੀ ਵਿਆਖਿਆ ਸਾਡੀ ਆਪਣੀ ਲਿਖਤ ਹੈ।</span></p>
<ul>${section.sources.map(source => `<li><a href="${escape(source.url)}" rel="noopener noreferrer">${escape(source.label)}</a></li>`).join('')}</ul></details>
</section>`;
  }).join('\n');
  const concordance = matches.map(({unit, line}) => `<li data-concordance-line="${line.id}"><div class="concordance-meta"><span>Ang ${line.page} · <span lang="pa">ਅੰਗ ${punjabiNumeral(line.page)}</span></span>${sourceAnchor(corpus, unit, line, 'Full passage · ਪੂਰਾ ਪਾਠ')}</div>${quoteLine(unit, line)}</li>`).join('\n');
  return `<!doctype html>
<!-- Generated by tools/build-gurmat-breath.mjs from editorial JSON and authenticated original-text source. -->
<html lang="en" data-content-layer="gurmat-breath">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex,nofollow">
<meta name="referrer" content="no-referrer">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'none'; style-src 'self'; font-src 'self'; img-src 'self'; connect-src 'none'; media-src 'none'; frame-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'">
<meta name="theme-color" content="#f5f3ee">
<title>Breath, Naam &amp; Gurmat · Gurbani Learning Library</title>
<link rel="stylesheet" href="css/gurmat-breath.css">
</head>
<body>
<a class="skip-link" href="#main">Skip to the lesson · <span lang="pa">ਪਾਠ ਵੱਲ ਜਾਓ</span></a>
<header class="lesson-header"><a href="meditation.html">← Meditation room<br><span lang="pa">ਧਿਆਨ ਅਤੇ ਸਾਹ ਦਾ ਕਮਰਾ</span></a><span class="brand">Gurbani Learning Library</span><a href="practice-sources.html">Research &amp; sources<br><span lang="pa">ਖੋਜ ਅਤੇ ਸਰੋਤ</span></a></header>
<main id="main">
<section class="lesson-intro" aria-labelledby="lesson-title">
<p class="eyebrow">Gurbani in context · <span lang="pa">ਸੰਦਰਭ ਵਿੱਚ ਗੁਰਬਾਣੀ</span></p>
${title(data.title, 1, 'lesson-title')}
${twoLanguages(data.introduction, 'bilingual introduction')}
<p class="language-note">English and Punjabi are shown together. <span lang="pa">ਅੰਗਰੇਜ਼ੀ ਅਤੇ ਪੰਜਾਬੀ ਨਾਲੋ-ਨਾਲ ਦਿੱਤੀਆਂ ਹਨ।</span></p>
</section>
<nav class="lesson-nav" aria-label="Lesson contents"><a href="#remembrance">Remembrance <span lang="pa">ਸਿਮਰਨ</span></a><a href="#daily-life">Daily life <span lang="pa">ਰੋਜ਼ਾਨਾ ਜੀਵਨ</span></a><a href="#breath-control">Breath control <span lang="pa">ਸਾਹ ਦੀ ਕਿਰਿਆ</span></a><a href="#concordance">23 references <span lang="pa">੨੩ ਹਵਾਲੇ</span></a></nav>
<aside class="editorial-note" aria-labelledby="editorial-title"><h2 id="editorial-title">How to read this lesson · <span lang="pa">ਇਹ ਪਾਠ ਕਿਵੇਂ ਪੜ੍ਹੀਏ</span></h2>${twoLanguages(data.editorialNote)}<p class="edition-label">Original text: Sri Guru Granth Sahib Ji · Shabad OS, SGGS / SSA2 · Editorial study draft</p></aside>
${sections}
<section class="vocabulary-section" aria-labelledby="vocabulary-title">
${title({en: 'A few words, in their context.', pa: 'ਕੁਝ ਸ਼ਬਦ, ਉਨ੍ਹਾਂ ਦੇ ਸੰਦਰਭ ਵਿੱਚ।'}, 2, 'vocabulary-title')}
<dl class="vocabulary"><div><dt lang="pa">ਸਾਸਿ</dt><dd>With a breath / with breathing.<span lang="pa">ਸਾਹ ਨਾਲ।</span></dd></div><div><dt lang="pa">ਗਿਰਾਸਿ</dt><dd>With a morsel / in taking food.<span lang="pa">ਗਰਾਹੀ ਨਾਲ, ਭੋਜਨ ਲੈਂਦਿਆਂ।</span></dd></div><div><dt lang="pa">ਪੂਰਕ · ਰੇਚਕ · ਕੁੰਭਕ</dt><dd>Traditional terms for inhalation, exhalation and retention; the verses assess these practices in a spiritual setting.<span lang="pa">ਸਾਹ ਅੰਦਰ ਲੈਣ, ਬਾਹਰ ਛੱਡਣ ਅਤੇ ਰੋਕਣ ਲਈ ਪੁਰਾਣੇ ਸ਼ਬਦ; ਇੱਥੇ ਇਨ੍ਹਾਂ ਕਿਰਿਆਵਾਂ ਦੀ ਆਤਮਕ ਸੰਦਰਭ ਵਿੱਚ ਪਰਖ ਹੈ।</span></dd></div><div><dt lang="pa">ਰਹਾਉ</dt><dd>A pause or refrain marker. Read the whole marked stanza when considering the Shabad’s central orientation.<span lang="pa">ਠਹਿਰਾਉ ਦਾ ਚਿੰਨ੍ਹ। ਸ਼ਬਦ ਦੀ ਕੇਂਦਰੀ ਦਿਸ਼ਾ ਵਿਚਾਰਦਿਆਂ ਇਸ ਬੰਦ ਨੂੰ ਪੂਰਾ ਪੜ੍ਹੋ।</span></dd></div></dl>
</section>
<section id="concordance" class="concordance-section" aria-labelledby="concordance-title">
<p class="eyebrow">A checked phrase index · <span lang="pa">ਜਾਂਚਿਆ ਹੋਇਆ ਹਵਾਲਾ-ਸੂਚਕ</span></p>
${title({en: '23 occurrences of ਸਾਸਿ ਗਿਰਾਸਿ.', pa: '“ਸਾਸਿ ਗਿਰਾਸਿ” ਦੇ ੨੩ ਹਵਾਲੇ।'}, 2, 'concordance-title')}
${twoLanguages(data.concordance.description)}
<details class="concordance-list"><summary><span>Explore all 23 references, in source order</span><span lang="pa">ਸਰੋਤ ਦੇ ਕ੍ਰਮ ਵਿੱਚ ਸਾਰੇ ੨੩ ਹਵਾਲੇ ਪੜ੍ਹੋ</span></summary><ol>${concordance}</ol></details>
</section>
<section class="reflection-section" aria-labelledby="reflection-title">
${title(data.reflection.title, 2, 'reflection-title')}
${twoLanguages(data.reflection.introduction)}
<ol class="reflection-questions">${data.reflection.questions.map(question => `<li>${twoLanguages(question)}</li>`).join('\n')}</ol>
</section>
<aside class="practice-boundary" aria-labelledby="boundary-title">${title({en: 'How this relates to the breathing room.', pa: 'ਸਾਹ ਦੀ ਗਾਈਡ ਨਾਲ ਇਸ ਪਾਠ ਦਾ ਸੰਬੰਧ।'}, 2, 'boundary-title')}${twoLanguages(data.appBoundary)}<div class="next-links"><a href="simran.html">Enter the Simran Room · <span lang="pa">ਸਿਮਰਨ ਕਮਰਾ ਖੋਲ੍ਹੋ</span></a><a href="breathing.html">Explore guided breathing · <span lang="pa">ਸਾਹ ਦੀ ਗਾਈਡ ਵੇਖੋ</span></a></div></aside>
<details class="edition-details"><summary><span>Edition, verification and reading limits</span><span lang="pa">ਸੰਸਕਰਣ, ਜਾਂਚ ਅਤੇ ਪੜ੍ਹਨ ਦੀਆਂ ਹੱਦਾਂ</span></summary>
<div class="bilingual"><div lang="en"><p>Every quotation is generated from the library’s pinned Shabad OS SGGS / SSA2 original-text corpus. Its spelling, punctuation and order are preserved. Complete context includes each selected source group; for Sukhmani and Baavan Akhri, the preceding Salok is included too. The Sukhmani selection also matches the word sequence of the library’s separate Sukhmani edition after ignoring SSA2 pause punctuation.</p><p>The source manifest and all 60,555 rows were verified during generation. This establishes fidelity to the named digital edition. It does not establish independent printed collation or certify an interpretation. Full passages used in this lesson are embedded here; links to other reader passages or external commentary can require a connection.</p></div><div lang="pa"><p>ਹਰ ਗੁਰਬਾਣੀ ਹਵਾਲਾ ਲਾਇਬ੍ਰੇਰੀ ਦੇ ਨਿਰਧਾਰਤ Shabad OS SGGS / SSA2 ਮੂਲ-ਪਾਠ ਤੋਂ ਬਣਿਆ ਹੈ। ਲਿਖਤ, ਠਹਿਰਾਉ-ਚਿੰਨ੍ਹ ਅਤੇ ਕ੍ਰਮ ਜਿਉਂ ਦੇ ਤਿਉਂ ਰੱਖੇ ਹਨ। ਚੁਣੇ ਸਰੋਤ-ਭਾਗ ਪੂਰੇ ਦਿੱਤੇ ਹਨ; ਸੁਖਮਨੀ ਅਤੇ ਬਾਵਨ ਅਖਰੀ ਲਈ ਪਹਿਲਾਂ ਵਾਲਾ ਸਲੋਕ ਵੀ ਸ਼ਾਮਲ ਹੈ। ਸੁਖਮਨੀ ਦੀ ਚੋਣ, SSA2 ਦੇ ਠਹਿਰਾਉ-ਚਿੰਨ੍ਹ ਛੱਡ ਕੇ, ਲਾਇਬ੍ਰੇਰੀ ਦੇ ਵੱਖਰੇ ਸੁਖਮਨੀ ਸੰਸਕਰਣ ਨਾਲ ਵੀ ਸ਼ਬਦ-ਕ੍ਰਮ ਵਿੱਚ ਮਿਲਦੀ ਹੈ।</p><p>ਪੰਨਾ ਬਣਾਉਂਦਿਆਂ ਸਰੋਤ ਦੀ ਸੂਚੀ ਅਤੇ ਸਾਰੀਆਂ ੬੦,੫੫੫ ਪੰਕਤੀਆਂ ਦੀ ਜਾਂਚ ਹੋਈ ਹੈ। ਇਹ ਨਾਮ ਦਿੱਤੇ ਡਿਜਿਟਲ ਸੰਸਕਰਣ ਨਾਲ ਮੇਲ ਦੀ ਜਾਂਚ ਹੈ; ਸੁਤੰਤਰ ਛਪੇ ਸਰੂਪ ਨਾਲ ਮਿਲਾਨ ਜਾਂ ਵਿਆਖਿਆ ਦੀ ਅੰਤਿਮ ਤਸਦੀਕ ਨਹੀਂ। ਇਸ ਪਾਠ ਵਿੱਚ ਵਰਤੇ ਪੂਰੇ ਹਵਾਲੇ ਇੱਥੇ ਹੀ ਹਨ; ਹੋਰ ਪਾਠਕ-ਪੰਨਿਆਂ ਜਾਂ ਬਾਹਰਲੀ ਵਿਆਖਿਆ ਲਈ ਇੰਟਰਨੈੱਟ ਦੀ ਲੋੜ ਹੋ ਸਕਦੀ ਹੈ।</p></div></div>
<p class="technical-source">Edition: ${escape(data.source.editionId)}<br>Manifest SHA-256: <code>${data.source.sha256}</code></p>
<a href="docs/SHABADOS_ORIGINAL_SOURCE_NOTICE_20261127.md">Named edition &amp; original-text notice</a>
</details>
</main>
<footer class="lesson-footer"><a href="meditation.html">Return to the room · <span lang="pa">ਕਮਰੇ ਵੱਲ ਵਾਪਸ</span></a><p>Read. Reflect. Return to daily life.<br><span lang="pa">ਪੜ੍ਹੋ। ਵਿਚਾਰੋ। ਰੋਜ਼ਾਨਾ ਜੀਵਨ ਵਿੱਚ ਨਾਲ ਲੈ ਜਾਓ।</span></p></footer>
</body>
</html>
`;
}

export async function buildLesson({root = ROOT, write = false} = {}) {
  const dataBytes = await readFile(resolve(root, DATA_PATH));
  const data = JSON.parse(dataBytes.toString('utf8'));
  const corpus = await loadCorpus(root);
  const selection = validateLesson(data, corpus);
  const witness = await verifySukhmaniWitness(corpus, root);
  const html = renderLesson(data, corpus);
  const record = ({unit, line}) => ({unitId: unit.id, lineId: line.id, ang: line.page, printedLine: line.printedLine,
    textSha256: digest(line.text), readerHref: readerLink(corpus, unit, line)});
  const report = {
    schema: 'glp.gurmat-breath.source-verification.v1',
    generatedBy: 'tools/build-gurmat-breath.mjs',
    source: data.source,
    verifiedCorpus: {chunks: corpus.manifest.chunks.length, ...corpus.manifest.counts},
    selectedUnits: EXPECTED_UNITS.map(id => verifiedSourceIdentity(corpus.manifest, corpus.byUnit.get(id))),
    fullContextRows: selection.contextRows.map(record),
    focusRows: data.sections.flatMap(section => section.focusGroups.flatMap(group => group.lineIds.map(id => record(corpus.byLine.get(id))))),
    rahao: {unitId: '19D', completeStanzaLineIds: RAHAAO, markerLineId: 'NP4K'},
    concordance: {exactPhrase: data.concordance.query, exactRowCount: selection.matches.length,
      pauseNormalizedRowCount: selection.matches.length, rows: selection.matches.map(record)},
    sukhmaniWitness: witness,
    editorialStatus: data.editorialStatus,
    validationMeaning: 'Exact digital source identity, complete selected source groups, route ownership and phrase-count verification. Not independent printed collation, medical validation, or scholarly approval of the editorial reading.',
    files: {[DATA_PATH]: digest(dataBytes), [PAGE_PATH]: digest(html)}
  };
  if (write) {
    await writeFile(resolve(root, PAGE_PATH), html);
    await mkdir(dirname(resolve(root, REPORT_PATH)), {recursive: true});
    await writeFile(resolve(root, REPORT_PATH), `${JSON.stringify(report, null, 2)}\n`);
  } else {
    assert.equal(await readFile(resolve(root, PAGE_PATH), 'utf8'), html, 'Generated lesson is stale; run node tools/build-gurmat-breath.mjs --write');
    same(JSON.parse(await readFile(resolve(root, REPORT_PATH), 'utf8')), report, 'Generated source-verification report is stale');
  }
  return {data, corpus, html, report};
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  assert(process.argv.slice(2).every(flag => ['--write', '--check'].includes(flag)), 'Use --write or --check');
  const result = await buildLesson({write: process.argv.includes('--write')});
  console.log(`Gurmat lesson ${process.argv.includes('--write') ? 'generated' : 'verified'}: ${result.report.fullContextRows.length} context rows, ${result.report.concordance.exactRowCount} exact phrase matches, both Rahao lines, ${result.report.sukhmaniWitness.rows.length} cross-edition Sukhmani witnesses.`);
}
