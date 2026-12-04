// Registry of draft learning modules that sit on top of the connected Mind
// release (the Mind Science gate in tests/helpers/mind-science-scope.mjs).
//
// Register a module once, here. The release gate then:
//   - accepts exactly these files as new application files, and no others;
//   - accepts exactly LEARNING_TOOLS as new tooling, pinned by digest in
//     tests/fixtures/learning-module-tool-digests.json;
//   - requires every module page to be script-free with the strict policy;
//   - still rejects deleted parent files, changed protected bytes, unknown
//     files inside a module folder, executable additions and cache drift.
//
// Each entry lists its pages by name. There are no folder wildcards: a file
// that is not listed here is an undeclared addition and fails the gate.
import {IDEAS_CSP} from './mind-ideas-inventory.mjs';

const IDEA_CONTENT = ['ideas', 'diagrams', 'evidence', 'facts', 'sources', 'links', 'externals', 'questions', 'book-maps'];
const DOORS = ['index', 'questions', 'map', 'evidence', 'sources'];

function module(id, room, ideas, extraPages, extraFiles, labs) {
  const content = [...IDEA_CONTENT, ...(labs ? ['labs'] : [])].map(name => room + '/content/' + name + '.json');
  const pages = [...ideas, ...DOORS, ...extraPages].map(name => room + '/' + name + '.html');
  return Object.freeze({
    id, room, ideas: Object.freeze([...ideas]),
    pages: Object.freeze(pages.sort()),
    files: Object.freeze([...pages, ...content, room + '/catalog.json', ...extraFiles.map(name => room + '/' + name)].sort()),
  });
}

export const LEARNING_MODULES = Object.freeze([
  module('mind-ideas-stress', 'psychology/ideas',
    ['stress-response', 'hpa-axis', 'autonomic-ns', 'stress-pfc', 'allostatic-load', 'burnout', 'creativity-art', 'recovery'],
    ['book-body-keeps-the-score'], ['ideas.css', 'preview.css'], false),
  module('thoughtology-1', 'psychology/thoughtology',
    ['private-plan', 'thought-or-said', 'feels-obvious', 'common-ground', 'taking-vs-getting', 'mind-network', 'expectation-resentment', 'closing-loop'],
    ['lab-shared-reality'], ['thoughtology.css'], true),
  module('thoughtology-2', 'psychology/thoughtology-defense',
    ['sting-of-criticism', 'alarm-and-brake', 'stress-chemistry', 'thinking-goes-offline', 'defending-the-self', 'replaying-it', 'naming-and-reframing', 'lowering-the-shield'],
    ['lab-criticism'], [], true),
  module('thoughtology-3', 'psychology/thoughtology-talk',
    ['complaint-not-criticism', 'direct-or-gentle', 'listening-that-shows', 'repair-and-apology', 'cooling-down', 'children-and-feelings', 'feedback-at-work', 'not-a-communication-problem'],
    ['lab-kitchen-table'], [], true),
  module('thoughtology-4', 'psychology/thoughtology-calm',
    ['two-branches', 'vagus-nerve', 'heart-rate-variability', 'breathing-machinery', 'rsa-and-baroreflex', 'breathing-practices', 'interoception-insula', 'polyvagal-claims', 'meditation-brain', 'calm-toolkit'],
    ['lab-racing-heart'], [], true),
]);

// Application files added by all registered modules.
export const LEARNING_ADDITIONS = Object.freeze(LEARNING_MODULES.flatMap(m => m.files).sort());
// Every module page, for the page-safety checks.
export const LEARNING_PAGES = Object.freeze(LEARNING_MODULES.flatMap(m => m.pages).sort());
// New tooling that builds and checks the modules. Byte-pinned by the gate.
export const LEARNING_TOOLS = Object.freeze([
  'tools/build-mind-ideas.py', 'tools/mind_diagrams.py', 'tools/mind-ideas-inventory.mjs',
  'tools/thoughtology-inventory.mjs', 'tools/learning-modules.mjs', 'tools/preview/learning-pages.json',
].sort());
// Module pages use the same closed, script-free policy as the Mind pages.
export const LEARNING_CSP = IDEAS_CSP;
