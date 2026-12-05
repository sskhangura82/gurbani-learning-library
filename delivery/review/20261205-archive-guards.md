# PR97: archive guard and receipt repair

## Scope and status

Parent: `3f17da90df524ead998c21f9bdbd72686cc4ed16` (`claude/app-delivery-20261130`).

These are two delivery repairs discovered during the 5 December 2026 review. This checkpoint changes no application pages, scripture, signing-tool pin, lane selection, overlays, credentials, environment settings or schedule. It does not merge PR97 or deploy a preview.

## What changed

### Missing live history stops delivery

The prior CLI exempted HTTP404 from its unreadable-index guard. A missing `hukamnama-archive-index.json` therefore looked like an empty archive even without the explicit first-delivery option.

The guard now refuses every unavailable index unless the manual run explicitly selects first delivery. A response body that cannot be parsed as JSON is distinguished from an unavailable address and is always refused, including on first delivery. JSON null and malformed available JSON indexes are also refused. Each available entry must name a real calendar date, two SHA-256 digests and an allowed source path. The first-delivery option does not bypass a valid existing history: a missing or changed published day still stops delivery.

### A receipt identifies the archive actually built

The planner compares both the application fingerprint and `archiveKey` with the live receipt. The prior build never wrote `archiveKey`, and its `archiveHead` came from a field the plan did not supply. Once an archive existed, unchanged previews would keep being selected for rebuilding.

The build now captures the actual fetched archive before running any lane packaging code:

1. Read that worktree's actual commit, rather than copying the plan's earlier identity.
2. Require all event/source files to match that commit, including exact Git blob bytes. Refuse uncommitted, missing or symbolic-link records.
3. Recheck every signature using the unchanged pinned public key and trusted verifier.
4. Keep the verified event/source digest index in the build process's memory.
5. After packaging and overlays, require every verified archived reading to remain present with the same bytes.
6. Only then write the actual `archiveHead` and matching record fingerprint into the receipt.

The fingerprint uses the same Git event/source listing as the existing planner. A status-only commit keeps the fingerprint unchanged. If the archive advances between planning and fetching, the receipt reports the newer archive actually verified and packaged. Before the archive branch exists, the empty folder reports null archive identity; it never adopts a planned fingerprint that was not built.

This checks the archived records. It does not confer editorial approval on readings or change the original text admission process.

## Verification

- The unchanged `python3 -B delivery/test_steps.py` suite passes.
- `python3 -B delivery/test_archive_guards.py`: **11 scenarios pass**, using local HTTP, local Git remotes/worktrees and newly generated synthetic ECDSA keys. No real private key is used.
- The same new regression suite, loading the four delivery modules from the parent commit, fails as expected at the newly guarded boundaries. The established 503 refusal and preservation of a valid existing history already pass on the parent.
- The real, unchanged **27 November 2026** signed record from pinned source `b693ec81b6a9714e424f24bbc8c3e4746e45ffa6` also passes the new snapshot path against its existing pinned public key. This is verification of a previously signed record; no record was signed or published.
- `git diff --check` passes.
- The workflow's existing delivery-check steps now run the new regression suite alongside the old suite. No privilege, secret, branch rule or trigger is changed.

The targeted scenarios cover HTTP404/503 with and without the explicit first-delivery option; an HTTP200 body that is invalid JSON in both option states; malformed available indexes; keeping valid published history even during first delivery; a build/receipt/planner round trip; status-only archive changes; a new reading; archive advancement after planning; uncommitted records; invalid signatures; a packager dropping a verified day; and an empty pre-archive folder. Several scenarios exercise more than one related state.

### Reproduce the parent comparison

From the repair checkout:

```sh
python3 -B delivery/test_steps.py
python3 -B delivery/test_archive_guards.py
python3 -B - <<'PY'
import os, pathlib, subprocess, sys, tempfile
parent = '3f17da90df524ead998c21f9bdbd72686cc4ed16'
with tempfile.TemporaryDirectory() as temporary:
    folder = pathlib.Path(temporary)
    for name in ('daily.py', 'plan.py', 'build.py', 'verify_daily.mjs'):
        data = subprocess.run(['git', 'show', parent + ':delivery/' + name],
                              capture_output=True, check=True).stdout
        (folder / name).write_bytes(data)
    result = subprocess.run([sys.executable, '-B', 'delivery/test_archive_guards.py'],
                            env={**os.environ, 'GLP_DELIVERY_TEST_SOURCE': str(folder)})
    assert result.returncode == 1, 'The unpatched parent must fail these regressions.'
PY
```

## Remaining release work

PR97 is a preview delivery lane, not a merge of the application feature branches or a production release.

Its Mind selection still follows only `feature/mind-*` and `feature/book-study-*` above `feature/mind-science-connected-20261129`. It therefore does not select PR103's `claude/thoughtology-module1-20261204`, PR105's `claude/world-wisdom-20261204`, or PR106's `feature/living-wisdom-foundation-20261205`. Name and review a concrete integration candidate before delivery. Reconcile overlays already incorporated in that candidate; identical overlay files are skipped, but differing replacements are refused.

Actual GitHub environment restrictions, connected hosting, real provider credentials, a real first delivery and physical iPhone/Safari acceptance remain separate verification work. The prior founder instruction not to merge PR97 without the specific release instruction remains in force.
