// Closed course inventory; editorial sources cannot silently add release paths.
import {MIND_OFFLINE_ASSETS} from './mind-integration-inventory.mjs';
export const COURSE_PARENT='51aac12bc667f394d93a22eb3c32dcbd94a8aa94';
export const COURSE_VERSION='0.39-mind-courses-20261129-1';
export const COURSE_IDS=Object.freeze(['aa-core-course','clinical-foundations','books-course']);
export const COURSE_MODULES=Object.freeze({
 'aa-core-course':Object.freeze(['aa-core-orientation','aa-core-doctors-opinion','aa-core-bills-story','aa-core-solution','aa-core-more-about-alcoholism','aa-core-agnostics',...Array.from({length:12},(_,i)=>'aa-core-step-'+String(i+1).padStart(2,'0')),'aa-core-working-with-others','aa-core-to-wives','aa-core-family-afterward','aa-core-to-employers','aa-core-vision-spiritual-experience','aa-core-joe-charlie','aa-core-traditions','aa-core-concepts']),
 'clinical-foundations':Object.freeze(['clinical-professions-education','clinical-research-causality','clinical-statistics-measurement','clinical-biology-medical-care','clinical-cognition-learning','clinical-lifespan-attachment','clinical-culture-systems','clinical-psychopathology-differential','clinical-personality-formulation','clinical-assessment-interview','clinical-case-formulation','clinical-relationship-rupture','clinical-cbt-behavioral','clinical-act-dbt','clinical-psychodynamic-relational','clinical-trauma-care','clinical-family-group','clinical-ethics-power','clinical-risk-referral','clinical-supervision-capstone']),
 'books-course':Object.freeze([...Array.from({length:10},(_,i)=>'bk-trauma-'+String(i+1).padStart(2,'0')),'bk-brown-gifts','bk-brown-daring','bk-brown-rising','bk-brown-belonging','bk-brown-leading','bk-brown-atlas','bk-jung-persona-shadow','bk-jung-complexes','bk-jung-symbols','bk-jung-individuation-types','bk-therapy-cognitive-schema','bk-therapy-dbt-relationships','bk-therapy-mentalizing-change','bk-therapy-safety-meaning-compassion'])
});
export const COURSE_LANES=Object.freeze(['recovery-course','clinical-course','books-course']);
export const COURSE_INPUTS=Object.freeze(COURSE_LANES.map(x=>'psychology/courses/content/'+x+'.json'));
export const COURSE_HTML=Object.freeze(['index','coverage','sources',...COURSE_IDS,...Object.values(COURSE_MODULES).flat()].flatMap(id=>['psychology/courses/'+id+'.html','psychology/courses/'+id+'-pa.html']).sort());
export const COURSE_ASSETS=Object.freeze([...COURSE_HTML,'psychology/courses/course.css'].sort());
export const COURSE_OUTPUTS=Object.freeze([...COURSE_HTML,'psychology/courses/catalog.json','tools/preview/course-pages.json'].sort());
export const COURSE_ADDITIONS=Object.freeze([...COURSE_ASSETS,...COURSE_INPUTS,'psychology/courses/catalog.json'].sort());
export const COURSE_NEW_TOOLS=Object.freeze(['tools/build-mind-courses.py','tools/mind-course-inventory.mjs','tools/preview/course-pages.json']);
export const COURSE_EDITABLE_TOOLS=Object.freeze(['tools/build-psychology-room.py','tools/build-offline.mjs','tools/package-device-preview.py','tools/preview/appearance_overlay.py','tools/preview/guide.template','tools/script-integrity/policy.mjs']);
export const COURSE_EDITABLE_APPLICATION=Object.freeze(['psychology/index.html','psychology/index-pa.html','sw.js']);
export const COURSE_OFFLINE_ASSETS=Object.freeze([...MIND_OFFLINE_ASSETS,...COURSE_ASSETS.map(x=>'./'+x)].sort());
