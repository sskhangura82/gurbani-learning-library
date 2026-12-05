import fs from 'node:fs/promises';
import {fileURLToPath} from 'node:url';

const wave=fileURLToPath(new URL('../',import.meta.url));
const manifest=JSON.parse(await fs.readFile(wave+'manifest.json','utf8'));
const n=manifest.currentWaveCounts,c=manifest.combinedNewCounts,a=manifest.aggregate,r=manifest.reviewCoverage;
const fmt=x=>x.toLocaleString('en-US');
const completeFirstPass=r.currentWaveFirstPassGroups===n.groups;
const sireeThrough=Math.max(28,...manifest.completedCohorts.filter(x=>/^sireeraag-/.test(x.key)).map(x=>Number(x.key.split('-').at(-1))));
const akalThrough=Math.max(30,...manifest.completedCohorts.filter(x=>/^akal-ustat-/.test(x.key)).map(x=>Number(x.key.split('-').at(-1))));
const text=`## Why this is needed

The full-reader source and curriculum foundation exists, but most source groups still lack complete English and Punjabi explanations at Simple, Detailed and Deep Study levels. This PR adds source-bound authored teaching and its review evidence so the content can be assessed against exact pinned originals.

## What this PR contains

| Scope | Draft groups | Pinned original rows | Teaching sections | Paired EN/PA paragraphs | Bilingual word notes |
| --- | ---: | ---: | ---: | ---: | ---: |
| Frozen first authoring wave | ${manifest.firstWave.counts.groups} | ${fmt(manifest.firstWave.counts.sourceRows)} | ${manifest.firstWave.counts.sections} | ${fmt(manifest.firstWave.counts.bilingualParagraphs)} | ${manifest.firstWave.counts.wordNotes} |
| Continuation wave | ${n.groups} | ${fmt(n.sourceRows)} | ${n.sections} | ${fmt(n.bilingualParagraphs)} | ${n.wordNotes} |
| **All new work** | **${c.groups}** | **${fmt(c.sourceRows)}** | **${c.sections}** | **${fmt(c.bilingualParagraphs)}** | **${c.wordNotes}** |

Each group also has a separate bilingual reflection, source locators and an inspection record. The new continuation extends Siree Raag through provider group ${sireeThrough} and Akal Ustat through cumulative Chhand ${akalThrough}. The original Gurbani is preserved; explanatory wording and source variations remain separate.

- [Current continuation report](https://github.com/sskhangura82/gurbani-learning-library/blob/feature/full-granth-authoring-20261129/evidence/full-granth/authoring/wave-20261129-02/README.md) and [exact current manifest](https://github.com/sskhangura82/gurbani-learning-library/blob/feature/full-granth-authoring-20261129/evidence/full-granth/authoring/wave-20261129-02/manifest.json)
- [Frozen first-wave report](https://github.com/sskhangura82/gurbani-learning-library/blob/feature/full-granth-authoring-20261129/evidence/full-granth/authoring/wave-20261129/README.md)
- [Authoring and review contract](https://github.com/sskhangura82/gurbani-learning-library/blob/feature/full-granth-authoring-20261129/docs/FULL_GRANTH_AUTHORING_CONTRACT_20261129.md)

Including the two earlier admitted SGGS drafts and the separately held KKH candidate, located draft coverage is **${a.allLocatedDraftGroups} of ${fmt(a.totalSourceGroups)} source groups (${a.groupCoveragePercent.toFixed(2)}%)** and **${fmt(a.allLocatedDraftSourceRows)} of ${fmt(a.totalSourceRows)} original rows (${a.rowCoveragePercent.toFixed(2)}%)**. **${fmt(a.groupsWithoutLocatedFullThreeLevelDraft)} groups still need a located complete three-level bilingual draft.** The existing standalone Bani courses are separate editions and are not added to these counts. Unfinished templates are excluded.

## Actual Claude review

ChatGPT is the author; the actual Claude CLI is the subsequent model reviewer. ${completeFirstPass?'Every completed continuation cohort has a saved first-pass report.':`Saved first-pass reports currently cover ${r.currentWaveFirstPassGroups} continuation groups in ${r.currentWaveFirstPassCohorts} cohorts.`} There are ${r.currentWaveSuccessfulReports} successful saved continuation reports and ${r.priorWaveSuccessfulReports} successful first-wave reports, with unsuccessful attempts preserved separately where applicable.

Reviews and author responses preserve exact scope, complete before/after changes, source checks, disagreements and remaining questions. Follow-up reports cover their stated amendment sets; successful process completion is not approval. Current manuscript hashes and review status are recorded in the continuation evidence. Material source questions have been checked against complete local commentary passages and, for Akal Ustat, the actual Harbans Singh and Sardara Singh page images. Qualified Gurbani, qualified Punjabi, editorial and rights assessment remain outstanding.

## Verification and application behavior

All counted continuation drafts pass strict source-bound intake validation. Every pinned original row and every English/Punjabi teaching, note and reflection string matches its current manuscript. The manifests check unique group/row coverage, protected catalog and KKH hashes, the frozen first wave and the restriction of changes to documentation/evidence. The separate structural coverage audit is saved with its exact snapshot time and input hashes. CI results apply to the commit displayed by GitHub.

**New runtime admissions: 0. New publications: 0. Qualified approvals: 0.** All new canonical drafts keep independentEditorial, qualifiedGurbani and qualifiedPunjabi PENDING, with publicationAllowed false. Existing readers, catalog, learning state and runtime behavior remain unchanged. The legacy Jaap 165 correction proposal is still held and unapplied in the earlier Nitnem reader.

This remains a **draft PR**. Steve retains merge and release authority. The full two-Granth teaching corpus is not complete.
`;
await fs.writeFile(wave+'review/pull-request-body.md',text);
console.log(JSON.stringify({path:wave+'review/pull-request-body.md',sourceManifestRecordedAt:manifest.recordedAt,groups:c.groups,rows:c.sourceRows}));
