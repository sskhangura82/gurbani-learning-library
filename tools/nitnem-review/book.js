/* Private review copy. State travels in the URL, outside the family reader's saved learning. */
(() => {
  const book = JSON.parse(document.getElementById('book-data').textContent);
  const byId = new Map(book.map((item,index) => [item.id,index]));
  const get = id => document.getElementById(id);
  const route = new URLSearchParams(location.hash.slice(1));
  let index = byId.get(route.get('id')) ?? 0;
  const bani = get('bani'), unit = get('unit'), lang = get('language'), depth = get('depth');
  for (const [id,name] of new Map(book.map(item => [item.bani,item.name]))) bani.add(new Option(name,id));
  if (['en','pa','both'].includes(route.get('lang'))) lang.value = route.get('lang');
  if (['simple','detailed','deep','lines'].includes(route.get('depth'))) depth.value = route.get('depth');
  function show() {
    const item = book[index];
    if (bani.value !== item.bani || unit.dataset.bani !== item.bani) {
      bani.value = item.bani;
      unit.replaceChildren(...book.filter(u => u.bani === item.bani).map(u => new Option(u.title,u.id)));
      unit.dataset.bani = item.bani;
    }
    unit.value = item.id;
    document.body.dataset.lang = lang.value;
    document.body.dataset.depth = depth.value;
    get('chapter').innerHTML = item.html;
    get('previous').disabled = index === 0;
    get('next').disabled = index === book.length-1;
    const anchor = new URLSearchParams({id:item.id,lang:lang.value,depth:depth.value});
    try {history.replaceState(null,'','#'+anchor);} catch {location.hash = anchor.toString();}
  }
  bani.onchange = () => {index=book.findIndex(item=>item.bani===bani.value);show();};
  unit.onchange = () => {index=byId.get(unit.value);show();};
  depth.onchange=lang.onchange=show;
  get('previous').onclick=()=>{if(index){index--;show();}};
  get('next').onclick=()=>{if(index<book.length-1){index++;show();}};
  show();
})();
