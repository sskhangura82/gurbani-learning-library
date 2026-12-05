"""Test harness for tools/build-wisdom.py: load the real library, apply one
named defect in memory, and report whether the builder refuses it."""
import copy, importlib.util, json, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location('build_wisdom', ROOT / 'tools/build-wisdom.py')
bw = importlib.util.module_from_spec(spec); spec.loader.exec_module(bw)


def run(mutate):
    lib = bw.Library()
    mutate(lib)
    try:
        lib.validate()
        bw.VARIANTS.clear(); bw.VARIANTS.update(v for q in lib.quotes.values() for v in q.get('variants', []))
        pages = bw.Renderer(lib).all_pages()
        errors = bw.check_pages(pages)
        if errors:
            raise bw.BuildError('\n'.join(errors))
    except bw.BuildError as e:
        return {'refused': True, 'why': str(e)}
    return {'refused': False, 'pages': {k: v for k, v in pages.items() if k in ('teaching-epictetus-control.html', 'daily.html')}}


def t(lib, tid): return lib.teachings[tid]

DEFECTS = {
    'none': lambda lib: None,
    'unverified-quote-in-teaching': lambda lib: t(lib, 'rumi-reed')['quotes'].append('u-rumi-seeking'),
    'copyrighted-source-quoted': lambda lib: lib.quotes['q-ench-5'].update(translationSource='goldberg-2022-mbi'),
    'teacher-unknown-kind': lambda lib: lib.teachers['rigveda'].update(kind='deity'),
    'vedic-quote-unverified-source': lambda lib: lib.sources['paramananda-upanishads'].update(verification='pending'),
    'section-unknown-course': lambda lib: lib.sections[0]['courses'].append('psychology/not-a-course'),
    'section-missing': lambda lib: lib.sections.pop(),
    'text-in-no-section': lambda lib: lib.sections[2]['teachers'].remove('upanishads'),
    'course-lesson-outside-courses': lambda lib: lib.teachings['katha-chariot'].update(course={'label': 'Elsewhere', 'href': 'teaching-rumi-reed.html'}),
    'gurbani-pointer-with-text': lambda lib: next(p for p in lib.bridges['acceptance']['perspectives'] if p['kind'] == 'gurbani-pointer').update(text='an explanation written here'),
    'supervised-practice-with-steps': lambda lib: next(p for p in lib.practices['practices'] if p['id'] == 'kapalabhati').update(steps=['breathe out forcefully']),
    'gurmukhi-outside-quote': lambda lib: t(lib, 'epictetus-control')['glance']['simple'].append('ਹੁਕਮ'),
    'cure-claim': lambda lib: t(lib, 'buddha-breath')['glance']['simple'].append('This practice cures anxiety.'),
    'broken-link': lambda lib: t(lib, 'seneca-time')['understand']['connections'].append({'label': 'Nowhere', 'href': 'no-such-page.html'}),
    'broken-anchor': lambda lib: t(lib, 'seneca-time')['understand']['connections'].append({'label': 'Missing section', 'href': '../practice-sources.html#no-such-section'}),
    'daily-uses-unverified': lambda lib: lib.daily['days'].append({'label': 'x', 'quote': 'u-buddha-peace', 'teaching': 'buddha-breath', 'explain': ['x'], 'question': 'x?'}),
    'unverified-isbn': lambda lib: lib.books['books'][0].update(isbn='0000000000'),
    'page-number-unverified': lambda lib: lib.books['books'][0].update(pages='p. 12'),
    'missing-section': lambda lib: t(lib, 'marcus-morning')['study'].update(differences=[]),
    'no-reflection-question': lambda lib: t(lib, 'marcus-morning')['glance'].update(reflection='Think about it.'),
    'evidence-card-without-source': lambda lib: t(lib, 'buddha-breath')['study']['evidence'].append({'level': 'supported', 'claim': 'x', 'sources': []}),
    'streak-language': lambda lib: lib.daily.update(intro='Keep your streak going every day.'),
    'gurbani-text-as-quotation': lambda lib: (lib.teachers.__setitem__('guru', {'id': 'guru', 'name': 'x', 'tradition': 'gurbani', 'sources': []}), lib.quotes['q-bulleh-kaun'].update(teacher='guru')),
    'escaped-markup': lambda lib: t(lib, 'epictetus-control')['glance']['simple'].append('<script>alert(1)</script>'),
    # One shared source registry with the Wisdom Traditions courses.
    'course-source-off-registry': lambda lib: course_source(lib, 's-mn19').pop('registry'),
    'course-source-unknown-record': lambda lib: course_source(lib, 's-mn19').update(registry='no-such-record'),
    'course-link-differs': lambda lib: course_source(lib, 's-mn19').update(url='https://example.org/other'),
    'course-unread-but-verified': lambda lib: course_source(lib, 's-rahula-1959').update(access='text-read'),
    'course-read-but-pending': lambda lib: lib.sources['sc-mn19'].update(verification='pending'),
    'course-gurbani-in-registry': lambda lib: next(s for c in lib.courses for s in c['sources'] if s.get('access') == 'corpus').update(registry='sc-mn19'),
    # Work, edition, witness and review are separate questions (checkpoint C review).
    'quoted-source-without-layers': lambda lib: lib.sources['long-marcus'].pop('layers'),
    'unresolved-witness-as-public-domain': lambda lib: lib.sources['punjabi-kavita-bulleh'].update(rights='public-domain'),
    'unresolved-rights-without-flag': lambda lib: lib.sources['long-marcus']['layers']['witness'].update(status='cleared') or lib.sources['long-marcus'].update(rights='witness-unresolved'),
    'open-witness-without-credit': lambda lib: lib.sources['schenkl-encheiridion-grc']['layers']['witness'].pop('credit'),
    'language-review-unrecorded': lambda lib: lib.sources['sawikisource-gita']['layers']['review'].pop('language'),
    'quote-passage-not-listed': lambda lib: lib.sources['arnold-song-celestial']['passages'].pop(),
    # Text, later readings, scholarship and modern use are kept apart and cited.
    'vedic-study-free-paragraph': lambda lib: t(lib, 'gita-action')['study'].update(interpretations=['One paragraph mixing every reading.']),
    'vedic-study-without-readings': lambda lib: t(lib, 'gita-friend')['study'].pop('readings'),
    'later-reading-uncited': lambda lib: next(r for r in t(lib, 'chandogya-tat-tvam-asi')['study']['readings'] if r['layer'] == 'later').pop('sources'),
    'later-reading-anonymous': lambda lib: next(r for r in t(lib, 'chandogya-tat-tvam-asi')['study']['readings'] if r['layer'] == 'later').pop('who'),
    'collation-witness-quoted': lambda lib: lib.quotes['q-ddj-8'].update(originalSource='kanripo-ddj-hfl'),
    'readings-without-setting': lambda lib: t(lib, 'gita-friend')['study'].update(readings=[r for r in t(lib, 'gita-friend')['study']['readings'] if r['layer'] != 'setting']),
}


def course_source(lib, sid):
    return next(s for c in lib.courses for s in c['sources'] if s['id'] == sid)

if __name__ == '__main__':
    print(json.dumps(run(DEFECTS[sys.argv[1]])))
