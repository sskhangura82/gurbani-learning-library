#!/usr/bin/env node
// Build-time only. The guide ships no JavaScript, account or answer store.
// Every scripture route and vocabulary quotation comes from the admitted corpus.
import assert from 'node:assert/strict';
import {readFile, writeFile, mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {resolve, dirname} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
import {loadCorpus, readerLink} from './build-gurmat-breath.mjs';
import {SOURCES} from '../collections/source-reader/source-lock.mjs';
import {verifiedSourceIdentity} from '../collections/source-reader/core.mjs';
import {GURMAT, GURMAT_STEMS, GURMAT_HOME_PAGES, learningHomePage, LEARNING_CSP, LEARNING_PAGES} from './learning-modules.mjs';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const LESSONS = Object.freeze(GURMAT_STEMS.filter(id => !['index', 'sources', 'words-in-context'].includes(id)));
export const SOURCE_SELECTION = Object.freeze({
  'five-thieves':['M0X','T8SG',600], haumai:['3FU','8D52',466], jot:['W2V','9H5T',441],
  hukam:['LLL','MX4P',1], virtues:['741','5ZBZ',51], humility:['76A','Z0QP',470],
  'naam-sehaj':['TUL','ZU14',26], sangat:['ZJ4','91LZ',271], seva:['63C','XR83',26],
  sharing:['CA4','F1D9',1245], 'sikh-day':['3UX','V6AR',305], sohila:['AQF','215J',13],
});
export const WORD_FORMS = Object.freeze(['ਮਨ','ਹਉਮੈ','ਸਬਦੁ','ਕਿਰਪਾ','ਹੁਕਮਿ','ਨਾਉ','ਸਹਜਿ','ਸੰਤੋਖੁ','ਦਇਆ','ਸਤੁ','ਨੀਵੀ','ਸੰਗਿ','ਘਾਲਿ']);
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const slug = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
const pageName = (id, lang) => id + (lang === 'pa' ? '-pa' : '') + '.html';
const tr = (lang, en, pa) => lang === 'pa' ? pa : en;
const paragraphs = (values, lang) => values.map(value => `<p>${escape(value[lang])}</p>`).join('\n');
function shape(value, keys, label) {
  assert(value && typeof value === 'object' && !Array.isArray(value), `${label}: expected object`);
  assert.deepEqual(Object.keys(value).sort(), [...keys].sort(), `${label}: closed fields`);
}
function plain(value, label) {
  assert.equal(typeof value, 'string', `${label}: text required`);
  assert(value.trim() && !/[<>\u0000-\u0008]/.test(value), `${label}: plain text required`);
}
function bi(value, label) {
  shape(value, ['en','pa'], label); plain(value.en, label); plain(value.pa, label);
  assert(/[\u0a00-\u0a7f]/u.test(value.pa), `${label}: Punjabi required`);
}
function block(value, label) {
  shape(value, ['title','paragraphs'], label); bi(value.title, label);
  assert(Array.isArray(value.paragraphs) && value.paragraphs.length, `${label}: paragraphs required`);
  value.paragraphs.forEach((p,i) => bi(p, `${label}.${i}`));
}
function https(value) {
  const u = new URL(value);
  assert.equal(u.protocol, 'https:', 'External reference requires HTTPS');
  assert(!u.username && !u.password, 'External reference cannot contain credentials');
}

export async function loadInputs(root = ROOT) {
  const read = async name => JSON.parse(await readFile(resolve(root, 'gurmat/content', name + '.json'), 'utf8'));
  const [guide, sources, words, ...lessons] = await Promise.all([
    read('guide'), read('sources'), read('words-in-context'), ...LESSONS.map(read),
  ]);
  return {guide, sources, words, lessons};
}

export function validateGuide(data, corpus) {
  shape(data, ['guide','sources','words','lessons'], 'guide inputs');
  const {guide, sources, words, lessons} = data;
  shape(guide, ['schema','editorialStatus','title','intro','review','method','privacy','offline','references'], 'guide');
  assert.equal(guide.schema, 'glp.gurmat-guide.v1');
  assert.equal(guide.editorialStatus, 'EDITORIAL_DRAFT', 'Qualified approval cannot be inferred by the builder');
  for (const key of ['title','intro','review','privacy','offline']) bi(guide[key], key);
  assert.equal(guide.method.length, 3);
  guide.method.forEach(item => {shape(item, ['title','text'], 'method'); bi(item.title,'method title'); bi(item.text,'method text');});
  assert.equal(guide.references.length, 1);
  for (const ref of guide.references) {
    shape(ref, ['id','label','url','access','note'], 'practice reference');
    assert.equal(ref.id, 'rehat'); plain(ref.label, 'reference label'); https(ref.url);
    assert.equal(new URL(ref.url).hostname, 'sgpc.net');
    assert.equal(ref.access, 'article-excerpts', 'The full publication was not freshly inspected'); bi(ref.note,'reference scope');
  }
  shape(sources, ['schema','sourceBinding','records'], 'sources');
  assert.equal(sources.schema, 'glp.gurmat-guide.sources.v1');
  const binding = SOURCES.sggs;
  assert.deepEqual(sources.sourceBinding, {collectionId:binding.collectionId, editionId:binding.editionId,
    manifestPath:'collections/source-data/sggs/manifest.json',bytes:binding.bytes,sha256:binding.sha256}, 'Admitted digital source binding');
  assert.deepEqual(sources.records.map(s=>s.id).sort(), Object.keys(SOURCE_SELECTION).sort(), 'Exact source selection');
  const bySource = new Map();
  for (const record of sources.records) {
    shape(record, ['id','unitId','lineId','page','unitSha256','title','context','commentary'], 'source record');
    assert.deepEqual([record.unitId,record.lineId,record.page], SOURCE_SELECTION[record.id], 'Selected source identity');
    const unit = corpus.byUnit.get(record.unitId), line = unit?.lines.find(item=>item.id===record.lineId);
    assert(unit && line && line.page === record.page, 'Source line belongs to the declared unit and Ang');
    assert.equal(verifiedSourceIdentity(corpus.manifest,unit).unitSha256,record.unitSha256,'Complete source group digest');
    bi(record.title,'source title'); bi(record.context,'source extent');
    shape(record.commentary,['label','url','access','note'],'commentary');
    plain(record.commentary.label,'commentary label'); https(record.commentary.url);
    assert.equal(new URL(record.commentary.url).hostname,'www.gurugranthdarpan.net');
    assert.equal(record.commentary.access,'read'); bi(record.commentary.note,'actual commentary inspection');
    const route = '../' + readerLink(corpus,unit,line);
    bySource.set(record.id,{...record, unit, line, route});
  }
  assert.deepEqual(lessons.map(item=>item.id),LESSONS,'Complete ordered guide lessons');
  for (const lesson of lessons) {
    shape(lesson,['id','title','dek','aim','sections','example','practice','check'],lesson.id);
    for (const key of ['title','dek','aim']) bi(lesson[key],lesson.id+'.'+key);
    assert(lesson.sections.length>=3,'Substantive connected teaching sections required');
    assert.equal(new Set(lesson.sections.map(s=>s.id)).size,lesson.sections.length,'Unique section anchors');
    for (const section of lesson.sections) {
      shape(section,['id','title','paragraphs','sourceIds'],'lesson section');
      assert(slug.test(section.id) && !['main','practice','check','example','continue','sources'].includes(section.id),'Safe unique section ID');
      bi(section.title,'section title'); assert(section.paragraphs.length>0,'Teaching paragraph required');
      section.paragraphs.forEach(p=>bi(p,'teaching paragraph'));
      assert(Array.isArray(section.sourceIds) && new Set(section.sourceIds).size===section.sourceIds.length,'Source references are unique');
      for(const id of section.sourceIds) assert(bySource.has(id),'Unknown source reference: '+id);
      assert(section.sourceIds.length || (lesson.id==='daily-path' && section.id==='evening'),'Every teaching section needs its source; evening separately cites Rehat Maryada');
    }
    block(lesson.example, 'example'); block(lesson.practice, 'original learning invitation');
    shape(lesson.check,['question','answer'],'understanding check'); bi(lesson.check.question,'question'); bi(lesson.check.answer,'answer');
  }
  shape(words,['id','title','dek','aim','returnNote','words'],'vocabulary');
  assert.equal(words.id,'words-in-context');
  for(const key of ['title','dek','aim','returnNote'])bi(words[key],key);
  assert.deepEqual(words.words.map(w=>w.form),WORD_FORMS,'Exact contextual vocabulary selection');
  assert.equal(new Set(words.words.map(w=>w.id)).size,words.words.length,'Unique word anchors');
  for(const word of words.words) {
    shape(word,['id','form','sourceId','lineId','meaning','note','check','answer'],'word'); assert(slug.test(word.id));
    const record=bySource.get(word.sourceId); assert(record,'Vocabulary source exists');
    const line=record.unit.lines.find(l=>l.id===word.lineId); assert(line,'Vocabulary line belongs to source');
    assert(line.text.match(/[\u0a00-\u0a7f]+/gu).includes(word.form),'Vocabulary spelling is an exact token in the cited source');
    for(const key of ['meaning','note','check','answer']) bi(word[key],key);
    // Also resolve the vocabulary-specific focus through the production reader.
    readerLink(corpus,record.unit,line);
  }
  return bySource;
}

const LINKS = Object.freeze({
  morning:[['../nitnem/index.html','Open Nitnem','ਨਿਤਨੇਮ ਖੋਲ੍ਹੋ'],['../hukamnama/index.html','Dated Hukamnama','ਮਿਤੀ ਵਾਲਾ ਹੁਕਮਨਾਮਾ'],['../simran.html','Simran room','ਸਿਮਰਨ ਦਾ ਕਮਰਾ']],
  daytime:[['virtues-in-life.html','Study a virtue','ਗੁਣ ਦਾ ਅਧਿਐਨ'],['seva-and-sangat.html','Consider seva','ਸੇਵਾ ਬਾਰੇ ਵਿਚਾਰ']],
  evening:[['../nitnem/index.html?bani=rehras','Open Rehras Sahib','ਰਹਿਰਾਸ ਸਾਹਿਬ ਖੋਲ੍ਹੋ']],
  night:[['../nitnem/index.html?bani=sohila','Open Sohila','ਸੋਹਿਲਾ ਖੋਲ੍ਹੋ'],['../index.html?view=saved','Return to saved learning','ਸੰਭਾਲੇ ਅਧਿਐਨ ਵੱਲ ਜਾਓ']],
});
function localLang(href,lang) {
  if(lang==='pa' && /^[a-z-]+\.html$/.test(href))return href.replace('.html','-pa.html');
  return href;
}
function actions(items,lang) {
  return `<div class="actions">${items.map(([href,en,pa])=>`<a class="button" href="${escape(localLang(href,lang))}">${escape(tr(lang,en,pa))}</a>`).join('')}</div>`;
}
function sourceLinks(ids,lang,bySource) {
  return `<ul class="source-links">${ids.map(id=>{
    const s=bySource.get(id);
    return `<li><a data-source-id="${id}" href="${escape(s.route)}">${escape(s.title[lang])}</a><a class="source-context" href="${pageName('sources',lang)}#${id}">${tr(lang,'Passage context & commentary','ਪਾਠ ਦਾ ਸੰਦਰਭ ਅਤੇ ਵਿਆਖਿਆ')}</a></li>`;
  }).join('')}</ul>`;
}
function shell(id,lang,title,dek,body,guide) {
  const nav=[['index','Guide','ਮਾਰਗਦਰਸ਼ਕ'],['daily-path','A daily path','ਰੋਜ਼ਾਨਾ ਰਾਹ'],['words-in-context','Words','ਸ਼ਬਦ'],['sources','Sources','ਸਰੋਤ']];
  return `<!doctype html>
<!-- Generated by tools/build-gurmat-guide.mjs. Edit the declared bilingual content inputs. -->
<html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex,nofollow"><meta name="referrer" content="no-referrer">
<meta http-equiv="Content-Security-Policy" content="${LEARNING_CSP}"><meta name="theme-color" content="#f5f3ee">
<title>${escape(title)} · ${tr(lang,'Gurmat guide','ਗੁਰਮਤਿ ਮਾਰਗਦਰਸ਼ਕ')}</title>
<link rel="stylesheet" href="gurmat.css"><link rel="alternate" hreflang="en" href="${pageName(id,'en')}"><link rel="alternate" hreflang="pa" href="${pageName(id,'pa')}"></head>
<body data-guide-page="${id}"><a class="skip" href="#main">${tr(lang,'Skip to reading','ਪਾਠ ਵੱਲ ਜਾਓ')}</a>
<header class="site-header"><a class="wordmark" href="../index.html">${tr(lang,'GURBANI','ਗੁਰਬਾਣੀ')}<span>${tr(lang,'LEARNING LIBRARY','ਅਧਿਐਨ ਲਾਇਬ੍ਰੇਰੀ')}</span></a>
<nav class="languages" aria-label="Language"><a href="${pageName(id,'en')}" lang="en"${lang==='en'?' aria-current="page"':''}>English</a><a href="${pageName(id,'pa')}" lang="pa"${lang==='pa'?' aria-current="page"':''}>ਪੰਜਾਬੀ</a></nav></header>
<nav class="guide-nav" aria-label="${tr(lang,'Gurmat guide','ਗੁਰਮਤਿ ਮਾਰਗਦਰਸ਼ਕ')}">${nav.map(([key,en,pa])=>`<a href="${pageName(key,lang)}"${key===id?' aria-current="page"':''}>${tr(lang,en,pa)}</a>`).join('')}</nav>
<main id="main" tabindex="-1"><header class="hero"><p class="eyebrow">${tr(lang,'GURMAT · UNDERSTANDING & DAILY LIVING','ਗੁਰਮਤਿ · ਸਮਝ ਅਤੇ ਰੋਜ਼ਾਨਾ ਜੀਵਨ')}</p><h1>${escape(title)}</h1><p class="dek">${escape(dek)}</p><p class="review-label">${tr(lang,'Study draft · Sikh and Punjabi review pending','ਅਧਿਐਨ ਡ੍ਰਾਫਟ · ਸਿੱਖ ਅਤੇ ਪੰਜਾਬੀ ਸਮੀਖਿਆ ਬਾਕੀ')}</p></header>
${body}</main>
<footer class="site-footer"><p>${escape(guide.review[lang])}</p><p>${escape(guide.privacy[lang])}</p><details><summary>${tr(lang,'Offline reading','ਆਫ਼ਲਾਈਨ ਪਾਠ')}</summary><p>${escape(guide.offline[lang])}</p></details><nav aria-label="${tr(lang,'Continue reading','ਅੱਗੇ ਪੜ੍ਹੋ')}"><a href="../index.html">${tr(lang,'Library home','ਲਾਇਬ੍ਰੇਰੀ ਦਾ ਮੁੱਖ ਪੰਨਾ')}</a><a href="${pageName('sources',lang)}">${tr(lang,'Sources & method','ਸਰੋਤ ਅਤੇ ਵਿਧੀ')}</a></nav></footer></body></html>
`;
}
function renderIndex(data,lang) {
  const {guide,lessons}=data;
  const subjects=lessons.filter(l=>l.id!=='daily-path');
  const body=`<section class="daily-door" id="daily-door"><div><p class="eyebrow">${tr(lang,'BEGIN WITH THIS MOMENT','ਇਸ ਪਲ ਤੋਂ ਸ਼ੁਰੂ ਕਰੋ')}</p><h2>${tr(lang,'A reading. A question. An act of care.','ਇੱਕ ਪਾਠ। ਇੱਕ ਸਵਾਲ। ਇੱਕ ਸੰਭਾਲ ਭਰਿਆ ਕਰਮ।')}</h2><p>${tr(lang,'Find your way from morning reading to ordinary choices, evening Rehras and night Sohila. Return whenever you are ready.','ਸਵੇਰ ਦੇ ਪਾਠ ਤੋਂ ਰੋਜ਼ਾਨਾ ਚੋਣਾਂ, ਸ਼ਾਮ ਦੀ ਰਹਿਰਾਸ ਅਤੇ ਰਾਤ ਦੇ ਸੋਹਿਲੇ ਤੱਕ ਆਪਣਾ ਰਾਹ ਲੱਭੋ। ਜਦੋਂ ਤਿਆਰ ਹੋਵੋ ਮੁੜ ਆਓ।')}</p></div><a class="button" href="${pageName('daily-path',lang)}">${tr(lang,'Open the daily path','ਰੋਜ਼ਾਨਾ ਰਾਹ ਖੋਲ੍ਹੋ')}</a></section>
<section id="study-path" class="study-path"><div class="section-heading"><p class="eyebrow">${tr(lang,'FOLLOW A QUESTION','ਸਵਾਲ ਨਾਲ ਅੱਗੇ ਤੁਰੋ')}</p><h2>${tr(lang,'Understand the mind through Gurbani','ਗੁਰਬਾਣੀ ਰਾਹੀਂ ਮਨ ਨੂੰ ਸਮਝੋ')}</h2></div><div class="card-grid">${subjects.map(l=>`<article class="study-card"><h3><a href="${pageName(l.id,lang)}">${escape(l.title[lang])}</a></h3><p>${escape(l.dek[lang])}</p><a class="card-action" href="${pageName(l.id,lang)}">${tr(lang,'Read and reflect','ਪੜ੍ਹੋ ਅਤੇ ਵਿਚਾਰੋ')}</a></article>`).join('')}</div></section>
<section class="method"><h2>${tr(lang,'A way to study','ਅਧਿਐਨ ਦਾ ਢੰਗ')}</h2><div class="method-grid">${guide.method.map(m=>`<article><h3>${escape(m.title[lang])}</h3><p>${escape(m.text[lang])}</p></article>`).join('')}</div></section>
<section class="companion"><div><p class="eyebrow">${tr(lang,'WORDS IN CONTEXT','ਸੰਦਰਭ ਵਿੱਚ ਸ਼ਬਦ')}</p><h2>${tr(lang,'Let familiar words open into meaning.','ਜਾਣੇ-ਪਛਾਣੇ ਸ਼ਬਦਾਂ ਦੇ ਅਰਥ ਖੋਲ੍ਹੋ।')}</h2><p>${escape(data.words.dek[lang])}</p></div><a class="button" href="${pageName('words-in-context',lang)}">${tr(lang,'Explore thirteen words','ਤੇਰਾਂ ਸ਼ਬਦ ਵੇਖੋ')}</a></section>
<section class="companion secondary"><div><h2>${tr(lang,'Continue into everyday skills','ਰੋਜ਼ਾਨਾ ਹੁਨਰਾਂ ਵੱਲ ਵਧੋ')}</h2><p>${tr(lang,'Living Wisdom offers separate original journeys on repair, repetitive thinking, values and learning. Their psychology sources and purposes remain distinct from the Gurbani readings here.','ਲਿਵਿੰਗ ਵਿਜ਼ਡਮ ਵਿੱਚ ਰਿਸ਼ਤਿਆਂ ਦੇ ਸੁਧਾਰ, ਮੁੜ-ਮੁੜ ਸੋਚਣ, ਮੁੱਲਾਂ ਅਤੇ ਸਿੱਖਣ ਬਾਰੇ ਵੱਖਰੇ ਮੌਲਿਕ ਪਾਠ ਹਨ। ਉਨ੍ਹਾਂ ਦੇ ਮਨੋਵਿਗਿਆਨਕ ਸਰੋਤ ਅਤੇ ਮਕਸਦ ਇੱਥੋਂ ਦੇ ਗੁਰਬਾਣੀ ਪਾਠ ਤੋਂ ਵੱਖਰੇ ਰਹਿੰਦੇ ਹਨ।')}</p></div><a class="button" href="../psychology/living-wisdom/index.html">${tr(lang,'Living Wisdom · English','ਲਿਵਿੰਗ ਵਿਜ਼ਡਮ · ਅੰਗਰੇਜ਼ੀ')}</a></section>`;
  return shell('index',lang,guide.title[lang],guide.intro[lang],body,guide);
}
function renderLesson(lesson,data,lang,bySource) {
  const title=lesson.title[lang], isDay=lesson.id==='daily-path';
  const body=`<div class="reading"><aside class="aim"><h2>${tr(lang,'What you will explore','ਇਸ ਪਾਠ ਦਾ ਮਕਸਦ')}</h2><p>${escape(lesson.aim[lang])}</p></aside>
<nav class="jump-links" aria-label="${tr(lang,'On this page','ਇਸ ਪੰਨੇ ਉੱਤੇ')}">${lesson.sections.map(s=>`<a href="#${s.id}">${escape(s.title[lang])}</a>`).join('')}<a href="#practice">${tr(lang,'Try it in life','ਜੀਵਨ ਵਿੱਚ ਵਿਚਾਰੋ')}</a></nav>
${lesson.sections.map(s=>`<section class="teaching-section" id="${s.id}"><h2>${escape(s.title[lang])}</h2>${paragraphs(s.paragraphs,lang)}${sourceLinks(s.sourceIds,lang,bySource)}${isDay&&s.id==='evening'?`<p class="citation"><a href="${pageName('sources',lang)}#rehat">${tr(lang,'SGPC Rehat Maryada · Articles III–IV','ਸ਼੍ਰੋਮਣੀ ਕਮੇਟੀ ਦੀ ਰਹਿਤ ਮਰਯਾਦਾ · ਧਾਰਾ III–IV')}</a></p>`:''}${isDay?actions(LINKS[s.id],lang):''}</section>`).join('')}
<section class="example" id="example"><p class="eyebrow">${tr(lang,'ORIGINAL FICTIONAL EXAMPLE','ਮੌਲਿਕ ਕਲਪਿਤ ਮਿਸਾਲ')}</p><h2>${escape(lesson.example.title[lang])}</h2>${paragraphs(lesson.example.paragraphs,lang)}</section>
<section class="practice" id="practice"><p class="eyebrow">${tr(lang,'AN OPTIONAL LEARNING INVITATION','ਸਿੱਖਣ ਦਾ ਚੋਣਵਾਂ ਸੱਦਾ')}</p><h2>${escape(lesson.practice.title[lang])}</h2>${paragraphs(lesson.practice.paragraphs,lang)}</section>
<section class="understanding" id="check"><h2>${tr(lang,'Make the distinction your own','ਫ਼ਰਕ ਨੂੰ ਆਪਣੇ ਸ਼ਬਦਾਂ ਵਿੱਚ ਸਮਝੋ')}</h2><p>${escape(lesson.check.question[lang])}</p><details><summary>${tr(lang,'Consider an answer','ਜਵਾਬ ਵਿਚਾਰੋ')}</summary><div>${paragraphs([lesson.check.answer],lang)}</div></details></section>
<section class="continue" id="continue"><h2>${tr(lang,'Keep the learning connected','ਅਧਿਐਨ ਦਾ ਜੋੜ ਬਣਾਈ ਰੱਖੋ')}</h2>${actions([['index.html','Choose another question','ਕੋਈ ਹੋਰ ਸਵਾਲ ਚੁਣੋ'],['words-in-context.html','Notice the words','ਸ਼ਬਦਾਂ ਵੱਲ ਧਿਆਨ ਦਿਓ'],...(isDay?[]:[['daily-path.html','Bring it into your day','ਦਿਨ ਵਿੱਚ ਨਾਲ ਲੈ ਚੱਲੋ']])],lang)}
${lesson.id==='naam-and-attention'?actions([['../gurmat-breath.html','Read Breath, Naam & Gurmat','ਸਾਹ, ਨਾਮ ਅਤੇ ਗੁਰਮਤਿ ਪੜ੍ਹੋ'],['../simran.html','Open the Simran room','ਸਿਮਰਨ ਦਾ ਕਮਰਾ ਖੋਲ੍ਹੋ']],lang):''}
${lesson.id==='seva-and-sangat'?actions([['../sukhmani.html','Read the complete Sukhmani Sahib','ਸੰਪੂਰਨ ਸੁਖਮਨੀ ਸਾਹਿਬ ਪੜ੍ਹੋ']],lang):''}
${lesson.id==='hukam-and-responsibility'?actions([['../pauri-2-lesson.html','Study the complete second Pauri','ਦੂਜੀ ਪਉੜੀ ਦਾ ਪੂਰਾ ਅਧਿਐਨ']],lang):''}
</section></div>`;
  return shell(lesson.id,lang,title,lesson.dek[lang],body,data.guide);
}
function renderWords(data,lang,bySource,corpus) {
  const w=data.words;
  const body=`<div class="reading"><aside class="aim"><h2>${tr(lang,'Context before a definition','ਪਰਿਭਾਸ਼ਾ ਤੋਂ ਪਹਿਲਾਂ ਸੰਦਰਭ')}</h2><p>${escape(w.aim[lang])}</p></aside>
<nav class="word-index" aria-label="${tr(lang,'Words in this study','ਇਸ ਅਧਿਐਨ ਦੇ ਸ਼ਬਦ')}">${w.words.map(word=>`<a lang="pa" href="#word-${word.id}">${escape(word.form)}</a>`).join('')}</nav>
${w.words.map(word=>{
  const s=bySource.get(word.sourceId), line=s.unit.lines.find(l=>l.id===word.lineId);
  const route='../'+readerLink(corpus,s.unit,line);
  return `<article class="word-card" id="word-${word.id}"><h2 lang="pa">${escape(word.form)}</h2><p class="word-meaning">${escape(word.meaning[lang])}</p><figure><figcaption>${tr(lang,'Original line · read its complete passage below','ਮੂਲ ਪੰਕਤੀ · ਹੇਠਾਂ ਪੂਰਾ ਪਾਠ ਖੋਲ੍ਹੋ')}</figcaption><blockquote class="original" lang="pa" data-unit-id="${s.unitId}" data-line-id="${line.id}">${escape(line.text)}</blockquote></figure><p>${escape(word.note[lang])}</p><p class="citation"><a data-source-id="${s.id}" data-vocabulary-line="${line.id}" href="${escape(route)}">${escape(s.title[lang])}</a> · <a href="${pageName('sources',lang)}#${s.id}">${tr(lang,'Context & commentary','ਸੰਦਰਭ ਅਤੇ ਵਿਆਖਿਆ')}</a></p><p class="word-question">${escape(word.check[lang])}</p><details><summary>${tr(lang,'Recall, then check','ਯਾਦ ਕਰੋ, ਫਿਰ ਮਿਲਾਓ')}</summary><div><p>${escape(word.answer[lang])}</p></div></details></article>`;
}).join('')}
<section class="practice" id="practice"><h2>${tr(lang,'Return to the words','ਸ਼ਬਦਾਂ ਵੱਲ ਮੁੜੋ')}</h2><p>${escape(w.returnNote[lang])}</p></section></div>`;
  return shell(w.id,lang,w.title[lang],w.dek[lang],body,data.guide);
}
function renderSources(data,lang,bySource) {
  const body=`<div class="reading"><section class="aim"><h2>${tr(lang,'Three things to keep distinct','ਤਿੰਨ ਗੱਲਾਂ ਵੱਖਰੀਆਂ ਰੱਖੋ')}</h2><p>${tr(lang,'Original Gurbani is read from this library’s named Shabad OS digital edition. The English and Punjabi teaching here is original editorial interpretation. The examples and optional invitations are learning aids written for this guide.','ਮੂਲ ਗੁਰਬਾਣੀ ਇਸ ਲਾਇਬ੍ਰੇਰੀ ਦੇ ਨਿਰਧਾਰਤ ਸ਼ਬਦ ਓਐਸ ਡਿਜਿਟਲ ਸੰਸਕਰਣ ਤੋਂ ਪੜ੍ਹੀ ਜਾਂਦੀ ਹੈ। ਇੱਥੇ ਅੰਗਰੇਜ਼ੀ ਅਤੇ ਪੰਜਾਬੀ ਸਿੱਖਿਆ ਸਾਡੀ ਮੌਲਿਕ ਸੰਪਾਦਕੀ ਵਿਆਖਿਆ ਹੈ। ਮਿਸਾਲਾਂ ਅਤੇ ਚੋਣਵੇਂ ਸੱਦੇ ਇਸ ਮਾਰਗਦਰਸ਼ਕ ਲਈ ਲਿਖੇ ਸਿੱਖਣ ਦੇ ਸਾਧਨ ਹਨ।')}</p><p>${escape(data.guide.review[lang])}</p><p>${tr(lang,'A checked digital match is not independent printed collation or scholarly approval. Commentary inspection is recorded separately from the complete original passage. Ang numbers and exact passage links remain available so you can examine the reading.','ਡਿਜਿਟਲ ਪਾਠ ਦਾ ਮਿਲਾਪ ਛਪੇ ਸਰੂਪ ਨਾਲ ਸੁਤੰਤਰ ਅੱਖਰ-ਅੱਖਰ ਜਾਂਚ ਜਾਂ ਵਿਦਵਾਨੀ ਮਨਜ਼ੂਰੀ ਨਹੀਂ ਹੈ। ਵਿਆਖਿਆ ਦੀ ਪੜ੍ਹਤ ਪੂਰੇ ਮੂਲ ਪਾਠ ਤੋਂ ਵੱਖਰੀ ਦਰਜ ਹੈ। ਅੰਗ ਅਤੇ ਪਾਠ ਦੇ ਸਹੀ ਲਿੰਕ ਦਿੱਤੇ ਹਨ ਤਾਂ ਕਿ ਤੁਸੀਂ ਆਪ ਅਧਿਐਨ ਕਰ ਸਕੋ।')}</p></section>
${data.sources.records.map(record=>{
  const s=bySource.get(record.id);
  return `<article class="source-card" id="${s.id}"><p class="eyebrow">${tr(lang,'ORIGINAL PASSAGE & INTERPRETIVE WITNESS','ਮੂਲ ਪਾਠ ਅਤੇ ਵਿਆਖਿਆ ਦਾ ਸਰੋਤ')}</p><h2>${escape(s.title[lang])}</h2><p>${escape(s.context[lang])}</p><p><a class="button" data-source-id="${s.id}" href="${escape(s.route)}">${tr(lang,'Open the complete source group','ਮੂਲ ਪਾਠ ਦਾ ਪੂਰਾ ਭਾਗ ਖੋਲ੍ਹੋ')}</a></p><h3>${tr(lang,'Named commentary','ਨਾਮ ਨਾਲ ਦਿੱਤੀ ਵਿਆਖਿਆ')}</h3><p><a href="${escape(s.commentary.url)}" rel="noopener noreferrer">${escape(s.commentary.label)}</a></p><p>${escape(s.commentary.note[lang])}</p><details><summary>${tr(lang,'Digital edition and passage identity','ਡਿਜਿਟਲ ਸੰਸਕਰਣ ਅਤੇ ਪਾਠ ਦੀ ਪਛਾਣ')}</summary><div><p>${escape(data.sources.sourceBinding.editionId)}</p><p>${tr(lang,'Complete group','ਪੂਰਾ ਭਾਗ')}: <code>${s.unitId}</code> · ${tr(lang,'Focus line','ਕੇਂਦਰੀ ਪੰਕਤੀ')}: <code>${s.lineId}</code></p><p class="hash">SHA-256: <code>${s.unitSha256}</code></p></div></details></article>`;
}).join('')}
${data.guide.references.map(ref=>`<article class="source-card" id="${ref.id}"><h2>${escape(ref.label)}</h2><p>${escape(ref.note[lang])}</p><p><a href="${escape(ref.url)}" rel="noopener noreferrer">${tr(lang,'Read the official publication','ਅਧਿਕਾਰਤ ਪ੍ਰਕਾਸ਼ਨ ਪੜ੍ਹੋ')}</a></p></article>`).join('')}
<section class="method"><h2>${tr(lang,'Study without flattening differences','ਫ਼ਰਕ ਕਾਇਮ ਰੱਖ ਕੇ ਅਧਿਐਨ')}</h2><p>${tr(lang,'Connections to psychology or other traditions should identify their own sources, purposes and limits. A result about attention, generosity or belonging does not by itself prove a theological claim. The larger Mind and Wisdom libraries retain their separate research and editorial review.','ਮਨੋਵਿਗਿਆਨ ਜਾਂ ਹੋਰ ਪਰੰਪਰਾਵਾਂ ਨਾਲ ਜੋੜ ਦੇ ਆਪਣੇ ਸਰੋਤ, ਮਕਸਦ ਅਤੇ ਹੱਦਾਂ ਸਪਸ਼ਟ ਹੋਣ। ਸੁਰਤ, ਵੰਡ ਜਾਂ ਸਾਂਝ ਬਾਰੇ ਨਤੀਜਾ ਆਪਣੇ ਆਪ ਆਤਮਕ ਦਾਅਵਾ ਸਿੱਧ ਨਹੀਂ ਕਰਦਾ। ਵੱਡੀਆਂ ਮਨ ਅਤੇ ਵਿਜ਼ਡਮ ਲਾਇਬ੍ਰੇਰੀਆਂ ਦੀ ਖੋਜ ਅਤੇ ਸੰਪਾਦਕੀ ਸਮੀਖਿਆ ਵੱਖਰੀ ਰਹਿੰਦੀ ਹੈ।')}</p></section></div>`;
  return shell('sources',lang,tr(lang,'Follow the teaching back to its source.','ਸਿੱਖਿਆ ਦੇ ਮੂਲ ਸਰੋਤ ਤੱਕ ਜਾਓ।'),tr(lang,'Twelve original passage references, named commentary, and an honest account of what has been checked.','ਮੂਲ ਪਾਠ ਦੇ ਬਾਰਾਂ ਹਵਾਲੇ, ਨਾਮ ਨਾਲ ਦਿੱਤੀ ਵਿਆਖਿਆ ਅਤੇ ਕੀ ਜਾਂਚਿਆ ਗਿਆ ਉਸ ਦਾ ਸਪਸ਼ਟ ਬਿਆਨ।'),body,data.guide);
}

export function renderPages(data,corpus) {
  const bySource=validateGuide(data,corpus), pages=new Map();
  for(const lang of ['en','pa']) {
    pages.set('gurmat/'+pageName('index',lang),renderIndex(data,lang));
    for(const lesson of data.lessons)pages.set('gurmat/'+pageName(lesson.id,lang),renderLesson(lesson,data,lang,bySource));
    pages.set('gurmat/'+pageName('words-in-context',lang),renderWords(data,lang,bySource,corpus));
    pages.set('gurmat/'+pageName('sources',lang),renderSources(data,lang,bySource));
  }
  assert.deepEqual([...pages.keys()].sort(),GURMAT.pages,'Only the registered pages are emitted');
  return pages;
}

export async function verifyLinks(pages,root=ROOT) {
  const targets=new Map();
  for(const [name,html] of pages)for(const match of html.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
    const href=match[1].replaceAll('&amp;','&');
    const url=new URL(href,'https://guide.invalid/'+name);
    if(url.hostname!=='guide.invalid') { https(url.href); continue; }
    const target=decodeURIComponent(url.pathname).slice(1);
    assert(!target.split('/').includes('..') && !url.username && !url.password,'Internal route boundary');
    targets.set(target,1);
    const bytes=pages.get(target) ?? await readFile(resolve(root,target),'utf8');
    if(url.hash && target.endsWith('.html') && !url.search)assert(bytes.includes(`id="${decodeURIComponent(url.hash.slice(1))}"`),'Missing local anchor: '+name+' '+href);
  }
  // Reuse the delivery packager's actual inclusion policy. Existing-on-disk is
  // insufficient: unshipped Wisdom pages must not become broken guide links.
  const code = `import importlib.util,json,sys\nfrom pathlib import Path\nspec=importlib.util.spec_from_file_location('package',Path(sys.argv[1])/'tools/package-device-preview.py')\np=importlib.util.module_from_spec(spec);spec.loader.exec_module(p)\nnames=json.load(sys.stdin)\nmissing=[name for name in names if not p.included(name)]\nassert not missing, 'Destinations outside delivered runtime: '+repr(missing)\nprint(len(names))`;
  execFileSync('python3',['-B','-c',code,root],{input:JSON.stringify([...targets.keys()]),encoding:'utf8',stdio:['pipe','pipe','pipe']});
  return targets.size;
}

export async function buildGuide({root=ROOT,write=false}={}) {
  const [data,corpus]=await Promise.all([loadInputs(root),loadCorpus(root)]);
  const pages=renderPages(data,corpus);
  const targets=await verifyLinks(pages,root);
  const outputs=new Map(pages);
  for(const name of GURMAT_HOME_PAGES)outputs.set(name,learningHomePage(name,await readFile(resolve(root,name),'utf8')));
  outputs.set('tools/preview/learning-pages.json',JSON.stringify(LEARNING_PAGES,null,2)+'\n');
  const report={schema:'glp.gurmat-guide.source-verification.v1',sourceBinding:data.sources.sourceBinding,
    status:'DIGITAL_BINDINGS_VERIFIED',editorialStatus:data.guide.editorialStatus,qualifiedReview:'PENDING',
    passages:data.sources.records.map(s=>({id:s.id,unitId:s.unitId,lineId:s.lineId,page:s.page,unitSha256:s.unitSha256,
      completeLineIds:corpus.byUnit.get(s.unitId).lines.map(l=>l.id),route:'../'+readerLink(corpus,corpus.byUnit.get(s.unitId),corpus.byLine.get(s.lineId).line)})),
    vocabulary:data.words.words.map(w=>({id:w.id,form:w.form,sourceId:w.sourceId,lineId:w.lineId,sourceTextSha256:hash(corpus.byLine.get(w.lineId).line.text)})),
    pages:pages.size,localDestinations:targets,files:{},
    limits:['Digital source agreement is not printed collation or qualified Sikh/Punjabi approval.','Original vocabulary lines are emitted verbatim from the admitted corpus.','Guide offline coverage does not include all linked full-source chunks.']};
  for(const name of GURMAT.files.filter(n=>!n.endsWith('.html')))report.files[name]=hash(await readFile(resolve(root,name)));
  for(const [name,text] of outputs)report.files[name]=hash(text);
  outputs.set('evidence/gurmat-guide/source-verification.json',JSON.stringify(report,null,2)+'\n');
  for(const [name,text] of outputs) {
    if(write){await mkdir(dirname(resolve(root,name)),{recursive:true});await writeFile(resolve(root,name),text);}
    else assert.equal(await readFile(resolve(root,name),'utf8'),text,'Stale generated file: '+name);
  }
  return {data,corpus,pages,report};
}

if(process.argv[1] && import.meta.url===pathToFileURL(resolve(process.argv[1])).href) {
  assert(process.argv.slice(2).every(f=>['--write','--check'].includes(f)),'Use --write or --check');
  const result=await buildGuide({write:process.argv.includes('--write')});
  console.log(`Gurmat guide ${process.argv.includes('--write')?'generated':'verified'}: ${result.report.pages} bilingual pages, ${result.report.passages.length} exact passage bindings, ${result.report.vocabulary.length} contextual words, ${result.report.localDestinations} delivered destinations.`);
}
