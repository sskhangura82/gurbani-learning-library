# Music & Sikh Heritage implementation contract

This extends PR 109. It preserves the current scripture, readers and saved learning. It is a reviewable educational draft in the existing application, not a separate app or a release approval.

## Runtime content

`data/library.json` is assembled from source authoring files. All displayed editorial entries carry sources and draft status. `manifest.json` pins the library bytes with SHA-256; load failure must show a readable error, not partial or invented content. An integrity pin proves byte identity only, not scholarly approval.

Common bilingual field: `{ "en": "English text", "pa": "ਪੰਜਾਬੀ" }`.

- `meta`: `{ title: bilingual, introduction: bilingual, updated: YYYY-MM-DD, status: "editorial-draft", publicationAllowed: false }`
- `sources[]`: `{ id, title, url, publisher, kind, inspected, note? }` where title/publisher/kind/note are English strings. Links must be HTTPS and uncredentialed.
- `lessons[]`: `{ id, title: bilingual, summary: bilingual, category, levels: { simple: {en: [paragraphs], pa: [paragraphs]}, detailed: same, deep: same }, sourceIds: [], listeningIds: [], relatedIds: [], questions: {en: [], pa: []}, status: "editorial-draft" }`.
- `raags[]`: `{ id, sequence, title: bilingual, aliases: [], startAng, endAng, summary: bilingual, context: bilingual, learn: bilingual, sourceIds: [], listeningIds: [], lessonIds: [], status: "orientation-draft" }`. Ang ranges are section spans, including a shared transition Ang where appropriate; not a claim that every item on an Ang has one Raag. Musical scale/grammar is not invented.
- `vaars[]`: `{ id, title: bilingual, raagId, author: bilingual, mahalla, ang, sourceIds: [], dhuniId? }`.
- `dhunis[]`: `{ id, title: bilingual, vaarId, ang, explanation: bilingual, sourceIds: [], status: "heading-reference-draft", melodyStatus: "not-authenticated" }`.
- `instruments[]`: `{ id, title: bilingual, family: bilingual, summary: bilingual, sound: bilingual, context: bilingual, listeningIds: [], sourceIds: [] }`.
- `listening[]`: `{ id, title, performer, publisher, url, kind: "track"|"video"|"album"|"archive"|"institution", category, description: bilingual, listenFor: bilingual, sourceIds: [], raagIds: [], evidence: { listingChecked: YYYY-MM-DD, audioAuditioned: false, musicalAuthentication: "pending", attribution: "provider-described", note: string }, externalOnly: true }`.
- `glossary[]`: `{ id, title: bilingual, definition: bilingual, sourceIds: [], lessonIds: [] }`.
- `timeline[]`: `{ id, period, title: bilingual, description: bilingual, sourceIds: [], lessonIds: [] }`.
- `journeys[]`: `{ id, title: bilingual, summary: bilingual, lessonIds: [], listeningIds: [] }`.
- `coverage`: counts derived from actual entries, not estimated completion percentages; distinctions between draft lessons, orientation entries, verified listings, and unauditioned audio.

## Experience

Six learning areas: Understand Gurbani, Raag Academy, Living Traditions, Instruments, Listening Archive, Sound & Spirituality. A single Music & Heritage entry in the existing library. Include all topics from the conversation in authored lessons or an explicit remaining-work map; never count empty topic stubs as authored lessons. Keep teaching and source citations visible together. English/Punjabi and Simple/Detailed/Deep Study controls are independently selectable. URL-addressable views and lessons must survive refresh and browser Back. Search accepts English, transliteration aliases and Gurmukhi.

No auto-playing media, third-party embeds, analytics, synthetic voices or fetched thumbnails. External links open deliberately with visible publisher attribution. No assertion that a listing has been listened to. No 3HO or Yogi Bhajan material. Dhadi/Kavishari historical poetry remains explicitly distinct from Gurbani. Rights to link are not represented as rights to redistribute.

## Verification

Validate all references and IDs; fail on absent Punjabi/depths; check every external URL; preserve original source-byte baseline; browser-check at 320/390/1280 px, Gurmukhi text, keyboard, Back/refresh, empty-search and invalid-route recovery, denied storage, no unsolicited outbound requests, and real offline lesson reload using disposable data. Retain the existing tests and cache upgrade protections. Review authority and deployment stay with the founder.
