// Explicit connected-learning release inventory; independent of generated content.
import {COURSE_OFFLINE_ASSETS} from './mind-course-inventory.mjs';
export const SCIENCE_PARENT='69f13e861e50e7914797d3dea07ba9a05f892b56';
export const SCIENCE_VERSION='0.40-mind-connected-20261129-1';
export const SCIENCE_MODULES=Object.freeze({
  "brain-body": [
    "bb-brain-body-man",
    "bb-nervous-system-map",
    "bb-neurons-signals",
    "bb-brain-tour",
    "bb-how-we-know",
    "bb-plasticity-lifespan",
    "bb-prefrontal-executive",
    "bb-stress-and-thinking",
    "bb-memory-hippocampus",
    "bb-emotion-circuits",
    "bb-brain-networks",
    "bb-reward-wanting",
    "bb-brainstem",
    "bb-hypothalamus-hpa",
    "bb-sympathetic",
    "bb-parasympathetic-vagus",
    "bb-autonomic-balance",
    "bb-interoception",
    "bb-threat-responses",
    "bb-breath-heart",
    "bb-trauma-brain",
    "bb-addiction-brain",
    "bb-brain-myths",
    "bb-heritability-basics",
    "bb-dna-studies",
    "bb-epigenetics",
    "bb-addiction-both",
    "bb-other-conditions",
    "bb-insight-agency"
  ],
  "brain-body-deeper": [
    "bb-glutamate-gaba",
    "bb-monoamine-systems",
    "bb-medicines-brain",
    "bb-immune-brain",
    "bb-gut-brain",
    "bb-hormones-mind",
    "bb-sleep-architecture",
    "bb-body-clock",
    "bb-sleep-mind",
    "bb-sleep-clearance-debate",
    "bb-pain-system",
    "bb-pain-mind-social",
    "bb-early-life-brain",
    "bb-adolescent-brain",
    "bb-aging-brain",
    "bb-exercise-mind"
  ],
  "personality-science": [
    "ps-traits-not-types",
    "ps-hexaco",
    "ps-measuring-personality",
    "ps-genes-brain-personality",
    "ps-stability",
    "ps-maturity",
    "ps-change-on-purpose",
    "ps-what-traits-predict",
    "ps-neuroticism-health",
    "ps-pd-three-models",
    "ps-pd-how-common",
    "ps-pd-course",
    "ps-pd-treatment-evidence",
    "ps-pd-genes-brain",
    "ps-explanations-and-stigma"
  ],
  "mental-health-conditions": [
    "mh-what-is-a-disorder",
    "mh-classification",
    "mh-how-common",
    "mh-when-it-starts",
    "mh-why-conditions-cluster",
    "mh-mind-and-body-health",
    "mh-culture-and-help",
    "mh-reading-treatment-evidence",
    "mh-psychotherapies",
    "mh-medicines-evidence",
    "mh-lifestyle-evidence",
    "mh-course-and-recovery",
    "mh-depression",
    "mh-anxiety",
    "mh-ocd",
    "mh-ptsd",
    "mh-adhd",
    "mh-insomnia",
    "mh-bipolar",
    "mh-psychosis",
    "mh-autism",
    "mh-eating-disorders",
    "mh-substance-use",
    "mh-suicide-prevention"
  ],
  "books-connections": [
    "bkx-defenses-function",
    "bkx-clear-habits",
    "bkx-duhigg-systems",
    "bkx-lembke-reward",
    "bkx-mate-hungryghosts",
    "bkx-mate-normal",
    "bkx-lewis-desire",
    "bkx-szalavitz-learning",
    "bkx-grace-expectations",
    "bkx-beattie-boundaries",
    "bkx-brown-shamecontext",
    "bkx-brown-strongground",
    "bkx-harris-values",
    "bkx-hayes-flexibility",
    "bkx-kahneman-judgment",
    "bkx-burns-cognitive",
    "bkx-levine-attachment",
    "bkx-johnson-connection",
    "bkx-gottman-repair",
    "bkx-tawwab-boundaries",
    "bkx-gibson-family",
    "bkx-herman-socialrecovery",
    "bkx-neff-compassion",
    "bkx-frankl-meaning"
  ]
});
for(const a of Object.values(SCIENCE_MODULES))Object.freeze(a);
export const SCIENCE_COURSES=Object.freeze(Object.keys(SCIENCE_MODULES));
export const SCIENCE_TOPICS=Object.freeze(["ego-defenses","trauma-memory","shame-compassion","habits-addiction","personality-change","attachment-relationships","meaning-values","emotion-regulation","brain-body","clinical-care","knowledge-evidence","sleep-stress"]);
export const SCIENCE_SPECIAL=Object.freeze(['index','books','evidence','sources','glossary','help','coverage']);
export const SCIENCE_HTML=Object.freeze([...SCIENCE_SPECIAL,...SCIENCE_COURSES,...SCIENCE_TOPICS.map(x=>'topic-'+x),...Object.values(SCIENCE_MODULES).flat()].flatMap(id=>['psychology/learn/'+id+'.html','psychology/learn/'+id+'-pa.html']).sort());
export const SCIENCE_FIGURES=Object.freeze(Array.from({length:25},(_,i)=>'v'+String(i+1).padStart(2,'0')).flatMap(id=>['psychology/learn/figures/'+id+'.svg','psychology/learn/figures/'+id+'-pa.svg']).sort());
export const SCIENCE_INPUTS=Object.freeze([...SCIENCE_COURSES.map(x=>'psychology/learn/content/'+x+'.json'),'psychology/learn/content/facts.json','psychology/learn/content/topics.json','psychology/learn/content/figures.json','psychology/learn/content/glossary.json','psychology/learn/content/books.json','psychology/learn/content/connections.json']);
export const SCIENCE_ASSETS=Object.freeze([...SCIENCE_HTML,...SCIENCE_FIGURES,'psychology/learn/learn.css'].sort());
export const SCIENCE_OUTPUTS=Object.freeze([...SCIENCE_HTML,...SCIENCE_FIGURES,'psychology/learn/catalog.json','tools/preview/science-pages.json'].sort());
export const SCIENCE_ADDITIONS=Object.freeze([...SCIENCE_ASSETS,...SCIENCE_INPUTS,'psychology/learn/catalog.json'].sort());
export const SCIENCE_NEW_TOOLS=Object.freeze(['tools/build-mind-science.py','tools/mind-science-inventory.mjs','tools/mind_connections.py','tools/preview/science-pages.json']);
export const SCIENCE_EDITABLE_TOOLS=Object.freeze(['tools/build-psychology-room.py','tools/build-mind-courses.py','tools/build-offline.mjs','tools/package-device-preview.py','tools/preview/appearance_overlay.py','tools/preview/guide.template','tools/script-integrity/policy.mjs']);
export const SCIENCE_OFFLINE_ASSETS=Object.freeze([...COURSE_OFFLINE_ASSETS,...SCIENCE_ASSETS.map(x=>'./'+x)].sort());
