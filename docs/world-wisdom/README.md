# World Wisdom build log (GLP-001)

Claude's lane under the founder's Mind, Body & World Wisdom mandate of 4 December 2026 (four coordinated prompts: master mission; authentic yoga, breathing and Buddhist meditation; Great Books & Teachers; World Wisdom, philosophy and connected learning). Gurbani, both Granths, Nitnem, Hukamnama, santhiya and Sikh history stay with the founder and ChatGPT and are not touched here.

Status of everything below: **AI-assisted draft. Not independently reviewed. Not merged, not deployed.** On the combined branch (`claude/wisdom-integration-20261205`, PR #107) the library is linked from the Mind home and cached offline; see the update at the end.

## Where the work lives

- Branch `claude/world-wisdom-20261204`, stacked on `claude/thoughtology-module1-20261204` (PR #103). Draft PR into that branch.
- Library folder: `wisdom/`. Builder: `tools/build-wisdom.py`. Tests: `tests/wisdom.mjs` with `tests/wisdom_harness.py`.
- Registered in `tools/learning-modules.json` under `wisdom` (every page by name, every registry and content file, one stylesheet). `tools/learning-modules.mjs` adds those files to the release gate's application additions and the gate (`tests/helpers/mind-science-scope.mjs`) applies the script-free page checks to every Wisdom page. The builder is a pinned learning tool (`tests/fixtures/learning-module-tool-digests.json` refreshed in the same commit).

## What is in batch 1

| Part | Count |
|---|---|
| Generated pages | 62 |
| Teachings (three depths, eight sections each) | 14 |
| Bridge cards | 5 (who am I, suffering, anger, acceptance, mortality) |
| Connected Wisdom questions | 20 (17 with pages; 3 listed as being prepared) |
| Teachers / traditions | 7 / 6 (the Vedas area added as a planned section) |
| Verified quotations shown | 16, plus 3 recorded paraphrase or untraced sayings |
| Sources in the registry | 19 |
| Breathing practices classified | 18 in four classes |
| Great Books entries | 35, 26 linked to existing studies or teachings |
| Research registry | 35 institutions and sources, 14 backlog items |

Teachings: Bulleh Shah (kafi 21), Rumi (Masnavi I, reed proem), Epictetus (Encheiridion 1 and 5), Marcus Aurelius (Meditations II.1, IV.17, V.16), Seneca (Shortness of Life I; Of Anger I.1 and III.36), the Buddha (SN 56.11, SN 22.59, MN 118 with MN 10, Dhammapada 1-2 and 5).

## How quotations were verified

Every quotation was copied by code from the witness named in `wisdom/registry/sources.json`, never retyped:

- Long's Epictetus and Marcus, Stewart's Seneca (1889, with page markers) and Redhouse's Masnavi (1881): Project Gutenberg texts through the GITenberg mirror.
- Schenkl's Greek Encheiridion: Perseus canonical-greekLit (CC BY-SA).
- Pali and Sujato's English: SuttaCentral bilara-data, published branch (CC0, licence file read).
- Persian Masnavi couplets: Ganjoor (one digital witness).
- Bulleh Shah, kafi 21: punjabi-kavita.com, read in the browser (one digital witness of unstated edition). The English beside it is our own study rendering, labelled every time.
- Research claims: PubMed abstracts (Goldberg 2022, Farias 2020, Kindred 2022, Webb 2012, Hoellen and Laux 1988).

The generator script is kept outside the repository; the registry records the witness and date for each text.

## Rules the builder enforces

See the module docstring of `tools/build-wisdom.py`. In short: only verified originals and translations from reusable sources appear as quotations; editorial translations are labelled; untraced sayings never appear; Gurbani perspectives are links to the Gurbani lane, and Gurmukhi appears only inside registered non-scripture quotations or declared spelling variants; class three and four breathing practices carry no instructions; every teaching has three depths and all sections; links and anchors resolve; pages are script-free; mandate-excluded phrases are refused outside the method page. `tests/wisdom.mjs` proves sixteen refusals.

## Checks run (4 December 2026)

- `python3 -B tools/build-wisdom.py --check`: 62 pages current.
- `node --test tests/wisdom.mjs tests/mind-ideas.mjs tests/learning-modules.mjs tests/mind-science.mjs tests/thoughtology.mjs tests/thoughtology-modules.mjs`: 130 pass.
- `node --test tests/service-worker.mjs tests/mind-integration-preservation.mjs tests/private-offline-boundary.mjs tests/integration-preservation.mjs tests/psychology-room.mjs` (after a bounded deeper fetch): 28 pass.
- Every room's `build-mind-ideas.py --check`, `build-start-anywhere.py --check`, `learning_nav.py --check`, `build-mind-science.py --check`: PASS. Offline worker unchanged (1,152 assets).
- `tests/library-script-integrity.mjs` cannot run here (esbuild not installed); CI is the reference.
- Pages opened at 390 px in headless Chromium: no overflow, no console errors. **No physical iPhone check.**

## Not done yet, and why

1. **No door into the app yet.** Linking from the Mind home and caching offline also puts the pages into the phone-preview packager and appearance overlay, which are reviewed, pinned tools. That integration is the next step and needs one decision from the founder: should World Wisdom have its own door on the library home (recommended, since it is not psychology) or sit under the Mind home?
2. Punjabi explanations: original texts are shown; Punjabi teaching text is the next layer.
3. Collation owed: Bulleh Shah (printed edition and Shahmukhi), Rumi (critical edition), Persian review of our study rendering.
4. Yoga posture library, deeper respiratory science pages beyond Thoughtology module four, Buddhist living traditions, the rest of the Stoic curriculum, Sufi poets beyond two, and the broader world traditions: see `wisdom/registry/backlog.json`.
5. Kindle and Readwise: designed as a private workflow only; nothing connected.

## Continuation point

Next batch, in order: the app door and offline integration (after the founder's choice); Punjabi explanations for the 14 teachings; Stoic four-virtues module with Musonius Rufus; Satipaṭṭhāna in full and the five hindrances; Shah Hussain and Sultan Bahu from checked witnesses; the posture library with safe illustrations.

## Combined branch update (5 December 2026)

ChatGPT's review asked for World Wisdom to be the shared architecture for scriptures, traditions, teachers, books, quotations and source provenance, with the Wisdom Traditions courses (PR #104) as the deeper structured study. On `claude/wisdom-integration-20261205`:

- **One source registry.** `wisdom/registry/sources.json` holds the 57 further sources the three courses cite (76 records). Each course source names its record in a `registry` field; Gurbani corpus locations stay with the Gurbani lane. The builder refuses a course source that is off the registry, has a different link, or claims a verification it does not have; `tests/wisdom.mjs` proves six refusals and checks every link.
- **Traditions, books, questions.** Course links on the Buddhist and Vedic traditions (the Vedic area is no longer "being prepared"); a new Mahāyāna, Zen and Tibetan tradition; five book entries linked to course pages and 18 added; questions and bridge cards point to the course pages that answer them; the home page lists the courses.
- **App and offline.** Door on the Mind home under Wisdom traditions; start page routes; pages on the phone-preview list and in the offline cache, registry JSON excluded. `tools/package-device-preview.py` and `tools/preview/appearance_overlay.py` each gained one line to admit `wisdom/`.
- The founder's choice of a front-page card remains open; the recommendation is one World Wisdom card rather than separate cards per tradition.
- **Gurmat guide on the same branch.** The Gurbani lane's bilingual Gurmat guide (PR #106) now sits beside World Wisdom on the combined branch. World Wisdom's Gurbani tradition page and the guide stay in their own lanes; Living Wisdom journeys may link to a guide lesson only as a labelled related study, never as a source for a psychological claim.

## Founder decisions of 5 December: ten sections and the Vedic source studies

The founder chose this branch as the single home for the combined library and one World Wisdom card on the main home page. The card was added in the Gurbani lane (3ff354d, `docs/world-wisdom-home/`); this lane did not add a second one. On top of it:

- **Ten sections**, in the founder's order, from `wisdom/registry/sections.json`: Buddhist teachings and scriptures; Thich Nhat Hanh and Buddhist philosophers; Vedas and Upanishads; Bhagavad Gita; Sufi wisdom; Stoic philosophy; other philosophical and wisdom traditions; Great Books and Teachers; Comparative Wisdom; authentic source texts and references. Each section page (`wisdom/section-*.html`) gathers what already exists: the course and its lessons in order, the source studies, teacher and text pages, bridge cards, more links and what is planned. Nothing is copied. The hub now opens with the ten sections.
- **One curriculum, no competing pages.** The Wisdom Traditions courses (PR #104) are the step-by-step lessons. The teaching pages are source studies: each is built on one verified passage. Eleven source studies now name their course lesson at the top ("To learn the whole idea step by step, see the course lesson …"), so a reader on either page reaches the other.
- **Vedic source studies folded in** from branch `claude/world-wisdom-vedic-draft-20261204` (c0ba75f), which was withdrawn from PR #105 to avoid two Vedic areas: Rigveda 10.129, 1.164.46 and 1.164.20; Īśā 1; Kaṭha 1.3.3-9; Chāndogya 6.8.7; Gītā 2.47-48. Each shows the Sanskrit from a named digital witness and a public-domain translation. Scripture pages for the Rigveda, the Upaniṣads and the Bhagavad Gītā (`kind: text`). The who-am-i bridge gains the Upaniṣadic Self, named as the opposite of the Buddha's not-self; the acceptance bridge gains the Gītā. Three Daily Wisdom reflections; three public-domain classics.
- **No duplicate source records.** Griffith's translation is cited through the course's existing per-hymn records (`griffith-rv-1-164`, `griffith-rv-10-129`), which now note the second witness read for the source studies (Wikisource, checksummed). UNESCO is the existing record. New records are only what was not yet there: the two Sanskrit witnesses, Paramananda, Arnold, and Müller's Chāndogya 6.8 (a passage that was read, distinct from the course's citation-only record of the whole volume).
- **Builder refusals added** (`tests/wisdom.mjs`): unknown scripture-record kind; a source study whose source is not verified; a section naming an unregistered course; fewer than ten sections; a teacher or text in no section (its source studies would be unreachable from the hub); a course lesson link that leaves the Wisdom Traditions courses. The Gurbani-pointer refusal now finds the pointer by kind, not by position.
- **Registration.** 84 World Wisdom pages (was 63), `registry/sections` in the content list, preview list regenerated from the registry, worker `0.44-wisdom-gurmat-integration-20261205-sections-1`. The Gurmat builder refreshed its own record of the preview-list hash; no Gurmat content changed.
- **Lane allow-list** now admits `docs/world-wisdom-home/` and `evidence/world-wisdom-home/` from the home-entrance commit (b8f2f0b).

Checks (local): every builder `--check` passes; 249 Node tests across learning-modules, wisdom, mind-ideas, mind-science, gurmat-guide, library-script-integrity, thoughtology, psychology-room, preservation and offline suites pass; life-journeys and preview-package pass; app bundles, app SRI (1,234 pages) and reader SRI pass. Pages checked at 390 px in headless Chromium: no overflow. The Node browser suites need a Playwright browser this workspace cannot download; CI runs them. No physical iPhone check.

### Bhagavad Gita section: four more source studies (5 December)

- 2.14 (cold and heat, pleasure and pain come and go), 2.62-63 (from dwelling on a thing to losing yourself), 6.5-6 (be your own friend, not your own enemy), 6.35 (the restless mind is held by practice and letting go). Each: Sanskrit from the Advaita Sharada root text, Arnold's lines located in the Gutenberg text by code, and a labelled close study rendering (review by a Sanskrit reader pending). Cross-references checked in the Sanskrit witness (2.13, 2.15, 2.54-72, 2.61, 2.64-65, 6.19, 6.34, 6.47; Yoga Sūtra 1.12 named, not quoted).
- Linked to the Mind Library pages on craving, self-compassion, attention and habits, to Living Wisdom's thinking-in-circles journey, and to the Kaṭha, Buddhist and Stoic source studies, each with the difference named. No breathing instruction is given.
- Questions on craving, anger, discipline and adversity now include them; two Daily Wisdom reflections added.
- 88 World Wisdom pages; worker 0.44-wisdom-gurmat-integration-20261205-12.

## Checkpoint D: review corrections, a Stoic course, first Chinese studies (5 December)

ChatGPT's checkpoint C review (Project Archive, 5 December) accepted the ten-section architecture and asked for editorial and source-verification corrections before more passages. On `claude/wisdom-integration-20261205`:

**Comparison cards (`1857cf5`).**
- *Who am I?* No longer says the Buddha and Bulleh Shah agree on "the deepest truth about us". Both challenge identification with familiar labels or aspects of experience, for different reasons and toward different ends. SN 22.59 is described as finding none of the aggregates fit to be called self, without positing a witnessing Self. The framing separates ātman, anattā, psychological identity, and the Gurbani terms haumai and Jot (not defined here; the pointer goes to the Gurmat guide's lesson on the mind and haumai, with the Mind Library's connected page as a second link).
- *Acceptance.* The lede now says the Gītā teaches action without attachment to its fruits. Agreement names the three perspectives it covers (Epictetus, the Gītā, ACT) and says Gurbani's view is not claimed. The Gurbani pointer goes to the Gurmat lesson on Hukam and responsible action, with the Pauri 2 lesson and the complete Japji reader. The framing says acceptance never means ignoring consequences, injustice or symptoms.

**Readings kept in layers.** The eleven Vedic and Gītā source studies replace their free "interpretations" paragraph with labelled `readings`: the text in its own setting; later traditions of reading; modern scholarship; modern uses. Every later or scholarly reading names whose it is and cites a source: IEP (Stoker on Madhva, Ranganathan on Rāmānuja and the Gītā), SEP (Diller, Chadha), Brereton 1986 and 1999, Houben 2000, Madhva's Chāndogya commentary (Vasu 1909), Śaṅkara's Īśā commentary (Hiriyanna 1911), Tilak (1915) and Gandhi (1929). Claims that could not be sourced were removed. The Rigveda studies say their "One" is not Gurbani's Ik Oankar. The builder refuses a Vedic study with a free paragraph, without readings, without a setting layer, or with an unnamed or uncited later or scholarly reading.

**Rights in four layers.** Every source a shown quotation relies on records the underlying work, the named edition or translation, the digital witness actually read (with its terms), and the review state (collation and language review), plus the passages each quotation uses. New rights category `witness-unresolved`: the two Sanskrit witnesses (no licence stated), the Ganjoor Masnavi page and the punjabi-kavita Bulleh Shah page. Each is labelled beside every quotation that uses it, and the rights page lists everything not yet cleared (`python3 -B tools/build-wisdom.py --blockers` prints the list). CC BY-SA credit is shown beside Perseus Greek and Wikisource English text. AI-assisted study renderings are labelled as drafted with AI assistance and awaiting review by a qualified reader. Arnold, Advaita root-text and Rigveda reference metadata corrected. Eleven refusal tests added.

**Stoic philosophy course (`a7fc5c8`, `psychology/wisdom-stoic/`, module `wisdom-4`).** Ten connected ideas: where Stoicism comes from; what is up to us; impressions and judgment; four virtues; good, bad and indifferent; emotions as judgments and anger; roles and duties; citizens of the world; daily exercises; Stoicism today. Taught from Long's Encheiridion and Discourses selection, Long's Marcus, and Stewart's Seneca, with Higginson's Encheiridion as a second translation; dates and doctrine summaries from Baltzly's SEP entry (2023). 31 evidence cards, 12 pictures, 30 links, 11 questions, 5,477 words. Ench. 30's line about submitting to a father's blows is flagged wherever duty is taught, with the help page linked. Musonius Rufus is named but not studied until a cleared witness of his lectures has been read; Seneca's letters wait for a checked witness. Registered in the Stoic section, Start Anywhere and the app.

**Daoist and Confucian source studies (`3362a2d`).** Daodejing 8 and 33 and Analects XV.23 (15.24 in many editions) and II.17, in Classical Chinese with Legge's translations. Chinese from Project Gutenberg 7337 and Legge's bilingual edition (4094); both collated with Kanseki Repository texts, which are read only and cannot be quoted (refusal test). New tradition and text pages in the "other traditions" section.

**Still open.** Replace the four unresolved witnesses (Sanskrit Wikisource or GRETIL files with stated terms; a critical Masnavi edition; a printed Bulleh Shah edition), or obtain permission. Reviews by qualified readers of Sanskrit, Persian, Punjabi and Classical Chinese. The Gītā chapter-by-chapter curriculum and Upaniṣads by text (not started in this checkpoint). Sufi studies: Gertrude Bell's Hafiz (1897) and Nicholson's Kashf al-Mahjub (1911) are available as public-domain English witnesses; Punjabi originals of Shah Hussain and Sultan Bahu need a cleared witness. The Gita Supersite is recorded as a lead, not yet read. Earlier comparison-card review obligations remain.

Checks (local): every builder `--check` passes; learning-modules, wisdom (50 tests), mind-ideas, thoughtology, gurmat-guide, psychology-room, preservation, toolchain, source-integrity, verify and service-worker suites pass; preview-package passes. CI on `581da5d` and `a7fc5c8`: 24/24. 96 World Wisdom pages; 104 registry records; 34 quotation records; 29 teachings; worker `0.44-wisdom-gurmat-integration-20261205-18`.

## Checkpoint E (5 December 2026, afternoon)

Founder message of 12:39 PT, relaying ChatGPT's review of checkpoint D (corrections accepted at the inspected scope).

**Source witnesses.**
- Sanskrit is now shown from Sanskrit Wikisource under CC BY-SA 4.0, with credit and a licence link beside every Sanskrit quotation. Page revision ids are recorded in `wisdom/registry/sources.json` (`sawikisource-gita`, `sawikisource-upanishads`, `sawikisource-rigveda`), and every display change (markup removed, verse numbers restyled, a dropped visarga in Īśā 1, a closed space in Kaṭha 1.3.4) is listed.
- All 700 Gītā verses were collated between Wikisource and the Advaita Sharada text: 539 agree letter for letter, and most others differ only in how a nasal is written. Real variants in the verses shown are recorded on each quotation (for example the plural reading of 1.28 and *tvā* for *tvāṁ* in 11.32 and 18.66).
- Rumi's opening couplets now follow Nicholson's 1925 critical edition (Leiden), read from the page image on the Internet Archive scan. His first line reads "listen to the reed, how it tells a tale, complaining of separations"; the popular text (Ganjoor) swaps the two verbs. The Source Library copy found by the reviewer blocks automated reading and reserves text and data mining, so it was used only to identify the edition.
- The Advaita Sharada, Saswara and Ganjoor texts are now collation witnesses only: nothing from them is shown.
- Still unresolved: the Bulleh Shah witness (punjabi-kavita.com). It stays listed in `release-blockers.json`.

**Bhagavad Gītā.**
- A new course, `psychology/wisdom-gita` (wisdom-5): eighteen chapter lessons in order, each taught as a whole, with two evidence cards, a picture and a link to a verse study.
- Sixteen new verse studies, so every chapter now has at least one. Each shows the Sanskrit, a software transliteration (review pending), Telang's 1882 translation with its printed page, and the readings of Śaṅkara, Rāmānuja and Madhva kept apart. Commentary was read on the Heritage IIT Kanpur Gītā pages: Śaṅkara and Rāmānuja in their English translations (summarised, never quoted), and Madhva in Sanskrit (the library's reading, marked for review).
- New registry records: `telang-sbe8`, `heritage-shankara-gita`, `heritage-ramanuja-gita`, `heritage-madhva-gita`, `nicholson-masnavi-1925`.

**Tooling.** `tools/build-mind-ideas.py` now has number words up to twenty, because the course has eighteen lessons. Digests were repinned.

**Still open:** a qualified Sanskrit reader for the Wikisource texts, the transliterations and the Madhva summaries; a Persian reader for Nicholson; a cleared Bulleh Shah witness; the Upanishads text by text; the Sufi studies; more Chinese chapters; and the Connected Wisdom themes.
