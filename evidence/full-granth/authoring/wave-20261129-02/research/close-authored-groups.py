"""Prepare manuscripts, receipts and independent-review requests for complete new drafts.

Run in an isolated checkout from the repository root. Pass cohort keys only.
The canonical JSON and bounded source inspection must already exist in this
checkout. Nothing in this tool commits, pushes, publishes or grants approval.
"""
import hashlib
import json
import re
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path

root = Path.cwd()
wave = root/'evidence/full-granth/authoring/wave-20261129-02'
levels = ('simple', 'detailed', 'deep')

def read(path):
    return json.loads(path.read_text())

def evidence(rel):
    raw=(wave/rel).read_bytes()
    return {'path':rel,'bytes':len(raw),'sha256':hashlib.sha256(raw).hexdigest()}

def write_new(rel, value):
    text = value if isinstance(value,str) else json.dumps(value,ensure_ascii=False,indent=2)+'\n'
    path=wave/rel
    if path.exists():
        if path.read_text()!=text:
            raise ValueError(f'Conflicting existing artifact {rel}')
        return
    path.write_text(text)

def manuscript(d, digest):
    unit=d['identity']['unitId'];rows={r['id']:r for r in d['original']['lines']}
    parts=['# '+d['title']['en'],f"AI-assisted English and Punjabi draft by {d['author']['name']}. All three formal reviews are pending. Publication is disabled.",
        "The sources beside a paragraph support its wording or a comparison it reports. A cited absence or variant describes the named witness. The separate reflection is an educational prompt.",
        f"## {unit} — {d['title']['en']}",d['title']['pa'],f'Canonical SHA-256: {digest}',f"Pinned group SHA-256: {d['identity']['unitSha256']}"]
    for s in d['sections']:
        parts.extend(['### '+s['title']['en'],s['title']['pa']])
        for rid in s['lineIds']:
            r=rows[rid];parts.append(f"{rid} · {r['page']} · {r['text']}")
        for level in levels:
            parts.append('#### '+('Deep Study' if level=='deep' else level.title()))
            for p in s[level]:
                parts.extend([p['text']['en'],p['text']['pa'],f"Rows: {', '.join(p['lineIds'])} · Sources: {', '.join(p['sourceIds'])}"])
    parts.append('### Word notes')
    for n in d['wordNotes']:
        parts.extend([f"**{n['term']}** · {n['lineId']}",n['meaning']['en'],n['meaning']['pa'],'Sources: '+', '.join(n['sourceIds'])])
    parts.extend(['### Separate reflection',d['reflection']['en'],d['reflection']['pa'],'### Sources and inspection declarations'])
    for s in d['sources']:
        parts.extend([s['id']+' · '+s['label'],s['url'],'Locator: '+s['locator'],s['inspection']+' · '+(s['inspectedAt'] or 'Pinned original')])
    return '\n\n'.join(parts)+'\n'

def require(test, message):
    if not test:
        raise ValueError(message)

def main():
    keys=sys.argv[1:]
    require(keys and len(set(keys))==len(keys),'Provide unique cohort keys.')
    base=subprocess.check_output(['git','rev-parse','HEAD'],text=True).strip()
    now=datetime.now(timezone.utc).isoformat(timespec='milliseconds').replace('+00:00','Z')
    cfgpath=wave/'research/cohorts.json'; configs=read(cfgpath)
    seen={(c['collection'],u) for c in configs for u in c['ids']}
    seen.update((u['collection'],u['id']) for u in read(wave.parent/'wave-20261129/manifest.json')['units'])
    held=read(root/'evidence/full-granth/authoring/KKH/candidate.json')['identity']
    seen.add((held['collectionId'],held['unitId']))
    batches=read(root/'content-intake/full-granth/batches.json')['batches']
    aligns=read(root/'content-intake/full-granth/alignments.json')['matches']
    manifests={c:read(root/f'collections/source-data/{c}/manifest.json') for c in ['sggs','dasam']}
    staged=[]
    for key in keys:
        require(re.fullmatch(r'[a-z][a-z0-9]*-[1-9][0-9]*',key),'Invalid cohort key.')
        require(not any(e['key']==key for e in configs),'Already registered '+key)
        ref=f'research/{key}-sources.json';src=read(wave/ref);uid=src['unitId'];sec=src['sectionId'];number=int(key.rsplit('-',1)[1])
        collection=next(c for c,m in manifests.items() if any(x['id']==sec for x in m['sections']))
        section=next(x['name']['Latn'] for x in manifests[collection]['sections'] if x['id']==sec)
        canon=f'drafts/{collection}/{uid}.json';d=read(wave/canon);o=d['original'];ident=d['identity']
        require((collection,uid) not in seen and ident['unitId']==uid and ident['collectionId']==collection and o['sectionId']==sec and o['sectionOrder']==number==src['sectionOrder'],'Duplicate or inconsistent source identity '+key)
        require(d['wordNotes'] and src['openQuestions'] and d['sources'][1:],'Missing word notes, research or review questions '+key)
        valid=json.loads(subprocess.check_output(['node','tools/full-granth-lesson-intake.mjs','validate',str(wave/canon)],cwd=root,text=True))
        require(valid['status']=='STRUCTURALLY_VALID_DRAFT_ONLY' and not d['publicationAllowed'] and set(d['review'].values())=={'PENDING'},'Draft gates or validation '+key)
        batch=next(b for b in batches if b['collectionId']==collection and uid in b['groupIds'])
        require(ident['unitSha256']==batch['groupHashes'][batch['groupIds'].index(uid)],'Pinned batch hash '+key)
        rows=[r['id'] for r in o['lines']]
        require(rows==[rid for sec in d['sections'] for rid in sec['lineIds']],'Sections mismatch '+key)
        for sec in d['sections']:
            for lvl in levels:
                require(list(dict.fromkeys(r for p in sec[lvl] for r in p['lineIds']))==sec['lineIds'],'Paragraph row coverage '+key)
        pairs=[p['text'] for sec in d['sections'] for lvl in levels for p in sec[lvl]]
        for lang in ['en','pa']:
            require(len({p[lang] for p in pairs})==len(pairs),'Duplicate paragraphs '+key)
        matches=[r for r in aligns if r['collectionId']==collection and r['groupId']==uid]
        if matches:
            require({r['id'] for r in matches}==set(src.get('companionAlignmentIds',[])),'Inspect all preexisting companion alignments '+key)
            for match in matches:
                require(match['status']=='COMPANION_ONLY' and match['unitSha256']==ident['unitSha256'],'Unexpected companion relation '+key)
                for pfield,hfield in [('sourcePath','sourceFileSha256'),('teachingPath','teachingFileSha256')]:
                    require(hashlib.sha256((root/match[pfield]).read_bytes()).hexdigest()==match[hfield],'Companion file hash '+key)
                start=match['start'];rids=match['fullReaderLineIds']
                require(rows[start:start+len(rids)]==rids,'Companion row projection '+key)
        title=f'{section}, group {number} ({uid})';ms=f'review/{key}.md';receipt=f'research/{key}-receipt.json';request=f'review/claude-{key}-request.txt'
        mtext=manuscript(d,evidence(canon)['sha256'])
        allpairs=pairs+[n['meaning'] for n in d['wordNotes']]+[d['reflection']]
        require(all(p['en']+'\n\n'+p['pa'] in mtext for p in allpairs),'Manuscript parity '+key)
        counts=dict(groups=1,sourceRows=len(rows),sections=len(d['sections']),bilingualParagraphs=len(pairs),wordNotes=len(d['wordNotes']),bilingualReflections=1)
        staged.append((key,collection,uid,ref,src,d,valid,batch,canon,ms,receipt,request,title,mtext,counts,len(allpairs)*2,matches))
        seen.add((collection,uid))
    for key,collection,uid,ref,src,d,valid,batch,canon,ms,receipt,request,title,mtext,counts,strings,matches in staged:
        write_new(ms,mtext)
        prev_stamp=read(wave/receipt)['recordedAt'] if (wave/receipt).exists() else now
        write_new(receipt,dict(schema='glp.source-grounded-cohort-receipt.v1',cohort=key,baselineCommit=base,recordedAt=prev_stamp,counts=counts,
            manuscript=evidence(ms),sourceInspections=evidence(ref),files=[dict(id=uid,**evidence(canon),identity=d['identity'],validation=valid,batchId=batch['id'])],
            sourceRowsVerified=counts['sourceRows'],bilingualStringsMatched=strings,companionMatches=len(matches),companionAlignmentIds=[r['id'] for r in matches],
            authorship=d['author']['method'],publicationAllowed=False,review=d['review']))
        hashes='\n'.join(f"{v['path']}  SHA-256 {v['sha256']}" for v in map(evidence,[canon,ms,ref]))
        questions='\n'.join('- '+q for q in src['openQuestions'])
        write_new(request,f'Prepared first independent review request\n\n{title}\n{hashes}\n\nRead the pinned wording, complete bilingual teaching, vocabulary and separate reflection. Check named source readings and identify all unread ranges. All formal decisions remain pending.\n\n{questions}\n')
        configs.append(dict(key=key,title=title,collection=collection,ids=[uid],manuscript=ms,initialReceipt=receipt,firstReviewRequest=request,openQuestions=src['openQuestions']))
    tmp=cfgpath.with_suffix('.json.tmp');tmp.write_text(json.dumps(configs,ensure_ascii=False,indent=2)+'\n');tmp.replace(cfgpath)
    print('Prepared '+', '.join(keys))

if __name__=='__main__':
    main()
