// Used only by the private review staging command. The production catalog is independent.
const collection = document.documentElement.dataset.collection;
const groups = document.querySelector('#source-groups');
const levels = [
  ['simple', 'Simple', 'ਸੌਖੀ ਸਮਝ'],
  ['detailed', 'Detailed', 'ਵਿਸਥਾਰ'],
  ['deep', 'Deep Study', 'ਡੂੰਘਾ ਅਧਿਐਨ']
];
function element(tag, value, className) {
  const el = document.createElement(tag);
  if (value !== undefined) el.textContent = value;
  if (className) el.className = className;
  return el;
}
async function verifiedJson(file, expected) {
  const response = await fetch(new URL(file, import.meta.url), {credentials: 'omit', redirect: 'error'});
  if (!response.ok) throw Error('Unavailable draft');
  const data = await response.arrayBuffer();
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', data));
  const hex = Array.from(digest, b => b.toString(16).padStart(2, '0')).join('');
  if (hex !== expected) throw Error('Draft revision mismatch');
  return JSON.parse(new TextDecoder('utf-8', {fatal:true}).decode(data));
}
function selector(label, options) {
  const box = element('label', label+' ');
  const control = element('select');
  for (const [value, caption] of options) control.add(new Option(caption, value));
  box.append(control);
  return [box, control];
}
function showStudy(panel, draft, rows) {
  const controls = element('div', undefined, 'source-learning-controls');
  const [languageLabel, language] = selector('Language · ਭਾਸ਼ਾ', [['en','English'],['pa','ਪੰਜਾਬੀ']]);
  const [depthLabel, depth] = selector('Study level · ਪੱਧਰ', levels.map(([id,en,pa])=>[id,en+' · '+pa]));
  controls.append(languageLabel, depthLabel);
  const content = element('div');
  function render() {
    const lang = language.value;
    content.lang = lang;
    content.replaceChildren(element('h3', draft.title[lang]));
    for (const section of draft.sections) {
      const block=element('section',undefined,'source-learning-section');
      block.append(element('h4', section.title[lang]));
      for (const item of section[depth.value]) {
        block.append(element('p', item.text[lang]));
        const button = element('button', lang==='pa'?'ਮੂਲ ਤੁਕ ਵੇਖੋ':'See original line');
        button.type='button';
        button.addEventListener('click',()=>{const line=rows.get(item.lineIds[0]);line.focus();line.scrollIntoView({block:'center'});});
        block.append(button);
      }
      content.append(block);
    }
    if (draft.wordNotes.length) {
      const notes=element('dl');
      for (const note of draft.wordNotes) {
        const term=element('dt', note.term);term.lang='pa';notes.append(term,element('dd',note.meaning[lang]));
      }
      content.append(element('h4',lang==='pa'?'ਸ਼ਬਦਾਂ ਦੀ ਸਮਝ':'Words in context'),notes);
    }
    content.append(element('h4',lang==='pa'?'ਵਿਚਾਰ':'Reflection'),element('p',draft.reflection[lang]));
    const refs=element('details');
    refs.append(element('summary',lang==='pa'?'ਸਰੋਤ ਤੇ ਹਵਾਲੇ':'Sources and references'));
    for(const source of draft.sources) refs.append(element('p',source.label+' · '+source.locator));
    content.append(refs);
  }
  language.addEventListener('change',render);
  depth.addEventListener('change',render);
  panel.append(controls,content);
  render();
}
async function start() {
  const lookup=await verifiedJson('index.json','__INDEX_DIGEST__');
  function addPanels() {
    for(const article of groups.querySelectorAll('article[data-group-id]')) {
      const id=article.dataset.groupId;
      if(!Object.hasOwn(lookup[collection],id)||article.querySelector('[data-private-draft]')) continue;
      const panel=element('details',undefined,'source-learning');
      panel.dataset.privateDraft=id;
      panel.append(element('summary','Unpublished study · ਸਮੀਖਿਆ ਅਧੀਨ'));
      article.append(panel);
      panel.addEventListener('toggle', async()=>{
        if(!panel.open||panel.dataset.loading) return;
        panel.dataset.loading='true';
        try{
          const draft=await verifiedJson(collection+'/'+encodeURIComponent(id)+'.json',lookup[collection][id]);
          const lines=[...article.querySelectorAll('[data-source-line-id]')];
          if(draft.publicationAllowed!==false||draft.original.id!==id||lines.length!==draft.original.lines.length||
              !draft.original.lines.every((r,i)=>lines[i].dataset.sourceLineId===r.id&&lines[i].textContent===r.text)) throw Error('Original rows differ');
          showStudy(panel,draft,new Map(lines.map(r=>[r.dataset.sourceLineId,r])));
        }catch{
          panel.append(element('p','This review copy could not verify the study for this passage. · ਇਸ ਪਾਠ ਦੀ ਅਧਿਐਨ ਪ੍ਰਤੀ ਦੀ ਜਾਂਚ ਪੂਰੀ ਨਹੀਂ ਹੋ ਸਕੀ।'));
        }
      });
    }
  }
  new MutationObserver(addPanels).observe(groups,{childList:true});
  addPanels();
}
if(groups && (collection==='sggs'||collection==='dasam')) start().catch(()=>{});
