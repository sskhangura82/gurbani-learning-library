// Thoughtology, module one: The private mind and the shared world.
// Built with tools/build-mind-ideas.py --room psychology/thoughtology on top
// of the Mind Library idea-page lane. English only, by the founder's decision
// of 4 December 2026.
export const TL_ROOT = 'psychology/thoughtology/';
export const TL_CONTENT = ['ideas', 'diagrams', 'evidence', 'facts', 'sources', 'links', 'externals', 'questions', 'book-maps', 'labs']
  .map(name => TL_ROOT + 'content/' + name + '.json');
export const TL_ORDER = ['private-plan', 'thought-or-said', 'feels-obvious', 'common-ground', 'taking-vs-getting', 'mind-network', 'expectation-resentment', 'closing-loop'];
export const TL_DOORS = ['index', 'questions', 'map', 'lab-shared-reality', 'evidence', 'sources'];
export const TL_HTML = [...TL_ORDER, ...TL_DOORS].map(key => TL_ROOT + key + '.html').sort();
export const TL_APPLICATION = [...TL_HTML, ...TL_CONTENT, TL_ROOT + 'thoughtology.css', TL_ROOT + 'catalog.json'].sort();
export const TL_STYLESHEETS = ['../room.css', '../ideas/ideas.css', 'thoughtology.css'];

// Later modules live in sibling folders, psychology/thoughtology-<name>/, and
// share module one's stylesheet. Each is checked by tests/thoughtology-modules.mjs.
export const TL_MODULES = [
  {room: 'psychology/thoughtology-defense', title: 'Under pressure: the science of defensive thinking', ideas: 8},
  {room: 'psychology/thoughtology-talk', title: 'Saying it so it lands: communication you can practise', ideas: 8},
  {room: 'psychology/thoughtology-calm', title: 'Calming the system: breath, heart and attention', ideas: 10},
  {room: 'psychology/thoughtology-roots', title: 'Where patterns come from: genes, childhood and learning', ideas: 11},
  {room: 'psychology/thoughtology-change', title: 'Who we become: personality and how it changes', ideas: 12},
  {room: 'psychology/thoughtology-maturity', title: 'Growing up inside: emotional maturity in everyday life', ideas: 12},
  {room: 'psychology/thoughtology-mind', title: 'How the mind works: attention, memory and the predicting brain', ideas: 9},
  {room: 'psychology/thoughtology-practice', title: 'Putting it into practice: tools that help people change', ideas: 7},
  {room: 'psychology/thoughtology-bonds', title: 'Relationships throughout life: family, intimacy and connection', ideas: 7},
  {room: 'psychology/thoughtology-drive', title: 'Motivation, values and meaning', ideas: 8},
  {room: 'psychology/thoughtology-loops', title: 'Overthinking, rumination and intrusive thoughts', ideas: 8},
  {room: 'psychology/thoughtology-self', title: 'Ego, identity and self-image', ideas: 9},
  {room: 'psychology/thoughtology-shame', title: 'Shame, vulnerability and self-compassion', ideas: 8},
  {room: 'psychology/thoughtology-recovery', title: 'Cravings, recovery and the people around addiction', ideas: 9},
  {room: 'psychology/thoughtology-therapies', title: 'The major psychotherapy approaches', ideas: 13},
  {room: 'psychology/thoughtology-neuroscience', title: 'Neuroscience atlas: foundations', ideas: 12},
  {room: 'psychology/thoughtology-regions', title: 'Neuroscience atlas: brain regions', ideas: 11},
];
export const TL_MODULE_STYLESHEETS = ['../room.css', '../ideas/ideas.css', '../thoughtology/thoughtology.css'];
export const TL_MODULE_CONTENT = ['ideas', 'diagrams', 'evidence', 'facts', 'sources', 'links', 'externals', 'questions', 'book-maps', 'labs'];
