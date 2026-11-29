"""Exact, preview-only appearance adapters for the frozen integrated source.

No source file is edited by this module. Each adapted executable must match its
immutable input digest, and every replacement must have exactly one anchor.
The source-reader source and bundle receive the identical replacement handler;
the rest of each file remains byte-identical. All other files pass through.
"""

from hashlib import sha256
import json
from pathlib import Path


APPEARANCE_BASELINE = "086c3177d0a448fdb33adab615cfd94f6ff36f57"
APPEARANCE_INPUT_BASELINES = {"css/yoga-library.css": "1728da5219fd587384ca22e0842572cfc6d3f2c8"}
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
    "yoga-library.html": "yoga-library",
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
NATIVE_CONTROL_PAGES = frozenset(name for name, family in PAGE_FAMILIES.items()
                                 if family in {"home", "nitnem", "continuous", "source", "lesson", "psychology-room"})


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
    "css/yoga-library.css": "b943823f1cf0cd62f984c66f7769bd54d05b355864fe138a6f350600c404c3a7",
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

# The new public page keeps its exact native palette. Only the preview
# switches the frozen dark block from the OS query to the saved shared choice.
YOGA_DARK_PALETTE = ":root{color-scheme:dark;--page:#182725;--paper:#213330;--ink:#e4e9de;--muted:#b4c4b8;--line:#42564a;--jade:#d2e1cd;--sage:#2a4034;--gold:#d3b96d;--caution:#3a3425;--caution-line:#77633c}h1 em{color:#b5c7a3}.starting-points{border-color:#485d43}.starting-link{border-color:#4b6247}.boundary-note{background:#25372c}.quiet-shape{opacity:.5}.tab[aria-pressed=\"true\"]{background:#bccfad;color:#203126}.practice-card[open]>summary{background:#2b3f2e}.badge{background:#324535;border-color:#4c6247}.badge.level-gentle{background:#304a31;border-color:#486743;color:#c7ddbe}.badge.level-vigorous,.badge.level-retention{background:#493e26;border-color:#786035;color:#e5cda0}.badge.level-read-only{background:#3a4540;border-color:#5e6a60;color:#d0d9ce}.caution h3,.caution p,.caution-list a{color:#e2cfaa}.research-details{background:#24372b}.related-link,.jump-link{background:#304831;border-color:#4b6246}.read-only-notice{background:#354339}.routine-steps li{border-color:#40533f}.coverage-notice{background:#34372a;border-color:#626348}.coverage-row.pending{background:#33382a}.tab{background:#293d30}.primary-link{background:#b6cda7;color:#21362a}"
YOGA_PREVIEW_DARK = "".join(
    ",".join('html[data-preview-theme="amrit"]' + ("" if selector == ":root" else " " + selector)
             for selector in rule.split("{", 1)[0].split(","))
    + "{" + rule.split("{", 1)[1] + "}"
    for rule in YOGA_DARK_PALETTE.split("}") if rule
)

# These substitutions change only appearance ownership, never scripture,
# teaching, network, learning persistence, timing, keyboard or disclosure code.
EXACT_REPLACEMENTS = {
    "css/yoga-library.css": (("@media(prefers-color-scheme:dark){" + YOGA_DARK_PALETTE + "}",
                              "@media screen{" + YOGA_PREVIEW_DARK + "}"),),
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
