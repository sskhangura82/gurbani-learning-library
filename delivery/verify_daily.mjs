// Verify every archived Daily Hukamnama record against the public key pinned at the reviewed commit.
// Checks, for each events/DATE.json: the envelope shape and key id, the ECDSA P-256 signature over the
// exact payload bytes, the date inside the payload, and that the named source file has the signed digest.
// Reads only; prints {status, dates} and exits 1 on the first archive that does not hold.
import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash, createPublicKey, verify} from 'node:crypto';
import {pathToFileURL} from 'node:url';

const args = Object.fromEntries(process.argv.slice(2).reduce((pairs, value, index, all) =>
  value.startsWith('--') ? [...pairs, [value.slice(2), all[index + 1]]] : pairs, []));
const archive = path.resolve(args.archive), failures = [], dates = [];
const {PUBLICATION_KEY, KEY_ID} = await import(pathToFileURL(path.resolve(args['key-module'])).href);
const publicKey = createPublicKey({key: PUBLICATION_KEY, format: 'jwk'});
const canonical = value => /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(value);
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');

let names = [];
try { names = (await fs.readdir(path.join(archive, 'events'))).filter(name => name.endsWith('.json')).sort(); } catch {}
for (const name of names) {
  const date = name.slice(0, -5);
  try {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw Error('file name is not a date');
    const envelope = JSON.parse(await fs.readFile(path.join(archive, 'events', name), 'utf8'));
    if (Object.keys(envelope).sort().join(',') !== 'keyId,payload,schema,signature' || envelope.schema !== 'glp.hukamnama.envelope.v1')
      throw Error('unexpected envelope');
    if (envelope.keyId !== KEY_ID) throw Error('signed with a different key id');
    if (!canonical(envelope.payload) || !canonical(envelope.signature)) throw Error('encoding is not canonical');
    const payload = Buffer.from(envelope.payload, 'base64'), signature = Buffer.from(envelope.signature, 'base64');
    if (signature.length !== 64 || !verify('sha256', payload, {key: publicKey, dsaEncoding: 'ieee-p1363'}, signature))
      throw Error('signature does not verify');
    const event = JSON.parse(payload.toString('utf8'));
    if (event.date !== date || event.schema !== 'glp.hukamnama.event.v1') throw Error('payload is for a different date');
    const named = /^\.\/sources\/([a-f0-9]{64}(?:\.mark-spacing)?\.json)$/.exec(event.source?.path ?? '');
    if (!named) throw Error('source path is not content-addressed');
    if (sha256(await fs.readFile(path.join(archive, 'sources', named[1]))) !== event.source.sha256) throw Error('source bytes differ from the signed digest');
    dates.push(date);
  } catch (error) {
    failures.push(date + ': ' + String(error.message || error).slice(0, 120));
  }
}
console.log(JSON.stringify(failures.length ? {status: 'FAIL', failures} : {status: 'PASS', keyId: KEY_ID, dates}));
if (failures.length) process.exitCode = 1;
