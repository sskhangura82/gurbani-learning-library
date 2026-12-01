# Daily Hukamnama: the mark-spacing comparison class

Builder record, 30 November 2026. Unreviewed. Tested with fixtures and the one real capture in this repository (27 November); not re-run against live official pages.

## Why

The importer admitted a day only when the official page's text and the pinned edition's text were the same bytes. In a 40-day check on 28 November that passed 11 days of 40. Most refusals were not about the text. They were about how the official page laid out its punctuation, for example `ਪ੍ਰਸਾਦਿ॥` on the page against `ਪ੍ਰਸਾਦਿ ॥` in the pinned edition, or a heading printed without its closing `॥`.

## The rule

The exact comparison runs first and is unchanged. Only if it refuses for a text reason does a second, narrow comparison run. That second comparison sets aside exactly three things:

1. An ordinary space directly before or after `॥` or `।`.
2. Repeated ordinary spaces, and ordinary spaces at the very start or end.
3. One closing `॥` at the end of a heading field.

Everything else is compared exactly: every letter, every vowel sign, every numeral, every `॥` inside the text, and **every word division**. There is no Unicode folding. A non-breaking space is not treated as a space.

## What is shown and what is recorded

- **Shown:** always the pinned edition's lines, unchanged. The official page's spacing is never displayed.
- **Recorded as official:** the official page's own text, exactly as published, and its digest.
- **Labelled:** the signed record says `COMPLETE_ORDERED_LETTERS_EQUAL_MARK_SPACING_DIFFERS` instead of `COMPLETE_ORDERED_TEXT_EQUALITY`. The two are never mixed: a record whose label contradicts its digests is refused before signing and again by the reader.
- **Said on the page:** "Every letter and word matches the official page; only the spacing beside ॥ differs there. The text shown is this library's pinned edition."
- **Filed separately:** a mark-spacing record's source file is named `<digest>.mark-spacing.json`, so the same passage admitted exactly on another day keeps its own file.

## What is still refused

| Difference from the pinned edition | Result |
|---|---|
| Any letter, vowel sign or numeral | Refused (`FULL_TEXT_MISMATCH`) |
| A `॥` missing inside the text, or a missing verse number | Refused (`FULL_TEXT_MISMATCH`) |
| **Words divided differently, all letters the same** | **Refused, reported as `WORD_DIVISION_DIFFERS`** |
| A space that is not an ordinary space | Refused |
| Two passages that both match | Refused (`AMBIGUOUS_SELECTION`) |
| Selection that stops short of the complete unit | Refused (`END_BOUNDARY`) |

Word division is refused on purpose. Where words are divided can bear on meaning, so this builder did not decide it. The new code only makes those days visible by name. **Whether to admit them, showing the pinned edition with a note, is a decision for the founder.**

## Where the rule lives (three independent statements of it)

- `tools/ingest-hukamnama.py` — finds the passage and writes the unsigned record.
- `tools/hukamnama-stage-contract.mjs` — re-checks the rule from the receipt before anything is signed.
- `hukamnama/delivery.mjs` — the reader admits the label only when the signed digests, file name and source all agree with it.

## What is not known

- **How many more days this admits.** The 28 November estimate for a looser rule was about 31 of 40. This rule is narrower, because it refuses word-division differences, so the real number is lower and unmeasured. This workspace cannot reach the official site to re-run the 40 days. The first week of real runs will show it; refusals are counted by reason.
- **Whether the official page's layout is stable.** It is one publisher's web page, not a documented feed.

## Tests added

- Importer: 13 new cases (admits three spacing shapes; refuses changed sign, missing danda, missing verse number, word division, non-ordinary space, ambiguity, truncated unit; pages fetched once).
- Pre-signing contract: 6 new checks built from the real 27 November capture.
- Reader: 2 new checks with signed synthetic records.
