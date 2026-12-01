// Writes or checks the builder's record of the Daily Hukamnama mark-spacing layer.
// The record lists exact bytes for a reviewer; it does not approve them.
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {HUKAMNAMA_MARK_SPACING_MODIFIED, HUKAMNAMA_MARK_SPACING_TOOLS, HUKAMNAMA_MARK_SPACING_VERSION} from './hukamnama-mark-spacing-inventory.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const RECORD = 'evidence/hukamnama-mark-spacing/change-scope.json';
const args = process.argv.slice(2);
const baseArg = args.find(arg => arg.startsWith('--base='));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const now = name => fs.readFileSync(path.join(root, name));
let previous = null;
try { previous = JSON.parse(now(RECORD)); } catch {}
const base = baseArg ? baseArg.slice(7) : previous?.base;
if (!/^[a-f0-9]{40}$/.test(base ?? '')) { console.error('Give the full parent commit: --base=<40 hex>'); process.exit(1); }
const before = name => execFileSync('git', ['show', base + ':' + name], {cwd: root, maxBuffer: 64 * 1024 * 1024});
const record = {
  schema: 'glp.hukamnama-mark-spacing.change-scope.v1',
  base,
  offlineVersion: HUKAMNAMA_MARK_SPACING_VERSION,
  reviewStatus: 'BUILDER_RECORD_UNREVIEWED',
  summary: 'The Daily Hukamnama pipeline and reader admit one more comparison class: the official page matches the pinned text in every letter, sign, numeral and word division and differs only in ASCII spacing beside a danda. The pinned text is what is shown. A different word division is reported and refused.',
  modified: HUKAMNAMA_MARK_SPACING_MODIFIED.map(name => ({path: name, beforeSha256: sha(before(name)), afterSha256: sha(now(name))})),
  added: [],
  tooling: HUKAMNAMA_MARK_SPACING_TOOLS.map(name => ({path: name, beforeSha256: sha(before(name)), afterSha256: sha(now(name))}))
};
const text = JSON.stringify(record, null, 2) + '\n';
if (args.includes('--write')) {
  fs.mkdirSync(path.dirname(path.join(root, RECORD)), {recursive: true});
  fs.writeFileSync(path.join(root, RECORD), text);
  console.log(JSON.stringify({status: 'PASS', mode: 'write', record: RECORD}));
} else {
  const same = previous && JSON.stringify(previous, null, 2) + '\n' === text;
  console.log(JSON.stringify({status: same ? 'PASS' : 'NEEDS_REFRESH', mode: 'check', record: RECORD}));
  if (!same) process.exitCode = 1;
}
