// Mind Library listening room: what this lane adds, the one existing file it
// edits, and what it must not touch.
//
// LISTENING_PARENT is the commit this lane was built on: the idea pages
// (PR 98). When the lane is moved onto another base, change it here and
// nowhere else.
import {IDEAS_ORDER} from './mind-ideas-inventory.mjs';

export const LISTENING_PARENT = 'f9fbe75ecd4fd042fe1cd2e7a54f7e4456657f02';
export const LISTENING_ROOT = 'psychology/listening/';
export const LISTENING_PIECES = [...IDEAS_ORDER];
export const LISTENING_PIECE_HTML = LISTENING_PIECES.map(id => LISTENING_ROOT + id + '.html');
export const LISTENING_SHELF = LISTENING_ROOT + 'index.html';
export const LISTENING_HTML = [LISTENING_SHELF, ...LISTENING_PIECE_HTML].sort();
export const LISTENING_ENGINE = LISTENING_ROOT + 'listening.js';
export const LISTENING_STYLE = LISTENING_ROOT + 'listening.css';
// The narration scripts are the only source of spoken words. The register is generated from them and is the only place the engine reads them from.
export const LISTENING_SCRIPTS = LISTENING_PIECES.map(id => LISTENING_ROOT + 'scripts/' + id + '.json');
export const LISTENING_REGISTER = LISTENING_ROOT + 'spoken-scripts.js';
export const LISTENING_APPLICATION = [...LISTENING_HTML, ...LISTENING_SCRIPTS, LISTENING_REGISTER, LISTENING_ENGINE, LISTENING_STYLE, LISTENING_ROOT + 'catalog.json'].sort();
// Everything this lane may add.
export const LISTENING_ALLOWED_ADDITIONS = [
  /^psychology\/listening\//, /^tools\/build-mind-listening\.py$/, /^tools\/mind-listening-inventory\.mjs$/,
  /^tests\/mind-listening(?:-browser)?\.mjs$/, /^tests\/fixtures\/mind-listening\//, /^docs\/mind-listening\//, /^evidence\/mind-listening\//,
];
// The one existing file this lane edits, so the idea lane's own "adds files
// only" check sets this lane's declared files aside. tests/mind-listening.mjs
// proves that undoing the edit gives back the parent's exact bytes.
export const LISTENING_MODIFIED = ['tests/mind-ideas.mjs'];
export const listeningOwns = name => LISTENING_MODIFIED.includes(name) || LISTENING_ALLOWED_ADDITIONS.some(rule => rule.test(name));
const policy = script => "default-src 'none'; script-src " + script + "; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'none'; media-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-src 'none'";
// A piece may run exactly two scripts, both its own: the register of narration scripts and the engine. The shelf runs none.
export const LISTENING_CSP_PIECE = policy("'self'");
export const LISTENING_CSP_SHELF = policy("'none'");
