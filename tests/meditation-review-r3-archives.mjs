// Run first, before any legacy suites regenerate reports, and again precommit.
// Current test reports may be new CI outputs; frozen prior evidence is not edited.
import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs/promises';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {verifyMeditationReviewR3ArchivedEvidence, MEDITATION_REVIEW_R3_BASE} from './helpers/meditation-review-r3-scope.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = name => fs.readFile(path.join(root, name));
const git = (...args) => execFileSync('git', args, {cwd: root, maxBuffer: 64 * 1024 * 1024});
const files = () => git('ls-files', '--cached', '--others', '--exclude-standard', '-z')
  .toString().split('\0').filter(Boolean);

test('All 1145 prior evidence snapshots are present and byte-identical to the reviewed PR81 commit', async () => {
  assert.deepEqual(await verifyMeditationReviewR3ArchivedEvidence(), {
    base: MEDITATION_REVIEW_R3_BASE, checked: 1145
  });
});

test('Archived source records, summaries and screenshots reject any changed byte', async () => {
  for (const name of ['evidence/meditation-review-r2/change-scope.json', 'evidence/meditation-review-r2/summary.json',
    'evidence/meditation-review-r2/gurmat/source-verification.json', 'evidence/meditation-review-r2/gurmat/mobile-reading.png']) {
    await assert.rejects(() => verifyMeditationReviewR3ArchivedEvidence({readFile: async requested => requested === name
      ? Buffer.concat([await read(requested), Buffer.from('\n')]) : read(requested)}), /prior evidence stays byte-identical/);
  }
});

test('A prior evidence path cannot disappear from the inventory or become unreadable', async () => {
  const missing = 'evidence/meditation-review-r2/summary.json';
  await assert.rejects(() => verifyMeditationReviewR3ArchivedEvidence({listFiles: () => files().filter(name => name !== missing)}),
    /prior evidence path remains present/);
  await assert.rejects(() => verifyMeditationReviewR3ArchivedEvidence({readFile: name => {
    if (name === missing) throw Error('synthetic deleted archived evidence');
    return read(name);
  }}), /synthetic deleted archived evidence/);
});

test('New R3 reports are allowed without exempting any earlier evidence file', async () => {
  const result = await verifyMeditationReviewR3ArchivedEvidence({
    listFiles: () => [...files(), 'evidence/meditation-review-r3/negative-control-fixture.json']
  });
  assert.equal(result.checked, 1145);
});
