#!/usr/bin/env python3
"""Content-boundary and build regressions for the Living Wisdom foundation."""
import copy
import importlib.util
import json
from pathlib import Path
import sys
import unittest

sys.dont_write_bytecode = True
ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location('life_journeys', ROOT / 'tools/build-life-journeys.py')
builder = importlib.util.module_from_spec(spec)
spec.loader.exec_module(builder)


class LifeJourneys(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.original = {n: builder.read(ROOT / builder.ROOM / 'content' / (n + '.json')) for n in builder.INPUTS}

    def altered(self, fn):
        data = copy.deepcopy(self.original)
        fn(data)
        return data

    def refuse(self, fn, reason):
        with self.assertRaisesRegex(ValueError, reason):
            builder.build(data=self.altered(fn))

    def test_generated_pages_match_disk_and_exact_manifest(self):
        outputs, counts = builder.build(data=self.original)
        self.assertEqual(counts['journeys'], 15)
        self.assertEqual(counts['pages'], 19)
        self.assertEqual(counts['areas'], 12)
        self.assertEqual(counts['pillars'], 5)
        manifest = builder.read(ROOT / 'tools/learning-modules.json')['journeys']
        self.assertEqual(set(outputs), {manifest['room'] + '/' + p + '.html' for p in manifest['pages']})
        for name, data in outputs.items():
            self.assertEqual((ROOT / name).read_bytes(), data, name + ' is stale')

    def test_source_verification_never_implies_editorial_or_clinical_approval(self):
        for key, value, reason in [('source', 'unverified', 'source must have been checked'), ('editorial', 'approved', 'does not approve'), ('clinical', 'approved', 'not established')]:
            with self.subTest(key=key):
                self.refuse(lambda d: d['sources']['sources'][0]['review'].__setitem__(key, value), reason)
        self.refuse(lambda d: d['journeys'].__setitem__('editorialStatus', 'APPROVED'), 'review remains pending')

    def test_unknown_and_unused_sources_are_refused(self):
        self.refuse(lambda d: d['journeys']['journeys'][0]['sourceRefs'].append('made-up-source'), 'unknown, duplicate or missing source')
        self.refuse(lambda d: d['journeys']['journeys'][0]['steps'][0]['sourceRefs'].append('made-up-source'), 'step sources must resolve')
        def unused(d):
            row = copy.deepcopy(d['sources']['sources'][0])
            row.update(id='unused-source', url='https://example.org/unused')
            d['sources']['sources'].append(row)
        self.refuse(unused, 'must support at least one journey')

    def test_source_urls_cannot_run_code_or_embed_credentials(self):
        for url in ('javascript:alert(1)', 'http://example.org', 'https://name:password@example.org'):
            with self.subTest(url=url):
                self.refuse(lambda d: d['sources']['sources'][0].__setitem__('url', url), 'HTTPS source required')
        self.refuse(lambda d: d['sources']['sources'][0].__setitem__('checked', '2026-02-31'), 'real calendar date')

    def test_duplicate_identity_and_duplicate_source_urls_are_refused(self):
        self.refuse(lambda d: d['journeys']['journeys'].append(copy.deepcopy(d['journeys']['journeys'][0])), 'duplicate ID')
        self.refuse(lambda d: d['sources']['sources'][1].__setitem__('url', d['sources']['sources'][0]['url']), 'duplicate URL')

    def test_routes_cannot_escape_or_name_missing_pages_and_anchors(self):
        cases = [
            ('../../private-library/index.html', 'repo-relative HTML'),
            ('/psychology/index.html', 'repo-relative HTML'),
            ('https://example.org/psychology.html', 'repo-relative HTML'),
            ('psychology/not-an-existing-lesson.html', 'missing destination'),
            ('psychology/index.html#made-up-section', 'missing anchor'),
        ]
        for href, reason in cases:
            with self.subTest(href=href):
                self.refuse(lambda d: d['journeys']['journeys'][0]['connections'][0].__setitem__('href', href), reason)

    def test_child_lessons_and_false_completion_cannot_be_advertised(self):
        self.refuse(lambda d: d['journeys']['journeys'][0].__setitem__('audience', 'child'), 'separate reviewed curriculum')
        self.refuse(lambda d: d['foundation']['areas'][0].__setitem__('status', 'complete'), 'unfinished curriculum')
        def invented_existing(d):
            d['foundation']['areas'][0].update(status='extend-existing', existing=[])
        self.refuse(invented_existing, 'real destination')
        def unsupported_foundation(d):
            used = {a for j in d['journeys']['journeys'] for a in j['areas']}
            next(a for a in d['foundation']['areas'] if a['id'] not in used)['status'] = 'foundation'
        self.refuse(unsupported_foundation, 'needs a real journey')

    def test_existing_but_unshipped_destinations_cannot_be_advertised(self):
        # World Wisdom is now delivered with the app, so a repository test page stands in for
        # a page that exists but is deliberately left out of device delivery.
        self.assertTrue((ROOT / 'tests/sw-browser.html').is_file())
        self.assertFalse(builder._preview_policy.included('tests/sw-browser.html'))
        self.refuse(lambda d: d['journeys']['journeys'][0]['connections'][0].__setitem__('href', 'tests/sw-browser.html'), 'not included in device preview')

    def test_delivered_world_wisdom_destinations_are_accepted(self):
        self.assertTrue(builder._preview_policy.included('wisdom/questions.html'))
        data = self.altered(lambda d: d['journeys']['journeys'][0]['connections'][0].update(href='wisdom/questions.html'))
        builder.build(data=data)

    def test_quotes_and_scripture_payloads_cannot_enter_as_links(self):
        self.refuse(lambda d: d['journeys']['journeys'][0]['connections'][0].__setitem__('quote', 'invented quotation'), 'unexpected or missing fields')
        self.refuse(lambda d: d['sources']['sources'][0]['rights'].__setitem__('category', 'copy-the-whole-source'), 'without reproducing')

    def test_markup_in_prose_is_escaped_not_executed(self):
        payload = '<script>alert(1)</script><img src=x onerror=alert(2)>'
        data = self.altered(lambda d: d['journeys']['journeys'][0]['steps'][0]['paragraphs'].append(payload))
        pages, _ = builder.build(data=data)
        html = pages[builder.ROOM + '/anger-and-repair.html'].decode()
        self.assertIn(builder.esc(payload), html)
        self.assertNotIn(payload, html)

    def test_every_page_keeps_privacy_policy_and_keyboard_native_controls(self):
        pages, _ = builder.build(data=self.original)
        for name, data in pages.items():
            parser = builder.Markup()
            parser.feed(data.decode())
            self.assertEqual(parser.policies, [builder.CSP], name)
            self.assertEqual(parser.tags.count('h1'), 1, name)
            self.assertFalse(set(parser.tags) & {'script', 'iframe', 'form', 'input', 'textarea'}, name)
            self.assertFalse(parser.bad_attribute, name)
            self.assertIn('not yet independently reviewed', data.decode(), name)
            self.assertIn('does not collect or save your answers', data.decode(), name)
        for j in self.original['journeys']['journeys']:
            text = pages[builder.ROOM + '/' + j['id'] + '.html'].decode()
            self.assertIn('<details class="lw-answer"><summary>See an explanation</summary>', text)
            self.assertIn('href="../practice.html"', text)
            self.assertIn('An original fictional example', text)

    def test_duplicate_section_ids_and_missing_teach_back_are_refused(self):
        self.refuse(lambda d: d['journeys']['journeys'][0]['steps'][0].__setitem__('id', 'practice'), 'collides')
        self.refuse(lambda d: d['journeys']['journeys'][0]['check'].__setitem__('answer', ''), 'nonempty text')

    def journey_index(self, jid):
        return next(i for i, j in enumerate(self.original['journeys']['journeys']) if j['id'] == jid)

    def test_recovery_journeys_share_one_visible_overdose_panel(self):
        journeys = {j['id']: j for j in self.original['journeys']['journeys']}
        self.assertEqual(journeys['after-a-slip']['safety'], journeys['when-a-loved-one-uses-again']['safety'],
                         'both recovery journeys must carry the same emergency wording')
        outputs, _ = builder.build(data=self.original)
        for jid in ('after-a-slip', 'when-a-loved-one-uses-again', 'repair-with-a-child'):
            page = outputs[builder.ROOM + '/' + jid + '.html'].decode('utf-8')
            start, situation = page.index('id="safety"'), page.index('id="situation"')
            self.assertLess(start, situation, jid + ': the safety panel comes before the example')
            self.assertNotIn('<details', page[start:situation], jid + ': the safety panel is never collapsed')
        page = outputs[builder.ROOM + '/after-a-slip.html'].decode('utf-8')
        self.assertIn('911', page)
        self.assertIn('naloxone-saves-lives.html', page)

    def test_relationship_and_family_journeys_link_to_child_safety(self):
        outputs, _ = builder.build(data=self.original)
        for j in self.original['journeys']['journeys']:
            page = outputs[builder.ROOM + '/' + j['id'] + '.html'].decode('utf-8')
            expected = bool({'relationships', 'family-children'} & set(j['areas']))
            self.assertEqual('../learn/help.html#child-safety' in page, expected, j['id'])

    def test_safety_panels_are_validated(self):
        i = self.journey_index('after-a-slip')
        self.refuse(lambda d: d['journeys']['journeys'][i]['safety']['link'].__setitem__('href', 'psychology/learn/help.html#no-such-anchor'), 'missing anchor')
        self.refuse(lambda d: d['journeys']['journeys'][i]['safety'].__setitem__('sourceRefs', ['who-burnout-icd11']), 'safety sources')
        self.refuse(lambda d: d['journeys']['journeys'][i]['safety'].__setitem__('steps', []), 'text list')
        self.refuse(lambda d: d['journeys']['journeys'][i]['safety'].__setitem__('extra', 'x'), 'unexpected or missing fields')


if __name__ == '__main__':
    unittest.main(verbosity=2)
