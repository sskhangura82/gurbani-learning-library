# Meditation room R2: cyclic sighing and the optional box warning

Research checked **28 November 2026**. This note supports the follow-up to PR #80. It records implementation recommendations and their evidence limits; it is not a clinical validation of the app.

## Decision

Add cyclic sighing as a **gentle, self-paced instruction mode**, with the full sequence visible together. Do not give it a fixed phase timer, an automatic expanding/contracting pacer, a target number of repetitions, or a requirement to finish five minutes. The user controls the breath independently of the interface.

The key distinction is between an instruction and a command to keep breathing in, out, or holding until the next screen appears. A manual button must change the explanation being emphasized; it must never imply that the user should wait for a tap before breathing again.

Use the requested one-line box warning. Describe its basis in the evidence guide as a conservative product choice, rather than a proven list of contraindications to every brief breath hold. Keep a no-hold pattern as the default and the existing way to skip box holds.

## Original cyclic-sighing evidence

[Yilmaz Balban and colleagues, 2023][balban] analyzed 108 participants: cyclic sighing 30, box 21, hyperventilation 33, mindfulness 24. Practice was five minutes daily for 28 days, remotely after video instruction. This exploratory, retrospectively registered trial had small groups.

Protocol B used a slow nasal inhalation, a smaller second inhalation to full capacity, then a slow complete exhalation, preferably through the mouth. All-nasal breathing was allowed. There was no holding phase. Figure 1 gives approximate time ratios, not prescribed seconds.

Cyclic sighing improved positive affect more than the mindfulness comparison; superiority over each other breathing arm was not established. Resting heart rate, HRV and sleep did not significantly improve.

Exclusions included pregnancy and potentially exacerbated medical or psychiatric conditions, with examples including heart disease, glaucoma and seizures. These eligibility decisions do not establish technique-specific contraindications.

### Supplement and tolerability

Table S2 reports 91/108 optional debrief respondents. Its descriptive-word summary totals 78 helpful and nine challenging entries. Those counts are not a standardized adverse-event assessment or a cyclic-sigh-specific harm rate. Do not translate them into “10% had adverse events,” “90% benefited,” or “no adverse events occurred.”

Retrieval limitation: the original article and its methods were accessible directly. The supplementary PDF download presented a loading/challenge page. Table S2 was inspected in a [public rendering of the original paper and supplement][supplement-mirror], rather than a successfully retrieved publisher PDF. Its bibliographic identity and methods agree with the original article. Keep the original paper as the public citation; do not present the mirror as an independent study.

## Implementation contract

These are product decisions for this app, not findings that the study tested this interface.

| Part of the flow | Required behavior | Reason |
| --- | --- | --- |
| Before practice | Show a supported, comfortable seated option and the complete sequence. Allow reading without starting a pacer. | The user should understand the flow without having to breathe while reading. |
| Instruction view | Keep all three steps visible. A button may emphasize the next instruction, but must say it changes the instruction, not the breath phase. | A slow reader or a person using assistive technology must not be encouraged to hold while waiting. |
| While reading | Keep “Breathe normally while reading. Do not hold your breath while waiting to tap.” visible. | The screen is educational; the user's comfortable breathing takes priority. |
| While practicing | Use a static guide. No countdown, no continuously expanding shape, no enforced rhythm. | Fixed timings would be an additional protocol choice, requiring its own evidence and comfort assessment. |
| Intensity | Use gentle, comfortable breaths. Do not ask for maximal filling, straining, a forceful emptying, or a target depth. | This is an intentional comfort adaptation. Do not market it as an exact trial replication. |
| Continuation | Repetition is optional. Stopping returns to normal breathing and does not produce a completion score. | There is no performance target. |
| Discomfort | Offer a visible Stop action; say to stop and return to normal breathing if dizzy, breathless, distressed or uncomfortable. | This follows the existing comfort-first room design and general guidance below. |
| Privacy | No microphone, breath detection, saved repetitions, history, streaks or health measurements. | The interface does not know how the user is breathing or whether a benefit occurred. |

### Proposed short English steps

1. **Breathe in gently through your nose, only as far as comfortable.**
2. **If comfortable, add a small second sip of air without breathing out between the two.**
3. **Let the air out slowly through your mouth. Repeat only while comfortable; never force the breath.**

Persistent instruction: **Breathe normally while reading. Do not hold your breath while waiting to tap.**

Optional route note: **Nose-only breathing is also an option.**

Short adaptation label: **A gentle, self-paced introduction. This guide uses comfortable breaths and no fixed timing; it has not been clinically tested.**

Short evidence label: **In one small 2023 trial, cyclic sighing improved positive mood more than that study’s mindfulness comparison. This does not establish it as the best method or promise a benefit.**

The evidence link should resolve to `practice-sources.html#study-balban`. The source page should explain the change in breath intensity and the absence of a required practice duration. Remove cyclic sighing from the page's list of methods that are only being considered once the guided mode is present.

## Box warning: exact wording and evidence boundary

Requested English:

> Skip the holds if pregnant, with a heart or lung condition, or prone to panic or fainting.

Punjabi draft for language review:

> ਜੇ ਤੁਸੀਂ ਗਰਭਵਤੀ ਹੋ, ਤੁਹਾਨੂੰ ਦਿਲ ਜਾਂ ਫੇਫੜਿਆਂ ਦੀ ਬਿਮਾਰੀ ਹੈ, ਜਾਂ ਘਬਰਾਹਟ ਦੇ ਦੌਰੇ ਪੈਂਦੇ ਹਨ ਜਾਂ ਬੇਹੋਸ਼ੀ ਆਉਂਦੀ ਹੈ, ਤਾਂ ਸਾਹ ਰੋਕਣ ਵਾਲੇ ਪੜਾਅ ਛੱਡ ਦਿਓ।

This is a conservative choice for optional holds in a general-use app. It is not a claim that all listed groups are medically unable to do any brief breath hold. It should appear when box breathing is selected and be included in that selection's accessible description; it should not make the no-hold default announce that holds are present.

| Source | What it actually supports | What it does not establish |
| --- | --- | --- |
| [American Heart Association: stress management][aha] | Caution for people with heart or lung conditions; stop breathing exercises if dizzy or lightheaded. | A universal contraindication to four-second holds for every heart or lung condition. |
| [British Heart Foundation: breathing exercises][bhf] | Additional caution in pregnancy and significant medical conditions; stop if pain, breathlessness or dizziness occurs. | A direct controlled test proving the requested four-category warning. |
| [NHS: breathing exercises for stress][nhs-stress] | Comfortable, gentle breathing without forcing the breath; counts need not be reached. | Proof that every user should breathe at a particular rate or depth. |
| [NHS inform: panic self-help guide][nhs-panic] | Its own controlled-breathing example includes a brief hold. | A blanket assertion that panic susceptibility itself makes every hold medically contraindicated. |

The trial exclusions above provide an additional reason not to generalize its results to all app visitors. They are distinct from clinical contraindications. No directly verified source here establishes that a four-second hold is unsafe for everyone prone to fainting. The requested fainting caution remains a conservative product choice, supported in direction by the stop-if-dizzy advice rather than a claim of demonstrated harm.

No new confirmation or medical-approval screen is needed. The no-hold default, optional holds, visible skip/stop controls and accurate short copy make the design choice concrete.

## Current-evidence note: a later, different cyclic-sighing protocol

[Wang and colleagues, 2026][wang] studied 84 university language learners over 20 days, including ten intervention days. The intervention used three daily five-minute sessions, approximately four seconds for the first inhalation, one for the second, and eight for exhalation. Participants first received online instruction, two guided practice rounds and individual feedback. Controls continued learning as usual without an active breathing comparison. The reported anxiety advantage was concentrated around learning-period assessments, not the end-of-day assessment.

This is relevant later evidence, but its timing, population, training and dose differ from the 2023 study and from this app. It does not make a new four/two/six timer an established version of the 2023 protocol, and it does not validate our gentle manual guide. Keep “one 2023 trial” in the short label; avoid “the only trial” or an absolute “best head-to-head trial” ranking. Do not import mechanistic or superiority statements from the later paper's introduction as though they were results measured in that study.

## Publication copy checks

- Name the actual comparator whenever describing a comparative benefit.
- Keep the app's evidence status separate from the published technique's evidence.
- Do not turn a five-minute research session into a promise that one sigh produces the same result.
- Do not say the app measures oxygen, vagal activity, heart-rate variability or a nervous-system reset.
- Keep the instruction mode visually distinct from paced methods, including after language changes and reduced-motion settings.
- Keep physiological breathing instruction separate from Gurbani, Simran and claims about Gurmat. This research does not establish a scriptural or traditional origin for cyclic sighing or four-count box breathing.

## References

[balban]: https://pmc.ncbi.nlm.nih.gov/articles/PMC9873947/
[supplement-mirror]: https://studylib.net/doc/26052473/brief-structured-respiration-practices-enhance-mood-and-r
[aha]: https://www.heart.org/en/healthy-living/healthy-lifestyle/stress-management
[bhf]: https://www.bhf.org.uk/informationsupport/heart-matters-magazine/wellbeing/breathing-exercises
[nhs-stress]: https://www.nhs.uk/mental-health/self-help/guides-tools-and-activities/breathing-exercises-for-stress/
[nhs-panic]: https://www.nhsinform.scot/illnesses-and-conditions/mental-health/mental-health-self-help-guides/panic-self-help-guide/
[wang]: https://pmc.ncbi.nlm.nih.gov/articles/PMC13759461/

- Yilmaz Balban et al. DOI: https://doi.org/10.1016/j.xcrm.2022.100895. Inspect STAR Methods, Protocol B; Figure 1; and Supplementary Table S2.
- Wang et al. DOI: https://doi.org/10.1038/s41539-026-00446-2. Inspect Intervention and daily procedure and the comparator design.
