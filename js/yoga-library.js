/* Bilingual, local-only library navigation. This page never starts a practice. */
(function () {
  'use strict';
  const UI = {
    en: {
      back: 'Meditation & breathing', breathingGuide: 'Breathing guide', draft: 'Development preview · Content awaiting review',
      eyebrow: 'LEARN AT YOUR OWN PACE', intro: 'Explore breathing, movement and the ideas behind them. Read the guidance, understand the evidence, and choose what feels comfortable.',
      startingEyebrow: 'A COMFORTABLE START', startingTitle: 'Start small.', startingCopy: 'A few comfortable breaths or a supported movement can be enough.',
      startBefore: 'Before you begin', startGentle: 'Gentle breathing', startChair: 'A chair routine', startScience: 'Understanding the research',
      boundaryTitle: 'Wellbeing, with clear context', browseEyebrow: 'THE PRACTICE LIBRARY', browseTitle: 'Find a starting point.',
      browseCopy: 'Each practice brings together its instructions, cautions, origins and research.', search: 'Search this section',
      searchPlaceholder: 'Try “humming”, “chair” or “stress”', group: 'Category', level: 'Practice level', all: 'All', clearFilters: 'Clear filters',
      footer: 'Choose gently. Pause whenever you need.', backToTop: 'Back to top', sources: 'Sources', books: 'Book coverage',
      breath: 'Breathing', posture: 'Postures', topic: 'Topics', sequence: 'Routines',
      shown: '{shown} of {total} entries', sourceShown: '{shown} of {total} sources', noResults: 'No matching entries.',
      noResultsCopy: 'Try another word or clear the filters to see this section again.',
      steps: 'How to practise', rhythm: 'Pace and duration', breathCue: 'Breathing during the posture', hold: 'Time in the posture', easier: 'An easier option',
      skip: 'Before you try it', tradition: 'Where this comes from', evidence: 'What research has measured', evidenceScope: 'What this evidence applies to',
      readOnly: 'Read for context only. This card does not teach the practice or offer a breathing guide.',
      guide: 'Open the matching breathing guide', guideNote: 'The guide opens ready and waits for you to begin. Follow its own instructions and comfort limits.',
      neutralGuide: 'Open the plain humming guide', neutralGuideNote: 'This opens a wordless humming practice. It does not guide a religious chant.',
      related: 'Explore together', minutes: 'About {n} min', evidenceBadge: 'Evidence: {label}', groupBadge: '{label}', intentionalHolds: 'Includes intentional holds', noIntentionalHolds: 'No intentional holds',
      study: 'Research', book: 'Book', text: 'Context source', sourceDetails: 'Research and sources', sourceTitles: 'Source titles and citations appear in their original language.',
      originOnly: 'A source citation identifies where an idea is discussed. It does not establish that a practice is effective.',
      bookAssociation: 'Book connections', bookAssociationNote: 'These are topic connections, not a reproduction of the book or proof that its full contents have been covered.',
      originalTopic: 'Book topic (source wording)', routineCaution: 'Read the cautions before starting',
      routineCautionCopy: 'This routine links several practices. Their cautions still apply, including to any nested sequence. Use the easier version or skip a movement when needed.',
      routineNote: 'Routine guidance', routineSteps: 'Follow the sequence at your own pace', transition: 'Transition', nested: 'Opens the full sequence and its cautions',
      routineBlocked: 'This sequence contains an entry described for context only. Read its explanation; do not perform it as a routine step.',
      bookCoverageTitle: 'A growing companion to the books', bookCoverageCopy: 'The library teaches related ideas in its own words. It does not reproduce either book, and the complete list of 37 exercises in Mind Your Breathing has not yet been verified.',
      pendingTitle: 'Still awaiting book pages', pendingCount: '{n} coverage entries are awaiting source pages. They are listed first below.',
      covered: 'Related teaching available', pending: 'Awaiting book pages', topicRelated: 'Related topic · Book detail unverified',
      unknownCoverage: 'Coverage needs review', coverageNote: 'Read the scope note for what has and has not been verified.',
      studyReference: 'Study record', sourceLink: 'Open source', itemNotFound: 'That entry is not in this draft. You can browse the library below.',
      loadError: 'The library could not be loaded.', loadErrorCopy: 'Reload the page to try again, or use the breathing guide from the header.',
      libraryContents: 'Library contents', libraryNavigation: 'Browse the library', gurmatNavigation: 'Gurmat learning',
      openItem: 'Open {name}', returnBrowse: 'Back to browse', sequenceUnavailable: 'Entry unavailable',
      bookTopicFallback: 'Source topic', pendingSourceTopic: 'Unverified source topic', notes: 'Notes'
    },
    pa: {
      back: 'ਧਿਆਨ ਅਤੇ ਸਾਹ', breathingGuide: 'ਸਾਹ ਦੀ ਸੇਧ', draft: 'ਵਿਕਾਸ ਅਧੀਨ ਝਲਕ · ਸਮੱਗਰੀ ਦੀ ਸਮੀਖਿਆ ਬਾਕੀ ਹੈ',
      eyebrow: 'ਆਪਣੀ ਲੈਅ ਨਾਲ ਸਿੱਖੋ', intro: 'ਸਾਹ, ਹਿਲਜੁਲ ਅਤੇ ਉਨ੍ਹਾਂ ਪਿੱਛੇ ਦੇ ਵਿਚਾਰਾਂ ਬਾਰੇ ਜਾਣੋ। ਸੇਧ ਪੜ੍ਹੋ, ਖੋਜ ਨੂੰ ਸਮਝੋ ਅਤੇ ਜੋ ਆਰਾਮਦਾਇਕ ਲੱਗੇ ਉਹ ਚੁਣੋ।',
      startingEyebrow: 'ਆਰਾਮਦਾਇਕ ਸ਼ੁਰੂਆਤ', startingTitle: 'ਥੋੜ੍ਹੇ ਤੋਂ ਸ਼ੁਰੂ ਕਰੋ।', startingCopy: 'ਕੁਝ ਆਰਾਮਦਾਇਕ ਸਾਹ ਜਾਂ ਸਹਾਰੇ ਨਾਲ ਹਲਕੀ ਹਿਲਜੁਲ ਵੀ ਕਾਫ਼ੀ ਹੋ ਸਕਦੀ ਹੈ।',
      startBefore: 'ਸ਼ੁਰੂ ਕਰਨ ਤੋਂ ਪਹਿਲਾਂ', startGentle: 'ਸੌਖੇ ਸਾਹ ਅਭਿਆਸ', startChair: 'ਕੁਰਸੀ ਵਾਲੀ ਲੜੀ', startScience: 'ਖੋਜ ਨੂੰ ਸਮਝਣਾ',
      boundaryTitle: 'ਸਪਸ਼ਟ ਪ੍ਰਸੰਗ ਨਾਲ ਤੰਦਰੁਸਤੀ', browseEyebrow: 'ਅਭਿਆਸਾਂ ਦਾ ਭੰਡਾਰ', browseTitle: 'ਸ਼ੁਰੂਆਤ ਲਈ ਰਾਹ ਚੁਣੋ।',
      browseCopy: 'ਹਰ ਅਭਿਆਸ ਨਾਲ ਤਰੀਕਾ, ਸਾਵਧਾਨੀਆਂ, ਪਿਛੋਕੜ ਅਤੇ ਖੋਜ ਇਕੱਠੇ ਦਿੱਤੇ ਹਨ।', search: 'ਇਸ ਭਾਗ ਵਿੱਚ ਲੱਭੋ',
      searchPlaceholder: 'ਜਿਵੇਂ ਗੁਣਗੁਣਾਹਟ, ਕੁਰਸੀ ਜਾਂ ਤਣਾਅ', group: 'ਸ਼੍ਰੇਣੀ', level: 'ਅਭਿਆਸ ਦਾ ਪੱਧਰ', all: 'ਸਾਰੇ', clearFilters: 'ਛਾਂਟ ਹਟਾਓ',
      footer: 'ਨਰਮੀ ਨਾਲ ਚੁਣੋ। ਜਦੋਂ ਲੋੜ ਹੋਵੇ ਰੁਕ ਜਾਓ।', backToTop: 'ਉੱਪਰ ਵੱਲ', sources: 'ਸਰੋਤ', books: 'ਪੁਸਤਕਾਂ ਦੇ ਵਿਸ਼ੇ',
      breath: 'ਸਾਹ', posture: 'ਆਸਣ', topic: 'ਵਿਸ਼ੇ', sequence: 'ਲੜੀਆਂ',
      shown: '{total} ਵਿੱਚੋਂ {shown} ਇੰਦਰਾਜ', sourceShown: '{total} ਵਿੱਚੋਂ {shown} ਸਰੋਤ', noResults: 'ਮੇਲ ਖਾਂਦਾ ਇੰਦਰਾਜ ਨਹੀਂ ਮਿਲਿਆ।',
      noResultsCopy: 'ਹੋਰ ਸ਼ਬਦ ਅਜ਼ਮਾਓ ਜਾਂ ਸਾਰਾ ਭਾਗ ਵੇਖਣ ਲਈ ਛਾਂਟ ਹਟਾਓ।',
      steps: 'ਅਭਿਆਸ ਦਾ ਤਰੀਕਾ', rhythm: 'ਲੈਅ ਅਤੇ ਸਮਾਂ', breathCue: 'ਆਸਣ ਦੌਰਾਨ ਸਾਹ', hold: 'ਆਸਣ ਵਿੱਚ ਸਮਾਂ', easier: 'ਸੌਖਾ ਰੂਪ',
      skip: 'ਅਜ਼ਮਾਉਣ ਤੋਂ ਪਹਿਲਾਂ', tradition: 'ਇਸ ਦਾ ਪਿਛੋਕੜ', evidence: 'ਖੋਜ ਨੇ ਕੀ ਮਾਪਿਆ', evidenceScope: 'ਇਹ ਸਬੂਤ ਕਿੱਥੇ ਲਾਗੂ ਹੁੰਦਾ ਹੈ',
      readOnly: 'ਸਿਰਫ਼ ਪ੍ਰਸੰਗ ਜਾਣਨ ਲਈ ਪੜ੍ਹੋ। ਇਹ ਕਾਰਡ ਅਭਿਆਸ ਨਹੀਂ ਸਿਖਾਉਂਦਾ ਅਤੇ ਸਾਹ ਦੀ ਸੇਧ ਨਹੀਂ ਦਿੰਦਾ।',
      guide: 'ਮਿਲਦੀ ਸਾਹ ਦੀ ਸੇਧ ਖੋਲ੍ਹੋ', guideNote: 'ਸੇਧ ਤੁਹਾਡੇ ਸ਼ੁਰੂ ਕਰਨ ਤੱਕ ਰੁਕੀ ਰਹੇਗੀ। ਉਸ ਦੀਆਂ ਆਪਣੀਆਂ ਹਦਾਇਤਾਂ ਅਤੇ ਆਰਾਮ ਦੀਆਂ ਹੱਦਾਂ ਮੰਨੋ।',
      neutralGuide: 'ਬਿਨਾਂ ਸ਼ਬਦ ਗੁਣਗੁਣਾਉਣ ਦੀ ਸੇਧ', neutralGuideNote: 'ਇਸ ਵਿੱਚ ਬਿਨਾਂ ਸ਼ਬਦ ਗੁਣਗੁਣਾਉਣ ਦਾ ਅਭਿਆਸ ਖੁੱਲ੍ਹਦਾ ਹੈ। ਇਹ ਧਾਰਮਿਕ ਜਾਪ ਦੀ ਸੇਧ ਨਹੀਂ ਹੈ।',
      related: 'ਨਾਲ ਜੋੜ ਕੇ ਸਮਝੋ', minutes: 'ਲਗਭਗ {n} ਮਿੰਟ', evidenceBadge: 'ਸਬੂਤ: {label}', groupBadge: '{label}', intentionalHolds: 'ਜਾਣ ਕੇ ਸਾਹ ਰੋਕਣਾ ਸ਼ਾਮਲ ਹੈ', noIntentionalHolds: 'ਜਾਣ ਕੇ ਸਾਹ ਰੋਕਣਾ ਨਹੀਂ',
      study: 'ਖੋਜ', book: 'ਪੁਸਤਕ', text: 'ਪ੍ਰਸੰਗ ਦਾ ਸਰੋਤ', sourceDetails: 'ਖੋਜ ਅਤੇ ਸਰੋਤ', sourceTitles: 'ਸਰੋਤਾਂ ਦੇ ਸਿਰਲੇਖ ਅਤੇ ਹਵਾਲੇ ਉਨ੍ਹਾਂ ਦੀ ਮੂਲ ਭਾਸ਼ਾ ਵਿੱਚ ਹਨ।',
      originOnly: 'ਹਵਾਲਾ ਦੱਸਦਾ ਹੈ ਕਿ ਵਿਚਾਰ ਕਿੱਥੇ ਮਿਲਦਾ ਹੈ। ਇਸ ਨਾਲ ਅਭਿਆਸ ਦੇ ਲਾਭ ਸਾਬਤ ਨਹੀਂ ਹੁੰਦੇ।',
      bookAssociation: 'ਪੁਸਤਕਾਂ ਨਾਲ ਸਬੰਧ', bookAssociationNote: 'ਇਹ ਵਿਸ਼ਿਆਂ ਦੇ ਸਬੰਧ ਹਨ। ਇਹ ਪੁਸਤਕ ਦੀ ਨਕਲ ਜਾਂ ਪੂਰੀ ਪੁਸਤਕ ਸਮੇਟੇ ਜਾਣ ਦਾ ਸਬੂਤ ਨਹੀਂ ਹਨ।',
      originalTopic: 'ਪੁਸਤਕ ਦਾ ਵਿਸ਼ਾ, ਸਰੋਤ ਦੇ ਸ਼ਬਦਾਂ ਵਿੱਚ', routineCaution: 'ਸ਼ੁਰੂ ਕਰਨ ਤੋਂ ਪਹਿਲਾਂ ਸਾਵਧਾਨੀਆਂ ਪੜ੍ਹੋ',
      routineCautionCopy: 'ਇਸ ਲੜੀ ਵਿੱਚ ਕਈ ਅਭਿਆਸ ਹਨ। ਉਨ੍ਹਾਂ ਦੀਆਂ ਸਾਵਧਾਨੀਆਂ ਲਾਗੂ ਰਹਿੰਦੀਆਂ ਹਨ, ਅੰਦਰ ਦਿੱਤੀ ਹੋਰ ਲੜੀ ਉੱਤੇ ਵੀ। ਲੋੜ ਅਨੁਸਾਰ ਸੌਖਾ ਰੂਪ ਵਰਤੋ ਜਾਂ ਹਿਲਜੁਲ ਛੱਡ ਦਿਓ।',
      routineNote: 'ਲੜੀ ਲਈ ਸੇਧ', routineSteps: 'ਆਪਣੀ ਲੈਅ ਨਾਲ ਲੜੀ ਕਰੋ', transition: 'ਅਗਲੇ ਆਸਣ ਵੱਲ', nested: 'ਪੂਰੀ ਲੜੀ ਅਤੇ ਉਸ ਦੀਆਂ ਸਾਵਧਾਨੀਆਂ ਖੋਲ੍ਹੋ',
      routineBlocked: 'ਇਸ ਲੜੀ ਵਿੱਚ ਇੱਕ ਇੰਦਰਾਜ ਸਿਰਫ਼ ਜਾਣਕਾਰੀ ਲਈ ਹੈ। ਉਸ ਦੀ ਵਿਆਖਿਆ ਪੜ੍ਹੋ; ਉਸ ਨੂੰ ਲੜੀ ਦੇ ਅਭਿਆਸ ਵਾਂਗ ਨਾ ਕਰੋ।',
      bookCoverageTitle: 'ਪੁਸਤਕਾਂ ਦੇ ਨਾਲ ਸਿੱਖਣ ਦਾ ਸਾਥੀ', bookCoverageCopy: 'ਇਹ ਭੰਡਾਰ ਸਬੰਧਤ ਵਿਚਾਰ ਆਪਣੇ ਸ਼ਬਦਾਂ ਵਿੱਚ ਸਿਖਾਉਂਦਾ ਹੈ। ਇਹ ਕਿਸੇ ਵੀ ਪੁਸਤਕ ਦੀ ਨਕਲ ਨਹੀਂ ਹੈ। ਮੁੱਖ ਪੁਸਤਕ ਦੇ ਸਾਰੇ ਸੈਂਤੀ ਅਭਿਆਸਾਂ ਦੀ ਸੂਚੀ ਹਾਲੇ ਪੱਕੀ ਨਹੀਂ ਹੋਈ।',
      pendingTitle: 'ਪੁਸਤਕ ਦੇ ਸਫ਼ਿਆਂ ਦੀ ਉਡੀਕ', pendingCount: '{n} ਇੰਦਰਾਜਾਂ ਲਈ ਸਰੋਤ ਦੇ ਸਫ਼ੇ ਲੋੜੀਂਦੇ ਹਨ। ਹੇਠਾਂ ਉਹ ਪਹਿਲਾਂ ਦਿੱਤੇ ਹਨ।',
      covered: 'ਸਬੰਧਤ ਸਿੱਖਿਆ ਉਪਲਬਧ ਹੈ', pending: 'ਪੁਸਤਕ ਦੇ ਸਫ਼ਿਆਂ ਦੀ ਉਡੀਕ', topicRelated: 'ਸਬੰਧਤ ਵਿਸ਼ਾ · ਪੁਸਤਕ ਦੀ ਤਫ਼ਸੀਲ ਅਪੁਸ਼ਟ',
      unknownCoverage: 'ਸਮੇਟੇ ਵਿਸ਼ੇ ਦੀ ਸਮੀਖਿਆ ਬਾਕੀ ਹੈ', coverageNote: 'ਕੀ ਪੱਕਾ ਹੈ ਅਤੇ ਕੀ ਬਾਕੀ ਹੈ, ਇਸ ਲਈ ਹੱਦਾਂ ਵਾਲਾ ਨੋਟ ਪੜ੍ਹੋ।',
      studyReference: 'ਅਧਿਐਨ ਦਾ ਹਵਾਲਾ', sourceLink: 'ਸਰੋਤ ਖੋਲ੍ਹੋ', itemNotFound: 'ਇਹ ਇੰਦਰਾਜ ਇਸ ਖਰੜੇ ਵਿੱਚ ਨਹੀਂ ਹੈ। ਹੇਠਾਂ ਭੰਡਾਰ ਵੇਖ ਸਕਦੇ ਹੋ।',
      loadError: 'ਭੰਡਾਰ ਨਹੀਂ ਖੁੱਲ੍ਹ ਸਕਿਆ।', loadErrorCopy: 'ਮੁੜ ਕੋਸ਼ਿਸ਼ ਲਈ ਪੰਨਾ ਦੁਬਾਰਾ ਖੋਲ੍ਹੋ ਜਾਂ ਉੱਪਰੋਂ ਸਾਹ ਦੀ ਸੇਧ ਵਰਤੋ।',
      libraryContents: 'ਭੰਡਾਰ ਦੀ ਸਮੱਗਰੀ', libraryNavigation: 'ਭੰਡਾਰ ਵੇਖੋ', gurmatNavigation: 'ਗੁਰਮਤਿ ਦੀ ਸਿੱਖਿਆ',
      openItem: '{name} ਖੋਲ੍ਹੋ', returnBrowse: 'ਭੰਡਾਰ ਵੱਲ ਮੁੜੋ', sequenceUnavailable: 'ਇੰਦਰਾਜ ਉਪਲਬਧ ਨਹੀਂ',
      bookTopicFallback: 'ਸਰੋਤ ਦਾ ਵਿਸ਼ਾ', pendingSourceTopic: 'ਅਪੁਸ਼ਟ ਸਰੋਤ ਵਿਸ਼ਾ', notes: 'ਨੋਟ'
    }
  };
  const SECTIONS = [['breath', 'breath'], ['posture', 'postures'], ['topic', 'topics'], ['sequence', 'sequences']];
  const ALLOWED_GUIDES = new Set(['belly-breathing', 'even', 'longer-exhale', 'box', 'find-your-pace', 'cyclic-sigh', 'alternate-nostril', 'humming']);
  const params = new URLSearchParams(location.search);
  let language = params.get('lang') === 'pa' ? 'pa' : 'en';
  let section = [...SECTIONS.map(([kind]) => kind), 'books', 'sources'].includes(params.get('section')) ? params.get('section') : 'breath';
  let query = '', group = '', level = '', activeItem = '';
  const D = window.GLP_YOGA_LIBRARY;
  const byId = new Map(), sourceById = new Map();
  const $ = id => document.getElementById(id);
  const t = key => UI[language][key] || UI.en[key] || key;
  const translated = value => value == null ? '' : typeof value === 'string' ? value : value[language] || value.en || '';
  const number = value => language === 'pa' ? String(value).replace(/[0-9]/g, digit => '੦੧੨੩੪੫੬੭੮੯'[digit]) : String(value);
  const format = (key, values) => t(key).replace(/\{(\w+)\}/g, (match, name) => values[name] === undefined ? match : values[name]);
  const normalized = value => String(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  function element(tag, attributes = {}, ...children) {
    const node = document.createElement(tag);
    for (const [name, value] of Object.entries(attributes)) {
      if (value === null || value === undefined || value === false) continue;
      if (name.startsWith('on')) node.addEventListener(name.slice(2), value);
      else if (name === 'class') node.className = value;
      else node.setAttribute(name, value === true ? '' : String(value));
    }
    for (const child of children.flat(Infinity)) if (child !== null && child !== undefined && child !== false) node.append(child instanceof Node ? child : document.createTextNode(String(child)));
    return node;
  }
  function localHref(page, item) {
    const values = new URLSearchParams({lang: language});
    if (item) values.set('item', item);
    return page + '?' + values.toString() + (item ? '#card-' + encodeURIComponent(item) : '');
  }
  function safeSourceURL(value) {
    try {const url = new URL(value); return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : null;} catch {return null;}
  }
  function itemLink(id, className = 'jump-link') {
    const item = byId.get(id);
    if (!item) return element('span', {class: 'unavailable'}, t('sequenceUnavailable'));
    return element('a', {class: className, href: localHref('yoga-library.html', id), onclick: event => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault(); openItem(id, true);
    }}, translated(item.name));
  }
  function sourceNode(source, heading = false) {
    const href = safeSourceURL(source.url);
    const title = href ? element('a', {href, target: '_blank', rel: 'noopener noreferrer', lang: 'en', class: 'original-title'}, source.title)
      : element('span', {lang: 'en', class: 'original-title'}, source.title);
    const out = [element(heading ? 'h3' : 'span', {class: 'source-title'}, title), element('p', {class: 'source-citation', lang: 'en'}, source.cite),
      element('p', {class: 'source-summary'}, translated(source.summary))];
    const references = [];
    if (source.doi) references.push('DOI ' + source.doi);
    if (source.pmid) references.push('PMID ' + source.pmid);
    if (source.isbn) references.push('ISBN ' + source.isbn);
    if (references.length) out.push(element('p', {class: 'source-meta', lang: 'en'}, references.join(' · ')));
    return out;
  }
  function badges(item) {
    const out = [];
    if (item.level) out.push(element('span', {class: 'badge level-' + item.level}, translated(D.library.meta.levels[item.level]) || item.level));
    if (item.hasIntentionalHolds) out.push(element('span', {class: 'badge level-retention holds-badge'}, t('intentionalHolds')));
    if (item.minutes) out.push(element('span', {class: 'badge'}, format('minutes', {n: number(item.minutes)})));
    const groupLabel = D.library.meta.groups[item.kind]?.[item.group];
    if (groupLabel) out.push(element('span', {class: 'badge'}, translated(groupLabel)));
    if (item.evidenceLevel) out.push(element('span', {class: 'badge evidence-badge'}, format('evidenceBadge', {label: translated(D.library.meta.evidenceLevels[item.evidenceLevel])})));
    return element('span', {class: 'badges'}, out);
  }
  function sourceDetails(item) {
    const sources = [...new Set(item.sourceIds || [])].map(id => sourceById.get(id)).filter(Boolean);
    if (!item.evidence && !item.evidenceScope && !sources.length) return null;
    const body = [];
    if (item.evidence) body.push(element('h3', {}, t('evidence')), element('p', {}, translated(item.evidence)));
    if (item.evidenceScope) body.push(element('p', {class: 'scope-note'}, element('strong', {}, t('evidenceScope') + ': '), translated(item.evidenceScope)));
    if (sources.length) {
      body.push(element('h3', {}, t('sources')), element('p', {class: 'source-meta'}, t('originOnly')));
      if (language === 'pa') body.push(element('p', {class: 'source-meta'}, t('sourceTitles')));
      body.push(element('ul', {class: 'source-list'}, sources.map(source => element('li', {}, sourceNode(source)))));
    }
    return element('details', {class: 'research-details'}, element('summary', {}, t('sourceDetails')), body);
  }
  function bookConnections(item) {
    if (!item.books?.length) return null;
    return element('details', {class: 'research-details book-connections'}, element('summary', {}, t('bookAssociation')),
      element('p', {}, t('bookAssociationNote')), element('ul', {}, item.books.map(connection => {
        const source = sourceById.get(connection.book);
        return element('li', {}, element('span', {lang: 'en', class: 'original-title'}, source?.title || connection.book),
          element('p', {class: 'source-meta'}, t('originalTopic') + ': ', element('span', {lang: 'en'}, connection.topic)));
      })));
  }
  function relatedItems(item) {
    const ids = [...new Set(item.relatedIds || [])].filter(id => id !== item.id && byId.has(id));
    if (!ids.length) return null;
    return element('nav', {class: 'related-items', 'aria-label': t('related')}, element('h3', {}, t('related')), element('div', {class: 'related-links'}, ids.map(id => itemLink(id, 'related-link'))));
  }
  function routineReferences(item, seen = new Set()) {
    const result = [];
    if (seen.has(item.id)) return result;
    seen.add(item.id);
    for (const step of item.items || []) {
      const ref = byId.get(step.ref);
      if (!ref || seen.has(ref.id)) continue;
      if (ref.kind === 'sequence') {result.push(ref); result.push(...routineReferences(ref, seen));}
      else {seen.add(ref.id); result.push(ref);}
    }
    return result;
  }
  function routineContent(item) {
    const refs = routineReferences(item);
    const cautions = refs.filter(ref => ref.skipIf || ref.kind === 'sequence' && ref.note);
    const content = [element('div', {class: 'caution routine-cautions'}, element('h3', {}, t('routineCaution')),
      element('p', {}, t('routineCautionCopy')), item.note ? element('p', {}, translated(item.note)) : null,
      cautions.length ? element('ul', {class: 'caution-list'}, cautions.map(ref => element('li', {}, itemLink(ref.id), ' — ', translated(ref.skipIf || ref.note)))) : null)];
    if (refs.some(ref => ref.level === 'read-only')) content.push(element('p', {class: 'read-only-notice'}, t('routineBlocked')));
    content.push(element('h3', {}, t('routineSteps')), element('ol', {class: 'routine-steps'}, (item.items || []).map(step => {
      const ref = byId.get(step.ref);
      return element('li', {}, ref ? itemLink(ref.id) : element('span', {class: 'transition'}, t('transition')),
        ref?.level === 'read-only' ? element('span', {class: 'step-note'}, t('readOnly')) : element('span', {class: 'step-note'}, translated(step.note)),
        ref?.kind === 'sequence' ? element('span', {class: 'nested-note'}, t('nested')) : null);
    })));
    return content;
  }
  function practiceContent(item) {
    const output = [element('div', {class: 'caution'}, element('h3', {}, t('skip')), element('p', {}, translated(item.skipIf)))];
    if (item.level === 'read-only') output.push(element('p', {class: 'read-only-notice'}, t('readOnly')));
    else {
      const instructions = element('section', {class: 'practice-instructions'}, element('h3', {}, t('steps')),
        element('ol', {}, (item.steps || []).map(step => element('li', {}, translated(step)))));
      const support = element('aside', {class: 'practice-support'});
      for (const [key, field] of item.kind === 'breath' ? [['rhythm', 'rhythm'], ['easier', 'easier']] : [['breathCue', 'breathCue'], ['hold', 'hold'], ['easier', 'easier']]) {
        if (item[field]) support.append(element('h3', {}, t(key)), element('p', {}, translated(item[field])));
      }
      if (ALLOWED_GUIDES.has(item.relatedPracticeId)) {
        const neutral = item.id === 'om-chanting' || item.id === 'chanted-breath';
        const href = 'breathing.html?' + new URLSearchParams({practice: item.relatedPracticeId, lang: language}).toString();
        support.append(element('a', {class: 'primary-link', href, 'data-guide-practice': item.relatedPracticeId}, t(neutral ? 'neutralGuide' : 'guide')),
          element('p', {class: 'guide-note'}, t(neutral ? 'neutralGuideNote' : 'guideNote')));
      }
      output.push(element('div', {class: 'practice-content'}, instructions, support));
    }
    if (item.tradition) output.push(element('section', {class: 'learning-section'}, element('h3', {}, t('tradition')), element('p', {}, translated(item.tradition))));
    return output;
  }
  function practiceCard(item) {
    const content = item.kind === 'sequence' ? routineContent(item)
      : item.kind === 'topic' ? [item.skipIf ? element('div', {class: 'caution'}, element('h3', {}, t('skip')), element('p', {}, translated(item.skipIf))) : null,
        element('div', {class: 'topic-copy'}, (item.paragraphs || []).map(paragraph => element('p', {}, translated(paragraph))))]
        : practiceContent(item);
    const card = element('details', {class: 'practice-card', id: 'card-' + item.id, 'data-item-id': item.id, 'data-item-level': item.level || ''},
      element('summary', {}, element('span', {class: 'card-name'}, translated(item.name)),
        item.sanskrit ? element('span', {class: 'traditional-name', lang: 'sa-Latn'}, item.sanskrit) : null,
        element('span', {class: 'card-summary'}, translated(item.summary)), badges(item)),
      element('div', {class: 'card-body'}, content, sourceDetails(item), bookConnections(item), relatedItems(item),
        element('button', {type: 'button', class: 'text-button back-to-browse', onclick: () => {
          card.open = false; activeItem = ''; updateURL(false); card.querySelector('summary').focus();
        }}, t('returnBrowse'))));
    card.addEventListener('toggle', () => {
      if (card.open) activeItem = item.id;
      else if (activeItem === item.id) activeItem = '';
    });
    return card;
  }
  function itemMatches(item) {
    const matchesLevel = !level || (level === 'no-holds' ? !item.hasIntentionalHolds && item.level !== 'read-only' : item.level === level);
    return (!group || item.group === group) && matchesLevel && (!query || normalized(JSON.stringify(item)).includes(normalized(query)));
  }
  function renderCards() {
    const file = SECTIONS.find(([kind]) => kind === section)?.[1];
    if (!file) return;
    const all = D[file].items;
    const shown = all.filter(itemMatches);
    $('library-results').className = 'card-grid';
    $('library-results').replaceChildren(...(shown.length ? shown.map(practiceCard) : [element('div', {class: 'empty-state'}, element('h3', {}, t('noResults')), element('p', {}, t('noResultsCopy')))]));
    $('library-count').textContent = format('shown', {shown: number(shown.length), total: number(all.length)});
    $('clear-filters').hidden = !query && !group && !level;
    if (activeItem) {
      const active = $('card-' + activeItem);
      if (active) active.open = true;
    }
  }
  function coverageLabel(status) {
    if (status === 'pending-book-photos') return t('pending');
    if (status === 'covered') return t('covered');
    if (status === 'related-topic' || status === 'topic-companion' || status === 'related-teaching') return t('topicRelated');
    return t('unknownCoverage');
  }
  function renderBooks() {
    const pending = D['book-coverage'].books.flatMap(book => book.topics).filter(topic => topic.status === 'pending-book-photos').length;
    const intro = element('aside', {class: 'coverage-notice'}, element('h3', {}, t('bookCoverageTitle')), element('p', {}, t('bookCoverageCopy')),
      pending ? element('p', {}, element('strong', {}, t('pendingTitle') + '. '), format('pendingCount', {n: number(pending)})) : null);
    const books = D['book-coverage'].books.map(book => {
      const source = sourceById.get(book.book);
      const topics = [...book.topics].sort((a, b) => Number(b.status === 'pending-book-photos') - Number(a.status === 'pending-book-photos'));
      return element('details', {class: 'practice-card book-card', open: true}, element('summary', {}, element('span', {class: 'card-name original-title', lang: 'en'}, source?.title || book.book),
        element('span', {class: 'card-summary'}, translated(book.note))), element('div', {class: 'card-body'},
        topics.map(topic => {
          const items = (topic.items || []).map(id => byId.get(id)).filter(Boolean);
          const heading = topic.label ? translated(topic.label) : language === 'en' ? topic.topic : items.length ? items.map(item => translated(item.name)).join(' · ') : t('pendingSourceTopic');
          return element('section', {class: 'coverage-row' + (topic.status === 'pending-book-photos' ? ' pending' : '')},
            element('h4', {}, heading), element('span', {class: 'badge'}, coverageLabel(topic.status)),
            language === 'pa' ? element('p', {class: 'original-topic'}, t('originalTopic') + ': ', element('span', {lang: 'en'}, topic.topic)) : null,
            topic.note ? element('p', {}, translated(topic.note)) : null,
            items.length ? element('div', {class: 'related-links'}, items.map(item => itemLink(item.id))) : null);
        })));
    });
    $('library-results').className = '';
    $('library-results').replaceChildren(intro, ...books);
    $('library-count').textContent = t('coverageNote');
    $('clear-filters').hidden = true;
  }
  function renderSources() {
    const all = D.sources.sources;
    const shown = all.filter(source => (!group || source.kind === group) && (!query || normalized(JSON.stringify(source)).includes(normalized(query))));
    $('library-results').className = '';
    $('library-results').replaceChildren(element('p', {class: 'section-context'}, t('originOnly'), ' ', language === 'pa' ? t('sourceTitles') : ''),
      element('div', {class: 'card-grid'}, shown.length ? shown.map(source => element('article', {class: 'source-card', id: 'source-' + source.id},
        element('span', {class: 'badge'}, t(source.kind)), sourceNode(source, true))) : element('div', {class: 'empty-state'}, element('h3', {}, t('noResults')), element('p', {}, t('noResultsCopy')))));
    $('library-count').textContent = format('sourceShown', {shown: number(shown.length), total: number(all.length)});
    $('clear-filters').hidden = !query && !group;
  }
  function updateURL(push = false) {
    const url = new URL(location.href);
    url.searchParams.set('lang', language);
    url.searchParams.set('section', section);
    if (activeItem) {url.searchParams.set('item', activeItem); url.hash = 'card-' + activeItem;}
    else {url.searchParams.delete('item'); url.hash = '';}
    history[push ? 'pushState' : 'replaceState'](null, '', url.href);
  }
  function renderTabs() {
    $('library-tabs').replaceChildren(...[...SECTIONS.map(([kind, file]) => [kind, D[file].items.length]), ['books', D['book-coverage'].books.length], ['sources', D.sources.sources.length]].map(([kind, count]) =>
      element('button', {type: 'button', class: 'tab', 'aria-pressed': String(section === kind), 'data-section': kind, onclick: () => {
        section = kind; query = ''; group = ''; level = ''; activeItem = ''; $('navigation-status').textContent = ''; updateURL(true); renderBrowse();
      }}, t(kind), element('span', {class: 'tab-count', 'aria-hidden': 'true'}, number(count)))));
  }
  function renderFilters() {
    const isBooks = section === 'books';
    $('library-filters').hidden = isBooks;
    if (isBooks) return;
    const file = SECTIONS.find(([kind]) => kind === section)?.[1];
    const items = file ? D[file].items : [];
    const groups = section === 'sources' ? ['book', 'text', 'study'].map(kind => [kind, t(kind)])
      : Object.entries(D.library.meta.groups[section] || {}).filter(([key]) => items.some(item => item.group === key)).map(([key, label]) => [key, translated(label)]);
    $('group-filter-wrap').hidden = !groups.length;
    $('level-filter-wrap').hidden = !['breath', 'posture'].includes(section);
    $('library-group').replaceChildren(element('option', {value: ''}, t('all')), ...groups.map(([value, label]) => element('option', {value}, label)));
    $('library-group').value = group;
    const levels = Object.entries(D.library.meta.levels).filter(([key]) => items.some(item => item.level === key));
    $('library-level').replaceChildren(element('option', {value: ''}, t('all')),
      section === 'breath' ? element('option', {value: 'no-holds'}, t('noIntentionalHolds')) : [],
      ...levels.map(([value, label]) => element('option', {value}, translated(label))));
    $('library-level').value = level;
    $('library-search').value = query;
    $('library-search').placeholder = t('searchPlaceholder');
  }
  function renderBrowse() {
    renderTabs(); renderFilters();
    if (section === 'books') renderBooks();
    else if (section === 'sources') renderSources();
    else renderCards();
  }
  function openItem(id, push) {
    const item = byId.get(id);
    if (!item) {$('navigation-status').textContent = t('itemNotFound'); return;}
    section = item.kind; activeItem = id; query = ''; group = ''; level = '';
    $('navigation-status').textContent = ''; updateURL(push); renderBrowse();
    requestAnimationFrame(() => {
      const card = $('card-' + id);
      if (!card) return;
      card.open = true;
      card.querySelector('summary').focus({preventScroll: true});
      card.scrollIntoView({behavior: 'auto', block: 'start'});
    });
  }
  function renderLanguage() {
    document.documentElement.lang = language;
    document.documentElement.dataset.language = language;
    document.title = translated(D.library.meta.title) + ' · ' + (language === 'pa' ? 'ਗੁਰਬਾਣੀ ਸਿੱਖਣ ਦਾ ਭੰਡਾਰ' : 'Gurbani Learning Library');
    $('library-language').value = language;
    document.querySelectorAll('[data-i18n]').forEach(node => {node.textContent = t(node.dataset.i18n);});
    $('library-notice').textContent = translated(D.library.meta.notice);
    $('gurmat-links').setAttribute('aria-label', t('gurmatNavigation'));
    $('gurmat-links').replaceChildren(...D.library.meta.gurmatLinks.filter(link => ['gurmat-breath.html', 'simran.html'].includes(link.href)).map(link => element('a', {href: localHref(link.href)}, translated(link.label))));
    $('header-guide').href = localHref('breathing.html');
    document.querySelectorAll('a[href="meditation.html"], a[href^="meditation.html?"]').forEach(link => {link.href = localHref('meditation.html');});
    $('library-stats').setAttribute('aria-label', t('libraryContents'));
    $('library-stats').replaceChildren(...SECTIONS.map(([kind, file]) => element('span', {class: 'stat'}, element('strong', {}, number(D[file].items.length)), t(kind))));
    $('library-tabs').setAttribute('aria-label', t('libraryNavigation'));
    $('starting-links').replaceChildren(
      element('button', {class: 'starting-link', type: 'button', onclick: () => openItem('before-you-begin', true)}, t('startBefore')),
      element('button', {class: 'starting-link', type: 'button', onclick: () => {
        section = 'breath'; group = ''; level = 'gentle'; query = ''; activeItem = ''; updateURL(true); renderBrowse();
        $('library-search').focus({preventScroll: true}); $('library-content').scrollIntoView({behavior: 'auto'});
      }}, t('startGentle')),
      element('button', {class: 'starting-link', type: 'button', onclick: () => openItem('gentle-chair', true)}, t('startChair')),
      element('button', {class: 'starting-link', type: 'button', onclick: () => openItem('what-research-shows', true)}, t('startScience')));
    renderBrowse();
  }
  function fail() {
    document.documentElement.lang = language;
    document.documentElement.dataset.language = language;
    $('library-results').replaceChildren(element('div', {class: 'empty-state', role: 'alert'}, element('h3', {}, t('loadError')), element('p', {}, t('loadErrorCopy'))));
  }
  try {
    if (!D || D.library?.schema !== 'glp.yoga-library.v1') throw new Error('Missing library data');
    for (const [, file] of SECTIONS) {
      if (!Array.isArray(D[file]?.items)) throw new Error('Missing library section');
      for (const item of D[file].items) {
        if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.id) || byId.has(item.id)) throw new Error('Invalid library entry');
        byId.set(item.id, item);
      }
    }
    for (const source of D.sources.sources) sourceById.set(source.id, source);
    let hashItem = location.hash.startsWith('#card-') ? location.hash.slice(6) : '';
    try {hashItem = decodeURIComponent(hashItem);} catch { /* A malformed link must not prevent browsing. */ }
    const initialItem = params.get('item') || hashItem;
    if (initialItem && byId.has(initialItem)) {activeItem = initialItem; section = byId.get(initialItem).kind;}
    $('library-language').addEventListener('change', event => {
      language = event.target.value === 'pa' ? 'pa' : 'en'; updateURL(false); renderLanguage();
    });
    $('library-search').addEventListener('input', event => {query = event.target.value; activeItem = ''; section === 'sources' ? renderSources() : renderCards();});
    $('library-group').addEventListener('change', event => {group = event.target.value; activeItem = ''; section === 'sources' ? renderSources() : renderCards();});
    $('library-level').addEventListener('change', event => {level = event.target.value; activeItem = ''; renderCards();});
    $('clear-filters').addEventListener('click', () => {query = ''; group = ''; level = ''; renderBrowse(); $('library-search').focus();});
    window.addEventListener('popstate', () => {
      const next = new URLSearchParams(location.search);
      language = next.get('lang') === 'pa' ? 'pa' : 'en';
      section = [...SECTIONS.map(([kind]) => kind), 'books', 'sources'].includes(next.get('section')) ? next.get('section') : 'breath';
      activeItem = byId.has(next.get('item')) ? next.get('item') : '';
      if (activeItem) section = byId.get(activeItem).kind;
      query = ''; group = ''; level = ''; renderLanguage();
      if (activeItem) requestAnimationFrame(() => $('card-' + activeItem)?.scrollIntoView({behavior: 'auto', block: 'start'}));
    });
    renderLanguage();
    for (const id of ['library-language', 'library-search', 'library-group', 'library-level']) $(id).disabled = false;
    if (initialItem) {
      if (byId.has(initialItem)) openItem(initialItem, false);
      else $('navigation-status').textContent = t('itemNotFound');
    }
  } catch (error) {
    fail();
    console.error('Yoga library could not initialize:', error instanceof Error ? error.message : 'Unknown error');
  }
})();
