"""Identify exact carry-over from the project-owned Sukhmani course in current manuscripts."""
import hashlib
import json
from pathlib import Path

research = Path(__file__).resolve().parent
wave = research.parent
root = wave.parents[3]
def read(path):
    return json.loads(path.read_text())
def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

course_path = root / 'js/sukhmani-teaching.js'
code = course_path.read_text()
prefix = 'window.GLP_SUKHMANI_TEACHING = '
assert code.count(prefix) == 1 and code.rstrip().endswith('};')
course = json.loads(code.split(prefix,1)[1].strip()[:-1])
units = {}
for group in course['ashtpadis'].values():
    for unit in [group['salok'], *group['pauris'], *([group['rahau']] if 'rahau' in group else [])]:
        key = unit.get('id', unit['sourceIds'][0].rsplit('.',1)[0])
        assert key not in units
        units[key] = unit
alignments = read(root / 'content-intake/full-granth/alignments.json')['matches']
index = {}
for match in alignments:
    if match['courseId'] == 'sukhmani' and match['collectionId'] == 'sggs':
        index.setdefault(match['groupId'], []).append(match)
sources = {}
records = []
with_source = [d for d in read(research/'cohorts.json') if d['collection'] == 'sggs']
for cohort in with_source:
    for group_id in cohort['ids']:
        if group_id not in index: continue
        path = wave / 'drafts/sggs' / (group_id+'.json')
        draft = read(path)
        bindings = index[group_id]
        mapped = {}
        for a in bindings:
            assert a['unitSha256'] == draft['identity']['unitSha256']
            for name,field in [('sourcePath','sourceFileSha256'),('teachingPath','teachingFileSha256')]:
                if a[name] not in sources: sources[a[name]] = digest(root/a[name])
                assert sources[a[name]] == a[field]
            for fid,sid in zip(a['fullReaderLineIds'],a['sourceLineIds'],strict=True):
                assert fid not in mapped or mapped[fid] == sid
                mapped[fid]=sid
        lessons = [units[a['sourceUnitId']] for a in bindings]
        sections = draft['sections']
        expected = {row['id'] for row in draft['original']['lines']}
        assert mapped.keys() <= expected
        row_pairs=[]
        for row in draft['original']['lines']:
            rid=row['id']; sid=mapped.get(rid)
            if sid is None: continue
            orig=course['meanings'][sid]
            note = {lang:orig[lang] for lang in ('en','pa')}
            exact=any(p['lineIds']==[rid] and p['text']==note for s in sections for p in s['detailed'])
            row_pairs.append({'pinnedRow':rid,'projectRow':sid,'identicalBilingualDetailedParagraph':exact})
        def exact_match(text, field):
            return [v.get('id',v['sourceIds'][0].rsplit('.',1)[0]) for v in lessons if v[field] == text]
        deep = [{'sectionId':s['id'],'paragraph':i,'projectUnitIds':hit}
                for s in sections for i,p in enumerate(s['deep'],1) if (hit:=exact_match(p['text'],'explanation'))]
        records.append(dict(sectionOrder=draft['original']['sectionOrder'],unitId=group_id,canonicalFileSha256=digest(path),
                            titleIdenticalTo=exact_match(draft['title'],'title'),reflectionIdenticalTo=exact_match(draft['reflection'],'reflection'),
                            deepParagraphsIdenticalTo=deep,projectRowPairs=row_pairs,
                            pinnedRowsWithoutCompanion=[r['id'] for r in draft['original']['lines'] if r['id'] not in mapped]))
records.sort(key=lambda v:v['sectionOrder'])
summary={'groups':len(records),'rowPairs':sum(len(r['projectRowPairs']) for r in records),
         'identicalBilingualDetailedRowParagraphs':sum(p['identicalBilingualDetailedParagraph'] for r in records for p in r['projectRowPairs']),
         'groupsWithIdenticalProjectTitle':sum(bool(r['titleIdenticalTo']) for r in records),
         'groupsWithIdenticalProjectReflection':sum(bool(r['reflectionIdenticalTo']) for r in records),
         'identicalDeepParagraphs':sum(len(r['deepParagraphsIdenticalTo']) for r in records)}
ledger=dict(schema='glp.full-granth.sukhmani-project-reuse.v1',scope='Exact equality of bilingual objects on the listed bytes. These project-owned texts can be reused. Verbatim matches are credited as such, including where an earlier source statement used the broader term adapted. Unmatched wording is not proof of independent authorship. This ledger confers no additional draft coverage or approval.',sourceFiles=sources,summary=summary,groups=records)
(research/'sukhmani-project-reuse.json').write_text(json.dumps(ledger,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(summary))
