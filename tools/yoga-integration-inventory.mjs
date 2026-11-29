// Explicit additive release boundary for the optional wellbeing library.
// Existing scripture, private learning, readers and guided practice engines are not inputs.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';

export const YOGA_BASE='ab0a0d0ff56dee9a34b38d55da6fc414b2153406';
export const YOGA_VERSION='0.39-yoga-library-20261129-1';
export const YOGA_DATA=Object.freeze(['library','breath','postures','topics','sequences','sources','book-coverage'].map(name=>'practice-data/yoga-library/'+name+'.json'));
export const YOGA_ADDITIONS=Object.freeze(['yoga-library.html','css/yoga-library.css','js/yoga-library.js','js/yoga-library-data.js',...YOGA_DATA].sort());
export const YOGA_CHANGED_APPLICATION=Object.freeze(['index.html','breathing.html','js/breathing.js','meditation.html','js/meditation.js','sw.js']);
export const YOGA_NEW_TOOLS=Object.freeze(['tools/yoga-integration-inventory.mjs','tools/build-yoga-library.mjs']);
export const YOGA_CHANGED_TOOLS=Object.freeze(['tools/build-offline.mjs','tools/script-integrity/policy.mjs','tools/package-device-preview.py','tools/preview/appearance_overlay.py']);
export const YOGA_OFFLINE_ADDITIONS=Object.freeze(YOGA_ADDITIONS.map(name=>'./'+name));
export const YOGA_SCOPE_RECORD='evidence/yoga-library-integration/change-scope.json';

const BREATHING_NAV='<div class="quiet-note"><p class="eyebrow"><span data-lang="en" lang="en">YOGA &amp; BREATHING LIBRARY</span><span data-lang="pa" lang="pa">ਯੋਗ ਅਤੇ ਸਾਹ ਦੀ ਲਾਇਬ੍ਰੇਰੀ</span></p><h3><span data-lang="en" lang="en">Explore the practice.</span><span data-lang="pa" lang="pa">ਅਭਿਆਸ ਨੂੰ ਸਮਝੋ।</span></h3><p><span data-lang="en" lang="en">Browse postures, routines and the research behind each practice. Optional wellbeing, separate from Gurbani.</span><span data-lang="pa" lang="pa">ਆਸਣ, ਰੋਜ਼ਾਨਾ ਅਭਿਆਸ ਅਤੇ ਖੋਜ ਪੜ੍ਹੋ। ਇਹ ਸਿਹਤ ਤੇ ਸੁਖ ਲਈ ਚੋਣਵਾਂ ਹਿੱਸਾ ਹੈ, ਗੁਰਬਾਣੀ ਤੋਂ ਵੱਖਰਾ।</span></p><a href="yoga-library.html"><span data-lang="en" lang="en">Open the yoga &amp; breathing library</span><span data-lang="pa" lang="pa">ਯੋਗ ਅਤੇ ਸਾਹ ਦੀ ਲਾਇਬ੍ਰੇਰੀ ਖੋਲ੍ਹੋ</span></a></div>\n';
const MEDITATION_NAV='      <p class="entrance-note"><a href="yoga-library.html"><span data-lang="en" lang="en">Explore yoga, breathing and gentle routines</span><span data-lang="pa" lang="pa">ਯੋਗ, ਸਾਹ ਅਤੇ ਹੌਲੇ ਰੋਜ਼ਾਨਾ ਅਭਿਆਸ ਵੇਖੋ</span></a></p>\n';
const HOME_NAV='<p><a class="primary-link" href="yoga-library.html">Explore the yoga &amp; breathing library</a> <span>— optional wellbeing practices</span></p>\n';
function replaceOne(text,before,after,label){
 assert.equal(text.split(before).length-1,1,label+' has one frozen insertion anchor');
 return text.replace(before,after);
}
function pin(text,script,bytes){
 const pattern=new RegExp('(<script src="'+script.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'" defer integrity=")[^"]+(" crossorigin="anonymous"></script>)');
 assert.equal([...text.matchAll(new RegExp(pattern.source,'g'))].length,1,script+' one exact script pin');
 return text.replace(pattern,(_,before,after)=>before+'sha384-'+createHash('sha384').update(bytes).digest('base64')+after);
}
// These are the only accepted edits to inherited executable/navigation/tool bytes.
// Tests compare their results with actual files before any historical projection.
export function expectedYogaModification(name,before,readCurrent){
 let text=Buffer.from(before).toString();
 if(name==='js/breathing.js'){
  text=replaceOne(text,"  const requestedLanguage = new URL(window.location.href).searchParams.get('lang');", "  const request = new URL(window.location.href).searchParams;\n  const requestedLanguage = request.get('lang');\n  // A library link selects an existing practice; beginning still needs a user gesture.\n  const requestedPractice = request.getAll('practice').length === 1 ? request.get('practice') : null;",name+' request');
  text=replaceOne(text,"      if (url.origin !== window.location.origin || !url.pathname.endsWith('/meditation.html')) continue;\n      if (language === 'pa') url.searchParams.set('lang', 'pa'); else url.searchParams.delete('lang');\n      link.setAttribute('href', 'meditation.html' + url.search + url.hash);", "      const page = ['meditation.html', 'yoga-library.html'].find(name => url.pathname.endsWith('/' + name));\n      if (url.origin !== window.location.origin || !page) continue;\n      if (language === 'pa') url.searchParams.set('lang', 'pa'); else url.searchParams.delete('lang');\n      link.setAttribute('href', page + url.search + url.hash);",name+' bilingual return links');
  text=replaceOne(text,"  translateChoices(); updatePattern('readyStatus');", "  if (contract.practiceIds.includes(requestedPractice)) patternSelect.value = requestedPractice;\n  translateChoices(); updatePattern('readyStatus', true);",name+' deliberate selection');
 }else if(name==='js/meditation.js'){
  text=replaceOne(text,`    for(const a of document.querySelectorAll('a[href="breathing.html"],a[href="breathing.html?lang=pa"]'))a.setAttribute('href',language==='pa'?'breathing.html?lang=pa':'breathing.html');`, `    for(const page of ['breathing.html','yoga-library.html'])for(const a of document.querySelectorAll('a[href="'+page+'"],a[href="'+page+'?lang=pa"]'))a.setAttribute('href',language==='pa'?page+'?lang=pa':page);`,name+' language links');
 }else if(name==='breathing.html'){
  text=replaceOne(text,'</aside>\n',BREATHING_NAV+'</aside>\n',name+' library navigation');
  text=pin(text,'js/breathing.js',readCurrent('js/breathing.js'));
 }else if(name==='meditation.html'){
  const anchor='      <a class="entrance-link" href="breathing.html"><span data-lang="en" lang="en">Open the breathing guide</span><span data-lang="pa" lang="pa">ਸਾਹ ਦੀ ਸੇਧ ਖੋਲ੍ਹੋ</span></a>\n';
  text=replaceOne(text,anchor,anchor+MEDITATION_NAV,name+' library navigation');
  text=pin(text,'js/meditation.js',readCurrent('js/meditation.js'));
 }else if(name==='index.html'){
  const anchor='<p><a class="primary-link" href="meditation.html">Explore the meditation &amp; breathing room</a></p>\n';
  text=replaceOne(text,anchor,anchor+HOME_NAV,name+' library navigation');
 }else if(name==='tools/build-offline.mjs'){
  const anchor="import {PSYCHOLOGY_ASSETS} from './psychology-inventory.mjs';\n";
  text=replaceOne(text,anchor,anchor+"import {YOGA_OFFLINE_ADDITIONS} from './yoga-integration-inventory.mjs';\n",name+' inventory import');
  const assets="additions.push(...PSYCHOLOGY_ASSETS.map(name=>'./'+name));\n";
  text=replaceOne(text,assets,assets+'// Bounded public wellbeing library; no private text or personal data.\nadditions.push(...YOGA_OFFLINE_ADDITIONS);\n',name+' explicit additions');
  text=replaceOne(text,'const VERSION="0.38-mind-integrated-20261129-1";','const VERSION="'+YOGA_VERSION+'";',name+' candidate version');
 }else if(name==='tools/script-integrity/policy.mjs'){
  const anchor="  {page:'breathing.html',scripts:[classic('js/breathing-practices.js',true),classic('js/breathing-core.js',true),classic('js/breathing.js',true)]},\n";
  text=replaceOne(text,anchor,anchor+"  {page:'yoga-library.html',scripts:[classic('js/yoga-library-data.js',true),classic('js/yoga-library.js',true)]},\n",name+' exact library scripts');
 }else if(name==='tools/package-device-preview.py'){
  text=replaceOne(text,'    "practice-sources.html", "manifest.webmanifest", "sw.js",','    "practice-sources.html", "yoga-library.html", "manifest.webmanifest", "sw.js",',name+' exact public root addition');
  text=replaceOne(text,'                             "tools/package-device-preview.py", "tools/preview"),','                             "tools/package-device-preview.py", "tools/yoga-integration-inventory.mjs", "tools/preview"),',name+' committed packaging input');
  text=replaceOne(text,'    for filename in ["tools/psychology-inventory.mjs", "tools/mind-integration-inventory.mjs"]:','    for filename in ["tools/psychology-inventory.mjs", "tools/mind-integration-inventory.mjs", "tools/yoga-integration-inventory.mjs"]:',name+' bounded inventory provenance');
  const before="import {MIND_OFFLINE_ASSETS} from './tools/mind-integration-inventory.mjs'; import {PSYCHOLOGY_HTML,PSYCHOLOGY_LESSONS} from './tools/psychology-inventory.mjs'; console.log(JSON.stringify({assets:MIND_OFFLINE_ASSETS,pages:PSYCHOLOGY_HTML,lessons:PSYCHOLOGY_LESSONS}));";
  const after="import {MIND_OFFLINE_ASSETS} from './tools/mind-integration-inventory.mjs'; import {YOGA_OFFLINE_ADDITIONS} from './tools/yoga-integration-inventory.mjs'; import {PSYCHOLOGY_HTML,PSYCHOLOGY_LESSONS} from './tools/psychology-inventory.mjs'; console.log(JSON.stringify({assets:[...MIND_OFFLINE_ASSETS,...YOGA_OFFLINE_ADDITIONS],pages:PSYCHOLOGY_HTML,lessons:PSYCHOLOGY_LESSONS}));";
  text=replaceOne(text,before,after,name+' exact parent plus Yoga inventory');
  text=replaceOne(text,'"The exact combined Mind and Breathing offline inventory is required."','"The exact combined Mind, Breathing and Yoga offline inventory is required."',name+' retained closed inventory guard');
 }else if(name==='tools/preview/appearance_overlay.py'){
  text=replaceOne(text,'    "breathing.html": "breathing",','    "breathing.html": "breathing",\n    "yoga-library.html": "yoga-library",',name+' named public page family');
  text=replaceOne(text,'PAGE_FAMILIES = {','APPEARANCE_INPUT_BASELINES = {"css/yoga-library.css": "1728da5219fd587384ca22e0842572cfc6d3f2c8"}\nPAGE_FAMILIES = {',name+' immutable Yoga stylesheet input');
  text=replaceOne(text,'BASELINE_SHA256 = {','BASELINE_SHA256 = {\n    "css/yoga-library.css": "b943823f1cf0cd62f984c66f7769bd54d05b355864fe138a6f350600c404c3a7",',name+' stylesheet digest');
  const palette=':root{color-scheme:dark;--page:#182725;--paper:#213330;--ink:#e4e9de;--muted:#b4c4b8;--line:#42564a;--jade:#d2e1cd;--sage:#2a4034;--gold:#d3b96d;--caution:#3a3425;--caution-line:#77633c}h1 em{color:#b5c7a3}.starting-points{border-color:#485d43}.starting-link{border-color:#4b6247}.boundary-note{background:#25372c}.quiet-shape{opacity:.5}.tab[aria-pressed="true"]{background:#bccfad;color:#203126}.practice-card[open]>summary{background:#2b3f2e}.badge{background:#324535;border-color:#4c6247}.badge.level-gentle{background:#304a31;border-color:#486743;color:#c7ddbe}.badge.level-vigorous,.badge.level-retention{background:#493e26;border-color:#786035;color:#e5cda0}.badge.level-read-only{background:#3a4540;border-color:#5e6a60;color:#d0d9ce}.caution h3,.caution p,.caution-list a{color:#e2cfaa}.research-details{background:#24372b}.related-link,.jump-link{background:#304831;border-color:#4b6246}.read-only-notice{background:#354339}.routine-steps li{border-color:#40533f}.coverage-notice{background:#34372a;border-color:#626348}.coverage-row.pending{background:#33382a}.tab{background:#293d30}.primary-link{background:#b6cda7;color:#21362a}';
  const adapter='# The new public page keeps its exact native palette. Only the preview\n# switches the frozen dark block from the OS query to the saved shared choice.\nYOGA_DARK_PALETTE = '+JSON.stringify(palette)+'\nYOGA_PREVIEW_DARK = "".join(\n    ",".join(\'html[data-preview-theme="amrit"]\' + ("" if selector == ":root" else " " + selector)\n             for selector in rule.split("{", 1)[0].split(","))\n    + "{" + rule.split("{", 1)[1] + "}"\n    for rule in YOGA_DARK_PALETTE.split("}") if rule\n)\n\n';
  text=replaceOne(text,'# These substitutions change only appearance ownership, never scripture,',adapter+'# These substitutions change only appearance ownership, never scripture,',name+' exact palette adapter');
  text=replaceOne(text,'EXACT_REPLACEMENTS = {','EXACT_REPLACEMENTS = {\n    "css/yoga-library.css": (("@media(prefers-color-scheme:dark){" + YOGA_DARK_PALETTE + "}",\n                              "@media screen{" + YOGA_PREVIEW_DARK + "}"),),',name+' one bounded CSS anchor');
 }else throw Error('No inherited Yoga edit is authorized for '+name);
 return Buffer.from(text);
}
