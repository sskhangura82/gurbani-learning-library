"""Recount source coverage of the two full-Granth draft manifests.

Run with Python 3 from any directory. Writes source-coverage.json beside this file.
Witness counts use attributed works, not URLs or pages consulted. Two recorded
witnesses do not prove agreement, disagreement, or complete scholarly review.
"""
import json
from pathlib import Path

research = Path(__file__).resolve().parent
current_wave = research.parent
prior_wave = current_wave.parent / 'wave-20261129'
read = lambda path: json.loads(path.read_text())

# Different page URLs, transcriptions and inspection labels can name one work.
names = [
    ('sgpc, bachittar natak', 'SGPC, annotated Bachittar Natak (2000 printing)', 'commentary'),
    ('faridkot', 'Faridkot Teeka', 'commentary'),
    ('sri guru granth darpan', 'Professor Sahib Singh, Sri Guru Granth Darpan', 'commentary'),
    ('sri jaap sahib steek', 'Professor Sahib Singh, Sri Jaap Sahib Steek', 'commentary'),
    ('manmohan singh', 'Bhai Manmohan Singh, translation', 'translation'),
    ('sant singh khalsa', 'Dr. Sant Singh Khalsa, translation', 'translation'),
    ('narain singh', 'Pandit Giani Narain Singh', 'commentary'),
    ('harbans singh', 'Giani Harbans Singh, Akal Ustat Darshan', 'commentary'),
    ('sardara singh', 'Sardara Singh, Akal Ustat Steek', 'commentary'),
    ('jaswant singh neki', 'Jaswant Singh Neki, Basking in the Divine Presence', 'study'),
    ('aaeenaa', 'Aaeenaa, Sikh Translations, Jaap Sahib series', 'mediated'),
    ('sant sewa singh', 'Sant Sewa Singh, Nitnem Saral Steek', 'commentary'),
    ('talib', 'Gurbachan Singh Talib, translation', 'translation'),
    ('jaggi', 'Ratan S. Jaggi, Punjabi translation', 'translation'),
    ('surinder s. kohli', 'Surinder S. Kohli, English translation', 'translation'),
    ('jodh singh', 'Jodh Singh, translation', 'translation'),
    ('sikh translations', 'Aaeenaa, Sikh Translations, Jaap Sahib series', 'mediated'),
]

def classify(source):
    label = source['label'].casefold()
    if ('project-owned' in label or 'glp-001' in label or 'ai-assisted' in label):
        return 'project draft', 'project'
    if source['kind'] in {'LEXICON', 'HISTORICAL_RESEARCH'}:
        return source['label'], 'context'
    for fragment, name, role in names:
        if fragment in label:
            if 'series introduction' in label and ('signed introduction' in label or 'statement of authorship' in label):
                return name, 'context'
            if 'das granthi steek' in label:
                return name + ', Das Granthi Steek', role
            return name, role
    return source['label'], 'unclassified'

def view(rows):
    return {
        'draftGroups':len(rows),
        'groupsWithPinnedOriginal':sum(r['pinnedOriginal'] for r in rows),
        'externalSourceRecords':sum(r['externalRecords'] for r in rows),
        'groupsWithExternalTeachingWitness':sum(bool(r['witnesses']) for r in rows),
        'groupsWithTwoOrMoreExternalTeachingWitnesses':sum(len(r['witnesses']) >= 2 for r in rows),
        'groupsWithExactlyOneExternalTeachingWitness':sum(len(r['witnesses']) == 1 for r in rows),
        'groupsWithoutClassifiedExternalTeachingWitness':sum(not r['witnesses'] for r in rows),
        'groupsWithTwoOrMoreNamedCommentaries':sum(r['commentaries'] >= 2 for r in rows),
        'groupsWithTranslationWitness':sum(r['hasTranslation'] for r in rows),
        'unclassifiedLabels':sorted({label for r in rows for label in r['unclassified']}),
    }

groups = []
for wave in (prior_wave, current_wave):
    for unit in read(wave/'manifest.json')['units']:
        draft = read(wave/unit['path'])
        row = draft['original']
        sources = draft['sources']
        assert sources[0]['kind'] == 'ORIGINAL_EDITION'
        assert all(s['inspection'] == 'AUTHOR_REPORTS_INSPECTED' and s['locator'] and s['url'] for s in sources[1:])
        evidence = [classify(s) for s in sources[1:]]
        witnesses = {(name, role) for name, role in evidence if role in {'translation', 'commentary', 'mediated', 'study'}}
        groups.append(dict(collection=unit['collection'], id=unit['id'], section=row['sectionId'], order=row['sectionOrder'],
            pinnedOriginal=sources[0]['inspection']=='PINNED_ORIGINAL_VERIFIED',
            externalRecords=sum(role!='project' for _,role in evidence),
            witnesses=sorted(name for name,_ in witnesses),commentaries=sum(role=='commentary' for _,role in witnesses),
            hasTranslation=any(role=='translation' for _,role in witnesses),
            unclassified=[name for name,role in evidence if role=='unclassified']))
assert len({(r['collection'],r['id']) for r in groups})==len(groups)
report=dict(schema='glp.full-granth.source-coverage.v1',
    scope='Manifest-listed canonical drafts in both waves. Held and previously admitted lessons excluded. Work-level coverage counts author-reported, cited consultation. A bibliographic record can cover only part of a group. A different viewpoint cannot be inferred from witness counts. A comparative narrative, lexicon and an internal educational draft are not counted as second commentaries.',
    totals=view(groups),byCollection={name:view([r for r in groups if r['collection']==name]) for name in ['sggs','dasam']},
    bySection={sec:view([r for r in groups if r['section']==sec]) for sec in sorted({r['section'] for r in groups})},
    groups=groups)
(research/'source-coverage.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(report['totals']))
