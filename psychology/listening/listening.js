/* Mind Library listening room.
   Speaks a narration script aloud with one of the device's own on-device
   voices, one sentence at a time, and marks the sentence being spoken.

   Promises this file keeps, and tests/mind-listening*.mjs check:
   - The voice reads from the register of narration scripts
     (spoken-scripts.js), never from the page. A line is spoken only when the
     page names a script and version in the register, the line's number is in
     that script, and the page shows exactly the script's words. Anything
     else is refused and shown in silence.
   - It never hands Gurmukhi script, or anything marked data-gurbani, to a
     synthetic voice, even if a script were to hold it.
   - It uses only voices the browser reports as on-device (localService).
     With none, it stays silent rather than use an online voice.
   - It stores nothing, sends nothing and asks the network for nothing.
   - With no voice available it still works: the sentences pace silently.
   - The page stays ordinary text for a screen reader. The light is optional
     and is never the only sign of what is happening. */
(function () {
  'use strict';

  var doc = document;
  var synth = ('speechSynthesis' in window && typeof window.SpeechSynthesisUtterance === 'function') ? window.speechSynthesis : null;
  var steps = Array.prototype.slice.call(doc.querySelectorAll('[data-step]'));
  var calm = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var GURMUKHI = /[\u0A00-\u0A7F]/;
  var NOVELTY = /^(albert|bad news|good news|bahh|bells|boing|bubbles|cellos|wobble|jester|organ|superstar|trinoids|whisper|zarvox|junior|ralph|fred|kathy|eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley)\b/i;
  var QUIET_MS = 5000;
  var PACES = ' The sentences will pace silently instead.';
  var NO_LOCAL = 'This browser offers no on-device English voice. The page stays silent rather than send the words to an online voice.' + PACES;

  /* The script this page may speak: named by the page, found in the register, same version. */
  var holder = doc.querySelector('[data-script]');
  var register = window.GLP_SPOKEN_SCRIPTS || null;
  var scriptId = holder ? String(holder.getAttribute('data-script') || '') : '';
  var scriptVersion = holder ? Number(holder.getAttribute('data-script-version')) : NaN;
  var entry = (register && scriptId && Object.prototype.hasOwnProperty.call(register, scriptId)) ? register[scriptId] : null;
  if (entry && (entry.version !== scriptVersion || !Array.isArray(entry.lines))) { entry = null; }

  var state = {
    i: 0, playing: false, waiting: false,
    mode: (synth && entry) ? 'voice' : 'silent', silentWhy: '',
    rate: 1, voice: null, chosen: '', all: [],
    token: 0, timer: null, guard: null, keep: null,
    heard: null, cancelled: 0
  };

  function byId(id) { return doc.getElementById(id); }
  function setText(id, text) { var el = byId(id); if (el) { el.textContent = text; } }
  function kindOf(el) { return el ? el.getAttribute('data-step') : ''; }
  function textOf(el) { return el.textContent.replace(/\s+/g, ' ').trim(); }
  function words(text) { return text.split(/\s+/).filter(Boolean).length; }
  function isLocal(v) { return !!v && v.localService === true; }

  function isScripture(el, shown) {
    return GURMUKHI.test(shown) || !!(el && el.closest && el.closest('[data-gurbani]'));
  }

  /* The rule that matters most. Returns the script's own words for this line,
     or null. Unknown content, a changed page and scripture are all refused. */
  function approvedText(el) {
    if (!entry || !el) { return null; }
    var raw = el.getAttribute('data-line');
    if (raw === null || !/^\d+$/.test(raw)) { return null; }
    var n = Number(raw);
    if (n >= entry.lines.length) { return null; }
    var text = entry.lines[n];
    if (typeof text !== 'string' || !text || textOf(el) !== text) { return null; }
    if (isScripture(el, text)) { return null; }
    return text;
  }

  function note(text) {
    var el = byId('ls-note');
    if (!el) { return; }
    el.textContent = text;
    el.hidden = !text;
  }

  function clearTimers() {
    if (state.timer) { clearTimeout(state.timer); state.timer = null; }
    if (state.guard) { clearTimeout(state.guard); state.guard = null; }
  }

  /* Cancel only when something is speaking, and remember when: Safari can lose
     the signals of a sentence queued straight after a cancel. */
  function cancelSpeech() {
    if (!synth) { return; }
    try {
      if (synth.speaking || synth.pending) { synth.cancel(); state.cancelled = Date.now(); }
    } catch (e) { /* nothing to cancel */ }
  }

  function hush() {
    state.token += 1;
    clearTimers();
    cancelSpeech();
  }

  function paint() {
    steps.forEach(function (el, n) {
      var now = (state.playing || state.waiting) && n === state.i;
      el.classList.toggle('ls-now', now);
      el.classList.toggle('ls-done', n < state.i);
      if (now) { el.setAttribute('aria-current', 'true'); } else { el.removeAttribute('aria-current'); }
    });
    var light = byId('ls-light');
    if (light) {
      var el = steps[state.i];
      var hushed = !!el && (kindOf(el) === 'quiet' || el.hasAttribute('data-refused'));
      light.classList.toggle('ls-speaking', state.playing && !!el && kindOf(el) === 'say' && !hushed);
      light.classList.toggle('ls-quiet', state.playing && hushed);
    }
    var label = 'Listen';
    if (state.playing) { label = 'Pause'; }
    else if (state.i >= steps.length && steps.length) { label = 'Listen again'; }
    else if (state.i > 0 || state.waiting) { label = 'Resume'; }
    setText('ls-toggle', label);
    setText('ls-toggle-bar', label);
  }

  function reveal(el) {
    var box = el && el.closest ? el.closest('details') : null;
    if (box && !box.open) { box.open = true; }
  }

  function bring(el) {
    if (!el || !el.scrollIntoView) { return; }
    try { el.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }); }
    catch (e) { el.scrollIntoView(); }
  }

  function pace(text) {
    var t = ++state.token;
    setText('ls-status', 'Pacing silently');
    var ms = Math.max(1600, words(text) * 60000 / (165 * state.rate));
    state.timer = setTimeout(function () { if (t === state.token) { advance(); } }, ms);
  }

  function goSilent(message, text, why) {
    state.mode = 'silent';
    state.silentWhy = why || 'no-sound';
    if (state.silentWhy === 'no-sound') { state.heard = false; }
    cancelSpeech();
    note(message);
    report();
    if (state.playing && typeof text === 'string') { pace(text); }
  }

  function speak(text, done) {
    var t = ++state.token;
    var u = new window.SpeechSynthesisUtterance(text);
    u.voice = state.voice;
    u.lang = state.voice.lang;
    u.rate = state.rate;
    var began = false;
    u.onstart = function () {
      began = true;
      if (state.heard !== true) { state.heard = true; report(); }
      if (t !== state.token) { return; }
      setText('ls-status', 'Speaking');
      /* Some phones never report the end of a sentence. Move on after a generous wait. */
      var limit = words(text) * 60000 / (150 * state.rate) * 2.2 + 2500;
      state.guard = setTimeout(function () { if (t === state.token) { done(); } }, limit);
    };
    u.onend = function () { if (t === state.token) { done(); } };
    u.onerror = function (ev) {
      if (t !== state.token) { return; }
      var why = ev && ev.error ? String(ev.error) : 'unknown';
      if (why === 'interrupted' || why === 'canceled') { return; }
      goSilent((why === 'not-allowed' ? 'This browser did not allow the voice.' : 'The voice stopped (' + why + ').') + PACES, text);
    };
    state.keep = u;
    var go = function () {
      if (t !== state.token) { return; }
      try { synth.speak(u); }
      catch (e) { goSilent('This browser blocked the voice.' + PACES, text); return; }
      state.timer = setTimeout(function () {
        if (t !== state.token || began) { return; }
        var busy = false;
        try { busy = !!synth.speaking; } catch (e) { busy = false; }
        if (!busy) {
          goSilent('No voice started in this browser.' + PACES + ' To hear the voice, open this page in Safari and check that the phone is not on silent.', text);
          return;
        }
        /* The phone says it is speaking but sent no start signal. Keep time by the clock. */
        if (state.heard === null) { state.heard = 'unsure'; report(); }
        setText('ls-status', 'Speaking');
        var rest = Math.max(800, words(text) * 60000 / (150 * state.rate) * 1.3 - 4500);
        state.guard = setTimeout(function () { if (t === state.token) { done(); } }, rest);
      }, 4500);
    };
    /* The first call must run inside the tap itself. Only wait just after a cancel. */
    cancelSpeech();
    if (Date.now() - state.cancelled < 260) { setTimeout(go, 260); } else { go(); }
  }

  function advance() {
    if (!state.playing) { return; }
    state.i += 1;
    step();
  }

  function finish() {
    state.playing = false;
    state.i = steps.length;
    hush();
    setText('ls-status', 'Finished');
    paint();
  }

  function quiet(message) {
    cancelSpeech();
    var t = ++state.token;
    setText('ls-status', message);
    state.timer = setTimeout(function () { if (t === state.token) { advance(); } }, QUIET_MS);
  }

  function step() {
    clearTimers();
    if (state.i >= steps.length) { finish(); return; }
    var el = steps[state.i];
    var kind = kindOf(el);
    state.waiting = false;
    reveal(el);
    if (kind === 'wait') {
      hush();
      state.playing = false;
      state.waiting = true;
      setText('ls-status', 'Your turn');
      paint();
      bring(el);
      return;
    }
    var shown = textOf(el);
    if (!entry) {
      /* No script this room may speak: the voice is never used. */
      paint();
      bring(el);
      pace(shown);
      return;
    }
    var scripture = kind !== 'say' || isScripture(el, shown);
    var text = scripture ? null : approvedText(el);
    if (text === null) { el.setAttribute('data-refused', scripture ? 'silent' : 'unknown'); }
    paint();
    bring(el);
    if (text === null) { quiet(scripture ? 'The voice is silent here' : 'Not in the approved script, so not spoken'); return; }
    if (state.mode !== 'voice') { pace(text); return; }
    if (!state.voice) { goSilent(NO_LOCAL, text, 'no-local-voice'); return; }
    speak(text, advance);
  }

  function play() {
    if (!steps.length) { return; }
    if (state.i >= steps.length) { state.i = 0; }
    state.playing = true;
    step();
  }

  function pause() {
    state.playing = false;
    hush();
    setText('ls-status', 'Paused');
    paint();
  }

  function toggle() {
    if (state.playing) { pause(); return; }
    if (state.waiting) { state.waiting = false; state.i += 1; }
    play();
  }

  function jump(n) {
    if (!steps.length) { return; }
    hush();
    state.waiting = false;
    state.i = Math.max(0, Math.min(steps.length - 1, n));
    if (state.playing) { step(); }
    else { reveal(steps[state.i]); paint(); bring(steps[state.i]); setText('ls-status', 'Ready'); }
  }

  /* Voices. Only on-device voices are ever listed or used. */
  function score(v) {
    var s = 0;
    var nav = String(navigator.language || 'en-US').toLowerCase();
    var lang = String(v.lang || '').replace('_', '-').toLowerCase();
    if (NOVELTY.test(v.name)) { s -= 6; }
    if (/enhanced|premium|natural|neural|siri/i.test(v.name)) { s += 3; }
    if (lang === nav) { s += 2; }
    if (lang === 'en-us') { s += 1; }
    if (v.default) { s += 1; }
    return s;
  }

  function langIs(v, code) {
    return new RegExp('^' + code + '([-_]|$)', 'i').test(String(v.lang || ''));
  }

  function names(list, max, place) {
    if (!list.length) { return 'None shared with this page'; }
    var shown = list.slice(0, max).map(function (v) {
      return v.name + ' (' + v.lang + (place ? (isLocal(v) ? ', on-device' : ', online') : '') + ')';
    });
    return shown.join(', ') + (list.length > max ? ', and ' + (list.length - max) + ' more' : '');
  }

  function option(value, label) {
    var o = doc.createElement('option');
    o.value = value;
    o.textContent = label;
    return o;
  }

  function loadVoices() {
    if (!synth) { report(); return; }
    var all = [];
    try { all = synth.getVoices() || []; } catch (e) { all = []; }
    state.all = all;
    var local = all.filter(function (v) { return langIs(v, 'en') && isLocal(v); });
    local.sort(function (a, b) { return score(b) - score(a); });
    var choice = state.chosen;
    if (!local.some(function (v) { return v.voiceURI === choice; })) { choice = local.length ? local[0].voiceURI : ''; }
    var select = byId('ls-voice');
    if (select) {
      while (select.firstChild) { select.removeChild(select.firstChild); }
      if (!local.length) { select.appendChild(option('', 'No on-device English voice')); }
      local.forEach(function (v) { select.appendChild(option(v.voiceURI, v.name + ' (' + v.lang + ')')); });
      select.value = choice;
    }
    state.chosen = choice;
    state.voice = local.filter(function (v) { return v.voiceURI === choice; })[0] || null;
    if (state.mode === 'silent' && state.silentWhy === 'no-local-voice' && state.voice && entry) {
      state.mode = 'voice';
      state.silentWhy = '';
      note('');
    }
    report();
  }

  /* What this device shares with the page. Shown at the foot of each piece. */
  function report() {
    if (!byId('ls-check')) { return; }
    var all = state.all || [];
    var heard = 'Not tried yet. Tap Listen.';
    if (state.heard === true) { heard = 'Yes'; }
    else if (state.heard === false) { heard = 'No. This browser stayed silent.'; }
    else if (state.heard === 'unsure') { heard = 'The phone did not confirm it.'; }
    setText('ls-c-speech', synth ? 'Yes' : 'No. This browser has no speech feature.');
    setText('ls-c-en', names(all.filter(function (v) { return langIs(v, 'en') && isLocal(v); }), 6, false));
    setText('ls-c-remote', names(all.filter(function (v) { return langIs(v, 'en') && !isLocal(v); }), 6, false));
    setText('ls-c-pa', names(all.filter(function (v) { return langIs(v, 'pa'); }), 4, true));
    setText('ls-c-hi', names(all.filter(function (v) { return langIs(v, 'hi'); }), 4, true));
    setText('ls-c-heard', heard);
  }

  /* Wiring */
  function on(id, handler) {
    var el = byId(id);
    if (el) { el.addEventListener('click', handler); }
  }

  on('ls-toggle', toggle);
  on('ls-toggle-bar', toggle);
  on('ls-prev', function () { jump(state.i - 1); });
  on('ls-next', function () { jump(state.i + 1); });

  steps.forEach(function (el, n) {
    var kind = kindOf(el);
    if (kind === 'say') {
      /* A pointer convenience only. The sentence stays plain text for a screen reader,
         and Back, Skip and Listen do the same job from the keyboard. */
      el.addEventListener('click', function () {
        hush();
        state.waiting = false;
        state.i = n;
        play();
      });
    }
    if (kind === 'wait') {
      var go = el.querySelector('[data-continue]');
      if (go) {
        go.addEventListener('click', function () {
          state.waiting = false;
          state.i = n + 1;
          play();
        });
      }
    }
  });

  Array.prototype.forEach.call(doc.querySelectorAll('.ls-chip'), function (chip) {
    chip.addEventListener('click', function () {
      state.rate = Number(chip.getAttribute('data-rate')) || 1;
      Array.prototype.forEach.call(doc.querySelectorAll('.ls-chip'), function (other) {
        other.setAttribute('aria-pressed', other === chip ? 'true' : 'false');
      });
      if (state.playing) { hush(); step(); }
    });
  });

  var voiceSelect = byId('ls-voice');
  if (voiceSelect) {
    voiceSelect.addEventListener('change', function () {
      state.chosen = voiceSelect.value;
      state.voice = (state.all || []).filter(function (v) { return v.voiceURI === state.chosen && isLocal(v) && langIs(v, 'en'); })[0] || null;
      if (state.mode === 'silent' && synth && entry && state.voice) { state.mode = 'voice'; state.silentWhy = ''; state.heard = null; note(''); report(); }
      if (state.playing) { hush(); step(); }
    });
  }

  var lightSwitch = byId('ls-light-on');
  if (lightSwitch) {
    lightSwitch.addEventListener('change', function () {
      var light = byId('ls-light');
      if (light) { light.hidden = !lightSwitch.checked; }
    });
  }

  if (steps.length && !entry) {
    note('This page does not name a narration script this room may speak, so the voice stays silent.' + PACES);
  } else if (!synth) {
    note('This browser has no speech feature.' + PACES + ' To hear the voice, open this page in Safari.');
  }
  if (synth) {
    try { synth.addEventListener('voiceschanged', loadVoices); }
    catch (e) { try { synth.onvoiceschanged = loadVoices; } catch (e2) { /* the timers below still load the list */ } }
    /* Phones often fill the voice list late and without announcing it. */
    [300, 1000, 2500].forEach(function (ms) { setTimeout(loadVoices, ms); });
  }
  doc.documentElement.classList.add('ls-ready');
  loadVoices();
  paint();

  window.addEventListener('pagehide', function () { hush(); });
}());
