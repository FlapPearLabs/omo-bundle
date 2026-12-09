# Smoke results: install, uninstall, rollback

- Date (UTC): 2026-12-09T06:16:22Z
- Host: Darwin arm64, macOS
- Shell: GNU bash 3.2.57
- Node: v26.10.0
- Fixture bundle: `/tmp/omo-bundle-fixture-s4n2-final-20261209T141603/bundle`
- Fixture created by: `tests/smoke/make-fixture.sh /tmp/omo-bundle-fixture-s4n2-final-20261209T141603`
- Suite command: `OMO_BUNDLE_FIXTURE_ROOT=/tmp/omo-bundle-fixture-s4n2-final-20261209T141603 tests/smoke/run.sh`
- Result: `SMOKE PASSED`, every step exited 0

The final `AGENTS.md`, rules, skills, preferences, workflows, memory seed and `MANIFEST.json` are
now present. `node tools/build-manifest.mjs` regenerated the manifest for 105 inventoried files
and 41 install entries with `content_complete: true`, no missing planned files and no missing
planned directories. The install round-trip still runs against a synthetic fixture bundle under
`/tmp` because it exercises installer behavior rather than final content. The final manifest was
also exercised against a temporary project and a temporary global HOME, reported below.

The round-trip used a temporary `HOME` and a temporary project under

```text
/var/folders/v4/2c25b0317cx9kjszdjm1f5yw0000gn/T/omo-bundle-smoke.G5rwUY
```

That directory is left for inspection. No test wrote to `~/.omo`, `~/.agents`, the existing
memory repository, `livescreen-v3` or `agent-engineering-governance`.

## Static checks

| Command | Exit | Key output |
| --- | --- | --- |
| `bash -n` on the four install scripts and three smoke scripts | 0 each | no syntax errors |
| `node --check` on `install/lib/bundle-install.mjs` and seven smoke `.mjs` files | 0 each | no syntax errors |
| `node tests/smoke/check-structure.mjs --bundle /tmp/omo-bundle-fixture-s4n2-final-20261209T141603/bundle --install-root .` | 0 | `2 pass, 0 warn, 0 error`; manifest parsed, 9 files; install entry points present |
| `node tests/smoke/check-json.mjs --bundle /tmp/omo-bundle-fixture-s4n2-final-20261209T141603/bundle` | 0 | `2/2 JSON files parsed` |
| `node tests/smoke/check-links.mjs --bundle /tmp/omo-bundle-fixture-s4n2-final-20261209T141603/bundle` | 0 | `8 Markdown file(s), 0 broken link(s)` |
| `node tests/smoke/check-links.mjs --bundle install` | 0 | `1 Markdown file(s), 0 broken link(s)` |
| `node tests/smoke/check-tokens.mjs --bundle /tmp/omo-bundle-fixture-s4n2-final-20261209T141603/bundle --min 0 --max 2000` | 0 | `AGENTS.md token estimate: 68` (fixture; final AGENTS.md uses the default 1000..2000 budget) |
| `node tests/smoke/check-duplicates.mjs --bundle /tmp/omo-bundle-fixture-s4n2-final-20261209T141603/bundle` | 0 | `1 skill(s), 1 rule(s), 0 duplicate(s)` |
| `node tests/smoke/check-secrets.mjs --bundle /tmp/omo-bundle-fixture-s4n2-final-20261209T141603/bundle` | 0 | `11 text file(s) scanned, 0 finding(s)` |
| `node tests/smoke/check-secrets.mjs --bundle install` | 0 | `6 text file(s) scanned, 0 finding(s)` |
| `node tests/smoke/check-secrets.mjs --bundle tests/smoke` | 0 | `13 text file(s) scanned, 0 finding(s)` |

### Final bundle checks

| Command | Exit | Key output |
| --- | --- | --- |
| `node tools/build-manifest.mjs` | 0 | `files: 105`, `install files: 41`, missing planned files 0, missing planned directories 0 |
| `node tests/smoke/check-json.mjs --bundle .` | 0 | `1/1 JSON files parsed` (`hooks/hooks.json` is optional and absent) |
| `node tests/smoke/check-structure.mjs --bundle .` | 0 | `2 pass, 0 warn, 0 error`; manifest parsed, 41 files; install entry points present |
| `node tests/smoke/check-links.mjs --bundle .` | 0 | `86 Markdown file(s), 0 broken link(s)` |
| `node tests/smoke/check-secrets.mjs --bundle .` | 0 | `106 text file(s) scanned, 0 finding(s)` |

### Latest final checks (content after `dcb671b`, before final manifest regeneration)

| Command | Exit | Key output |
| --- | --- | --- |
| `node tests/smoke/check-jsonc.mjs --bundle .` | 0 | `1/1 JSONC files parsed` |
| `node tests/smoke/check-tokens.mjs --bundle .` | 0 | `AGENTS.md token estimate: 1483` (budget 1000..2000) |
| `node tests/smoke/check-duplicates.mjs --bundle .` | 0 | `6 skill(s), 4 rule(s), 0 duplicate(s)` |
| `node tests/smoke/check-json.mjs --bundle .` | 0 | `1/1 JSON files parsed` |
| `node tests/smoke/check-links.mjs --bundle .` | 0 | `86 Markdown file(s), 0 broken link(s)` |
| `node tests/smoke/check-secrets.mjs --bundle .` | 0 | `106 text file(s) scanned, 0 finding(s)` |
| `node tests/smoke/check-structure.mjs --bundle .` | 0 | `2 pass, 0 warn, 0 error`; manifest parsed with 41 file(s) |

The static and final bundle tables record the 2026-12-09 S4/N2 run after the install targets for
`preferences/` and `workflows/` were added. The earlier rows at `760c02d` were replaced by that
run. `node tools/build-manifest.mjs` must still be rerun after the last content commit before
packaging.

## Round-trip

Command: `tests/smoke/test-install-roundtrip.sh`

| Step | Expected code | Actual code | Result |
| --- | --- | --- | --- |
| Missing `MANIFEST.json` in an empty bundle | 2 | 2 | clear `MANIFEST.json not found` message |
| Manifest with a source but no install target | 2 | 2 | clear `declares no project or global target` message |
| Project dry-run with `--with-hooks --with-memory-seed` | 0 | 0 | no `AGENTS.override.md`, `.omo/skills`, `.omo/preferences/sample-preference.md`, `.omo/workflows/sample-workflow.md`, `.omo/hooks.json`, `.omo/memory-seed` or receipt written |
| `check-conflicts` before install | 0 | 0 | reports `different` and `missing` lines |
| Project install with `--apply` | 0 | 0 | 9 files in receipt, every post hash matches, override written, original `AGENTS.md`, user preference and user workflow unchanged |
| `check-conflicts` after install | 0 | 0 | reports `same` lines |
| Second install with `--apply` | 0 | 0 | idempotent, receipt still has 9 files, output contains `SKIP` |
| Install with a conflicting rule | 1 | 1 | `CONFLICT`, `aborted before any write`, receipt hash unchanged |
| Project uninstall dry-run | 0 | 0 | `dry-run`, installed skill still present |
| Project uninstall | 0 | 0 | 9 bundle files removed, user rule, user preference and user workflow survive, original `AGENTS.md` survives, `.omo/skills` removed, uninstall report written |
| Reinstall, edit an installed rule, uninstall | 0 | 0 | `modified-since-install`, edited rule kept |
| Project2 install then rollback dry-run | 0 | 0 | `dry-run`, installed skill and preference and workflow still present |
| Project2 rollback | 0 | 0 | override and all installed files including preferences and workflows removed, original `AGENTS.md` unchanged, rollback report written |
| Project install without `--with-hooks` and `--with-memory-seed` | 0 | 0 | hook and seed absent, preferences and workflows present, `not-requested` reported |
| Global install without optional files or identity | 0 | 0 | skill, preference and workflow installed, hook and memory seed absent |
| Global install with no prior `AGENTS.md`, then uninstall | 0 | 0 | AGENTS file is created with the block, then removed because it becomes empty; preferences and workflows removed |
| Global install with `--with-hooks --with-memory-seed --memory-identity smoke-id` | 0 | 0 | 8 files in receipt, AGENTS block, skill, preference, workflow, hook, seed and config exist, rule without global target absent |
| Global uninstall | 0 | 0 | AGENTS file returns to `global user agents`, skill, preference, workflow, hook, seed and config removed |
| Global install, modify skill, rollback | 1 | 1 | `REFUSE`, AGENTS block untouched, no file restored |
| Restore skill content, rollback again | 0 | 0 | AGENTS returns to `rollback user agents`, created files removed, rollback report written |
| Global install with bundle v1, replace with bundle v2 | 0 | 0 | exactly one managed block, new content present |
| Uninstall after block replacement | 0 | 0 | original `block base` content restored |
| Project install with `.omo/skills` pointing outside as a symlink | 1 | 1 | `symbolic link` refusal, no `AGENTS.md`, no receipt written |

Final line of the suite:

```text
ROUNDTRIP PASSED
SMOKE PASSED
```

## Final-bundle install check

Command: `install/install.sh --mode project --root /var/folders/v4/2c25b0317cx9kjszdjm1f5yw0000gn/T/omo-bundle-s4n2-real.4mlmcP/project --with-memory-seed`
with `HOME=/var/folders/v4/2c25b0317cx9kjszdjm1f5yw0000gn/T/omo-bundle-s4n2-real.4mlmcP/home`.
The command ran against a clean temporary tree built from `git archive HEAD` plus this change.

| Step | Exit | Result |
| --- | --- | --- |
| Dry-run | 0 | 41 planned creates, nothing written |
| `--apply` | 0 | `Installed: 41 write(s), 1 skip(s), 0 conflict(s)`; receipt has 41 entries, all `create`; the skip is the existing project `AGENTS.md` moved to `AGENTS.override.md` |
| Uninstall `--apply` | 0 | 41 files removed, 0 receipt targets remain; user `AGENTS.md` and `.omo/omo.jsonc` unchanged |

A global install with `--with-memory-seed --memory-identity verify-id` wrote 38 files and skipped
the three rules without a global target. Uninstall removed all 38 receipt targets. The memory
seed landed under `~/.omo/memory/agents/verify-id/repo/notes/omo-bundle/` in a temporary git
repository, left `HEAD` unchanged and left `notes/` untracked and uncommitted.

## Final manifest

The manifest adds an install target for every content file under `skills/`, `rules/`, `hooks/`,
`memory/`, `config/`, `preferences/` and `workflows/`, plus `AGENTS.md`: 41 entries in total.
`hooks/hooks.json` remains an optional file and is not present, so no hook entry is declared.
The installer still accepts `install.files` (preferred) or top-level `files`, with
`targets.project` and `targets.global`, or the `project_target` and `global_target` aliases. It
never infers a target from a file name, and it fails with exit code 2 when a source has no
target. The smoke structure check fails when a content file under any of those roots is not
listed.

## What this proves

- The installer reads `MANIFEST.json` and refuses to run without it.
- Dry-run is the default and writes nothing to the project or `HOME`.
- A conflict is detected for the whole plan before any file is written.
- Project install, idempotent re-install, uninstall, modified-file preservation and rollback work
  in a temporary project.
- Global AGENTS uses a managed block, survives uninstall and rollback, and replacement keeps one
  block.
- Preferences and workflows install to `.omo/preferences/` and `.omo/workflows/` in a project,
  and to `~/.omo/agent/preferences/` and `~/.omo/agent/workflows/` globally. Uninstall removes
  the installed files and keeps user files in the same directories.
- Global memory seed is copied only with `--with-memory-seed` and `--memory-identity`; no import
  or commit is attempted. A temporary identity git repository kept the same `HEAD` and showed
  the seed files as untracked.
- A symlinked target parent is refused.
- Receipt hashes match every installed file after install and after re-install.
- The final manifest installs all 41 content entries into a temporary project and removes them
  cleanly on uninstall.

## Not verified here

- The final bundle structure and its install list were exercised in a temporary project, but
  the fixture round-trip itself still uses synthetic content.
- Desktop 5.1.84 loader acceptance of each target path is not proven by file placement. The
  capability matrix marks several loader rows as source-verified only or unverified.
- The confirmed user-home rules root is still open, so the fixture has no global rule target.
- Hook execution, hook trust and the desktop hook schema were not exercised.
- Memory seed indexing, `/memfs`, `/recompile` and reflection were not exercised.
- Windows is out of scope for these shell entry points.
