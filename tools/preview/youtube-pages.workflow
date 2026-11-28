# INACTIVE TEMPLATE: this file is deliberately outside .github/workflows and has
# a .workflow extension. Keeping it in the source repository enables nothing.
#
# Activate only in glp001-iphone-qa/glp001-iphone-test after the existing key's
# Google website/API restrictions have been checked and that repository's secret
# YOUTUBE_DATA_API_KEY exists. The website pattern must match the exact preview
# origin (https://glp001-iphone-qa.github.io), because the app's cross-origin
# referrer policy omits the /glp001-iphone-test/ path. Restrict the API to YouTube
# Data API v3. This template cannot verify those Google settings.
#
# Installation, when activation is authorized:
# 1. Copy configure-youtube.mjs to the QA repo at
#    .github/scripts/configure-youtube.mjs, and this template to
#    .github/workflows/youtube-pages.yml on main.
# 2. Set that QA repo's Pages publishing source to GitHub Actions.
# 3. Manually dispatch from main. No push/PR event activates this workflow.
#
# The checked-in QA package and receipt must remain an unconfigured, committed
# artifact. This workflow copies only its receipted inventory to RUNNER_TEMP,
# applies a declared deployment overlay, and uploads that Pages artifact. It
# never commits a configured key. The deployed bundle is public browser code.
#
# Official action tag -> commit mappings verified via the repositories' Git refs
# API on 2026-11-28. Reverify the pins when this template is activated:
# https://api.github.com/repos/actions/checkout/git/ref/tags/v4
# https://api.github.com/repos/actions/setup-node/git/ref/tags/v4
# https://api.github.com/repos/actions/configure-pages/git/ref/tags/v5
# https://api.github.com/repos/actions/upload-pages-artifact/git/ref/tags/v4
# https://api.github.com/repos/actions/deploy-pages/git/ref/tags/v4

name: Configure and deploy the isolated YouTube preview

on:
  workflow_dispatch:

permissions:
  contents: read

concurrency:
  group: isolated-qa-pages
  cancel-in-progress: false

jobs:
  build:
    if: github.repository == 'glp001-iphone-qa/glp001-iphone-test' && github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    permissions:
      contents: read
      pages: read
    steps:
      - name: Check out the trusted QA main commit
        uses: actions/checkout@11d5960a326750d5838078e36cf38b85af677262 # v4
        with:
          persist-credentials: false
      - name: Set up Node
        uses: actions/setup-node@49933ea5288caeca8642d1e84afbd3f7d6820020 # v4
        with:
          node-version: '22'
      - name: Check the existing Pages configuration
        uses: actions/configure-pages@983d7736d9b0ae728b81ab479565c72886d7745b # v5
        with:
          enablement: false
      - name: Stage only the reviewed public package
        shell: bash
        run: |
          python3 - <<'PY'
          import hashlib, json, os, pathlib, re
          source = pathlib.Path(os.environ['GITHUB_WORKSPACE']).resolve()
          destination = pathlib.Path(os.environ['RUNNER_TEMP']) / 'glp-youtube-site'
          destination.mkdir()
          receipt_path = source / 'qa-verification.json'
          receipt_bytes = receipt_path.read_bytes()
          receipt = json.loads(receipt_bytes)
          entries = receipt['publishedFilesSha256']
          assert 'qa-verification.json' not in entries, 'Receipt must not hash itself'
          for name, expected in entries.items():
              relative = pathlib.PurePosixPath(name)
              assert re.fullmatch(r'[A-Za-z0-9_./-]+', name), 'Unsafe package path'
              assert not relative.is_absolute() and all(p not in {'', '.', '..', '.git'} for p in relative.parts), 'Unsafe package path'
              assert relative.parts[0] not in {'.github', 'tools', 'tests'}, 'Non-runtime package path'
              candidate = source / name
              assert candidate.resolve().is_relative_to(source), 'Package path escapes checkout'
              assert all(not (source.joinpath(*relative.parts[:i])).is_symlink() for i in range(1, len(relative.parts) + 1)), 'Linked package input'
              data = candidate.read_bytes()
              assert hashlib.sha256(data).hexdigest() == expected, 'Package fingerprint mismatch'
              target = destination / name
              target.parent.mkdir(parents=True, exist_ok=True)
              target.write_bytes(data)
          (destination / 'qa-verification.json').write_bytes(receipt_bytes)
          print('Staged the reviewed public QA package.')
          PY
      - name: Configure the public browser key in the disposable artifact
        shell: bash
        env:
          YOUTUBE_DATA_API_KEY: ${{ secrets.YOUTUBE_DATA_API_KEY }}
        run: |
          node .github/scripts/configure-youtube.mjs --staging "$RUNNER_TEMP/glp-youtube-site" --deployment-id "run-$GITHUB_RUN_ID-$GITHUB_RUN_ATTEMPT"
      - name: Upload the configured Pages artifact
        uses: actions/upload-pages-artifact@7b1f4a764d45c48632c6b24a0339c27f5614fb0b # v4
        with:
          path: ${{ runner.temp }}/glp-youtube-site
      - name: Remove the temporary configured files
        if: always()
        shell: bash
        run: |
          python3 - <<'PY'
          import os, pathlib, shutil
          shutil.rmtree(pathlib.Path(os.environ['RUNNER_TEMP']) / 'glp-youtube-site', ignore_errors=True)
          PY
  deploy:
    needs: build
    if: github.repository == 'glp001-iphone-qa/glp001-iphone-test' && github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    permissions:
      pages: write
      id-token: write
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - name: Deploy the isolated QA artifact
        id: deployment
        uses: actions/deploy-pages@d6db90164ac5ed86f2b6aed7e0febac5b3c0c03e # v4
