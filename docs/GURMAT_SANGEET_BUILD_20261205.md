# GLP-001 — Music & Sikh Heritage: first integrated build

**5 December 2026 · editorial draft · draft PR 109**

The initial catalog and eight manuscripts are now connected to a functional static reader in the existing application. A new home card opens Music & Sikh Heritage. The section links back to the existing Japji, Anand, Sohila and Sukhmani readers where relevant. Existing sacred text, authored scripture meanings and saved-learning code have not been rewritten.

## Agreed scope and actual delivery

| Learning area | Delivered now | Explicit remaining work |
| --- | --- | --- |
| Understanding Guru Granth Sahib Ji | Opening, main Raag body and concluding structure; heading hierarchy; authorship, form and source boundaries | Full manuscript/heading collation and more direct composition-level links |
| Raag learning | All 31 principal orientations; scale versus Raag; attributed 62-form classification; schools, Reet and listening exercises | Complete per-form grammars, notation, time/season, reviewed demonstrations and source-bound variant inventory |
| Poetry and rhythm | Taal, Laya, Partaal, Ghar, Rahao, Chhand, Barah Maha, Ghorian, Alahania and other form distinctions | Detailed analyses of individual compositions and verified rhythmic segmentation |
| Vaar and Dhuni | All 22 Vaars indexed; nine corrected named references; source-specific manuscript debate | Individual Vaar studies, exact headings and authentication of claimed surviving melodies |
| Sikh musical traditions | Guru Hargobind Sahib Ji and Dhadi; Kavishari; Rababi/Raagi; Reets; Chauki; congregational styles; Partition memory | Expanded practitioner histories, regional variations and living oral-history evidence |
| Instruments | Rabab, Saranda, Taus, Dilruba, Esraj, Sarangi, Sitar, Tanpura, Jori, Pakhawaj, Tabla, Dhadd, Nagara and Harmonium | More dedicated reviewed demonstrations, accurate construction diagrams and sourced historical attribution |
| People and practice | Women performers/teachers/researchers; ceremonies; participation; family listening; source collections | Broader representation and additional collection-specific examples |
| Sound and meaning | Shabad, Naad, Anhad, attentive listening and ethical reflection | Qualified review and further close reading; no invented health effects or devotional scores |
| Listening | 26 attributed external resources with bilingual prompts and explicit provenance limits | Actual audition, exact text matching and qualified Raag/Taal/pronunciation review |

There are **25 lessons**, each in two languages at three depths, plus **31 Raag orientations, 22 Vaar index entries, nine Dhuni references, 14 instrument profiles, 31 glossary terms, nine timeline entries and six learning journeys**. The source registries contain 102 records; some refer to the same source used by different authoring components, so that number is not a count of independent authorities.

## Important editorial decisions

“31 principal Raags” describes the main scriptural organization. “62 forms” is attributed to a named modern classification, not presented as 62 principal sections or a universal melodic grammar. A short Raag profile supplies orientation; it does not pretend to replace teaching from a qualified musician.

Guru Hargobind Sahib Ji's support of martial balladry is distinguished from the disputed manuscript history of the nine Dhuni directions. The source accounts differ on early Dhadi names; the draft does not silently equate Nattha with Natth Mall. Dhuni labels were corrected to Rai Kamaldi Mojdi and Rai Mahme Hasne after comparison with the textual evidence.

An attributed early recording can document a performance without proving that its melody survives unchanged from the Guru period. Provider titles are preserved as metadata, not transformed into musical authentication. Every listing remains `audioAuditioned: false` and `musicalAuthentication: pending`. A source listing is also not a permission to copy or rebroadcast its audio.

The instrument section describes how sound is made while keeping invention stories separate. It includes the harmonium's later history and avoids unsupported claims about a particular Guru inventing a specific instrument. Museum examples are identified as comparison objects rather than Sikh relics.

The educational layer identifies Sri Guru Granth Sahib Ji, Dasam compositions, Bhai Gurdas/Bhai Nand Lal collections and historical poetry separately. This makes their relationships easier to study without conflating their textual status. No 3HO/Yogi Bhajan material is included.

## Implementation and preservation

The module is local static HTML, CSS, JavaScript and authored JSON. It has no third-party runtime dependencies, media embeds or remote fonts. Its data is pinned before rendering, references are validated, and malformed or incomplete content fails with a readable recovery screen. The root offline cache includes the module; activation of a waiting update remains explicit.

Language, depth and topic are encoded in shareable routes. Appearance and language preferences are stored under `glp.music.preferences.v1`, separate from reading positions and reflections in the existing readers. Storage denial does not prevent reading.

The original eight foundation manuscripts and catalog remain as historical checkpoints. The active runtime data includes the subsequent corrections. Music coverage is not added to full-Granth written-coverage totals. The independent full-Granth authoring branch is untouched.

## Verification and review status

Local Node verification passed **149 checks across 11 suites**, covering the existing readers, saved-learning contracts, service-worker protections and the new music content/preservation contracts. The new content test also verifies 13 original scripture/teaching files against the pre-reader branch bytes.

The local Chromium runtime is absent and the standard download was blocked with HTTP 403. Accordingly, the initial local browser report is explicitly **BLOCKED**, with no layout or interaction passes claimed. A portable GitHub Actions job is added for real browser and offline checks; its run is the authority for subsequent CI results.

The source and software reviews performed during authoring are not qualified Sikh scholarly approval. Punjabi, Gurbani, history, musicology and any future media rights review remain pending. `publicationAllowed` is false. This draft has not been merged or deployed.
