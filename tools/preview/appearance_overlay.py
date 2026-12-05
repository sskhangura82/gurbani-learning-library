"""Exact, preview-only appearance adapters for the frozen integrated source.

No source file is edited by this module. Each adapted executable must match its
immutable input digest, and every replacement must have exactly one anchor.
The source-reader source and bundle receive the identical replacement handler;
the rest of each file remains byte-identical. All other files pass through.
"""

from hashlib import sha256
import json
import re
from pathlib import Path


APPEARANCE_BASELINE = "086c3177d0a448fdb33adab615cfd94f6ff36f57"
PAGE_FAMILIES = {
    "index.html": "home",
    "start.html": "home",
    "welcome.html": "home",
    "preview.html": "home",
    "nitnem/index.html": "nitnem",
    "salok-kabir/index.html": "nitnem",
    "salok-farid/index.html": "nitnem",
    "salok-mahalla9/index.html": "nitnem",
    "full-japji.html": "continuous",
    "sukhmani.html": "continuous",
    "collections/sggs/index.html": "source",
    "collections/dasam/read.html": "source",
    "collections/dasam/index.html": "collections",
    "psychology/index.html": "collections",
    "psychology/attention.html": "collections",
    "psychology/emotion-regulation.html": "collections",
    "psychology/intellectual-humility.html": "collections",
    "pauri-2-lesson.html": "lesson",
    "hukamnama/index.html": "hukamnama",
    "listen/index.html": "listen",
    "knowledge/index.html": "knowledge",
    "private-library/index.html": "private",
    "articles/index.html": "articles",
    "articles/article.html": "articles",
    "meditation.html": "meditation",
    "breathing.html": "breathing",
    "practice-sources.html": "practice-sources",
    "gurmat-breath.html": "gurmat-breath",
    "gurdwara.html": "arrival",
    "gurdwaras.html": "places",
    "simran.html": None,
}
PSYCHOLOGY_PAGES = json.loads((Path(__file__).parent / "psychology-pages.json").read_text())
if len(PSYCHOLOGY_PAGES) != 384 or len(set(PSYCHOLOGY_PAGES)) != 384:
    raise ValueError("Incomplete Psychology Room appearance inventory")
PAGE_FAMILIES.update({name: "psychology-room" for name in PSYCHOLOGY_PAGES})
COURSE_PAGES = json.loads((Path(__file__).parent / "course-pages.json").read_text())
if len(COURSE_PAGES) != 152 or len(set(COURSE_PAGES)) != 152:
    raise ValueError("Incomplete Mind course appearance inventory")
SCIENCE_PAGES = json.loads((Path(__file__).parent / "science-pages.json").read_text())
if len(SCIENCE_PAGES) != 264 or len(set(SCIENCE_PAGES)) != 264:
    raise ValueError("Incomplete connected learning appearance inventory")
# Draft learning modules registered once in tools/learning-modules.json (the
# module rooms, the start page, Living Wisdom and the World Wisdom library). This
# list is generated from that registry and tests/learning-modules.mjs checks the
# two are identical, so the count follows the registry instead of a literal.
LEARNING_PAGES = json.loads((Path(__file__).parent / "learning-pages.json").read_text())
GURMAT_STEMS = ("index", "mind-and-haumai", "five-thieves", "naam-and-attention",
                "hukam-and-responsibility", "virtues-in-life", "seva-and-sangat",
                "daily-path", "words-in-context", "sources")
GURMAT_PAGES = frozenset("gurmat/" + stem + suffix + ".html"
                         for stem in GURMAT_STEMS for suffix in ("", "-pa"))
if (not LEARNING_PAGES or len(set(LEARNING_PAGES)) != len(LEARNING_PAGES)
        or not all(isinstance(name, str) and (re.fullmatch(r"(?:psychology/[a-z0-9-]+|wisdom)/[a-z0-9-]+\.html", name) or name in GURMAT_PAGES) for name in LEARNING_PAGES)
        or not GURMAT_PAGES.issubset(LEARNING_PAGES)
        or set(LEARNING_PAGES) & set(PSYCHOLOGY_PAGES + COURSE_PAGES + SCIENCE_PAGES)):
    raise ValueError("Incomplete or overlapping learning-module appearance inventory")
STATIC_LEARNING_PAGES = frozenset(COURSE_PAGES + SCIENCE_PAGES + LEARNING_PAGES)
PAGE_FAMILIES.update({name: "psychology-room" for name in STATIC_LEARNING_PAGES})
PAGE_FAMILIES.update({name: "gurmat" for name in GURMAT_PAGES})
NATIVE_CONTROL_PAGES = frozenset(name for name, family in PAGE_FAMILIES.items()
                                 if name not in STATIC_LEARNING_PAGES and family in {"home", "nitnem", "continuous", "source", "lesson", "psychology-room"})


def appearance_page(relative: str) -> str | None:
    """Return the reviewed CSS family, or None for unchanged Simran."""
    if relative not in PAGE_FAMILIES:
        raise ValueError("Unreviewed appearance page: " + relative)
    return PAGE_FAMILIES[relative]


def appearance_has_native_control(relative: str) -> bool:
    if relative not in PAGE_FAMILIES:
        raise ValueError("Unreviewed appearance page: " + relative)
    return relative in NATIVE_CONTROL_PAGES


BASELINE_SHA256 = {
    "js/home.js": "30e2072bbefa48b407c14582d82a21dec1281a375275ad4d0b9796dd97125cc4",
    "qa-home.js": "5bb155ff50d683f0508558b42ec2297f8980288d36719455b62b4c9e2f699b05",
    "nitnem/appearance.js": "38cbe64a0f2e2302ea48f74085ac437d01096d4fa89729415fb501b6f8ceb5cc",
    "js/japji-full.js": "1abf26b1aa39df4024605624a69aeb9a65021978d5e512b4fbe84562ba33e20f",
    "js/sukhmani-reader.js": "2deaff782567dd7d57bd2d19d37fc47c0242c2faecdea5c0bd15fc4466f04fe9",
    "collections/source-reader/reader.mjs": "6343d0c25b6eea278cd26f1ad4daf3d229dac422fd46972d160e77b1c9434709",
    "collections/source-reader/reader.bundle.mjs": "9e21f46d95a8ade467f5e865ab47a545b3e75f2be35264fcb4311e2acba904be",
    "js/app.js": "fe18e2b5846dd329a0ab2d49fb3f30f7557bcc1ba9c676e70d649d1409aeae55",
}

NITNEM_DELEGATE = """if(window.GLP_APPEARANCE?.previewShared){
 const previewAppearance=window.GLP_APPEARANCE;
 function connectPreviewAppearance(){
  previewAppearance.refresh();
  document.querySelectorAll('[data-appearance]').forEach(button=>button.addEventListener('click',()=>previewAppearance.set(button.dataset.appearance)));
  const header=document.querySelector('.appearance-header');
  if(header){
   const measure=()=>document.documentElement.style.setProperty('--appearance-header-height',Math.ceil(header.getBoundingClientRect().height)+'px');
   measure();
   if('ResizeObserver' in window)new ResizeObserver(measure).observe(header);
   else window.addEventListener('resize',measure);
  }
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',connectPreviewAppearance,{once:true});else connectPreviewAppearance();
 return;
}
const KEY='glp001.nitnem.appearance.v1';"""

SOURCE_READER_OLD = """$('source-theme').addEventListener('click', event => {
  const current = root.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  root.dataset.theme = current === 'dark' ? 'light' : 'dark';
  event.currentTarget.setAttribute('aria-pressed', String(root.dataset.theme === 'dark'));
  event.currentTarget.textContent = root.dataset.theme === 'dark' ? 'Day appearance' : 'Night appearance';
});"""
SOURCE_BUNDLE_OLD = """$("source-theme").addEventListener("click", (event) => {
  const current = root.dataset.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  root.dataset.theme = current === "dark" ? "light" : "dark";
  event.currentTarget.setAttribute("aria-pressed", String(root.dataset.theme === "dark"));
  event.currentTarget.textContent = root.dataset.theme === "dark" ? "Day appearance" : "Night appearance";
});"""
SOURCE_READER_SHARED = """function syncPreviewAppearance() {
  const dark = window.GLP_APPEARANCE.get() === 'amrit';
  root.dataset.theme = dark ? 'dark' : 'light';
  $('source-theme').setAttribute('aria-pressed', String(dark));
  $('source-theme').textContent = dark ? 'Day appearance' : 'Night appearance';
}
$('source-theme').addEventListener('click', () => {
  window.GLP_APPEARANCE.set(window.GLP_APPEARANCE.get() === 'amrit' ? 'day' : 'amrit');
});
window.addEventListener('glp:appearance', syncPreviewAppearance);
syncPreviewAppearance();"""

JAPJI_APPEARANCE_OLD = """function applyAppearance(){document.documentElement.dataset.theme=state.theme;const themeMeta=document.querySelector('meta[name="theme-color"]');if(themeMeta)themeMeta.content=state.theme==='amrit'?'#111929':'#faf6ec';document.documentElement.dataset.radiance=String(state.radiance);document.documentElement.style.setProperty('--gurmukhi-size',state.size+'px');}"""
JAPJI_APPEARANCE_NEW = """function applyAppearance(){const theme=window.GLP_APPEARANCE.get();document.documentElement.dataset.theme=theme;const themeMeta=document.querySelector('meta[name="theme-color"]');if(themeMeta)themeMeta.content=theme==='amrit'?'#111929':'#faf6ec';document.documentElement.dataset.radiance=String(state.radiance);document.documentElement.style.setProperty('--gurmukhi-size',state.size+'px');}
window.addEventListener('glp:appearance',()=>{applyAppearance();const select=$('set-theme');if(select)select.value=window.GLP_APPEARANCE.get();});"""
SUKHMANI_APPEARANCE_OLD = """function appearance(){document.documentElement.dataset.theme=state.theme;document.documentElement.style.setProperty('--gurmukhi-size',state.size+'px');document.body.dataset.depth=state.mode;document.body.dataset.pronunciation=String(state.pronunciation);$('teaching-note').hidden=state.mode==='read';document.querySelector('meta[name="theme-color"]').content=state.theme==='amrit'?'#111929':'#faf6ec';for(const b of document.querySelectorAll('.modes button'))b.setAttribute('aria-pressed',String(b.dataset.depth===state.mode));}"""
SUKHMANI_APPEARANCE_NEW = """function appearance(){const theme=window.GLP_APPEARANCE.get();document.documentElement.dataset.theme=theme;document.documentElement.style.setProperty('--gurmukhi-size',state.size+'px');document.body.dataset.depth=state.mode;document.body.dataset.pronunciation=String(state.pronunciation);$('teaching-note').hidden=state.mode==='read';document.querySelector('meta[name="theme-color"]').content=theme==='amrit'?'#111929':'#faf6ec';for(const b of document.querySelectorAll('.modes button'))b.setAttribute('aria-pressed',String(b.dataset.depth===state.mode));}
 window.addEventListener('glp:appearance',()=>{appearance();const select=$('sk-theme');if(select)select.value=window.GLP_APPEARANCE.get();});"""

# These substitutions change only appearance ownership, never scripture,
# teaching, network, learning persistence, timing, keyboard or disclosure code.
EXACT_REPLACEMENTS = {
    "js/home.js": (
        ("""let theme=null;
try{const saved=localStorage.getItem(KEY);if(saved==='day'||saved==='amrit')theme=saved;
else{const reader=JSON.parse(localStorage.getItem('glp001.continuous.v2')||'null');if(reader?.theme==='day'||reader?.theme==='amrit')theme=reader.theme;}}
catch(_){}
if(!theme)theme=(new Date().getHours()<6||new Date().getHours()>=19)?'amrit':'day';""",
         "let theme=window.GLP_APPEARANCE.get();"),
        ("function apply(){document.body.dataset.theme=theme;", "function apply(){theme=window.GLP_APPEARANCE.get();document.body.dataset.theme=theme;"),
        ("button.addEventListener('click',()=>{theme=theme==='amrit'?'day':'amrit';apply();try{localStorage.setItem(KEY,theme);}catch(_){}});",
         "button.addEventListener('click',()=>window.GLP_APPEARANCE.set(window.GLP_APPEARANCE.get()==='amrit'?'day':'amrit'));\nwindow.addEventListener('glp:appearance',apply);"),
    ),
    "qa-home.js": (
        ("""  let theme = 'amrit';
  try {
    const saved = localStorage.getItem(key);
    if (saved === 'day' || saved === 'amrit') theme = saved;
    else localStorage.setItem(key, theme);
  } catch (_) {}""", "  let theme = window.GLP_APPEARANCE.get();"),
        ("  function apply() {\n    const dark", "  function apply() {\n    theme = window.GLP_APPEARANCE.get();\n    const dark"),
        ("""  button.addEventListener('click', () => {
    theme = theme === 'amrit' ? 'day' : 'amrit';
    apply();
    try { localStorage.setItem(key, theme); } catch (_) {}
  });""", """  button.addEventListener('click', () => {
    window.GLP_APPEARANCE.set(window.GLP_APPEARANCE.get() === 'amrit' ? 'day' : 'amrit');
  });
  window.addEventListener('glp:appearance', apply);"""),
    ),
    "nitnem/appearance.js": (("const KEY='glp001.nitnem.appearance.v1';", NITNEM_DELEGATE),),
    "js/japji-full.js": (
        (JAPJI_APPEARANCE_OLD, JAPJI_APPEARANCE_NEW),
        ("$('set-theme').value=state.theme;", "$('set-theme').value=window.GLP_APPEARANCE.get();"),
        ("if(id==='set-theme'){state.theme=['day','amrit'].includes(e.target.value)?e.target.value:'day';applyAppearance();}",
         "if(id==='set-theme'){window.GLP_APPEARANCE.set(e.target.value);applyAppearance();return;}"),
    ),
    "js/sukhmani-reader.js": (
        (SUKHMANI_APPEARANCE_OLD, SUKHMANI_APPEARANCE_NEW),
        ("theme.value=state.theme;theme.addEventListener('change',()=>{state.theme=theme.value;appearance();save({preferences:{theme:state.theme}});});",
         "theme.value=window.GLP_APPEARANCE.get();theme.addEventListener('change',()=>{window.GLP_APPEARANCE.set(theme.value);appearance();});"),
    ),
    "collections/source-reader/reader.mjs": ((SOURCE_READER_OLD, SOURCE_READER_SHARED),),
    "collections/source-reader/reader.bundle.mjs": ((SOURCE_BUNDLE_OLD, SOURCE_READER_SHARED),),
    "js/app.js": (
        ("const theme=a.theme==='system'?(colorQuery.matches?'amrit':'day'):a.theme;", "const theme=window.GLP_APPEARANCE.get();"),
        ("colorQuery.addEventListener?.('change',()=>{if(state.appearance.theme==='system')applyAppearance();});",
         "window.addEventListener('glp:appearance',applyAppearance);"),
        ("state.appearance.theme===id", "window.GLP_APPEARANCE.preference()===id"),
        ("state.appearance.theme=button.dataset.appearanceTheme;applyAppearance();save();",
         "window.GLP_APPEARANCE.set(button.dataset.appearanceTheme);applyAppearance();"),
        ("b.dataset.appearanceTheme===state.appearance.theme", "b.dataset.appearanceTheme===window.GLP_APPEARANCE.preference()"),
    ),
}
TRANSFORMED_FILES = tuple(sorted(EXACT_REPLACEMENTS))


def apply_theme_overlay(relative: str, original: bytes) -> bytes:
    """Pure bounded transform; reject unknown input bytes on declared paths."""
    if relative not in EXACT_REPLACEMENTS:
        return original
    expected = BASELINE_SHA256[relative]
    if sha256(original).hexdigest() != expected:
        raise ValueError("Appearance input differs from the immutable baseline: " + relative)
    text = original.decode("utf-8")
    for index, (before, after) in enumerate(EXACT_REPLACEMENTS[relative], start=1):
        if text.count(before) != 1:
            raise ValueError(f"Appearance anchor {index} must occur exactly once: {relative}")
        text = text.replace(before, after, 1)
    return text.encode("utf-8")
