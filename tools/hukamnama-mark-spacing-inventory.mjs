// Daily Hukamnama "mark spacing" layer: the reader admits one more signed comparison class
// and says so on the page; the pipeline tools can prepare it. No new application file.
export const HUKAMNAMA_MARK_SPACING_VERSION = '0.40-hukamnama-mark-spacing-20261130-1';
export const HUKAMNAMA_MARK_SPACING_MODIFIED = Object.freeze([
  'hukamnama/delivery.mjs',
  'hukamnama/index.html',
  'hukamnama/reader.bundle.mjs',
  'hukamnama/reader.mjs'
]);
export const HUKAMNAMA_MARK_SPACING_TOOLS = Object.freeze([
  'tools/hukamnama-stage-contract.mjs',
  'tools/ingest-hukamnama.py',
  'tools/prepare-daily-hukamnama.mjs',
  'tools/propose-daily-install.mjs',
  'tools/publish-daily-test.mjs',
  'tools/sign-hukamnama.mjs'
]);
export const HUKAMNAMA_MARK_SPACING_OFFLINE = Object.freeze({
  './hukamnama/': 'hukamnama/index.html',
  './hukamnama/index.html': 'hukamnama/index.html',
  './hukamnama/reader.bundle.mjs': 'hukamnama/reader.bundle.mjs'
});
