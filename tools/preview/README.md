# Device preview presentation and deployment preparation

Preview 8 retains the collection and appearance improvements and adds the complete bilingual Psychology Room. Preview 7 restored visible reading destinations while retaining the quiet navy-and-gold entrance. It adds one shared appearance choice across the preview and a clearly dated route to the latest fully verified Hukamnama.

## Source and published artifact

The integrated application's original files remain frozen. `appearance_overlay.py` applies eight exact, hash-guarded appearance adaptations **only to the staged public copy**. `appearance.js` owns the standalone `glp001.home.theme` preference. Native reader controls delegate to it without saving learning records. New visitors see Amrit/dark; an existing explicit Day choice is respected. Simran retains its existing always-dark behavior.

`package-device-preview.py` records every original and generated file digest, the declared executable adaptations, HTML changes, final script integrity pins, and final worker cache fingerprints in `qa-verification.json`. It does not claim that the adapted executable bytes equal their originals. Source scripture, teaching data, encrypted content, and unrelated executable bytes stay unchanged. The source integration preservation test is not weakened or rebaselined.

The shared script loads after each page's CSP and before native appearance consumers. Six remaining script-free pages allow only the exact SHA-384 hash of the shared script; no broad script permission is added. Print styling stays under each reader's existing print rules.

## Latest verified reading

`latest-hukamnama.mjs` verifies dated events and their complete source records using the existing pinned verifier. Packaging runs it against the **copied staging tree**, so an untracked local record cannot create a link to an unpublished date. It refuses tampered, future, malformed or incomplete records. The home card and the Daily page use the resulting date explicitly. Today's Amritsar availability remains a separate action; there is no automatic publisher and no older record relabelled as today.

## Local inspection

```sh
python3 -B tools/package-device-preview.py \
  --source /absolute/source/checkout \
  --output /absolute/disposable/preview \
  --guide /absolute/source/checkout/tools/preview/guide.template \
  --local-preview --allow-uncommitted
```

The local folder must be empty, or an untouched generated local artifact used with `--replace-generated`. Local mode refuses Git checkouts. Provisional output cannot enter the publication path.

Publication uses committed source and an isolated clone of `glp001-iphone-qa/glp001-iphone-test` at the packager's recorded predecessor. The packager prepares files but never commits or pushes. The owner of the publication step must verify the remote head before an ordinary fast-forward push. `start.html` is the current entrance; `welcome.html` and `preview.html` remain aliases.

An older cache-first worker may still serve old reader files until the visitor activates an available update. The entrance exposes the existing **Load the updated library** control when a waiting worker is ready. Finish open reflections first. Do not clear website data or force an activation behind an open editor.

## YouTube preparation remains inactive

`configure-youtube.mjs` is a separate, guarded deployment step. It consumes `YOUTUBE_DATA_API_KEY` from its environment and changes only a disposable, committed QA artifact. The public bundle necessarily contains the browser key; the tracked source configuration and Git history remain empty of the value. Success and failure output do not print it.

The helper verifies the baseline receipt, fixed QA host, exact empty bundle slot, current SRI and all cache aliases before changing anything. It then updates only the bundle, listen-page SRI, guide availability wording, build status, worker fingerprints/version and extended verification receipt. The receipt retains the baseline digest/inventory and describes the new configuration delta. No Google restriction or real provider request is claimed as verified by this operation.

`youtube-pages.workflow` is a **manual-only inactive template outside `.github/workflows`**. It is not copied into the published site. Before later activation, verify the already-created Google key's restrictions and the repository secret, install the reviewed workflow/helper in the QA repository, and use Pages Actions as the publishing source. The current legacy static publication does not read GitHub secrets. No new Google project or key is required merely to connect the existing one.

Google may receive only the origin in the referrer. Verify the exact preview host's permitted website patterns; do not assume a restriction limited to the repository URL path will match. Restrict API access to the YouTube Data API. Never put the key in a review document, issue, PR, chat, or shell argument.

## Focused checks

```sh
node tests/integration-preservation.mjs
node tests/preview-appearance.mjs
node tests/preview-latest-hukamnama.mjs
python3 -B tests/preview-package.py
node tests/preview-youtube-deployment.mjs
```

The dedicated source-repository workflow runs these offline checks. Deployment tests use synthetic keys only. Browser viewport checks supplement them; they do not establish acceptance on a physical iPhone, iPad or Safari.
