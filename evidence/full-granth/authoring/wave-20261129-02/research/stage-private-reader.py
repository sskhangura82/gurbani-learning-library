"""Generate a private review copy of the two original-text readers outside the checkout."""
import argparse
import base64
import hashlib
import json
import shutil
import re
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[4]

def digest(data):
    return hashlib.sha256(data).hexdigest()

def put_study_script(page, src, script):
    text = page.read_text()
    mark = '</body>'
    if text.count(mark) != 1:
        raise ValueError(f'Unexpected reader entry {page}')
    sri = base64.b64encode(hashlib.sha384(script).digest()).decode()
    addition = f'<script type="module" src="{src}" integrity="sha384-{sri}" crossorigin="anonymous"></script>'
    page.write_text(text.replace(mark, addition+mark))

def copy_static_shell(source, target):
    worker = (source/'sw.js').read_text()
    table = re.search(r'const EXPECTED=(\{[^\n]+\});', worker)
    if not table:
        raise ValueError('Unknown reader shell')
    expected = json.loads(table[1])
    for url, expected_digest in expected.items():
        rel = url.removeprefix('./')+('index.html' if url.endswith('/') else '')
        src, dest = source/rel, target/rel
        if digest(src.read_bytes()) != expected_digest:
            raise ValueError('Shell digest mismatch: '+rel)
        dest.parent.mkdir(parents=True,exist_ok=True)
        shutil.copyfile(src,dest)
    return worker,expected

def install_private_worker(target, worker, expected):
    # The shell installs normally. Only visited, content-addressed original or study files are cached.
    lazy = {}
    for name in ('source-data','private-study'):
        for path in sorted((target/'collections'/name).rglob('*.json')):
            lazy[str(path.relative_to(target))] = digest(path.read_bytes())
    for asset in [*expected,'./collections/private-study/review.mjs','./collections/private-study/index.json']:
        rel = asset.removeprefix('./')+('index.html' if asset.endswith('/') else '')
        expected[asset] = digest((target/rel).read_bytes())
    raw = json.dumps(expected,separators=(',',':'))
    worker = re.sub(r'const EXPECTED=\{[^\n]+\};',lambda _: 'const EXPECTED='+raw+';',worker,count=1)
    marker='e.respondWith(caches.open(CACHE)'
    if worker.count(marker)!=1:
        raise ValueError('Unexpected reader cache implementation')
    worker = worker.replace(marker, """ const assetPath=decodeURIComponent(u.pathname.slice(base.pathname.length));
 if(Object.hasOwn(LAZY,assetPath)){
  e.respondWith(caches.open(CACHE).then(async c=>{
   const url=new URL(assetPath,base).href, hit=await c.match(url);
   if(hit)return hit;
   const res=await fetch(e.request);if(!res.ok)return res;
   const bytes=await res.clone().arrayBuffer(),hash=await crypto.subtle.digest('SHA-256',bytes);
   const hex=Array.from(new Uint8Array(hash),x=>x.toString(16).padStart(2,'0')).join('');
   if(hex!==LAZY[assetPath])return new Response('Review asset mismatch',{status:502});
   await c.put(url,res.clone());return res;
  }));return;
 }
"""+marker)
    worker = 'const LAZY='+json.dumps(lazy,separators=(',',':'))+';\n'+worker
    worker = re.sub(r'const VERSION="[^"]+";', 'const VERSION="private-granth-'+digest(worker.encode())[:16]+'";',worker,count=1)
    (target/'sw.js').write_text(worker)

def stage(target, shell):
    target = target.resolve()
    if target == ROOT or ROOT in target.parents or (target.exists() and any(target.iterdir())):
        raise ValueError('Use a new output directory outside the checkout')
    shell = (shell or ROOT).resolve()
    if target == shell or shell in target.parents:
        raise ValueError('Output must be separate from the supplied reader')
    worker, expected = copy_static_shell(shell, target)
    for src in (ROOT/'collections').rglob('*'):
        dest=target/src.relative_to(ROOT)
        if src.is_file() and not dest.exists():
            dest.parent.mkdir(parents=True,exist_ok=True)
            shutil.copyfile(src,dest)
    notice = ROOT/'docs/SHABADOS_ORIGINAL_SOURCE_NOTICE_20261127.md'
    (target/'docs').mkdir(exist_ok=True)
    shutil.copyfile(notice,target/'docs'/notice.name)
    base = target/'collections/private-study'
    base.mkdir()
    lookup = {'sggs': {}, 'dasam': {}}
    for key in lookup:
        (base/key).mkdir()
    for wave in ('wave-20261129', 'wave-20261129-02'):
        path = ROOT/'evidence/full-granth/authoring'/wave
        for entry in json.loads((path/'manifest.json').read_bytes())['units']:
            collection, group = entry['collection'], entry['id']
            raw = (path/entry['path']).read_bytes()
            draft = json.loads(raw)
            if digest(raw) != entry['sha256'] or draft['publicationAllowed'] is not False:
                raise ValueError(f'Unverified draft bytes or release flag: {collection}/{group}')
            if group in lookup[collection]:
                raise ValueError(f'Repeated unit: {collection}/{group}')
            lookup[collection][group] = digest(raw)
            (base/collection/(group+'.json')).write_bytes(raw)
    lookup_bytes = json.dumps(lookup, separators=(',', ':')).encode()
    (base/'index.json').write_bytes(lookup_bytes)
    script = (HERE/'private-reader-review.mjs').read_text().replace('__INDEX_DIGEST__', digest(lookup_bytes)).encode()
    (base/'review.mjs').write_bytes(script)
    for rel in ('sggs/index.html','dasam/read.html'):
        put_study_script(target/'collections'/rel, '../private-study/review.mjs', script)
    install_private_worker(target,worker,expected)
    print('Review-enabled groups:', {key:len(items) for key,items in lookup.items()})

if __name__ == '__main__':
    arg = argparse.ArgumentParser(description=__doc__)
    arg.add_argument('output',type=Path)
    arg.add_argument('--base-site',type=Path,help='Optional separately staged Nitnem review site to include in the same private reader')
    options=arg.parse_args()
    stage(options.output, options.base_site)
