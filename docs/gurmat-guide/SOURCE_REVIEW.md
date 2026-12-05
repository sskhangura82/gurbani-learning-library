# Gurmat guide: original-text and commentary inspection

Prepared 5 December 2026. This records builder research and authoring for the new Gurmat guide. It is not an independent editorial approval, a claim of qualified scholarly review, or a release decision. The original English and Punjabi study notes remain educational drafts with second review pending.

## Primary source and exact identity

The twelve passages were read in the existing original-only SGGS corpus. Original scripture, manifest, source lock and readers were not edited by this work. No modern translation or commentary passage has been copied into the new lessons.

- Collection: `sggs`.
- Named digital edition: `shabados-5.0.0-next.0-SGGS-SSA2`.
- Manifest: `collections/source-data/sggs/manifest.json`.
- Exact byte length: `1116397`.
- Manifest SHA-256: `04da157b5e7ba85ce0fe35aae983baba3284bc75990be374e556ab3c52da5def`.
- Existing trust binding: `collections/source-reader/source-lock.mjs`, `SOURCES.sggs`.

The authoring process called the existing `verifyManifest()` with that binding, `verifyChunk()` for each owning chunk, and `verifiedSourceIdentity()` for each selected unit. The source JSON's unit digests came from those verified receipts. Each selected page/unit/line combination also passed the existing `parseRoute()` and `lineForRoute()` functions. This authenticates the named edition's bytes and route ownership; it does not prove a theological interpretation or independently collate a printed edition.

The existing source reader accepts `?page=ANG&unit=UNIT&line=LINE`, focuses the selected line, and retains complete source groups. A source group can be a whole shabad, a Salok or one stanza within a longer composition. The guide does not call all source groups complete compositions.

| Source ID | Author / setting | Unit / focus | Extent read in the original |
| --- | --- | --- | --- |
| `five-thieves` | Guru Amar Das Sahib, Sorath | `M0X` / `T8SG` | Complete 15-line shabad, Ang 600 |
| `haumai` | Guru Angad Sahib, Asa Di Vaar | `3FU` / `8D52` | Complete eight-line Salok group, Ang 466 |
| `jot` | Guru Amar Das Sahib, Asa chhant | `W2V` / `9H5T` | Complete 62-line chhant, Ang 440–442; focus is stanza five |
| `hukam` | Guru Nanak Sahib, Japji Pauri 2 | `LLL` / `MX4P` | Complete six-line Pauri, Ang 1 |
| `virtues` | Guru Arjan Sahib, Siree Raag | `741` / `5ZBZ` | Complete 11-line shabad, Ang 51 |
| `humility` | Guru Nanak Sahib, Asa Di Vaar | `76A` / `Z0QP` | Complete nine-line Salok group, Ang 470 |
| `naam-sehaj` | Guru Amar Das Sahib, Siree Raag | `TUL` / `ZU14` | Complete 20-line shabad, Ang 26 |
| `sangat` | Guru Arjan Sahib, Sukhmani | `ZJ4` / `91LZ` | Ashtpadi 7 heading and complete first stanza, 11 lines, Ang 271 |
| `seva` | Guru Nanak Sahib, Siree Raag | `63C` / `XR83` | Complete 15-line shabad, Ang 25–26 |
| `sharing` | Guru Nanak Sahib, Sarang Ki Vaar | `CA4` / `F1D9` | Complete nine-line Salok group, Ang 1245 |
| `sikh-day` | Guru Ram Das Sahib, Gauri Ki Vaar | `3UX` / `V6AR` | Complete eight-line Salok group, Ang 305–306 |
| `sohila` | Guru Nanak Sahib, Sohila / Dhanasari | `AQF` / `215J` | Complete 13-line shabad, Ang 13 |

## Commentary actually inspected

Professor Sahib Singh's *Sri Guru Granth Darpan* was used as a named interpretive witness. These web pages were opened on 5 December 2026. The local original text and its digest remain the binding source; an external web page is not that verification mechanism. The `access: read` label in each source record refers to the stated portion below, not an assertion that the entire work was read.

| Commentary URL | Portion actually inspected / relevant checkpoint |
| --- | --- |
| [Ang 600](https://www.gurugranthdarpan.net/0600.html) | Complete selected shabad and explanation; devotional opening and rahao retained. |
| [Ang 466](https://www.gurugranthdarpan.net/0466.html) | Complete Guru Angad Sahib Salok, lexical notes and explanation; remedy, grace and Shabad retained. |
| [Ang 441](https://www.gurugranthdarpan.net/0441.html) | Commentary on the chhant's Ang 441 portion, especially stanzas five through seven; neighbouring stanzas also read. Commentary on Ang 440 and 442 was not reopened. |
| [Ang 1](https://www.gurugranthdarpan.net/0001.html) | Pauri two's text, lexical notes and explanation. |
| [Ang 51](https://www.gurugranthdarpan.net/0051.html) | Complete selected shabad and explanation, including the passage-specific gloss of `ਸਤੁ`. |
| [Ang 470](https://www.gurugranthdarpan.net/0470.html) | Complete selected Salok and explanation, including its concluding warning about outward bowing. |
| [Ang 26](https://www.gurugranthdarpan.net/0026.html) | Complete selected Guru Amar Das Sahib shabad and explanation; Naam, sehaj and householder context. |
| [Ang 271](https://www.gurugranthdarpan.net/0271.html) | First stanza of Sukhmani Ashtpadi seven and its commentary; adjacent stanzas on the page also consulted. |
| [Ang 25](https://www.gurugranthdarpan.net/0025.html) | Complete selected Guru Nanak Sahib shabad and explanation. Darpan places the whole shabad on this page; the local edition places the focused service line on Ang 26. |
| [Ang 1245](https://www.gurugranthdarpan.net/1245.html) | Complete selected Salok and commentary; preceding critique retained with earning and sharing. |
| [Ang 305](https://www.gurugranthdarpan.net/0305.html) | The selected Salok's Ang 305 portion and commentary. Its concluding Ang 306 original lines were read locally; Ang 306 commentary was not reopened. |
| [Ang 13](https://www.gurugranthdarpan.net/0013.html) | Selected Sohila shabad and commentary surrounding the light-in-all stanza; original group read in full locally. |

No English translation from these sites is reproduced. The lesson prose, fictional examples, questions and suggested actions are newly authored. The contextual definitions are educational readings, not a declaration of a single exhaustive lexical meaning. Modern commentary is identified as commentary and scripture as scripture.

## Decisions that require preserving during review

- The Haumai lesson reads through the remedy to grace and living the Guru's Shabad. It does not claim that ego cures itself.
- The selected Jot stanza remains within its chhant. The guide does not present it as a neuroscience result or treat every thought as authoritative.
- The five thieves are studied as tendencies, without clinical diagnoses, personality scoring or labels for children. Practical distinctions concerning needs, boundaries and caring are original applications, not purported translations.
- Haumai and ahankar are related without being made universally interchangeable.
- The virtues lesson does not assert a fixed list of exactly five opposites. The Ang 51 lexical note is specific to the cited commentary and passage.
- The service passage is not used as sole proof of volunteering or langar. The independently relevant earning-and-sharing Salok remains available.
- Sukhmani `ZJ4` is explicitly labelled as Ashtpadi seven's first stanza, not the entire Ashtpadi.
- The daily-path interface is an app-supported learning invitation. Any description of specific Nitnem requirements requires its own identified Rehat Maryada source.
- Original reflection exercises remain optional and separate from prescribed Sikh practice or spiritual attainment claims.
- Hukam is not used to determine why a named person suffers or excuse harmful conduct.

## Existing material to reuse carefully

`knowledge/index.html#item=journey.haumai.v1` already provides private learning mechanics. Its optional older draft visibly records a remedy-clause omission. This new guide does not amend its source binding, lesson revision, review state or saved reflections. A navigation link should not imply that older explanation is now approved.

The full SGGS, Japji, Sukhmani, Nitnem, Simran and Daily readers retain their existing source and storage contracts. This research adds no recitation, breath manipulation, account, private-data format or automatic publication behavior. Psychology bridges remain distinct and can be expanded by Claude using their own research sources.

## Authoring verification and remaining review

At completion of these author-owned JSON files, the three lessons contained 627, 786 and 667 English words respectively, including titles and checks, with corresponding original Punjabi for every authored field. These counts describe draft coverage, not approval or depth scores.

The source identities and query routes were verified through the existing source-reader contract as described above. JSON parsing, closed field shapes, unique source IDs, nonempty bilingual strings and section source references were checked locally. Rendering, browser navigation, accessibility, integration gates and independent content review belong to the parent implementation's evidence; this note does not claim those checks.

The next editorial review should inspect English/Punjabi parity, paragraph-level source support, the five term distinctions, any passage-specific vocabulary, the interpretive difference between Haumai and ahankar, and the boundary between textual explanation and original modern application. Passing software checks does not settle those questions.
