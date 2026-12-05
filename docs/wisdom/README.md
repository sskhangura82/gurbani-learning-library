# Wisdom traditions build log

Claude's lane for GLP-001 (Mind Library). Founder direction of 4 December 2026, evening: add other scriptures to the Gurbani and Psychology project, starting with authentic Buddhist teachings, books by Thich Nhat Hanh and other Buddhist philosophers, and a summary of the Vedas; give them their own area and interconnect everything.

Status of everything below: **AI-assisted draft. Not independently reviewed. Not merged, not deployed.**

## Where the work lives

- Branch `claude/wisdom-traditions-20261204`, built on `claude/thoughtology-module1-20261204` (draft PR #103). Merge order: #103 first, then this.
- Same builder, registry, gates and offline worker as Thoughtology. No new tooling: one allow-list line in `tools/mind-ideas-inventory.mjs` admits `psychology/wisdom-*` rooms and `docs/wisdom/`; the tool digest was refreshed for that line, for `tools/learning-modules.json` and for `tools/preview/learning-pages.json`.

## Modules (series `wisdom`, its own block on the Mind home)

| Module | Folder | Ideas | Cards | Words |
|---|---|---|---|---|
| wisdom-1 · The Buddha's teaching: suffering, mind and freedom | `psychology/wisdom-buddha/` | 12 | 37 | about 5,800 |
| wisdom-2 · Teachers and their books: Thich Nhat Hanh and the Buddhist philosophers | `psychology/wisdom-teachers/` | 10 | 25 | about 4,700 |
| wisdom-3 · The Vedas and Upanishads, summarised | `psychology/wisdom-vedas/` | 12 | 37 | about 5,700 |

Thirty questions were added to the start-anywhere page as a new theme, "Wisdom traditions", with two new route layers ("Wisdom traditions" and "Gurbani and Sikh practice").

## Interconnection

- Every idea links to at least one existing lesson; the three modules link to each other both ways.
- Eight Thoughtology pages now link out to the matching wisdom page (relation "compare with"): meditation and the brain, listening, complaint without criticism, replaying it, the wandering mind, forgiveness, changing the meaning, and habits.
- Four brain-and-body lessons (wanting, insight and agency, prefrontal control, sleep architecture) gained generated "Go further" entries listing the wisdom pages, in both languages.
- Gurbani readers and lessons linked: Japji (continuous reader), Sukhmani, Salok Mahalla 9, Salok Farid, the Simran room, and Breath, Naam and Gurmat.

## Source rules used

- Early Buddhist discourses: Bhikkhu Sujato's translations (SuttaCentral, CC0), read in full from the published bilara-data files: SN 56.11, SN 45.8, MN 44, SN 22.59, SN 12.2, MN 10, MN 118, SN 36.6, Dhp 1–20, MN 19, MN 20, AN 1.41–50, SN 46.55, AN 3.65, Snp 1.8, AN 5.198.
- Vedas: Griffith's Rigveda (1896) and Muller's Upanishads (Sacred Books of the East), both public domain. Hymns were read as excerpts; some Upanishad passages are cited without being reopened and are marked so.
- Modern books (Thich Nhat Hanh and others) are copyrighted: described in the library's own words, never quoted, marked citation-only.
- Gurbani: never quoted on these pages (the builder refuses Gurmukhi). Every line referred to was located in the library's pinned ShabadOS corpus (`collections/source-data/sggs`). Each source note gives the exact place: Ang, composition, salok, pauri or stanza, ShabadOS shabad ID and line. Each comparison card keeps what the passage says (the claim) apart from the library's reading, which begins "Editorial study note:", and is marked "Comparison with Gurbani: a study note, not a ruling".
- Numbers: only from fact records. Scripture locators such as `MN 118`, `RV 10.129` and `Ang 466` are declared as named terms in each hub.

## For the reviewers

1. **Gurbani lane (founder and ChatGPT):** every card of kind "comparison" (29 in all, listed on each module's evidence page), the Gurbani rows in the comparison pictures, and the three pages "Where the Buddha's teaching and Gurbani meet and part", "How Gurbani speaks about the Vedas" and "From Vedic breath to yoga". Check each Ang, each English gist and that no comparison flattens Sikhi into another tradition.
2. Punjabi wording of the series title and introduction on the Punjabi Mind home.
3. Scripture summaries against the cited translations, especially the claims marked debated.
4. Book descriptions: that each fairly represents the book without quoting it.

## Gurbani-lane corrections (5 December 2026)

Seven points from the Gurbani-lane review were applied: haumai is kept distinct from not-self and emptiness; Ang 469 is read as hardship becoming an occasion for remembrance, never as suffering being necessary, deserved or always good; Buddhist meditation is described as more than breath-watching, and simran and mindfulness keep their different purposes; Gurbani on the Vedas is read passage by passage in a per-passage table (Ang 1350 and Ang 727 side by side); "partial witnesses" was removed and cross-passage conclusions are labelled editorial; householder life is described without implying Buddhism lacks a lay tradition; Atman, Jot and emptiness are not equated. A before-and-after document for review is in the Drive project archive.

## Known limits

- Upanishad passages from Chandogya, Taittiriya, Mandukya and Mundaka are cited from Muller's public-domain translation without being reopened for this build.
- Ancient dates are broad and marked debated.
- Mahayana scriptures (Heart Sutra, Diamond Sutra, Lotus Sutra), the Bhagavad Gita, Jain texts and fuller Tibetan material are not yet covered.
- Phone pages checked at 390 pixels in an emulated browser: no overflow and no console errors. No physical iPhone check.
- Four test files fail locally on the base branch too (integration preservation, library script integrity) because this shallow clone lacks their historical parents; CI runs them with full history.

## Build and test

```
for room in psychology/wisdom-buddha psychology/wisdom-teachers psychology/wisdom-vedas; do
  python3 -B tools/build-mind-ideas.py --room "$room" --check
done
python3 -B tools/build-start-anywhere.py --check
python3 -B tools/build-mind-science.py --check
python3 -B tools/learning_nav.py --check
PYTHONDONTWRITEBYTECODE=1 node --test tests/learning-modules.mjs tests/mind-ideas.mjs tests/thoughtology-modules.mjs tests/mind-science.mjs
```

## Next, in order

1. Mahayana scriptures in their own module (Heart Sutra and Diamond Sutra from public-domain translations).
2. A card for Wisdom traditions on the app's front page: the front page belongs to the Gurbani lane, so this is proposed rather than made here.
3. Punjabi versions once the English is reviewed.
