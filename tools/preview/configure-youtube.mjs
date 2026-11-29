#!/usr/bin/env node
/**
 * Prepare a QA-only Pages artifact; never edits a Git checkout or deploys it.
 *
 * Usage (the environment supplies the key; never put its value in arguments):
 *   node tools/preview/configure-youtube.mjs --staging /absolute/temporary/site \
 *     --deployment-id run-123-1
 *
 * Copy only qa-verification.json and its publishedFilesSha256 inventory from a
 * reviewed, committed QA package into that directory first. The source/config
 * stays empty. This is a declared deployment transformation, not a fixture build
 * or an exception to the original source-preservation checks.
 *
 * Before activating a workflow, verify the EXISTING key's Google restrictions:
 * exact glp001-iphone-qa.github.io website origin and YouTube Data API v3 only.
 * The app sends an origin-only cross-origin referrer, so a repository-path-only
 * restriction cannot be relied on. This tool does not inspect Google settings or
 * verify the API. The output bundle deliberately contains a public browser key.
 * Never commit the configured artifact, dump it into logs, or upload source maps.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';

const QA_REPOSITORY = 'glp001-iphone-qa/glp001-iphone-test';
const QA_URL = 'https://glp001-iphone-qa.github.io/glp001-iphone-test/';
const SOURCE_REPOSITORY = 'sskhangura82/gurbani-learning-library';
const BASELINE_MARKERS = new Set(['glp001-qa6-static-runtime-v2', 'glp001-qa7-static-runtime-v1']);
const OUTPUT_MARKER = 'glp001-qa-youtube-deployment-v1';
const RECEIPT = 'qa-verification.json';
const BUNDLE = 'collections/source-reader/read-along.bundle.mjs';
const CONFIG = 'collections/source-reader/read-along-config.mjs';
const LISTEN = 'listen/index.html';
const EMPTY_SLOT = 'var YOUTUBE_DATA_API_KEY = "";';
const PENDING = 'Embedded YouTube playback still needs the site’s API key connected.';
const CONFIGURED = 'YouTube playback is configured for this preview. Choose Load video to check a recording’s availability and embedding permissions.';
const VERSION = /const VERSION="[^"\r\n]+";/g;
const EXPECTED = /const EXPECTED=(\{[^\r\n]+\});/g;
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const sri = bytes => 'sha384-' + createHash('sha384').update(bytes).digest('base64');
const jsonBytes = value => Buffer.from(JSON.stringify(value, null, 2) + '\n');
const digestPattern = /^[a-f0-9]{64}$/;
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const sorted = entries => Object.fromEntries([...entries].sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0));

class PreparationError extends Error {
  constructor(code) { super(code); this.code = code; }
}
function requireThat(condition, code) {
  if (!condition) throw new PreparationError(code);
}
function parseJSON(bytes) {
  try { return JSON.parse(bytes.toString('utf8')); }
  catch { throw new PreparationError('INVALID_JSON'); }
}
function relativeName(name) {
  requireThat(typeof name === 'string' && /^[A-Za-z0-9_.\/-]+$/.test(name)
    && !path.posix.isAbsolute(name) && name.split('/').every(part => part && part !== '.' && part !== '..'), 'UNSAFE_ARTIFACT_PATH');
  requireThat(!name.split('/').includes('.git')
    && !['.github', 'tools', 'tests'].includes(name.split('/')[0]), 'SOURCE_OR_REPOSITORY_DIRECTORY');
  return name;
}
function hashMap(value) {
  requireThat(object(value) && Object.keys(value).length > 0, 'INVALID_FILE_INVENTORY');
  for (const [name, digest] of Object.entries(value)) {
    relativeName(name);
    requireThat(digestPattern.test(digest), 'INVALID_FILE_DIGEST');
  }
  return sorted(Object.entries(value));
}
function inventory(files, excludeReceipt = true) {
  return sorted([...files].filter(([name]) => !excludeReceipt || name !== RECEIPT).map(([name, bytes]) => [name, sha(bytes)]));
}
function same(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
function once(text, pattern, code) {
  const matches = [...text.matchAll(pattern)];
  requireThat(matches.length === 1, code);
  return matches[0];
}
function cachedPath(asset) {
  requireThat(typeof asset === 'string' && asset.startsWith('./'), 'UNSAFE_CACHE_PATH');
  const name = relativeName(asset.slice(2) + (asset.endsWith('/') ? 'index.html' : ''));
  requireThat(!/^(?:private-library(?:\/|$)|collections\/source-data\/|hukamnama\/(?:events|sources)\/)/.test(name), 'PRIVATE_OR_ON_DEMAND_CACHE_ASSET');
  requireThat(name !== 'sw.js' && name !== RECEIPT, 'SELF_REFERENTIAL_CACHE_ASSET');
  return name;
}
function workerData(files) {
  const text = files.get('sw.js').toString('utf8');
  const version = once(text, VERSION, 'UNRECOGNIZED_WORKER_VERSION');
  const expected = once(text, EXPECTED, 'UNRECOGNIZED_WORKER_INVENTORY');
  const hashes = parseJSON(Buffer.from(expected[1]));
  requireThat(object(hashes) && Object.keys(hashes).length > 0, 'INVALID_CACHE_INVENTORY');
  for (const [asset, digest] of Object.entries(hashes)) {
    const name = cachedPath(asset);
    requireThat(digestPattern.test(digest) && files.has(name) && sha(files.get(name)) === digest, 'STALE_CACHE_FINGERPRINT');
  }
  return {text, version: version[0].slice('const VERSION="'.length, -2), hashes};
}
function scriptAttributes(tag) {
  const attributes = {};
  for (const match of tag.matchAll(/\s(src|integrity|crossorigin)\s*=\s*(["'])([^"']*)\2/gi)) {
    const key = match[1].toLowerCase();
    requireThat(!Object.hasOwn(attributes, key), 'DUPLICATE_SCRIPT_ATTRIBUTE');
    attributes[key] = match[3];
  }
  return attributes;
}
function scriptPath(page, src) {
  let url;
  try { url = new URL(src, QA_URL + page); }
  catch { throw new PreparationError('UNRECOGNIZED_SCRIPT_URL'); }
  const base = new URL(QA_URL);
  if (url.origin !== base.origin) return null;
  requireThat(url.pathname.startsWith(base.pathname), 'SCRIPT_ESCAPES_QA_SUBPATH');
  return relativeName(url.pathname.slice(base.pathname.length));
}
function validateScripts(files) {
  let bundleTags = 0;
  for (const [page, bytes] of files) {
    if (!page.endsWith('.html')) continue;
    for (const [tag] of bytes.toString('utf8').matchAll(/<script\b[^>]*>/gi)) {
      const attrs = scriptAttributes(tag);
      if (!attrs.src) continue;
      const name = scriptPath(page, attrs.src);
      if (!name) continue;
      requireThat(files.has(name) && attrs.integrity, 'UNPINNED_LOCAL_SCRIPT');
      const pins = attrs.integrity.trim().split(/\s+/);
      requireThat(pins.length > 0, 'UNPINNED_LOCAL_SCRIPT');
      for (const pin of pins) {
        const parts = /^(sha256|sha384|sha512)-([A-Za-z0-9+/]+=*)$/.exec(pin);
        requireThat(parts && createHash(parts[1]).update(files.get(name)).digest('base64') === parts[2], 'STALE_SCRIPT_INTEGRITY');
      }
      if (name === BUNDLE) {
        bundleTags++;
        requireThat(page === LISTEN && attrs.crossorigin === 'anonymous', 'UNEXPECTED_LISTEN_BUNDLE_REFERENCE');
      }
    }
  }
  requireThat(bundleTags === 1, 'UNEXPECTED_LISTEN_BUNDLE_REFERENCE');
}
async function assertStagingDirectory(staging) {
  requireThat(typeof staging === 'string' && path.isAbsolute(staging)
    && !staging.split(path.sep).includes('..'), 'EXPLICIT_ABSOLUTE_STAGING_REQUIRED');
  const root = path.resolve(staging);
  requireThat(root !== path.parse(root).root && await fs.realpath(root) === root, 'SYMLINKED_OR_ROOT_STAGING');
  requireThat((await fs.lstat(root)).isDirectory(), 'STAGING_NOT_DIRECTORY');
  for (let parent = root; ; parent = path.dirname(parent)) {
    let gitEntry;
    try { gitEntry = await fs.lstat(path.join(parent, '.git')); }
    catch (error) { if (error.code !== 'ENOENT') throw error; }
    requireThat(!gitEntry, 'SOURCE_OR_REPOSITORY_DIRECTORY');
    if (parent === path.dirname(parent)) break;
  }
  return root;
}
async function readFiles(root) {
  const files = new Map();
  async function walk(directory, prefix = '') {
    for (const entry of await fs.readdir(directory, {withFileTypes: true})) {
      const name = relativeName(prefix + entry.name);
      const full = path.join(root, name);
      const stat = await fs.lstat(full);
      requireThat(!stat.isSymbolicLink(), 'LINKED_ARTIFACT_FILE');
      if (stat.isDirectory()) await walk(full, name + '/');
      else {
        requireThat(stat.isFile() && stat.nlink === 1, 'LINKED_OR_SPECIAL_ARTIFACT_FILE');
        files.set(name, await fs.readFile(full));
      }
    }
  }
  await walk(root);
  return files;
}
function validateBaseline(files) {
  for (const name of [RECEIPT, BUNDLE, CONFIG, LISTEN, 'qa-build.json', 'sw.js']) {
    requireThat(files.has(name), 'MISSING_BASELINE_FILE');
  }
  const receipt = parseJSON(files.get(RECEIPT));
  const build = parseJSON(files.get('qa-build.json'));
  requireThat(object(receipt) && BASELINE_MARKERS.has(receipt.packageMarker) && !receipt.youtubeDeploymentOverlay, 'NOT_UNCONFIGURED_QA_PACKAGE');
  requireThat(object(build) && build.publicPreviewUrl === QA_URL && build.sourceRepository === SOURCE_REPOSITORY
    && build.familySiteRelease === false && build.youtubeProviderKeyConfigured === false, 'WRONG_PREVIEW_OR_CONFIGURED_PACKAGE');
  requireThat(build.sourceState === 'COMMITTED_INTEGRATION' && /^[a-f0-9]{40}$/.test(build.sourceCommit)
    && receipt.sourceCommit === build.sourceCommit, 'COMMITTED_BASELINE_REQUIRED');
  requireThat(same(hashMap(receipt.publishedFilesSha256), inventory(files)), 'BASELINE_INVENTORY_MISMATCH');
  const sourceHashes = hashMap(receipt.sourceRuntimeFilesSha256);
  requireThat(sha(JSON.stringify(sourceHashes)) === receipt.sourceRuntimeDigest
    && receipt.sourceRuntimeDigest === build.sourceRuntimeDigest, 'SOURCE_PROVENANCE_DIGEST_MISMATCH');
  requireThat(sourceHashes[CONFIG] === sha(files.get(CONFIG)), 'SOURCE_CONFIG_CHANGED');
  requireThat(/export const YOUTUBE_DATA_API_KEY = '';/.test(files.get(CONFIG).toString('utf8')), 'SOURCE_CONFIG_NOT_EMPTY');
  const bundle = files.get(BUNDLE).toString('utf8');
  requireThat(bundle.split(EMPTY_SLOT).length === 2 && sourceHashes[BUNDLE] === sha(files.get(BUNDLE)), 'BUNDLE_NOT_PRISTINE_EMPTY_KEY');
  const guides = ['start.html', 'welcome.html', 'preview.html'].filter(name => files.has(name));
  requireThat(guides.includes(build.phoneGuide) && guides.length > 0, 'UNRECOGNIZED_PREVIEW_GUIDE');
  for (const guide of guides) {
    requireThat(files.get(guide).toString('utf8').split(PENDING).length === 2, 'GUIDE_AVAILABILITY_TEXT_CHANGED');
  }
  const worker = workerData(files);
  requireThat(worker.version === build.cacheVersion && receipt.cacheAssetCount === Object.keys(worker.hashes).length
    && receipt.cacheFingerprintsMatch === true, 'BASELINE_WORKER_METADATA_MISMATCH');
  for (const asset of ['./listen/', './listen/index.html', './' + BUNDLE, './qa-build.json', ...guides.map(name => './' + name)]) {
    requireThat(Object.hasOwn(worker.hashes, asset), 'MISSING_REQUIRED_CACHE_ALIAS');
  }
  validateScripts(files);
  return {receipt, build, worker, guides};
}

export async function configureYouTube({staging, deploymentId, environment = process.env} = {}) {
  requireThat(typeof deploymentId === 'string' && /^[A-Za-z0-9][A-Za-z0-9_-]{0,63}$/.test(deploymentId), 'INVALID_DEPLOYMENT_ID');
  const root = await assertStagingDirectory(staging);
  const files = await readFiles(root);
  const {receipt, build, worker, guides} = validateBaseline(files);
  const key = environment.YOUTUBE_DATA_API_KEY;
  requireThat(typeof key === 'string' && /^[A-Za-z0-9_-]{20,256}$/.test(key), 'MISSING_OR_INVALID_YOUTUBE_KEY');
  const output = new Map(files);
  const version = 'iphone-qa-youtube-' + build.sourceCommit.slice(0, 12) + '-' + deploymentId;
  requireThat(version !== worker.version, 'CACHE_VERSION_MUST_CHANGE');
  const modified = [BUNDLE, LISTEN, ...guides, 'qa-build.json', 'sw.js'].sort();
  const configuredBundle = files.get(BUNDLE).toString('utf8').replace(EMPTY_SLOT, () => 'var YOUTUBE_DATA_API_KEY = ' + JSON.stringify(key) + ';');
  output.set(BUNDLE, Buffer.from(configuredBundle));
  const listenHTML = files.get(LISTEN).toString('utf8').replace(/<script\b[^>]*>/gi, tag => {
    const attrs = scriptAttributes(tag);
    if (!attrs.src || scriptPath(LISTEN, attrs.src) !== BUNDLE) return tag;
    return tag.replace(/(\sintegrity\s*=\s*)(["'])[^"']*\2/i, (_, prefix, quote) => prefix + quote + sri(output.get(BUNDLE)) + quote);
  });
  output.set(LISTEN, Buffer.from(listenHTML));
  for (const guide of guides) output.set(guide, Buffer.from(files.get(guide).toString('utf8').replace(PENDING, CONFIGURED)));
  const preparedAtUtc = new Date().toISOString();
  const deployment = {
    repository: QA_REPOSITORY, deploymentId, preparedAtUtc,
    configurationMode: 'PUBLIC_BROWSER_KEY_IN_DEPLOYMENT_ARTIFACT',
    sourceConfigRemainsEmpty: true, googleRestrictionsVerifiedByTool: false,
    realProviderRequestVerified: false, baselineVerificationSha256: sha(files.get(RECEIPT)),
  };
  output.set('qa-build.json', jsonBytes({...build, buildId: build.buildId + '-youtube-' + deploymentId,
    cacheVersion: version, youtubeProviderKeyConfigured: true, youtubeDeployment: deployment}));
  const hashes = Object.fromEntries(Object.keys(worker.hashes).map(asset => [asset, sha(output.get(cachedPath(asset)))]));
  const nextWorker = worker.text.replace(VERSION, () => 'const VERSION=' + JSON.stringify(version) + ';')
    .replace(EXPECTED, () => 'const EXPECTED=' + JSON.stringify(hashes) + ';');
  requireThat(nextWorker.replace(VERSION, 'VERSION').replace(EXPECTED, 'EXPECTED')
    === worker.text.replace(VERSION, 'VERSION').replace(EXPECTED, 'EXPECTED'), 'WORKER_BEHAVIOR_CHANGED');
  output.set('sw.js', Buffer.from(nextWorker));
  const outputHashes = inventory(output);
  const changed = Object.keys(outputHashes).filter(name => outputHashes[name] !== receipt.publishedFilesSha256[name]).sort();
  requireThat(same(changed, modified), 'UNDECLARED_ARTIFACT_DELTA');
  requireThat(same([...output.keys()].sort(), [...files.keys()].sort()) && output.get(CONFIG).equals(files.get(CONFIG)), 'ARTIFACT_INVENTORY_OR_CONFIG_CHANGED');
  validateScripts(output);
  workerData(output);
  const adaptations = receipt.htmlAdaptations;
  requireThat(Array.isArray(adaptations) && [LISTEN, ...guides].every(name => adaptations.filter(item => item.path === name).length === 1), 'HTML_ADAPTATION_RECEIPT_INCOMPLETE');
  output.set(RECEIPT, jsonBytes({...receipt, packageMarker: OUTPUT_MARKER, preparedAtUtc,
    immutableRuntimeSha256Match: false,
    htmlAdaptations: adaptations.map(item => changed.includes(item.path) ? {...item, previewSha256: outputHashes[item.path]} : item),
    publishedFilesSha256: outputHashes,
    youtubeDeploymentOverlay: {...deployment, baselinePackageMarker: receipt.packageMarker,
      baselinePublishedFilesSha256: receipt.publishedFilesSha256,
      modifiedFiles: [...modified, RECEIPT].sort(),
      changes: Object.fromEntries(modified.map(name => [name, {beforeSha256: receipt.publishedFilesSha256[name], afterSha256: outputHashes[name]}])),
      unchangedFilesMatchBaseline: true, workerBehaviorPreserved: true,
      originalSourcePreservationProofAppliesToBaselineOnly: true},
  }));
  // Complete validation precedes any write. Build a sibling directory, recheck
  // the input, then swap only this disposable staging folder; rollback on error.
  const temporary = await fs.mkdtemp(path.join(path.dirname(root), '.glp-youtube-prepared-'));
  const backup = path.join(temporary, 'baseline');
  const prepared = path.join(temporary, 'site');
  let swapped = false, backedUp = false;
  try {
    await fs.mkdir(prepared);
    for (const [name, bytes] of output) {
      const destination = path.join(prepared, name);
      await fs.mkdir(path.dirname(destination), {recursive: true});
      await fs.writeFile(destination, bytes, {flag: 'wx'});
    }
    requireThat(same(inventory(await readFiles(prepared), false), inventory(output, false)), 'PREPARED_ARTIFACT_WRITE_MISMATCH');
    await assertStagingDirectory(root);
    requireThat(same(inventory(await readFiles(root), false), inventory(files, false)), 'BASELINE_CHANGED_DURING_PREPARATION');
    await fs.rename(root, backup); backedUp = true;
    await fs.rename(prepared, root); swapped = true;
  } finally {
    if (backedUp && !swapped) await fs.rename(backup, root);
    await fs.rm(temporary, {recursive: true, force: true});
  }
  return {status: 'QA_ARTIFACT_PREPARED_NOT_DEPLOYED', repository: QA_REPOSITORY,
    sourceCommit: build.sourceCommit, deploymentId, cacheVersion: version,
    modifiedFiles: [...modified, RECEIPT].sort(), providerRequestVerified: false};
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const argv = process.argv.slice(2);
    requireThat(argv.length === 4 && argv[0] === '--staging' && argv[2] === '--deployment-id', 'USAGE_STAGING_AND_DEPLOYMENT_ID_REQUIRED');
    const report = await configureYouTube({staging: argv[1], deploymentId: argv[3]});
    process.stdout.write(JSON.stringify(report, null, 2) + '\n');
  } catch (error) {
    // Never echo arbitrary filesystem/JSON errors or input values into CI logs.
    process.stderr.write('Preview YouTube preparation failed: ' + (error instanceof PreparationError ? error.code : 'STAGING_IO_FAILED') + '\n');
    process.exitCode = 1;
  }
}
