// Listen Along "keep pace" layer: one added module, four amended companion files,
// and a fresh offline cache version. Declared here so the offline builder and the
// preservation guard read the same list.
export const LISTEN_PACE_VERSION = '0.39-listen-pace-20261130-1';
export const LISTEN_PACE_ADDED = Object.freeze(['collections/source-reader/read-along-pace.mjs']);
export const LISTEN_PACE_MODIFIED = Object.freeze([
  'collections/source-reader/read-along.bundle.mjs',
  'collections/source-reader/read-along.mjs',
  'listen/index.html',
  'listen/read-along.css'
]);
// Offline manifest entries whose bytes this layer changes ('./listen/' is the same page as its index).
export const LISTEN_PACE_OFFLINE = Object.freeze({
  './collections/source-reader/read-along.bundle.mjs': 'collections/source-reader/read-along.bundle.mjs',
  './listen/': 'listen/index.html',
  './listen/index.html': 'listen/index.html',
  './listen/read-along.css': 'listen/read-along.css'
});
