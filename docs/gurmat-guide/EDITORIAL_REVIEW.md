# Gurmat guide: peer editorial review of the root-authored material

5 December 2026. Reviewer: the parallel source-review/authoring agent. This is a builder-side peer review, not qualified Sikh or Punjabi scholarly approval, independent Claude review, or release approval. The reviewer authored the separate source registry and three other lessons, so those files are not independently approved by this note.

## Scope

The review covered the complete English/Punjabi content of:

- `gurmat/content/guide.json`
- `gurmat/content/naam-and-attention.json`
- `gurmat/content/hukam-and-responsibility.json`
- `gurmat/content/seva-and-sangat.json`
- `gurmat/content/daily-path.json`
- `gurmat/content/words-in-context.json`

The complete selected original source groups had already been inspected during source research. For this review, every vocabulary form was checked again as a whole written token in its declared line and source unit. Existing reader behavior was inspected where the new prose described notes, dates or offline access. No canonical scripture, existing reader, lesson data or private storage was changed by this review.

## Findings reported to the root implementation

### E1 — full-source offline wording requires correction

The initial `guide.offline` said full original-text passages “may need a connection on first use.” That can imply durable offline access after the first visit.

The existing full-source reader fetches the manifest/chunks with `cache: 'no-store'` and keeps a bounded in-memory chunk map. No `collections/source-data/` payload is present in the public worker's offline allowlist, and its fetch handler does not dynamically save these payloads. A fresh visit therefore cannot rely on the earlier visit's source bytes.

Recommended wording: the guide becomes available offline after its update installs; freshly opening the full original-text reader needs a connection because those source passages are not downloaded with this guide. The separately packaged Nitnem/Japji readers have their own offline behavior.

Initial status: reported for correction. Final disposition is recorded below when the revised text is inspected.

### E2 — name readers that actually have reflection and export

The initial `guide.privacy` and the daily page's night section broadly directed users to “your Bani reader” for reflection and export. Most primary source links in this guide enter the full SGGS source reader, which has save-place/resume controls but no reflection editor or learning export.

The existing Nitnem readers, full Japji, Sukhmani and Daily Hukamnama have relevant reflection/export features. Name supporting readers explicitly or say “where available,” with a clear destination. Avoid implying that the full SGGS original-text reader gains these features from this guide.

Initial status: reported for correction.

### E3 — distinguish an earlier available date from a browsable archive

The initial morning paragraph directed the user to “its clearly dated archive.” The current Daily reader offers a calendar/date selector; it does not enumerate a browsable archive. The checkout inspected for this review contains one event, dated 2026-11-27. The delivery contract correctly refuses absent dates.

Recommended wording: choose an earlier available date, or follow the official publication link. This preserves accurate date behavior without implying a new archive interface or guaranteed daily delivery.

Initial status: reported for correction.

### E4 — keep review-status language aligned with the agreed process

The initial guide says explanations await qualified Sikh and Punjabi review. That accurately avoids claiming expertise, but can imply a new mandatory expert gate. Existing deeper-study documentation explicitly distinguished pending second review from adding a separate mandatory human-review gate.

Recommended wording: independent content review is pending; describe the builder's actual limits in the review documentation. This note neither changes release authority nor invents a new approval requirement.

Initial status: reported as a wording/process clarification, not a doctrinal finding.

### Optional learning improvements

The Naam and Sangat checks mainly ask what a learner cannot conclude. A positive question about what the passage actually relates would give a better recall opportunity: for example, ask how Guru, Naam, grace and sehaj appear together, or what changes Sukhmani associates with holy company. Keep the interpretive boundary in a short explanatory sentence after that answer.

The limited SGPC source note should specify morning/evening Ardas. The excerpt inspected names Ardas after those recitations; it should not accidentally imply the same statement about the bedtime Sohila reading.

These are recommendations to improve precision and usefulness, not reasons to enlarge the module or add new subject areas.

## Source and language results

No substantive mismatch was found between the paired English/Punjabi paragraphs reviewed. The Punjabi generally carries the same explanations, limits and practical invitations, rather than offering only a short title or summary.

The main source-context distinctions are preserved:

- Naam and sehaj stay within devotion, Guru and grace; no breathing measurement is offered as proof of a spiritual state.
- Hukam is treated as a theological account, while responsible-action prompts are visibly original applications.
- The Ang 25–26 service passage retains its devotional interpretation and is paired with the more direct livelihood/sharing Salok at Ang 1245.
- Sukhmani's selected source group is identified as one complete stanza, not the whole Ashtpadi.
- The daily path points toward complete reading and does not define its interface as Sikh discipline.
- The examples do not treat distress, sadness, need for help or a difficult response as a fixed moral identity.

The titles, settings and unit extents matched the original groups already recorded in `SOURCE_REVIEW.md`. No modern translation is represented as scripture.

### Vocabulary: thirteen exact written forms

The comparison used the original, unchanged source line text and token boundaries at whitespace and original punctuation. It did not normalize spelling or accept a matching substring inside another word.

| Entry | Exact form | Source unit / line |
| --- | --- | --- |
| man | `ਮਨ` | `M0X` / `SUVU` |
| haumai | `ਹਉਮੈ` | `3FU` / `8D52` |
| shabad | `ਸਬਦੁ` | `3FU` / `LW9D` |
| kirpa | `ਕਿਰਪਾ` | `3FU` / `LW9D` |
| hukam | `ਹੁਕਮਿ` | `LLL` / `UVSL` |
| naam | `ਨਾਉ` | `TUL` / `ZU14` |
| sehaj | `ਸਹਜਿ` | `TUL` / `ZU14` |
| santokh | `ਸੰਤੋਖੁ` | `741` / `5ZBZ` |
| daya | `ਦਇਆ` | `741` / `5ZBZ` |
| sat | `ਸਤੁ` | `741` / `5ZBZ` |
| nivi | `ਨੀਵੀ` | `76A` / `Z0QP` |
| sang | `ਸੰਗਿ` | `ZJ4` / `91LZ` |
| ghal | `ਘਾਲਿ` | `CA4` / `F1D9` |

All thirteen passed. The notes preserve grammatical endings and contextual meanings; the `ਸਤੁ` entry attributes the passage-specific reading to Sahib Singh. The material is correctly labelled as a vocabulary starter, not complete word-by-word coverage or an implemented review scheduler.

## SGPC check and its limits

The reviewer independently retrieved indexed excerpts of the official [Sikh Rehat Maryada English publication, page 20](https://sgpc.net/storage/2025/06/Sikh-Rehat-Maryada-English-n.pdf#page=20) and [page 21](https://sgpc.net/wp-content/uploads/2025/06/Sikh-Rehat-Maryada-English-n.pdf#page=21). These cover the relevant Articles III–IV. They support the narrow claims about Naam, conduct, service, evening Sodar Rehras, bedtime Sohila and Ardas after the morning/evening recitations.

A direct full-PDF open failed in the research tool. The guide's `article-excerpts` access description therefore remains appropriate. Neither root nor peer review is described here as a fresh reading of the entire code. The app's existing seven-reader collection and its documented composition boundaries are separate from quoting the complete Rehat Maryada prescription.

## Initial review snapshot

| File | SHA-256 of initially reviewed bytes |
| --- | --- |
| `guide.json` | `d8a7f3b6b9ae3c87976e9b813570e77bead737c293675b2fb1c5b3f94291beb6` |
| `naam-and-attention.json` | `070e065b2da5f256096afec87cdc91e7372ae3de5bb7d90ebfe5fdcd5309f7d1` |
| `hukam-and-responsibility.json` | `26fbd056f97c2fa9a275a9751f12698849d9837a8de293378f168c05f8b2f1fd` |
| `seva-and-sangat.json` | `058ea946087a58e61c8bea22716ac50447807da540891529f3addcccf76c3aa8` |
| `daily-path.json` | `79957d26162e6af1d6eeef330667db397025bdbbb762385422ed3fe95d0a51c5` |
| `words-in-context.json` | `8b76668daccdf42789a9b744524854e85b5f1f1d5f16523433478c2b5bc97be0` |

## Disposition

At this initial record, E1–E3 await root corrections, E4 awaits wording clarification, and the two pedagogical suggestions have been passed to the root. No blanket editorial approval is claimed. The root is independently inspecting the reviewer's three authored lessons. Browser, accessibility, packaging and regression evidence belongs to the integration work, not this editorial note.

## Follow-up: corrections inspected on 5 December 2026

The root revised `guide.json` and `daily-path.json`. The peer reviewer read every changed English/Punjabi field and confirmed the other four reviewed files remained byte-identical to the initial snapshot. No broader testing was repeated for these prose corrections.

| Finding | Final disposition |
| --- | --- |
| E1 — original-reader offline wording | **Resolved.** Both languages now state that opening the full original-text reader requires a connection and that its source passages are not downloaded with the guide. Separate Bani-reader offline coverage is distinguished. |
| E2 — reflection/export destinations | **Resolved.** Both locations now name Japji, Sukhmani, Nitnem and Daily Hukamnama. The guide explicitly states that the full SGGS source reader saves a place without offering a reflection editor. |
| E3 — browsable archive implication | **Resolved.** The morning paragraph now says to choose an earlier available date or follow the official publication link, in both languages. |
| E4 — qualified-review wording | **Clarified; not a blocker.** The root retains honest pending-qualified-review wording as a statement about the current draft. It creates no new permission request, mandatory gate or release authority. No source-authentication check or peer review is represented as scholarly approval. |
| SGPC Ardas precision | **Resolved.** The limited source note explicitly identifies Ardas accompanying the morning/evening readings, in both languages. |
| Positive-recall suggestions | **Advisory only.** The existing Naam/Sangat questions remain. They test useful distinctions and do not introduce a source error; the suggestion to add more positive recall can inform later iteration. |

Corrected file hashes:

- `guide.json`: `f788c6a923452cda0598cb89ea0e74bbb3d5b281f599c2bfcd120d2262947f2c`.
- `daily-path.json`: `4993b3110daff6cd9cf050ad7d0ce4f034e3c5fb39727d6b4aa3379c8b4b8575`.

Within this stated peer-review scope, no unresolved material source, language-parity or product-capability wording error was identified after the corrections. This conclusion does not change the draft's qualified-review status and does not certify the rest of the application or authorize release.
