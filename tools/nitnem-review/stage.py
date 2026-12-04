"""Stage the actual readers with passage links to the unpublished study book in an empty local directory."""
import json
import re
import shutil
import sys
from pathlib import Path
from build import ROOT, HERE, assemble, digest, make_html
def replace_once(path,original,replacement):
    text=path.read_text()
    if text.count(original)!=1:raise ValueError("Reader entry changed: "+str(path))
    path.write_text(text.replace(original,replacement,1))
def stage(out):
    out=Path(out).resolve()
    if out==ROOT or ROOT in out.parents or (out.exists() and any(out.iterdir())):raise ValueError("Use a new directory outside the source repository")
    out.mkdir(parents=True,exist_ok=True)
    sw=(ROOT/'sw.js').read_text()
    expected=json.loads(re.search(r'const EXPECTED=(\{[^\n]+\});',sw)[1])
    for asset,sha in expected.items():
        rel=asset.removeprefix('./')+('index.html' if asset.endswith('/') else '')
        src=ROOT/rel;dest=out/rel
        if digest(src.read_bytes())!=sha:raise ValueError("Base asset hash: "+asset)
        dest.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(src,dest)
    book,_=assemble()
    (out/'Nitnem-Family-Study.html').write_text(make_html(book,(HERE/'style.css').read_text()))
    marker='if(authored)section.append(authored);'
    replace_once(out/'nitnem/reader.js',marker,marker+'''
  if(state.mode==='study'){
   const link=document.createElement('a');link.className='review-study-link';
   link.href='../Nitnem-Family-Study.html#'+new URLSearchParams({id:u.id,depth:'deep'});
   link.textContent='Open three-level study draft · ਤਿੰਨ ਪੱਧਰਾਂ ਦਾ ਅਧਿਐਨ';section.append(link);
  }''')
    marker='return \'<div class="unit-lesson"><p'
    replace_once(out/'js/japji-full.js',marker,'''return '<div class="unit-lesson"><a class="review-study-link" href="Nitnem-Family-Study.html#id='+encodeURIComponent(u.id)+'&amp;depth=deep">Open three-level study draft · ਤਿੰਨ ਪੱਧਰਾਂ ਦਾ ਅਧਿਐਨ</a><p''')
    expected['./Nitnem-Family-Study.html']=''
    for asset in expected:
        rel=asset.removeprefix('./')+('index.html' if asset.endswith('/') else '')
        expected[asset]=digest((out/rel).read_bytes())
    sw=re.sub(r'const EXPECTED=\{[^\n]+\};','const EXPECTED='+json.dumps(expected,separators=(',',':'))+';',sw,count=1)
    sw=re.sub(r'const VERSION="[^"]+";', 'const VERSION="private-nitnem-study-'+digest(sw.encode())[:12]+'";',sw,count=1)
    (out/'sw.js').write_text(sw)
if __name__=='__main__':stage(sys.argv[1])
