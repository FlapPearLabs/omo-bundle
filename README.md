# omo-bundle

A portable OmO Native engineering-experience bundle. It routes work by scale, calls native memory and existing skills, and adds only the orchestration, install and acceptance layers that are missing.

**Status of this snapshot:** `0.1.0` is still being assembled. Research, the install engine, the smoke tests, the evidence set and the manifest builder are present. The content files listed as planned in [Contents](#contents) are completed by other units. `README.md` and `MANIFEST.json` are updated again by the final packaging step. The current manifest is a valid inventory of the current tree, but it is not an installable release manifest because the content files are not here yet.

## What this is

`omo-bundle` is a set of Markdown rules, preferences, skills, workflows, memory seed notes and install tooling for OmO Native. It is designed for a new machine, a new project or a new agent session that should start with a small context and grow only when the task needs more.

The bundle does four things:

1. It asks for a task scale first: LIGHT, STANDARD or COMPLEX.
2. It routes the work to the native or Matt Pocock skill that already does the job.
3. It adds six thin skills that decide when to combine those primitives and what evidence closes the task.
4. It installs, verifies, updates and removes the bundle without touching the owner's global model configuration or live memory repository.

The design is evidence-backed. The compatibility matrix records 63 native capability rows, 25 rows with a real command and 42 verified commands in its appendix. Seven historical sessions were read through a read-only extractor and turned into lesson candidates. Native memory commands were exercised in isolated memory homes. None of those experiments modified the owner's global configuration, memory repository or session files.

## What this is not

This is not a second governance system. It does not replace `~/.agents/AGENTS.md`, the project `AGENTS.md`, the governance `RULES.md`, or the engineering contract. It references them and adds routing only.

This is not a replacement for the Matt Pocock skills, CodeGraph, native memory, reflection, dream, facts, recall, agreements, ULW, Goal, the task and team runtimes, the DAG runtime or the hooks engine. Those are already installed and governed. The bundle calls them.

This is not an auto-installer. Dry-run is the default. A global install needs the owner's approval. The installer never edits `~/.omo/omo.jsonc`, never changes the model table, never writes credentials, and never imports memory seed notes into a live identity on its own.

This is not a copy of existing skill bodies. It does not ship a graph database, a task database, a queue, a resident service, an external database, a second session index, or a second memory store.

This is not a source of project-specific facts. The installable content is written to be portable. Session analyses and project evidence stay in the repository as provenance, not as global rules.

This is not a promise that every capability in the matrix is verified. Capabilities marked `unsupported` or `unverified` are bounded in [Known limitations](#known-limitations), and the bundle does not claim them.

## Compatibility

| Runtime | Version | Role |
| --- | --- | --- |
| Desktop app bundle | `omo 5.1.84 / senpi 2026.11.23` | Authoritative for the live desktop session and every desktop path claim. |
| Standalone CLI | `omo 5.1.58 / senpi 2026.11.2-1` | Terminal CLI and the documentation source. Used for difference checks. |

The two builds are not interchangeable. A finding proven only against the standalone CLI carries `UNVERIFIED_FOR_DESKTOP`. The desktop app bundle no longer ships a `docs/` tree, so prose quoted from 5.1.58 documentation is documentation, not a 5.1.84 runtime fact.

Install modes:

- **Project mode** writes into a project root. It is the default and the recommended first install.
- **Global mode** writes into `~/.omo/agent` and the memory identity root. It is owner-only and needs explicit approval.

The installer reproduces the documented native paths. It does not prove that the desktop loader accepts every path. That is a separate acceptance step. The confirmed user-home rules root is still open, so a global rule target is omitted unless a target map declares one explicitly.

Requirements for the shell entry points:

- macOS or Linux with `bash`
- Node.js 18 or newer on `PATH`
- a bundle root that contains `MANIFEST.json`

Windows is out of scope for these shell entry points. The installer does not need `jq`, `rsync`, Python or any third-party package.

Model routing is local policy. The bundle does not pin a model name and does not treat one quota or one provider error as a permanent rule.

## Quick start

The commands below are the real commands from [install/README.md](install/README.md). The current tree is not a complete bundle. `MANIFEST.json` currently lists only the config and hook reference files that exist, plus the config snippet. The `AGENTS.md`, rules, skills and memory content is still missing, so the installer would produce a partial reference copy rather than a working bundle. Do not install this snapshot into a real project or a global agent directory. The final packaging step re-runs `node tools/build-manifest.mjs` after the content units land; run the install only after `missing_planned_files` is empty.

### 1. Preview a project install

```sh
install/install.sh --mode project --root /path/to/project
```

Dry-run is the default. It prints every target, conflict and planned action, and writes nothing. The optional hook file and memory seed are off by default. Add them only when you want them:

```sh
install/install.sh --mode project --root /path/to/project \
  --with-hooks --with-memory-seed --apply
```

### 2. Verify the project install

```sh
install/check-conflicts.sh --mode project --root /path/to/project
node -e "JSON.parse(require('fs').readFileSync('/path/to/project/.omo/omo-bundle-install.json','utf8'))"
```

`check-conflicts.sh` reports `same`, `different` or `missing` for every target. The receipt records every write with a pre-hash, post-hash and backup path.

### 3. Preview a global install

```sh
install/install.sh --mode global --with-memory-seed --memory-identity my-identity
```

Global mode is owner-only. Apply only after approval:

```sh
install/install.sh --mode global --with-memory-seed --memory-identity my-identity --apply
```

The global `AGENTS.md` is changed as a marked block between `<!-- omo-bundle:start -->` and `<!-- omo-bundle:end -->`. Text outside the block is preserved. The memory seed is copied into the identity's notes path only with `--with-memory-seed`; it is not imported or committed.

### 4. Uninstall

```sh
install/uninstall.sh --receipt /path/to/project/.omo/omo-bundle-install.json
install/uninstall.sh --receipt /path/to/project/.omo/omo-bundle-install.json --apply
```

Uninstall removes a target only when its hash still matches what the bundle wrote. A file changed after install is kept and reported as `modified-since-install`. Backups are restored only when the target was removed.

### 5. Roll back

```sh
install/rollback.sh --receipt /path/to/project/.omo/omo-bundle-install.json
install/rollback.sh --receipt /path/to/project/.omo/omo-bundle-install.json --apply
```

Rollback verifies every backup hash before writing. If a target was modified after install, it refuses before any write. The owner can inspect the files and re-run with `--force-restore`.

## Contents

The bundle is more than one kind of file. The table separates what is in this snapshot from what other units still deliver. A planned file is not a promise that this snapshot contains it.

| Path | What it is | Status |
| --- | --- | --- |
| `research/OMO-NATIVE-CAPABILITY-MATRIX.md` | Native capability matrix with runtime boundary, status, invocation, source and verification result. | Present |
| `research/NATIVE-COMMAND-EXPERIMENTS.md` | Isolated command experiments for memory commands, historical IDs and `auto_identity`. | Present |
| `research/notes/` | Four research notes: native memory, session reading, rules/skills/hooks, existing tools. | Present |
| `install/` | Manifest-driven install, uninstall, rollback and conflict check. | Present |
| `tests/smoke/` | Structure, JSON, link, token, duplicate and secret checks, plus the install round trip. | Present |
| `tools/session-extract.mjs`, `tools/session-skim.mjs` | Read-only session extraction and skimming tools. | Present |
| `tools/build-manifest.mjs` | Scans the tree, hashes every shipped file, reads the matrix and writes `MANIFEST.json`. | Present |
| `evidence/` | Session analyses, coverage tables, independent reviews, the session review resolutions, the matrix review and the matrix review resolution. | Present |
| `evidence/LESSON-REGISTRY.md`, `evidence/CONFLICT-RESOLUTION.md` | Combined lesson registry and conflict decisions. | Planned |
| `README.md`, `CHANGELOG.md`, `MANIFEST.json` | Entry documentation and generated inventory. | Present |
| `AGENTS.md` | Short overlay with principles, scale selection, skill routing, memory rules and stop conditions. | Planned |
| `rules/engineering-principles.md` | Delivery, scope and evidence rules. | Planned |
| `rules/quality-gates.md` | TDD, regression, review and SHA rules. | Planned |
| `rules/git-safety.md` | Worktree, destructive command and history rules. | Planned |
| `preferences/owner-preferences.md` | Long-term owner preferences with lesson sources. | Planned |
| `preferences/model-routing.md` | Model routing policy without hardcoded model names. | Planned |
| `skills/engineering-delivery/SKILL.md` | Requirement to verified delivery. | Planned |
| `skills/parallel-implementation/SKILL.md` | Dependency graph, waves, worktrees and integration. | Planned |
| `skills/review-repair-acceptance/SKILL.md` | Independent review, finding classification, TDD repair and frozen acceptance. | Planned |
| `skills/native-platform-validation/SKILL.md` | Real device and real platform evidence, fixture boundaries. | Planned |
| `skills/release-and-recovery/SKILL.md` | Candidate package, SHA, tags, archive, restore and cleanup. | Planned |
| `skills/engineering-retrospective/SKILL.md` | Session reading, reflection, lesson extraction and update proposals. | Planned |
| `workflows/delivery-loop.md` | End-to-end delivery sequence. | Present |
| `workflows/review-repair-loop.md` | Review, repair and re-review sequence. | Present |
| `workflows/session-retrospective.md` | Session to lesson to proposal sequence. | Present |
| `memory/memory-seed/` | Portable notes with YAML frontmatter and lesson sources. | Planned |
| `memory/agreements-proposal.md` | Owner approval list and exact agreement commands. | Planned |
| `config/omo.snippet.jsonc` | Reference config snippet. It is never merged into `omo.jsonc`. | Present |
| `config/README.md` | Merge rules and config precedence notes. | Present |
| `hooks/README.md` | Hook surface documentation. v0.1.0 ships no active hook by default. | Present |
| `hooks/hooks.json` | Optional active hook file. Not shipped by default. | Planned, optional |
| `tests/scenarios/` | Eight replay scenarios with a decision rubric. | Planned |

`MANIFEST.json` includes a `missing_planned_files` list and the builder prints the same list. That output is the fastest way to see which content units are still outstanding. The builder does not create placeholder files. A missing section stays missing until its unit writes it.

## How to use

### Scale selection

Pick the smallest mode that covers the risk. The mode controls process, not effort alone. A large but low-risk edit does not automatically become COMPLEX, and a small change to a shared contract does not automatically stay LIGHT.

| Mode | Trigger | Default flow |
| --- | --- | --- |
| LIGHT | One or a few files, low risk, no cross-module contract, quick rollback. | Direct edit, targeted test, self-check. No forced multi-model review, multiple worktrees or full regression. |
| STANDARD | A clear business feature or fix across a few files or modules, with regression risk. | Short spec or tickets, TDD, independent review, affected regression. |
| COMPLEX | Cross-module or cross-platform work, production systems, shared contracts, long-running runs, parallel agents. | ULW plan and execute, waves, independent worktrees, adversarial acceptance, integration gate. |

The judgment inputs are change scope, business risk, dependency complexity, platform count, real-device need and run duration. Do not classify by line count alone. If a higher risk tier already applies, the bundle selector does not override it.

### Skill routing

The six bundle skills are thin routers. Each one names the native or Matt skill it delegates to and what to do when that skill is unavailable. The table is the target contract; until the six `SKILL.md` files are present, call the named native or Matt skill directly.

| Situation | Load | It delegates to |
| --- | --- | --- |
| Requirement to spec, tickets, implementation, acceptance | `engineering-delivery` | Matt `to-spec`, `to-tickets`, `implement`, `tdd`; native `ulw-plan` and `ulw-execute` for COMPLEX; `review-work` at the end |
| Multiple modules, agents, waves or worktrees | `parallel-implementation` | `ulw-execute`, `git-master`, `task`, `task_output`, native Boulder and ledger |
| Independent review, repair, frozen acceptance, dual platform | `review-repair-acceptance` | `review-work`, `code-review`, `omo-native-gate-reviewer`, `tdd` |
| Real device, real platform, CI substitute, fixture boundary | `native-platform-validation` | `review-work`, `huashu-mac-use`, remote Windows access, `visual-qa` when visual |
| Candidate package, SHA, archive, restore, cleanup | `release-and-recovery` | `git-master`, `verified-evidence-archive`, native ULW state |
| Current or historical session lessons | `engineering-retrospective` | `coding-agent-sessions`, `/reflect --conversation`, `/dream --conversation`, `/memory`, `/agreements` |

Do not trigger a bundle skill for a one-line answer, a pure lookup, a mechanical edit with an existing command, or a task that a native or Matt skill already covers directly. Check the native skill list and the Matt inventory first. If a skill is missing, report `SKILL_UNAVAILABLE` and use the fallback. Do not copy a replacement body.

### Native memory and agreements

Use the native store, not a second one.

- Long-term owner preferences belong in native Agreements, and only after the owner approves the exact text.
- Reusable lessons belong in native memory notes or lessons with a source, scope and evidence strength.
- Project facts belong in project-scoped memory. They must not enter global rules.
- Transient model availability, quota state and one-off platform errors do not belong in long-term memory.
- `/reflect` with no argument reflects the current conversation. Historical sessions need `/reflect --conversation <ids>` and a journal under the bound identity. `/reflect --recent N` is not a historical selector.
- `/dream` has a real selector, but `dream.auto_select_max` defaults to 5. Use `--conversation <ids>` when you need explicit conversations.
- A successful end-to-end reflection or dream on a real historical session is still `UNVERIFIED`. The command path, request objects and receipts are verified; a real child run and a memory merge are not.
- `memory.auto_identity` defaults to `path`, so each worktree gets its own identity. `git` mode shares linked worktrees of one clone. Clones and submodules stay separate. This was verified in isolated experiments, not in a production identity.

The memory seed is a proposal, not an import. It uses Markdown with YAML frontmatter and source lesson IDs. Copy it into an isolated identity first. Do not overwrite an existing note with a different body. Do not add an agreement on the owner's behalf.

### How the parts fit

`AGENTS.md` is the entry point. It holds principles, the scale selector, skill routing, memory rules and stop conditions. It is deliberately short.

`rules/` holds hard constraints. `preferences/` holds defaults that the owner can override. `skills/` holds procedures with triggers, steps, acceptance and stop conditions. `workflows/` holds multi-step sequences. `memory/` holds proposed notes and agreements. `config/` holds a reference snippet. `install/` places the installable parts and records what it wrote.

`preferences/` and `workflows/` are bundle-resident reference files. The current installer does not copy them into a project or global agent directory. Read them from the bundle, or add explicit targets in a target map if you need them installed.

The bundle does not preload every skill body. Read the routed file when the task needs it. If a file is missing, say so and use the native path.

## What is reused

The bundle is an orchestration layer, not a second runtime. These are already installed, already governed or already tested:

- **CodeGraph** (CLI 1.0.1 and the `codegraph` MCP entry). Use it for call chains and impact when a repository is indexed. This repository is intentionally unindexed. Report `CODEGRAPH = UNAVAILABLE` when there is no index. Do not ship a graph database.
- **Matt Pocock core skills** (29 of the 60 enabled names match the Matt lock, including `grill-with-docs`, `to-spec`, `to-tickets`, `implement`, `tdd`, `code-review`, `diagnosing-bugs`, `resolving-merge-conflicts`, `wayfinder`, `handoff` and `setup-matt-pocock-skills`). Delegate by path. Do not copy skill bodies. Respect the local `handoff` split.
- **Native memory** (per-identity git repo, system projection, reflection, dream, facts, agreements, memory skills, `/memfs`, `/memory-repository`). Use the native store. The portable seed is the only new memory artifact.
- **Governance rules** (`~/.agents/AGENTS.md`, the engineering contract, governance `RULES.md` and `AGENTS.md`, project `AGENTS.md`). Index and reference them. Do not create a second rulebook or a third risk scale.
- **ULW stack** (`ulw-plan`, `ulw-execute`, `ulw-loop`, `mass-ulw`, Boulder v2, the JSONL ledger, the continuation hook and Goal). Call them for planning and execution. The selector chooses the tier; ULW owns the durable mechanics.
- **Task, team, DAG, wake and thread runtimes** (`task`, `task_send`, `task_output`, `task_cancel`, teams, `workflow`, the DAG SDK, `omo-wake`, `thread_*`). Use the native tools. Do not add a task database, a queue or a second DAG engine.
- **Hooks engine** (8 executable events and command-only handlers in hooks v1). Add a project hook only when a deterministic external command is the right tool. Do not build a hook framework.
- **Bundled skills** (27 desktop and 26 standalone). Probe by name and call them. A missing skill gets `SKILL_UNAVAILABLE`, not a copied replacement.
- **MCP services** (`codegraph`, `agentmemory`, `headroom`, `chrome-devtools`, `lsp`, plus the lazy `context7` and `grep_app`). Do not redeclare the same names. A user or project `mcp.json` entry wins.
- **Native session store** (desktop JSONL, agent store, task store, SQLite UI projection, memory transcript). Read files read-only. Do not copy raw session text into the repository or build a second session index.
- **The ultrawork notepad** is a temporary `mktemp` file, not a durable project store. Use `.omo/plans`, `.omo/boulder.json` and `.omo/ulw-execute/ledger.jsonl`.
- **Device Service** is already present. The bundle does not rebuild it.

No new resident service and no external database are introduced.

## What is new

The bundle is justified only by the thin layer that does not exist yet:

- **LIGHT, STANDARD, COMPLEX selector.** A single short entry point that maps task size to governance risk and to ULW plan or execute. It never overrides a higher risk tier.
- **Six thin orchestration skills.** `engineering-delivery`, `parallel-implementation`, `review-repair-acceptance`, `native-platform-validation`, `release-and-recovery`, `engineering-retrospective`. Each names the native or Matt skill it delegates to and the `SKILL_UNAVAILABLE` fallback.
- **Short `AGENTS.md` overlay.** Principles, routing, stop conditions and evidence rules only. The budget is 1,000 to 2,000 tokens. No duplicated team baseline.
- **Portable memory seed and agreements proposal.** Frontmatter, scope, source lesson IDs and a dry-run import path. Existing files are diffed and never overwritten. The current identity is discovered, not hardcoded.
- **Install, uninstall, rollback and conflict check.** Dry-run default, backup before modification, receipt with hashes, no destructive bulk delete.
- **Replay scenarios.** Eight proposed classes: skipped TDD, false PASS, scope creep, unreviewed merge, stale SHA, fixture-as-real, destructive git and missing handoff. Each has an input, a wrong move, a moderate correct move and a pass or fail judge.
- **Cross-runtime probe.** `MANIFEST.json` plus a name probe for available, missing and disabled skills. `SKILL_UNAVAILABLE` is a normal result, not a hard failure.
- **Evidence classification.** Fixture, real and production evidence are separate. A simulated fixture can never be labeled real evidence. A real platform run needs the real binary and the real call chain.
- **Bundle self-acceptance.** Smoke tests, a native load check, the 17 acceptance checks and an independent gate review. The reviewer is not the implementer.
- **Owner preferences and model routing policy.** Preferences and routing are expressed as risk tier and profile, not as permanent model IDs. Model availability is transient.
- **Release and recovery checklist.** Candidate SHA, protection tags, ZIP and SHA256, recovery refs and a restore step. Destructive git commands stay out of the default path.
- **Session evidence recipe.** Hash before and after, stream JSONL, pair tool calls by ID, link children through the task store, write only to a scratch directory.
- **Manifest builder.** A dependency-free Node script that scans the tree, refuses unclassified content, hashes every file, parses the matrix and writes the manifest.

In this snapshot, the research, install engine, smoke tests, evidence, session tools, manifest builder, config reference and three workflow references are present. The selector lives in the planned `AGENTS.md`; the six skills, the rules, the preferences, the memory seed, the agreements proposal and the replay scenarios are planned content. Do not describe a planned item as shipped.

## Verification

### What is verified in this snapshot

- `node tools/build-manifest.mjs` exits 0 and writes `MANIFEST.json`.
- `node -e "JSON.parse(require('fs').readFileSync('MANIFEST.json','utf8'))"` passes.
- Every file listed in `MANIFEST.json` has a SHA256.
- A deliberately unclassified file under `skills/` makes the builder fail before it writes.
- The install smoke suite recorded in [tests/smoke/RESULTS.md](tests/smoke/RESULTS.md) passed against a synthetic fixture: dry-run, install, idempotent re-install, conflict refusal, uninstall, modified-file preservation, rollback, global managed block, symlink refusal and receipt hashes.
- The capability matrix records 63 rows, 25 rows with a PASS command and 42 appendix commands. The independent review in [evidence/MATRIX-REVIEW.md](evidence/MATRIX-REVIEW.md) returned `CHANGES-REQUIRED`; the repair record in [research/MATRIX-REVIEW-RESOLUTION.md](research/MATRIX-REVIEW-RESOLUTION.md) reports 33 findings fixed, 7 downgraded and 0 deferred.

### What is not verified yet

- The final `AGENTS.md`, rules, preferences, six skills, memory seed and agreements proposal are not present. The config snippet and workflow references are present, but they are not a complete bundle. The final structure, link, token, duplicate and secret checks have not run on the complete content.
- Native loading of the final `AGENTS.md`, skills and rules has not run.
- The eight replay scenarios have not run.
- The 17-point acceptance matrix has not run.
- The candidate ZIP, SHA256 and release tag do not exist.
- Desktop 5.1.84 loader acceptance of every installed path is not proven by file placement.
- The six bundle skills have no behavior test yet.
- A successful end-to-end reflection or dream on a real historical session is not verified.
- Hooks have not been runtime-exercised.

### Commands to run at packaging time

Run these after the content units land and before any release claim:

```sh
node tools/build-manifest.mjs
node -e "JSON.parse(require('fs').readFileSync('MANIFEST.json','utf8'))"
node tests/smoke/check-structure.mjs --bundle . --install-root .
node tests/smoke/check-json.mjs --bundle .
node tests/smoke/check-links.mjs --bundle .
node tests/smoke/check-tokens.mjs --bundle . --min 1000 --max 2000
node tests/smoke/check-duplicates.mjs --bundle .
node tests/smoke/check-secrets.mjs --bundle .
tests/smoke/make-fixture.sh /tmp/omo-bundle-install-fixture
tests/smoke/run.sh
```

The smoke fixture is a test harness, not final bundle evidence. A fixture pass does not prove the final content, the native loader or real platform behavior.

One PASS covers one SHA. Record the exact commit SHA, the command, the exit code and the artifact path with every acceptance result. A missing check is `UNVERIFIED`, not a pass.

## Known limitations

### 1. This snapshot is not a release

The content files are incomplete. `MANIFEST.json` lists the current tree and `missing_planned_files`. Its `install.files` list contains only the config snippet and the config and hook reference READMEs, because those are the only content files that exist. The installer would accept that list and write a partial reference copy, not a working bundle. Do not install this snapshot into a real project or a global agent directory, and do not call it a release. Wait until `missing_planned_files` is empty and the final acceptance checks pass.

### 2. Matrix UNVERIFIED register

These items are deliberately not promoted to facts. They affect how the bundle may be used and described. The full register with sources and closing probes is in [research/OMO-NATIVE-CAPABILITY-MATRIX.md](research/OMO-NATIVE-CAPABILITY-MATRIX.md).

| ID | Unverified item | What it means for use |
| --- | --- | --- |
| U01 | End-to-end reflection over a real historical session | The command path and request are verified. A real child was launched in `reflection-run-156`: attempt 1 got HTTP 429 `insufficient_quota`, attempt 2 got HTTP 403 `permission_error`, and neither reached a model response. A successful child run and memory merge are not verified. Do not claim reflection works on historical sessions. |
| U02 | End-to-end dream over real historical sessions | The selector and receipt are verified. A real dream write is not. Do not claim dream consolidation. |
| U03 | E2EE memory sync state | The default switch is on, but device join state and stream membership were not checked. Do not assume devices are synced. |
| U04 | Headless UI capture for `/memory` and `/doctor` | The strings were captured with a stub UI. Do not depend on exact TUI text. |
| U05 | `/agreements` real-engine commit path | An isolated write committed cleanly. A durable identity's commit path was not exercised. Do not automate agreements. |
| U06 | Automatic dream timing | The 30 minute idle timer and shutdown launch were not run. Do not rely on automatic dream timing. |
| U07 | OpenCode v4 memory history | No v4 installation was verified. Do not use OpenCode docs as Native evidence. |
| U08 | Bare-repo identity in production | An isolated bare-repo probe produced the documented identity. A production bare layout was not repeated. |
| U09 | `/search` corpus coverage | The command scans the agent session store, not the memory repo. It is a scan, not an index or cache. Desktop `omo-sessions` coverage and `--include-hidden` behavior were not measured. |
| U10 | Session resume and import | 5.1.58 documents only `--session <file>`. The extra `--continue`, `--resume` and `--session-dir` flags and TUI `/import` are 5.1.84 help and source claims. No live model turn was started. Do not claim live resume. |
| U11 | Desktop IPC handlers | Channel names are source-confirmed. No UI click or test client exercised them. |
| U12 | SQLite projection under WAL | The projection was read with `immutable=1`, which ignores the WAL. Treat row counts as a snapshot. |
| U14 | Persisted task status and liveness | Persisted status may be stale; liveness is not proven by it. Use runtime status or the session holder to decide whether an agent is alive. |
| U15 | Hook runtime execution | No `hooks.json` was installed. The 8-event, command-only surface is source-verified, not run. Do not claim hooks fire. |
| U16 | Project-level hooks and settings | This workspace has no `.omo/hooks.json` or `.omo/settings.json`. Project path logic is source-derived. |
| U17 | Goal store live format | The store path was set but the file did not exist. Pause, resume and continuation caps were not exercised. |
| U18 | Exact skill collision order | First found wins is documented, but no duplicate-name probe was run. Probe by name. |
| U19 | 5.1.84 line-by-line source diff | The re-check covers decisive constants, not every module. Add a targeted 5.1.84 anchor for any behavior the bundle depends on. |
| U20 | 5.1.84 skill frontmatter validation | The parser was read. A malformed skill was not loaded in a live desktop session. |
| U21 | Project hook trust prompt UI | Trust storage and `/hooks trust` exist. The desktop flow was not exercised. Treat project hooks as deny-by-default. |
| U22 | `exclude_models` when every chain entry is excluded | The error path exists. The full fallback sequence was not run. Report the exact provider error; do not invent a model. |
| U23 | Saved DAG graph migration | A graph saved on 5.1.84 was not loaded after an upgrade. Test migration explicitly. |
| U24 | Desktop loading of user `extensions/*.ts` | Only file presence and a 5.1.58 reload log were observed. Do not depend on user extensions. |
| U25 | Behavior of all bundled and user skills | Counts and roots are verified. Individual skill behavior was not exercised. The probe checks loadability, not behavior. |
| U26 | `mass-ulw` versus `dag-library` behavior | Both exist on different runtimes. Their runtime difference was not exercised. Do not assume they are interchangeable. |
| U27 | CodeGraph index freshness versus HEAD | `codegraph status` shows counts, not the indexed commit. Sync or record the commit before using graph evidence. |
| U28 | Memory seed projection effect | No seed was imported into an identity and projected into a prompt. Treat projection as unverified. |
| U29 | `session-handoff` exclusion behavior | The exclusion exists. The negative load path was not separately tested. |
| U30 | Stability of user-extension hook events | Event names come from source scanning. Long-term behavior on 5.1.84 was not verified. Do not depend on them. |
| U31 | 5.1.58-only prose not re-proven on 5.1.84 | Some settings, skills, prompt template and compaction prose is 5.1.58 documentation. It carries `UNVERIFIED_FOR_DESKTOP`. |
| U32 | Absence of task records for two sessions | Two sessions have no task files. That means no records, not proof that no child was ever dispatched. |
| U33 | Whether `~/.claude/CLAUDE.md` is loaded by a second path | One live path is proven. A second loader path was not ruled out. Do not rely on one. |
| U34 | End-to-end 5.1.84 compaction and ULW/Goal re-injection | The compaction entry and re-injection code are source-verified. No real 5.1.84 compaction was run with a plan, Boulder, ledger or Goal active. |
| U35 | ULW Execute continuation and Goal continuation at runtime | The skill, Boulder, ledger and the 8/60 constants are source-verified. No hidden continuation or Goal pause/resume was exercised. |
| U36 | Facts debounce queue and recall/Kibitzer triggers at runtime | The facts debounce default 4, the startup rule and the recall sidecar are source-verified. The automatic pipeline and recall trigger were not run. |
| U37 | Nested AGENTS.md read-trigger and dynamic rules injection | The static global rules block is present. A read-triggered nested `AGENTS.md` and a globbed dynamic `.omo/rules/*.md` rule were not run. |

### 3. Verified limitations that are not UNVERIFIED

These are confirmed behaviors, not gaps in evidence. The bundle designs around them.

- `thread list` is capped at 202 rows in the observed 5.1.84 snapshot, with 181 dropped and no pagination. It is not a complete history index.
- `thread read` on a live thread returns the live host's current context view, not the full JSONL. One session showed 60 items in the view and 1,409 message records on disk.
- Six of the seven target historical sessions were not in the 202-row registry. The reliable full-read path is the raw `thread-<id>-*.jsonl` file.
- `/reflect --recent N` has no selector consumer in 5.1.84 or 5.1.58. Use `--conversation <ids>` for exact historical sessions.
- `/dream --recent N` is capped by `dream.auto_select_max`, default 5, even when `N` is larger. `--conversation` bypasses the cap.
- Hooks v1 executes only `type: "command"` handlers over 8 events. The other 22 known events and the `prompt`, `http`, `agent` and `mcp_tool` handler types are rejected.
- Native memory identity defaults to `path`, so each worktree gets a separate identity. `git` mode shares linked worktrees; clones and submodules stay separate.
- The native memory repository is a local git repository with no remote on this machine. A configured mirror is push-only. E2EE sync is a separate mechanism.
- The ultrawork notepad is a temporary `mktemp` file, not a durable project store.
- The 5.1.84 app bundle ships no `docs/`. Prose from 5.1.58 docs is documentation, not a 5.1.84 runtime fact.
- The bundled `coding-agent-sessions` finder parses Codex `thread_spawn` but not Senpi `spawnedBy`; its `parent_id` is null for these sessions. Parse `senpi-task/tasks/*.json` and `session.spawnedBy` directly.

### 4. Matrix review and resolution status

The independent review in [evidence/MATRIX-REVIEW.md](evidence/MATRIX-REVIEW.md) has the verdict `CHANGES-REQUIRED`. It found no invented command output, but it flagged several PASS citations that did not reproduce on the stated runtime, one appendix command and output mismatch, a wrong evidence citation for `/search`, a stale UNVERIFIED register, and four core runtime paths that the register did not cover.

The repair record in [research/MATRIX-REVIEW-RESOLUTION.md](research/MATRIX-REVIEW-RESOLUTION.md) maps every finding and reports 33 fixed, 7 downgraded and 0 deferred. The revised matrix now records 25 PASS rows, 42 appendix commands and 36 UNVERIFIED items. The original review stays in the repository as the finding record. This README uses the revised matrix and does not rely on a disputed row.

The two session evidence reviews also returned `CHANGES-REQUIRED`. Their repair records report 20 fixed, 17 downgraded and 2 deferred for round 1, and 28 fixed, 0 downgraded and 1 optional deferred item for round 2. The lesson registry is not present yet, so the findings have not been promoted into active rules.

### 5. Installer limits

- Desktop 5.1.84 loader acceptance of each target path is not proven by file placement. The installer reproduces the documented paths; it does not prove the loader accepts them.
- The global user-home rules root is unconfirmed. Global rules are skipped unless the manifest declares an explicit global target.
- Hooks are off by default. They are shipped only with `--with-hooks` and are never merged automatically.
- The memory seed is copied, not imported. `/memfs`, `/recompile` and hook trust remain explicit runtime steps.
- The installer writes files and receipts, not runtime state.
- Windows is out of scope for the shell entry points.

### 6. Platform and operational limits

- The shell entry points target macOS and Linux with `bash` and Node 18 or newer.
- The bundle does not switch production, change a live runtime, edit a schedule task or change a database.
- The bundle does not ship credentials, cookies, tokens, private keys or live provider adapters.
- Model routing remains a local policy. A quota error or a provider outage is reported, not hidden, and does not justify an unconfigured model.
- No ZIP, SHA256 or release tag exists in this snapshot.

### 7. Not tested at all yet

- The six bundle skills, the three workflows, the LIGHT/STANDARD/COMPLEX selector, the memory seed and the agreements proposal.
- The eight replay scenarios.
- The 17-point acceptance matrix.
- Native loading of the final content.
- A real platform run on the final content.
- An upgrade from one installed bundle version to another with real user changes present.

## Update and versioning

The current version is `0.1.0`. The changelog in [CHANGELOG.md](CHANGELOG.md) is the change record.

To compare an installed bundle with a new one:

1. Run `install/check-conflicts.sh` against the installed root. It reports `same`, `different` or `missing` for every target.
2. Read the install receipt and compare `post_sha256` with the new manifest's `sha256` for each source.
3. Do not overwrite a different file. Change the new bundle or resolve the difference by hand.
4. Re-run `node tools/build-manifest.mjs` after any content change. The manifest is regenerated from the tree, not hand-edited.
5. Install, uninstall and rollback through the receipt. Keep the backup set and the receipt after uninstall for inspection.

Protection tags and recovery refs, once created, are not moved. A release candidate is a fixed SHA plus a package plus a SHA256. The final packaging step produces those artifacts; this snapshot does not.

## License and provenance

No license file is present in this snapshot. Do not redistribute the bundle until the owner adds a license.

Provenance:

- The capability matrix and the four research notes record the native evidence and its version boundary.
- `research/NATIVE-COMMAND-EXPERIMENTS.md` records the isolated memory command and identity experiments.
- `evidence/sessions/` contains seven derived session analyses with locators, not raw transcripts.
- `evidence/SESSION-COVERAGE.md`, `evidence/SESSION-REVIEW.md` and `evidence/SESSION-REVIEW-2.md` record the read coverage and the independent evidence checks.
- `evidence/MATRIX-REVIEW.md` records the independent matrix review.
- `research/MATRIX-REVIEW-RESOLUTION.md` records the finding-by-finding repair and the 33 fixed, 7 downgraded, 0 deferred result.
- `tests/smoke/RESULTS.md` records the install smoke run.

The bundle does not ship raw session JSONL, credentials, cookies, tokens, private keys or live provider adapters. The installable content is written to exclude project-specific business facts. The evidence directory is provenance and research material; it is not installed. The research and experiments were read-only with respect to the owner's global configuration, live memory repository and session files.
