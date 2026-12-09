"""Build unpublished, self-contained study previews from the branch's bound manuscripts."""
from line_reading import LineReading

import argparse
import hashlib
import html
import json
import re
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
HERE = Path(__file__).resolve().parent
MANUSCRIPTS = ROOT / "research/nitnem/20261204"
FILES = {
    "japji": "japji-three-level.json",
    "jaap": "jaap-three-level-bilingual.json",
    "savaiye": "savaiye-bilingual-nitnem-study.json",
    "chaupai": "chaupai-three-level-bilingual.json",
    "anand": "anand-three-level-bilingual.json",
    "rehras": "rehras-three-level-bilingual.json",
    "sohila": "sohila-three-level.json",
}
NAMES = {"japji":"Japji Sahib","jaap":"Jaap Sahib","savaiye":"Tav-Prasad Savaiye",
         "chaupai":"Benti Chaupai Sahib","anand":"Anand Sahib","rehras":"Rehras Sahib","sohila":"Kirtan Sohila"}
DEPTH = {"simple":("Simple","ਸੌਖੀ ਸਮਝ"),"detailed":("Detailed","ਵਿਸਥਾਰ ਨਾਲ"),"deep":("Deep Study","ਡੂੰਘਾ ਅਧਿਐਨ")}
LANGS = ("en","pa")
E = html.escape
def read(path):
    return json.loads(path.read_bytes())
def js_object(path):
    text = path.read_text()
    return json.loads(text[text.index("{"):text.rindex("}")+1])
def digest(data):
    return hashlib.sha256(data).hexdigest()
def bilingual(obj):
    return isinstance(obj,dict) and all(isinstance(obj.get(l),str) and obj[l].strip() for l in LANGS) and bool(re.search("[ਁ-੿]",obj["pa"]))
def paragraph(text,lang):
    return '<p class="teaching '+lang+'" lang="'+lang+'">'+E(text.strip())+'</p>'
def pair(obj):
    if not bilingual(obj):
        raise ValueError("Missing bilingual text: "+str(obj)[:120])
    return "".join(paragraph(obj[l],l) for l in LANGS)
def optional(obj):
    return pair(obj) if bilingual(obj) else ""
def verify_unit(unit,lesson):
    anchors=lesson.get("sourceLines",lesson.get("lines",lesson.get("lineAlignment")))
    if not isinstance(anchors,list):raise ValueError("Missing bindings for "+unit["id"])
    actual=[(r.get("lineId",r.get("id")),r["sha256"]) for r in anchors]
    expected=[(r["id"],r["sha256"]) for r in unit["lines"]]
    if actual!=expected:raise ValueError("Source order or digest mismatch: "+unit["id"])
    for row in unit["lines"]:
        if digest(row["text"].encode())!=row["sha256"]:raise ValueError("Source digest: "+row["id"])
    for r,anchor in zip(unit["lines"],anchors):
        if "text" in anchor and r["text"]!=anchor["text"]:raise ValueError("Source wording: "+r["id"])
    if "sections" in lesson:
        ids=[r["id"] for r in unit["lines"]]
        if [i for s in lesson["sections"] for i in s["lineIds"]]!=ids:raise ValueError("Section order")
        for s in lesson["sections"]:
            for level in DEPTH:
                paras=s["paragraphs"][level]
                if set(s["lineIds"])!={i for p in paras for i in p["lineIds"]} or not all(bilingual(p) for p in paras):raise ValueError(unit["id"]+" "+level)
    else:
        if not all(bilingual(lesson.get(k)) for k in DEPTH):raise ValueError("Missing depth: "+unit["id"])
    if not all(bilingual(lesson.get(k)) for k in ("reflection","teachBack")):raise ValueError("Missing study prompts: "+unit["id"])
    if not lesson["vocabulary"] or not all(bilingual(v) for v in lesson["vocabulary"]):raise ValueError("Missing bilingual vocabulary: "+unit["id"])
def sources(pack,l):
    lookup=pack.get("sources",{})
    if isinstance(lookup,list):lookup={v["id"]:v for v in lookup if "id" in v}
    selected=l.get("sources",l.get("sourceIds",[]))
    items=[]
    for source in selected:
        s=lookup.get(source,{}) if isinstance(source,str) else {**lookup.get(source.get("id"),{}),**source}
        url=s.get("url",""); title=s.get("label") or s.get("title") or s.get("author") or s.get("id","Source")
        if s.get("author") and s.get("title"):title=s["author"]+" · "+s["title"]
        loc=" · ".join(str(s[k]) for k in ("locator","printedPages") if s.get(k))
        link=f'<a href="{E(url,quote=True)}">{E(title)}</a>' if url.startswith("https://") else E(title)
        items.append('<li>'+link+(' · '+E(loc) if loc else '')+'</li>')
    return '<aside><h3>Sources · ਸਰੋਤ</h3><ul>'+''.join(items)+'</ul></aside>' if items else ''
def scripture(row):
    return '<p class="scripture" lang="pa" xml:space="preserve">'+E(row["text"])+'</p>'
def render(bani,unit,l,pack,source,first):
    verify_unit(unit,l)
    anchors={r["id"]:i+1 for i,r in enumerate(unit["lines"])}
    def where(ids):
        first,last=anchors[ids[0]],anchors[ids[-1]]
        return str(first) if first==last else str(first)+"–"+str(last)
    name=l.get("title",{}); name=name.get("en",unit["title"]) if isinstance(name,dict) else name
    lines=unit["lines"]; pages=sorted({p for r in lines for p in
        (r.get("location",{}).get("angs") or [r.get("ang") or r.get("location",{}).get("ang")]) if p})
    reference=("Ang "+str(pages[0])+("–"+str(pages[-1]) if pages[-1]!=pages[0] else "")) if pages else ""
    out=['<header><p class="eyebrow">'+E(NAMES[bani])+' · '+E(unit["id"])+'</p><h1>'+E(name or unit["title"])+'</h1>']
    if reference:out.append('<p>'+E(reference)+'</p>')
    out.append('</header>')
    if bani=="chaupai" and list(u["id"] for u in source["units"]).index(unit["id"])>=25:
        out.append('<p>Additional passage in this 29-pauri edition · ੨੫ ਪਉੜੀਆਂ ਤੋਂ ਅੱਗੇ ਇਸ ਪਾਠ ਵਿਚ ਸ਼ਾਮਲ ਪਉੜੀ</p>')
    out.append('<section class="source-reading"><h2>Gurbani · ਗੁਰਬਾਣੀ</h2>')
    if first:out.extend(map(scripture,source.get("preface",[])))
    headings=unit.get("metricalHeadings",[])
    if unit.get("sourceDisplayOrder"):
        ordered={r["id"]:r for r in lines}
        displayed=[ordered[item["id"]] if item["kind"]=="line" else headings[item["index"]] for item in unit["sourceDisplayOrder"]]
    else:displayed=headings+lines
    if sorted(r["sha256"] for r in displayed)!=sorted(r["sha256"] for r in headings+lines):raise ValueError("Display order: "+unit["id"])
    out.extend(map(scripture,displayed));out.append('</section>')
    if first and pack.get("passageContext"):out.append(optional(pack["passageContext"]))
    for level,(en,pa) in DEPTH.items():
        out.append('<section class="level '+level+'"><h2><span class="en">'+en+'</span> <span class="pa" lang="pa">'+pa+'</span></h2>')
        pre=pack.get('preface') if first else None
        for intro in (pre,l.get('preface'),l.get('metricalHeading')):
            if not isinstance(intro,dict): continue
            note=intro.get(level) or (intro.get('explanation') if level=='simple' else None)
            if bilingual(note):out.append('<aside>'+pair(note)+'</aside>')
        if "sections" in l:
            for s in l["sections"]:
                out.append('<h3>'+E(where(s["lineIds"]))+' · <span class="en">'+E(s["title"]["en"])+'</span> <span class="pa" lang="pa">'+E(s["title"]["pa"])+'</span></h3>')
                out.extend(pair(p) for p in s["paragraphs"][level])
        else:
            out.append(pair(l[level]))
            if level=="detailed":
                for r in l[level].get("lines",[]):
                    out.append('<p class="row-label">'+E(where([r['id']]))+'</p>'+pair(r))
        if level=="simple":
            out.append('<h3>Words · ਸ਼ਬਦਾਵਲੀ</h3>')
            for v in l["vocabulary"]:out.append('<h4 lang="pa">'+E(v.get("term") or v.get("gurmukhi",""))+'</h4>'+pair(v))
            out.append('<h3>Reflection · ਵਿਚਾਰ</h3>'+pair(l["reflection"]))
        if level=="deep":
            if l.get("pairedReading"):out.append('<h3>Read together · ਨਾਲ ਪੜ੍ਹੋ</h3>'+pair(l['pairedReading']))
            for row in l.get("lineAlignment",[]):
                if row.get("comparison")=="WORDING":
                    variant=row.get("wordingDifference") or row.get("variantDecision") or {}
                    notes=[v for v in variant.values() if bilingual(v)]
                    if notes and variant.get("nitnem") and variant.get("akalUstat"):
                        out.append('<p class="wording">Nitnem · '+E(str(variant["nitnem"]))+'<br/>Akal Ustat · '+E(str(variant["akalUstat"]))+'</p>')
                    if notes:out.append('<h3>Wording · ਪਾਠ-ਭੇਦ · '+E(where([row["lineId"]]))+'</h3>'+''.join(map(pair,notes)))
            out.append('<h3>Teach it back · ਆਪਣੇ ਸ਼ਬਦਾਂ ਵਿਚ ਸਮਝਾਓ</h3>'+pair(l["teachBack"]))
        out.append('</section>')
    out.append(sources(pack,l))
    return name or unit["title"],''.join(out)
def assemble():
    books=[]; audit=[]
    course=read(ROOT/"nitnem/learning/course.complete.json")
    line_reader=LineReading(ROOT/"research/nitnem/20261209",course)
    japji_old=js_object(ROOT/"js/japji-lessons.js")["lessons"]
    for bani,filename in FILES.items():
        path=MANUSCRIPTS/filename;pack=read(path)
        source_file=ROOT/("js/japji-full-data.js" if bani=="japji" else f"nitnem/data/{bani}.json")
        source=js_object(source_file) if bani=="japji" else read(source_file)
        indexed={l["unitId"]:l for l in pack["lessons"]}
        if len(indexed)!=len(pack["lessons"]) or set(indexed)!={u["id"] for u in source["units"]}:raise ValueError("Incomplete or repeated passages: "+bani)
        for i,u in enumerate(source["units"]):
            l=indexed[u["id"]];name,body=render(bani,u,l,pack,source,i==0)
            body+=line_reader.render(bani,u,l,source,i==0)
            books.append(dict(bani=bani,name=NAMES[bani],id=u["id"],title=name,html=body))
            if bani=="japji":
                old=japji_old[u['id']]
                prior={"bilingualSummary":bool(old.get("meaningEn") and old.get("meaningPa")),"bilingualCloseReading":bool(old.get("directSense") and old.get("directSensePa")),"bilingualInterpretationNotes":bool(old.get("interpretations") and old.get("interpretationsPa"))}
            else:
                old=course['unitLessons'][bani+'|'+u['id']]
                prior={"bilingualSummary":bilingual(old["simple"]),"bilingualCloseReading":bool(old["study"].get("closeReading") and old["study"].get("closeReadingPa")),"bilingualInterpretationNotes":bool(old["study"].get("interpretationCare") and old["study"].get("interpretationCarePa"))}
            audit.append(dict(bani=bani,unitId=u["id"],originalRecords=len(u["lines"]),prior=prior,written={k:list(LANGS) for k in DEPTH},originalBinding="matched ordered IDs and SHA-256",teachingSourceStatus="see passage-specific citations and author inspection records",manuscript=filename))
    line_reader.check_coverage()
    return books,audit
def xhtml(title,body):
    return '<?xml version="1.0" encoding="utf-8"?><html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" lang="en"><head><title>'+E(title)+'</title><link href="style.css" rel="stylesheet" type="text/css"/></head><body>'+body+'</body></html>'
def ebook(path,book,css):
    toc=[];items=[];spine=[];chapters=[]
    for b in FILES:
        children=[]
        for idx,u in enumerate(book):
            if u['bani']!=b:continue
            file=f'p{idx+1}.xhtml';key=f'p{idx+1}'
            items.append(f'<item id="{key}" href="{file}" media-type="application/xhtml+xml"/>');spine.append(f'<itemref idref="{key}"/>')
            chapters.append((file,xhtml(u['title'],'<p class="status">GLP-001 · Educational draft · ਸਮੀਖਿਆ ਅਧੀਨ</p><p><a href="#line-reading">Line by line · ਪੰਕਤੀਵਾਰ ਅਧਿਐਨ</a></p>'+u['html'])))
            children.append('<li><a href="'+file+'">'+E(u['title'])+'</a></li>')
        toc.append('<li><span>'+E(NAMES[b])+'</span><ol>'+''.join(children)+'</ol></li>')
    nav=xhtml('Nitnem · contents','<h1>Nitnem · ਨਿਤਨੇਮ</h1><p>Family study manuscript · ਪਰਿਵਾਰਕ ਅਧਿਐਨ</p><p>Unpublished teaching drafts. Qualified Gurbani, Punjabi, editorial and rights reviews are pending. Gurbani comes from the pinned reading editions. Each passage includes both languages and all three depths. Choose a Bani and passage from Contents. In each chapter, “Line by line” pairs the Gurmukhi with its English and Punjabi meaning.</p><p lang="pa">ਤਤਕਰੇ ਵਿੱਚੋਂ ਬਾਣੀ ਤੇ ਭਾਗ ਚੁਣੋ। ਹਰ ਅਧਿਆਇ ਦੇ ਪੰਕਤੀਵਾਰ ਅਧਿਐਨ ਵਿਚ ਗੁਰਮੁਖੀ ਪਾਠ ਦੇ ਨਾਲ ਅੰਗਰੇਜ਼ੀ ਤੇ ਪੰਜਾਬੀ ਭਾਵ ਹੈ।</p><nav epub:type="toc"><h2>Contents · ਤਤਕਰਾ</h2><ol>'+''.join(toc)+'</ol></nav>')
    uid=digest(''.join(u['html'] for u in book).encode())[:32]
    with zipfile.ZipFile(path,'w',compression=zipfile.ZIP_DEFLATED) as z:
        z.writestr('mimetype','application/epub+zip',compress_type=zipfile.ZIP_STORED)
        z.writestr('META-INF/container.xml','<?xml version="1.0"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/book.opf" media-type="application/oebps-package+xml"/></rootfiles></container>')
        z.writestr('OEBPS/book.opf','<?xml version="1.0"?><package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="bookid"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:identifier id="bookid">urn:glp:nitnem:'+uid+'</dc:identifier><dc:title>Nitnem · Seven Banis for Family Study</dc:title><dc:language>en</dc:language><dc:language>pa</dc:language><dc:creator>Gurbani Learning Library · GLP-001</dc:creator><meta property="dcterms:modified">2026-12-09T00:00:00Z</meta></metadata><manifest><item id="toc" href="contents.xhtml" properties="nav" media-type="application/xhtml+xml"/><item id="css" href="style.css" media-type="text/css"/>'+''.join(items)+'</manifest><spine><itemref idref="toc"/>'+''.join(spine)+'</spine></package>')
        z.writestr('OEBPS/contents.xhtml',nav);z.writestr('OEBPS/style.css',css)
        for file,body in chapters:z.writestr('OEBPS/'+file,body)
def make_html(book,css):
    data=json.dumps(book,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')
    return '''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Nitnem · family study manuscript</title><style>'''+css+'''</style></head><body><p class="status">GLP-001 · Unpublished study manuscript · ਸਮੀਖਿਆ ਅਧੀਨ</p><nav class="controls" aria-label="Study controls"><label>Bani · ਬਾਣੀ <select id="bani"></select></label><label>Passage · ਭਾਗ <select id="unit"></select></label><label>Language · ਬੋਲੀ <select id="language"><option value="en">English</option><option value="pa">ਪੰਜਾਬੀ</option><option value="both">Both · ਦੋਵੇਂ</option></select></label><label>Study · ਅਧਿਐਨ <select id="depth"><option value="simple">Simple · ਸੌਖੀ ਸਮਝ</option><option value="detailed">Detailed · ਵਿਸਥਾਰ</option><option value="deep">Deep Study · ਡੂੰਘਾ ਅਧਿਐਨ</option><option value="lines">Line by line · ਪੰਕਤੀਵਾਰ</option></select></label><div class="step"><button id="previous">← Previous</button><button id="next">Next →</button></div></nav><main id="chapter"></main><noscript>Open the EPUB edition to read all passages in a book reader.</noscript><footer><small>Original educational explanations · Qualified Gurbani, Punjabi, editorial and rights reviews pending.</small></footer><script type="application/json" id="book-data">'''+data+'</script><script>'+(HERE/'book.js').read_text()+'</script></body></html>'
def main():
    parser=argparse.ArgumentParser(description=__doc__);parser.add_argument('output',type=Path);parser.add_argument('--write-audit',action='store_true');args=parser.parse_args()
    out=args.output.resolve();out.mkdir(parents=True,exist_ok=True)
    book,audit=assemble();css=(HERE/'style.css').read_text()
    (out/'Nitnem-Family-Study.html').write_text(make_html(book,css));ebook(out/'Nitnem-Family-Study.epub',book,css)
    if args.write_audit:
        data=dict(scope="Individual comparison against the seven pinned Nitnem readers. Counts include repeated occurrences in Rehras. They contribute zero additional Granth coverage.",before="Prior records show field availability. A populated field alone cannot establish educational quality.",after="Each entry has an unpublished three-level bilingual manuscript and a generated review preview. Semantic and qualified approval remain pending.",review=dict(independent="Two Savaiye model reads recorded. The second read collated forty paired verse rows. The author subsequently corrected the teaching. Independent review of remaining adaptations and qualified review of the current manuscripts are pending.",qualifiedGurbani="PENDING",qualifiedPunjabi="PENDING",editorial="PENDING",rights="PENDING",productionReaderIntegration=False,reviewPreview=True,approved=False,released=False),manuscriptHashes={b:digest((MANUSCRIPTS/f).read_bytes()) for b,f in FILES.items()},units=audit)
        (MANUSCRIPTS/'study-coverage.json').write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
    print(f"{len(book)} bound passages, {sum(r['originalRecords'] for r in audit)} original occurrences, seven Banis.")
if __name__=="__main__":main()
