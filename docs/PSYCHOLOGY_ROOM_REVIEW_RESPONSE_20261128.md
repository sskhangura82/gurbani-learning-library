# Psychology Room — response to independent model review

The actual Claude CLI (Opus 5) completed a read-only review of candidate `e607aecbd6435b889a17098dccc39c830db00e34`. It returned **pass with non-blocking findings** for the isolated QA preview. The unedited report and concise metadata are preserved under `evidence/psychology-room/`. The reviewer did not execute tests, fetch sources, or provide qualified clinical, Punjabi or physical-device acceptance.

## Focused repairs

| Finding | Response |
|---|---|
| F1 — concrete urgent-help route | Added a brief static route to local emergency services in the guide and reflection space, with links from grounding, trauma and borderline lessons. It clearly states that writing does not alert a clinician or emergency service. The direction is supported by the existing NIMH borderline source, rechecked during the repair. No country-specific number or automated triage is supplied. |
| F3 — Punjabi completeness gate | Added substantive Punjabi body-size, field-ratio and script checks with negative examples. These detect missing or placeholder translation; they do not certify translation quality. |
| F4 — generated-output and CSP binding | The historical-scope gate now requires the exact single CSP, a successful generator check and equality between injected current views and the generator-checked disk inputs and outputs. Existing preservation checks retain their precedence. |
| F5 — reflection metadata and filenames | Creation date and language survive JSON import, JSON export and Undo. Edits have a separate update timestamp; bounded dates and language values are validated. Timestamped filenames and a sequence distinguish downloads. The browser test exercises a Punjabi record opened in the English interface, round trips, editing and metadata restoration. Plain text is a prompt-and-writing reading copy. |
| F6 — depth announcements | Added a polite status message for reading-depth changes without moving focus or changing no-JavaScript reading. |
| F10 — source metadata presentation | Added bilingual source-type display labels and explicit English language attributes on original citation titles. Dates are identified as source-check dates, not approval dates. |

## Remaining non-blocking limits

F2 concerns idiomatic Punjabi and term consistency. The text retains its draft label and requires a qualified language reviewer; no automated metric or model review is represented as that approval. English source titles remain original for attribution.

F7 concerns the similar names of the preserved older `emotion-regulation.html` study and the new `emotions-regulation.html` lesson. They have distinct routes and are labelled as earlier study versus new learning material. Renaming a preserved route would introduce an unnecessary compatibility change.

F8 concerns hardcoded editorial counts. The current closed inventory explicitly verifies 61 lessons and the matching generated pages. Future content expansion must update that inventory and its tests together.

F9 concerns native dialog support in older browsers. Current desktop Chromium is tested; physical Apple devices, older Safari and VoiceOver acceptance are not claimed. The underlying lessons remain readable without JavaScript, and the scratchpad explains the JavaScript requirement for file controls.

F11 concerns the default dark appearance without JavaScript. All lesson depths and links remain readable in that mode; the interactive appearance preference requires JavaScript.

## Later preview integration

The existing preview was updated by another task while this room was being built. PR #86's source branch was merged into the room branch, preserving its visible collection cards, latest verified Hukamnama link and shared Day/Amrit preference. The room delegates only explicit theme changes to that controller; reflection content remains session-only. Dedicated VM checks and a browser test of the actual packaged preview verify the bridge. A same-document Back navigation assertion now waits for the browser's popstate handling before reading the canonical URL.

The source PR stays draft. Publication is confined to the established isolated QA repository; no family-production merge, source-text replacement or private-data migration is part of this delivery.

## Focused follow-up review

The actual Claude CLI reviewed `dce65a9d8dc36f4e46ce1d69e43caadaa7048656` and again returned **pass with non-blocking findings**. Its unedited report is `evidence/psychology-room/claude-followup-dce65a9.md`. It found no regression in shared theme/history behavior, reflection records, import/Undo, or the strengthened content and preservation gates.

- N1: added the stylesheet to the disk-bound files and a paired CSS/forged-cache mutation test. The room and integration-preservation suites pass 16/16 after this verification-only change.
- N4: clarified that metadata survives JSON export; plain text is a reading copy.
- N2: the initial reading-depth announcement remains; actual VoiceOver acceptance is still pending. It communicates the selected depth without moving focus.
- N3: the shared controller may write `amrit` after the room writes `night` on initial loading. Both use the room's default dark palette; only `day` selects its light palette. Source, actual packaged-preview and live-browser tests pass the visible appearance and controls. This is a vocabulary difference, not an observed reading or theme failure.
- N5: imported timestamps are validated individually and preserved. The importer does not rewrite or reject their chronological order; this metadata is not used to rank, diagnose or decide anything about the reader.

The published application remains the tested `dce65a9` runtime. Later changes record evidence, clarify documentation and strengthen a test guard; they do not change published application bytes.
