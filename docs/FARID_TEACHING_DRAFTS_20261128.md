# Salok Sheikh Farid: teaching drafts (Claude content lane)

**Status:** `DRAFT_AI_UNREVIEWED`. These are original, AI-assisted English and Punjabi drafts. They have not yet had qualified Sikh scholarship or Punjabi language review, and nothing here marks them as reviewed.

**Bound to:** the selected Farid edition `salok-farid-selected-witness-34d2a7c-20261127` (`salok-farid/data/salok-farid.json`, SHA-256 `4141000d…d643`). The scripture text and manifest are unchanged and pinned by the checker.

## What is in this change

| File | What it is |
|---|---|
| `research/salok-farid/teaching-001-016.json` | Saloks 1–16 (41 verse lines) in the Salok Kabir authoring format: one meaning and one care note per verse line, then a passage lesson. |
| `research/salok-farid/teaching-017-032.json` | Saloks 17–32 (32 verse lines), same format. |
| `research/salok-farid/teaching-033-048.json` | Saloks 33–48 (32 verse lines), same format. |
| `research/salok-farid/heading-context-drafts.json` | Context for all 13 original headings: the collection title, the invocation, and the 11 Mahalla headings (Saloks 13, 52, 75, 82, 83, 104, 105, 108–111). |
| `research/salok-farid/teaching-evidence-LLL-HHH.json` | One per batch. Binds every line to the frozen edition and records the Shabad OS line used for comparison. |
| `research/salok-farid/teaching-overlap-LLL-HHH.json` | One per batch. Measured result: no authored field shares 8 or more consecutive words with the commentary text for its Salok. The longest shared run in every batch is 5 words. |
| `tools/check-salok-farid-teaching-drafts.mjs` | Validator. It has no network access and writes nothing. |
| `tools/check-salok-farid-teaching-overlap.py` | Overlap check. It needs the Shabad OS `master.sqlite`, which is not in this repository. |

Run `node tools/check-salok-farid-teaching-drafts.mjs`.

## How the drafts were written

- **Sources compared.** Four commentaries were read line by line from the pinned Shabad OS database (5.0.0-next.0): Prof. Sahib Singh's Darpan, the Faridkot Teeka, Bhai Manmohan Singh and Sant Singh Khalsa. They were used to check readings, not as text to copy.
- **Differences are taught, not hidden.** Where these commentaries read a line differently, the line's care note names them and paraphrases each reading. Across Saloks 1–48, 88 of the 105 line notes name at least one commentator. Examples:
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
- **Authorship.** A Mahalla heading identifies the Guru for its own numbered Salok only. A name such as Farid inside a verse is treated as an address, not a signature. The source package already records this with `collectionTitleAssignsAuthorship=false` and `signatureAloneAssignsAuthorship=false`.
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

There are 82 Saloks left: 49–130. They will follow in batches on this branch. Salok 52 is the next one with a Mahalla heading.
