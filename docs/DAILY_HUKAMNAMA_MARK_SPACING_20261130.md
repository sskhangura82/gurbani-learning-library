# Daily Hukamnama: the mark-spacing comparison class

Builder record, 30 November 2026. Unreviewed. Tested with fixtures and the one real capture in this repository (27 November); not re-run against live official pages.

## Why

The importer admitted a day only when the official page's text and the pinned edition's text were the same bytes. In a 40-day check on 28 November that passed 11 days of 40. Most refusals were not about the text. They were about how the official page laid out its punctuation, for example `ਪ੍ਰਸਾਦਿ॥` on the page against `ਪ੍ਰਸਾਦਿ ॥` in the pinned edition, or a heading printed without its closing `॥`.

## The rule

The exact comparison runs first and is unchanged. Only if it refuses for a text reason does a second, narrow comparison run. That second comparison sets aside exactly one thing:

- **Ordinary (ASCII) spaces directly beside `॥` or `।`**: present on one side and absent on the other, or different in number.

Nothing else. Every letter, every vowel sign, every numeral, **every mark**, and **every word division** is compared exactly, in headings and in the text alike. Nothing is trimmed or collapsed. There is no Unicode folding. A non-breaking space is not treated as a space.

The first version of this change also set aside a missing closing `॥` on a heading, and repeated spaces between words. The independent review held both: a missing mark is not spacing, and the sentence shown to the family did not describe either case truthfully. Both are now refused and named, for separate review.

## What is shown and what is recorded

- **Shown:** always the pinned edition's lines, unchanged. The official page's spacing is never displayed.
- **Recorded as official:** the official page's own text, exactly as published, and its digest.
- **Labelled:** the signed record says `COMPLETE_ORDERED_LETTERS_EQUAL_MARK_SPACING_DIFFERS` instead of `COMPLETE_ORDERED_TEXT_EQUALITY`. The two are never mixed: a record whose label contradicts its digests is refused before signing and again by the reader.
- **Said on the page:** "Every letter, mark and word break matches the official page; only the ordinary spaces directly beside ॥ or । differ there. The text shown is this library's pinned edition."
- **Filed separately:** a mark-spacing record's source file is named `<digest>.mark-spacing.json`, so the same passage admitted exactly on another day keeps its own file.

## What is still refused

| Difference from the pinned edition | Result |
|---|---|
| Any letter, vowel sign or numeral | Refused (`FULL_TEXT_MISMATCH`) |
| A `॥` missing inside the text, or a missing verse number | Refused (`FULL_TEXT_MISMATCH`) |
| **A heading without its closing `॥`, everything else the same** | **Refused, reported as `HEADING_MARK_DIFFERS`** |
| **Repeated or padding spaces away from a danda, everything else the same** | **Refused, reported as `REPEATED_SPACE_DIFFERS`** |
| **Words divided differently, all letters the same** | **Refused, reported as `WORD_DIVISION_DIFFERS`** |
| A space that is not an ordinary space | Refused |
| Two passages that both match | Refused (`AMBIGUOUS_SELECTION`) |
| Selection that stops short of the complete unit | Refused (`END_BOUNDARY`) |

The three named cases are refused on purpose. The names exist so that the daily record shows how often each happens. **Whether to admit any of them, and what the page should then say, is for separate review and the founder's decision.** When more than one applies, the most serious is named: word division, then a heading mark, then spacing.

## Where the rule lives (three independent statements of it)

- `tools/ingest-hukamnama.py` — finds the passage and writes the unsigned record. Its naming of near misses is diagnostic only and never admits a reading.
- `tools/hukamnama-stage-contract.mjs` — re-checks the rule from the receipt before anything is signed.
- `hukamnama/delivery.mjs` — the reader admits the label only when the signed digests, file name and source all agree with it.

## What is not known

- **How many more days this admits.** The 28 November estimate for a looser rule was about 31 of 40. This rule is much narrower: it refuses word-division differences, missing heading marks and repeated spaces. The real number is lower and unmeasured. This workspace cannot reach the official site to re-run the 40 days. The first week of real runs will show it; refusals are counted by reason.
- **Whether the official page's layout is stable.** It is one publisher's web page, not a documented feed.

## Tests added

- Importer: 17 new cases (admits spaces beside a danda in the text and in a heading; refuses and names a missing heading mark, a repeated space and a different word division; refuses a changed sign, a missing danda, a missing verse number and a non-ordinary space; keeps ambiguity and complete-unit refusals; fetches each page once).
- Pre-signing contract: 7 new checks built from the real 27 November capture.
- Signer: 2 new checks, sealing a mark-spacing day end to end with an in-memory key.
- Reader: 2 new checks with signed synthetic records.
