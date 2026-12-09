# Matrix Review Resolution

Status: repair record, 2026-12-09. Scope: `research/OMO-NATIVE-CAPABILITY-MATRIX.md` on branch `feat/omo-bundle-v0.1.0`.

Review source: `evidence/MATRIX-REVIEW.md`, final commits `0d47cdf` and `c0e169e`, verdict `CHANGES-REQUIRED`.

Matrix baseline: review read `217a979`; the worktree was at `c0e169e` when this repair started. The repair changed only the matrix and this resolution file. It did not edit the review, the four research notes, sessions, global config, the memory repository or governance files.

Workspace note: `git status --short` already showed modified `evidence/sessions/01a24ae2.md` and `evidence/sessions/01a253a6.md` before this repair. Those files were not touched and are not staged.

## 1. Result

| Status | Count |
| --- | --- |
| fixed | 33 |
| downgraded | 7 |
| deferred | 0 |

`downgraded` means the claim was narrowed, version-tagged or relabeled as a proposal, not that the underlying capability was removed. No correction was deferred: every item below was verified with a real command, a source read, or a later experiment record.

The matrix still carries runtime `UNVERIFIED` items U34-U37. Those are product evidence gaps, not deferred review corrections; they are registered in §9 with closing probes.

## 2. Finding mapping

| ID | Review finding | Locator | Status | New text and evidence |
| --- | --- | --- | --- | --- |
| F01 | `/search` cited B §3, which is not transcript-search evidence | N49 | fixed | Source is now `A §2.1-2.2 and §4.2; installed plugin/extensions/omo-memory-commands.js search handler; <agentDir>/sessions; V26`. Scope adds `does not cover Desktop omo-sessions under ~/.omo/desktop/userdata/omo-sessions`. Verification says `exact corpus coverage and --include-hidden behavior is UNVERIFIED`. B §3 is removed. |
| F02 | C02 repeated the wrong `/search` evidence | §6 C02 | fixed | The conflict now says A and the installed handler show the agent-store scan; `B §3 shows only that the CLI/eval surface has no session search and that the bundled finder does not cover Desktop omo-sessions; it is not evidence for /search`. The resolution adds `not Desktop omo-sessions`. |
| F03 | U09 described an index or cache | §9 U09 | fixed | Title is now `corpus coverage`; text says `it is a scan, not an index or cache` and lists Desktop `omo-sessions` coverage as unmeasured. |
| F04 | N14 presented standalone 5.1.58 `omo doctor` as a `both` PASS | N14 | downgraded | Source now cites 5.1.84 `omo-task.js` and the live task tool schema, with `V20 is standalone 5.1.58 only`. Verification is `source-verified only in 5.1.84 ... V20 PASS is standalone 5.1.58 only and is not a desktop PASS`. |
| F05 | N52 scope sentence was false for desktop | N52 | fixed | Runtime is `both (output differs)`. Scope splits standalone 5.1.58, desktop 5.1.84 and `/doctor`. Verification cites V20 for standalone, V41 for desktop and V26 for the `/doctor` handler; live `/doctor` UI stays UNVERIFIED. |
| F06 | V20 was not labeled as standalone-only | V20 | fixed | Evidence now says `standalone 5.1.58 only, not a desktop PASS`; key output records `PASS task categories: all 10 usable` and the 7 agent names in the OpenCode-edition INFO line. |
| F07 | Desktop `omo doctor` had no appendix entry | V41 (new) | fixed | New row: `"$OMO_BIN" doctor` exit 0; PASS plugin manifest, extension, LSP, agent-toolkit SDK, senpi CLI, brand, senpi version and desktop engine; `no category, agent or memory-identity lines`. |
| F08 | N46 implied both versions support four resume flags | N46 | downgraded | Runtime is `both (flags split)`. 5.1.58 is `--session <file>` only; 5.1.84 is `--session <path\|id>`, `--continue`, `--resume`, `--session-dir`. The three extra flags carry `UNVERIFIED_FOR_DESKTOP` on 5.1.58. |
| F09 | U10 repeated the four-flag claim | §9 U10 | fixed | Text now says 5.1.58 `omo --help` documents only `--session <file>`; the other flags and TUI `/import` are 5.1.84 help/source-verified. |
| F10 | N11 treated 5.1.58 default-value syntax as a 5.1.84 fact | N11 | downgraded | Runtime is `both (syntax split)`. 5.1.84 lists `$1`, `$@`, `$ARGUMENTS`, `${@:N}`; 5.1.58/docs lists `${1:-default}` and `${@:-default}` with `UNVERIFIED_FOR_DESKTOP`. Verification says the default-value syntax is absent from the 5.1.84 binary. |
| F11 | No appendix evidence for the prompt-syntax split | V42 (new) | fixed | New row records 5.1.84: 0 `${1:-`, 0 `${@:-`, 10 `$ARGUMENTS`; regex set includes `\$(\d+)`, `\$@`, `\$ARGUMENTS`, `\$\{@:(\d+)(?::(\d+))?\}`; 5.1.58: 7, 2, 10. The three `${1:-` matches under the 5.1.84 app `plugin/skills` are shell scripts, not the prompt-template engine. |
| F12 | N53 did not state the codegraph working directory | N53 | fixed | Invocation now uses `(cd <livescreen-v3> && codegraph status)` and `(cd <omo-bundle> && codegraph status)`. Scope says V15 counts are from `<livescreen-v3>` and `<omo-bundle>` is not initialized. |
| F13 | V15 command could not produce the quoted counts | V15 | fixed | Command is `(cd <livescreen-v3> && codegraph --version && codegraph status)`; key output includes `Project: /Users/songshiyao/projects/livescreen-v3` and `Index is up to date`. |
| F14 | V30 did not use `codegraph status` | V30 | fixed | Command is `(cd <omo-bundle> && codegraph status)`; exit 0; key output `Not initialized` and `Run "codegraph init" to initialize`. The row notes that exit 0 is not a failure signal for an uninitialized project. |
| F15 | N27 lacked an end-to-end compaction register item | N27 and §9 U34 | fixed | N27 keeps `UNVERIFIED_FOR_DESKTOP` for the exact layout and adds `end-to-end compaction plus ULW/Goal re-injection is UNVERIFIED (U34)`. U34 defines the real compaction probe. |
| F16 | U01 denied that any reflection child was launched | §9 U01 | fixed | Text now records production `reflection-run-156`: attempt 1 `commandcode/deepseek/deepseek-v4.1-flash` HTTP 429 `insufficient_quota`; attempt 2 `opencode-go/minimax-m3` HTTP 403 `permission_error`; neither reached a model response; a successful end-to-end reflection remains unverified. |
| F17 | U05 described only the `EBADF` failure | §9 U05 | fixed | Text now records the later isolated handler commit `57be98e` with a clean worktree, and keeps the durable identity commit path unverified. |
| F18 | V28 did not cite the later isolated commit | V28 | fixed | Row is labeled `[handler probe]`, records `57be98e` with a clean worktree, and says the durable identity path is still unverified. |
| F19 | U13 was a verified limitation, not an unverified item | §10 and §9 note | fixed | U13 is removed from §9 and moved to §10 as a verified limitation; the §9 note says IDs are stable and were not renumbered. The §10 bullet cites B §10.7 and §11.8. |
| F20 | U14 overstated B §11.10 | §9 U14 | downgraded | Title and text are now `Persisted task status and liveness` and `Persisted task status may be stale; liveness is not proven by it. B §11.10 does not establish that a record still said running after a confirmed process death.` |
| F21 | Missing UNVERIFIED item: end-to-end 5.1.84 compaction | §9 U34 | fixed | New item covers a real compaction with a plan, Boulder, ledger and Goal active, and checks summary, `firstKeptEntryId` and re-injection. |
| F22 | Missing UNVERIFIED item: ULW Execute/Goal continuation | §9 U35 | fixed | New item covers a real `.omo/plans` continuation and a Goal pause/resume, with the 8/60 caps. |
| F23 | Missing UNVERIFIED item: facts/recall triggers | §9 U36 | fixed | New item covers the facts debounce queue and the recall/Kibitzer sidecar at runtime. |
| F24 | Missing UNVERIFIED item: nested/dynamic rules injection | §9 U37 | fixed | New item covers a read-triggered nested `AGENTS.md` and a globbed dynamic `.omo/rules/*.md` rule. |
| F25 | Device Service was missing from the reuse boundary | §7 task row | fixed | Row is now `Task, team, DAG, wake, thread and Device Service runtimes`; citations add `D §4.1 and §8`; the use cell says `Use the native tools and Device Service`. |
| F26 | No-resident-service and no-external-DB rule was missing | §7 task row | fixed | Use cell now says `Do not add a task database, a queue, a second DAG engine, a new resident service or an external database (D §8)`. |
| F27 | LiveScreen facts and business data were missing from the boundary | §7 native memory and session store rows | fixed | Native memory adds `Do not package LiveScreen project facts (system/project.md, reference/projects/livescreen-*), credentials, business data or raw session text (D §5.4 item 4, D §8)`. Session store adds `LiveScreen business data`. |
| F28 | Wake citation did not point at D §4.1 | §7 task row | fixed | Citation now includes `D §4.1 and §8` for `omo-wake` and Device Service. |
| F29 | Eight replay classes were an unsourced synthesis | §8 replay row | downgraded | Row title is `Replay scenarios (proposed classes)`. Text says D §7.4 names eight historical-failure replay classes but does not define them, and the list is a synthesis proposal, not an A-D fact. Acceptance requires confirmation with the plan or owner. |
| F30 | Recovery refs were presented as sourced | §8 release row | downgraded | Text now says D §2.4 and §7.4 support ZIP, SHA256 and protection tags; `recovery refs are a proposal`; the minimum shape says `proposed recovery refs`. |
| F31 | Session evidence recipe was presented as a required deliverable | §8 session recipe row | downgraded | Row is `Session evidence recipe (proposed, optional)`; it cites `B §8.2` and says D §7.4 does not list it as required; acceptance keeps it optional until the owner or plan adds it. |
| F32 | Portable seed row omitted the LiveScreen exclusion | §8 seed row | fixed | Minimum shape adds `LiveScreen-specific facts (system/project.md, reference/projects/livescreen-*) and business data stay out of the general seed (D §5.4 item 4, D §8)`. Acceptance checks their absence. |
| F33 | V17 was not labeled as a snapshot | V17 | fixed | Key output starts `Pre-matrix snapshot`; evidence says it was taken at matrix-writing time before the later evidence commits and that current HEAD is `c0e169e`. |
| F34 | V18 was not labeled as a snapshot | V18 | fixed | Key output records 55 at the pre-matrix snapshot, 64 at review time and 70 then 71 at the 2026-12-09 repair-run re-checks; evidence says the store grows. |
| F35 | V34 was a method description, not a command | V34 | fixed | Replaced with the exact read-only `sqlite3` URI command and the three counts: B snapshot 39/2,955/29; review time 39/3,011/29; repair-run re-checks 39/3,027/29 and 39/3,031/29. |
| F36 | V35 was a method description, not a command | V35 | fixed | Replaced with the exact `python3 -c` command; output `41 60 29`. |
| F37 | V24, V27 and V28 looked like shell commands | V24, V27, V28 | fixed | Each command cell is prefixed `[handler probe]`, and the appendix preamble defines it as an installed-handler probe with a stub UI, not a shell CLI. |
| F38 | V10, V21, V29 and V36 used undefined placeholders | Appendix preamble | fixed | The preamble defines `<desktop>`, `<5.1.58>`, `<thread-01a24705...jsonl>` and `<fresh>`, so the four rows are executable substitutions rather than undefined names. |
| F39 | Summary counts no longer matched the corrected rows | §3 summary | fixed | PASS is 25, source-verified only is 31, UNVERIFIED register is 36, appendix commands is 42. A revision note states N14 moved, U13 moved, U34-U37 were added and V41-V42 were added. |
| F40 | The source map did not include the later experiment record | §11 and method limits | fixed | Added an Experiments row for `research/NATIVE-COMMAND-EXPERIMENTS.md` (`73bbfe9`) and changed the method limit to say the matrix synthesizes A-D plus that record. |

## 3. Verification commands and results

All commands were run on 2026-12-09 in the repair worktree or against the installed app bundle. No output below is inferred.

| Check | Command | Exit | Result |
| --- | --- | --- | --- |
| Desktop version | `"$OMO_BIN" --version` | 0 | `omo 5.1.84 (engine: senpi 2026.11.23) [account-adopt=omo-account-v1]` |
| Standalone version | `~/.local/bin/omo --version` | 0 | `omo 5.1.58 (engine: senpi 2026.11.2-1; scheme nodef)` |
| CodeGraph in LiveScreen | `cd /Users/songshiyao/projects/livescreen-v3 && codegraph --version && codegraph status` | 0 | `1.0.1`; `Project: /Users/songshiyao/projects/livescreen-v3`; 113 files, 5,219 nodes, 25,423 edges; `Index is up to date` |
| CodeGraph in omo-bundle | `cd /Users/songshiyao/projects/omo-bundle-wt/omo-bundle && codegraph status` | 0 | `Project: /Users/songshiyao/projects/omo-bundle-wt/omo-bundle`; `Not initialized`; `Run "codegraph init" to initialize` |
| Standalone doctor | `~/.local/bin/omo doctor` | 0 | `PASS` plugin, extension and LSP; `PASS task categories: all 10 usable`; 7 agent names in the OpenCode-edition INFO line; `INFO memory identities: 130 durable, 33 transient` |
| Desktop doctor | `"$OMO_BIN" doctor` | 0 | `PASS` plugin manifest, extension, LSP, agent-toolkit SDK, senpi CLI, brand, senpi version and desktop engine; no category, agent or memory-identity lines |
| Task store count | `ls -1 ~/.omo/agent/projects/livescreen-v3-1117cfae3b4d/senpi-task/tasks/*.json \| wc -l` | 0 | 71 at the later repair-run re-check (70 at the first read); V18 labels 55 as the pre-matrix snapshot and 64 as the review-time count |
| SQLite snapshot | `sqlite3 "file:$HOME/.omo/desktop/userdata/state.sqlite?mode=ro&immutable=1" "PRAGMA query_only=ON; SELECT ..."` | 0 | `projection_threads` 39; `projection_thread_messages` 3,031 at the later re-check (3,027 at the first read); `projection_thread_sessions` 29 |
| Skill lock | `python3 -c '... .skill-lock.json ...'` | 0 | `41 60 29`: 41 Matt entries, 60 enabled symlinks, 29 same-name matches |
| Prompt syntax | Python `Path.read_bytes().count()` over both binaries | 0 | 5.1.84: 0 `${1:-`, 0 `${@:-`, 10 `$ARGUMENTS`, regex set includes `${@:N}`; 5.1.58: 7, 2, 10 |
| `/search` handler | `grep` on `plugin/extensions/omo-memory-commands.js` | 0 | `registerCommand("search", ...)`; `sessionsDir?.()` or `agentDir/sessions`; empty result `No matches`; no memory-repo path in the handler |
| Em/en dash check | Python count over the matrix | 0 | em 0, en 0 |
| Row check | Python table parse | 0 | 63 capability rows, 36 UNVERIFIED rows (U13 gap explained), 42 appendix rows |

## 4. Assumptions and remaining gaps

- The review's `V20` output was re-read from the standalone binary; the `7 agents` claim is satisfied by the OpenCode-edition INFO line that enumerates the seven native agent names, not by a dedicated `PASS agents` line.
- The desktop `omo doctor` exit 0 is recorded as a PASS for the command itself, not for category, agent or memory-identity checks. N52 says those lines are absent.
- The 5.1.84 `${@:N}` presence is proven by the binary regex `\$\{@:(\d+)(?::(\d+))?\}`, not by a live template substitution. The live prompt-template behavior remains source-verified only.
- V34 counts are snapshots read with `immutable=1`, which ignores WAL. The B, review-time and repair-run counts differ; all three are labeled.
- Runtime paths U34-U37 remain unverified until a live isolated run is performed. That is a registered evidence gap, not a review correction left undone.
