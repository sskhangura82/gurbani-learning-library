// Mind Library idea pages: what this lane adds, and what it must not touch.
//
// IDEAS_PARENT is the commit this lane was built on. When the lane is moved
// onto another base (for example the book-study checkpoint), change it here
// and nowhere else.
export const IDEAS_PARENT = '7c3b64aeb5f9e3519fed5c1d76d1d3347fb9ea59';
export const IDEAS_ROOT = 'psychology/ideas/';
export const IDEAS_CONTENT = ['ideas', 'diagrams', 'evidence', 'facts', 'sources', 'links', 'externals', 'questions', 'book-maps']
  .map(name => IDEAS_ROOT + 'content/' + name + '.json');
export const IDEAS_ORDER = ['stress-response', 'hpa-axis', 'autonomic-ns', 'stress-pfc', 'allostatic-load', 'burnout', 'creativity-art', 'recovery'];
export const IDEAS_DOORS = ['index', 'questions', 'map', 'book-body-keeps-the-score', 'evidence', 'sources'];
export const IDEAS_HTML = [...IDEAS_ORDER, ...IDEAS_DOORS].map(key => IDEAS_ROOT + key + '.html').sort();
export const IDEAS_STYLES = [IDEAS_ROOT + 'ideas.css', IDEAS_ROOT + 'preview.css'];
export const IDEAS_APPLICATION = [...IDEAS_HTML, ...IDEAS_STYLES, ...IDEAS_CONTENT, IDEAS_ROOT + 'catalog.json'].sort();
// Everything this lane may add. It may change or delete nothing that exists.
export const IDEAS_ALLOWED_ADDITIONS = [
  /^psychology\/ideas\//, /^tools\/build-mind-ideas\.py$/, /^tools\/mind_diagrams\.py$/, /^tools\/mind-ideas-inventory\.mjs$/,
  /^tests\/mind-ideas(?:-browser)?\.mjs$/, /^docs\/mind-ideas\//, /^evidence\/mind-ideas\//,
  // Thoughtology module one is built on this lane with the same builder.
  // Its own scope is declared in tools/thoughtology-inventory.mjs.
  /^psychology\/thoughtology\//, /^psychology\/thoughtology-[a-z]+\//, /^tests\/thoughtology-modules\.mjs$/, /^tools\/thoughtology-inventory\.mjs$/, /^tests\/thoughtology\.mjs$/, /^docs\/thoughtology\//, /^evidence\/thoughtology\//,
  // Wisdom traditions (Buddhist teachings, Buddhist teachers and books, Vedas and
  // Upanishads) use the same builder; each room is registered in tools/learning-modules.json.
  /^psychology\/wisdom-[a-z]+\//, /^docs\/wisdom\//,
];
// Integration edits to existing shared files, made under the founder's standing
// engineering authorization of 4 December 2026. Nothing else may change.
export const IDEAS_ALLOWED_CHANGES = [
  '.github/workflows/psychology-room-qa.yml',
  'tests/helpers/mind-science-scope.mjs',
  'tools/script-integrity/policy.mjs',
  'tests/fixtures/mind-science-tool-digests.json',
  'tests/library-script-integrity.mjs',
  'tools/preview/appearance_overlay.py',
  'tests/preview-appearance.mjs',
  'tests/preview-package.py',
  'tests/psychology-preview-browser.mjs',
  // Mind home entry and offline worker for the registered modules.
  'psychology/index.html',
  'psychology/index-pa.html',
  'tools/mind_connections.py',
  'tools/build-offline.mjs',
  'sw.js',
  'tools/package-device-preview.py',
  'tests/mind-science.mjs',
  'tests/integration-preservation.mjs',
  'tests/mind-integration-preservation.mjs',
  'tests/psychology-room.mjs',
  'tests/service-worker.mjs',
  'tests/library-script-integrity-offline.mjs',
  'tests/private-offline-boundary.mjs',
  // Return links from the connected lessons to the module pages that build on
  // them. The lesson pages that change are listed exactly by
  // LEARNING_BACKLINK_PAGES in tools/learning-modules.mjs.
  'tools/build-mind-science.py',
  // One child-safety section on the shared help page (checkpoint D cross-review,
  // 5 December 2026); tests/learning-modules.mjs proves nothing else changed.
  'psychology/learn/help.html',
  'psychology/learn/help-pa.html',
  // Help by region (founder authorization, 5 December 2026, PR #110): the
  // regional section lists 988 for the United States and 9-8-8 for Canada, so
  // the help-page browser check now counts the 988 link per declared section
  // (one in #urgent-help, two in #help-by-region, three in all); stricter,
  // not looser. tests/learning-modules.mjs proves nothing else on the page changed.
  'tests/mind-science-browser.mjs',
  // One generated "what science tells us" block on each reviewed practice page
  // (founder authorization, 4 December 2026). The release gate requires
  // each page to equal its reviewed parent plus exactly that block.
  'breathing.html',
  'meditation.html',
  'practice-sources.html',
  // The new Breathing block reuses the room's evidence styling, so the one
  // older check that found "the evidence section" by style now names it by
  // its label; the assertion itself is unchanged.
  'tests/breathing-browser.mjs',
  // Exact generated Gurmat doorway only; removing it restores every parent
  // byte. The shared scope and registry tests independently enforce placement.
  'index.html',
  'tools/preview/guide.template',
];
// The library start page and its builder (registered in tools/learning-modules.json).
IDEAS_ALLOWED_ADDITIONS.push(/^psychology\/start-anywhere\//, /^tools\/build-start-anywhere\.py$/);
// The World Wisdom library (Mind, Body & World Wisdom mandate, 4 December 2026).
IDEAS_ALLOWED_ADDITIONS.push(/^wisdom\//, /^tools\/build-wisdom\.py$/, /^tests\/wisdom\.mjs$/, /^tests\/wisdom_harness\.py$/, /^docs\/world-wisdom\//);
// The reviewed World Wisdom home entrance (founder-directed, 5 December 2026):
// its checkpoint notes and verification evidence only. The two home blocks are
// enforced byte-for-byte by tools/learning-modules.mjs.
IDEAS_ALLOWED_ADDITIONS.push(/^docs\/world-wisdom-home\//, /^evidence\/world-wisdom-home\//);
// Living Wisdom foundation: explicit files, with the complete current union
// also enforced by tools/learning-modules.mjs and mind-science-scope.mjs.
IDEAS_ALLOWED_ADDITIONS.push(
  /^psychology\/living-wisdom\/(?:index|anger-and-repair|thinking-in-circles|values-into-action|learn-and-remember|raising-a-hard-subject|apology-and-repair|family-expectations|receiving-correction|saying-no|reaching-out-again|repair-with-a-child|after-a-slip|ageing-parent-care|when-a-loved-one-uses-again|friendship-after-big-changes|curriculum|sources|method)\.html$/,
  /^psychology\/living-wisdom\/content\/(?:foundation|journeys|sources)\.json$/,
  /^psychology\/living-wisdom\/living-wisdom\.css$/,
  /^tools\/build-life-journeys\.py$/,
  /^tests\/life-journeys\.py$/, /^tests\/life-journeys-browser\.mjs$/,
  /^docs\/living-wisdom\//, /^evidence\/living-wisdom\//,
);
IDEAS_ALLOWED_ADDITIONS.push(/^tools\/learning-modules\.mjs$/, /^tests\/learning-modules\.mjs$/, /^tests\/fixtures\/learning-module-tool-digests\.json$/, /^tools\/preview\/learning-pages\.json$/, /^tools\/learning-modules\.json$/, /^tools\/learning_nav\.py$/);
// Gurbani guide: exact bilingual pages, teaching inputs and its one stylesheet.
// The shared registry further requires the complete union with no extra files.
IDEAS_ALLOWED_ADDITIONS.push(
  /^gurmat\/(?:index|mind-and-haumai|five-thieves|naam-and-attention|hukam-and-responsibility|virtues-in-life|seva-and-sangat|daily-path|words-in-context|sources)(?:-pa)?\.html$/,
  /^gurmat\/content\/(?:guide|sources|mind-and-haumai|five-thieves|naam-and-attention|hukam-and-responsibility|virtues-in-life|seva-and-sangat|daily-path|words-in-context)\.json$/,
  /^gurmat\/gurmat\.css$/, /^tools\/build-gurmat-guide\.mjs$/,
  /^tests\/gurmat-guide(?:-browser)?\.mjs$/, /^docs\/gurmat-guide\//, /^evidence\/gurmat-guide\//,
);
export const IDEAS_CSP = "default-src 'none'; script-src 'none'; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-src 'none'";
