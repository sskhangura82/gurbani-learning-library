Write is disabled in this session, so I can't create the plan file. Delivering the review inline instead — nothing was modified and nothing was executed.

# Engine Preflight Review — Connected Mind Room Expansion

Reviewer: independent Claude · 29 Nov 2026 · snapshot `reviews/engine-preflight/`, all 16 `MANIFEST.json` files read in full. No commands run, no files touched.

---

## BLOCKERS

### B1 — Crisis-line links carry a tracking token and malformed `tel:`/`sms:` URIs
**`tools/build-mind-science.py:198` (`help_page`) · high (safety + privacy + correctness)**

```
<a href="tel:988?oai_link_source=model_response_hotline">988</a>
<a href="sms:988?oai_link_source=model_response_hotline">Text 988</a>
<a href="https://988lifeline.org/chat/?oai_link_source=model_response_hotline" rel="noreferrer">https://988lifeline.org/chat/</a>
```

Three distinct problems:

1. **`tel:` is malformed.** RFC 3966 tel URIs take `;param=value`, not `?query`. An unrecognised `?` segment is handled inconsistently by iOS/Android dialers and can produce an invalid-number error or a silent no-op — on the single link a reader in crisis would tap. The stated QA target is a physical iPhone, so this is directly testable.
2. **`sms:` is malformed.** RFC 5724 defines `body` only; an unknown parameter risks Messages opening with no or a garbled recipient.
3. **Privacy and accuracy.** The page sets `<meta name="referrer" content="no-referrer">` precisely so a crisis provider learns nothing about the referring page; a provenance token in the URL partially defeats that. It is also factually false — the link is baked into a static generator, not produced in a model response — and the visible link text (`https://988lifeline.org/chat/`) differs from the real destination.

A leaked authoring artifact, not a design decision. No gate catches it: `tests/helpers/mind-science-scope.mjs:80-85` checks scripts, CSP, embeds, inline handlers, the localized help link and fact tokens — there is no URL hygiene assertion.

**Fix.** Delete the parameter from all three hrefs; add a `require` in `load()` and a per-page assertion:
```js
assert.equal(/oai_link_source|href="(?:tel|sms):[^"]*\?/.test(s), false, name+' clean contact URIs');
```

### B2 — Restricted-page CSP amendment is fail-open
**`tools/package-device-preview.py:254-288` (`overlay_html`/`clean_meta`) · medium-high, latent**

Every restricted-page check lives *inside* `clean_meta`: the digest-format check (263), `require(content is not None)` (266), `require(scripts in [[], ["script-src 'none'"]])` (269). `clean_meta` only runs if the `re.sub` at line 277 matches `<meta\b[^>]*http-equiv=["\']Content-Security-Policy["\'][^>]*>`.

If a declared restricted page — any of the 416 `STATIC_LEARNING_PAGES` or the 6 `CSP_APPEARANCE_ONLY_PAGES` — has no matching meta (attribute order changed, quote style changed, CSP moved to a header), `re.sub` substitutes nothing, **raises nothing**, and lines 278-288 still inject `qa-appearance.js`. Result: a published page running a script under a policy never inspected or amended.

Masked today because `build-mind-science.py:91` and `build-mind-courses.py:143` always emit the meta and `mind-science-scope.mjs:81` pins the exact string. But the packager is documented to run standalone (`--local-preview`), where that pin doesn't execute.

**Fix.** Make the gate explicit: append `relative` to a `seen` list in `clean_meta`, then after the `re.sub` add `require(not restricted or seen, "Restricted page lost its Content-Security-Policy: " + relative)`. Also make `STATIC_LEARNING_PAGES` (`appearance_overlay.py:58`) a `frozenset` — it's a 416-element list membership-tested inside a regex callback.

### B3 — No reverse check that every declared connection was applied
**`tools/mind_connections.py:17-21` + `tests/helpers/mind-science-scope.mjs:46-66` · medium, latent, one-line fix**

`connection_block` returns `''` for any key absent from the map, and both parent builders call `connect_page` for *every* page they generate (`build-psychology-room.py:375`, `build-mind-courses.py:253`). So a key matching no generated page is a silent no-op.

The only assertion on the map is `Object.keys(connections).length === 488` (line 47) plus a **forward** check that each bridged page carries exactly its block (60-65). Nothing checks the 488 keys were consumed. A renamed or mistyped path drops a bridge with zero signal: the count still reads 488, the preservation gate still passes (the page simply has no block and matches the parent byte-for-byte), `--check` still passes.

All 488 currently resolve — I verified the composition: 342 reference-lesson pages + 140 course-module pages + 6 hub pages (`psychology/index`, `psychology/courses/index`, `psychology/about`, ×2 languages). I rate it a blocker *for a preflight* because 108 lessons and their connection entries are about to be authored into this engine, and this is the failure mode that will silently produce an incomplete release during that work.

**Fix.** Collect bridged names in the loop, then `assert.deepEqual(bridged.sort(), Object.keys(connections).sort())`.

---

## NONBLOCKING

### Correctness / latent security

**N1 — `href()` precedence lets new course/special ids shadow inherited lesson ids.** `build-mind-science.py:62-67` tests `key in MODULES or key in INV['courses'] or key in INV['special'] or key.startswith('topic-')` *before* `OLD_MODULES`/`REFERENCE`. `load():235` asserts `MODULES` doesn't collide with inherited ids but makes no such assertion for the 5 course ids or 7 special ids (`index books evidence sources glossary help coverage`). If any of the 70 course units or 171 reference lessons were named `brain-body`, `glossary`, `books`, `help`, `index`, `sources`, `evidence` or `coverage`, links would resolve to the new `psychology/learn/` page instead of `psychology/` or `psychology/courses/` — silently, with the label still taken from the inherited lesson (`anchor():70` resolves titles only from `MODULES/OLD_MODULES/REFERENCE`). The namespace is genuinely shared: `brain-body` is already both a course id and a topic id. I checked every `route` and `referenceLessons` entry in `topics.json` — no current collision. *Fix:* `require(not (set(INV['courses'])|set(INV['special'])) & (set(OLD_MODULES)|set(REFERENCE)), …)` in `load()`.

**N4 — Glossary anchor ids interpolated unescaped and unvalidated.** `build-mind-science.py:194` emits `'<dt id="'+g['id']+'">'` — the only identifier in the file placed into markup without `esc()` and without a `re.fullmatch('[a-z0-9-]+',…)` check; compare `f['id']` (validated 246, escaped 180), section ids (266/122), source ids (240/190). Duplicate glossary ids are also unchecked, so two entries can share an anchor. Residual risk is low (in-repo content; `script-src 'none'` blocks `javascript:` and inline handlers; `mind-science-scope.mjs:82` greps for `\son\w+\s*=` and embed tags), but an injected attribute or anchor slips past those greps. *Fix:* validate the pattern, assert uniqueness, `esc(g['id'])`.

**N5 — `verifiedMindParentScope().currentRelease` reports the previous release.** `tests/helpers/mind-course-scope.mjs:117`. `checked` resolves through `verifiedScienceCourseParentScope`, which returns `{version: COURSE_VERSION, moduleCount: 70, currentRelease: {version: SCIENCE_VERSION, moduleCount: 108}}`. Line 117 builds `currentRelease:{version: checked.version, moduleCount: 70, …}` — reading `checked.version` (= `COURSE_VERSION`) and hardcoding 70 instead of forwarding `checked.currentRelease`. Any consumer asserting "the current release is fresh / has 108 modules" through this entry point validates the *course* release's numbers. *Fix:* `currentRelease: checked.currentRelease`.

**N6 — Bridge insertion anchor is heuristic, two unguarded failure modes.** `mind_connections.py:44-52` takes the first `</header>` within 6000 chars after `<main…>`. Correct today — that is always the hero (`build-mind-courses.py:139`, `build-psychology-room.py:206`, both the first child of `<main>`). Unguarded: (a) with no in-`main` header, `point=start` silently inserts the block as `<main>`'s first child, putting the bridge's `<h2>` **before** the page's `<h1>`; (b) if the first `</header>` within 6000 chars belongs to a nested `<article><header>`, the block lands mid-content. Neither raises, and the preservation gate can't detect either — it only proves byte-removability. *Fix:* anchor on the hero explicitly and `raise` if absent rather than falling back; add `assert.ok(s.indexOf('<h1') < s.indexOf(BEGIN))` to the test loop.

**N7 — `build-offline.mjs` never verifies its rewrites applied.** Line 64: both `.replace()` calls no-op silently if their regex stops matching, and line 65 writes unconditionally — producing a worker with **regenerated hashes under the previous `VERSION`**, so cache-first clients keep the old cache while the manifest expects new bytes. Both also use string (not function) replacements, so a `$` in `SCIENCE_VERSION` or any asset path would be read as `$&`/`$1`; no current value contains `$`. Compare `package-device-preview.py:521-525`, which uses a lambda and then asserts the normalized worker is otherwise unchanged. *Fix:* function replacers, `require` each regex matched exactly once, assert `next !== source`.

**N8 — `build-offline.mjs` private-asset guard is the weakest link.** Lines 55-59 block only `/private-library` and `/private-library/`, case-sensitively, and don't constrain `path.join(root, name)` (line 61) to stay inside `root`. Comments at 34-35, 39-40, 51-52 name three further must-exclude categories with no programmatic check. Both downstream gates are stronger (`mind-science-scope.mjs:96`, `package-device-preview.py:481-483` reject `private-library`, `collections/source-data/`, `hukamnama/(events|sources|receipts)/`), so the property holds — but on case-insensitive macOS, `./Private-Library/index.html` would read the real private file and hash it in. *Fix:* reuse the `:482` regex case-insensitively plus a containment check.

**N11 — `anchor()` raises an opaque `TypeError` for destinations `href()` accepts.** `build-mind-science.py:68-72`: with `label=None`, `item` is `None` for a course id, special id or `topic-…` key — all of which `href()` resolves — and `item['title'][lang]` then raises. Safe only because every call site constrains keys to `all_links` or passes a label. *Fix:* `require(item is not None, 'No title for destination '+key)`.

**N20 — Page-key collisions surface only as an inventory mismatch.** `build-mind-science.py:321-328`: a module id colliding with a special or course id silently overwrites that page; the failure appears as `'Exact HTML inventory'` (line 328) with no indication of cause. *Fix:* `require(key not in pages, …)` while building.

**N21 — Parent file modes read but never compared.** `mind-science-scope.mjs:17,65` (and `mind-course-scope.mjs:19,72`) store `{mode, oid}` and assert only `oid`. `assert.ok(m,'Ordinary parent blobs')` also admits mode `120000` — symlinks are blobs. `package-device-preview.py:394` rejects symlinks at packaging, so the artifact is safe. *Fix:* assert `mode === '100644'` and compare it.

**N16 — Undeclared-bridge check tests only BEGIN.** `mind-science-scope.mjs:64` checks `includes(BEGIN)` but not `END`; a stray END alone would pass (the blob comparison at 65 would then fail, so the property holds). `strip_connection:61` correctly checks both.

**N25 — `connections.json` has no schema gate.** `mind_connections.py:17-33` validates nothing, unlike `bi()`: a missing `explanation.pa` raises a bare `KeyError`, `topics: []` renders an empty `<ul>`, `home` is never type-checked. Only the unknown-topic case has a usable message (line 31).

### Accessibility / design / legibility

**N2 — Figure text renders at ~8 CSS px on phones, and the mobile override is a no-op.** `learn.css:3` + `build-mind-science.py:225`. `figure_svg` emits `font-size="17"` inside `viewBox="0 0 720 H"`; `learn.css:2` sizes the SVG `width:100%` with no intrinsic width. On a 390 px viewport the figure renders ≈334 px wide → scale ≈ 0.46 → 17 user units ≈ **7.9 CSS px**. The rule `@media(max-width:720px){.learning-figure svg text{font-size:18px}}` sets font-size *inside* a viewBox, so `18px` means 18 **user units**, not CSS px — it buys ~0.4 CSS px. It reads as a legibility fix and is not one. Real mitigation exists: `figure_block:107-108` repeats every node label verbatim as a `<details><summary>` with its explanation, plus `<title>`/`<desc>`, so no information is lost — this is a legibility defect, not a conformance failure. *Fix:* under `max-width:720px`, `.learning-figure{overflow-x:auto}` + `svg{min-width:560px}` so figures never scale below legibility; or scale `w`/`h`/`font-size` together in `figure_svg`. Delete the ineffective rule either way.

**N3 — No bound on figure label size.** `wrap_label` (207) never splits a word longer than `width`; `text-anchor="middle"` has no clipping; `load():305-308` validates labels only through `bi()`. Nothing bounds rendered width against `n['w']` or stacked height against `n['h']`. Current data is uniform and safe — every node in all 25 figures is 285×82 with `wrap:30`, and 30 Latin chars ≈ 246 units < 285 — but a 4-line label needs ≈72 units of ink in an 82-unit box centred by `fy=y+nh/2-(len(lines)-1)*10` at 20-unit leading, and one 35-character word would overhang symmetrically. *Fix:* in `load()`, per node per language: `require(max(map(len,lines)) <= wrap and len(lines)*20+14 <= nh, …)` so authoring errors fail the build.

**N19 — Figures are fixed light-on-light regardless of colour scheme.** `build-mind-science.py:217,223,225` bakes in `#f4f0e7` / `#fffdf8` / `#20372e` while every page declares `color-scheme: dark light` and `learn.css` fallbacks (`--line:#405348`, `--muted:#a8b6ab`) indicate a dark surface — a bright cream slab in every dark-mode lesson. Internal contrast is fine (≈11:1), so this is comfort, not conformance. *Fix* in `learn.css` (CSP-safe; CSS overrides SVG presentation attributes): `@media(prefers-color-scheme:dark){.learning-figure svg rect{fill:#1d2b24;stroke:#6f8f7e}.learning-figure svg text{fill:#e7efe9}.learning-figure svg path{stroke:#9db0a3}}`.

**N18 — Print rule for `<details>` is unreliable in Chromium/WebKit.** `learn.css:4` assumes closed `<details>` hides children via `display:none`; Chromium and WebKit hide the content slot with `content-visibility`, so printed lessons can lose every misunderstanding, reasoning check and figure explainer — a large share of the teaching on pages designed to work without JS. *Fix:* add `.learn-page details::details-content{content-visibility:visible!important;block-size:auto!important}`.

**N17 — Repeated generic link text.** `:171` and `:194` — every book card shares "Open the author or publisher source", every glossary entry shares "Study the context", each pointing somewhere different on the same page. Programmatic context satisfies WCAG 2.4.4 but not 2.4.9, and a screen-reader links list is unusable.

**N23 — `.mind-connected-bridge` has no styling anywhere.** `mind_connections.py:29` emits `class="reading-panel mind-connected-bridge"`. `reading-panel` is inherited (`build-psychology-room.py:260`) and styled in `psychology/room.css` — a parent application path with no bridge, so `mind-science-scope.mjs:57-66` requires it byte-identical to the parent; it **cannot** change in this release. `mind-connected-bridge` matches no rule in `learn.css` either. So on an inherited AA or book lesson, the one element that is new cross-room navigation looks exactly like native content, distinguished only by its eyebrow text.

### Content-integrity claims

**N9 — Bilingual parity is structural only; a Punjabi stub passes.** `bi()` (31-43) enforces identical `{{fact:…}}` multisets, equal array cardinality, non-empty strings, no placeholders, and ≥1 Gurmukhi codepoint per `pa` string. Nothing compares lengths, so a one-clause Punjabi rendering of a full English paragraph passes. The two volume floors also use different scopes and incommensurable units: `english_words >= 1000` (50) spans sections + case + checks + misunderstandings + exercise + integration; `gurmukhi_count >= 3000` (57) spans **only** sections + case study. A module can clear both with materially thinner Punjabi in exactly the fields the Punjabi floor never measures — and the footer itself says fluent Punjabi review is pending, so this floor is the only parity signal during authoring. *Fix:* a per-string ratio guard in `bi()`, and extend `gurmukhi_count` to `english_words`' field set.

**N10 — Hardcoded curriculum claims not derived from the data.** `:162` asserts in prose that the AA path covers "every core chapter through printed page 164, each Step, the Traditions, Concepts, and a Joe and Charlie listening guide"; `:202` states "108 … to 70 existing course units and 171 quick-reference lessons"; `:330` hardcodes `scienceModules:84, bookModules:24`. `load()` holds `OLD_MODULES`/`REFERENCE` and could assert 70/171; 84/24 is derivable from `COURSES`. `package-device-preview.py:470-477` does check 70/171/84/24 — but only at packaging, and the prose claim at `:162` is checked nowhere.

**N12 — `independentlyChecked` is a self-asserted flag.** `:249` enforces that a boolean literal is present in `facts.json`, nothing more. `checked` must be non-empty (248) but its format, date and checker are unvalidated, and no fact must be used by any lesson, so orphans accumulate silently (`evidence_page:184` just omits the section). The surrounding provenance design is strong — `estimand/population/method/locator/certainty/limitations` all mandatory, `sourceId` must resolve, `source_links` labels every source "access and limits", `evidence_page:178` separates editorial labels from formal GRADE. The weak link is only the verification claim itself. *Fix:* require a dated `checked` plus `checkedBy`, or rename to what it can substantiate; require each fact be referenced ≥1×.

**N24 — Bridge explanation is one boilerplate string across all 480 lesson entries.** Every non-home entry carries the identical `explanation`, so the bridge never says why *this* lesson connects to *those* topics — that work is done entirely on the topic hubs, which do it well. Each entry also duplicates both languages while only one is ever used (`mind_connections.py:22-23`), roughly doubling a 415 KB input.

**N13 — QA preview makes the on-page "no reader state" claim inaccurate.** The footer of all 264 pages says "No accounts, personal records, scoring or progress tracking" and the docstring says "no reader state is collected"; in the QA tree these pages receive `qa-appearance.js` and join a shared `localStorage` key `glp001.home.theme` (`:496`). That's a theme preference, not a personal record, and it's disclosed in `qa-build.json` — but not on the page making the claim, and the preview is "public and unlisted".

**N14 — Appearance-script CSP allowance is self-consistent rather than independently pinned.** `:446` computes `appearance_digest` from whatever `stage/qa-appearance.js` contains, then `:263` requires that same value — the check can never fail on content grounds. The real approval gate is sound and elsewhere: `mind-science-scope.mjs:67-70` byte-pins every inherited `tools/**` path to the `SCIENCE_PARENT` blob, and `tools/preview/appearance.js` is in neither `SCIENCE_EDITABLE_TOOLS` nor `SCIENCE_NEW_TOOLS`, so it must match the reviewed parent exactly. The gap is that this gate doesn't run under `--local-preview`. *Fix:* add `APPEARANCE_SCRIPT_SHA384` beside `BASELINE_SHA256` and `require(appearance_digest == …)` at `:446`.

**N15 — `connection_block` re-parses 415 KB of JSON per call** (`:19,26`) — ~1,000 full parses across both builders and the test loop. Memoize on the resolved root; purity is unaffected.

**N22 — "Preview 11" vs "qa12" labelling.** `:297-300` injects a `Preview 11 · ` title prefix and the README says "preview 11", while `PACKAGE_MARKER`, `BRANCH` and `buildId` say `qa12`. If these denote different things, a reader comparing the title with `qa-build.json` can't tell.

---

## Claims evaluated

| Claim | Verdict |
|---|---|
| No new runtime JS in source | **Holds.** `policy.mjs:356` declares `scripts:[]` for all 264 pages; `mind-science-scope.mjs:81` asserts zero `<script` per page. The one new `.mjs` is build-time only. |
| Strict CSP | **Holds**, with B2. Pinned byte-exactly per page. Inline SVG uses presentation attributes, not `style=` — correct under `style-src 'self'`. |
| Pure overlay preserves exact parent content when removed | **Exactness holds and is the strongest part of the work** (`mind-science-scope.mjs:57-66`). Completeness does not (B3). |
| Current release validated before historical projections | **Holds.** Both projections route through `mindScienceScope`; `archivedMindCourseScope` is the only non-validating entry point and fails loudly against the current tree. One metadata bug (N5). |
| No unverified alternate injected inputs via on-disk generators | **Holds, well built.** `:99-107` snapshots every generator-relevant path through the injected `readFile`, cross-checks each against real `fs`, runs all three builders in `--check`, re-verifies. `SCIENCE_OUTPUTS` covers all 264 HTML + 50 SVG, so the generated surface is inside the cross-check. Residual: inherited files outside `generated` are seen only via injected `readFile`, though still compared to real git blobs. |
| QA packager adds only approved pinned appearance JS; private/on-demand exclusions preserved | **Holds.** Approval via the inherited-tooling byte pin; pinning via `pin_local_scripts` + `validate_html:206-212`; exclusions via `:481-483` and `:96`. Caveats N14, N8. |
| Link / anchor validation | **Partial.** Destinations validated by construction; file existence checked at packaging (`:197-201`) — but `local_target:179` drops the fragment, so **no `#anchor` is ever verified to resolve**. Anchor correctness rests entirely on construction. N1 unguarded. |
| Source-access claims | **Well designed; data unreviewable.** Mandatory `kind`/`access`/`supports`, HTTPS-only with no embedded credentials (`:241`), byte-equality for duplicate ids (`:242`), "A source is not an endorsement" framing, companion-vs-original distinction in `books_page`. `books.json` and the course JSONs aren't in the snapshot. |
| Topic integration clear without false equivalence | **Yes, structurally.** Every lens carries an explicit `difference` (e.g. "AA's spiritual use of ego is not identical to Freud's organizing ego or a measured psychological trait"); editorial labels separated from GRADE (`:178`); figures disclaim "Position and line length are explanatory, not measurements of a person"; `topic_page:151` excludes route modules from "Explore further" so no lesson is counted twice. Weak point: N24. |
| Figure legibility / design | **Weakest area** — N2, N3, N19. |
| Static figure effects | **Sound.** Fully declarative, no script/href/style (asserted at `:88`), works without JS, labels duplicated as `<details>` text, edges drawn before nodes so boxes occlude them. |
| Stronger current preservation layer vs archived checker | **Clear improvement.** Adds bridge-aware byte preservation, the generator cross-check, per-page CSP/script assertions and offline-inventory verification that `archivedMindCourseScope` lacks. |
| Restricted page policy | **B2.** |

---

## Scope and judgment

**Not in the snapshot, therefore not reviewed:** the five course JSONs, `facts.json`, `glossary.json`, `books.json`, `psychology/catalog.json`, `psychology/courses/content/*`, `room.css`, `course.css`, `room.js`, `sw.js`, `tools/preview/appearance.js|css|guide.template`, `psychology-inventory.mjs`, `mind-course-inventory.mjs`, `refresh-reader-sri.mjs`. Consequences: **no lesson, fact, source, book or glossary content was reviewed** — every schema finding above concerns the validators, not the data. Real CSS contrast ratios, the appearance script's actual behaviour, and whether each `<a href>` target exists could not be checked.

**Excluded per instruction:** incomplete runtime data and the not-yet-created `tests/fixtures/mind-science-tool-digests.json`. Neither is reported as a bug.

**Nothing was executed.** No test, builder or packager was run. The "currently safe" judgements (N1, N3, N6, N7, B3) rest on inspecting the data present in this snapshot, not on observed runs.

**One item outside this preflight:** `PRIVATE_RUNTIME_FILES` (`package-device-preview.py:71-74`) publishes `private-library/collection.enc.json` (6,953,017 bytes) to a public Pages repo. Deliberate and pre-existing, kept out of the offline shell by `:481-483`, with plaintext and PIN never published. Confidentiality rests entirely on the PIN-derived key and the decryption path is a private file I was asked not to review — worth confirming the KDF cost separately if a short numeric PIN is in use.

**Judgment.** The engine is in good shape and the hard parts are done well: bridge-aware byte preservation, the generator-vs-injected-input cross-check, script-free pages under a pinned strict CSP, the no-false-equivalence structure, and a consistently fail-closed `require` style. B1 is a real defect that must not ship — a malformed crisis-line link plus a third-party tracking token on the one page a reader in distress will use. B2 and B3 are latent fail-open gaps in the two properties this preflight exists to establish, each a few lines to close. I would fix B1–B3 and N1 before the 108 lessons are authored, since N1 and B3 are the findings whose cost grows with content volume; then N2/N3 (figure legibility and label bounds) and N9 (Punjabi parity) during authoring, as those are authoring-time guards. This is not a release approval, and the pending clinical and fluent-Punjabi reviews the footer already discloses remain the gating items for that.
