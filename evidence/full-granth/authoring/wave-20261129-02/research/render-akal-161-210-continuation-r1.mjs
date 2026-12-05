// Deterministic review rendering for this cohort only. No approval or runtime admission.
import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';

const base = new URL('../', import.meta.url);
const ids = ['08E', '07J', 'FUG', '6FF', '4QB', 'KMZ', 'LQ3', '6RM', 'V9L', 'Y74', 'ALS', '5BH'];
const output = new URL('review/dasam-akal-ustat-161-210.md', base);
const drafts = [];
const sha = x => createHash('sha256').update(x).digest('hex');
let m = '# Akal Ustat — Chhands 161–210\n\n'
  + 'Original English and Punjabi teaching at Simple, Detailed and Deep levels. '
  + 'This is an AI-assisted review manuscript, separate from Gurbani. '
  + 'Independent editorial, qualified Gurbani and qualified Punjabi review remain PENDING; publication is disallowed.\n\n'
  + 'The twelve complete provider groups preserve 192 source rows, including twelve headings. '
  + 'Simple gives a passage-specific overview. Detailed follows every source row and its substantive clauses. '
  + 'Deep examines the argument, imagery, source interpretation and relevant alternatives. '
  + 'Source choices are attributed; paragraph references and exact original identities are also retained in the canonical JSON drafts. '
  + 'Hash and source-identity checks in this manuscript are author structural checks, not independent model verification or semantic approval. The saved first-pass Claude report predates the continuation-r1 amendments; its scope is not extended to these bytes.\n\n';
for (const id of ids) {
  const raw = await fs.readFile(new URL(`drafts/dasam/${id}.json`, base));
  const d = JSON.parse(raw); drafts.push(d);
  m += `## ${id} — ${d.title.en}\n\n${d.title.pa}\n\n`
    + `Author-computed canonical normalized draft SHA-256: \`${sha(JSON.stringify(d))}\`\n\n`
    + `Collection: ${d.identity.collectionId}. Edition: ${d.identity.editionId}. Manifest SHA-256: \`${d.identity.manifestSha256}\`.\n\n`
    + `Original unit SHA-256: \`${d.identity.unitSha256}\`\n\n`
    + `Author: ${d.author.name}\n\n### Original Gurbani\n\n`;
  for (const row of d.original.lines) {
    m += `**${row.id} · source order ${row.order} · provider page ${row.page}**\n\n${row.text}\n\n`;
  }
  for (const s of d.sections) {
    m += `### ${s.title.en}\n\n${s.title.pa}\n\n`;
    for (const [level,label] of [['simple','Simple'],['detailed','Detailed'],['deep','Deep Study']]) {
      m += `#### ${label}\n\n`;
      for (const p of s[level]) {
        m += `${p.text.en}\n\n${p.text.pa}\n\n`
          + `*Source rows: ${p.lineIds.join(', ')}. References: ${p.sourceIds.join(', ')}.*\n\n`;
      }
    }
  }
  if (d.wordNotes.length) m += '### Word notes\n\n';
  for (const w of d.wordNotes) {
    m += `#### ${w.term} — row ${w.lineId}\n\n${w.meaning.en}\n\n${w.meaning.pa}\n\n`
      + `*References: ${w.sourceIds.join(', ')}.*\n\n`;
  }
  m += `### Reflection — educational prompt, separate from scripture\n\n${d.reflection.en}\n\n${d.reflection.pa}\n\n`
    + '### Sources and inspection declarations\n\n';
  for (const s of d.sources) {
    m += `- **${s.id}**: [${s.label}](${s.url}). ${s.locator} `
      + `Inspection: ${s.inspection}${s.inspectedAt ? ' at '+s.inspectedAt : ''}.\n`;
  }
  m += '\n';
}
m = m.trimEnd() + '\n';
await fs.writeFile(output,m);

// Exact bilingual pairs are checked independently of section assembly. Repeated
// pairs require the corresponding number of rendered occurrences.
const pairCounts = new Map();
let paragraphs=0, wordNotes=0, sourceRows=0;
const requiredPair = (en,pa) => {
  const pair = `${en}\n\n${pa}`;
  pairCounts.set(pair,(pairCounts.get(pair) ?? 0)+1);
};
for (const d of drafts) {
  if (!m.includes(`## ${d.identity.unitId} — ${d.title.en}\n\n${d.title.pa}`)) throw Error('MANUSCRIPT_DRAFT_TITLE');
  if (!m.includes(`Author: ${d.author.name}`)) throw Error('MANUSCRIPT_AUTHOR');
  for (const source of d.sources) {
    const exactSource = `- **${source.id}**: [${source.label}](${source.url}). ${source.locator} Inspection: ${source.inspection}${source.inspectedAt ? ' at '+source.inspectedAt : ''}.`;
    if (!m.includes(exactSource)) throw Error('MANUSCRIPT_SOURCE_LOCATOR');
  }
  if (!m.includes(`Original unit SHA-256: \`${d.identity.unitSha256}\``)) throw Error('MANUSCRIPT_IDENTITY');
  for (const row of d.original.lines) {
    sourceRows++;
    const exact = `**${row.id} · source order ${row.order} · provider page ${row.page}**\n\n${row.text}\n\n`;
    if (!m.includes(exact)) throw Error(`MANUSCRIPT_ORIGINAL:${row.id}`);
  }
  for (const section of d.sections) {
    if (!m.includes(`### ${section.title.en}\n\n${section.title.pa}\n\n`)) throw Error('MANUSCRIPT_TITLE');
    for (const level of ['simple','detailed','deep']) for (const p of section[level]) {
      paragraphs++; requiredPair(p.text.en,p.text.pa);
      const paired = `${p.text.en}\n\n${p.text.pa}\n\n*Source rows: ${p.lineIds.join(', ')}. References: ${p.sourceIds.join(', ')}.*`;
      if (!m.includes(paired)) throw Error('MANUSCRIPT_PARAGRAPH_REFS');
    }
  }
  for (const w of d.wordNotes) {
    wordNotes++;requiredPair(w.meaning.en,w.meaning.pa);
    const exactWord = `#### ${w.term} — row ${w.lineId}\n\n${w.meaning.en}\n\n${w.meaning.pa}\n\n*References: ${w.sourceIds.join(', ')}.*`;
    if (!m.includes(exactWord)) throw Error('MANUSCRIPT_WORD_REFERENCE');
  }
  requiredPair(d.reflection.en,d.reflection.pa);
}
for (const [pair,count] of pairCounts) if (m.split(pair).length-1 < count) throw Error('MANUSCRIPT_PAIR_COUNT');
const result = {status:'EXACT_CURRENT_DRAFT_TEXT_PARITY',sourceRows,sections:drafts.reduce((a,d)=>a+d.sections.length,0),
  bilingualParagraphs:paragraphs,teachingLanguageParagraphs:paragraphs*2,wordNotes,reflections:drafts.length,
  bytes:Buffer.byteLength(m),sha256:sha(m),path:'review/dasam-akal-ustat-161-210.md',
  limits:'Text and reference parity only. No semantic approval or publication admission.'};
await fs.writeFile(new URL('review/dasam-akal-ustat-161-210-continuation-r1-manuscript-parity.json',base),JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify(result,null,2));
