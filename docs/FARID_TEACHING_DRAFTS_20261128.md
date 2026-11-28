# Salok Sheikh Farid: teaching drafts (Claude content lane)

**Status:** `DRAFT_AI_UNREVIEWED`. These are original, AI-assisted English and Punjabi drafts. They have not yet had qualified Sikh scholarship or Punjabi language review, and nothing here marks them as reviewed.

**Bound to:** the selected Farid edition `salok-farid-selected-witness-34d2a7c-20261127` (`salok-farid/data/salok-farid.json`, SHA-256 `4141000d…d643`). The scripture text and manifest are unchanged and pinned by the checker.

## What is in this change

| File | What it is |
|---|---|
| `research/salok-farid/teaching-001-016.json` | Saloks 1–16 (41 verse lines) in the Salok Kabir authoring format: one meaning and one care note per verse line, then a passage lesson. |
| `research/salok-farid/teaching-017-032.json` | Saloks 17–32 (32 verse lines), same format. |
| `research/salok-farid/teaching-033-048.json` | Saloks 33–48 (32 verse lines), same format. |
| `research/salok-farid/teaching-049-064.json` | Saloks 49–64 (36 verse lines), same format. Includes Salok 52 under its Mahalla 3 heading. |
| `research/salok-farid/teaching-065-080.json` | Saloks 65–80 (32 verse lines), same format. Includes Salok 75 under its Mahalla 5 heading. Written to the criteria in ChatGPT's PR #83 review and checked with overlap check version 2. |
| `research/salok-farid/heading-context-drafts.json` | Context for all 13 original headings: the collection title, the invocation, and the 11 Mahalla headings (Saloks 13, 52, 75, 82, 83, 104, 105, 108–111). |
| `research/salok-farid/teaching-evidence-LLL-HHH.json` | One per batch. Binds every line to the frozen edition and records the Shabad OS line used for comparison. |
| `research/salok-farid/teaching-overlap-LLL-HHH.json` | One per batch. Measured result: no authored field shares 8 or more consecutive words with the commentary text for its Salok. Batches 1–4 were measured with version 1, and every batch came to 5 words or fewer. Batch 5 was measured with version 2 against all four commentaries in both languages, and its longest run is 4 words. |
| `tools/check-salok-farid-teaching-drafts.mjs` | Validator. It has no network access and writes nothing. |
| `tools/check-salok-farid-teaching-overlap.py` | Overlap check, version 2. It compares every authored field with each of the four commentaries separately, in every language the database holds. It needs the Shabad OS `master.sqlite`, which is not in this repository. |

Run `node tools/check-salok-farid-teaching-drafts.mjs`.

## Correction to the overlap check (28 November)

Version 1 of the overlap check compared English fields only with Sant Singh Khalsa. It missed Bhai Manmohan Singh's English translation. ChatGPT's independent screen (PR #83) found two runs there: 11 words at Salok 32, line 2, and 9 words at Salok 61, line 1. Both are rephrased in PR #83's amendment records.

Version 2 reproduces both findings exactly. On the frozen originals it reports a worst English run of 6, 11, 6 and 9 words for batches 1–4, and a worst Punjabi run of 5, 5, 4 and 4. The four batch files and their version 1 reports stay unchanged, because PR #83 pins them as review inputs. From batch 5 on, every batch is checked with version 2.

## How the drafts were written

- **Sources compared.** Four commentaries were read line by line from the pinned Shabad OS database (5.0.0-next.0): Prof. Sahib Singh's Darpan, the Faridkot Teeka, Bhai Manmohan Singh and Sant Singh Khalsa. They were used to check readings, not as text to copy.
- **Differences are taught, not hidden.** Where these commentaries read a line differently, the line's care note names them and paraphrases each reading. Across Saloks 1–80, 156 of the 173 line notes name at least one commentator. All 32 notes in Saloks 65–80 do. Examples:
  - Salok 1, line 1: the wedding day versus the day the soul entered the body.
  - Salok 2: the bundle as attachment to the world versus the bundle of devotion.
  - Salok 4: ਤਿਲ as breaths versus as sesame seeds.
  - Salok 5: whose hem is held.
  - Salok 6: other people's faults versus one's own wrongdoing.
  - Salok 15: Shaitan as the misled mind versus as Satan.
  - Salok 22: an oath about hospitality (Prof. Sahib Singh, Faridkot Teeka) versus a lament for a missed meeting (Sant Singh Khalsa, Bhai Manmohan Singh). The summary keeps both.
  - Salok 28: wooden bread taken literally, as in the tradition about Farid, versus as plain dry bread.
  - Salok 36: separation saluted as the pang that wakes the soul (Prof. Sahib Singh) versus ਬਿਰਹਾ read as love itself (Faridkot Teeka, Bhai Manmohan Singh).
  - Salok 39: where the gong hangs. Each of the four commentators places it differently.
  - Salok 43: ਕੈ ਸਰੁ joined as ਕੈਸਰੁ, an emperor (Prof. Sahib Singh), versus the blacksmith standing over the trees, ready to cut (the other three). The Faridkot Teeka's story about the blacksmith is labelled as tradition, not history.
  - Salok 47: ਮਸਾਇਕ as many sheikhs, as the sheikhs' disciples, or as people of every rank.
  - Salok 50: ਕਾਤੀ as scissors (Prof. Sahib Singh), a knife or dagger (Bhai Manmohan Singh, Sant Singh Khalsa), or envy (Faridkot Teeka).
  - Salok 51: Farid speaking of his own body (Bhai Manmohan Singh, Sant Singh Khalsa) versus any body dyed in the Lord's love (Prof. Sahib Singh) or renunciants (Faridkot Teeka).
  - Salok 57: earth heaped over a body in the grave (three commentators) versus the buildings themselves crumbling to dust (Sant Singh Khalsa).
  - Salok 63: a plain picture of eagerness before a wedding and cares after it (Prof. Sahib Singh) versus the Faridkot Teeka's readings of death as a marriage to Yama, or a seeker's first devotion tangled in worldly duties.
  - Salok 64: swans that long to fly (Prof. Sahib Singh) versus swans that fly off still thirsty (Bhai Manmohan Singh, Sant Singh Khalsa).
  - Salok 66: ਥਕੇ as the lotuses withering (Prof. Sahib Singh), versus the lotuses alone remaining (Bhai Manmohan Singh, Sant Singh Khalsa), versus the lotuses as saints who stay established in the Divine (Faridkot Teeka).
  - Salok 69: ਭੁਇ ਭਾਰੁ as a load the earth carries (three commentators) versus the earth's support (Faridkot Teeka).
  - Salok 74: the fire as distress on life's journey (Prof. Sahib Singh) versus the fire of hell hereafter (the other three).
  - Salok 78: freedom from disease read literally (Bhai Manmohan Singh, Sant Singh Khalsa), versus the good qualities kept safe (Prof. Sahib Singh), versus freedom from the disease of ego (Faridkot Teeka).
  - Saloks 68–69: the Faridkot Teeka's story that they were spoken at Faridkot, and its mention of Raja Mokalhar, are labelled as tradition, not history.
- **Authorship.** A Mahalla heading identifies the Guru for its own numbered Salok only. A name such as Farid inside a verse is treated as an address, not a signature. The source package already records this with `collectionTitleAssignsAuthorship=false` and `signatureAloneAssignsAuthorship=false`. Salok 52, under Mahalla 3, is taught as Guru Amar Das Ji's answer to Salok 51; there the name Nanak, together with the heading, is the Guru's own signature. Salok 75, under Mahalla 5, is taught as Guru Arjan Dev Ji's, for that numbered Salok only, and the name Farid inside it is an address.
- **Wellbeing.** Care notes cover the places where a literal reading could harm:
  - Salok 7 and Salok 16: not taking revenge, or humility like grass on a path, is not a reason to stay in an abusive situation.
  - Salok 6: not judging others does not mean staying silent about real harm.
  - Salok 10: telling one's pain to the Lord does not rule out telling a trusted person or getting care.
  - Saloks 1 and 14: how to teach these with grieving readers or children.
  - Salok 21: needing and accepting help is not shameful.
  - Salok 22: the burning is a poetic oath or lament, not a wish for self-harm.
  - Saloks 27–29: the teaching is contentment and freedom from envy, never eating too little.
  - Saloks 30–31: the forsaken bride is an image of the soul and must not be used to shame separated, divorced or widowed women.
  - Salok 26: the lesson is about vanity before death and does not make light of the dastar.
  - Salok 42: the prayer to be taken rather than live dependent is explained as a vow of self-respect in the strongest words of its time. The note says it is not a wish to copy, and that anyone who feels life is not worth living should talk to someone they trust.
  - Salok 39: the beaten gong is innocent, so the lesson says suffering does not always mean the sufferer is at fault.
  - Salok 37: the poison shoots follow Prof. Sahib Singh's general reading of worldly pleasures; the Faridkot Teeka's narrower reading tied to desire is mentioned without repeating it.
  - Salok 49: things crushed and burned picture what wrongdoing does to the wrongdoer. The note says suffering is not proof of punishment and must never be used to blame people for illness, poverty or loss.
  - Saloks 51–52: the body with no blood and the lean body are images of greed leaving a person who lives in awe of God. The notes say they are not a call to cut, fast, lose weight, harm the body or prove devotion through the body.
  - Salok 56: the sleep is heedlessness toward the Lord, not ordinary rest. Salok 58: keeping death in mind is for seeing clearly, not for dread.
  - Salok 60: a tree's patience does not mean staying silent under abuse; seeking safety and help is not a failure of patience.
  - Saloks 54, 62 and 63: the bride images stand for every soul. They are not about real wives, women whose marriages have ended, or marriage itself.
  - Salok 61: Farid's confession is humility, not a report of crimes and not a call to harsh self-condemnation.
  - Salok 64: the swans' longing to fly is for their true home. The note says plainly that it is not a wish to die or to escape life.
  - Saloks 71–72: the cut-off and burned head is a figure of speech about pride and devotion. The notes say it is never a call to harm anyone, oneself included, and must not be used against people who do not pray. Salok 71 adds a support line.
  - Salok 76: the wish that one's throat had been cut at birth is treated as a lament, not a wish to copy. The note carries the same support line as Salok 42.
  - Salok 78: freedom from disease is not a medical promise. Illness is not a sign of anger or spiritual failure, and doing good to wrongdoers does not mean accepting abuse.
  - Salok 80: wakeful devotion is not a call to give up needed sleep. Night workers, carers and people living with illness are not shut out.
  - Salok 69: "a weight upon the earth" must never be said of anyone who is ill, old, disabled or dependent. Salok 77: losing sight, hearing or movement is not a spiritual failure.
  - Salok 70: the harsh words come from Farid's own Muslim practice and are aimed at heedlessness. They must not be used to insult anyone or to shame people of other faiths.
  - Saloks 67, 68 and 73: guidance for teaching grieving readers and children.
- **Gender.** The bride and Husband-Lord voice is explained as a devotional convention used for every devotee. The Punjabi reflection questions avoid gendered first-person verbs.

## Needs from ChatGPT (build seat)

1. **Assembler.** Generalise the Kabir assembler for Farid:
   - Replace the two-lines-per-Salok assertion with `unit.lines.length`. Farid Saloks have 2, 3, 4, 5, 6 or 8 lines.
   - Read heading notes from `heading-context-drafts.json` instead of hard-coding them.
   - Assemble only drafted ranges until all 130 Saloks are present.
2. **Independent review.** Review this batch and record `editorial-review-001-016.json` and `editorial-amendments-001-016.json` in the Kabir shape. Claude does not write review or amendment records.
3. **Reader.** Show line care notes that name commentators in the line-meaning view. Mahalla heading context should appear beside its heading.

## Questions for Steve and qualified reviewers

1. **Which Farid.** Historians have discussed whether these verses are by Baba Farid Shakarganj or by a later Chishti successor, Sheikh Ibrahim. Macauliffe raised the question, and others dispute it. The collection note is deliberately neutral ("associated with Sheikh Farid Ji"). Should it stay neutral?
2. **Naming commentators in learner text.** Is it acceptable to name Prof. Sahib Singh, the Faridkot Teeka, Bhai Manmohan Singh and Sant Singh Khalsa in learner-facing notes, with paraphrase only?
3. **ਨਾਨਕ without a heading.** Saloks 32, 121 and 124 contain the name ਨਾਨਕ but have no Mahalla heading. Salok 32 is now drafted. Shabad OS lists it under Sheikh Farid, while the Faridkot Teeka introduces it as Guru Amar Das Ji's words. The lesson says this openly and assigns no author from the name. Saloks 121 and 124 will be handled the same way.

## Remaining work

There are 50 Saloks left: 81–130. They will follow in batches on this branch. Saloks 82 and 83 are the next ones with Mahalla headings. Salok 80, line 2, maps to the Shabad OS line with only a zero-width joiner and a pause mark of difference. The selected source text is unchanged.
