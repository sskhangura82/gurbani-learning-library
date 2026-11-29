// Closed, explicit inventory for the Psychology Room. No runtime directory glob.
export const PSYCHOLOGY_INITIAL_LESSONS = Object.freeze([
 'aa-overview', ...Array.from({length:12},(_,i)=>'aa-'+String(i+1).padStart(2,'0')),
 'meetings-sponsorship','traditions-anonymity','returning-to-support','clinical-recovery-care',
 'clinical-psychology','assessment-and-diagnosis','thoughts-learning-habits','emotions-regulation','ego-defenses','therapy-approaches','mental-health-atlas',
 'personality-foundations','pd-paranoid','pd-schizoid','pd-schizotypal','pd-antisocial','pd-borderline','pd-histrionic','pd-narcissistic','pd-avoidant','pd-dependent','pd-ocpd',
 'understanding-trauma','body-and-memory','trauma-treatment','safety-grounding','trauma-relationships',
 'book-body-keeps-score','author-brene-brown','author-carl-jung','author-judith-herman','author-viktor-frankl','book-motivational-interviewing','author-kristin-neff','book-mind-over-mood','author-marsha-linehan',
 'theme-defensiveness','theme-shame-guilt','theme-perfectionism','theme-anger-resentment','theme-fear-avoidance','theme-attachment','theme-boundaries-repair','theme-loneliness-grief','theme-craving-control','theme-acceptance-help','theme-self-compassion','theme-meaning-service'
]);
export const PSYCHOLOGY_AA_EXPANSION = Object.freeze([
 ...Array.from({length:12},(_,i)=>'aa-tradition-'+String(i+1).padStart(2,'0')),
 ...Array.from({length:12},(_,i)=>'aa-concept-'+String(i+1).padStart(2,'0')),
 ...Array.from({length:12},(_,i)=>'aa-bigbook-'+String(i).padStart(2,'0')),
 'aa-honesty-open-willing','aa-powerlessness-agency','aa-spirituality-agnostic','aa-resentment-fear-inventory',
 'aa-amends-forgiveness-boundaries','aa-emotional-sobriety','aa-craving-relapse-plan','aa-living-sober',
 'aa-home-group-service','aa-family-alanon','aa-medication-and-care','aa-history-and-language'
]);
export const PSYCHOLOGY_BOOK_EXPANSION = Object.freeze([
 ...Array.from({length:20},(_,i)=>'tbks-'+String(i+1).padStart(2,'0')),
 'book-brown-gifts-imperfection','book-brown-daring-greatly','book-brown-rising-strong',
 'book-brown-braving-wilderness','book-brown-dare-to-lead','book-brown-atlas-heart',
 'jung-persona-shadow','jung-complexes-projection','jung-individuation','jung-archetypes-dreams','jung-types-limits'
]);
export const PSYCHOLOGY_PERSONALITY_EXPANSION = Object.freeze([
 'personality-traits-severity','personality-context-culture','personality-differential','personality-assessment-care',
 'personality-change-recovery','personality-relationships-boundaries','personality-stigma-language','personality-treatment-choices',
 'personality-mentalizing','personality-schemas-modes','personality-emotion-regulation','personality-self-other-functioning',
 'book-cognitive-therapy-personality','book-schema-therapy','book-reinventing-your-life','book-dbt-skills-training',
 'book-mentalization-treatment','book-loving-someone-bpd'
]);
export const PSYCHOLOGY_CONNECTION_LESSONS = Object.freeze([
 'connection-ego-defenses','connection-shame','connection-fear-worry','connection-anger','connection-suffering-trauma','connection-responsibility-repair'
]);
export const PSYCHOLOGY_EVIDENCE_HISTORY_LESSONS = Object.freeze([
 'tbks-reading-evidence','polyvagal-evidence','diagnosis-now-next','history-freud','history-william-james','history-carl-rogers','history-attachment'
]);
export const PSYCHOLOGY_LESSONS = Object.freeze([...PSYCHOLOGY_INITIAL_LESSONS,...PSYCHOLOGY_AA_EXPANSION,...PSYCHOLOGY_BOOK_EXPANSION,...PSYCHOLOGY_PERSONALITY_EXPANSION,...PSYCHOLOGY_CONNECTION_LESSONS,...PSYCHOLOGY_EVIDENCE_HISTORY_LESSONS]);
export const PSYCHOLOGY_CONTENT_LANES = Object.freeze(['clinical','recovery','authors','recovery-expanded','books-expanded','personality-expanded','connections','evidence-history']);
export const PSYCHOLOGY_PATHWAYS = Object.freeze(['aa','body-keeps-score','personality','brene-brown','jung','therapy-books']);
export const PSYCHOLOGY_SECTIONS = Object.freeze(['mind','personality','trauma','recovery','books','themes']);
export const PSYCHOLOGY_HTML = Object.freeze([
 'index','sources','practice','glossary','about','paths','connections','library','library-james',...PSYCHOLOGY_PATHWAYS.map(x=>'path-'+x),...PSYCHOLOGY_SECTIONS.map(x=>'section-'+x),...PSYCHOLOGY_LESSONS
].flatMap(id=>['psychology/'+id+'.html','psychology/'+id+'-pa.html']).sort());
export const PSYCHOLOGY_ASSETS = Object.freeze([...PSYCHOLOGY_HTML,'psychology/room.css','psychology/room.js']);
