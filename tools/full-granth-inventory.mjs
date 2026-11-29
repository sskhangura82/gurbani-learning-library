// Explicit public navigation and offline assets for the full-collection study catalog.
export const FULL_GRANTH_VERSION = '0.38-full-granth-curriculum-20261129-1';
export const FULL_GRANTH_ASSETS = Object.freeze([
  'collections/learning/index.html', 'collections/learning/learning.js',
  'collections/learning/learning.css', 'collections/learning/catalog.json'
]);
export const FULL_GRANTH_DATA = Object.freeze([
  'content-intake/full-granth/alignments.json', 'content-intake/full-granth/batches.json',
  'content-intake/full-granth/coverage.json', 'content-intake/full-granth/inputs.lock.json'
]);
export const FULL_GRANTH_NAVIGATION = Object.freeze({
  'collections/sggs/index.html': '<p class="intro"><a id="full-granth-study" href="../learning/index.html?collection=sggs">Find available teaching and explore all three study levels</a></p>',
  'collections/dasam/index.html': '<p class="intro"><a id="full-granth-study" href="../learning/index.html?collection=dasam">Find available teaching and explore all three study levels</a></p>',
  'collections/dasam/read.html': '<p class="intro"><a id="full-granth-study" href="../learning/index.html?collection=dasam">Find available teaching and explore all three study levels</a></p>'
});
export function withFullGranthNavigation(html, name) {
  const insertion = FULL_GRANTH_NAVIGATION[name];
  if (!insertion || html.includes('id="full-granth-study"')) throw Error('Unexpected collection navigation input');
  const anchor = '<p class="intro">';
  const start = html.indexOf(anchor), end = html.indexOf('</p>', start);
  if (start < 0 || end < 0) throw Error('Collection introduction unavailable');
  return html.slice(0, end + 4) + '\n' + insertion + html.slice(end + 4);
}
