// Writes or checks the builder's record of the Listen Along keep-pace layer.
// The record lists exact bytes for a reviewer; it does not approve them.
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {LISTEN_PACE_ADDED, LISTEN_PACE_MODIFIED, LISTEN_PACE_VERSION} from './listen-pace-inventory.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const RECORD = 'evidence/listen-pace/change-scope.json';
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
  schema: 'glp.listen-pace.change-scope.v1',
  base,
  offlineVersion: LISTEN_PACE_VERSION,
  reviewStatus: 'BUILDER_RECORD_UNREVIEWED',
  summary: 'Listen Along can fill the lines the listener has not marked, at the pace of the listener’s own marks. Marks remain the only asserted timings.',
  modified: LISTEN_PACE_MODIFIED.map(name => ({path: name, beforeSha256: sha(before(name)), afterSha256: sha(now(name))})),
  added: LISTEN_PACE_ADDED.map(name => ({path: name, sha256: sha(now(name))}))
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
