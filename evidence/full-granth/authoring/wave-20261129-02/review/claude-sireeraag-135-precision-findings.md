I read all four primary sources and checked every earlier finding against the current manuscript in both languages.

## What I read, exactly

**In full**
- `review/sireeraag-135.md` — 378 lines: all 32 pinned rows, 5 sections × 3 depths × 2 languages, 8 word notes, reflection, source block.
- `review/sireeraag-135-r2-author-response.md` — all nine dispositions A–I.
- `review/claude-sireeraag-135-focused-findings.md` — the eleven resolutions plus new findings A–I and the unused-material list.
- `135-faridkot-79-rows.txt` — verses 3164–3184, complete.
- `135-faridkot-80-rows.txt` — verses 3185–3193, complete.
- `/private/tmp/glp-siree-a-1130/79.html` — whole file; the entire commentary body for stanzas 1–4 (word glosses and running translation).

**In part**
- `/private/tmp/glp-siree-a-1130/80.html` — lines 74–113. That covers the complete commentary body of the page: stanza 5's bani, glosses and translation, plus the following shabad (ਡਖਣਾ / ਛੰਤੁ) through the third ਛੰਤੁ. I skipped lines 1–73 and 114–end, which are HTML head, nav script and footer (verified as boilerplate on the 79 page).

**Not read**
- `sireeraag-135-r1-author-response.md` — the eleven-row first amendment that the focused findings cite. Not in my assignment; I did not open it.
- Any other file in that review directory. I could not enumerate the directory: no Glob/Grep/Bash in this session, and the one filesystem connector that could list it was denied by the permission mode.
- The pinned original as an independent artifact (Shabad OS source group 983). I checked row text only against the two commentary witnesses, both of which carry the bani.
- Live BaniDB and gurugranthdarpan.net. I used only the supplied extracts and local snapshots.

**Hash not verified.** I could not compute SHA-256: Bash is disabled here, and `list_devices` on the Desktop Commander connector was denied, so I had no way to run `shasum` without working around that denial. `338f759cae4911ade50351ccdb51e4f03e7ef2d91eff19404d0b580b63762592` is accepted as given, unverified by me. The internal pins (canonical `c64783f4…`, pinned group `fd692a90…`) are likewise unverified. One useful cross-check: the file is 378 lines and every line reference in the earlier findings still resolves to the same paragraph, so the R2 amendments were all in-place rewordings with no structural insertion — consistent with this being the post-R2 revision of the manuscript R1 read.

## Earlier findings, re-checked

A, B, C, E, G, H and I are resolved in both languages. D and F are substantively addressed, with residuals below.

- **A** — Both titles now address the mind directly as the friend and tell it to keep the Name; the "asking who will stay to the end" framing is gone. Supported by both witnesses, which address the mind as friend in the vocative.
- **B** — Feminine agreement fixed at line 169 (the cheapness of the cargo), and `ਸਵਲੀ ਦੇ ਅਰਥ ਵਿਚ` replaces the earlier phrasing. Now internally consistent with the `ਸਵਲੀ` word note.
- **C** — The `ਨਾਨਕੁ` note (WLBH) now attributes the four recurring endings to the Darpan and sets out Faridkot's divergence: the seeker counselling their own mind in stanzas 1, 3 and 4 (3169, 3181, 3187), the second address to the mind's beloved in stanza 1, and the saints as counsel-givers in stanza 2 (3175). All four verify. The `ਨਾਨਕ` note (G0LP) drops the non-distinctive "Guru speaks" claim and keeps what is actually distinctive at 3193.
- **E** — Both languages now say the epithet sits on the Lord in the Darpan and on the devotees in Faridkot 3185.
- **F** — The Faridkot tag was removed from three Darpan-only blocks (lines 65, 203, 249) and earned at two others: stanza 2 Deep now carries Faridkot's "outward displays are false" against the Darpan's "false because it does not last," and stanza 3 Detailed now carries the door as satsang and the unshakable seat as one's own true nature (3177–3178). One block was missed — see below.
- **G, H, I** — Ledger kept distinct from the messengers at Simple depth; all six Punjabi polish items applied, including `ਤੁੱਠਣ` aligned to the verse; thirst identified as thirst for maya; the stanza 2 English re-anchored to "cannot accompany it to the end."

## Remaining consequential issue

**Stanza 3 Detailed, second paragraph (rows HHQC, SL50, DBS2) declares the Faridkot source but carries nothing from it — and omits the divergence its own sentence sets up.** Everything in that paragraph is shared ground or Darpan-specific: the end of coming and going, the torn account, the two scribes attributed to Sahib Singh, the messengers having no power, Nanak returning to the merchant's task. This is the same unearned-tag pattern R2 corrected in three other blocks; the author response lists stanza 3 Detailed as retained *after* adding source-specific evidence, but that addition landed only in the first paragraph.

What makes it consequential rather than cosmetic: the paragraph explicitly credits the *pair* of record-keepers to Sahib Singh, which invites the question of what the other source says — and Faridkot 3180 reads a **single** recorder, defining Chitr Gupat as the one who writes down beings' hidden deeds, whose paper of merits and sins is then torn. That divergence was already established in the earlier pass, and it sits on SL50, a row this block covers. Either drop the Faridkot tag or add the one-recorder reading; the second is the better fix, since the Deep Study for the same stanza already runs the two accounting pictures side by side.

## Minor issues

1. **GS95, an unreported divergence of the same family (new).** The Darpan supplies two clauses: from the beginning of the ages the Lord has been the protector of those who serve, and the Name is his devotees' lifelong support. Faridkot 3174 has no protector predicate at all — "forever and ever" qualifies the *servants*, and the single predicate is that Hari's Name alone is their support. The manuscript follows the Darpan at Simple and Detailed depth, both correctly tagged Darpan-only, so nothing is misattributed. But stanza 2's Deep block does cite Faridkot, and its own synthesis about the ages widening trust "to the long experience of devotees" leans toward Faridkot's parse without saying so. One clause would both earn the tag and report the split. This is not in the earlier unused-material list.
2. **Punjabi `ਨਾਨਕ` note (G0LP) overstates a source's silence.** The English is right: Faridkot does not separately assign Nanak either role. The Punjabi reads as though Faridkot positively states that Nanak is neither the one addressed nor the one giving counsel. Faridkot 3193 simply never mentions Nanak — it addresses dear companions and credits the saints. Recasting as "is not separately described as either" would match the English.
3. **"The recorders' hidden pictures" misframes the Darpan's note (both languages).** Sahib Singh's note re-parses the compound itself — the name means "hidden pictures," those kept out of human sight, which he then identifies with the impressions left by deeds. It is an alternative to the two-scribes picture, not a possession of the scribes. Both the English at the stanza 3 Deep Study and the Punjabi read as a genitive.
4. **English/Punjabi parity at the gaze in JRA3.** Finding D asked for the mercy/omniscience contrast to be visible. The Punjabi marks it explicitly ("but the stress falls on the gaze that knows all, from Brahma to the ant"). The English only says "emphasizing," and does not restate Sahib Singh's merciful gaze inside that paragraph, so an English reader has to carry it forward from the Detailed block. Adding "merciful" there would level the two languages.
5. **The title silently resolves an interpretive split.** 8WEC reads that *Hari* will stay with you, and the Detailed block carefully separates the Darpan's Name-as-companion from Faridkot's Hari-himself-as-companion. Both titles adopt the Darpan's identification at the most prominent point in the document. Defensible for a teaching title, but it should be a conscious choice rather than a side effect of the finding-A fix.
6. **Small losses of source specificity.** English "the Master has cared for those who serve" (GS95) is softer than the Darpan's "protector," which the Punjabi keeps. "Does not depart empty-handed" (17ER) drops the Darpan's "from the world." `ਸ੍ਰੀਧਰ` (JWVD) is left unglossed in both languages although both sources gloss it and `ਸ੍ਰੀਰੰਗ` (S4LJ) gets both glosses. At S4LJ the English "reunited with Hari" is weaker than the Punjabi's "become one with," and Faridkot's term is non-difference.
7. **Separate reflection parity.** English is a conditional plus two questions; Punjabi is an imperative plus two questions, and narrows "what could you thank it for holding close" to "which memory did it keep today."

## Verified correct

- **All 32 rows match both witnesses character-for-character**, including the contrasts that matter: `ਜੀ` at 8WEC and 43NL against `ਜੀਉ` elsewhere, `ਝੂਠੁ` at 43NL against `ਝੂਠ` at 052W, and `ਨਾਨਕੁ` at WLBH/052W/DBS2/HP3B against `ਨਾਨਕ` at G0LP. No spelling or diacritic deviation.
- **Ang boundary correct.** 6347 on 79 and S4LJ on 80 is confirmed independently by both witnesses — Faridkot 3184 falls in the 79 pack and 3185 in the 80 pack, and the Darpan marks stanza 4 as straddling 79–80.
- **No misattribution anywhere.** I checked every Faridkot claim (14 in the body and notes) and every Darpan claim against the extracts and pages. All verify, including the harder ones: the saints as stanza 2's counsel-givers, the congregation as the enduring door, the hem assigned to the True Guru with the Name given by the Master through the Guru's grace, the devotees' own words becoming nectar-like, ninefold devotion among the nine treasures, and the settled recognition of omnipresence read as the meeting itself.
- **Source locators all check out**, including the stanza 4 straddle note on d79, the `ਮਨਿ` word note correctly citing d79 even though LK8N is Ang 80 (the gloss is in stanza 4's word list on page 79), and the Faridkot verse ranges.
- **Row coverage** is complete and non-duplicating at each depth across all five sections; 32 rows total, matching the author's count.
- **The 3193 anecdote is still correctly excluded.** It prefaces the next shabad, which the Darpan's page 80 begins immediately after stanza 5.

## Still-unused Faridkot material, re-verified as available

Carried from the earlier list and confirmed present in the extracts: "empty" read instead as freedom from pain (3166, 17ER); the etymology of Gobind (3164, 4YBR); the four life-aims behind the heart's desired fruits (3167, TY4D); two classes of dread and the suffering identified as that of birth and death, plus the complete Guru defined by scriptural and self-realised attainment (3172–3173, JE77/HBMR); "there" read as "for those with knowledge" (3179, HHQC); the fish surrendering life at an instant's separation (3189, 5HE0) — still the strongest unused item for the stanza 5 Deep Study; Sridhar as Vishnu (3191, JWVD); the greeting read as a blessing, "may you live" (3164, 3176, 3189); and the mind withdrawing from other dealings (3193, G0LP). Add to that the GS95 parse at minor 1.

No approval or verdict from me. This was read-only; I changed no file. All three formal reviews remain pending and publication stays disabled.
