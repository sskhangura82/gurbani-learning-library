// Closed, explicit inventory for the Psychology Room. No runtime directory glob.
export const PSYCHOLOGY_LESSONS = Object.freeze([
 'aa-overview', ...Array.from({length:12},(_,i)=>'aa-'+String(i+1).padStart(2,'0')),
 'meetings-sponsorship','traditions-anonymity','returning-to-support','clinical-recovery-care',
 'clinical-psychology','assessment-and-diagnosis','thoughts-learning-habits','emotions-regulation','ego-defenses','therapy-approaches','mental-health-atlas',
 'personality-foundations','pd-paranoid','pd-schizoid','pd-schizotypal','pd-antisocial','pd-borderline','pd-histrionic','pd-narcissistic','pd-avoidant','pd-dependent','pd-ocpd',
 'understanding-trauma','body-and-memory','trauma-treatment','safety-grounding','trauma-relationships',
 'book-body-keeps-score','author-brene-brown','author-carl-jung','author-judith-herman','author-viktor-frankl','book-motivational-interviewing','author-kristin-neff','book-mind-over-mood','author-marsha-linehan',
 'theme-defensiveness','theme-shame-guilt','theme-perfectionism','theme-anger-resentment','theme-fear-avoidance','theme-attachment','theme-boundaries-repair','theme-loneliness-grief','theme-craving-control','theme-acceptance-help','theme-self-compassion','theme-meaning-service'
]);
export const PSYCHOLOGY_SECTIONS = Object.freeze(['mind','personality','trauma','recovery','books','themes']);
export const PSYCHOLOGY_HTML = Object.freeze([
 'index','sources','practice','glossary','about',...PSYCHOLOGY_SECTIONS.map(x=>'section-'+x),...PSYCHOLOGY_LESSONS
].flatMap(id=>['psychology/'+id+'.html','psychology/'+id+'-pa.html']).sort());
export const PSYCHOLOGY_ASSETS = Object.freeze([...PSYCHOLOGY_HTML,'psychology/room.css','psychology/room.js']);
