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
export const YOGA_CHANGED_TOOLS=Object.freeze(['tools/build-offline.mjs','tools/script-integrity/policy.mjs']);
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
 }else throw Error('No inherited Yoga edit is authorized for '+name);
 return Buffer.from(text);
}
