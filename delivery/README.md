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

## One-time setup (three steps, all Steve's)

1. **A Cloudflare account** (free). If one already exists, use it.
2. **An API token**: in the Cloudflare dashboard, *My Profile → API Tokens → Create Token →* the template **Edit Cloudflare Workers**. Copy the token once.
3. **Two repository secrets** in GitHub, *Settings → Secrets and variables → Actions*:
   - `CLOUDFLARE_API_TOKEN`: the token from step 2
   - `CLOUDFLARE_ACCOUNT_ID`: shown on the Cloudflare *Workers & Pages* overview page (menu names can change; search the dashboard for "Account ID")

Nothing else. No server to rent, no domain to buy, no software to keep running. This workflow file must also be on the `main` branch, because GitHub only runs scheduled workflows from the default branch.

## Two optional switches (each is one saved secret)

Both are off until their secret is saved in this repository (Settings, Secrets and variables, Actions). Without them the previews are still built and delivered.

| Secret | What it switches on | What else it needs |
|---|---|---|
| `GLP_YOUTUBE_DATA_API_KEY` | Listen Along can load a YouTube recording. The app ships with an empty key on purpose, which keeps the player off. | In Google Cloud, the key's website restriction must list the preview addresses (`https://glp-gurbani.<your-subdomain>.workers.dev/*` and `https://glp-mind-body.<your-subdomain>.workers.dev/*`). A browser key like this is public by design; the restriction is what protects it. |
| `GLP_DAILY_TEST_SIGNING_KEY_PEM` | Each run brings in the Daily Hukamnama for the last 7 Amritsar days. | The private key that matches the public key pinned in `hukamnama/publication-key.mjs`. It exists only on the Mac. A pull request never receives it. |

**YouTube key** (`youtube_key.py`). After packaging, the key goes into the one empty slot of the companion bundle. Everything that names that file is then re-sealed: the page's integrity pin, the offline list's hashes, and the cache version. The step refuses, and leaves the build untouched, if there is not exactly one empty slot or any seal does not match. The smoke test then proves the browser accepts the re-sealed bundle.

**Daily Hukamnama** (`daily.py`). For each of the last 7 days, in this order: the lane already has that day; else the live preview already serves it, and its exact bytes are carried forward; else the lane's own importer and signer are run. The lane's tools do all the judging. A refusal is a normal result and is recorded by its code in `hukamnama-daily-status.json` on the preview, so "why is there no Hukamnama today" always has a written answer. The schedule looks again every half hour until the official page is out, and at most every 6 hours after a refusal. The Mind & Body preview never imports; it carries the days over from the Gurbani preview.

What a day's status means: `IN_LANE` and `CARRIED_FORWARD` and `ADMITTED` are available to read. `NOT_PUBLISHED_YET` means the official page is not out. `REFUSED` names the importer's reason. `NO_SIGNING_KEY` means the secret is not saved.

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
- **It does not merge anything.** It reads branches and never writes to them.
- **It does not start the Daily Hukamnama schedule.** Those two workflows live on lane branches, and GitHub does not run schedules from there. They need to be on `main`. That belongs to the Gurbani lane.
- **It is not a physical iPhone test.** The smoke test is an emulated phone on a build machine.

## Run it yourself

```sh
python3 delivery/plan.py --event manual --no-fetch     # what would be built, and from which commits
python3 delivery/build.py --lane mind-body --out _site  # build one lane into ./_site
npm install --no-save --package-lock=false playwright@1.62.1 wrangler@4.169.1
npx playwright install chromium
node delivery/smoke.mjs --site _site                    # the same test the workflow runs
```

To add, move or retire a preview, edit `lanes.json`. A lane names one branch and a list of patterns to `follow`: when a newer branch matching a pattern is stacked on top of the named one, the preview follows it without anyone editing this file.
