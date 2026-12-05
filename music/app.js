/* Music & Sikh Heritage. Editorial teaching and attributed external resources only. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const main = $('content');
  const PREF_KEY = 'glp.music.preferences.v1';
  const VIEWS = new Set(['explore','lessons','lesson','raags','raag','vaars','dhuni','instruments','instrument','listen','listening','glossary','timeline','journeys','journey','sources']);
  const LEVELS = ['simple','detailed','deep'];
  const LIST_NAMES = ['sources','lessons','raags','vaars','dhunis','instruments','listening','glossary','timeline','journeys','roadmap'];
  let library, maps, state, prefs = {}, invalidView = false;
  try { const saved = JSON.parse(localStorage.getItem(PREF_KEY) || '{}'); if (saved && typeof saved === 'object' && !Array.isArray(saved)) prefs = {lang:saved.lang === 'pa' ? 'pa' : 'en',theme:saved.theme === 'amrit' ? 'amrit' : 'day'}; } catch (_) { prefs = {}; }
  const strings = {
    explore:['Explore','ਖੋਜੋ'], lessons:['Lessons','ਪਾਠ'], raags:['Raags','ਰਾਗ'], vaars:['Vaars & Dhunis','ਵਾਰਾਂ ਤੇ ਧੁਨੀਆਂ'], instruments:['Instruments','ਸਾਜ਼'], listen:['Listen','ਸੁਣੋ'], reference:['Reference','ਹਵਾਲੇ'],
    simple:['Simple','ਸਰਲ'], detailed:['Detailed','ਵਿਸਥਾਰ'], deep:['Deep Study','ਡੂੰਘਾ ਅਧਿਐਨ'], search:['Search this collection','ਇਸ ਸੰਗ੍ਰਹਿ ਵਿੱਚ ਲੱਭੋ'], searchHint:['English, transliteration or ਪੰਜਾਬੀ','ਪੰਜਾਬੀ, English ਜਾਂ ਲਿਪੀਅੰਤਰਨ'], clear:['Clear','ਮਿਟਾਓ'], all:['All topics','ਸਾਰੇ ਵਿਸ਼ੇ'], topic:['Topic','ਵਿਸ਼ਾ'],
    draft:['Teaching draft','ਪਾਠ ਦਾ ਖਰੜਾ'], orientation:['Raag orientation','ਰਾਗ ਦੀ ਜਾਣ-ਪਛਾਣ'], read:['Read lesson','ਪਾਠ ਪੜ੍ਹੋ'], open:['Explore','ਪੜ੍ਹੋ'], back:['Back to','ਵਾਪਸ'], sources:['Sources','ਸਰੋਤ'], sourceTitle:['Sources behind this entry','ਇਸ ਪਾਠ ਦੇ ਸਰੋਤ'], sourceNote:['The sources support the stated context. Musical and editorial review remain separate.','ਸਰੋਤ ਦਿੱਤੇ ਸੰਦਰਭ ਦਾ ਆਧਾਰ ਹਨ। ਸੰਗੀਤਕ ਅਤੇ ਸੰਪਾਦਕੀ ਸਮੀਖਿਆ ਵੱਖਰੀਆਂ ਹਨ।'],
    listenNext:['Listen with context','ਸੰਦਰਭ ਨਾਲ ਸੁਣੋ'], related:['Continue exploring','ਅੱਗੇ ਪੜ੍ਹੋ'], reflect:['Pause and explain','ਠਹਿਰੋ ਅਤੇ ਸਮਝਾਓ'], review:['About this teaching','ਇਸ ਪਾਠ ਬਾਰੇ'], reviewText:['These are original educational drafts in English and Punjabi. Qualified Gurbani, Punjabi, history and musical review are still pending. Sources and review details remain attached to each entry.','ਇਹ ਅੰਗਰੇਜ਼ੀ ਅਤੇ ਪੰਜਾਬੀ ਵਿੱਚ ਮੂਲ ਵਿਦਿਅਕ ਖਰੜੇ ਹਨ। ਗੁਰਬਾਣੀ, ਪੰਜਾਬੀ, ਇਤਿਹਾਸ ਅਤੇ ਸੰਗੀਤ ਦੇ ਯੋਗ ਵਿਦਵਾਨਾਂ ਦੀ ਸਮੀਖਿਆ ਅਜੇ ਬਾਕੀ ਹੈ। ਹਰ ਪਾਠ ਨਾਲ ਸਰੋਤ ਅਤੇ ਸਮੀਖਿਆ ਦੀ ਜਾਣਕਾਰੀ ਦਿੱਤੀ ਗਈ ਹੈ।'],
    day:['Day appearance','ਦਿਨ ਦੀ ਦਿੱਖ'], amrit:['Amrit Vela','ਅੰਮ੍ਰਿਤ ਵੇਲਾ'], home:['Return to Gurbani Library','ਗੁਰਬਾਣੀ ਲਾਇਬ੍ਰੇਰੀ ਵੱਲ ਵਾਪਸ'], nav:['Music and heritage','ਸੰਗੀਤ ਅਤੇ ਵਿਰਸਾ'], language:['Teaching language','ਪਾਠ ਦੀ ਭਾਸ਼ਾ'], depth:['Learning depth','ਅਧਿਐਨ ਦਾ ਪੱਧਰ'],
    glossary:['Musical glossary','ਸੰਗੀਤਕ ਸ਼ਬਦਾਵਲੀ'], timeline:['A living musical history','ਸੰਗੀਤ ਦਾ ਜੀਵੰਤ ਇਤਿਹਾਸ'], journeys:['Guided learning journeys','ਅਧਿਐਨ ਦੀਆਂ ਲੜੀਆਂ'], start:['Begin with the foundations','ਮੁੱਢਲੇ ਪਾਠਾਂ ਤੋਂ ਸ਼ੁਰੂ ਕਰੋ'], browse:['Browse all lessons','ਸਾਰੇ ਪਾਠ ਵੇਖੋ'], sixAreas:['Six ways into the tradition','ਪਰੰਪਰਾ ਨੂੰ ਜਾਣਨ ਦੇ ਛੇ ਰਸਤੇ'], viewAll:['View all','ਸਾਰੇ ਵੇਖੋ'],
    heroTitle:['Hear the tradition. Understand the Shabad.','ਪਰੰਪਰਾ ਨੂੰ ਸੁਣੋ। ਸ਼ਬਦ ਨੂੰ ਸਮਝੋ।'], heroEyebrow:['SUR · SHABAD · HERITAGE','ਸੁਰ · ਸ਼ਬਦ · ਵਿਰਸਾ'], sectionIntro:['Learn the words, musical forms and histories that connect Gurbani with the people who sing and hear it.','ਬਾਣੀ ਨੂੰ ਗਾਉਣ ਅਤੇ ਸੁਣਨ ਵਾਲਿਆਂ ਨਾਲ ਜੋੜਨ ਵਾਲੇ ਸ਼ਬਦਾਂ, ਸੰਗੀਤਕ ਰੂਪਾਂ ਅਤੇ ਇਤਿਹਾਸ ਨੂੰ ਜਾਣੋ।'],
    listIntro:['Choose a topic, then move between Simple, Detailed and Deep Study at your own pace.','ਵਿਸ਼ਾ ਚੁਣੋ ਅਤੇ ਆਪਣੀ ਰਫ਼ਤਾਰ ਨਾਲ ਸਰਲ, ਵਿਸਥਾਰ ਅਤੇ ਡੂੰਘੇ ਅਧਿਐਨ ਵਿੱਚ ਜਾਓ।'],
    noResults:['No matching entries','ਕੋਈ ਮਿਲਦਾ ਨਤੀਜਾ ਨਹੀਂ'], noResultsText:['Try another name, a shorter search or a different topic.','ਹੋਰ ਨਾਮ, ਛੋਟੀ ਖੋਜ ਜਾਂ ਦੂਜਾ ਵਿਸ਼ਾ ਚੁਣੋ।'], reset:['Show the whole collection','ਪੂਰਾ ਸੰਗ੍ਰਹਿ ਵੇਖੋ'],
    raagIntro:['Follow the 31 principal Raag sections in scriptural order. These introductions locate each section and connect it with lessons and attributed listening.','੩੧ ਪ੍ਰਮੁੱਖ ਰਾਗ-ਭਾਗਾਂ ਨੂੰ ਬਾਣੀ ਦੇ ਕ੍ਰਮ ਵਿੱਚ ਜਾਣੋ। ਇਹ ਜਾਣ-ਪਛਾਣ ਹਰ ਭਾਗ ਨੂੰ ਪਾਠਾਂ ਅਤੇ ਸਰੋਤ-ਸਹਿਤ ਗਾਇਨ ਨਾਲ ਜੋੜਦੀ ਹੈ।'],
    raagNote:['A section reference identifies its place in the scripture. It does not authenticate a modern melody or make a single emotional association apply to every Shabad.','ਭਾਗ ਦਾ ਹਵਾਲਾ ਬਾਣੀ ਵਿੱਚ ਉਸ ਦਾ ਸਥਾਨ ਦੱਸਦਾ ਹੈ। ਇਸ ਨਾਲ ਅੱਜ ਦੀ ਧੁਨ ਦੀ ਪ੍ਰਮਾਣਿਕਤਾ ਜਾਂ ਹਰ ਸ਼ਬਦ ਲਈ ਇੱਕੋ ਭਾਵ ਸਾਬਤ ਨਹੀਂ ਹੁੰਦਾ।'],
    context:['In context','ਸੰਦਰਭ'], learningFocus:['What to explore','ਕੀ ਜਾਣਨਾ ਹੈ'], ang:['Ang','ਅੰਗ'], sectionSpan:['Principal section span','ਮੁੱਖ ਭਾਗ ਦੇ ਅੰਗ'], order:['Scriptural order','ਬਾਣੀ ਵਿੱਚ ਕ੍ਰਮ'], aliases:['Also written','ਹੋਰ ਲਿਖਤ-ਰੂਪ'],
    vaarIntro:['Explore the scriptural Vaars and the named Dhuni references. Each record identifies its Raag and author; historical ballad tunes and modern recordings need their own evidence.','ਬਾਣੀ ਦੀਆਂ ਵਾਰਾਂ ਅਤੇ ਨਾਮ ਵਾਲੀਆਂ ਧੁਨੀਆਂ ਦੇ ਹਵਾਲੇ ਜਾਣੋ। ਹਰ ਰਿਕਾਰਡ ਵਿੱਚ ਰਾਗ ਅਤੇ ਰਚਨਾਕਾਰ ਹੈ; ਪੁਰਾਣੀਆਂ ਧੁਨਾਂ ਅਤੇ ਅੱਜ ਦੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ ਲਈ ਵੱਖਰੇ ਸਬੂਤ ਲੋੜੀਂਦੇ ਹਨ।'],
    dhunis:['Named Dhunis','ਨਾਮ ਵਾਲੀਆਂ ਧੁਨੀਆਂ'], dhuni:['Dhuni reference','ਧੁਨੀ ਦਾ ਹਵਾਲਾ'], scripturalVaars:['Scriptural Vaars','ਬਾਣੀ ਦੀਆਂ ਵਾਰਾਂ'], author:['Authorship','ਰਚਨਾਕਾਰ'], melodyNote:['The named heading is a reference for study. No surviving melody is authenticated by this entry.','ਇਹ ਨਾਮ-ਸਹਿਤ ਸਿਰਲੇਖ ਅਧਿਐਨ ਦਾ ਹਵਾਲਾ ਹੈ। ਇਹ ਰਿਕਾਰਡ ਕਿਸੇ ਮੌਜੂਦਾ ਧੁਨ ਦੀ ਪ੍ਰਮਾਣਿਕਤਾ ਦੀ ਪੁਸ਼ਟੀ ਨਹੀਂ ਕਰਦਾ।'],
    instrumentIntro:['Explore how each instrument produces sound and the traditions in which it is heard. Historical attribution is distinguished from instrument construction.','ਜਾਣੋ ਕਿ ਹਰ ਸਾਜ਼ ਵਿੱਚ ਆਵਾਜ਼ ਕਿਵੇਂ ਬਣਦੀ ਹੈ ਅਤੇ ਕਿਹੜੀਆਂ ਪਰੰਪਰਾਵਾਂ ਵਿੱਚ ਸੁਣੀ ਜਾਂਦੀ ਹੈ। ਇਤਿਹਾਸਕ ਦਾਅਵੇ ਅਤੇ ਸਾਜ਼ ਦੀ ਬਣਤਰ ਵੱਖਰੇ ਸਮਝਾਏ ਗਏ ਹਨ।'], sound:['How the sound is made','ਆਵਾਜ਼ ਕਿਵੇਂ ਬਣਦੀ ਹੈ'], family:['Instrument family','ਸਾਜ਼ ਦੀ ਕਿਸਮ'],
    listenIntro:['Open human performances and educational recordings at their original provider. The listening notes help you ask better questions about what you hear.','ਮਨੁੱਖੀ ਗਾਇਨ ਅਤੇ ਵਿਦਿਅਕ ਰਿਕਾਰਡਿੰਗਾਂ ਨੂੰ ਉਨ੍ਹਾਂ ਦੇ ਮੂਲ ਸਰੋਤ ਉੱਤੇ ਖੋਲ੍ਹੋ। ਸੁਣਨ ਦੇ ਨੋਟ ਇਹ ਸਮਝਣ ਵਿੱਚ ਮਦਦ ਕਰਦੇ ਹਨ ਕਿ ਕਿਸ ਵੱਲ ਧਿਆਨ ਦੇਣਾ ਹੈ।'],
    listenCaution:['Provider descriptions have been checked where recorded. The audio has not been auditioned or independently authenticated here. Historical poetry, instrumental demonstrations and Gurbani are identified separately.','ਜਿੱਥੇ ਦਰਜ ਹੈ, ਪ੍ਰਕਾਸ਼ਕ ਦੇ ਵੇਰਵੇ ਜਾਂਚੇ ਗਏ ਹਨ। ਆਡੀਓ ਇੱਥੇ ਸੁਣ ਕੇ ਜਾਂ ਸੁਤੰਤਰ ਸੰਗੀਤਕ ਸਮੀਖਿਆ ਨਾਲ ਪ੍ਰਮਾਣਿਤ ਨਹੀਂ ਕੀਤੀ ਗਈ। ਇਤਿਹਾਸਕ ਕਵਿਤਾ, ਸਾਜ਼ਾਂ ਦੀ ਪੇਸ਼ਕਾਰੀ ਅਤੇ ਗੁਰਬਾਣੀ ਵੱਖਰੀਆਂ ਦਰਸਾਈਆਂ ਹਨ।'],
    listenFor:['Listen for','ਸੁਣਦਿਆਂ ਧਿਆਨ ਦਿਓ'], provider:['Provider','ਪ੍ਰਕਾਸ਼ਕ'], performer:['Performer / presenter','ਗਾਇਕ / ਪੇਸ਼ਕਾਰ'], resource:['Resource type','ਸਰੋਤ ਦੀ ਕਿਸਮ'], openProvider:['Open at the provider','ਮੂਲ ਸਰੋਤ ਉੱਤੇ ਖੋਲ੍ਹੋ'], listingChecked:['Listing checked','ਵੇਰਵਾ ਜਾਂਚਿਆ'], audioPending:['Audio review pending','ਆਡੀਓ ਸਮੀਖਿਆ ਬਾਕੀ'], notAuditioned:['Audio not auditioned here','ਆਡੀਓ ਇੱਥੇ ਸੁਣ ਕੇ ਨਹੀਂ ਜਾਂਚੀ ਗਈ'], musicalPending:['Musical authentication pending','ਸੰਗੀਤਕ ਪੁਸ਼ਟੀ ਬਾਕੀ'], providerDescribed:['Metadata attributed to the provider','ਜਾਣਕਾਰੀ ਪ੍ਰਕਾਸ਼ਕ ਦੇ ਵੇਰਵੇ ਅਨੁਸਾਰ'], external:['External resource · opens in a new tab','ਬਾਹਰੀ ਸਰੋਤ · ਨਵੀਂ ਟੈਬ ਵਿੱਚ ਖੁੱਲ੍ਹਦਾ ਹੈ'],
    glossaryIntro:['Small distinctions help you read a heading and hear a performance more carefully. Follow each term into its related lessons.','ਸ਼ਬਦਾਂ ਦੇ ਛੋਟੇ ਫ਼ਰਕ ਸਿਰਲੇਖ ਪੜ੍ਹਨ ਅਤੇ ਗਾਇਨ ਸਮਝਣ ਵਿੱਚ ਮਦਦ ਕਰਦੇ ਹਨ। ਹਰ ਸ਼ਬਦ ਨਾਲ ਜੁੜੇ ਪਾਠ ਵੀ ਵੇਖੋ।'],
    timelineIntro:['Meet the people, institutions and changes through which Sikh musical traditions have been transmitted. Period summaries lead to fuller lessons and sources.','ਉਨ੍ਹਾਂ ਲੋਕਾਂ, ਸੰਸਥਾਵਾਂ ਅਤੇ ਬਦਲਾਵਾਂ ਨੂੰ ਜਾਣੋ ਜਿਨ੍ਹਾਂ ਰਾਹੀਂ ਸਿੱਖ ਸੰਗੀਤਕ ਪਰੰਪਰਾਵਾਂ ਅੱਗੇ ਚੱਲੀਆਂ। ਹਰ ਕਾਲ ਦਾ ਸੰਖੇਪ ਪਾਠਾਂ ਅਤੇ ਸਰੋਤਾਂ ਨਾਲ ਜੋੜਿਆ ਹੈ।'],
    journeyIntro:['Follow a connected sequence of lessons and listening. You can leave and return at any point; there are no scores or completion targets.','ਜੁੜੇ ਪਾਠਾਂ ਅਤੇ ਸੁਣਨ ਦੀ ਲੜੀ ਅਨੁਸਾਰ ਚੱਲੋ। ਕਿਸੇ ਵੀ ਥਾਂ ਰੁਕ ਕੇ ਮੁੜ ਆ ਸਕਦੇ ਹੋ; ਕੋਈ ਅੰਕ ਜਾਂ ਲਾਜ਼ਮੀ ਟੀਚੇ ਨਹੀਂ ਹਨ।'],
    sourcesIntro:['Every entry keeps its sources close to the teaching. A catalog record, a source check and a qualified musical review answer different questions.','ਹਰ ਪਾਠ ਨਾਲ ਉਸ ਦੇ ਸਰੋਤ ਹਨ। ਸੰਗ੍ਰਹਿ ਦਾ ਰਿਕਾਰਡ, ਸਰੋਤ ਦੀ ਜਾਂਚ ਅਤੇ ਯੋਗ ਸੰਗੀਤਕ ਸਮੀਖਿਆ ਵੱਖਰੇ ਸਵਾਲਾਂ ਦੇ ਜਵਾਬ ਦਿੰਦੇ ਹਨ।'],
    currentScope:['What is available in this draft','ਇਸ ਖਰੜੇ ਵਿੱਚ ਕੀ ਹੈ'], lessonCount:['three-depth lesson drafts','ਤਿੰਨ ਪੱਧਰਾਂ ਵਾਲੇ ਪਾਠ-ਖਰੜੇ'], raagCount:['Raag introductions','ਰਾਗਾਂ ਦੀ ਜਾਣ-ਪਛਾਣ'], listeningCount:['external listening resources','ਬਾਹਰੀ ਸੁਣਨ-ਸਰੋਤ'], remaining:['Still being developed','ਹਾਲੇ ਤਿਆਰ ਹੋ ਰਿਹਾ ਹੈ'], planned:['Planned','ਯੋਜਨਾ ਵਿੱਚ'], reviewPending:['Review pending','ਸਮੀਖਿਆ ਬਾਕੀ'], readScripture:['Read in the Gurbani library','ਗੁਰਬਾਣੀ ਲਾਇਬ੍ਰੇਰੀ ਵਿੱਚ ਪੜ੍ਹੋ'],
    missingTitle:['This entry could not be found','ਇਹ ਪਾਠ ਨਹੀਂ ਮਿਲਿਆ'], missingText:['The link may refer to a different draft. Choose a collection below to continue.','ਲਿੰਕ ਕਿਸੇ ਹੋਰ ਖਰੜੇ ਦਾ ਹੋ ਸਕਦਾ ਹੈ। ਅੱਗੇ ਜਾਣ ਲਈ ਹੇਠੋਂ ਸੰਗ੍ਰਹਿ ਚੁਣੋ।'], unknownView:['That view is not available. The library overview is shown below.','ਇਹ ਭਾਗ ਨਹੀਂ ਮਿਲਿਆ। ਹੇਠਾਂ ਲਾਇਬ੍ਰੇਰੀ ਦੀ ਜਾਣ-ਪਛਾਣ ਹੈ।'],
    footer:['A family learning library · no ads, accounts, streaks or scores.','ਪਰਿਵਾਰ ਲਈ ਸਿੱਖਣ ਦੀ ਲਾਇਬ੍ਰੇਰੀ · ਕੋਈ ਇਸ਼ਤਿਹਾਰ, ਖਾਤੇ, ਲੜੀਆਂ ਜਾਂ ਅੰਕ ਨਹੀਂ।'], footerDraft:['Educational drafts with sources. Human performances stay at their original providers.','ਸਰੋਤ-ਸਹਿਤ ਵਿਦਿਅਕ ਖਰੜੇ। ਮਨੁੱਖੀ ਗਾਇਨ ਆਪਣੇ ਮੂਲ ਪ੍ਰਕਾਸ਼ਕਾਂ ਕੋਲ ਹੈ।'],
    loadError:['The teaching library could not be opened.','ਪਾਠਾਂ ਦੀ ਲਾਇਬ੍ਰੇਰੀ ਨਹੀਂ ਖੁੱਲ੍ਹ ਸਕੀ।'], loadErrorText:['The local content may be unavailable or incomplete. No partial teaching has been displayed. Reload this page, or return to the main library.','ਸਥਾਨਕ ਸਮੱਗਰੀ ਉਪਲਬਧ ਨਹੀਂ ਜਾਂ ਅਧੂਰੀ ਹੋ ਸਕਦੀ ਹੈ। ਅਧੂਰਾ ਪਾਠ ਨਹੀਂ ਦਿਖਾਇਆ ਗਿਆ। ਪੰਨਾ ਮੁੜ ਖੋਲ੍ਹੋ ਜਾਂ ਮੁੱਖ ਲਾਇਬ੍ਰੇਰੀ ਵੱਲ ਜਾਓ।'], reload:['Reload page','ਪੰਨਾ ਮੁੜ ਖੋਲ੍ਹੋ']
  };
  const categoryNames = {
    scripture:['Understand Gurbani','ਬਾਣੀ ਨੂੰ ਸਮਝੋ'], raag:['Raag Academy','ਰਾਗ ਅਧਿਐਨ'], traditions:['Living Traditions','ਜੀਵੰਤ ਪਰੰਪਰਾਵਾਂ'], instruments:['Instruments','ਸਾਜ਼'], listening:['Listening Archive','ਸੁਣਨ ਦਾ ਸੰਗ੍ਰਹਿ'], spirituality:['Sound & Spirituality','ਨਾਦ ਅਤੇ ਅਧਿਆਤਮ'],
    history:['Musical history','ਸੰਗੀਤਕ ਇਤਿਹਾਸ'], poetry:['Poetry & form','ਕਾਵਿ ਅਤੇ ਰੂਪ'], rhythm:['Rhythm & Taal','ਲਯ ਅਤੇ ਤਾਲ'], foundations:['Foundations','ਮੁੱਢਲੀ ਜਾਣਕਾਰੀ'], preservation:['Preservation','ਸੰਭਾਲ'], 'shabad-kirtan':['Shabad Kirtan','ਸ਼ਬਦ ਕੀਰਤਨ'], dhadi:['Dhadi','ਢਾਡੀ'], kavishari:['Kavishari','ਕਵੀਸ਼ਰੀ'], rababi:['Rababi heritage','ਰਬਾਬੀ ਵਿਰਸਾ'], partaal:['Partaal','ਪੜਤਾਲ'], 'puratan-reet':['Puratan Reet','ਪੁਰਾਤਨ ਰੀਤ'], 'instrument-demo':['Instrument demonstration','ਸਾਜ਼ ਦੀ ਪੇਸ਼ਕਾਰੀ'], women:['Women in Kirtan','ਕੀਰਤਨ ਵਿੱਚ ਇਸਤਰੀਆਂ'],
    'Asa Di Vaar':['Asa Di Vaar','ਆਸਾ ਦੀ ਵਾਰ'], 'Congregational Kirtan and tape archives':['Congregational Kirtan and tape archives','ਸੰਗਤੀ ਕੀਰਤਨ ਅਤੇ ਟੇਪਾਂ ਦਾ ਸੰਗ੍ਰਹਿ'], 'Dhadd and Sarangi demonstration':['Dhadd and Sarangi demonstration','ਢੱਡ ਅਤੇ ਸਾਰੰਗੀ ਦੀ ਪੇਸ਼ਕਾਰੀ'], 'Dhadi':['Dhadi','ਢਾਡੀ'], 'Dhadi and historical poetry':['Dhadi and historical poetry','ਢਾਡੀ ਅਤੇ ਇਤਿਹਾਸਕ ਕਵਿਤਾ'], 'Dhadi and source distinctions':['Dhadi and source distinctions','ਢਾਡੀ ਅਤੇ ਸਰੋਤਾਂ ਦੇ ਫ਼ਰਕ'], 'Inherited repertoire and Dhrupad':['Inherited repertoire and Dhrupad','ਵਿਰਾਸਤੀ ਰੀਤਾਂ ਅਤੇ ਧ੍ਰੁਪਦ'], 'Inherited repertoire and discussion':['Inherited repertoire and discussion','ਵਿਰਾਸਤੀ ਰੀਤਾਂ ਅਤੇ ਵਿਚਾਰ'], 'Institutional Raag and Partaal programme':['Institutional Raag and Partaal programme','ਸੰਸਥਾ ਦਾ ਰਾਗ ਅਤੇ ਪੜਤਾਲ ਸਮਾਗਮ'], 'Instrumental Raag introduction':['Instrumental Raag introduction','ਸਾਜ਼ਾਂ ਨਾਲ ਰਾਗਾਂ ਦੀ ਜਾਣ-ਪਛਾਣ'], 'Kavishari and historical poetry':['Kavishari and historical poetry','ਕਵੀਸ਼ਰੀ ਅਤੇ ਇਤਿਹਾਸਕ ਕਵਿਤਾ'], 'Named Raag Kirtan':['Named Raag Kirtan','ਰਾਗ ਦੇ ਨਾਮ ਨਾਲ ਦਰਜ ਕੀਰਤਨ'], 'Partaal':['Partaal','ਪੜਤਾਲ'], 'Percussion demonstration':['Percussion demonstration','ਤਾਲ-ਸਾਜ਼ ਦੀ ਪੇਸ਼ਕਾਰੀ'], 'Raag Kirtan collection':['Raag Kirtan collection','ਰਾਗ ਕੀਰਤਨ ਸੰਗ੍ਰਹਿ'], 'Rababi performers':['Rababi performers','ਰਬਾਬੀ ਗਾਇਕ'], 'Recorded heritage and archive literacy':['Recorded heritage and archive literacy','ਰਿਕਾਰਡ ਕੀਤਾ ਵਿਰਸਾ ਅਤੇ ਸੰਗ੍ਰਹਿ ਦੀ ਸਮਝ'], 'Scholarly listening and Harmonium history':['Scholarly listening and Harmonium history','ਵਿਦਵਾਨਾਂ ਨਾਲ ਸੁਣਨਾ ਅਤੇ ਹਰਮੋਨੀਅਮ ਦਾ ਇਤਿਹਾਸ'], 'String instrument teaching':['String instrument teaching','ਤੰਤੀ ਸਾਜ਼ਾਂ ਦੀ ਸਿੱਖਿਆ'], 'Women and string accompaniment':['Women and string accompaniment','ਇਸਤਰੀ ਗਾਇਕ ਅਤੇ ਤੰਤੀ ਸਾਜ਼'], 'Women in Kirtan':['Women in Kirtan','ਕੀਰਤਨ ਵਿੱਚ ਇਸਤਰੀਆਂ']
  };
  const areaDescriptions = [
    ['Read the structure, headings, language and poetic forms of Gurbani.','ਬਾਣੀ ਦੀ ਬਣਤਰ, ਸਿਰਲੇਖ, ਭਾਸ਼ਾ ਅਤੇ ਕਾਵਿ-ਰੂਪ ਸਮਝੋ।'],
    ['Find the principal Raags, then explore melody, rhythm and inherited Reets.','ਮੁੱਖ ਰਾਗ, ਸੁਰਾਂ ਦੀ ਚਾਲ, ਤਾਲ ਅਤੇ ਪੁਰਾਤਨ ਰੀਤਾਂ ਜਾਣੋ।'],
    ['Meet Dhadi, Kavishari, Rababi and congregational traditions.','ਢਾਡੀ, ਕਵੀਸ਼ਰੀ, ਰਬਾਬੀ ਅਤੇ ਸੰਗਤੀ ਪਰੰਪਰਾਵਾਂ ਜਾਣੋ।'],
    ['Discover the voices of strings, bows, drums and the drone.','ਤਾਰਾਂ, ਗਜ਼, ਢੋਲ ਅਤੇ ਨਿਰੰਤਰ ਸੁਰ ਵਾਲੇ ਸਾਜ਼ ਜਾਣੋ।'],
    ['Hear human performances with a clear source and a listening question.','ਸਰੋਤ ਅਤੇ ਸੁਣਨ ਦੇ ਸਵਾਲ ਨਾਲ ਮਨੁੱਖੀ ਪੇਸ਼ਕਾਰੀਆਂ ਸੁਣੋ।'],
    ['Study Shabad, listening, Ras, Naad and Anhad in context.','ਸ਼ਬਦ, ਸੁਣਨਾ, ਰਸ, ਨਾਦ ਅਤੇ ਅਨਹਦ ਨੂੰ ਸੰਦਰਭ ਵਿੱਚ ਪੜ੍ਹੋ।']
  ];
  function tr(key) { const s = strings[key]; return s ? s[state?.lang === 'pa' ? 1 : 0] : key; }
  function bilingual(value) { if (typeof value === 'string') return value; if (!value) return ''; return value[state.lang] || value.en || value.pa || ''; }
  function categoryLabel(value) { return categoryNames[value]?.[state.lang === 'pa' ? 1 : 0] || String(value || '').replace(/[-_]/g,' '); }
  function el(tag, text, className) { const node = document.createElement(tag); if (text !== undefined && text !== null) node.textContent = String(text); if (className) node.className = className; return node; }
  function translated(tag, value, className) { const node = el(tag, bilingual(value), className); if (value && typeof value === 'object') node.lang = state.lang; return node; }
  function paragraph(value, className) { return translated('p', value, className); }
  function append(parent, ...children) { children.filter(Boolean).forEach(c => parent.append(c)); return parent; }
  function savePrefs() { try { localStorage.setItem(PREF_KEY, JSON.stringify(prefs)); } catch (_) {} }
  function readRoute() {
    const p = new URL(location.href).searchParams;
    invalidView = p.has('view') && !VIEWS.has(p.get('view'));
    return {view:VIEWS.has(p.get('view')) ? p.get('view') : 'explore',id:p.get('id') || '',lang:p.get('lang') === 'pa' ? 'pa' : p.get('lang') === 'en' ? 'en' : prefs.lang === 'pa' ? 'pa' : 'en',level:LEVELS.includes(p.get('level')) ? p.get('level') : 'simple',q:(p.get('q') || '').slice(0,200),category:(p.get('category') || '').slice(0,100)};
  }
  function routeURL(values = {}) {
    const next = {...state, q:'', category:'', id:'', ...values};
    const p = new URLSearchParams({view:next.view,lang:next.lang,level:next.level});
    if (next.id) p.set('id',next.id); if (next.q) p.set('q',next.q); if (next.category) p.set('category',next.category);
    return `${location.pathname}?${p}`;
  }
  function routeLink(text, values, className) { const a = el('a',text,className); a.href = routeURL(values); a.dataset.route = 'true'; return a; }
  function navigate(values, {replace = false, focus = true} = {}) {
    const url = routeURL(values); history[replace ? 'replaceState' : 'pushState']({},'',url); state = readRoute(); render(); if (focus) { main.focus({preventScroll:true}); window.scrollTo({top:0,behavior:'instant'}); }
  }
  function safeURL(value) {
    if (typeof value !== 'string') return null;
    try { const u = new URL(value); if (u.protocol !== 'https:' || u.username || u.password) return null; return u.href; } catch (_) { return null; }
  }
  function externalLink(text, url, className = 'external-link') {
    const safe = safeURL(url); if (!safe) return el('span',text,className);
    const a = el('a',text,className); a.href = safe; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.append(el('span',` — ${tr('external')}`,'sr-only')); return a;
  }
  function safeReaderURL(value) {
    if (typeof value !== 'string' || !value.startsWith('../') || value.startsWith('..//') || value.includes('\\')) return null;
    try { const u = new URL(value,location.href); const paths = ['../full-japji.html','../sukhmani.html','../nitnem/index.html'].map(path=>new URL(path,location.href).pathname); if (u.origin !== location.origin || !paths.includes(u.pathname) || u.username || u.password) return null; return u.pathname + u.search + u.hash; } catch (_) { return null; }
  }
  function scriptureLinks(items = []) {
    const valid = items.filter(item=>safeReaderURL(item.url)); if (!valid.length) return null;
    const section=el('section',null,'article-block');section.append(subheading(tr('readScripture')));const ul=el('ul');
    valid.forEach(item=>{const link=el('a',bilingual(item.label));link.href=safeReaderURL(item.url);ul.append(append(el('li'),link));});section.append(ul);return section;
  }
  function roadmap() {
    if (!Array.isArray(library.roadmap) || !library.roadmap.length) return null;
    const wrap=el('section',null,'section roadmap');wrap.append(subheading(tr('remaining')));
    library.roadmap.forEach(item=>{const details=el('details');const summary=el('summary');summary.append(document.createTextNode(bilingual(item.title)),el('span',item.status==='planned'?tr('planned'):tr('reviewPending'),'pill'));details.append(summary);if(item.description)details.append(paragraph(item.description));wrap.append(details);});return wrap;
  }
  function subheading(title) { return el('h2',title); }
  function alternateTitle(title) { if (!title || typeof title === 'string') return null; const lang = state.lang === 'en' ? 'pa' : 'en'; const span = el('span',title[lang],'secondary-title'); span.lang = lang; return span; }
  function heading(title, intro, kicker) { const wrap = el('header',null,'page-heading'); if (kicker) wrap.append(el('p',kicker,'eyebrow')); wrap.append(translated('h1',title)); if (intro) wrap.append(paragraph(intro,'intro')); return wrap; }
  function reviewDetails() { return append(el('details',null,'review-details'),el('summary',tr('review')),el('p',tr('reviewText'))); }
  function sourceList(ids = [], {open = false} = {}) {
    const sources = [...new Set(ids)].map(id=>maps.sources.get(id)).filter(Boolean); if (!sources.length) return null;
    const section = el('section',null,'sources-box'); const details = el('details'); details.open = open;
    details.append(el('summary',`${tr('sourceTitle')} (${sources.length})`)); const ol = el('ol',null,'source-list');
    for (const source of sources) { const item = el('li'); const a = externalLink(source.title,source.url,'source-link'); a.lang = 'en'; item.append(a); item.append(el('small',[source.publisher,source.kind].filter(Boolean).join(' · '))); ol.append(item); }
    details.append(ol); section.append(details); return section;
  }
  function lessonLinkList(ids = [], title = tr('related')) {
    const entries = ids.map(id=>maps.lessons.get(id)).filter(Boolean); if (!entries.length) return null;
    const wrap = el('section',null,'article-block'); wrap.append(subheading(title)); const ul = el('ul');
    for (const item of entries) { const li = el('li'); li.append(routeLink(bilingual(item.title),{view:'lesson',id:item.id})); ul.append(li); } wrap.append(ul); return wrap;
  }
  function listeningLinks(ids = []) {
    const entries = ids.map(id=>maps.listening.get(id)).filter(Boolean); if (!entries.length) return null;
    const section = el('section',null,'section'); section.append(subheading(tr('listenNext'))); const grid = el('div',null,'recording-grid'); entries.forEach(item=>grid.append(recordingCard(item))); section.append(grid); return section;
  }
  function aside(lessonIds = []) {
    const panel = el('aside',null,'reading-aside'); panel.append(el('h2',tr('related'))); const ul = el('ul');
    for (const id of lessonIds) { const item = maps.lessons.get(id); if (item) ul.append(append(el('li'),routeLink(bilingual(item.title),{view:'lesson',id:item.id}))); }
    [['glossary','glossary'],['timeline','timeline'],['sources','sources']].forEach(([view,label])=>ul.append(append(el('li'),routeLink(tr(label),{view}))));
    panel.append(ul,el('p',tr('reviewText'),'aside-note')); return panel;
  }
  function breadcrumbs(label,view) { return routeLink(`← ${tr('back')} ${label}`,{view},'crumb'); }
  function titleString(value) { return bilingual(value); }
  function normalize(value) { return String(value).normalize('NFKC').toLocaleLowerCase().trim(); }
  function matches(item) { return !state.q || normalize(JSON.stringify(item)).includes(normalize(state.q)); }
  function emptyState() { const wrap = el('div',null,'empty-state'); append(wrap,el('h2',tr('noResults')),el('p',tr('noResultsText'))); const button = el('button',tr('reset')); button.type = 'button'; button.addEventListener('click',()=>navigate({view:state.view,category:'',q:''},{replace:true,focus:false})); wrap.append(button); return wrap; }
  function toolbar(items, renderResults, {categories = false} = {}) {
    const wrap = el('form',null,'toolbar'); wrap.setAttribute('role','search'); wrap.addEventListener('submit',e=>e.preventDefault());
    const field = el('div',null,'search-field'); const label = el('label',tr('search')); label.htmlFor = 'search'; const row = el('div',null,'search-wrap'); const input = el('input'); input.id = 'search'; input.type = 'search'; input.maxLength = 200; input.placeholder = tr('searchHint'); input.value = state.q; input.autocomplete = 'off'; const clear = el('button',tr('clear')); clear.type = 'button';
    function update() { history.replaceState({},'',routeURL({...state})); renderResults(); }
    input.addEventListener('input',()=>{state.q = input.value;update();}); clear.addEventListener('click',()=>{state.q='';input.value='';update();input.focus();});
    append(row,input,clear); append(field,label,row); wrap.append(field);
    if (categories) { const filter = el('div',null,'filter-field'); const lab = el('label',tr('topic')); lab.htmlFor = 'category-filter'; const select = el('select'); select.id='category-filter'; const all = el('option',tr('all')); all.value=''; select.append(all); const values=[...new Set(items.map(x=>x.category).filter(Boolean))]; values.forEach(cat=>{const op=el('option',categoryLabel(cat));op.value=cat;select.append(op);}); select.value=state.category; if (!values.includes(state.category)) state.category=''; select.addEventListener('change',()=>{state.category=select.value;update();}); append(filter,lab,select);wrap.append(filter); }
    return wrap;
  }
  function collection(items, card, gridClass, {categories = false} = {}) {
    const wrapper = el('section'); const results = el('div'); results.id='results'; const count = el('p',null,'result-count');count.setAttribute('role','status');count.setAttribute('aria-live','polite'); const grid=el('div',null,gridClass);
    function update(){const filtered=items.filter(item=>matches(item)&&(!state.category||item.category===state.category));count.textContent=state.lang==='pa'?`${filtered.length} ਨਤੀਜੇ · ਕੁੱਲ ${items.length}`:`${filtered.length} ${filtered.length===1?'entry':'entries'} · ${items.length} in this collection`;grid.replaceChildren(); if(filtered.length)filtered.forEach(item=>grid.append(card(item)));else grid.append(emptyState());}
    wrapper.append(toolbar(items,update,{categories}));append(results,count,grid);wrapper.append(results);update();return wrapper;
  }
  function lessonCard(item) {
    const article=el('article',null,'entry-card');append(article,el('p',categoryLabel(item.category),'card-kicker'),append(el('h3'),routeLink(bilingual(item.title),{view:'lesson',id:item.id})),paragraph(item.summary));
    const end=el('div',null,'card-end');append(end,routeLink(`${tr('read')} →`,{view:'lesson',id:item.id}),el('span',tr('draft'),'pill'));article.append(end);return article;
  }
  function recordingCard(item) {
    const article=el('article',null,'entry-card');const title=el('h3');const link=routeLink(item.title,{view:'listening',id:item.id});link.lang='en';title.append(link);
    append(article,el('p',categoryLabel(item.category)||item.kind,'card-kicker'),title,el('p',item.performer,'byline'),paragraph(item.description));
    const end=el('div',null,'card-end');append(end,routeLink(`${tr('open')} →`,{view:'listening',id:item.id}),el('span',tr('audioPending'),'pill'));article.append(end);return article;
  }
  function raagCard(item) {
    const card=routeLink('',{view:'raag',id:item.id},'raag-card');const meta=el('div',null,'raag-meta');append(meta,el('span',String(item.sequence).padStart(2,'0')),el('span',`${tr('ang')} ${item.startAng}–${item.endAng}`)); const h=translated('h3',item.title);append(card,meta,h,alternateTitle(item.title),paragraph(item.summary,'summary'));return card;
  }
  function instrumentCard(item) { const article=el('article',null,'entry-card');append(article,paragraph(item.family,'card-kicker'),append(el('h3'),routeLink(bilingual(item.title),{view:'instrument',id:item.id})),alternateTitle(item.title),paragraph(item.summary));article.append(routeLink(`${tr('open')} →`,{view:'instrument',id:item.id},'text-link'));return article; }
  function journeyCard(item) { const article=el('article',null,'entry-card');append(article,append(el('h3'),routeLink(bilingual(item.title),{view:'journey',id:item.id})),paragraph(item.summary));article.append(routeLink(`${tr('open')} →`,{view:'journey',id:item.id},'text-link'));return article; }
  function explore() {
    const hero=el('section',null,'hero');const copy=el('div');append(copy,el('p',tr('heroEyebrow'),'eyebrow'),el('h1',tr('heroTitle')),el('p',bilingual(library.meta.introduction)||tr('sectionIntro'),'intro'));
    const actions=el('div',null,'hero-actions');if(library.lessons[0])actions.append(routeLink(`${tr('start')} →`,{view:'lesson',id:library.lessons[0].id},'primary-link'));actions.append(routeLink(tr('listen'),{view:'listen'},'text-link'));copy.append(actions);
    const art=append(el('div',null,'sound-rings'),el('span'));art.setAttribute('aria-hidden','true');append(hero,copy,art);main.append(hero);
    const section=el('section',null,'section');section.append(subheading(tr('sixAreas')));const grid=el('div',null,'area-grid');
    [['scripture','lessons','scripture'],['raag','raags',''],['traditions','lessons','traditions'],['instruments','instruments',''],['listening','listen',''],['spirituality','lessons','spirituality']].forEach(([key,view,category],i)=>{const card=routeLink('',{view,category},'area-card');append(card,el('span',`0${i+1}`,'area-number'),el('h3',categoryLabel(key)),el('p',areaDescriptions[i][state.lang==='pa'?1:0]),el('span','↗','arrow'));grid.append(card);});section.append(grid);main.append(section);
    if(library.journeys.length){const journeys=el('section',null,'section');append(journeys,append(el('div',null,'section-heading'),subheading(tr('journeys')),routeLink(tr('viewAll'),{view:'journeys'})));const journeyGrid=el('div',null,'journey-grid');library.journeys.slice(0,4).forEach(item=>journeyGrid.append(journeyCard(item)));journeys.append(journeyGrid);main.append(journeys);}
    const links=el('div',null,'subnav');[['lessons','browse'],['glossary','glossary'],['timeline','timeline'],['vaars','vaars']].forEach(([view,key])=>links.append(routeLink(tr(key),{view})));main.append(links,append(el('div',null,'quiet-note'),el('p',tr('reviewText'))));const remaining=roadmap();if(remaining)main.append(remaining);
  }
  function lessonsView(){main.append(heading({en:'Learning the music of Gurbani',pa:'ਗੁਰਬਾਣੀ ਦੇ ਸੰਗੀਤ ਦਾ ਅਧਿਐਨ'},{en:strings.listIntro[0],pa:strings.listIntro[1]},tr('lessons')),collection(library.lessons,lessonCard,'lesson-grid',{categories:true}));}
  function depthControls(){const box=el('fieldset',null,'depth-controls');box.id='depth-controls';box.append(el('legend',tr('depth'),'sr-only'));LEVELS.forEach(level=>{const button=el('button',tr(level));button.type='button';button.dataset.level=level;button.setAttribute('aria-pressed',String(state.level===level));button.addEventListener('click',()=>{const oldScroll=window.scrollY;navigate({...state,level},{focus:false});document.querySelector(`[data-level="${level}"]`)?.focus({preventScroll:true});window.scrollTo({top:oldScroll,behavior:'instant'});});box.append(button);});return box;}
  function lessonView(item){
    main.append(breadcrumbs(tr('lessons'),'lessons'));const layout=el('div',null,'reading-layout');const article=el('article',null,'reading-main');article.append(heading(item.title,item.summary,categoryLabel(item.category)),depthControls());
    const body=el('div',null,'lesson-body');body.id='lesson-body';body.lang=state.lang;item.levels[state.level][state.lang].forEach(p=>body.append(el('p',p)));article.append(body);
    const questions=item.questions?.[state.lang]||[];if(questions.length){const box=el('section',null,'reflect-box');box.append(subheading(tr('reflect')));const ol=el('ol');questions.forEach(q=>ol.append(el('li',q)));box.append(ol);article.append(box);}
    article.append(...[scriptureLinks(item.scriptureLinks),sourceList(item.sourceIds,{open:true}),reviewDetails(),listeningLinks(item.listeningIds)].filter(Boolean));append(layout,article,aside(item.relatedIds));main.append(layout);
  }
  function raagsView(){main.append(heading({en:'The principal Raags',pa:'ਪ੍ਰਮੁੱਖ ਰਾਗ'},{en:strings.raagIntro[0],pa:strings.raagIntro[1]},tr('raags')),collection(library.raags,raagCard,'raag-grid'),append(el('div',null,'quiet-note'),el('p',tr('raagNote'))));}
  function factList(pairs){const list=el('dl',null,'fact-list');pairs.filter(([,v])=>v!==undefined&&v!==null&&v!=='').forEach(([label,value])=>append(list,append(el('div'),el('dt',label),el('dd',value))));return list;}
  function articleBlock(title,text){return append(el('section',null,'article-block'),subheading(title),paragraph(text));}
  function raagView(item){main.append(breadcrumbs(tr('raags'),'raags'));const layout=el('div',null,'reading-layout');const article=el('article',null,'reading-main');append(article,heading(item.title,item.summary,tr('orientation')),alternateTitle(item.title),factList([[tr('order'),item.sequence],[tr('sectionSpan'),`${tr('ang')} ${item.startAng}–${item.endAng}`],[tr('aliases'),item.aliases.join(' · ')]]),articleBlock(tr('context'),item.context),articleBlock(tr('learningFocus'),item.learn),append(el('div',null,'quiet-note'),el('p',tr('raagNote'))),scriptureLinks(item.scriptureLinks),sourceList(item.sourceIds,{open:true}),listeningLinks(item.listeningIds),lessonLinkList(item.lessonIds));append(layout,article,aside(item.lessonIds));main.append(layout);}
  function vaarCard(item){const li=el('li');const card=el('article',null,'vaar-card');append(card,translated('h3',item.title),paragraph(item.author),el('p',`${tr('ang')} ${item.ang}`));const raag=maps.raags.get(item.raagId);if(raag)card.append(routeLink(bilingual(raag.title),{view:'raag',id:raag.id}));const dhuni=maps.dhunis.get(item.dhuniId);if(dhuni){card.append(el('br'));card.append(routeLink(`${tr('dhuni')}: ${bilingual(dhuni.title)} →`,{view:'dhuni',id:dhuni.id}));}const sources=sourceList(item.sourceIds);if(sources)card.append(sources);li.append(card);return li;}
  function vaarsView(){main.append(heading({en:'Vaar & Dhuni',pa:'ਵਾਰ ਅਤੇ ਧੁਨੀ'},{en:strings.vaarIntro[0],pa:strings.vaarIntro[1]}));const sub=el('div',null,'subnav');const jump=el('a',tr('dhunis'));jump.href='#dhuni-references';sub.append(jump,routeLink(tr('lessons'),{view:'lessons',q:'vaar'}));main.append(sub);
    const list=el('ol',null,'vaars-list');library.vaars.forEach(item=>list.append(vaarCard(item)));main.append(list);const section=el('section',null,'section');section.id='dhuni-references';section.append(subheading(tr('dhunis')));const grid=el('div',null,'lesson-grid');library.dhunis.forEach(item=>{const card=el('article',null,'entry-card');append(card,el('p',`${tr('ang')} ${item.ang}`,'card-kicker'),append(el('h3'),routeLink(bilingual(item.title),{view:'dhuni',id:item.id})),paragraph(item.explanation),routeLink(`${tr('open')} →`,{view:'dhuni',id:item.id},'text-link'));grid.append(card);});section.append(grid);main.append(section);}
  function dhuniView(item){main.append(breadcrumbs(tr('vaars'),'vaars'),heading(item.title,item.explanation,tr('dhuni')),append(el('div',null,'quiet-note'),el('p',tr('melodyNote'))));const vaar=maps.vaars.get(item.vaarId);if(vaar)main.append(factList([[tr('scripturalVaars'),bilingual(vaar.title)],[tr('author'),bilingual(vaar.author)],[tr('ang'),item.ang]]));const sources=sourceList(item.sourceIds,{open:true});if(sources)main.append(sources);}
  function instrumentsView(){main.append(heading({en:'The sound of the instruments',pa:'ਸਾਜ਼ਾਂ ਦੀ ਆਵਾਜ਼'},{en:strings.instrumentIntro[0],pa:strings.instrumentIntro[1]},tr('instruments')),collection(library.instruments,instrumentCard,'instrument-grid'));}
  function instrumentView(item){main.append(breadcrumbs(tr('instruments'),'instruments'));const layout=el('div',null,'reading-layout');const article=el('article',null,'reading-main');append(article,heading(item.title,item.summary,bilingual(item.family)),alternateTitle(item.title),articleBlock(tr('sound'),item.sound),articleBlock(tr('context'),item.context),sourceList(item.sourceIds,{open:true}),listeningLinks(item.listeningIds));append(layout,article,aside());main.append(layout);}
  function listenView(){main.append(heading({en:'Listen with understanding',pa:'ਸਮਝ ਨਾਲ ਸੁਣੋ'},{en:strings.listenIntro[0],pa:strings.listenIntro[1]},tr('listen')),append(el('div',null,'quiet-note'),el('p',tr('listenCaution'))),collection(library.listening,recordingCard,'recording-grid',{categories:true}));}
  function listeningView(item){
    main.append(breadcrumbs(tr('listen'),'listen'));const header=heading(item.title,null,categoryLabel(item.category));header.querySelector('h1').lang='en';main.append(header);const box=el('article',null,'listening-callout');append(box,el('p',item.performer,'byline'),paragraph(item.description),factList([[tr('provider'),item.publisher],[tr('resource'),item.kind],[tr('listingChecked'),item.evidence.listingChecked]]));
    const prompt=el('section',null,'listening-prompt');append(prompt,el('h3',tr('listenFor')),paragraph(item.listenFor));box.append(prompt,externalLink(tr('openProvider'),item.url),el('p',tr('external'),'provider-label'));
    append(box,el('p',`${tr('providerDescribed')}. ${tr('notAuditioned')}. ${tr('musicalPending')}.`,'provider-label'));if(item.evidence.note){const p=el('p',item.evidence.note,'metadata-note');p.lang='en';box.append(p);}const sources=sourceList(item.sourceIds,{open:true});if(sources)box.append(sources);main.append(box);
    const raags=(item.raagIds||[]).map(id=>maps.raags.get(id)).filter(Boolean);if(raags.length){const section=el('section',null,'section');section.append(subheading(tr('raags')));const grid=el('div',null,'raag-grid');raags.forEach(r=>grid.append(raagCard(r)));section.append(grid);main.append(section);}
  }
  function glossaryView(){main.append(heading({en:strings.glossary[0],pa:strings.glossary[1]},{en:strings.glossaryIntro[0],pa:strings.glossaryIntro[1]}),collection(library.glossary,item=>{const term=el('article',null,'term');term.id=item.id;append(term,translated('h2',item.title),alternateTitle(item.title),paragraph(item.definition));const related=el('div',null,'inline-links');(item.lessonIds||[]).forEach((id,i)=>{const lesson=maps.lessons.get(id);if(lesson){if(i)related.append(document.createTextNode(' · '));related.append(routeLink(bilingual(lesson.title),{view:'lesson',id}));}});term.append(related);const sources=sourceList(item.sourceIds);if(sources)term.append(sources);return term;},'glossary-list'));}
  function timelineView(){main.append(heading({en:strings.timeline[0],pa:strings.timeline[1]},{en:strings.timelineIntro[0],pa:strings.timelineIntro[1]}));const list=el('ol',null,'timeline-list');library.timeline.forEach(item=>{const li=el('li');append(li,el('p',item.period,'period'),translated('h3',item.title),paragraph(item.description),lessonLinkList(item.lessonIds),sourceList(item.sourceIds));list.append(li);});main.append(list);}
  function journeysView(){main.append(heading({en:strings.journeys[0],pa:strings.journeys[1]},{en:strings.journeyIntro[0],pa:strings.journeyIntro[1]}),collection(library.journeys,journeyCard,'journey-grid'));}
  function journeyView(item){main.append(breadcrumbs(tr('journeys'),'journeys'),heading(item.title,item.summary));const ol=el('ol',null,'journey-steps');(item.lessonIds||[]).forEach(id=>{const lesson=maps.lessons.get(id);if(!lesson)return;const li=el('li');const inner=el('div');append(inner,append(el('h3'),routeLink(bilingual(lesson.title),{view:'lesson',id})),paragraph(lesson.summary));li.append(inner);ol.append(li);});main.append(ol);const listening=listeningLinks(item.listeningIds);if(listening)main.append(listening);}
  function sourcesView(){main.append(heading({en:strings.sources[0],pa:strings.sources[1]},{en:strings.sourcesIntro[0],pa:strings.sourcesIntro[1]}));const scope=el('section',null,'section');scope.append(subheading(tr('currentScope')));const counts=el('div',null,'count-row');[[library.lessons.length,'lessonCount'],[library.raags.length,'raagCount'],[library.listening.length,'listeningCount']].forEach(([n,k])=>counts.append(append(el('span'),el('strong',n),document.createTextNode(tr(k)))));scope.append(counts,el('p',tr('reviewText'),'review-note'),el('p',tr('listenCaution'),'review-note'));main.append(scope);
    const list=el('ul',null,'sources-directory');library.sources.forEach(source=>{const item=el('li',null,'source-entry');const h=el('h2',source.title);h.lang='en';append(item,h,el('p',[source.publisher,source.kind].filter(Boolean).join(' · ')),externalLink(tr('openProvider'),source.url));if(source.note)item.append(el('p',source.note));list.append(item);});main.append(list);
    const remaining=roadmap();if(remaining)main.append(remaining);
  }
  function missing(){const panel=el('div',null,'error-panel');append(panel,el('h1',tr('missingTitle')),el('p',tr('missingText')),routeLink(tr('explore'),{view:'explore'},'primary-link'));main.append(panel);}
  function headerAndFooter(){
    document.documentElement.lang=state.lang;document.querySelector('.language-switch').setAttribute('aria-label',tr('language'));$('language-en').setAttribute('aria-pressed',String(state.lang==='en'));$('language-pa').setAttribute('aria-pressed',String(state.lang==='pa'));$('theme-toggle').textContent=document.documentElement.dataset.theme==='amrit'?tr('day'):tr('amrit');
    document.querySelector('.skip-link').textContent=state.lang==='pa'?'ਪਾਠ ਵੱਲ ਜਾਓ':'Skip to learning';
    const nav=$('main-nav');nav.replaceChildren();nav.setAttribute('aria-label',tr('nav'));const active=state.view==='lesson'?'lessons':state.view==='raag'?'raags':state.view==='instrument'?'instruments':state.view==='dhuni'?'vaars':state.view==='listening'?'listen':state.view;
    [['explore','explore'],['lessons','lessons'],['raags','raags'],['vaars','vaars'],['instruments','instruments'],['listen','listen'],['glossary','reference']].forEach(([view,label])=>{const a=routeLink(tr(label),{view});if(active===view||view==='glossary'&&['timeline','sources','journeys','journey'].includes(active))a.setAttribute('aria-current','page');nav.append(a);});
    const footer=$('site-footer');footer.replaceChildren();append(footer,append(el('div'),el('p',tr('footer')),el('p',tr('footerDraft'))),routeLink(tr('sources'),{view:'sources'}));
  }
  function render(){
    headerAndFooter();main.replaceChildren();if(invalidView)main.append(append(el('div',null,'quiet-note'),el('p',tr('unknownView'))));
    const collectionForView={lesson:'lessons',raag:'raags',dhuni:'dhunis',instrument:'instruments',listening:'listening',journey:'journeys'};
    const item=collectionForView[state.view]?maps[collectionForView[state.view]].get(state.id):null;
    if(collectionForView[state.view]&&!item)missing();else switch(state.view){case'explore':explore();break;case'lessons':lessonsView();break;case'lesson':lessonView(item);break;case'raags':raagsView();break;case'raag':raagView(item);break;case'vaars':vaarsView();break;case'dhuni':dhuniView(item);break;case'instruments':instrumentsView();break;case'instrument':instrumentView(item);break;case'listen':listenView();break;case'listening':listeningView(item);break;case'glossary':glossaryView();break;case'timeline':timelineView();break;case'journeys':journeysView();break;case'journey':journeyView(item);break;case'sources':sourcesView();break;}
    main.setAttribute('aria-busy','false');document.title=`${main.querySelector('h1')?.textContent||tr('explore')} · Gurbani Learning Library`;document.body.dataset.view=state.view;document.body.dataset.ready='true';$('announcer').textContent=main.querySelector('h1')?.textContent||tr('explore');
  }
  function validateLibrary(data){
    if(!data||data.meta?.status!=='editorial-draft'||data.meta?.publicationAllowed!==false)throw new Error('Unexpected content status');
    const text=value=>typeof value==='string'&&Boolean(value.trim());
    const paText=value=>text(value)&&/[\u0a00-\u0a7f]/u.test(value);
    const bi=value=>value&&text(value.en)&&paText(value.pa);
    if(!bi(data.meta.title)||!bi(data.meta.introduction))throw new Error('Incomplete library introduction');
    for(const name of LIST_NAMES){if(!Array.isArray(data[name])||!data[name].length)throw new Error(`Missing or empty collection: ${name}`);const ids=new Set();for(const entry of data[name]){if(!entry||!text(entry.id)||ids.has(entry.id))throw new Error(`Invalid ID in ${name}`);ids.add(entry.id);}}
    const requiredBi={lessons:['title','summary'],raags:['title','summary','context','learn'],vaars:['title','author'],dhunis:['title','explanation'],instruments:['title','family','summary','sound','context'],listening:['description','listenFor'],glossary:['title','definition'],timeline:['title','description'],journeys:['title','summary'],roadmap:['title','description']};
    for(const [name,fields]of Object.entries(requiredBi))for(const item of data[name])for(const field of fields)if(!bi(item[field]))throw new Error(`Incomplete bilingual ${name}`);
    for(const item of data.lessons){
      if(item.status!=='editorial-draft'||!['scripture','raag','traditions','instruments','listening','spirituality'].includes(item.category))throw new Error('Unexpected lesson status or category');
      for(const level of LEVELS)for(const lang of ['en','pa']){const paragraphs=item.levels?.[level]?.[lang];if(!Array.isArray(paragraphs)||!paragraphs.length||paragraphs.some(p=>!(lang==='pa'?paText(p):text(p))))throw new Error('Incomplete teaching depth');}
      for(const lang of ['en','pa']){const questions=item.questions?.[lang];if(!Array.isArray(questions)||!questions.length||questions.some(q=>!text(q)))throw new Error('Incomplete reflection questions');}
    }
    for(const item of data.sources)if(!text(item.title)||!text(item.publisher)||!text(item.kind)||!text(item.inspected))throw new Error('Incomplete source attribution');
    for(const name of LIST_NAMES.filter(name=>!['sources','journeys','roadmap'].includes(name)))for(const item of data[name])if(!Array.isArray(item.sourceIds)||!item.sourceIds.length)throw new Error(`Missing sources in ${name}`);
    for(const item of [...data.sources,...data.listening])if(!safeURL(item.url))throw new Error('Unsafe external resource');
    for(const item of [...data.lessons,...data.raags])if(item.scriptureLinks&&(!Array.isArray(item.scriptureLinks)||item.scriptureLinks.some(link=>!bi(link.label)||!safeReaderURL(link.url))))throw new Error('Unsafe scripture link');
    for(const item of data.listening)if(!text(item.title)||!text(item.performer)||!text(item.publisher)||!['track','video','album','archive','institution'].includes(item.kind)||item.externalOnly!==true||!item.evidence||!text(item.evidence.listingChecked)||item.evidence.audioAuditioned!==false||item.evidence.musicalAuthentication!=='pending'||item.evidence.attribution!=='provider-described')throw new Error('Unexpected media review state');
    const index=Object.fromEntries(LIST_NAMES.map(name=>[name,new Map(data[name].map(item=>[item.id,item]))]));
    for(const name of LIST_NAMES)for(const item of data[name])for(const [field,target]of[['sourceIds','sources'],['lessonIds','lessons'],['relatedIds','lessons'],['listeningIds','listening'],['raagIds','raags']]){if(item[field]!==undefined&&(!Array.isArray(item[field])||new Set(item[field]).size!==item[field].length||item[field].some(id=>!index[target].has(id))))throw new Error(`Unresolved or duplicate ${field}`);}
    if(data.raags.length!==31||data.vaars.length!==22||data.dhunis.length!==9)throw new Error('Incomplete scriptural inventory');
    for(const item of data.vaars){const raag=index.raags.get(item.raagId),dhuni=item.dhuniId?index.dhunis.get(item.dhuniId):null;if(!raag||!Number.isInteger(item.ang)||item.ang<raag.startAng||item.ang>raag.endAng||![1,3,4,5,null].includes(item.mahalla)||(item.dhuniId&&(!dhuni||dhuni.vaarId!==item.id||dhuni.ang!==item.ang)))throw new Error('Invalid Vaar reference');}
    for(const item of data.dhunis)if(item.status!=='heading-reference-draft'||item.melodyStatus!=='not-authenticated'||index.vaars.get(item.vaarId)?.dhuniId!==item.id)throw new Error('Invalid Dhuni reference or status');
    data.raags.forEach((item,i)=>{if(item.status!=='orientation-draft'||!Array.isArray(item.aliases)||item.aliases.some(alias=>!text(alias))||item.sequence!==i+1||item.id!==`raag-${String(i+1).padStart(2,'0')}`||!Number.isInteger(item.startAng)||!Number.isInteger(item.endAng)||item.startAng>item.endAng||(i&&item.startAng!==data.raags[i-1].endAng+1))throw new Error('Invalid Raag orientation');});
    if(data.raags[0].startAng!==14||data.raags.at(-1).endAng!==1353)throw new Error('Invalid principal Raag span');
    if(data.roadmap.some(item=>!['planned','review-pending'].includes(item.status)))throw new Error('Incomplete remaining-work map');
    return index;
  }
  function loadFailure(){main.replaceChildren();main.setAttribute('aria-busy','false');document.body.dataset.ready='error';document.documentElement.lang=state.lang;const box=el('div',null,'error-panel');box.setAttribute('role','alert');append(box,el('h1',tr('loadError')),el('p',tr('loadErrorText')));const reload=el('button',tr('reload'));reload.type='button';reload.addEventListener('click',()=>location.reload());const home=el('a',tr('home'),'text-link');home.href='../index.html';append(box,reload,el('p'),home);main.append(box);}
  function applyTheme(theme){const safe=theme==='amrit'?'amrit':'day';document.documentElement.dataset.theme=safe;$('theme-toggle').setAttribute('aria-pressed',String(safe==='amrit'));$('theme-toggle').textContent=safe==='amrit'?tr('day'):tr('amrit');document.querySelector('meta[name="theme-color"]').content=safe==='amrit'?'#111a2a':'#f7f2e7';}
  state=readRoute();applyTheme(prefs.theme||((window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches)?'amrit':'day'));
  $('theme-toggle').addEventListener('click',()=>{prefs.theme=document.documentElement.dataset.theme==='amrit'?'day':'amrit';savePrefs();applyTheme(prefs.theme);});
  ['en','pa'].forEach(lang=>$(`language-${lang}`).addEventListener('click',()=>{prefs.lang=lang;savePrefs();if(library){const y=window.scrollY;navigate({...state,lang},{focus:false});$(`language-${lang}`).focus({preventScroll:true});window.scrollTo({top:y,behavior:'instant'});}else{state.lang=lang;document.documentElement.lang=lang;$('language-en').setAttribute('aria-pressed',String(lang==='en'));$('language-pa').setAttribute('aria-pressed',String(lang==='pa'));if(document.body.dataset.ready==='error')loadFailure();}}));
  document.addEventListener('click',event=>{if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;const anchor=event.target.closest?.('a[data-route]');if(!anchor||!library)return;event.preventDefault();const next=new URL(anchor.href);history.pushState({},'',next.pathname+next.search);state=readRoute();render();main.focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'});});
  window.addEventListener('popstate',()=>{if(!library)return;state=readRoute();render();main.focus({preventScroll:true});});
  async function init(){try{if(!crypto.subtle)throw new Error('Integrity verification unavailable');const manifestResponse=await fetch('./manifest.json',{cache:'no-cache',credentials:'same-origin'});if(!manifestResponse.ok)throw new Error('Manifest unavailable');const manifest=await manifestResponse.json();if(!/^[a-f0-9]{64}$/.test(manifest.sha256||''))throw new Error('Invalid content pin');const response=await fetch('./data/library.json',{cache:'no-cache',credentials:'same-origin'});if(!response.ok)throw new Error('Content unavailable');const bytes=await response.arrayBuffer();const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),n=>n.toString(16).padStart(2,'0')).join('');if(digest!==manifest.sha256)throw new Error('Content verification failed');const data=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));maps=validateLibrary(data);library=data;render();document.dispatchEvent(new CustomEvent('music:ready'));}catch(_){library=undefined;maps=undefined;loadFailure();}}
  init();
})();
