# World Wisdom build log (GLP-001)

Claude's lane under the founder's Mind, Body & World Wisdom mandate of 4 December 2026 (four coordinated prompts: master mission; authentic yoga, breathing and Buddhist meditation; Great Books & Teachers; World Wisdom, philosophy and connected learning). Gurbani, both Granths, Nitnem, Hukamnama, santhiya and Sikh history stay with the founder and ChatGPT and are not touched here.

Status of everything below: **AI-assisted draft. Not independently reviewed. Not merged, not deployed, not yet linked from the app or cached offline.**

## Where the work lives

- Branch `claude/world-wisdom-20261204`, stacked on `claude/thoughtology-module1-20261204` (PR #103). Draft PR into that branch.
- Library folder: `wisdom/`. Builder: `tools/build-wisdom.py`. Tests: `tests/wisdom.mjs` with `tests/wisdom_harness.py`.
- Registered in `tools/learning-modules.json` under `wisdom` (every page by name, every registry and content file, one stylesheet). `tools/learning-modules.mjs` adds those files to the release gate's application additions and the gate (`tests/helpers/mind-science-scope.mjs`) applies the script-free page checks to every Wisdom page. The builder is a pinned learning tool (`tests/fixtures/learning-module-tool-digests.json` refreshed in the same commit).

## What is in the library (after batch 2)

| Part | Count |
|---|---|
| Generated pages | 73 (62 after batch 1) |
| Teachings (three depths, eight sections each) | 21 (14 + 7) |
| Bridge cards | 5 (who am I, suffering, anger, acceptance, mortality); who am I and acceptance widened in batch 2 |
| Connected Wisdom questions | 20 (18 with pages; 2 listed as being prepared) |
| Teachers and texts / traditions | 7 teachers and 3 anonymous scriptures / 6 |
| Verified quotations shown | 23, plus 3 recorded paraphrase or untraced sayings |
| Sources in the registry | 26 |
| Breathing practices classified | 18 in four classes |
| Great Books entries | 38, 29 linked to existing studies or teachings |
| Research registry | 35 institutions and sources, 14 backlog items |
| Daily Wisdom reflections | 13 |

## Batch 1

Batch 1 teachings: Bulleh Shah (kafi 21), Rumi (Masnavi I, reed proem), Epictetus (Encheiridion 1 and 5), Marcus Aurelius (Meditations II.1, IV.17, V.16), Seneca (Shortness of Life I; Of Anger I.1 and III.36), the Buddha (SN 56.11, SN 22.59, MN 118 with MN 10, Dhammapada 1-2 and 5).

## Batch 2: the Vedas and the Upaniṣads (founder's ruling of 4 December, evening)

A separate area, kept in its Hindu setting and connected to the rest by bridge cards and question pages, never blended.

- Scripture pages (anonymous texts, marked `kind: text` so the builder labels them 'Origin and setting' rather than 'Life'): the Rigveda, the Upaniṣads, the Bhagavad Gītā.
- Seven teachings: Rigveda 10.129 (the hymn of creation), 1.164.46 (one truth, many names), 1.164.20 (two birds in one tree); Īśā 1; Kaṭha 1.3.3-9 (the chariot); Chāndogya 6.8.7 (tat tvam asi); Gītā 2.47-48.
- Each quotation shows the Sanskrit and a public-domain translation (Griffith 1896, Paramananda, Müller 1879, Arnold), plus our labelled study rendering where the published one is free (Īśā 1, Gītā 2.47-48).
- The who-am-i bridge now adds the Upaniṣadic Self and names it as the opposite of the Buddha's not-self; the acceptance bridge adds the Gītā beside Epictetus, Hukam (pointer only) and ACT.
- The tradition page explains the four Vedas, oral transmission (UNESCO), the later layers and what is planned.

How the Vedic texts were verified:

- Sanskrit, Upaniṣads and Gītā: `sanskrit/raw_etexts` on GitHub (Advaita Sharada root texts), commit b0ffcf0. Sanskrit, Rigveda: `daithal/saswara-rigveda`, word-separated Devanagari, commit 84d8053. Both read by clone, copied by code. Display drops accent marks, the edition's word-join marks and pause commas, and writes ꣳ as ं; each record says so.
- Griffith's Rigveda and Müller's Chāndogya: Wikisource, read in the browser; each verse checked by SHA-256 computed in the page and again after copying.
- Paramananda and Arnold: Project Gutenberg through the GITenberg mirror. Paramananda's file uses the old DOS code page; the generator decodes it as such.
- Facts in the explanations were checked against the Sanskrit witnesses where they could be (Isha has 18 verses; tat tvam asi closes 6.8 to 6.16; the two-birds verse returns in Muṇḍaka 3.1.1 and Śvetāśvatara 4.6 with a following verse on the Lord; Kaṭha 1.2.1-2, 1.3.10-11 and 2.3.11; Gītā 2.50 and 9.27).
- Two refusal tests added: a scripture record with an unknown kind, and a hymn quotation whose source is not verified (`tests/wisdom.mjs`, now 18 refusals). One existing refusal test now finds the Gurbani pointer by kind instead of by position, so it still tests the same rule after a perspective was added.

Not yet: Patañjali's Yoga Sūtras (the only public-domain text at hand, Johnston 1912, is an interpretation in Christian-mystical terms, so it waits for a close translation such as Woods 1914); the other three Vedas; more Upaniṣads; Punjabi explanations; collation of both Sanskrit witnesses with printed editions; review of the study renderings by a Sanskrit reader.

## How batch 1 quotations were verified

Every quotation was copied by code from the witness named in `wisdom/registry/sources.json`, never retyped:

- Long's Epictetus and Marcus, Stewart's Seneca (1889, with page markers) and Redhouse's Masnavi (1881): Project Gutenberg texts through the GITenberg mirror.
- Schenkl's Greek Encheiridion: Perseus canonical-greekLit (CC BY-SA).
- Pali and Sujato's English: SuttaCentral bilara-data, published branch (CC0, licence file read).
- Persian Masnavi couplets: Ganjoor (one digital witness).
- Bulleh Shah, kafi 21: punjabi-kavita.com, read in the browser (one digital witness of unstated edition). The English beside it is our own study rendering, labelled every time.
- Research claims: PubMed abstracts (Goldberg 2022, Farias 2020, Kindred 2022, Webb 2012, Hoellen and Laux 1988).

The generator script is kept outside the repository; the registry records the witness and date for each text.

## Rules the builder enforces

See the module docstring of `tools/build-wisdom.py`. In short: only verified originals and translations from reusable sources appear as quotations; editorial translations are labelled; untraced sayings never appear; Gurbani perspectives are links to the Gurbani lane, and Gurmukhi appears only inside registered non-scripture quotations or declared spelling variants; class three and four breathing practices carry no instructions; every teaching has three depths and all sections; links and anchors resolve; pages are script-free; mandate-excluded phrases are refused outside the method page. `tests/wisdom.mjs` proves eighteen refusals. Scripture records (`kind: text`) must be a person or an anonymous text.

## Checks run (latest: batch 2, 4-5 December 2026)

- `python3 -B tools/build-wisdom.py --check`: 73 pages current.
- `node --test tests/wisdom.mjs tests/mind-ideas.mjs tests/learning-modules.mjs tests/mind-science.mjs tests/thoughtology.mjs tests/thoughtology-modules.mjs tests/library-script-integrity.mjs`: 155 pass.
- `node --test tests/service-worker.mjs tests/mind-integration-preservation.mjs tests/private-offline-boundary.mjs tests/integration-preservation.mjs tests/psychology-room.mjs tests/library-catalog.mjs`: 43 pass.
- `build-app-bundles --check`, `refresh-app-sri --check` (1,095 pages), `refresh-reader-sri --check`: PASS. `build-offline` leaves the worker unchanged: World Wisdom is not cached offline yet.
- The script-integrity policy lists every registered Wisdom page as script-free (added after CI caught the omission on PR #105).
- Pages opened at 390 px in headless Chromium with a Devanagari font installed: no overflow, no console errors. **No physical iPhone check.**

## Not done yet, and why

1. **No door into the app yet.** Linking from the Mind home and caching offline also puts the pages into the phone-preview packager and appearance overlay, which are reviewed, pinned tools. That integration is the next step and needs one decision from the founder: should World Wisdom have its own door on the library home (recommended, since it is not psychology) or sit under the Mind home?
2. Punjabi explanations: original texts are shown; Punjabi teaching text is the next layer.
3. Collation owed: Bulleh Shah (printed edition and Shahmukhi), Rumi (critical edition), Persian review of our study rendering.
4. Yoga posture library, deeper respiratory science pages beyond Thoughtology module four, Buddhist living traditions, the rest of the Stoic curriculum, Sufi poets beyond two, and the broader world traditions: see `wisdom/registry/backlog.json`.
5. Kindle and Readwise: designed as a private workflow only; nothing connected.

## Continuation point

Next batch, in order: the app door and offline integration (after the founder's choice); Punjabi explanations for the 21 teachings; Thich Nhat Hanh and other Buddhist books as Author First study pages (explained in our words, linked to the publisher, never reproduced); Stoic four-virtues module with Musonius Rufus; Satipaṭṭhāna in full and the five hindrances; Shah Hussain and Sultan Bahu from checked witnesses; the posture library with safe illustrations.
