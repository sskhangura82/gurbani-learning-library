# Delivery: how the library reaches a phone without the Mac

**Status: proposed (draft pull request). Built and tested on a build machine. Nothing has been delivered yet, because the Cloudflare account is not connected.**

## The short version

The library is a folder of ordinary files: pages, styles, scripts and data. A phone only needs those files to be stored somewhere that is always on. Nothing in the app needs a computer of ours to be running.

What did depend on the Mac was the *publishing step*: packaging a branch and pushing it to the test site by hand. This folder moves that step to GitHub's machines:

```
a lane's branch moves on GitHub
        │   (checked every half hour)
        ▼
GitHub builds the preview with that lane's own packager     ← delivery/build.py
        ▼
A phone-sized browser checks it installs and reads offline  ← delivery/smoke.mjs
        ▼
Cloudflare stores the files and serves them worldwide       ← delivery/worker.mjs + wrangler.jsonc
        ▼
one stable link per lane, always showing the newest work
```

| Lane | Link once connected | Follows |
| --- | --- | --- |
| Gurbani | `https://glp-gurbani.<account>.workers.dev/` | the newest Gurbani branch |
| Mind & Body | `https://glp-mind-body.<account>.workers.dev/` | the newest Mind branch, with the Yoga library and the Stress, burnout & recovery pages placed on top |

Each link is its own web address, so each has its own private storage on the phone. A preview can never read or overwrite bookmarks and reflections saved in another preview or in the family's real copy.

## Who may hold what (the rule this is built around)

Each lane is packaged by **its own code, from a branch that keeps moving**. That code is not reviewed before each run, so it must never be able to read a secret. The work is therefore split into four jobs:

| Job | Runs | Can read |
|---|---|---|
| **plan** | this folder's planner | nothing secret |
| **daily** | this folder's code, and the Hukamnama importer and signer **from a pinned, reviewed commit** | the signing key, and nothing else |
| **build** | each lane's own packaging code, from its moving branch | **nothing**, and it cannot write to the repository |
| **deploy** | this folder's code only; no lane code | the Cloudflare token and the YouTube key |

The secrets are kept in two GitHub **environments**, each limited to the `main` branch. A pull request cannot read an environment secret, even a pull request that edits the workflow file.

## One-time setup (all Steve's; about ten minutes)

1. **A Cloudflare account** (free), and its `workers.dev` subdomain. Cloudflare assigns one the first time *Workers & Pages* is opened.
2. **An API token**: *My Profile → API Tokens → Create Token →* the template **Edit Cloudflare Workers**. Copy it once.
3. In GitHub, *Settings → Environments*, create **`preview-delivery`**. Under *Deployment branches and tags* choose *Selected branches* and add `main`. Add three environment secrets:
   - `CLOUDFLARE_API_TOKEN`: the token from step 2
   - `CLOUDFLARE_ACCOUNT_ID`: shown on the Cloudflare *Workers & Pages* page
   - `GLP_YOUTUBE_DATA_API_KEY` (optional): the restricted browser key. In Google Cloud its website restriction must list `https://glp-gurbani.<subdomain>.workers.dev/*` and `https://glp-mind-body.<subdomain>.workers.dev/*`.
4. Create a second environment, **`daily-signing`**, limited to `main` the same way. Add one environment secret:
   - `GLP_DAILY_TEST_SIGNING_KEY_PEM` (optional): the private key matching the public key pinned in `hukamnama/publication-key.mjs`.
5. *Settings → Secrets and variables → Actions → Variables*: add the repository **variable** `GLP_WORKERS_SUBDOMAIN`, for example `steve-abc`. It is an address, not a secret.

Do **not** save any of these as plain repository secrets. A repository secret can be read by a workflow run from any branch of this repository.

This workflow file must also be on the `main` branch, because GitHub only runs scheduled workflows from the default branch. No server to rent, no domain to buy, no software to keep running.

**The very first delivery of a lane** is run by hand once (*Actions → Deliver previews → Run workflow*, tick "first delivery"), because the guard below cannot read a preview that does not exist yet.

## The Daily Hukamnama: signed once, kept for good

- **Where the days live.** Every signed day is committed to the branch `daily-hukamnama-archive`. That branch is the permanent record. It is append-only: the signing job refuses to change or remove a file that is already there, and it never force-pushes.
- **What signs them.** The importer, the signer and the public key are taken from `toolsCommit` in `lanes.json`, a commit that has been reviewed. They are never taken from a moving lane branch. Changing `toolsCommit` takes a reviewed pull request to `main`. The key is written to a private temporary file for the signer only; the importer never receives it.
- **What a build gets.** Every archived day, not a rolling window. Before a build uses the archive, every signature is checked against the pinned public key (`verify_daily.mjs`). If one does not verify, the build stops.
- **Which archive a receipt names.** The build reads the actual fetched archive's commit, checks its event/source bytes against that commit and verifies its signatures again before running the lane's packager. The final receipt records that commit and its record fingerprint only after every archived reading is present, unchanged, in the packaged site. A branch advance between planning and fetching therefore records what was really built. Status-only archive commits do not make an unchanged preview rebuild.
- **What a deploy checks.** Each preview publishes a list of the days it serves (`hukamnama-archive-index.json`). A new build is delivered only if every day on the live list is still present, byte for byte. If the live list cannot be read, nothing is delivered. Either way the previous preview stays live.
- **A missing live list is not proof of a first delivery.** HTTP404 also stops delivery unless the manual run explicitly selects "first delivery". A fetched list with invalid structure is refused, including on a first-delivery run. The first-delivery option never overrides a valid existing list of published readings.
- **Days already published by the reviewed commit** (27 November) are taken into the archive as they are, so they are never signed a second time.
- **When it tries.** The 7-day window only decides which missing days to *try to add*. The schedule looks every half hour until the official page is out, and at most every 6 hours after a refusal. Each day's outcome, with the importer's reason for any refusal, is written to `status.json` on the archive branch.

What a day's status means: `ARCHIVED` and `ADMITTED` are available to read. `NOT_PUBLISHED_YET` means the official page is not out. `REFUSED` names the importer's reason. `NO_SIGNING_KEY` means the secret is not saved.

## The YouTube check

The app ships with an empty key on purpose, which keeps the player off. A browser key like this is public by design; Google's website restriction is what protects it. In the deploy job, after the build has been tested, `youtube_key.py` puts the key into the one empty slot of the companion bundle and re-seals everything that names that file: the page's integrity pin, the offline list's hashes, and the cache version. It refuses, and leaves the site untouched, unless there is exactly one empty slot and every seal matches. The site is then tested once more in a real browser before it is delivered.

## What "frontend" and "backend" mean here

- **Frontend:** the built site folder. Cloudflare stores it and serves it. Requests for stored files are free and do not run any of our code.
- **Backend:** `worker.mjs`, about twenty lines. It runs only for an address that is not a stored file, and turns a folder address such as `/listen/` into that folder's `index.html`, exactly as GitHub Pages did. Anything that later needs a server (a private key for YouTube search, the daily Hukamnama check, sync between a family's devices, any future AI feature) is added to this same file under `/api/`. It is the same deployment, so there is still nothing to keep running.
- **Database:** none today. Reading places, bookmarks and reflections stay on each device, as they do now.

## Why these exact settings (tested, not assumed)

Cloudflare's default is to redirect `page.html` to `page`. The library's offline worker stores every page under its exact address and checks its hash. A redirected copy cannot be opened with the network off.

| Served with | Files stored for offline | Pages opened with network off |
| --- | --- | --- |
| Cloudflare default settings | 1,005 of 1,005 | **1 of 4** (every `.html` page failed) |
| The settings in `wrangler.jsonc` + `worker.mjs` | 1,005 of 1,005 | **7 of 7** |

Measured on 30 November 2026 on the Mind lane (`7c3b64a`), in Chromium at 393 × 852, through Cloudflare's local runtime (wrangler 4.169.1). Cloudflare *Pages* applies the same redirect and, as far as I know, offers no setting to turn it off. That is one more reason to use Workers, which Cloudflare now recommends for new projects.

`smoke.mjs` repeats this test on every build, and a preview that fails it is not delivered.

## Limits and cost (checked 30 November 2026)

| | Free plan | Where we are |
| --- | --- | --- |
| Files per site | 20,000 | 1,258 (Mind & Body), 700 (Gurbani) |
| Largest single file | 25 MiB | 7 MB |
| Requests for stored files | free, unlimited | – |
| Requests that run `worker.mjs` | 100,000 a day | a handful per visit |

If the library ever passes 20,000 files, the paid Workers plan ($5 a month) raises the limit to 100,000. `build.py` refuses to finish a build that does not fit, so this cannot fail silently.

Sources: [Workers limits](https://developers.cloudflare.com/workers/platform/limits/), [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/), [static assets billing](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/).

## Privacy

A preview link is as private as the test site is today: anyone who has the link can open it, and search engines are told not to list it (now with a real response header, not only a tag in the page). The repository itself is public.

Cloudflare can put a real sign-in in front of a link, free for up to 50 people: *Workers & Pages → the Worker → Settings → Domains & Routes → Enable Cloudflare Access*, then list the family's email addresses. Each person receives a one-time code by email. **This has not been tested with the offline worker.** When a sign-in expires, Cloudflare redirects to its login page, and how the offline copy behaves at that moment needs a test before the family relies on it. Whether to add a sign-in is Steve's decision.

## What an overlay is

The Mind lane's newest pieces live on sibling branches that are not merged into it yet. `lanes.json` lists files from those branches to place on top of the built preview so they can be seen on a phone. An overlay can only **add** files. If it would replace a packaged file, the build stops. Overlay pages are not in the offline copy and need a connection. `preview-additions.html` lists them and says so. An overlay is a way to look at unmerged work, never a substitute for merging it.

## What this does not do

- **It does not publish the family's real copy.** `main` still publishes to GitHub Pages as before. Moving production here is a later, separate decision.
- **It does not merge anything.** It reads the lane branches and never writes to them. The only branch it writes is `daily-hukamnama-archive`, and only to add newly signed days.
- **It does not use the two older Hukamnama workflows** that live on lane branches. It calls the same reviewed importer and signer, from the pinned commit, itself.
- **It is not a physical iPhone test.** The smoke test is an emulated phone on a build machine.

## Run it yourself

```sh
python3 delivery/plan.py --event manual --no-fetch     # what would be built, and from which commits
python3 delivery/build.py --lane mind-body --out _site  # build one lane into ./_site
npm install --no-save --package-lock=false playwright@1.62.1 wrangler@4.169.1
npx playwright install chromium
node delivery/smoke.mjs --site _site                    # the same test the workflow runs
python3 -B delivery/test_steps.py                      # checks of the archive, the guards and the key step
python3 -B delivery/test_archive_guards.py              # local HTTP and signed-git regression checks
python3 delivery/daily.py fetch --out _archive           # the archive, with every signature verified
python3 delivery/build.py --lane gurbani --out _site --archive _archive
```

To add, move or retire a preview, edit `lanes.json`. A lane names one branch and a list of patterns to `follow`: when a newer branch matching a pattern is stacked on top of the named one, the preview follows it without anyone editing this file.
