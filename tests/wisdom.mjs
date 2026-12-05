// World Wisdom library (GLP-001): integrity and safety regressions for
// tools/build-wisdom.py. Each defect is applied in memory to the real library;
// the builder must refuse it. Nothing on disk is changed.
import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {WISDOM_PAGES, LEARNING_CSP} from '../tools/learning-modules.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const env = {...process.env, PYTHONDONTWRITEBYTECODE: '1'};
const harness = name => {
  const r = spawnSync('python3', ['-B', path.join(root, 'tests/wisdom_harness.py'), name], {cwd: root, encoding: 'utf8', env});
  assert.equal(r.status, 0, r.stderr);
  return JSON.parse(r.stdout);
};
const read = name => fs.readFileSync(path.join(root, name), 'utf8');

test('Every World Wisdom page is current and registered', () => {
  const r = spawnSync('python3', ['-B', 'tools/build-wisdom.py', '--check'], {cwd: root, encoding: 'utf8', env});
  assert.equal(r.status, 0, r.stderr);
  const onDisk = fs.readdirSync(path.join(root, 'wisdom')).filter(n => n.endsWith('.html')).map(n => 'wisdom/' + n).sort();
  assert.deepEqual(onDisk, [...WISDOM_PAGES]);
});

test('The unchanged library builds without refusal', () => {
  assert.equal(harness('none').refused, false);
});

const refusals = {
  'unverified-quote-in-teaching': /may not be shown as a quotation/,
  'copyrighted-source-quoted': /may be cited, not quoted/,
  'gurbani-pointer-with-text': /points to the Gurbani lane/,
  'teacher-unknown-kind': /kind is a person or an anonymous text/,
  'vedic-quote-unverified-source': /source paramananda-upanishads is not verified/,
  'section-unknown-course': /is not a registered Wisdom Traditions course/,
  'section-missing': /ten sections; found 9/,
  'text-in-no-section': /belongs to no section/,
  'course-lesson-outside-courses': /a course lesson lives in a Wisdom Traditions course/,
  'supervised-practice-with-steps': /carry no instructions/,
  'gurmukhi-outside-quote': /Gurmukhi text outside a registered non-scripture quotation/,
  'cure-claim': /no cure claims/,
  'broken-link': /broken link/,
  'broken-anchor': /missing anchor/,
  'daily-uses-unverified': /only a verified quotation may appear/,
  'unverified-isbn': /ISBN is shown only once verified/,
  'page-number-unverified': /page references wait/,
  'missing-section': /missing section differences/,
  'no-reflection-question': /reflection question/,
  'evidence-card-without-source': /every evidence card cites a source/,
  'streak-language': /no streaks/,
  'gurbani-text-as-quotation': /Gurbani text belongs to the Gurbani lane/,
  'course-source-off-registry': /needs its record in the shared registry/,
  'course-source-unknown-record': /unknown registry record/,
  'course-link-differs': /link differs from registry record/,
  'course-unread-but-verified': /must record that verification/,
  'course-read-but-pending': /must record that verification/,
  'course-gurbani-in-registry': /belongs to the Gurbani lane, not this registry/,
  'quoted-source-without-layers': /records its work, edition, witness and review layers/,
  'unresolved-witness-as-public-domain': /rights category is witness-unresolved/,
  'unresolved-rights-without-flag': /rights say the witness is unresolved but the witness layer does not/,
  'open-witness-without-credit': /names its licence and the credit it asks for/,
  'language-review-unrecorded': /records the language review/,
  'quote-passage-not-listed': /its passage is not listed in the record/,
  'vedic-study-free-paragraph': /keeps the text, later readings and modern uses apart/,
  'vedic-study-without-readings': /needs readings that separate/,
  'later-reading-uncited': /a later reading cites its source/,
  'later-reading-anonymous': /a later reading names whose reading it is/,
  'readings-without-setting': /readings begin from the text in its own setting/,
  'collation-witness-quoted': /source kanripo-ddj-hfl is restricted-unverified; it may be cited, not quoted/,
};
for (const [defect, why] of Object.entries(refusals)) {
  test('Refuses: ' + defect, () => {
    const r = harness(defect);
    assert.equal(r.refused, true, defect + ' was not refused');
    assert.match(r.why, why);
  });
}

test('Text is escaped: markup in content never becomes markup on the page', () => {
  const r = harness('escaped-markup');
  assert.equal(r.refused, false);
  const page = r.pages['teaching-epictetus-control.html'];
  assert.ok(page.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
  assert.ok(!/<script\b/i.test(page));
});

test('Pages are script-free under the closed learning policy and say they are drafts', () => {
  for (const name of WISDOM_PAGES) {
    const s = read(name);
    assert.ok(s.includes('<meta http-equiv="Content-Security-Policy" content="' + LEARNING_CSP + '">'), name);
    assert.equal(/<script\b|\son[a-z]+\s*=|\sstyle\s*=|<(?:iframe|form|input|object|embed)\b/i.test(s), false, name);
    assert.ok(s.includes('not yet independently reviewed'), name + ' carries the draft status');
  }
});

test('Quotations on pages are exactly the registry text, and only verified ones appear', () => {
  const reg = JSON.parse(read('wisdom/registry/quotations.json')).quotations;
  const byId = new Map(reg.map(q => [q.id, q]));
  const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#x27;');
  let seen = 0;
  for (const name of WISDOM_PAGES) {
    const s = read(name);
    for (const m of s.matchAll(/<figure class="wq"[^>]*data-quote="([^"]+)"/g)) {
      const q = byId.get(m[1]);
      assert.ok(q, name + ' shows an unregistered quotation ' + m[1]);
      assert.ok(['verified-original', 'verified-translation'].includes(q.class), name + ' shows ' + q.id + ' (' + q.class + ')');
      const first = (q.translation || q.original).split('\n')[0];
      assert.ok(s.includes(esc(first)), name + ' changed the text of ' + q.id);
      seen++;
    }
  }
  assert.ok(seen > 20);
});

test('Daily Wisdom never stands in for the Daily Hukamnama', () => {
  const s = read('wisdom/daily.html');
  assert.match(s, /separate from the Daily Hukamnama/);
  assert.equal(/\bstreak|leaderboard|\bscore\b/i.test(s.replace(/<[^>]+>/g, ' ')), false);
});

test('Gurbani perspectives are links to the Gurbani lane, never text written here', () => {
  const bridges = JSON.parse(read('wisdom/content/bridges.json')).bridges;
  for (const b of bridges) for (const p of b.perspectives.filter(p => p.kind === 'gurbani-pointer')) {
    assert.ok(!('text' in p) && !('quote' in p), b.id);
    for (const href of [p.href, ...(p.links || []).map(x => x.href)]) {
      assert.ok(/^\.\.\/(?:psychology\/connection-|full-japji|pauri-2-lesson|gurmat\/|salok-farid\/)/.test(href), b.id + ' points to an existing Gurbani-lane page: ' + href);
      assert.ok(fs.existsSync(path.join(root, 'wisdom', href)), href + ' exists');
    }
  }
});

test('Texts not yet cleared are labelled where they appear and listed as release blockers', () => {
  const rights = read('wisdom/rights.html');
  assert.match(rights, /id="not-yet-cleared"/);
  const notCleared = rights.slice(rights.indexOf('id="not-yet-cleared"'));
  assert.ok(notCleared.includes('sources.html#src-punjabi-kavita-bulleh'), 'the Bulleh Shah witness is listed as not yet cleared');
  for (const id of ['saswara-rigveda', 'advaita-sharada-mula', 'ganjoor-masnavi']) {
    const s = JSON.parse(read('wisdom/registry/sources.json')).sources.find(x => x.id === id);
    assert.equal(s.rights, 'restricted-unverified', id + ' is now a collation witness only');
    assert.ok(!s.passages, id + ' supplies no displayed passage');
  }
  const bulleh = read('wisdom/teaching-bulleh-who-am-i.html');
  assert.match(bulleh, /terms are not yet resolved, so it is shown in this draft only/);
  const creation = read('wisdom/teaching-rigveda-creation.html');
  assert.match(creation, /Sanskrit Wikisource contributors \(sa\.wikisource\.org\), <a href="https:\/\/creativecommons\.org\/licenses\/by-sa\/4\.0\/"/);
  assert.match(creation, /awaiting review by a qualified reader of the original language/);
  const duty = read('wisdom/teaching-gita-own-duty.html');
  assert.match(duty, /Telang/);
  assert.match(duty, /Sanskrit Wikisource contributors/);
  const reed = read('wisdom/teaching-rumi-reed.html');
  assert.match(reed, /Nicholson/);
  const gita = read('wisdom/teaching-gita-action.html');
  assert.match(gita, /drafted line by line with AI assistance/);
  assert.doesNotMatch(gita, /Our working translation/);
  const ench = read('wisdom/teaching-epictetus-control.html');
  assert.match(ench, /Perseus Digital Library, Tufts University, <a href="https:\/\/creativecommons.org\/licenses\/by-sa\/4.0\/"/);
});

test('Vedic source studies keep the text, later readings, scholarship and modern uses apart', () => {
  const page = read('wisdom/teaching-chandogya-tat-tvam-asi.html');
  for (const h of ['In the text and its own setting', 'Later traditions of reading', 'Modern scholarship', 'Modern uses of the passage']) {
    assert.ok(page.includes('<h3>' + h + '</h3>'), h);
  }
  for (const id of ['iep-ramanuja', 'iep-madhva', 'brereton-1986', 'sep-personhood-india']) {
    assert.ok(page.includes('sources.html#src-' + id), id + ' is cited');
  }
});

test('One shared source registry: every Wisdom Traditions course source names its registry record', () => {
  const reg = new Map(JSON.parse(fs.readFileSync(path.join(root, 'wisdom/registry/sources.json'), 'utf8')).sources.map(x => [x.id, x]));
  const manifest = JSON.parse(fs.readFileSync(path.join(root, 'tools/learning-modules.json'), 'utf8'));
  const courses = manifest.modules.filter(m => m.series === 'wisdom');
  assert.equal(courses.length, 5, 'five Wisdom Traditions courses');
  let linked = 0;
  for (const m of courses) {
    for (const s of JSON.parse(fs.readFileSync(path.join(root, m.room, 'content/sources.json'), 'utf8')).sources) {
      if (s.access === 'corpus') { assert.equal(s.registry, undefined, s.id + ' stays with the Gurbani lane'); continue; }
      if (s.access === 'inherited' && !s.registry) continue;
      const r = reg.get(s.registry);
      assert.ok(r, m.id + ' ' + s.id + ' has a registry record');
      if (s.url && r.url) assert.equal(s.url, r.url, s.id + ' same link');
      assert.equal(s.access === 'citation-only', r.verification === 'pending', s.id + ' verification matches what was read');
      linked++;
    }
  }
  assert.ok(linked >= 60, 'course sources are registered (' + linked + ')');
  const page = fs.readFileSync(path.join(root, 'wisdom/sources.html'), 'utf8');
  assert.ok(page.includes('../psychology/wisdom-buddha/sources.html'), 'the registry page names the courses that use a record');
});

test('The Gītā course teaches all eighteen chapters, each followed by a verse study with the Sanskrit', () => {
  const manifest = JSON.parse(read('tools/learning-modules.json'));
  const m = manifest.modules.find(x => x.id === 'wisdom-5');
  assert.ok(m, 'the Gītā course is registered');
  assert.equal(m.ideas.length, 18, 'one lesson for each chapter');
  const links = JSON.parse(read('psychology/wisdom-gita/content/links.json')).links;
  const externals = new Map(JSON.parse(read('psychology/wisdom-gita/content/externals.json')).externals.map(e => [e.id, e]));
  for (const id of m.ideas) {
    const studies = links.filter(l => l.from === id && l.rel === 'explained-in' && l.to.startsWith('ww-gita-'));
    assert.ok(studies.length >= 1, id + ' leads to a verse study');
    for (const l of studies) {
      const page = read(path.join('psychology/wisdom-gita', externals.get(l.to).href));
      assert.match(page, /lang="sa"/, l.to + ' shows the Sanskrit');
      assert.match(page, /Telang|Arnold/, l.to + ' shows a public-domain translation');
    }
  }
  const course = read('psychology/wisdom-gita/freedom-and-letting-go.html');
  for (const who of ['Śaṅkara', 'Rāmānuja', 'Madhva']) assert.ok(course.includes(who), who + ' is read separately');
});
