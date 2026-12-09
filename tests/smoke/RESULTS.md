# Smoke results: install, uninstall, rollback

- Date (UTC): 2026-12-09T04:50:34Z
- Host: Darwin arm64, macOS
- Shell: GNU bash 3.2.57
- Node: v26.10.0
- Fixture bundle: `/tmp/omo-bundle-install-fixture/bundle`
- Fixture created by: `tests/smoke/make-fixture.sh /tmp/omo-bundle-install-fixture`
- Suite command: `tests/smoke/run.sh`
- Result: `SMOKE PASSED`, every step exited 0

The repository does not contain the final `AGENTS.md`, rules, skills, memory seed or
`MANIFEST.json` yet. The suite therefore ran against a synthetic fixture bundle under `/tmp`,
never against final bundle content. The installer's missing manifest behavior was tested
separately and exited 2 with `MANIFEST.json not found`.

The round-trip used a temporary `HOME` and a temporary project under

```text
/var/folders/v4/2c25b0317cx9kjszdjm1f5yw0000gn/T/omo-bundle-smoke.zidatE
```

That directory is left for inspection. No test wrote to `~/.omo`, `~/.agents`, the existing
memory repository, `livescreen-v3` or `agent-engineering-governance`.

## Static checks

| Command | Exit | Key output |
| --- | --- | --- |
| `bash -n` on the four install scripts and three smoke scripts | 0 each | no syntax errors |
| `node --check` on `install/lib/bundle-install.mjs` and six smoke `.mjs` files | 0 each | no syntax errors |
| `node tests/smoke/check-structure.mjs --bundle /tmp/omo-bundle-install-fixture/bundle --install-root .` | 0 | `2 pass, 0 warn, 0 error`; manifest parsed, 7 files; install entry points present |
| `node tests/smoke/check-json.mjs --bundle /tmp/omo-bundle-install-fixture/bundle` | 0 | `2/2 JSON files parsed` |
| `node tests/smoke/check-links.mjs --bundle /tmp/omo-bundle-install-fixture/bundle` | 0 | `6 Markdown file(s), 0 broken link(s)` |
| `node tests/smoke/check-links.mjs --bundle install` | 0 | `1 Markdown file(s), 0 broken link(s)` |
| `node tests/smoke/check-tokens.mjs --bundle /tmp/omo-bundle-install-fixture/bundle --min 0 --max 2000` | 0 | `AGENTS.md token estimate: 41` (fixture; final AGENTS.md will use the default 1000..2000 budget) |
| `node tests/smoke/check-duplicates.mjs --bundle /tmp/omo-bundle-install-fixture/bundle` | 0 | `1 skill(s), 1 rule(s), 0 duplicate(s)` |
| `node tests/smoke/check-secrets.mjs --bundle /tmp/omo-bundle-install-fixture/bundle` | 0 | `9 text file(s) scanned, 0 finding(s)` |
| `node tests/smoke/check-secrets.mjs --bundle install` | 0 | `6 text file(s) scanned, 0 finding(s)` |
| `node tests/smoke/check-secrets.mjs --bundle tests/smoke` | 0 | `10 text file(s) scanned, 0 finding(s)` |

## Round-trip

Command: `tests/smoke/test-install-roundtrip.sh`

| Step | Expected code | Actual code | Result |
| --- | --- | --- | --- |
| Missing `MANIFEST.json` in an empty bundle | 2 | 2 | clear `MANIFEST.json not found` message |
| Manifest with a source but no install target | 2 | 2 | clear `declares no project or global target` message |
| Project dry-run with `--with-hooks --with-memory-seed` | 0 | 0 | no `AGENTS.override.md`, `.omo/skills`, `.omo/hooks.json`, `.omo/memory-seed` or receipt written |
| `check-conflicts` before install | 0 | 0 | reports `different` and `missing` lines |
| Project install with `--apply` | 0 | 0 | 7 files in receipt, every post hash matches, override written, original `AGENTS.md` unchanged |
| `check-conflicts` after install | 0 | 0 | reports `same` lines |
| Second install with `--apply` | 0 | 0 | idempotent, receipt still has 7 files, output contains `SKIP` |
| Install with a conflicting rule | 1 | 1 | `CONFLICT`, `aborted before any write`, receipt hash unchanged |
| Project uninstall dry-run | 0 | 0 | `dry-run`, installed skill still present |
| Project uninstall | 0 | 0 | 7 bundle files removed, user rule survives, original `AGENTS.md` survives, `.omo/skills` removed, uninstall report written |
| Reinstall, edit an installed rule, uninstall | 0 | 0 | `modified-since-install`, edited rule kept |
| Project2 install then rollback dry-run | 0 | 0 | `dry-run`, installed skill still present |
| Project2 rollback | 0 | 0 | override and all installed files removed, original `AGENTS.md` unchanged, rollback report written |
| Project install without `--with-hooks` and `--with-memory-seed` | 0 | 0 | hook and seed absent, `not-requested` reported |
| Global install without optional files or identity | 0 | 0 | skill installed, hook and memory seed absent |
| Global install with no prior `AGENTS.md`, then uninstall | 0 | 0 | AGENTS file is created with the block, then removed because it becomes empty |
| Global install with `--with-hooks --with-memory-seed --memory-identity smoke-id` | 0 | 0 | 6 files in receipt, AGENTS block, skill, hook, seed and config exist, rule without global target absent |
| Global uninstall | 0 | 0 | AGENTS file returns to `global user agents`, skill, hook, seed and config removed |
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

## Gap for integration

The final `MANIFEST.json` is another unit of work. It must add an install target for every
content file under `skills/`, `rules/`, `hooks/`, `memory/` and `config/`, plus `AGENTS.md`.
The installer accepts `install.files` (preferred) or top-level `files`, with `targets.project`
and `targets.global`, or the `project_target` and `global_target` aliases. It will not infer a
target from a file name, and it fails with exit code 2 when a source has no target. The smoke
structure check now fails when a content file is not listed.

## What this proves

- The installer reads `MANIFEST.json` and refuses to run without it.
- Dry-run is the default and writes nothing to the project or `HOME`.
- A conflict is detected for the whole plan before any file is written.
- Project install, idempotent re-install, uninstall, modified-file preservation and rollback work
  in a temporary project.
- Global AGENTS uses a managed block, survives uninstall and rollback, and replacement keeps one
  block.
- Global memory seed is copied only with `--with-memory-seed` and `--memory-identity`; no import
  or commit is attempted.
- A symlinked target parent is refused.
- Receipt hashes match every installed file after install and after re-install.

## Not verified here

- The final `MANIFEST.json`, `AGENTS.md`, rules, skills, preferences and memory seed do not exist
  yet. Their structure and content are other units of work.
- Desktop 5.1.84 loader acceptance of each target path is not proven by file placement. The
  capability matrix marks several loader rows as source-verified only or unverified.
- The confirmed user-home rules root is still open, so the fixture has no global rule target.
- Hook execution, hook trust and the desktop hook schema were not exercised.
- Memory seed indexing, `/memfs`, `/recompile` and reflection were not exercised.
- Windows is out of scope for these shell entry points.
