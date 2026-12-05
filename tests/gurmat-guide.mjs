// Source-bound authoring and delivered-route contracts, including refusal cases.
import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {loadCorpus} from '../tools/build-gurmat-breath.mjs';
import {ROOT,loadInputs,validateGuide,renderPages,verifyLinks,buildGuide,WORD_FORMS} from '../tools/build-gurmat-guide.mjs';
import {GURMAT,LEARNING_CSP} from '../tools/learning-modules.mjs';

const [data,corpus]=await Promise.all([loadInputs(),loadCorpus()]);
const copy=()=>structuredClone(data);

test('The generated bilingual guide and exact source receipt are reproducible',async()=>{
  const result=await buildGuide();
  assert.equal(result.report.pages,20);
  assert.equal(result.report.passages.length,12);
  assert.equal(result.report.vocabulary.length,13);
  assert.equal(result.report.qualifiedReview,'PENDING');
  assert.deepEqual([...result.pages.keys()].sort(),GURMAT.pages);
});

test('Source edits cannot silently substitute an edition, unit, focus line or digest',()=>{
  const changes=[
    d=>{d.sources.sourceBinding.editionId='another-edition';},
    d=>{d.sources.records[0].unitId='3FU';},
    d=>{d.sources.records[0].lineId='LW9D';},
    d=>{d.sources.records[0].page=601;},
    d=>{d.sources.records[0].unitSha256='0'.repeat(64);},
    d=>{d.sources.records.pop();},
    d=>{d.sources.records[0].id=d.sources.records[1].id;},
  ];
  for(const change of changes){const d=copy();change(d);assert.throws(()=>validateGuide(d,corpus));}
});

test('Contextual words must be exact whole tokens within their stated passage',()=>{
  assert.equal(WORD_FORMS.length,13);
  for(const change of [
    d=>{d.words.words[0].form='ਮਨੁ';},
    d=>{d.words.words[0].lineId='LW9D';},
    d=>{d.words.words[0].sourceId='haumai';},
    d=>{d.words.words[0].lineId='KB46';},
    d=>{d.words.words[1].id=d.words.words[0].id;},
  ]){const d=copy();change(d);assert.throws(()=>validateGuide(d,corpus));}
});

test('Teaching retains bilingual content, honest review state and actual source-inspection scope',()=>{
  for(const change of [
    d=>{d.guide.editorialStatus='APPROVED';},
    d=>{d.guide.references[0].access='full-text-read';},
    d=>{d.lessons[0].sections[0].paragraphs[0].pa='English only';},
    d=>{d.lessons[0].sections[0].sourceIds=['untraced-quote'];},
    d=>{d.lessons[0].sections[0].sourceIds=[];},
    d=>{d.lessons[0].sections[0].paragraphs[0].en='<script>run()</script>';},
    d=>{d.lessons[0].sections[0].id='practice';},
  ]){const d=copy();change(d);assert.throws(()=>validateGuide(d,corpus));}
});

test('Every vocabulary quotation is emitted unchanged from its authenticated source',()=>{
  const pages=renderPages(data,corpus);
  for(const lang of ['en','pa']){
    const html=pages.get('gurmat/words-in-context'+(lang==='pa'?'-pa':'')+'.html');
    const quotes=[...html.matchAll(/<blockquote class="original" lang="pa" data-unit-id="([^"]+)" data-line-id="([^"]+)">([^<]+)<\/blockquote>/g)];
    assert.equal(quotes.length,13);
    for(const q of quotes){
      const line=corpus.byUnit.get(q[1]).lines.find(l=>l.id===q[2]);
      // The admitted Gurmukhi source currently contains no HTML-reserved chars.
      assert(!/[&<>"']/.test(line.text)); assert.equal(q[3],line.text);
    }
  }
  const haumai=data.sources.records.find(s=>s.id==='haumai');
  assert.deepEqual(corpus.byUnit.get(haumai.unitId).lines.slice(-3).map(l=>l.id),['8D52','LW9D','DKDD'],
    'The selected complete source retains affliction/remedy, grace/Shabad and conclusion');
});

test('Generated pages are static, language-paired and free of answer capture',()=>{
  for(const [name,html] of renderPages(data,corpus)){
    assert(html.includes('content="'+LEARNING_CSP+'"'),name+' exact CSP');
    assert.doesNotMatch(html,/<(?:script|iframe|embed|object|form|input|textarea)\b|\son[a-z]+\s*=|javascript:/i);
    assert.equal((html.match(/<h1\b/g)||[]).length,1);
    assert.equal((html.match(/<main\b/g)||[]).length,1);
    assert(html.includes('<html lang="'+(name.endsWith('-pa.html')?'pa':'en')+'">'));
    assert(html.includes('nav class="languages" aria-label="Language"'));
  }
});

test('A link to an existing but undelivered page or a nonexistent anchor is refused',async()=>{
  const pages=renderPages(data,corpus);
  assert((await verifyLinks(pages))>20);
  // World Wisdom is delivered on the combined branch, so a repository test page stands in for an
  // existing page that is deliberately left out of device delivery.
  const unshipped=new Map(pages); unshipped.set('gurmat/index.html',pages.get('gurmat/index.html').replace('href="daily-path.html"','href="../tests/sw-browser.html"'));
  await assert.rejects(()=>verifyLinks(unshipped),/Destinations outside delivered runtime/);
  const missing=new Map(pages);missing.set('gurmat/index.html',pages.get('gurmat/index.html').replace('href="daily-path.html"','href="daily-path.html#not-a-section"'));
  await assert.rejects(()=>verifyLinks(missing),/Missing local anchor/);
});

test('The new guide leaves all prior scripture, readers and private-learning code untouched',()=>{
  const base='93918b35256e84a9204e68dd138773d99988d25f';
  const protectedRoots=['collections/','js/','nitnem/','salok-','knowledge/','hukamnama/','private-library/','listen/','library/','practice-data/'];
  const protectedFiles=['full-japji.html','sukhmani.html','gurmat-breath.html','simran.html','pauri-2-lesson.html'];
  const changed=execFileSync('git',['diff',base,'--name-only'],{cwd:ROOT,encoding:'utf8'}).trim().split('\n').filter(Boolean);
  assert.deepEqual(changed.filter(name=>protectedFiles.includes(name)||protectedRoots.some(prefix=>name.startsWith(prefix))),[]);
});
