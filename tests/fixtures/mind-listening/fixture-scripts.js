/* Register for the listening engine's refusal fixtures. Test data only.
   The Punjabi line is an everyday sentence ("this is an ordinary remark
   written in Punjabi"), not Gurbani. No scripture is stored in a test file.
   Lines 1 and 2 are in this register on purpose: the engine must refuse
   Gurmukhi script and anything marked data-gurbani even when a script holds it. */
(function () {
  'use strict';
  window.GLP_SPOKEN_SCRIPTS = Object.freeze({
    fixture: Object.freeze({version: 1, status: 'draft', lines: Object.freeze([
      'This sentence may be spoken.',
      'ਇਹ ਪੰਜਾਬੀ ਵਿੱਚ ਲਿਖੀ ਆਮ ਗੱਲ ਹੈ।',
      'A stand-in for a line of scripture, written in English letters.',
      'This sentence is in the script.',
      'This sentence may be spoken too.'
    ])})
  });
}());
