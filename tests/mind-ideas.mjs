import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {execFileSync, spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {IDEAS_PARENT, IDEAS_ROOT, IDEAS_CONTENT, IDEAS_ORDER, IDEAS_HTML, IDEAS_APPLICATION, IDEAS_ALLOWED_ADDITIONS, IDEAS_ALLOWED_CHANGES, IDEAS_CSP} from '../tools/mind-ideas-inventory.mjs';
import {learningBacklinkPages} from '../tools/learning-modules.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = name => fs.readFile(path.join(root, name), 'utf8');
const json = async name => JSON.parse(await read(name));
const env = {...process.env, PYTHONDONTWRITEBYTECODE: '1'};
const builder = (...args) => spawnSync('python3', ['tools/build-mind-ideas.py', ...args], {cwd: root, env, encoding: 'utf8'});
const git = (...args) => execFileSync('git', args, {cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024});
const content = Object.fromEntries(await Promise.all(IDEAS_CONTENT.map(async name => [path.basename(name, '.json'), await json(name)])));
const catalog = await json(IDEAS_ROOT + 'catalog.json');
const pages = Object.fromEntries(await Promise.all(IDEAS_HTML.map(async name => [name, await read(name)])));
const text = html => html.replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/g, ' ');
const ids = html => new Set([...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]));

test('The pages on disk are exactly what the checked content builds', () => {
  const result = builder('--check');
  assert.equal(result.status, 0, result.stdout + result.stderr);
  const report = JSON.parse(result.stdout);
  assert.equal(report.status, 'PASS');
  assert.equal(report.ideas, 8);
  assert.deepEqual(catalog.pages, IDEAS_HTML);
  assert.deepEqual(catalog.ideas.map(i => i.id), IDEAS_ORDER);
});

test('This lane adds files and changes nothing that already exists', () => {
  const changed = git('diff', '--name-status', IDEAS_PARENT, '--').split('\n').filter(Boolean).map(row => row.split('\t'));
  const untracked = git('ls-files', '--others', '--exclude-standard').split('\n').filter(Boolean).map(name => ['A', name]);
  for (const [status, name] of [...changed, ...untracked]) {
    if (status === 'M' && (IDEAS_ALLOWED_CHANGES.includes(name) || learningBacklinkPages().includes(name))) continue;
    assert.equal(status, 'A', 'An existing file was changed or removed: ' + name);
    assert.ok(IDEAS_ALLOWED_ADDITIONS.some(rule => rule.test(name)), 'A file was added outside this lane: ' + name);
  }
  const present = new Set([...changed, ...untracked].map(row => row[1]));
  for (const name of IDEAS_APPLICATION) assert.ok(present.has(name), 'Declared file is missing: ' + name);
  const application = [...present].filter(name => name.startsWith(IDEAS_ROOT)).sort();
  assert.deepEqual(application, IDEAS_APPLICATION, 'Every file in the idea folder is declared');
});

test('Reader pages carry no script, no inline style, no form and no outside resource', () => {
  const hosts = new Set(content.sources.sources.filter(s => s.url).map(s => new URL(s.url).host));
  for (const [name, html] of Object.entries(pages)) {
    assert.ok(html.includes('<meta http-equiv="Content-Security-Policy" content="' + IDEAS_CSP + '">'), name + ' keeps the strict policy');
    assert.ok(html.startsWith('<!doctype html>\n<html lang="en">'), name + ' is an English document');
    for (const banned of [/<script/i, /\sstyle="/i, /<style/i, /\son[a-z]+="/i, /<iframe/i, /<form/i, /<input/i, /<img/i, /<object/i, /<embed/i, /javascript:/i, /<link(?![^>]*rel="stylesheet")/i])
      assert.ok(!banned.test(html), name + ' must not contain ' + banned);
    assert.deepEqual([...html.matchAll(/<link rel="stylesheet" href="([^"]+)">/g)].map(m => m[1]), ['../room.css', 'ideas.css'], name + ' loads only the room and idea styles');
    for (const [, url] of html.matchAll(/href="(https?:[^"]+)"/g)) {
      assert.ok(url.startsWith('https://'), name + ' outside link is https: ' + url);
      assert.ok(hosts.has(new URL(url.replace(/&amp;/g, '&')).host), name + ' links only to a registered source: ' + url);
    }
    assert.ok(!/[਀-੿]/.test(html.replace(/ਮਨ · The Mind/g, '')), name + ' has no Punjabi text beyond the room name');
    assert.ok(!/\b\d{3}[-. ]\d{3}[-. ]\d{4}\b/.test(text(html)), name + ' carries no telephone number');
  }
});

test('Every link inside the library leads to a real page and a real place on it', async () => {
  let checked = 0;
  for (const [name, html] of Object.entries(pages)) {
    for (const [, href] of html.matchAll(/href="([^"]+)"/g)) {
      if (/^https?:/.test(href)) continue;
      const [file, fragment] = href.split('#');
      const target = file ? path.posix.normalize(path.posix.join(path.posix.dirname(name), file)) : name;
      assert.ok(!target.startsWith('..'), name + ' link stays inside the app: ' + href);
      const body = pages[target] ?? await read(target).catch(() => assert.fail(name + ' links to a missing file: ' + href));
      if (fragment) assert.ok(ids(body).has(fragment), name + ' links to a missing place: ' + href);
      checked += 1;
    }
  }
  assert.ok(checked > 400, 'A connected library has many links; found ' + checked);
});

test('Each idea has one home, one anchor picture, three depths and a way to test yourself', () => {
  assert.equal(content.ideas.ideas.length, 8);
  for (const idea of content.ideas.ideas) {
    const name = IDEAS_ROOT + idea.id + '.html', html = pages[name];
    assert.equal(Object.keys(pages).filter(n => n.endsWith('/' + idea.id + '.html')).length, 1, idea.id + ' has exactly one home');
    assert.equal((html.match(/<h1>/g) || []).length, 1);
    for (const depth of ['glance', 'understand', 'study']) {
      assert.ok(ids(html).has(idea.id + '--' + depth), idea.id + ' has the ' + depth + ' depth');
      assert.ok(html.includes('href="' + idea.id + '.html#' + idea.id + '--' + depth + '"'), idea.id + ' links to the ' + depth + ' depth');
    }
    const anchor = html.indexOf('class="dg-figure dg-anchor"'), minute = html.indexOf('<h2>In one minute</h2>');
    assert.ok(anchor > 0 && anchor < minute, idea.id + ' opens with its picture, before any block of text');
    assert.ok(html.indexOf('id="' + idea.id + '--understand"') < html.indexOf('id="' + idea.id + '--study"'), idea.id + ' goes deeper in order');
    const understand = html.slice(html.indexOf('id="' + idea.id + '--understand"'), html.indexOf('id="' + idea.id + '--study"'));
    assert.equal((understand.match(/<section class="checks">/g) || []).length, 1);
    assert.equal((understand.slice(understand.indexOf('class="checks"')).match(/<details>/g) || []).length, 3, idea.id + ' has three check-yourself questions');
    assert.ok(understand.includes('Fictional example:'), idea.id + ' labels its example as fictional');
    assert.ok(idea.minute.join(' ').split(/\s+/).length <= 130, idea.id + ' one-minute summary can be read in a minute');
    assert.ok(catalog.ideas.find(i => i.id === idea.id).englishTeachingWords >= 450);
    assert.equal(catalog.ideas.find(i => i.id === idea.id).independentlyReviewed, false, 'No page is marked reviewed by its own author');
  }
});

test('Every picture is one of the ten types and has a text twin', () => {
  const types = ['process', 'loop', 'curve', 'map', 'chart', 'anatomy', 'comparison', 'timeline', 'classification', 'layers'];
  const drawn = ['process', 'loop', 'curve', 'map', 'chart', 'anatomy'];
  for (const diagram of content.diagrams.diagrams) {
    assert.ok(types.includes(diagram.type), diagram.id + ' uses a known type');
    assert.ok(diagram.twin.length >= 1 && diagram.twin.every(line => line.trim().length > 20), diagram.id + ' has a text twin');
  }
  const used = new Set(content.diagrams.diagrams.map(d => d.type));
  assert.equal(used.size, 9, 'Nine types are in use');
  assert.ok(!used.has('anatomy'), 'No anatomy is drawn until licensed illustrations are registered');
  for (const [name, html] of Object.entries(pages)) {
    const figures = [...html.matchAll(/<figure class="dg-figure[^"]*" id="([^"]+)"><div class="dg-stage dg-stage-([a-z]+)">/g)];
    for (const [, id, type] of figures) {
      const end = html.indexOf('</figure>', html.indexOf('id="' + id + '"'));
      const figure = html.slice(html.indexOf('id="' + id + '"'), end);
      assert.ok(figure.includes('<figcaption>'), id + ' has a caption');
      if (drawn.includes(type)) assert.ok(figure.includes('Read this picture as text'), id + ' drawn picture offers its text twin');
      assert.ok(figure.includes('class="source-note"'), id + ' says what kind of picture it is');
      assert.ok(!/<svg[^>]*\swidth="(?!100)/.test(figure), id + ' scales to the screen');
    }
    assert.ok(!/viewBox="0 0 (?!360 )/.test(html), name + ' pictures are drawn for a phone-width frame');
  }
});

test('Every claim shows who was studied, what it cannot tell us and where it came from', () => {
  const categories = Object.keys(content.evidence.categories);
  assert.deepEqual(categories, ['established', 'supported', 'promising', 'contested', 'unestablished']);
  const sources = new Map(content.sources.sources.map(s => [s.id, s]));
  for (const card of content.evidence.cards) {
    for (const field of ['claim', 'design', 'who', 'did', 'found', 'cannot']) assert.ok(card[field].trim().length > 10, card.id + ' ' + field);
    assert.ok(card.sourceIds.length >= 1 && card.sourceIds.every(id => sources.has(id)), card.id + ' cites registered sources');
    if (card.inference === 'association') assert.ok(!/\b(causes?|caused by|leads to)\b/i.test(card.claim), card.id + ' association is not worded as cause');
  }
  const evidence = pages[IDEAS_ROOT + 'evidence.html'];
  for (const card of content.evidence.cards) assert.ok(ids(evidence).has('evidence--' + card.id), card.id + ' is on the evidence page');
  const cardsOnly = evidence.slice(0, evidence.indexOf('<h2>The numbers</h2>'));
  for (const label of ['Kind of knowledge', 'Who was studied', 'What was done', 'What was found', 'What it cannot tell us', 'Source', 'Review status'])
    assert.equal((cardsOnly.match(new RegExp('<dt>' + label + '</dt>', 'g')) || []).length, content.evidence.cards.length, label + ' appears on every card');
  assert.ok(!/independently reviewed\b(?!\.)/i.test(evidence.replace(/Not yet independently reviewed/g, '').replace(/independent reviewer/g, '')), 'No card claims independent review');
});

test('Every number on a page is a record with a source, and charts are drawn from those records', () => {
  const facts = new Map(content.facts.facts.map(f => [f.id, f]));
  const evidence = pages[IDEAS_ROOT + 'evidence.html'];
  for (const fact of facts.values()) assert.ok(ids(evidence).has('evidence--fact-' + fact.id), fact.id + ' has a record on the evidence page');
  const allowed = /\b(?:19|20)\d\d\b|ICD-11|95% confidence interval/g;
  const scan = (value, where) => {
    if (typeof value === 'string') {
      assert.ok(!/\d/.test(value.replace(/\{\{fact:[a-z0-9-]+\}\}/g, '').replace(allowed, '')), where + ' has a loose number: ' + value.slice(0, 80));
      for (const [, id] of value.matchAll(/\{\{fact:([a-z0-9-]+)\}\}/g)) assert.ok(facts.has(id), where + ' names a real record');
    } else if (Array.isArray(value)) value.forEach(v => scan(v, where));
    else if (value && typeof value === 'object') Object.entries(value).forEach(([k, v]) => { if (!['id', 'order', 'sourceIds', 'evidence', 'anchor', 'extra', 'diagrams', 'ideas', 'kind'].includes(k)) scan(v, where); });
  };
  content.ideas.ideas.forEach(idea => scan(idea, 'Idea ' + idea.id));
  content.evidence.cards.forEach(card => scan({claim: card.claim, who: card.who, did: card.did, found: card.found, cannot: card.cannot}, 'Card ' + card.id));
  content.links.links.forEach(link => scan(link.statement, 'Link'));
  content.questions.questions.forEach(q => scan([q.q, q.short], 'Question ' + q.id));
  for (const diagram of content.diagrams.diagrams.filter(d => d.type === 'chart')) {
    for (const row of diagram.groups.flatMap(g => g.rows)) {
      const fact = facts.get(row.fact);
      assert.ok(fact && [fact.value, fact.low, fact.high].every(Number.isFinite), diagram.id + ' draws from a numeric record');
      const page = Object.values(pages).find(html => html.includes('--' + diagram.id + '"'));
      assert.ok(page.includes(fact.display.replace(/&/g, '&amp;')), diagram.id + ' prints the same figures it draws');
    }
  }
});

test('Links between ideas use the closed list of words, and claims name their evidence', () => {
  const relations = content.links.relations, cards = new Set(content.evidence.cards.map(c => c.id));
  assert.equal(Object.keys(relations).length, 20);
  for (const word of ['contributes-to', 'reinforces', 'mediates', 'increases-risk-of', 'distinct-from', 'contradicts', 'interpreted-by'])
    assert.ok(relations[word], 'The list includes ' + word);
  assert.ok(relations['goes-with'].claim && relations['leads-to'].claim && relations['goes-with'].phrase !== relations['leads-to'].phrase, 'Association and cause stay apart');
  const linked = new Set();
  for (const link of content.links.links) {
    assert.ok(relations[link.rel], 'Known link word: ' + link.rel);
    if (relations[link.rel].claim) assert.ok(link.evidence?.length && link.evidence.every(id => cards.has(id)), 'Claim link names evidence: ' + link.from + ' ' + link.rel);
    else assert.equal(link.evidence, undefined);
    linked.add(link.from);
    if (link.to) linked.add(link.to);
  }
  for (const id of IDEAS_ORDER) assert.ok(linked.has(id), id + ' is connected');
  assert.equal(catalog.scoreboard.claimLinks, catalog.scoreboard.claimLinksWithEvidence);
});

test('The four doors open onto the same eight pages', () => {
  const index = pages[IDEAS_ROOT + 'index.html'], questions = pages[IDEAS_ROOT + 'questions.html'], map = pages[IDEAS_ROOT + 'map.html'], book = pages[IDEAS_ROOT + 'book-body-keeps-the-score.html'];
  for (const id of IDEAS_ORDER) {
    assert.ok(index.includes('href="' + id + '.html"'), 'Topic door reaches ' + id);
    assert.ok(map.includes('<a class="dg-link" href="' + id + '.html">'), 'Map door reaches ' + id);
    assert.ok(questions.includes('href="' + id + '.html"'), 'Question door reaches ' + id);
  }
  assert.equal(content.questions.questions.length, 12);
  const chapters = content['book-maps'].books[0].chapters;
  assert.deepEqual(chapters.map(c => c.n), Array.from({length: 20}, (_, i) => i + 1));
  assert.equal(chapters.filter(c => c.ideas.length).length, catalog.scoreboard.bookChaptersLinked);
  assert.ok(chapters.some(c => c.ideas.length === 0), 'Chapters with no real connection stay unlinked');
  assert.ok(book.includes('Trauma is not burnout'), 'The book map keeps trauma and burnout apart');
  assert.ok(book.includes('Chapter text inspected for this map: 0.'), 'The book map says what was not inspected');
});

test('The scoreboard reports the weakest measure first and claims no review', () => {
  const board = catalog.scoreboard;
  assert.equal(board.ideasIndependentlyReviewed, 0);
  assert.equal(board.evidenceCardsIndependentlyReviewed, 0);
  assert.equal(board.bookChapterTextInspected, 0);
  assert.equal(board.testedOnPhysicalIphone, false);
  assert.equal(board.numbersTiedToSource, board.numberRecords);
  assert.equal(catalog.editorialStatus, 'AI_ASSISTED_DRAFT_INDEPENDENT_REVIEW_PENDING');
  const evidence = pages[IDEAS_ROOT + 'evidence.html'];
  assert.ok(evidence.indexOf('Weakest measure: independent review, 0 of 8 ideas.') < evidence.indexOf('Ideas with a home page and an anchor picture'));
  assert.ok(pages[IDEAS_ROOT + 'index.html'].includes('Independent review: 0 of 8 ideas.'));
  const hash = createHash('sha256');
  return Promise.all(IDEAS_CONTENT.map(name => fs.readFile(path.join(root, name)))).then(files => {
    files.forEach(file => hash.update(file));
    assert.equal(hash.digest('hex'), catalog.contentSha256, 'The catalog names the exact content it was built from');
  });
});

test('The checker refuses content that breaks a promise', async t => {
  const original = path.join(root, IDEAS_ROOT, 'content');
  const cases = [
    ['a claim link with no evidence', 'links', d => { delete d.links.find(l => l.rel === 'contributes-to').evidence; }, /makes a claim, so it must name its evidence/],
    ['a link word outside the list', 'links', d => { d.links[0].rel = 'causes'; }, /outside the closed list/],
    ['a map line that is not a recorded link', 'links', d => { d.links = d.links.filter(l => !(l.from === 'burnout' && l.rel === 'eased-by' && l.to === 'recovery')); }, /not in links\.json/],
    ['a number typed into teaching text', 'ideas', d => { d.ideas[0].minute[0] += ' About 70% of people agree.'; }, /number typed into the text/],
    ['an unknown number record', 'ideas', d => { d.ideas[0].minute[0] += ' {{fact:made-up}}'; }, /unknown number record/],
    ['a number from a source the card does not cite', 'evidence', d => { d.cards[0].found += ' {{fact:tjasink-effect}}'; }, /source it does not cite/],
    ['an evidence card with no stated limit', 'evidence', d => { d.cards[3].cannot = ' '; }, /needs cannot/],
    ['an unknown evidence category', 'evidence', d => { d.cards[0].category = 'proven'; }, /unknown category/],
    ['a picture with no text twin', 'diagrams', d => { d.diagrams[0].twin = []; }, /text twin/],
    ['an anatomy picture with no licensed illustration', 'diagrams', d => { Object.assign(d.diagrams.find(g => g.id === 'd-stress-layers'), {type: 'anatomy', image: 'brain', height: 200, markers: []}); }, /registered, licensed illustration/],
    ['Punjabi text in a psychology page', 'ideas', d => { d.ideas[1].glance = 'ਤਣਾਅ'; }, /must be English/],
    ['an example not labelled as fictional', 'ideas', d => { d.ideas[2].life.scenario = 'Kiran finishes a night shift.'; }, /labelled as fictional/],
    ['an unread source that still carries a link', 'sources', d => { d.sources.find(s => s.access === 'citation-only').url = 'https://example.org/'; }, /carries no link/],
    ['a book map that skips a chapter', 'book-maps', d => { d.books[0].chapters.splice(4, 1); }, /every chapter once/],
    ['a question that leads nowhere', 'questions', d => { d.questions[0].ideas = []; }, /one to three ideas/],
    ['an idea with no picture', 'ideas', d => { d.ideas[4].anchor = 'd-missing'; }, /anchor picture/],
    ['a source nobody uses', 'sources', d => { d.sources.push({id: 's-spare', cite: 'Spare A. Unused. 2020.', url: 'https://example.org/x', kind: 'Review', access: 'abstract', checked: '2026-11-30'}); }, /not used anywhere/],
  ];
  for (const [name, file, change, reason] of cases) {
    await t.test('refuses ' + name, async () => {
      const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'mind-ideas-'));
      try {
        await fs.cp(original, dir, {recursive: true});
        const target = path.join(dir, file + '.json');
        const data = JSON.parse(await fs.readFile(target, 'utf8'));
        change(data);
        await fs.writeFile(target, JSON.stringify(data));
        const result = builder('--content', dir, '--dry-run');
        assert.equal(result.status, 1, 'The builder should fail: ' + result.stdout);
        const report = JSON.parse(result.stdout);
        assert.equal(report.status, 'FAIL');
        assert.match(report.reason, reason);
      } finally {
        await fs.rm(dir, {recursive: true, force: true});
      }
    });
  }
});
