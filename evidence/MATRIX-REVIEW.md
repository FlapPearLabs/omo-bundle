# OmO Native Capability Matrix: Independent Review

Status: independent review, 2026-12-09. Reviewer did not write the matrix.
Scope: `research/OMO-NATIVE-CAPABILITY-MATRIX.md` (matrix), `research/notes/A-native-memory.md`, `B-session-read.md`, `C-rules-skills-hooks.md`, `D-existing-tools.md`, and the installed files those notes cite.
Baseline: branch `feat/omo-bundle-v0.1.0`. Matrix commit `217a979`; notes baseline `2624705`. HEAD advanced during the review (`1889cfd` → `47e2451`); all live counts below are review-time snapshots.

Only this file and `/tmp/omo-bundle-matrix-review/` were written. The matrix, notes, sessions, global config, memory repository and governance files were not modified. No secrets are reproduced here.

## 1. Method

- Read the full matrix (314 lines) and all four notes (A 1,076 lines, B 1,022, C 1,637, D 753).
- Re-ran the safe, read-only commands in the appendix: version checks, `thread list`/`thread read`, skill and memory-file counts, `settings.json`/`omo.jsonc` reads, `codegraph status`, `omo doctor`, `thread --help`, the bundled session finder, the boulder/ledger read, and the SQLite projection read.
- For source-only rows, checked the installed 5.1.84 app bundle: exact strings, arrays and constants in `$OMO_BIN`, `plugin/extensions/omo.js` and `plugin/extensions/omo-memory-commands.js`.
- Used `research/NATIVE-COMMAND-EXPERIMENTS.md` (commit `73bbfe9`, written after the matrix) as later real-file evidence for the `/agreements` and reflection claims. This is not one of the four notes, but it is a same-workspace experiment record and it changes two UNVERIFIED items.
- Sampled 18 rows across native, config, skill, hook, unsupported and unverified. A pass requires the source, the runtime/version and the verification result to line up; a plausible statement alone is not enough.

## 2. Sampled rows

| Row / capability | Source checked | Expected vs actual | Verdict | Correction |
| --- | --- | --- | --- | --- |
| N01 runtime boundary | `$OMO_BIN --version`; `~/.local/bin/omo --version` | Matrix: desktop `5.1.84 / senpi 2026.11.23`, standalone `5.1.58 / senpi 2026.11.2-1`. Actual: both exact, exit 0; `OMO_BIN` points at `/Applications/OmO.app/.../omo`. | confirmed | None. |
| N41 native session list | `$OMO_BIN thread list --all-scope --json`; `~/.local/bin/omo thread list --all-scope --json` | Matrix: 202 rows, 2 live, 200 resumable, `inactive_truncated: true`, `inactive_dropped: 181`; 5.1.58 lists live only. Actual: exact (202; 2/200; drop 181; standalone 2 live). Review also saw `listing: incomplete` and `unanswered_endpoints: 4`; neither contradicts the row. | confirmed | Add `listing: incomplete` if the row is meant to describe the registry limit completely. |
| N10 memory skills | `find ~/.omo/memory/agents/livescreen-v3-1117cfae/repo/skills -mindepth 2 -maxdepth 2 -name SKILL.md`; live `<skill_roots>` | Matrix: 9 skills; root `~/.omo/memory/agents/<identity>/repo/skills`; user scope. Actual: 9 SKILL.md files; this session's skill roots include that path as `r5`. | confirmed | None. |
| N15 model profiles and fallback | `~/.omo/omo.jsonc` keys; `PI_PROVIDER`/`PI_MODEL`; task records | Matrix: `model_profiles`, `model_profile`, `models`, `fallback_models`, `exclude_models`, `profiles.<name>`; task records expose `requested_model`, `fallback_models`, `resolved_model`, `effective_model`. Actual: all keys present; live env `opencode-go/deepseek-v4.1-flash`; 63 task files, those fields present (fallback in 29, effective in 62). | confirmed | None. Counts are snapshots. |
| N57 `~/.agents/skills` discovery | `find ~/.omo/agent/skills -maxdepth 1 -type l` (counted with `wc -l`); `settings.json`; skill list | Matrix: 60 symlinks, 59 effective, `~/.agents/skills/**` excluded, `session-handoff` excluded. Actual: 60 symlinks; settings contains both negated globs; `session-handoff` is absent from the live skill list. | confirmed | None. |
| N21 ULW Plan | `plugin/skills/ulw-plan/SKILL.md` | Matrix: shipped skill; planning only; writes `.omo/plans/<slug>.md`; explicit request. Actual: file exists (20,063 B), frontmatter `name: ulw-plan`, planning description and plan artifact instruction. | confirmed | None. |
| N22 ULW Execute and continuation | `plugin/skills/ulw-execute/SKILL.md`; `plugin/extensions/omo.js`; `.omo/boulder.json`; `.omo/ulw-execute/ledger.jsonl` | Matrix: shipped skill; Boulder + ledger; hidden continuation; 8 consecutive cap. Actual: skill exists (28,927 B); `omo-senpi-ulw-execute-continuation` present once; `consecutiveContinuations>=8`; boulder schema 2/status `complete`; ledger first event `run-start`. | confirmed | Runtime execution of the continuation was not exercised; see UNVERIFIED audit. |
| N18 hooks: 8 events, command-only | 5.1.84 binary arrays and parser string | Matrix: 8 executable events, 22 known unsupported, only `type: "command"`. Actual: `mgr` has exactly the 8 names; `hgr` has exactly 22; the parser emits `Only type: "command" hook handlers are executable in builtin hooks v1.` three times. | confirmed | None. |
| N19 hook sources and trust | Installed 5.1.84 binary; filesystem | Matrix: global/project `hooks.json` and `hooks/*.json`; `/hooks trust`; project hooks execute after trust; trust state under agent dir. Actual: `globalHooksPath`/`projectHooksPath` present; `/hooks trust` handler code exists; no `~/.omo/agent/hooks.json`, no `~/.omo/agent/hooks`, no project `.omo` in this workspace. | confirmed | Source-only is correct; the trust UI remains unexercised. |
| N43 no native session search | `$OMO_BIN thread --help`; bundled `coding-agent-sessions` finder; eval tool list | Matrix: no `thread search`, no `session_search`, no `omo search`; finder returns count 0 for Desktop sessions. Actual: `thread --help` is only `list`, `send`, `read`, `close`; finder on `01a24705` returns `{"count":0,"results":[]}`, exit 0; no `session_search` in the eval tool list. The top-level `omo search` absence rests on B §3; I did not re-run `$OMO_BIN --help` because it is killed (exit 137). | confirmed | None for the negative claim. Keep the N49 scope distinction below. |
| N60 desktop loading of `~/.omo/agent/extensions/*.ts` | Four files; `session.log`; `config-reload.log` | Matrix: UNVERIFIED; only file presence and 5.1.58 reload evidence. Actual: `agentmemory.ts`, `antigravity.ts`, `opencode-go.ts`, `zz-payload-capture.ts` exist; no `session.log` line for `agentmemory.ts`/`zz-payload-capture.ts`; `config-reload.log` only shows a 5.1.58-era `opencode-go.ts` reload. | confirmed | UNVERIFIED is the correct label. Do not build a dependency on these files. |
| N49 `/search` is transcript search | `plugin/extensions/omo-memory-commands.js` `/search` handler; A §2.2/§4.2; V26; B §3 | Matrix conclusion: `/search` ranks past Senpi session transcripts, not memory. Actual conclusion: confirmed. The handler resolves `sessionsDir` from `agentDir/sessions` and calls `Fd(new Vd({sessionsDir:a}),...)`, which lists conversations and ranks messages. It does not touch the memory repo. But the matrix cites B §3 as support; B §3 says the CLI/eval surface has no session search and never describes `/search`. The row also does not say that `/search` covers the agent store, not Desktop `omo-sessions`. | needs-fix | Cite the handler and `<agentDir>/sessions` as the decisive source. Remove B §3 from the transcript-search evidence line (B §3 supports only N43). State explicitly: `/search` does not search Desktop `omo-sessions` and does not search the memory repo. Reword U09 from "index/cache" to corpus coverage; the handler is a scan, not an index. |
| N14 agents/categories PASS | C §7.1-7.3; `omo doctor` V20; `omo.schema.json`; live task schema | Matrix: 7 builtin agents, 10 builtin categories; PASS (V20: `omo doctor` exit 0 lists 10 usable categories and 7 agents); runtime `both`. Actual: V20 is explicitly `~/.local/bin/omo doctor` (standalone 5.1.58) and does list them. Desktop `$OMO_BIN doctor` exits 0 but prints only plugin/manifest/LSP/agent-toolkit/desktop-engine lines; it prints no category or agent list. The capability itself is 5.1.84-source-verified in `omo-task.js`, but the PASS citation is not. | needs-fix | Keep the capability; change the verification line to "source-verified in 5.1.84 `omo-task.js`; V20 PASS is standalone 5.1.58 only" or cite the live 5.1.84 task tool schema. Do not present V20 as a desktop PASS. |
| N52 `omo doctor` and `/doctor` | `~/.local/bin/omo doctor`; `$OMO_BIN doctor`; A §2.1/§14.4; V20 | Matrix: PASS V20 exit 0, 10 categories, 7 agents; scope says CLI checks plugin, extensions, LSP, categories and agents; `/doctor` live UI UNVERIFIED; runtime `both`. Actual: standalone V20 exact (plus `INFO memory identities: 130 durable, 33 transient` and `PASS task categories`). Desktop `$OMO_BIN doctor` exits 0 but has no category/agent/memory-identity lines. | needs-fix | Split the row: standalone `omo doctor` = V20; desktop `omo doctor` = exit 0 but different output; `/doctor` = session command, live UI UNVERIFIED. The current scope sentence is false for desktop. |
| N46 session resume/import | 5.1.58 `omo --help`; B §5.1/§11.4; 5.1.84 help recorded by B | Matrix: `--session <path-or-id>`, `--continue`, `--resume`, `--session-dir`; runtime `both`; help/source only. Actual: 5.1.84 help (recorded by B) has all four; 5.1.58 `omo --help` only lists `--session <file>`. `--continue`, `--resume` and `--session-dir` are not confirmed for 5.1.58. | needs-fix | Set the 5.1.58 part to `--session <file>` only, or split the runtime column. Do not imply both versions support the four flags. |
| N53 CodeGraph wiring (appendix V15) | `codegraph --version`; `codegraph status` in omo-bundle and livescreen-v3; V15/V19/V30 | Matrix: PASS V15 = 1.0.1, 113 files, 5,219 nodes, 25,423 edges; V30 = omo-bundle not initialized. Actual: `codegraph --version` = 1.0.1; `codegraph status` in omo-bundle prints `Not initialized`; the 113/5,219/25,423 numbers come from `livescreen-v3`, not omo-bundle. The appendix command `codegraph --version; codegraph status` has no repo path, so it cannot produce the quoted output as written. | needs-fix | Change V15 to `(cd <livescreen-v3> && codegraph status)` or `codegraph status <livescreen-v3>`. Keep V30 for omo-bundle. Add the working directory to every `codegraph status` row. |
| N11 prompt-template arguments | 5.1.84 and 5.1.58 binaries; C §6.1 | Matrix: `$1`, `$@`, `${1:-default}`; runtime `both`. Actual: 5.1.84 contains `$1`, `$@`, `$ARGUMENTS`, `${@:N}` but **0** occurrences of `${1:-` and `${@:-`; 5.1.58 contains 7 and 2 respectively. The default-value syntax is a 5.1.58/docs fact, not a 5.1.84 fact. | needs-fix | Split the syntax by runtime or tag the `${1:-default}`/`${@:-default}` part `UNVERIFIED_FOR_DESKTOP`. The `$1`/`$@`/`$ARGUMENTS`/`${@:N}` forms are present in 5.1.84. |
| N27 compaction/recovery | C §11; docs 5.1.58; 5.1.84 re-injection code; V32 | Matrix: both; source-only; `UNVERIFIED_FOR_DESKTOP` for exact transcript layout; 5.1.84 re-injection code checked. Actual: the tag is present and correctly scoped to the exact layout. The register has no end-to-end compaction/ULW-recovery item, so the row's runtime claim is more confident than the evidence. | confirmed | Keep the tag; add an explicit UNVERIFIED item for an end-to-end 5.1.84 compaction plus ULW/Goal re-injection. |

## 3. Appendix audit (40 entries)

The appendix has 40 rows, V1 to V40, each with an `Exit` value. I re-ran or re-read the safe rows and found no fabricated command output. The following are the exceptions.

### 3.1 Command/output mismatch

- **V15** is the one clear mismatch. The row says `codegraph --version; codegraph status`, exit 0, key output 113 files / 5,219 nodes / 25,423 edges. In the matrix worktree (`omo-bundle`), `codegraph status` prints `⚠ Not initialized`; the quoted numbers are the `livescreen-v3` index. The command needs a `cd` or a path argument (`codegraph status [path]` is supported by its own `--help`). This also weakens the N53 sentence "omo-bundle worktree is intentionally unindexed (V15, V30)": only V30 shows that; V15 shows a different repo indexed.

### 3.2 Snapshot drift (not fabrication)

- **V17** says HEAD `26247058947eac835e98670ced1ac0252011726d` and empty status. That was true at matrix-writing time (2624705 is the note commit and an ancestor of the matrix commit), but current HEAD is `47e2451` and the worktree has other evidence commits. The row should be labeled "pre-matrix snapshot" with a time.
- **V18** says 55 task files. Current count is 64; matrix C06 already says the store grows.
- **V34** says 2,955 projected messages. Current read-only SQLite count is 3,011. B recorded 2,955; the row is a B snapshot, but it is not labeled as one.
- **V3** is still exact (202 / 2 / 200 / 181) at review time.

### 3.3 Entries that are not literal commands

- **V34** ("Read-only SQLite open of ...") and **V35** ("`python3` parse of ...") are method descriptions, not command lines. They should either be expanded into the exact Python/sqlite3 command or marked `source-only` as the task requires.
- **V24, V27, V28** are slash-command handler probes, not shell commands. They are traceable to A's note and have exit codes, but the appendix should label them "handler probe with stub UI" rather than presenting them as CLI commands.
- **V13, V25, V26, V29, V31** bundle multiple commands under one exit code. They are traceable to the notes' per-command tables, but they do not meet a strict one-command-one-exit format.
- **V10, V21, V29, V36** contain undefined placeholders (`<desktop>`, `<5.1.58>`, `<thread-...jsonl>`, `<fresh>`). The header defines `<omo-bundle>` and `<livescreen-v3>` only. They are readable but not executable as written.

### 3.4 Entries that reproduce

The quoted key output matches the live run or the named note for V1 to V14, V16, V19, V20, V22, V23, V30 to V32, V35, V39 and V40 at the level cited. V21/V36 match B §10.3; V24/V25/V26/V27/V28/V29 match A §12; V33 matches B §10.2; V37/V38 match B §10.2. V20 is correctly labeled standalone. This confirms the outputs, not the command format issues listed in 3.3.

**Appendix verdict:** `needs-fix`: no invented output, but V15 is a real command/output mismatch, V34/V35 are not executable commands, several entries are grouped probes, and V17/V18/V34 need snapshot labels.

## 4. UNVERIFIED register audit (33 items)

All 33 items map to a note section, and most are correctly unverified. Four items need correction.

### 4.1 U13 is a verified limitation, not an unverified item

U13 says the bundled `coding-agent-sessions` finder "parses Codex `thread_spawn` but not Senpi `spawnedBy`; its `parent_id` is null for these sessions." B §10.7 and §11.8 state this as a source-verified fact and explicitly say the finder's `parent_id` is null. Nothing in U13 is unverified; the closing probe is a workaround (parse the task store), not a test of the finder. Move it to §10 "Verified limitations that are not UNVERIFIED" or retitle it "upstream finder support for Senpi spawnedBy" and keep only that future question.

### 4.2 U14 overstates B

U14 says "An old task record can still say `running` after the process is gone." B §11.10 says the persisted status **may** be stale and must not be used to decide liveness; it does not prove a record that said `running` after a confirmed process death. Reword to "Persisted task status may be stale; liveness is not proven by it" and either keep it unverified or move it to the verified-limitation section as a caution.

### 4.3 U01 and U05 are stale against the later experiment record

`research/NATIVE-COMMAND-EXPERIMENTS.md` (commit `73bbfe9`) was written after the matrix and contains evidence the matrix does not use:

- **U01:** the matrix says "a real reflection child was not launched because it would write memory and spend model budget." The later record §5.2/§5.3 shows production `reflection-run-156` did launch a real child (attempt 1 commandcode flash 429, attempt 2 opencode-go/minimax-m3 403) and it failed before a model response; a successful end-to-end reflection remains unverified. The matrix's sentence is true of A's controlled probe but false as a general statement. Update U01 to distinguish "no successful reflection" from "no child ever launched."
- **U05:** the matrix says "the isolated handler wrote the file but the stub environment failed at git commit with `EBADF`." The later record §2 shows a fresh isolated handler committed cleanly (`57be98e`, clean worktree) and explicitly says the remaining gap is the durable identity's commit path. Update U05 to "isolated commit verified; durable identity commit unverified," and add the later probe to V28's note. The real-engine path is still unverified, so the conclusion stands, but the reason is outdated.

### 4.4 Important missing items

The register covers A to D's explicit gaps, but four core runtime paths the bundle relies on are only labeled in row text and never registered:

1. **ULW Execute continuation and Goal continuation at runtime** (N22, N25). N22 says execution was not run; U17 covers only the Goal store format, not pause/resume/continuation caps. Add one item: run a real `.omo/plans` continuation and a Goal pause/resume, verify the hidden continuation and the 8/60 caps.
2. **Compaction recovery end to end on 5.1.84** (N27). U31 covers docs-only prose, but not a real compaction followed by plan/Boulder/ledger/Goal re-injection.
3. **Facts extraction and Kibitzer recall triggers** (N39, N40). U01/U02/U06 cover reflection/dream, but not the facts debounce queue or the recall sidecar at runtime.
4. **Nested AGENTS.md and dynamic rules injection** (N05, N06). The live session proves the static rules block, not the `read`-triggered nested file or a globbed dynamic rule.

### 4.5 `UNVERIFIED_FOR_DESKTOP` boundary

The tag is applied correctly to N27's exact compaction layout, but it is applied too narrowly elsewhere:

- **N11** (`${1:-default}` / `${@:-default}`): 5.1.58-only syntax, no tag.
- **N46** (`--continue`/`--resume`/`--session-dir`): 5.1.58 only documents `--session <file>`, no tag.
- **N14/N52** (`omo doctor` categories/agents): V20 is standalone 5.1.58, presented as `both`, no tag.
- **N27** is the only row that uses the literal tag. The matrix's own rule says a finding proven only against 5.1.58 carries it; at least N11 and N46 need it, and N14/N52 need a split or a desktop-specific anchor.

**UNVERIFIED verdict:** `needs-fix`: U13 is misclassified, U14 is overstated, U01/U05 are stale, four core runtime gaps are missing, and the version boundary is inconsistent.

## 5. Must-not-rebuild and must-add audit

### 5.1 What the bundle must not rebuild

Most of §7 is faithful to D §8 and C/D: CodeGraph, Matt skills, native memory, governance, ULW/Boulder/Goal, task/team/DAG/wake/thread, hooks, bundled skills, MCP services, native session store, secrets/provider adapters, and the notepad boundary are all supported. The following omissions are material:

- **Device Service** is missing. D §8 lists `Device Service` among the runtimes the bundle must not rebuild. The matrix's task/team/DAG/wake/thread row stops at thread.
- **No new resident service or external database** is missing. D §8 says it explicitly; the matrix forbids a second task database/queue/DAG engine but not a new resident service or external DB.
- **LiveScreen project facts and business data** are missing from the boundary. D §8 says not to package LiveScreen project facts, credentials, business data or raw session text. The matrix covers raw session text and secrets, but not project facts/business data.
- **Wake citation**: the row cites C §7.5-7.6 and B §1-2; `omo-wake` is described in D §4.1, not C §7.5-7.6. This is a citation gap, not a wrong boundary.

### 5.2 What the bundle must add

The selector, six skills, short AGENTS overlay, install/uninstall/rollback, cross-runtime probe, evidence classification, bundle self-acceptance and owner/model-routing rows map to D §7.4. Three rows exceed or omit the notes:

- **Replay scenarios**: D §7.4 says "8 类历史失败回放" but does not name the eight classes. The matrix's list (skipped TDD, false PASS, scope creep, unreviewed merge, stale SHA, fixture-as-real, destructive git, missing handoff) appears nowhere in A to D; it is a synthesis proposal. Label it "proposed classes" or cite the plan that defines them.
- **Release and recovery checklist**: D §2.4/§7.4 support ZIP/SHA256 and a protection-tag strategy; "recovery refs" is not in A to D. Either cite the owner/governance source or mark it as a proposal.
- **Session evidence recipe**: B §8.2 contains a read-only recipe, but D §7.4 does not list it as a required bundle deliverable. Cite B §8.2 and mark it optional/proposed, or drop it from "must add."
- **Missing from the seed row**: D §5.4 item 4 and D §8 require LiveScreen-specific facts (`system/project.md`, `reference/projects/livescreen-*`) and business data to stay out of the general seed. The matrix's portable-seed row does not say this. This is the most important omission in §8.

**Must-not/must-add verdict:** `needs-fix`: the reuse boundary is substantially correct, but Device Service, the no-resident-service rule and the LiveScreen-specific data exclusion are missing; the replay-class list, recovery refs and session recipe are unsourced or over-scoped.

## 6. `/search` conflict resolution

The conclusion is correct: `/search` is a session-transcript search, not a memory-repo query. The decisive source is the installed handler:

- `plugin/extensions/omo-memory-commands.js` registers `search` and resolves `sessionsDir` from `t.sessionsDir?.()` or `<agentDir>/sessions`.
- It calls `Fd(new Vd({sessionsDir:a}), query, {includeHidden:...})`; `Vd.listConversations()` reads session files and `Fd` scores messages. There is no memory-repo path in the handler.
- The handler's own usage string is `/search <query> [--include-hidden]` and its empty result is `No matches for "<query>".`

The matrix's resolution is therefore right, but its evidence line is not: C02 says "A and B find that `/search` ranks past Senpi session transcripts." A says that; B §3 does not. B §3 is about the absence of a CLI/eval `session search` and the Desktop `omo-sessions` finder gap. The correct statement is:

> A §2.2/§4.2 and the installed `omo-memory-commands.js` handler prove `/search` scans `<agentDir>/sessions` and ranks messages. B §3 proves only that the CLI/eval surface has no session search and that the bundled finder does not cover Desktop `omo-sessions`; it is not evidence for `/search`.

This also resolves the apparent N43/N49 contradiction: N43's "no native session search" is about the CLI/eval and Desktop `omo-sessions`; N49's `/search` is an agent-store slash command. The matrix should state that boundary in N49.

## 7. Final verdict

**`CHANGES-REQUIRED`**

The matrix is broadly accurate and the majority of sampled rows are confirmed, but it has three PASS claims that do not reproduce on the stated runtime, one real appendix command/output mismatch, a wrong evidence citation for `/search`, and an UNVERIFIED register that is stale against the later experiment record and incomplete for core runtime paths. These are corrective, not a rewrite.

### Minimum fix list

1. **N14 / N52 / V20 (runtime boundary).** Keep the capabilities, but stop presenting standalone 5.1.58 `omo doctor` output as a `both` PASS. State that desktop `$OMO_BIN doctor` exits 0 but prints no category/agent/memory-identity lines; use the 5.1.84 `omo-task.js`/live task schema for N14, and split N52's CLI and `/doctor` claims.
2. **N46 + N11 (5.1.58-only flags and syntax).** N46: 5.1.58 documents only `--session <file>`; do not list `--continue`/`--resume`/`--session-dir` for both. N11: `${1:-default}` and `${@:-default}` are absent from 5.1.84 (0 occurrences) and present in 5.1.58 (7/2); tag them `UNVERIFIED_FOR_DESKTOP` or remove them from the `both` row.
3. **V15 + N53 (appendix command).** Change V15 to `(cd <livescreen-v3> && codegraph status)` or `codegraph status <livescreen-v3>`. The current command, run in `omo-bundle`, prints `Not initialized` and cannot produce the quoted 113/5,219/25,423 output.
4. **C02 / N49 / U09 (`/search`).** Cite the installed `/search` handler and `<agentDir>/sessions`; delete B §3 from the transcript-search evidence line; state that `/search` does not cover Desktop `omo-sessions` or the memory repo; reword U09 from "index/cache" to corpus/scan coverage.
5. **U01 / U05 / U13 / U14 (register accuracy).** Add the later evidence: production `reflection-run-156` launched a real child and failed 403/429; isolated `/agreements` committed `57be98e` while the durable identity remains unverified. Move U13 to verified limitations; reword U14 to "may be stale, liveness not proven."
6. **UNVERIFIED completeness.** Add items for ULW Execute/Goal continuation at runtime, end-to-end 5.1.84 compaction plus re-injection, facts/recall triggers, and nested/dynamic rule injection.
7. **§7/§8 boundary.** Add Device Service, the no-new-resident-service/external-DB rule, and the LiveScreen-specific facts/business-data exclusion (D §5.4 item 4, D §8). Mark the eight replay classes, "recovery refs" and the session evidence recipe as proposals or cite their source.
8. **Appendix hygiene (secondary).** Label V17/V18/V34 as time-stamped snapshots; expand V34/V35 into exact commands or mark them source-only; label V24/V27/V28 as handler probes; define the placeholders in V10/V21/V29/V36.

## 8. Assumptions and limits

- The matrix was reviewed at commit `217a979`; HEAD moved during the review to `47e2451`. Live counts are snapshots and may drift again.
- `research/NATIVE-COMMAND-EXPERIMENTS.md` (`73bbfe9`) postdates the matrix. It is used as current real-file evidence, not as something the matrix author could have cited at write time; the fix is to update the matrix now that the evidence exists.
- The desktop `$OMO_BIN --help` probe is killed by the host (`exit 137`), consistent with matrix C10/D's warning. I did not treat that as a binary defect; I used `thread --help`, the 5.1.58 help and the recorded 5.1.84 help for CLI facts.
- No source-only claim was promoted to `confirmed` without a path, function, constant or exact command output. Source-only rows that were correctly labeled remain source-only.
