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
