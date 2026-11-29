# Psychology Room expansion — review response

The actual Claude CLI completed a read-only review of application candidate 684e6b81e4390626ea43335076e8a64a70af271a. Its principal review model was Opus 5. The result was **pass with non-blocking findings for the isolated QA preview**, with no blocker identified. The received report and execution metadata are preserved under evidence/psychology-depth/claude-review-684e6b8.*.

The reviewer read the relevant generator, inventory, paths, runtime, preservation gates and packaging logic, and sampled new content in both languages. This was an independent model read, not qualified clinical, Punjabi or editorial approval. It did not execute tests or browse sources. Its report gives a partial content sample; the stated count is 18 while the enumerated IDs total 19, so no exact full-corpus review count is claimed here.

## Responses

| Finding | Disposition and evidence |
|---|---|
| 1. Source-room browser report not available during the review's inspection | Review and browser execution started together. The completed source report is now retained unchanged at evidence/psychology-depth/browser/report.json (8 grouped checks). The packaged report is retained at preview/report.json (5 checks), and browser-684e6b8.json binds both to the application candidate and package counts. Both runs passed. |
| 2. Older appearance-family entry is overwritten by the room inventory | Accepted as a non-blocking inherited entry. The closed generated inventory includes the room index; generator, page inventory and script-policy gates require that inventory, and the packaged browser test verifies one native room appearance control. The final mapping is the intended psychology-room family. No runtime change is needed for this release. |
| 3. Depth query parameter also appears on directory and information pages | Accepted as intentional continuity. Carrying the selected depth through path contents and other room links lets a reader return to lessons without resetting their choice or adding persistent tracking. Pages without reading panels ignore the parameter. Source and packaged path traversal tests pass. |
| 4. Reviewer could not verify the newer DBT edition and PARTS trial | Rechecked against current primary publisher/indexed article records on 28 November 2026 in the user's local time. Both recorded claims are supported; no teaching correction was required. Details follow. |

## Primary-source rechecks

Guilford's [DBT Skills Training Manual: Revised Edition](https://www.guilford.com/books/DBT-Skills-Training-Manual/Marsha-Linehan/9781462556359) record identifies Marsha M. Linehan, paperback ISBN 9781462556359 and an August 6, 2025 publication date. It distinguishes the revised manual from the previous second edition and the separately available handouts volume. The room's 2025 revised-edition reference is supported.

The indexed abstract for [Joss and colleagues' PARTS randomized trial](https://pubmed.ncbi.nlm.nih.gov/41609644/) identifies publication on January 29, 2026, DOI 10.1037/tra0002089, 60 participants randomized equally to PARTS and an active comparison, and no significant between-group difference in PTSD symptom change. The room preserves that comparison and does not claim superiority. The full article was not inspected in this recheck.

## Additional observed verification

All 14 repository workflows passed on the application candidate. Source-room and packaged-preview browser checks passed, as did a three-part test of the actual QA8-to-QA9 service-worker update. That update used the existing visible update controls, preserved synthetic state and the Day preference, replaced the 293-asset shell with the 501-asset shell, and served an unvisited new Punjabi chapter offline.

The original 61 lesson JSON records, scripture, private ciphertext, saved-learning code and older psychology studies remain protected by the executable preservation gates. The final delivery record separately records the publication identity and live verification.

Qualified content and language review and physical iPhone/iPad/Safari/VoiceOver acceptance remain pending. The visible draft labels remain accurate. Evidence and this response do not change application runtime bytes.
