## Reading scope (actual)

- `review/bachittar-19.md` — read in full, all 111 lines, single read, no truncation.
- `review/bachittar-19-r1-author-response.md` — read in full, 8 lines.
- `/private/tmp/glp-bn19-26/full-178.jpg` (printed ੧੮੩) and `full-179.jpg` (printed ੧੮੪) — both viewed as images at full page. Both are legible photographs with page skew; the top line of 184 is skewed enough that it reads as two fragments, but it is one physical line. I read the whole of both pages, not only the chhand 86 zone, to establish what precedes and follows.
- Not done: no hashing (read-only, no shell), no PDF access, no other pages of the volume, no second commentary, no comparison against the Shabad OS source record.

## Findings

**Attribution.** Partially verifiable. The two images carry running heads identifying volume 1 of a Dasam Granth steek and the page numbers ੧੮੩/੧੮੪, which matches the locator's "printed pp. 183–184 (one-based PDF pp. 178–179)". Neither page names an author. So the attribution of this prose to Pandit Giani Narain Singh rests on the provenance record, not on anything visible in these two images; I can confirm page identity and volume, not authorship. Within that limit, every statement in the manuscript attributed to the commentator is actually present on these pages, and the manuscript consistently names him rather than presenting his reading as the text's plain sense — that framing is correct throughout (Simple, Detailed, Deep Study, and the 2CSD note all say so explicitly).

**Referent of the temporal predicate.** Correct. The closing clause on 184 is a second-person vocative to the Lord, and the subject of "is one form" is ਤੂੰ — the Lord, not the speaker, not the gods, not the bowing act. The manuscript's "the Lord remains one in form" assigns it correctly. The source does say present and future, then widens to "at all times"; the manuscript reproduces both the narrower pair and the widening, which is faithful. Two small notes: the printed widening rests on present + future only (no past term appears), and the manuscript renders a stative ("is one form") as durative ("remains one in form"). The durative is supported by "at all times" and I would not call it an error, but both points are the sort of thing a qualified reviewer should see flagged rather than smoothed.

**Page-turn explanation.** Correct and more precisely correct than I expected. The chhand 86 verse sits at the foot of 183 in a stretched two-line setting, with one prose line below it; that line breaks mid-phrase, leaving the third salutation's object incomplete. The first line of 184 completes it, and the fresh vocative address plus the temporal clause plus the ॥੮੬॥ closing numeral all fall within that same first line. So "the prose for the third salutation starts on p. 183 and ends on p. 184" and "the new address … occurs entirely on the first line of 184" both check out literally. Nothing of chhand 86 continues past that line — the next item on 184 is the following chhand heading.

**The new 2CSD note.** Accurate to the page, with one caveat. The commentary is continuous paraphrase; it prints no lemma-keyed gloss, so "He gives no separate gloss for either word" is confirmed for these two pages. The claim that the closing clause *is* his reading of ਭਵਾਣੰ ਭਵੇਅੰ is an editorial inference from sequence — the paraphrase tracks the verse line by line, and the present/future terms plausibly answer the ਭਵ- forms — but the source never says "these two words mean X". Deep Study comes close to acknowledging this ("This is his reading of the pair taken together"), yet both the note and the Detailed paragraph state the correspondence flatly. I'd make the positional basis explicit once.

## Remaining issues

1. **Sourcing of the author's own grammatical remarks.** "Repeating the noun establishes a relation of supremacy" (ਦੇਵ ਦੇਵੰ) and "The two words together describe the one saluted" (ਬਾਣ ਪਾਣੰ) are the author's analysis, not anything on 183–184, yet both notes carry `Sources: original, narain-183-184`. Also, the printed paraphrase renders ਬਾਣ ਪਾਣੰ as *one who holds an arrow*; "Arrow in hand" supplies the hand element from the original, not from the commentary. The sense is right; the attribution line overstates what the steek supplies.
2. **Section title.** "Bowing to the fearless One / ਨਿਰਭਉ ਪ੍ਰਭੂ ਨੂੰ ਨਮਸਕਾਰ" names only the second of three salutations. The author response describes this as the title "naming the salutation," which it does not quite do. Separately, ਨਿਰਭਉ is not the form in the pinned row (ਨਿਰਭਯਾਣੰ) nor in the commentary (ਨਿਰਭੈ); ਨਿਰਭੈ would be consistent with the cited source.
3. **Punjabi phrasing at line 51.** "ਨਰੈਣ ਸਿੰਘ ਦੀ ਇਹ ਨਮਸਕਾਰ … ਪੂਰੀ ਹੁੰਦੀ ਹੈ" can be read as the commentator performing the salutation rather than his prose for it completing. The English has a milder version of the same slip. "ਉਨ੍ਹਾਂ ਦੀ ਵਿਆਖਿਆ / his prose for that salutation" would remove it. This matters more than usual here because the printed prose is itself in first person.
4. **Author response mismatch.** It claims a "first-person reading invitation in Deep Study" does the work of separating author observation from commentator exposition. Deep Study has a second-person imperative invitation, not first person; the separation is actually done by attribution markers ("In the steek", "Narain Singh"). The separation holds — the response's description of the mechanism does not.
5. **Commentary merges the first two salutations.** The printed prose folds arrow-holder and fearless into a single bow with two attributes; the manuscript treats them as two salutations. That is true of the verse and defensible, but the Detailed paragraph for RC2P cites the steek for a structural division the steek does not make.

## Uncertainties

- Authorship of the printed pages (see above) — unverified from the images.
- The provided manuscript SHA-256 `c9b692b8…` was not computed or confirmed; it differs from both hashes written inside the file (canonical `43d58cad…`, pinned group `a9f3b962…`), which is expected if they cover different artifacts, but I cannot confirm that.
- Whether these JPGs derive from the specific PDF edition named in the source entry (fifth edition, 2006) — not checkable from the page content.
- "He gives no separate gloss" holds for 183–184 only; a glossary or note elsewhere in the volume would not be visible to me.
- The lexical range of ਭਵਾਣੰ ਭਵੇਅੰ beyond this one commentator remains open, as the author response itself says. The manuscript's single-source confinement is explicit and appropriate for a draft; it is not evidence that this reading is the dominant one.
- Row/page values 45 and 46 come from the Shabad OS record and were not checked.

No approvals, sign-off, or gate changes are given or implied here; the draft's pending-review and publication-disabled status is unchanged by this check.
