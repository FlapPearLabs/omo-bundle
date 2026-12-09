# Native Command Experiments

Status: experiment record, 2026-12-09. Scope: omo-bundle v0.1.0, branch `feat/omo-bundle-v0.1.0`.

This record answers the command-level questions that the capability matrix left at handler or source level. It is deliberately narrower than the matrix: 11 memory commands, historical-session arguments, `memory.auto_identity`, and the reflection model-access failure. Commands were run on the installed desktop bundle in an isolated `OMO_MEMORY_HOME`; the real memory repository and the real configuration were read-only.

Related evidence:

- [A - OmO Native memory](notes/A-native-memory.md)
- [OmO Native capability matrix](OMO-NATIVE-CAPABILITY-MATRIX.md)
- [C - rules, skills and hooks](notes/C-rules-skills-hooks.md), section 8 for the hook surface

## 0. What was actually run

| Work | Count | Method |
| --- | --- | --- |
| Native memory commands | 11 | `--mode json -p "/<command>"` against the 5.1.84 app bundle in an isolated memory root; handler output captured with a stub UI where JSON mode suppresses `ui.notify` |
| Historical-ID batch | 3 invocations | `/reflect --conversation` with seven IDs, `/reflect --conversation ... --recent 3`, `/dream --conversation` with seven IDs; stub reflection/dream sinks captured the request objects |
| `auto_identity` cases | 16 | `/memfs init` from 16 working directories with `memory.auto_identity` set to `path` or `git` in a project `omo.jsonc`; identity names read from the isolated `agents/` tree |
| Reflection failure evidence | 1 run | Read-only inspection of `reflection-run-156`, its two child session JSONLs, `park.json`, and the ledger |

The probe root was `<probe-root>` = `/tmp/omo-bundle-native-commands-2026-12-09`. It is local scratch evidence, not a repository artifact. The document quotes the decisive output so the record remains readable without it.

## 1. Environment and version boundary

| Runtime | Binary | Version | Role in this record |
| --- | --- | --- | --- |
| Desktop app bundle | `/Applications/OmO.app/Contents/Resources/omo-runtime/darwin-arm64/omo` | `omo 5.1.84 (engine: senpi 2026.11.23) [account-adopt=omo-account-v1]` | Authoritative runtime for every command row below |
| Standalone CLI | `~/.local/bin/omo` | `omo 5.1.58 (engine: senpi 2026.11.2-1; scheme nodef)` | Version and boundary check only; one `/sleeptime` invocation |

Version commands:

```text
$ "$OMO_BIN" --version
omo 5.1.84 (engine: senpi 2026.11.23) [account-adopt=omo-account-v1]
exit 0

$ ~/.local/bin/omo --version
omo 5.1.58 (engine: senpi 2026.11.2-1; scheme nodef)
exit 0
```

The standalone cross-check ran `/sleeptime` in its own isolated root:

```text
$ env -i HOME="$HOME" PATH="$PATH" OMO_MEMORY_HOME=<probe-root>/standalone/mem \
    ~/.local/bin/omo --no-session --session-dir <probe-root>/standalone/sessions \
    --mode json -p "/sleeptime"
exit 0
command_invocation name "sleeptime", source path
$HOME/.omo/binary-runtime/5.1.58/plugin/extensions/omo.js
```

(The event path is shown with `$HOME` in place of the local user directory.)

Its stderr also carried a version-boundary warning:

```text
thread gateway: pending completion arms were not read: Gateway schema 16 is newer than this binary's supported version 10.
```

That warning is a reason not to treat 5.1.58 as a substitute for desktop evidence. The 5.1.84 bundle remains authoritative; the standalone was not used to re-run the other ten commands.

Isolation used for every command row:

```text
OMO_MEMORY_HOME=<fresh-directory>
--session-dir <fresh-directory>
--no-session
```

No command row was pointed at `~/.omo/memory`, an existing session, or the real workspace's `.omo` directory. The identity experiment used throwaway `.omo/omo.jsonc` files under `<probe-root>` to set the mode. The binary did load the normal user config (`~/.omo/agent/settings.json`, and the user `omo.jsonc` defaults) because that is how the desktop runtime resolves model and category settings; those files were read, not written. `OMO_MEMORY_HOME` and `--session-dir` isolated memory and sessions. Handler probes imported the installed extension files, supplied a stub UI, a stub `sendUserMessage`, and stub reflection/dream sinks; they did not start a model turn. The real memory files used in section 5 were read with `cat`, `python3`, `shasum` and read-only `git status`/`rev-parse` only. After the inspection the real repository was still at `d42b4b26f08016627a4282e8083fcfa7ee348b04`, with an empty `git status --short`. No write was made to the real memory repository, `~/.omo/omo.jsonc`, `~/.omo/agent/settings.json`, or any session.

## 2. Command table

The CLI wrapper was:

```bash
env -i HOME="$HOME" PATH="$PATH" OMO_MEMORY_HOME=<probe-root>/mem \
  /Applications/OmO.app/Contents/Resources/omo-runtime/darwin-arm64/omo \
  --no-session --session-dir <probe-root>/sessions \
  --mode json -p "<command>"
```

Every row below is desktop 5.1.84 / senpi 2026.11.23. `CLI 0` means the process exited 0 and emitted a `command_invocation` event naming the command. Headless JSON mode does not print `ui.notify`; the "key output" column therefore also cites the stub-UI handler probe that captured the exact notification text. The handler probe script is `<probe-root>/probe-one.mjs`; its outputs are `<probe-root>/one-out/<command>.json`. `/reflect` and `/dream` used separate isolated homes (`mem-reflect`, `mem-dream`) so their run state did not mix with the other command probes.

| Command | Version | Exact invocation | Exit | Key output (verbatim) | Can an agent or CLI trigger it? | Evidence |
| --- | --- | --- | --- | --- | --- | --- |
| `/memory` | 5.1.84 | CLI `-p "/memory"`; handler `bun probe-one.mjs memory` | CLI 0; handler 0 | `# Memory: probe-memory-1`<br>`HEAD: 28284768 (clean)`<br>`Repository: .../agents/probe-memory-1/repo`<br>`## System memory (committed)`<br>`_no system memory files committed_` | CLI/agent process: yes. Native tool: no. Output is `ui.notify`, so a live TUI or stub UI is needed to see it. | A §2.1, §14.4; matrix N32, V26; `<probe-root>/cli/memory.out`, `<probe-root>/one-out/memory.json` |
| `/facts` | 5.1.84 | CLI `-p "/facts"`; handler `bun probe-one.mjs facts` | CLI 0; handler 0 | `# Facts pipeline: probe-facts-1`<br>`queued: 0 pending`<br>`no failing batches` | CLI/agent process: yes. Native tool: no. Output is `ui.notify`. | A §12.7; matrix N39, V26; `<probe-root>/cli/facts.out`, `<probe-root>/one-out/facts.json` |
| `/reflect` | 5.1.84 | CLI `-p "/reflect --conversation probe-a,probe-b"`; handler `bun probe-one.mjs reflect --conversation probe-a,probe-b` | CLI 0; handler 0 | `reflection run probe-reflect-1 reserved (conversations probe-a, probe-b); it starts at the next idle boundary` | CLI/agent process: yes at handler level. The actual run starts only at an idle boundary; a one-shot CLI exits before that boundary and created no run directory (section 6). Use a live TUI/session for end-to-end. | A §12.5, §14.1; matrix N29, V24; `<probe-root>/cli/reflect.out`, `<probe-root>/one-out/reflect.json` |
| `/dream` | 5.1.84 | CLI `-p "/dream --conversation probe-a,probe-b"`; handler `bun probe-one.mjs dream --conversation probe-a,probe-b` | CLI 0; handler 0 | `dream run probe-dream-1 reserved` | Same as `/reflect`: handler is CLI-triggerable; a one-shot CLI created no run directory; end-to-end needs a live session. | A §12.6; matrix N31, V25; `<probe-root>/cli/dream.out`, `<probe-root>/one-out/dream.json` |
| `/agreements` | 5.1.84 | CLI `-p "/agreements list"`; handler `bun probe-one.mjs agreements list`; write probe `bun probe-one.mjs agreements add --project "Probe agreement"` | CLI 0; handler 0; write 0 | `no agreements yet; /agreements add <text> records one in your words`<br>Write probe: `/agreements add agreement committed locally (57be98e).`<br>`6e86c900d8  [project] [human] broken x0` | CLI/agent process: yes. The isolated write committed and left a clean worktree; the real identity was not touched. | A §12.8; matrix N51, V28; `<probe-root>/cli/agreements-list.out`, `<probe-root>/one-out/agreements.json`, `<probe-root>/one-out/agreements-add.json` |
| `/remember` | 5.1.84 | Handler `bun probe-one.mjs remember "probe text"` | Handler 0; CLI not run | `memory request sent for probe-remember-1`<br>Sent message begins `[MEMORY REQUEST] Persist this as long-term memory if appropriate.` | Registered as a CLI slash command (A §2.1), but the CLI path sends a user message and needs a live model turn to persist anything, so it was not run through the CLI. The probe used a stub `sendUserMessage`, so no model turn or memory write occurred. | A §2.2; matrix N32; `<probe-root>/one-out/remember.json` |
| `/search` | 5.1.84 | CLI `-p "/search probe"`; handler `bun probe-one.mjs search probe` | CLI 0; handler 0 | `No matches for "probe".` | CLI/agent process: yes. Output is `ui.notify`. It searches past Senpi session transcripts, not the memory repository. | A §4.2, §14.10; matrix N49, V26; `<probe-root>/cli/search.out`, `<probe-root>/one-out/search.json` |
| `/sleeptime` | 5.1.84 | CLI `-p "/sleeptime"`; handler `bun probe-one.mjs sleeptime` | CLI 0; handler 0 | `# Sleeptime reflection: probe-sleeptime-1`<br>`Reflection: on`<br>`Step trigger: every 25 steps`<br>`Dream idle: idle 30 minutes`<br>`Dream select: select max 5`<br>`Dream select chars: max 150000 chars` | CLI/agent process: yes. Output is `ui.notify`. | A §12.4; matrix N50, V27; `<probe-root>/cli/sleeptime.out`, `<probe-root>/one-out/sleeptime.json` |
| `/memfs` | 5.1.84 | CLI `-p "/memfs init"`; CLI `-p "/memfs status"`; handler `bun probe-one.mjs memfs status` | CLI 0; handler 0 | Init: `chore: initialize empty local memory` at `2828476` (7-char abbreviation; the handler prints `28284768`)<br>Status: `# Memfs status: probe-memfs-1`<br>`HEAD: 28284768`<br>`Working tree: clean`<br>`Mirror: not configured` | CLI/agent process: yes. `/memfs init` created a real isolated git memory repo and hooks. | A §9.2, §12.9; matrix N34, V7, V29; `<probe-root>/cli/memfs-init.out`, `<probe-root>/cli/memfs-status.out`, `<probe-root>/one-out/memfs.json` |
| `/doctor` | 5.1.84 | CLI `-p "/doctor"`; handler `bun probe-one.mjs doctor` | CLI 0; handler 0 | `# Memory doctor: probe-doctor-1`<br>`[ok] repository: .../agents/probe-doctor-1/repo`<br>`[warn] persona: system/persona.md is missing; create it with /init or the memory tools`<br>`warnings do not block memory; re-run /doctor after addressing them` | CLI/agent process: yes. Output is `ui.notify`. The handler's warning level is not a non-zero exit. | A §2.1, §14.4; matrix N52, V20, V26; `<probe-root>/cli/doctor.out`, `<probe-root>/one-out/doctor.json` |
| `/recompile` | 5.1.84 | CLI `-p "/recompile"`; handler `bun probe-one.mjs recompile` | CLI 0; handler 0 | `memory prompt cache cleared for probe-recompile-1; the next agent run recompiles from HEAD (the current run keeps its prompt)` | CLI/agent process: yes. Output is `ui.notify`; the handler also called `bustPromptCache`. | A §7.4; matrix N32; `<probe-root>/cli/recompile.out`, `<probe-root>/one-out/recompile.json` |

Two details that the table alone does not show:

1. The `command_invocation` event names the registration site, which is `plugin/extensions/omo.js` for every CLI-run command (10 of 11; `/remember` was handler-only). The nine `omo-memory-commands.js` commands in this table (memory, facts, reflect, dream, agreements, remember, search, sleeptime, recompile) import that sidecar; `/memfs` and `/doctor` import `omo-memory-memfs.js` and `omo-memory-doctor.js`. The event path is not the implementation path.
2. `/agreements add` committed in the isolated repository:

```text
$ git -C <probe-root>/one/probe-agreements-1/repo log --oneline -2
57be98e (HEAD -> main) add agreement
2828476 chore: initialize empty local memory
```

The file written was `<repo>/system/agreements.md`:

```markdown
- [project] Probe agreement <!-- id: 6e86c900d8; by: human; n: 0; since: 2026-12-09; status: active -->
```

This is the isolated-engine path that A §12.8 saw fail with `EBADF`; with a fresh repository copy and the current handler it committed cleanly. It still does not prove a durable identity's commit path, which is listed as unverified below.

## 3. Historical-session support

### 3.1 The journal is the input

A session's conversation ID is the Senpi session ID. The memory component journals it at:

```text
<identity>/runtime/transcripts/<conversation-id>/
  transcript.jsonl
  state.json
```

`/reflect --conversation <ids>` and `/dream --conversation <ids>` both accept a comma-separated list. A real journal in the live identity is `01a250fe-2416-7000-83b4-43bbaffe12aa`, with a 3,512,155-byte transcript and `reflected_through_byte_offset` equal to the file size (A §4.1, §12.11).

The prerequisite is source-verified in A §4.3:

- The reflection reservation calls `captureReflectionSnapshot()` for each requested ID.
- That method returns `null` when the journal does not exist.
- A missing ID therefore contributes no snapshot; the command does not import an arbitrary session file.
- `/reflect` has no `--from`; `/dream --from transcript:<path>` is the only native import path for a non-journaled transcript.

### 3.2 Seven-ID batch result

The handler probe ran three invocations with the same stub sinks:

```text
/reflect --conversation id1,id2,id3,id4,id5,id6,id7
  -> reflection run probe-reflect-7 reserved (conversations id1, id2, id3, id4, id5, id6, id7); it starts at the next idle boundary

/reflect --conversation id1,id2,id3,id4,id5,id6,id7 --recent 3 focus text
  -> reflection run probe-reflect-7 reserved (recent 3; conversations id1, id2, id3, id4, id5, id6, id7; focus "focus text"); it starts at the next idle boundary

/dream --conversation id1,id2,id3,id4,id5,id6,id7
  -> dream run probe-dream-7 reserved
```

The captured request objects were:

```json
{"conversationIds":["id1","id2","id3","id4","id5","id6","id7"]}
{"focus":"focus text","recentN":3,"conversationIds":["id1","id2","id3","id4","id5","id6","id7"]}
{"conversationIds":["id1","id2","id3","id4","id5","id6","id7"]}
```

This is one request carrying seven IDs, not seven runs. The pending slot is bounded to 32 conversations and 4 MiB of JSON (`REFLECTION_PENDING_MAX_CONVERSATIONS`, `REFLECTION_PENDING_MAX_BYTES`), so seven is inside the bound (A §4.4).

### 3.3 `/reflect --recent N` is not a historical selector

The receipt prints `recent 3`, but the manual reflection branch reads `conversationIds`; when none are supplied it uses the current conversation. The `recentN` field is request metadata.

Source scan on 2026-12-09:

```text
desktop 5.1.84 omo-memory-commands.js: 1 occurrence of "recentN"
standalone 5.1.58 omo-memory-commands.js: 1 occurrence of "recentN"
desktop 5.1.84 omo.js: 12 occurrences, all request construction, merge or
  evaluate plumbing; the manual branch uses conversationIds or the current journal
```

Therefore:

- `/reflect --recent 5` does not select five historical sessions. It reflects the current conversation, or the explicit `--conversation` IDs, and records `recentN`.
- Use `/reflect --conversation <ids>` for exact historical sessions.
- `/dream --recent N` is different: it has a real selector, but the default `dream.auto_select_max` is 5, so `/dream --recent 7` selects at most five conversations unless the setting is raised (A §5, §6.2).

This is a verified limitation, not an unverified behavior. The end-to-end reflection/dream run is still unverified (section 5 and section 7).

## 4. `memory.auto_identity` experiments

### 4.1 Setup

A throwaway repository graph was created under `<probe-root>/idtest`:

- `repoA`: normal non-bare repository with one commit.
- `repoA/sub`: a tracked subdirectory.
- `repoA-wt`, `repoA-wt2`: two linked worktrees of `repoA`.
- `repoA-wt/sub`: a subdirectory of the first linked worktree.
- `repoA-clone`: a full clone.
- `bare.git`: a bare repository with `bare-wt` and `bare-wt2` worktrees and `bare-wt/sub`.

Each case received a project `.omo/omo.jsonc` containing only:

```json
{"memory":{"auto_identity":"path"}}
```

or the same file with `"git"`. The global configuration was not modified. Each case ran `/memfs init` with a fresh `OMO_MEMORY_HOME` and a fresh session directory:

```bash
cd <case-dir>
env -i HOME="$HOME" PATH="$PATH" OMO_MEMORY_HOME=<case>/home \
  "$OMO_BIN" --no-session --session-dir <case>/sessions \
  --mode json -p "/memfs init"
```

The identity name was read from the created `agents/<identity>/repo` path. All 16 invocations exited 0.

### 4.2 Results

| Case | cwd | Mode | Identity | Hash source |
| --- | --- | --- | --- | --- |
| Normal repo | `repoA` | `path` | `repoa-6a1a7a49` | `sha256(realpath(repoA))` |
| Normal repo | `repoA` | `git` | `repoa-6a1a7a49` | same (normal repo falls back to path) |
| Subdirectory | `repoA/sub` | `path` | `sub-8ca14c8d` | `sha256(realpath(repoA/sub))` |
| Subdirectory | `repoA/sub` | `git` | `sub-8ca14c8d` | same (subdirectory stays a subdirectory) |
| Worktree 1 | `repoA-wt` | `path` | `repoa-wt-d375a7d2` | `sha256(realpath(repoA-wt))` |
| Worktree 2 | `repoA-wt2` | `path` | `repoa-wt2-12698f83` | `sha256(realpath(repoA-wt2))` |
| Worktree 1 | `repoA-wt` | `git` | `repoa-6a1a7a49` | main checkout `repoA` |
| Worktree 2 | `repoA-wt2` | `git` | `repoa-6a1a7a49` | main checkout `repoA` |
| Worktree subdirectory | `repoA-wt/sub` | `git` | `sub-8ca14c8d` | main checkout `repoA/sub` |
| Clone | `repoA-clone` | `path` | `repoa-clone-1998c571` | `sha256(realpath(repoA-clone))` |
| Clone | `repoA-clone` | `git` | `repoa-clone-1998c571` | separate clone (stays separate) |
| Bare worktree 1 | `bare-wt` | `path` | `bare-wt-e70797ee` | `sha256(realpath(bare-wt))` |
| Bare worktree 2 | `bare-wt2` | `path` | `bare-wt2-6d0f5682` | `sha256(realpath(bare-wt2))` |
| Bare worktree 1 | `bare-wt` | `git` | `bare-21147f55` | bare repo `bare.git` |
| Bare worktree 2 | `bare-wt2` | `git` | `bare-21147f55` | bare repo `bare.git` |
| Bare worktree subdirectory | `bare-wt/sub` | `git` | `sub-2dbfeec8` | `${bare.git}/sub` |

The hash formula was checked directly:

```text
sha256(/private/tmp/.../idtest/repoA)        = 6a1a7a49...
sha256(/private/tmp/.../idtest/repoA/sub)    = 8ca14c8d...
sha256(/private/tmp/.../idtest/repoA-wt)     = d375a7d2...
sha256(/private/tmp/.../idtest/repoA-wt2)    = 12698f83...
sha256(/private/tmp/.../idtest/repoA-clone)  = 1998c571...
sha256(/private/tmp/.../idtest/bare.git)     = 21147f55...
```

The full result file is `<probe-root>/idtest-results.tsv`; the setup script is `<probe-root>/identity-experiment.sh`.

### 4.3 Multi-worktree conclusion

- Default `"path"` does not share: two linked worktrees of one clone produced two different identities (`repoa-wt-d375a7d2` and `repoa-wt2-12698f83`).
- `"git"` shares linked worktrees: both worktrees resolved to the main checkout's identity (`repoa-6a1a7a49`). A subdirectory of a linked worktree resolves to the same subdirectory of the main checkout (`sub-8ca14c8d`).
- Clones stay separate in both modes (`repoa-clone-1998c571`).
- Bare-repository worktrees share the bare repository's identity (`bare-21147f55`); a subdirectory maps to `${bare.git}/sub` (`sub-2dbfeec8`).
- A normal repository and its subdirectory stay path-derived even in `git` mode; `git` mode is not a "unify every directory to the repository root" switch.

Caveat: these headless one-shot runs created transient identities under `transient-runs/<token>/agents/<identity>/repo`, not durable `agents/<identity>/repo`. The identity key equality is what proves the sharing rule; the physical shared directory under one durable `OMO_MEMORY_HOME` was not directly observed in this probe. A's §9.2 table, produced independently with the same command, matches this result.

## 5. Model access, `reflection-run-156`, and what A actually ran

### 5.1 The owner's instruction and the effective routing

The owner's model instruction is recorded in the live configuration header:

```text
// OmO Native config. 2026-12-09: 按 owner 指示切到 opencode-go/deepseek-v4.1-flash；commandcode 与 Claude Sonnet 4.6 保留为后备。
```

`~/.omo/agent/settings.json` also carries:

```json
"defaultProvider": "opencode-go",
"defaultModel": "deepseek-v4.1-flash"
```

But reflection's default category is `quick`, and the `quick` chain in `~/.omo/omo.jsonc` is:

```json
"quick": { "models": [
  { "model": "commandcode/deepseek/deepseek-v4.1-flash", "reasoning": "low" },
  "antigravity/claude-haiku-4-5-20251001"
] }
```

That chain does not contain `opencode-go/deepseek-v4.1-flash`. The owner's instruction names that model; the effective `quick` category does not route to it first. This discrepancy is part of the finding, not a conclusion about intent.

### 5.2 The real 403 park

Read-only evidence from the live memory identity `livescreen-v3-1117cfae`:

```text
runtime/reflection/park.json
  streak: 6
  firstFailureAt: 2026-12-09T02:00:56.136Z
  lastFailure.runId: reflection-run-156
  lastFailure.at: 2026-12-09T02:35:11.696Z
  lastFailure.reason: child_exit
  lastFailure.retryable: true
  lastFailure.detail: 403 permission_error, "Model access is disabled.
    Change model access at https://opencode.ai/console/<org>/go."
  parkedAt: 2026-12-09T02:35:11.696Z
```

The run ledger records:

```text
runId: reflection-run-156
kind: reflection
category: quick
conversationIds: ["01a25650-994d-7000-a122-0343ae6b0604"]
trigger: step-count
attempt: 2
model: opencode-go/minimax-m3
baseSha: d42b4b26f08016627a4282e8083fcfa7ee348b04
```

The two child session JSONLs show what was actually attempted:

| Attempt | Child session | Model change | Result |
| --- | --- | --- | --- |
| 1 | `2026-12-09T02-35-07-122Z_01a258a7-93f2-78cb-bf3f-a0627e37b775` | `commandcode/deepseek/deepseek-v4.1-flash` | `stopReason=error`, HTTP 429, `insufficient_quota` |
| 2 | `2026-12-09T02-35-09-719Z_01a258a7-9e17-7070-b434-e589341a6b38` | `opencode-go/minimax-m3` | `stopReason=error`, HTTP 403, `permission_error` |

The second attempt's `providerDiagnostic` was `category: unknown`, `evidence: structured_code`, `httpStatus: 403`, `code: permission_error`. `child-exit.json` records `attempt: 2`, `code: 1`, `timedOut: false`, `finishedAt: 2026-12-09T02:35:11.622Z`. `final.json` records `outcome: failed`, `reason: child_exit`, `finishedAt: 2026-12-09T02:35:11.675Z`.

So the real child process was launched, but it never reached a model response. It produced no memory merge; the real repository HEAD remained `d42b4b26f08016627a4282e8083fcfa7ee348b04`. The 403 park is real; it is not an inference from a missing output file.

The observed model sequence also does not prove the owner's instruction: neither attempt used `opencode-go/deepseek-v4.1-flash`. The exact resolution path that chose `opencode-go/minimax-m3` for attempt 2 was not traced; the ledger and child JSONLs are the evidence, not an explanation.

### 5.3 Did A run a real reflection or dream child?

No. A's experiments were handler-level:

- A §0 says real slash-command invocations were run, and command handlers were called directly with a stub UI to capture `ui.notify` output that headless JSON suppresses.
- A §12.5 and §12.6 show the resulting stub `reflectionSink` / `dreamSink` requests; the receipts are `reserved`, not started. A's direct-handler probe (`invoke-memory-commands.mjs`) supplied those stub sinks.
- A §14.1 says: "A real reflection child was not launched against the real identity because it would write memory and spend model budget."
- A §14.9 says no dream write ran against the real multi-hundred-journal corpus.

A's `/reflect` and `/dream` probes therefore prove parsing, request construction, and the receipt text. They do not prove a child process, a model response, a memory write, or a merge. The production `reflection-run-156` is a real child launch by the automatic trigger, but it failed with 403/429 before doing any work. A successful end-to-end reflection or dream remains `UNVERIFIED`.

The exact missing step is:

1. Choose a real journal under the bound identity, or stage a transcript with `/dream --from transcript:<path>`.
2. Ensure the selected model is actually accessible for the identity (the owner-directed `opencode-go/deepseek-v4.1-flash` is the intended target, but it was not the model observed in run 156).
3. Run the command in a live TUI/session, or keep a session alive past the idle boundary, so the reserved run starts.
4. Inspect the run directory for `final.json` with `outcome: merged`, the child JSONL for a successful `model_change` and no `stopReason=error`, and the memory repository for a `merge(reflection): ...` or `chore(dream): ...` commit.

Until those checks exist, the record must not say "reflection works" or "dream works".

## 6. Operator steps for a real historical run

The native command is not TUI-only at the handler level, but the actual background run is effectively TUI/session-bound. A one-shot CLI exits before the idle boundary; our `/reflect` and `/dream` CLI probes exited 0 and created no run directory. The live TUI path was not exercised in this record; the operator steps below are the designed path, not a recorded TUI transcript.

To trigger a real historical reflection in the TUI:

1. Open the desktop app (or a live TUI session) in the project whose memory identity should own the run.
2. Type the exact command:

```text
/reflect --conversation <id1>,<id2>,<id3>,...
```

3. Press Enter. The expected confirmation is:

```text
reflection run <run-id> reserved (conversations <id1>, <id2>, ...); it starts at the next idle boundary
```

4. Let the session become idle; do not send another prompt while the reservation is waiting. The run then starts as a background child.
5. Check the result:

```text
<identity>/runtime/reflection/runs/<run-id>/final.json
<identity>/runtime/reflection/park.json
<identity>/repo  (git log for merge(reflection): ...)
```

For a historical dream, the command is:

```text
/dream --conversation <id1>,<id2>,<id3>,...
```

Expected confirmation:

```text
dream run <run-id> reserved
```

For a transcript that is not journaled under the identity, use:

```text
/dream --from transcript:<path>
```

`/reflect` has no `--from`; it cannot import an arbitrary session file.

If the run fails with 403, the park state explains why:

```text
<identity>/runtime/reflection/park.json
<identity>/runtime/reflection/runs/<run-id>/child-stderr.log
```

Manual `/reflect` bypasses the automatic park gate (A §6.1), but it does not grant model access. Fix the provider/model access before retrying.

## 7. UNVERIFIED register

The following items are not promoted to facts.

| ID | Unverified item | What is verified | Missing step |
| --- | --- | --- | --- |
| U1 | Successful end-to-end reflection over a real historical session | Journal layout, command parsing, seven-ID request, receipt text, and the 403 park are verified | Run `/reflect --conversation <real-id>` in a live session with an accessible model; verify `final.json` `merged`, a successful child model response, and a memory commit |
| U2 | Successful end-to-end dream over real historical sessions | Command parsing, seven-ID request, `--recent` empty-corpus receipt, and the selector source | Run `/dream --conversation <real-ids>` or `/dream --from transcript:<path>` in a live session; verify consolidation, skill audit, and a `chore(dream): ...` commit |
| U3 | `opencode-go/deepseek-v4.1-flash` actually driving reflection | The owner instruction and the config default are recorded; run 156 used `commandcode/deepseek/deepseek-v4.1-flash` (429) and `opencode-go/minimax-m3` (403) | Run a manual reflection with `opencode-go/deepseek-v4.1-flash` and capture the child `model_change` plus a successful completion |
| U4 | `/search` index/cache coverage over the real session corpus | The command is registered, exits 0, and returns `No matches` on an empty isolated corpus | Run `/search <unique-string>` over known isolated sessions and verify hits, misses and `--include-hidden` |
| U5 | `/memory` and `/doctor` live TUI rendering | The handler strings were captured with a stub UI; the commands exit 0 in CLI | Capture the exact live TUI notifications or a screenshot; compare with the stub output |
| U6 | `/agreements add` commit path on a durable identity | The isolated repo committed `57be98e` and left a clean worktree; the live identity was not touched | Run the same add in a throwaway durable identity and inspect the commit and trailers; do not use the live identity for a probe |
| U7 | Physical shared worktree directory under one durable `OMO_MEMORY_HOME` | Identity names for 16 cases match the documented hash sources | Start two live sessions in two linked worktrees with one durable home and `auto_identity: "git"`; verify both resolve to one `agents/<id>` directory |
| U8 | Bare-repository identity in production | The isolated bare-repo experiment produced `bare-21147f55` for both worktrees | Repeat on an actual bare-repo layout if that layout is ever used |
| U9 | `/remember` real model turn and memory write | The handler sends the `[MEMORY REQUEST]` message and returns `memory request sent` | Run it in a live session, confirm the agent's memory write and commit; the stub probe did neither |
| U10 | Standalone 5.1.58 behavior for the other ten commands | `--version` and `/sleeptime` exit 0; the standalone warns that the gateway schema is newer than it supports | Re-run the table on 5.1.58 only if a 5.1.58 fact is needed; do not treat it as desktop evidence |
| U11 | `/dream --recent 7` real selection | The selector and `auto_select_max` default 5 are source-verified | Run it against a real multi-journal corpus with a raised cap and verify which conversations were selected |
| U12 | `/memfs init` creating a durable (non-transient) identity | The command creates a real isolated git repo with hooks in a transient run root | Run it in a live session whose identity is durable, then verify `agents/<id>/repo` rather than `transient-runs/<token>/agents/<id>/repo` |
| U13 | The model-resolution path that chose `opencode-go/minimax-m3` for attempt 2 | The ledger and child JSONLs record the model and the 403 | Trace the reflection child model resolver or reproduce the fallback with a controlled `quick` chain; do not guess |

Verified limitations that are not in the table above:

- `/reflect --recent N` has no historical selector in desktop 5.1.84 or standalone 5.1.58; it records `recentN` and reflects the current conversation or explicit IDs.
- `/dream --recent N` is capped by `dream.auto_select_max` (default 5).
- `/review work` is a skill trigger, not a slash command; it is not part of this command set (A §2.3, matrix C08).

## 8. Evidence index

Repository notes:

- A §0, §4.1-4.5, §5, §9-10, §12.3-12.9, §14.1, §14.4-14.10.
- Matrix N29-N34, N39, N49-N52; V7, V20, V24-V29; U01-U05, U09, U15.
- C §8 for the hook surface and §16 for the live session context.

Local probe artifacts (volatile, under `<probe-root>`):

| Artifact | What it contains |
| --- | --- |
| `cli/*.out`, `cli/*.err` | CLI `command_invocation` events and exit codes for 10 commands; `/reflect` and `/dream` are in separate roots |
| `one-out/*.json` | Stub-UI handler output for all 11 commands, including `/agreements add` |
| `probe-reflect7.out` | Seven-ID reflect/dream receipts and request objects |
| `idtest-results.tsv` | 16 `auto_identity` cases |
| `identity-experiment.sh` | Reproducible repository/worktree/bare-repo setup |
| `run156-evidence.json` | Read-only extraction of `park.json`, `ledger.json`, `final.json`, `child-exit.json`, child stderr and both child models/errors |

No secret or live database was read into this record. The 403 console URL is redacted to `<org>`. The real memory repository's HEAD at inspection time was `d42b4b26f08016627a4282e8083fcfa7ee348b04`; its `git status --short` was empty. The key evidence hashes were:

```text
89d23e1c536abe485b29bc84f4e1133e2ca5b9dea8beb7e17e2ba9a209d2ad1e  runtime/reflection/park.json
6f6f9db0bfbca6ab8a1db7241863110c75aaba36ab84106f9e627cc10a7e290c  runtime/reflection/runs/reflection-run-156/ledger.json
9a778dd67e5a68dc5da99cca1be19f5e6e1adcf9ee42cae9846e4746064bf132  runtime/reflection/runs/reflection-run-156/child-stderr.log
```

## 9. Bottom line

- All 11 commands were invoked on desktop 5.1.84; 10 produced a CLI `command_invocation` exit 0, and all 11 produced handler output in an isolated identity. None is TUI-only at the handler level, but `ui.notify` output needs a TUI or stub UI, and the actual reflection/dream run needs a live session past the idle boundary.
- Seven historical IDs are carried in one request by both `/reflect` and `/dream`. The journal must exist under the bound identity; `/reflect --recent N` is not a historical selector.
- `auto_identity: "git"` shares linked worktrees of one clone; the default `"path"` does not. Clones stay separate; bare worktrees share the bare repository.
- The real 403 park at `2026-12-09T02:35:11.696Z` is caused by a failed reflection child, not by a missing journal. Run 156 attempted commandcode flash (429) and opencode-go/minimax-m3 (403), not the owner-directed opencode-go/deepseek-v4.1-flash.
- A did not run a real reflection/dream child; A used handlers with a stub UI and stub sinks. A successful end-to-end run remains `UNVERIFIED` until the checks in section 7 are performed.
