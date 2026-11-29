// Offline deployment-contract tests. All values below are synthetic; no Google
// key is read and no API, repository, or hosting mutation is performed.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {configureYouTube} from '../tools/preview/configure-youtube.mjs';

const repository = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const helper = path.join(repository, 'tools/preview/configure-youtube.mjs');
const BUNDLE = 'collections/source-reader/read-along.bundle.mjs';
const CONFIG = 'collections/source-reader/read-along-config.mjs';
const RECEIPT = 'qa-verification.json';
const fakeKey = 'GLP_SYNTHETIC_BROWSER_CONFIGURATION_ONLY';
const sha = value => createHash('sha256').update(value).digest('hex');
const sri = value => 'sha384-' + createHash('sha384').update(value).digest('base64');
const sorted = entries => Object.fromEntries([...entries].sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0));
const json = value => Buffer.from(JSON.stringify(value, null, 2) + '\n');
const baselineBundle = await fs.readFile(path.join(repository, BUNDLE));
const baselineConfig = await fs.readFile(path.join(repository, CONFIG));
const baselineWorker = await fs.readFile(path.join(repository, 'sw.js'), 'utf8');
const sourceCommit = 'a'.repeat(40);

function syntheticPackage({legacy = false} = {}) {
  const guides = legacy ? ['welcome.html', 'preview.html'] : ['start.html', 'welcome.html', 'preview.html'];
  const files = new Map([
    [BUNDLE, baselineBundle], [CONFIG, baselineConfig],
    ['index.html', Buffer.from('<!doctype html><html lang="en"><title>Fixture</title><body>Original text remains.</body></html>')],
    ['listen/index.html', Buffer.from('<!doctype html><html lang="en"><title>Listen fixture</title><body>'
      + '<script type="module" src="../' + BUNDLE + '" integrity="' + sri(baselineBundle) + '" crossorigin="anonymous"></script></body></html>')],
    ['collections/example.json', Buffer.from('{"original":"ਸਾਸਿ ਸਾਸਿ"}\n')],
    ['robots.txt', Buffer.from('User-agent: *\nDisallow: /\n')],
  ]);
  for (const guide of guides) files.set(guide, Buffer.from('<!doctype html><html><title>Preview fixture</title><body><p>'
    + 'Embedded YouTube playback still needs the site’s API key connected.</p></body></html>'));
  const sourceHashes = sorted([...files].filter(([name]) => !guides.includes(name)).map(([name, bytes]) => [name, sha(bytes)]));
  const sourceRuntimeDigest = sha(JSON.stringify(sourceHashes));
  files.set('qa-build.json', json({buildId: legacy ? 'qa6-fixture' : 'qa7-fixture',
    sourceRepository: 'sskhangura82/gurbani-learning-library', sourceCommit,
    sourceState: 'COMMITTED_INTEGRATION', sourceRuntimeDigest, cacheVersion: 'qa-fixture-unconfigured',
    publicPreviewUrl: 'https://glp001-iphone-qa.github.io/glp001-iphone-test/',
    phoneGuide: guides[0], familySiteRelease: false, youtubeProviderKeyConfigured: false,
    physicalIphoneAcceptance: 'NOT_RECORDED', physicalIpadAcceptance: 'NOT_RECORDED'}));
  const cacheEntries = ['./', './index.html', './listen/', './listen/index.html', './' + BUNDLE, './qa-build.json', ...guides.map(name => './' + name)];
  const cache = Object.fromEntries(cacheEntries.map(asset => {
    const name = asset.slice(2) + (asset.endsWith('/') ? 'index.html' : '');
    return [asset, sha(files.get(name))];
  }));
  files.set('sw.js', Buffer.from(baselineWorker.replace(/const VERSION="[^"]+";/, 'const VERSION="qa-fixture-unconfigured";')
    .replace(/const EXPECTED=\{[^\n]+\};/, () => 'const EXPECTED=' + JSON.stringify(cache) + ';')));
  files.set(RECEIPT, json({packageMarker: legacy ? 'glp001-qa6-static-runtime-v2' : 'glp001-qa7-static-runtime-v1',
    sourceCommit, sourceRuntimeFilesSha256: sourceHashes, sourceRuntimeDigest,
    immutableRuntimeCount: 3, immutableRuntimeSha256Match: true,
    htmlAdaptations: [...files].filter(([name]) => name.endsWith('.html')).map(([name, bytes]) => ({path: name, sourceSha256: sha(bytes), previewSha256: sha(bytes)})),
    workerLogicUnchangedFromIntegratedSource: true, cacheAssetCount: cacheEntries.length, cacheFingerprintsMatch: true,
    publishedFilesSha256: sorted([...files].map(([name, bytes]) => [name, sha(bytes)]))}));
  return files;
}
async function writeFiles(root, files) {
  for (const [name, bytes] of files) {
    await fs.mkdir(path.dirname(path.join(root, name)), {recursive: true});
    await fs.writeFile(path.join(root, name), bytes);
  }
}
async function readFiles(root) {
  const result = new Map();
  async function walk(directory, prefix = '') {
    for (const entry of await fs.readdir(directory, {withFileTypes: true})) {
      const name = prefix + entry.name, full = path.join(directory, entry.name);
      if (entry.isSymbolicLink()) result.set(name, Buffer.from('LINK:' + await fs.readlink(full)));
      else if (entry.isDirectory()) await walk(full, name + '/');
      else result.set(name, await fs.readFile(full));
    }
  }
  await walk(root);
  return result;
}
function hashes(files) { return sorted([...files].map(([name, bytes]) => [name, sha(bytes)])); }
function editJSON(files, name, edit) {
  const value = JSON.parse(files.get(name)); edit(value); files.set(name, json(value));
}
function refreshPublishedInventory(files) {
  editJSON(files, RECEIPT, receipt => {
    receipt.publishedFilesSha256 = sorted([...files].filter(([name]) => name !== RECEIPT).map(([name, bytes]) => [name, sha(bytes)]));
  });
}
async function fixture(run, options) {
  const temporary = await fs.mkdtemp(path.join(await fs.realpath(os.tmpdir()), 'glp-youtube-contract-'));
  const root = path.join(temporary, 'site');
  await fs.mkdir(root);
  try {
    const files = syntheticPackage(options);
    await writeFiles(root, files);
    await run({root, temporary, files});
  } finally { await fs.rm(temporary, {recursive: true, force: true}); }
}
const prepare = (root, extra = {}) => configureYouTube({staging: root, deploymentId: 'run-42-1', environment: {YOUTUBE_DATA_API_KEY: fakeKey}, ...extra});
async function unchangedRejection(root, code, extra) {
  const before = hashes(await readFiles(root));
  await assert.rejects(() => prepare(root, extra), error => error.code === code);
  assert.deepEqual(hashes(await readFiles(root)), before, 'A refused preparation must not write anything');
}

for (const legacy of [false, true]) {
  test('configured artifact preserves unrelated bytes, repins SRI/cache aliases, and records its provenance (' + (legacy ? 'QA6' : 'QA7') + ')', async () => fixture(async ({root, files}) => {
    const result = await prepare(root);
    const output = await readFiles(root);
    const guides = legacy ? ['welcome.html', 'preview.html'] : ['start.html', 'welcome.html', 'preview.html'];
    const allowed = [BUNDLE, 'listen/index.html', ...guides, 'qa-build.json', 'sw.js', RECEIPT].sort();
    assert.deepEqual(result.modifiedFiles, allowed);
    assert.equal(result.status, 'QA_ARTIFACT_PREPARED_NOT_DEPLOYED');
    assert.deepEqual([...output.keys()].sort(), [...files.keys()].sort());
    const changed = [...output].filter(([name, bytes]) => !bytes.equals(files.get(name))).map(([name]) => name).sort();
    assert.deepEqual(changed, allowed);
    assert.ok(output.get(CONFIG).equals(baselineConfig), 'Tracked source configuration stays empty');
    assert.ok(output.get('collections/example.json').equals(files.get('collections/example.json')), 'Gurmukhi source bytes are unchanged');
    assert.deepEqual([...output].filter(([, bytes]) => bytes.includes(fakeKey)).map(([name]) => name), [BUNDLE], 'Key appears only in the intended public bundle');
    const assignment = /var YOUTUBE_DATA_API_KEY = ("[^"]*");/.exec(output.get(BUNDLE).toString());
    assert.equal(JSON.parse(assignment[1]), fakeKey);
    assert.match(output.get('listen/index.html').toString(), new RegExp(sri(output.get(BUNDLE)).replace(/[+]/g, '\\+')));
    const worker = output.get('sw.js').toString();
    const expected = JSON.parse(/const EXPECTED=(\{[^\n]+\});/.exec(worker)[1]);
    for (const [asset, digest] of Object.entries(expected)) {
      const name = asset.slice(2) + (asset.endsWith('/') ? 'index.html' : '');
      assert.equal(digest, sha(output.get(name)), 'Cache fingerprint: ' + asset);
    }
    assert.equal(expected['./listen/'], expected['./listen/index.html']);
    const behavior = text => text.replace(/const VERSION="[^"]+";/, 'VERSION').replace(/const EXPECTED=\{[^\n]+\};/, 'EXPECTED');
    assert.equal(behavior(worker), behavior(files.get('sw.js').toString()), 'Worker behavior is preserved');
    const receipt = JSON.parse(output.get(RECEIPT)), build = JSON.parse(output.get('qa-build.json'));
    assert.equal(build.youtubeProviderKeyConfigured, true);
    assert.equal(build.youtubeDeployment.realProviderRequestVerified, false);
    assert.equal(build.youtubeDeployment.googleRestrictionsVerifiedByTool, false);
    assert.equal(build.physicalIphoneAcceptance, 'NOT_RECORDED');
    assert.equal(build.physicalIpadAcceptance, 'NOT_RECORDED');
    assert.match(build.cacheVersion, /^iphone-qa-youtube-a{12}-run-42-1$/);
    assert.equal(receipt.immutableRuntimeSha256Match, false, 'Configured output does not falsely retain the source-byte equality claim');
    assert.equal(receipt.youtubeDeploymentOverlay.baselineVerificationSha256, sha(files.get(RECEIPT)));
    assert.deepEqual(receipt.youtubeDeploymentOverlay.baselinePublishedFilesSha256, JSON.parse(files.get(RECEIPT)).publishedFilesSha256);
    assert.deepEqual(receipt.publishedFilesSha256, sorted([...output].filter(([name]) => name !== RECEIPT).map(([name, bytes]) => [name, sha(bytes)])));
    assert.equal(receipt.sourceRuntimeDigest, JSON.parse(files.get(RECEIPT)).sourceRuntimeDigest);
    assert.ok(!JSON.stringify(result).includes(fakeKey));
    for (const guide of guides) assert.match(output.get(guide).toString(), /YouTube playback is configured for this preview/);
    await unchangedRejection(root, 'NOT_UNCONFIGURED_QA_PACKAGE');
  }, {legacy}));
}

test('absent, whitespace, script-like, too-short, and oversized keys fail without writes or log exposure', async () => fixture(async ({root}) => {
  for (const value of [undefined, '', 'short', fakeKey + '\n', fakeKey + '";throw Error(1);//', 'A'.repeat(257)]) {
    await unchangedRejection(root, 'MISSING_OR_INVALID_YOUTUBE_KEY', {environment: {YOUTUBE_DATA_API_KEY: value}});
  }
  const result = spawnSync(process.execPath, [helper, '--staging', root, '--deployment-id', 'run-42-1'],
    {encoding: 'utf8', env: {YOUTUBE_DATA_API_KEY: fakeKey + '\n'}});
  assert.equal(result.status, 1);
  assert.match(result.stderr, /MISSING_OR_INVALID_YOUTUBE_KEY/);
  assert.ok(!(result.stdout + result.stderr).includes(fakeKey));
}));

test('CLI succeeds without exposing the key or artifact bytes', async () => fixture(async ({root}) => {
  const result = spawnSync(process.execPath, [helper, '--staging', root, '--deployment-id', 'run-42-1'],
    {encoding: 'utf8', env: {YOUTUBE_DATA_API_KEY: fakeKey}});
  assert.equal(result.status, 0, result.stderr);
  assert.equal(JSON.parse(result.stdout).status, 'QA_ARTIFACT_PREPARED_NOT_DEPLOYED');
  assert.equal(result.stderr, '');
  assert.ok(!result.stdout.includes(fakeKey));
}));

test('refuses source checkout, staging inside any repository, and ambiguous paths', async () => fixture(async ({root, temporary}) => {
  await assert.rejects(() => prepare(repository), error => error.code === 'SOURCE_OR_REPOSITORY_DIRECTORY');
  await assert.rejects(() => prepare('relative/site'), error => error.code === 'EXPLICIT_ABSOLUTE_STAGING_REQUIRED');
  await assert.rejects(() => prepare(root + '/../site'), error => error.code === 'EXPLICIT_ABSOLUTE_STAGING_REQUIRED');
  await unchangedRejection(root, 'INVALID_DEPLOYMENT_ID', {deploymentId: '../bad'});
  await fs.writeFile(path.join(temporary, '.git'), 'gitdir: somewhere');
  await unchangedRejection(root, 'SOURCE_OR_REPOSITORY_DIRECTORY');
}));

test('refuses symlinked staging, linked files, and hard links', async () => fixture(async ({root, temporary}) => {
  const alias = path.join(temporary, 'alias'); await fs.symlink(root, alias);
  await assert.rejects(() => prepare(alias), error => error.code === 'SYMLINKED_OR_ROOT_STAGING');
  const linked = path.join(root, 'linked.json');
  await fs.symlink(path.join(root, 'collections/example.json'), linked);
  await unchangedRejection(root, 'LINKED_ARTIFACT_FILE'); await fs.unlink(linked);
  await fs.link(path.join(root, 'collections/example.json'), linked);
  await unchangedRejection(root, 'LINKED_OR_SPECIAL_ARTIFACT_FILE');
}));

for (const [label, mutate, code] of [
  ['wrong host', files => { editJSON(files, 'qa-build.json', value => { value.publicPreviewUrl = 'https://sskhangura82.github.io/'; }); refreshPublishedInventory(files); }, 'WRONG_PREVIEW_OR_CONFIGURED_PACKAGE'],
  ['provisional input', files => { editJSON(files, 'qa-build.json', value => { value.sourceState = 'PROVISIONAL_WORKING_TREE_SNAPSHOT'; }); refreshPublishedInventory(files); }, 'COMMITTED_BASELINE_REQUIRED'],
  ['receipt traversal', files => { editJSON(files, RECEIPT, value => { value.publishedFilesSha256['../outside'] = '0'.repeat(64); }); }, 'UNSAFE_ARTIFACT_PATH'],
  ['extra unreceipted file', files => { files.set('unexpected.txt', Buffer.from('extra')); }, 'BASELINE_INVENTORY_MISMATCH'],
  ['tampered source bytes', files => { files.set('collections/example.json', Buffer.from('changed')); }, 'BASELINE_INVENTORY_MISMATCH'],
  ['stale cache fingerprint', files => { files.set('sw.js', Buffer.from(files.get('sw.js').toString().replace(/("\.\/listen\/":")[a-f0-9]+/, '$1' + '0'.repeat(64)))); refreshPublishedInventory(files); }, 'STALE_CACHE_FINGERPRINT'],
  ['missing directory-style listen cache alias', files => {
    const worker = files.get('sw.js').toString();
    const expected = JSON.parse(/const EXPECTED=(\{[^\n]+\});/.exec(worker)[1]);
    delete expected['./listen/'];
    files.set('sw.js', Buffer.from(worker.replace(/const EXPECTED=\{[^\n]+\};/, () => 'const EXPECTED=' + JSON.stringify(expected) + ';')));
    editJSON(files, RECEIPT, value => { value.cacheAssetCount = Object.keys(expected).length; });
    refreshPublishedInventory(files);
  }, 'MISSING_REQUIRED_CACHE_ALIAS'],
  ['stale listen SRI', files => {
    files.set('listen/index.html', Buffer.from(files.get('listen/index.html').toString().replace(/sha384-[A-Za-z0-9+/=]+/, 'sha384-' + 'A'.repeat(64))));
    const digest = sha(files.get('listen/index.html'));
    files.set('sw.js', Buffer.from(files.get('sw.js').toString().replace(/("\.\/listen\/(?:index\.html)?":")[a-f0-9]+/g, '$1' + digest)));
    refreshPublishedInventory(files);
  }, 'STALE_SCRIPT_INTEGRITY'],
  ['missing empty compiled slot', files => { files.set(BUNDLE, Buffer.from(files.get(BUNDLE).toString().replace('var YOUTUBE_DATA_API_KEY = "";', 'var YOUTUBE_DATA_API_KEY = "ALREADY_CONFIGURED";'))); refreshPublishedInventory(files); }, 'BUNDLE_NOT_PRISTINE_EMPTY_KEY'],
  ['duplicate empty compiled slot', files => { files.set(BUNDLE, Buffer.concat([files.get(BUNDLE), Buffer.from('\nvar YOUTUBE_DATA_API_KEY = "";\n')])); refreshPublishedInventory(files); }, 'BUNDLE_NOT_PRISTINE_EMPTY_KEY'],
  ['unrecognized guide sentence', files => { files.set('start.html', Buffer.from('<html>Different guide.</html>')); refreshPublishedInventory(files); }, 'GUIDE_AVAILABILITY_TEXT_CHANGED'],
]) {
  test('rejects ' + label + ' before touching the artifact', async () => fixture(async ({root, files}) => {
    mutate(files); await writeFiles(root, files); await unchangedRejection(root, code);
  }));
}
