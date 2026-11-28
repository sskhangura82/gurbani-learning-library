import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile, access} from 'node:fs/promises';
import {resolve} from 'node:path';
import {createHash} from 'node:crypto';
import {buildLesson, validateLesson, ROOT, DATA_PATH, PAGE_PATH, withoutPausePunctuation} from '../tools/build-gurmat-breath.mjs';
import {parseRoute, lineForRoute} from '../collections/source-reader/core.mjs';

const result = await buildLesson();
const {data, corpus, html, report} = result;
const decode = text => text.replace(/&(?:amp|lt|gt|quot|#39);/g, entity => ({'&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'"}[entity]));
function quotationRows(fragment = html) {
  return [...fragment.matchAll(/<p class="gurbani-line" data-unit-id="([^"]+)" data-line-id="([^"]+)" lang="pa">([^<]*)<\/p>/g)]
    .map(([, unitId, lineId, text]) => ({unitId, lineId, text: decode(text)}));
}
const cloned = () => structuredClone(data);

test('the reproducible static lesson is bound to the existing complete SGGS digital edition', () => {
  assert.equal(data.source.editionId, 'shabados-5.0.0-next.0-SGGS-SSA2');
  assert.equal(data.source.sha256, '04da157b5e7ba85ce0fe35aae983baba3284bc75990be374e556ab3c52da5def');
  assert.deepEqual(corpus.manifest.counts, {units: 5549, lines: 60555, pages: 1430});
  assert.equal(report.verifiedCorpus.lines, 60555);
  assert.equal(createHash('sha256').update(html).digest('hex'), report.files[PAGE_PATH]);
});

test('every displayed quotation preserves exact verified wording, punctuation and ownership', () => {
  const rows = quotationRows();
  assert.equal(rows.length, report.focusRows.length + report.fullContextRows.length + 23);
  assert.equal(rows.length, (html.match(/class="gurbani-line"/g) || []).length, 'No source quote escapes the exact-text check');
  for (const row of rows) {
    const source = corpus.byLine.get(row.lineId);
    assert(source, `Unknown source line ${row.lineId}`);
    assert.equal(source.unit.id, row.unitId);
    assert.equal(row.text, source.line.text, `Changed original text ${row.lineId}`);
  }
  assert.equal(corpus.byLine.get('JGL5').line.text, 'ਸਾਸਿ ਸਾਸਿ; ਸਿਮਰਹੁ ਗੋਬਿੰਦ ॥');
  assert.equal(corpus.byLine.get('U6MW').line.text, 'ਪੂਰਕੁ ਕੁੰਭਕ ਰੇਚਕ; ਕਰਮਾਤਾ ॥');
});

test('complete source context includes the preceding Saloks and both Angs of spanning passages', () => {
  const contexts = [...html.matchAll(/<figure class="scripture" data-quote-kind="context">([\s\S]*?)<\/figure>/g)];
  const unitIds = ['G4N', 'RR5', '3UX', '8YE', 'F3C', '3Q6', '19D'];
  assert.equal(contexts.length, unitIds.length);
  let lineCount = 0;
  contexts.forEach(([, fragment], index) => {
    const unit = corpus.byUnit.get(unitIds[index]);
    const rows = quotationRows(fragment);
    assert.deepEqual(rows.map(row => row.lineId), unit.lines.map(line => line.id));
    assert(rows.every(row => row.unitId === unit.id));
    lineCount += rows.length;
  });
  assert.equal(lineCount, 115);
  assert.deepEqual([...new Set(corpus.byUnit.get('3UX').lines.map(line => line.page))], [305, 306]);
  assert.deepEqual([...new Set(corpus.byUnit.get('3Q6').lines.map(line => line.page))], [1042, 1043]);
});

test('the Ang 1343 Rahao is quoted as the complete two-line stanza', () => {
  const section = data.sections.find(item => item.id === 'rahao');
  assert.deepEqual(section.focusGroups[1].lineIds, ['KDKN', 'NP4K']);
  const matches = [...html.matchAll(/<figure class="scripture" data-quote-kind="focus">([\s\S]*?)<\/figure>/g)];
  assert(matches.some(([, fragment]) => JSON.stringify(quotationRows(fragment).map(row => row.lineId)) === JSON.stringify(['KDKN', 'NP4K'])));
  assert(corpus.byLine.get('NP4K').line.text.endsWith('॥੧॥ ਰਹਾਉ ॥'));
  const broken = cloned();
  broken.sections[4].focusGroups[1].lineIds = ['NP4K', 'N7P5'];
  assert.throws(() => validateLesson(broken, corpus), /Both lines of the Rahao stanza/);
});

test('23 refers to this exact phrase, with every match represented in source order', () => {
  const query = 'ਸਾਸਿ ਗਿਰਾਸਿ';
  const exact = corpus.orderedLines.filter(({line}) => line.text.includes(query));
  const normalized = corpus.orderedLines.filter(({line}) => withoutPausePunctuation(line.text).includes(query));
  assert.equal(exact.length, 23);
  assert.deepEqual(normalized.map(({line}) => line.id), exact.map(({line}) => line.id));
  const actualIds = [...html.matchAll(/data-concordance-line="([^"]+)"/g)].map(([, id]) => id);
  assert.deepEqual(actualIds, exact.map(({line}) => line.id));
  assert.deepEqual(exact.map(({line}) => line.page), [53, 82, 197, 280, 305, 313, 314, 319, 382, 431, 454, 518, 534, 640, 651, 796, 854, 961, 971, 1114, 1135, 1148, 1270]);
  assert.match(data.concordance.description.en, /not of all Gurbani references/);
});

test('phrase-index omissions, additions and an altered count are rejected', () => {
  const omission = cloned(); omission.concordance.lineIds.splice(5, 1);
  assert.throws(() => validateLesson(omission, corpus), /Exact phrase concordance/);
  const addition = cloned(); addition.concordance.lineIds.push('JGL5');
  assert.throws(() => validateLesson(addition, corpus), /Exact phrase concordance/);
  const wrongCount = cloned(); wrongCount.concordance.expectedCount = 24;
  assert.throws(() => validateLesson(wrongCount, corpus), /Defined phrase count/);
});

test('unverified context, omitted context and misattributed quotation rows are rejected', () => {
  const hash = cloned(); hash.sections[0].contextUnits[1].sha256 = '0'.repeat(64);
  assert.throws(() => validateLesson(hash, corpus), /Context unit digest mismatch/);
  const omission = cloned(); omission.sections[0].contextUnits.shift();
  assert.throws(() => validateLesson(omission, corpus), /Complete context selection/);
  const attribution = cloned(); attribution.sections[0].focusGroups[0].lineIds = ['KDKN', 'NP4K'];
  assert.throws(() => validateLesson(attribution, corpus), /Quotation line absent/);
});

test('all reader links use the production route and resolve to their exact verified line', async () => {
  const links = [...html.matchAll(/href="(collections\/sggs\/index\.html\?[^"<>]+)"/g)].map(([, href]) => decode(href));
  assert.equal(links.length, data.sections.reduce((count, section) => count + section.focusGroups.length + section.contextUnits.length, 0) + 23);
  for (const href of links) {
    const url = new URL(href, 'https://local.invalid/');
    const route = parseRoute(url.search, corpus.manifest);
    const unit = corpus.byUnit.get(route.unitId);
    const line = lineForRoute(corpus.manifest, route, unit);
    assert.equal(line.id, route.lineId);
    assert.equal(line.page, route.page);
  }
  await access(resolve(ROOT, 'collections/sggs/index.html'));
});

test('the Ang 295 selection agrees with the separate complete Sukhmani source groups', () => {
  const rows = report.sukhmaniWitness.rows;
  assert.equal(rows.length, 14);
  assert.deepEqual(rows.map(row => row.sggsLineId), [...corpus.byUnit.get('G4N').lines, ...corpus.byUnit.get('RR5').lines].map(line => line.id));
  const main = rows.find(row => row.sggsLineId === 'JGL5');
  assert.equal(main.sukhmaniLineId, 'sukhmani.a24.p01.l04');
  assert.equal(main.sourceId, 'opengranth:34d2a7cab032c8ea24d21ff20f64653bd03766f4:ang-0295:record-12');
  assert.equal(main.sourceLineSha256, '10b2b9d0892de5ce01441d8b92fabdc8daab95f6a7bab49e5eb886c881967192');
});

test('substantive English and Punjabi explanation is distinct from original quotation and available immediately', () => {
  for (const section of data.sections) {
    assert(section.paragraphs.reduce((count, item) => count + item.en.split(/\s+/).length, 0) >= 100);
    assert(section.paragraphs.every(item => item.pa.length > 150));
    assert(html.includes(`id="${section.id}"`));
  }
  assert.equal((html.match(/Original editorial explanation/g) || []).length, 5);
  assert(!/awaiting specialist review|withheld pending|review required to read/i.test(html));
  assert.match(data.appBoundary.en, /does not synchronise Gurbani or Naam/);
  assert.match(data.sections[2].paragraphs[1].en, /not endorsing caste hierarchy/);
  assert.match(data.sections[3].paragraphs[1].en, /every form of movement, relaxation or respiratory care/);
});

test('the page is self-contained static content without scripting, timing, media, forms or external assets', async () => {
  assert(!/<(?:script|iframe|audio|video|form|input|button)\b/i.test(html));
  assert(!/\son[a-z]+\s*=/i.test(html));
  assert(html.includes("script-src 'none'"));
  assert(html.includes("connect-src 'none'"));
  assert(html.includes("media-src 'none'"));
  assert.equal((html.match(/<link\b/g) || []).length, 1);
  assert(html.includes('href="css/gurmat-breath.css"'));
  const css = await readFile(resolve(ROOT, 'css/gurmat-breath.css'), 'utf8');
  assert(!/@import|url\(|animation:|transition:/i.test(css));
  const allLocalHrefs = [...html.matchAll(/href="([^"#][^"]*)"/g)].map(([, href]) => decode(href)).filter(href => !href.startsWith('https:'));
  for (const href of new Set(allLocalHrefs)) await access(resolve(ROOT, href.split(/[?#]/)[0]));
  assert.equal(report.files[DATA_PATH], createHash('sha256').update(await readFile(resolve(ROOT, DATA_PATH))).digest('hex'));
});
