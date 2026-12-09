# A - OmO Native memory system (installed runtime research)

Research date: 2026-12-09
Author: independent research worker (OmO Native)
Status: source-verified and partially experiment-verified. Unverified items are listed at the end.

## 0. Version and scope

Two runtimes are installed on this machine and they are not the same build:

| Runtime | Version | Engine | Use |
| --- | --- | --- | --- |
| Desktop app bundle: `/Applications/OmO.app/Contents/Resources/omo-runtime/darwin-arm64/omo` | `omo 5.1.84` | `senpi 2026.11.23` | This desktop session; `OMO_BIN` points here and `OMO_NATIVE_SURFACE=desktop` |
| Standalone CLI: `/Users/songshiyao/.local/bin/omo` | `omo 5.1.58` | `senpi 2026.11.2-1` | Plain terminal CLI on `PATH`; same memory command set, older build |
| Plugin package in the app bundle | `@code-yeongyu/omo-senpi 5.1.84` | - | Source inspected for current desktop behavior |
| Plugin package in `~/.omo/binary-runtime/5.1.58` | `@code-yeongyu/omo-senpi 5.1.58` | - | Compared for command availability and defaults |

The orchestrator's correction is applied here: **5.1.84 app-bundle behavior is authoritative for the current desktop**; 5.1.58 is used only to check for differences. The 5.1.84 and 5.1.58 memory command sets are identical, and both default `memory.auto_identity` to `"path"`.

Real memory identity of this session: `livescreen-v3-1117cfae`.
Real memory root: `/Users/songshiyao/.omo/memory/agents/livescreen-v3-1117cfae`.
The current session's system prompt also carries `<memory_metadata> AGENT_ID: livescreen-v3-1117cfae`.

Method:

- Read the installed minified bundles and the matching upstream TypeScript sources (`packages/memory-core`, `packages/omo-senpi/src/components/memory`).
- Ran real slash-command invocations against the 5.1.84 app bundle in isolated `OMO_MEMORY_HOME=/tmp/omo-bundle-research-a-memory/...`.
- Called the installed command handlers directly with a stub UI to capture outputs that headless JSON mode does not print.
- Ran isolated git repository, linked-worktree and bare-worktree identity experiments.
- Read the real memory repository read-only (git log, file tree, agreements ledger, transcript journals).
- No writes were made to `~/.omo/memory`, `~/.omo/omo.jsonc`, `~/.omo/agent/settings.json`, or any existing session/transcript.

## 1. Quick answer table (the 11 required answers)

| # | Question | Answer | Strongest evidence |
| --- | --- | --- | --- |
| 1 | Which listed features are available? | All listed memory features are available in 5.1.84 except `/review work` as a slash command. `/review work` is the trigger phrase of the `review-work` skill, not a memory command. `/search` is session-transcript search, not memory-repo search. | Command registrations in `omo.js` and `omo-memory-commands.js`; `/sleeptime`, `/reflect`, `/dream`, `/facts`, `/agreements` outputs below; `review-work` skill path |
| 2 | Which are OpenCode-only, Senpi-only, unsupported? | All listed memory features are OmO Native/Senpi-only in this install. The OpenCode adapter at the inspected upstream HEAD has no memory component, and official docs say the `memory` block is Native-harness only. No listed memory feature is OpenCode-only. `/review work` is a shared skill trigger in both editions. | `packages/omo-senpi/src/components/memory/`, `packages/omo-opencode/src` (no memory), `docs/reference/omo-json.md` ("memory (Native harness)"), `docs/reference/configuration.md` ("OpenCode has no /sleeptime command") |
| 3 | Which commands accept historical session/conversation IDs? | `/reflect --conversation <ids>`, `/dream --conversation <ids>`, `/dream --from transcript:<path>`, `/facts retry --conversation <id>`. `/search` takes a text query only. | `reflect.ts`, `dream.ts`, `facts.ts` handlers; direct invocation below |
| 4 | Can `/reflect` process a specified historical session? Can it batch seven? | Yes for sessions whose journal exists under the bound identity: `--conversation` passes IDs into one manual reflection run. Seven IDs are accepted in one request; a direct invocation produced a request containing all seven. `--recent N` does not select historical sessions in 5.1.84 (see caveat). | `reflect.ts` `parseConversationIds`; `memory-core/src/reflection/machine.ts` manual branch; direct invocation output |
| 5 | Does `/dream` read historical sessions or only saved memory? | It reads historical sessions and saved memory. It selects recent journals, explicit conversation IDs, or an imported Senpi JSONL transcript, then reviews the transcript payload plus the memory filesystem. It consolidates memory, audits skills and updates people records. | `dream.ts`, `dream-selector.ts`, `dream-persona.md` ("reviewing conversations that already happened", `$TRANSCRIPT_PATH`) |
| 6 | Auto Reflection and auto Dream trigger conditions? | Reflection: successful settle only, step count 25, compaction accepted (evaluated at next settle), 128 KiB unreflected backlog, failure backoff, park policy. Dream: idle timer 30 min after settle, minimum 24 h between dreams, volume floor 8192 bytes, shutdown launch on, pressure origin, auto-select 5 conversations / 150000 bytes. Facts debounce is 4 settles. | 5.1.84 `omo.js` dream runtime `$7`; memory-core `machine.ts`; config defaults; component AGENTS.md |
| 7 | Memory directory layout, scope, config keys, update mechanism? | Per-identity git repo plus runtime; identity from `memory.agent`/`auto_identity`; config under `memory` in `omo.jsonc`; writes are locked git commits; prompt compiled from committed revision; push-only mirror and E2EE sync. | `resolveAutoIdentity`, `OP` layout builder, config schema, memory repo `.git` hooks, `post-commit` mirror hook |
| 8 | Are native Agreements suitable for long-term owner working agreements? | Yes, they are designed for this. They live in `system/agreements.md`, are compiled into every prompt as `[scope] [author] [broken xN] text`, count repeated corrections, flag `needs-human` at 3, and human-authored items are immutable to automation. Caveats: 240-character text limit, 64-item cap, no per-item expiry, agent items can be evicted at the cap. | Real `system/agreements.md` (38 items, 2 needs-human); `agreements/render.ts`; `/agreements add` output; config defaults |
| 9 | Do multiple git worktrees share one Memory Identity? | By default no. `path` mode gives every worktree its own identity. With `memory.auto_identity: "git"` linked worktrees of one clone resolve to the main checkout (bare-repo worktrees resolve to the bare repo). Clones stay separate. | Isolated experiment table below; real `livescreen-v3-fv2` identity; official docs and v5.1.42 changelog |
| 10 | What does `memory.auto_identity` support, default, and actual `git` scope? | Supports `"path"` and `"git"`. Default `"path"`. `git` maps a linked worktree to the main working tree, a bare-repo worktree to the bare repo, and a subdirectory to the same subdirectory of that root. Normal repos, clones, submodules, directories outside git, and unrecorded separate-git-dir layouts fall back to path identity. Root-only; not a per-agent key. | `resolveAutoIdentity`/`YP` source; isolated experiments with normal repo, subdir, two worktrees, clone, bare repo |
| 11 | How are Memory Skills stored and discovered? | Stored as `repo/skills/<name>/SKILL.md` with YAML frontmatter (`name`, `description`, optional `version`). Discovered through the `resources_discover` hook as `{ path, scope: "user" }`; loaded additively after existing skills, first-path-wins on name collisions. Usage is tracked in `runtime/skills-usage.json`; Dream audits usage; `/doctor` repairs missing `name:` frontmatter. | `skills-scope.ts` `createMemorySkillsScopeHandler`; 5.1.84 `omo.js` resources_discover handler; current session skill root `~/.omo/memory/agents/livescreen-v3-1117cfae/repo/skills`; actual 9 skill files |

## 2. Availability in detail

### 2.1 Actual command registrations in 5.1.84

`plugin/extensions/omo-memory-commands.js` registers these 11 handlers:

```text
memory, remember, init, recompile, memory-repository, sleeptime,
reflect, dream, search, facts, agreements
```

`plugin/extensions/omo.js` registers these additional memory-related handlers:

```text
memfs, doctor, palace, people
```

`/palace` and `/people` live in the memory-palace sidecar. `/doctor` is the memory health check. `/memfs` is the filesystem repository command. `/memory`, `/remember`, `/init`, `/recompile`, `/memory-repository`, `/sleeptime`, `/reflect`, `/dream`, `/search`, `/facts` and `/agreements` live in the memory-commands sidecar.

The official `commands/AGENTS.md` says "fourteen memory slash commands" and lists `/memory /memfs /remember /init /doctor /recompile /memory-repository /sleeptime /reflect /dream /search /people /facts /agreements`. That list excludes `/palace`; the installed 5.1.84 bundle also registers `/palace`. The count difference is a documentation/registration naming difference, not a missing command.

### 2.2 Feature-by-feature availability

| Feature | Available? | Evidence |
| --- | --- | --- |
| `/review work` | Not a slash command | No `registerCommand("review")` in 5.1.84 `omo.js`, `omo-memory-commands.js` or any memory sidecar. `review-work` is a skill: `plugin/skills/review-work/SKILL.md`, trigger phrases "review work", "review my work", "QA my work" |
| `/reflect` | Yes | `registerCommand("reflect")`; direct invocation output below |
| `/dream` | Yes | `registerCommand("dream")`; direct invocation output below |
| `/remember` | Yes | `registerCommand("remember")`; handler sends `[MEMORY REQUEST]` via `sendUserMessage` |
| `/memory` | Yes | `registerCommand("memory")`; real JSON event `command_invocation`; handler in `omo-memory-commands.js` |
| `/memfs` | Yes | `registerCommand("memfs")` in `omo.js`; `runMemfs` export in `omo-memory-memfs.js` |
| `/recompile` | Yes | `registerCommand("recompile")`; handler calls `bustPromptCache()` |
| `/memory-repository` | Yes | `registerCommand("memory-repository")`; subcommands `set`, `unset`, `status`, `push` |
| `/facts` | Yes | `registerCommand("facts")`; direct invocation output `# Facts pipeline: ...` |
| `/search` | Yes, session-transcript search | `registerCommand("search")`; handler uses the Senpi sessions directory and ranks transcripts. It does not search the memory repo |
| `/sleeptime` | Yes | `registerCommand("sleeptime")`; full output below |
| `/agreements` | Yes | `registerCommand("agreements")`; `list`, `add`, `ack`, `drop`; direct output below |
| Memory Repository | Yes | Per-identity git repo under `~/.omo/memory/agents/<identity>/repo`; `/memory` and `/memfs` read it |
| Reflection | Yes | Automatic and manual; memory-core `reflection/`; `/reflect` |
| Dream | Yes | Automatic and manual; `$7` dream runtime; `/dream` |
| Facts extraction | Yes | `facts/` pipeline; `facts.debounce_settles`; `/facts` status and retry |
| Recall / Kibitzer | Yes, automatic sidecar, no slash command | `kibitzer/` component; `memory.recall` config default true; `recall-wiring.ts` |
| Memory identity | Yes, internal | `resolveAutoIdentity` and `resolveMemoryIdentity`; `memory.agent`; `memory.auto_identity` |
| Memory sync | Yes, two mechanisms | Push-only git mirror via `memory-repository`; E2EE device sync via `memory.sync` and `omo-memory-sync.js` exports `joinAccount`, `enableSync`, `openDeviceSync` |
| Memory Skills storage | Yes | `repo/skills/<name>/SKILL.md`; `resources_discover`; actual 9 skills |

Additional memory commands not in the question: `/init`, `/doctor`, `/palace`, `/people`.

### 2.3 `/review work` is not a command

The string `/review work` resolves to the `review-work` skill, not a slash command. The skill exists in the plugin's shipped skills (`plugin/skills/review-work/`) and in the upstream shared skills (`packages/shared-skills/skills/review-work/SKILL.md`). It is a post-implementation gate-review workflow, not part of the memory system. The actual slash command inventory has no `/review`.

## 3. Edition classification

### 3.1 This install is OmO Native (Senpi)

The 5.1.84 desktop runtime is the Senpi adapter (`@code-yeongyu/omo-senpi`). Its memory component is `packages/omo-senpi/src/components/memory/`. The command sidecar is `plugin/extensions/omo-memory-commands.js`. The engine is `senpi 2026.11.23`.

### 3.2 The OpenCode adapter has no memory component at the inspected HEAD

The upstream repository's OpenCode adapter is `packages/omo-opencode/src`. A tree search found no memory component and no memory slash commands; the only `memory` hits were incidental references (in-memory caches, a skill-mcp example). The memory engine is a separate harness-neutral package, `packages/memory-core`; the memory component and its commands are implemented in the Senpi adapter.

Official documentation says:

- `docs/reference/omo-json.md`: "`memory` (Native harness)" configures the Senpi memory subsystem.
- `docs/reference/configuration.md`: "OpenCode has no `/sleeptime` command; inspect the `memory` block in `omo.jsonc` instead."

Therefore, among the listed features, none are OpenCode-only. All memory features are Native/Senpi-only in this install. The OpenCode edition's differences are config/hook differences (the `[opencode]` block, OpenCode-specific hooks and built-in commands), not memory features.

`/review work` is shared: both editions ship the `review-work` skill, but neither has a `/review` memory command.

### 3.3 What is not supported here

- `/review` as a slash command: not registered.
- A memory command via the CLI: `omo --help` lists `setup`, `doctor`, `update`, `daemon`, `thread`, `login`, `logout`, `whoami`, `sync`, `account`; there is no `memory` subcommand. Memory commands are session slash commands.
- An OpenCode-only memory feature in this install: none found. If an older `oh-my-opencode` v4 package had a separate memory subsystem, that is not installed here and is UNVERIFIED.

## 4. Historical session IDs and conversation IDs

### 4.1 ID model

A session's conversation ID is the Senpi session ID. The memory component journals each session at:

```text
<identity>/runtime/transcripts/<conversation-id>/
  transcript.jsonl
  state.json
```

The real identity's `runtime/transcripts` directory holds well over 200 journal directories at the time of inspection. A real example:

```text
~/.omo/memory/agents/livescreen-v3-1117cfae/runtime/transcripts/01a250fe-2416-7000-83b4-43bbaffe12aa/
  transcript.jsonl  3512155 bytes
  state.json        total_completed_steps 613, reflected_completed_steps 613,
                    steps_since_last_successful_reflection 0, unreflected_bytes 0
```

This is a real historical session, addressed by its conversation ID, with its reflection cursor state on disk.

### 4.2 Commands that accept an ID

| Command | Argument | Semantics |
| --- | --- | --- |
| `/reflect` | `--conversation <ids>` | Comma-separated conversation IDs. One manual reflection request carries all IDs. Defaults to the current conversation when no IDs are given. |
| `/dream` | `--conversation <ids>` | Comma-separated conversation IDs, deduplicated. One dream request carries all IDs. |
| `/dream` | `--from transcript:<path>` | Stages one external Senpi session JSONL into the identity's transcripts and processes it under a new conversation ID. |
| `/facts` | `retry --conversation <id>` | One conversation ID only. Clears that conversation's failure records and starts one retry. It is the only unpark path. |
| `/search` | `<query> [--include-hidden]` | Text query over past session transcripts. It does not accept an ID and does not search the memory repo. |
| `/memory`, `/memfs`, `/sleeptime`, `/agreements`, `/recompile`, `/memory-repository`, `/remember` | - | No historical session/conversation ID argument. |

### 4.3 What `/reflect --conversation` actually reads

`packages/omo-senpi/src/components/memory/commands/reflect.ts` parses the flag:

```ts
function parseConversationIds(value: string | true | undefined): string[] | undefined {
  const ids = value.split(",").map((id) => id.trim()).filter((id) => id.length > 0)
  return ids.length > 0 ? ids : undefined
}
```

The manual request is built with `conversationIds`. `memory-core/src/reflection/machine.ts` then uses them:

```ts
if (event.kind === "manual") {
  const ids = event.conversationIds?.length ? event.conversationIds : [state.journal.conversationId]
  return { state, action: { kind: "reserve", request: makeRequest(state.journal, "manual", ids, event) } }
}
```

The reservation store captures one snapshot per ID from that ID's journal:

```ts
for (const id of request.conversationIds) {
  const snapshot = await (await getJournal(id)).captureReflectionSnapshot()
  if (snapshot !== null) snapshots.push({ conversationId: id, snapshot })
}
```

`TranscriptJournal.captureReflectionSnapshot()` returns `null` when the journal does not exist:

```ts
if (!(await this.exists())) return null
```

Consequences:

- A specified historical session is processable **if its journal exists under the bound identity's `runtime/transcripts/<id>`**. The run reads that journal's `transcript.jsonl`.
- If the journal does not exist, that ID contributes no snapshot. The command does not import an arbitrary Senpi session file; `/reflect` has no `--from` option.
- A fully reflected journal is subject to `runtime.retention_days` (default 7) and can be removed. A never- or partly-reflected journal is kept by default (`runtime.discard_unreflected_journals: false`).
- To process a transcript that is not journaled under this identity, use `/dream --from transcript:<path>` (dream only), or copy/stage the journal into the identity's transcripts directory outside the command surface.

### 4.4 Can `/reflect` batch seven specified sessions?

Yes. The command accepts a comma-separated list and the sink submits one manual request with all IDs. We invoked the installed 5.1.84 command handler with `--conversation s1,s2,s3,s4,s5,s6,s7` and captured:

```text
reflection run run-reflect-1 reserved (conversations s1, s2, s3, s4, s5, s6, s7); it starts at the next idle boundary
```

The request object was:

```json
{
  "conversationIds": ["s1", "s2", "s3", "s4", "s5", "s6", "s7"]
}
```

This is one reflection run over multiple conversation snapshots, not seven separate runs. The pending slot is bounded to 32 conversations and 4 MiB of UTF-8 JSON (`REFLECTION_PENDING_MAX_CONVERSATIONS`, `REFLECTION_PENDING_MAX_BYTES` in `memory-core/src/reflection/machine.ts`), so seven is well inside the bound. If a run is already active, the request becomes the single pending request and is merged with any existing pending request.

### 4.5 Caveat: `/reflect --recent N` is not a historical-session selector in 5.1.84

The command accepts `--recent N` and prints it in the receipt, but in the 5.1.84 bundle `recentN` appears only in request construction, merge and serialization. No selector reads it. The manual branch uses `conversationIds` and defaults to the current conversation. The same is true in 5.1.58.

Therefore:

- `/reflect --recent 5` does **not** process five recent sessions. It reflects the current conversation (or the explicit `conversationIds` if supplied) and records `recentN` in the request metadata.
- Use `/reflect --conversation <ids>` for exact historical sessions.
- Use `/dream --recent N` for recent-session selection; that path has a real selector (`dream-selector.ts`).

This is a source-verified limitation, not a guess. It should be treated as a no-op in this build unless a later version adds a consumer.

## 5. Does `/dream` read historical sessions?

Yes. `/dream` is not limited to consolidating already-saved memory. It has three historical-transcript modes plus saved-memory consolidation:

| Mode | Input |
| --- | --- |
| `--recent N` | Scans `runtime/transcripts`, sorts journals by last activity, takes the `N` most recent, then applies `selectLoadedConversations` |
| `--conversation <ids>` | Explicit journal IDs, deduplicated |
| `--from transcript:<path>` | Imports one external Senpi session JSONL via `stageDreamTranscript`, creates a conversation ID, then processes it |
| `--auto` | Automatic selection with `auto_select_max` / `auto_select_max_chars` |
| no mode | Manual dream over the current selection, depending on the gate |

`dream-persona.md` states that the dream subagent reviews conversations that already happened, receives `$TRANSCRIPT_PATH`, and works across the whole memory filesystem. It consolidates memory, repairs structure, audits skills against usage, and maintains people records. It does not merely compact the memory repo.

Selection details:

- `selectRecentDreamConversations` sorts all loaded journals by `lastActivity` (newest first) and slices `recentN`.
- `selectLoadedConversations` then ranks and packs candidates, capped at `autoSelectMax` conversations and `autoSelectMaxChars` bytes.
- Default `auto_select_max` is 5. Therefore `/dream --recent 7` with default config selects at most 5 conversations, even though the command accepts 7. Raise `memory.dream.auto_select_max` (max 10) if you need more; or use `--conversation` with explicit IDs, which bypasses the auto cap.
- `--conversation s1,...,s7` was verified to submit all seven IDs in one request.
- `--from transcript:<path>` is the only way to process a session that is not already journaled under this identity.

## 6. Automatic trigger conditions

### 6.1 Reflection

| Trigger | Condition | Default |
| --- | --- | --- |
| Step count | `steps_since_last_successful_reflection >= trigger.step_count` on a successful settle | 25 assistant steps |
| Compaction | An accepted `session_compact` sets `pending_compaction`; the flag is consumed at the next successful settle, not at the compact event | `on_compaction: true` |
| Byte backlog | `unreflected_bytes >= snapshotMaxBytes` on a successful settle | 131072 bytes (128 KiB) |
| Manual | `/reflect` bypasses the failure backoff and park gate; `reflection.enabled` must still be true | - |
| Not a trigger | No idle timer or shutdown trigger for reflection | - |

Additional behavior:

- Automatic reflection only runs after `agent_settled` with an `agent_end` outcome that is not aborted and not `willRetry`.
- Failure backoff: 5 seconds, doubling to 5 minutes. A successful reflection clears it.
- Park policy: automatic reflection parks after 3 consecutive non-retryable or 6 consecutive retryable failures, probes once every 6 hours while parked. Manual `/reflect` bypasses the park gate.
- The reflection child is a detached `senpi -p` worker under the memory run supervisor; the run is validated and merged into the memory repo.

### 6.2 Dream

| Trigger | Condition | Default |
| --- | --- | --- |
| Idle | Timer armed on `agent_settled`; fires after `idle_minutes`; at fire checks `isIdle()` and no pending messages | 30 minutes |
| Idle cancel | Input, `agent_start`, `session_compact`, `session_shutdown`, `session_abort` cancel the timer | - |
| Shutdown | `shutdownEvaluator` on session shutdown; requires `shutdown_launch` | true |
| Pressure | Memory-pressure coordinator requests a dream; bypasses the transcript-volume floor | - |
| Minimum spacing | `lastDreamAtMs` within `min_hours_between` hours rejects with `too_soon` | 24 hours |
| Volume floor | Non-pressure dream requires unreflected bytes > 8192 | 8192 bytes |
| Auto-select | Conversations selected by `auto_select_max` and `auto_select_max_chars` | 5 conversations / 150000 bytes |
| Manual | `/dream` bypasses the automatic gates, including the minimum spacing and volume floor | - |

The idle timer is scheduled as `60_000 * idle_minutes` milliseconds. It is not a free-running interval; it is re-armed after each successful settle and canceled by activity. `idle_minutes: 0` disables the idle trigger.

### 6.3 Adjacent automatic behavior

| Mechanism | Condition | Default |
| --- | --- | --- |
| Facts extraction | Settled turns accumulate; after `debounce_settles` the facts child runs | 4 settles |
| Facts startup rule | Automatic memory jobs wait for accepted, non-extension user input in a top-level session; persisted history and task prompts do not grant permission. A backlog observed before the first real settle drains after that turn regardless of debounce | - |
| Nudge | After `every_user_turns` accepted user turns with no memory write, a nudge line joins the compiled metadata block | 10 turns |
| Kibitzer recall | Wakes only when a prompt or tool call contains a memory candidate it has not judged in its lifetime; no idle-only wake | - |
| Kibitzer limits | 90-second wake deadline, 8 read-only tool calls, 48000-token sidecar budget, reseed at 60%, 2 concurrent wakes machine-wide, 2 accepted nudges per 10 minutes, child backoff 1 s doubling to 5 min | - |
| Shutdown drain | Session shutdown journal drain budget | 1500 ms |

## 7. Memory directory layout, scope, configuration and update mechanism

### 7.1 Layout

```text
~/.omo/memory/                         default root; OMO_MEMORY_HOME overrides
  agents/<identity>/
    repo/                              git-backed markdown memory
      system/
        persona.md                     always projected
        human.md                       primary human card/record
        project.md                     active project context
        agreements.md                  counted agreement ledger
        self-aware.md                  behavioral self-model
        boundaries.md                  user's exact "do not" words
      reference/
        projects/                      external project notes
        self/                          observations and ARCHIVE
        tooling/                       tool and environment notes
      notes/facts/<YYYY-MM>.md         fact files
      people/<slug>/card.md, observations.md
      skills/<name>/SKILL.md           memory skills
    runtime/
      transcripts/<conversation-id>/   transcript.jsonl, state.json
      reflection/                      run dirs, park state, completion records
      dream/                           dream state/policy
      facts/ facts-queue/              facts pipeline state
      locks/                           memory-write, scheduler, transcript locks
      notices/                         notice watermarks
      recall/                          Kibitzer sidecars and ledgers
      reflection-sessions/             legacy store
      worktrees/ viewers/ push-queue/
      receipts.jsonl                   lifecycle events
      skills-usage.json                per-skill read counts
      memory-usage.json                per-file read counts
  transient-runs/<token>/agents/<id>/  headless/one-shot sessions without an owned repo
```

Real sizes on this machine: `repo` 17 MB, `runtime` 295 MB. The runtime cap is 2 GiB per identity by default.

The memory repo's `.git` has `pre-commit`, `commit-msg` and `post-commit` hooks installed by memory-core. The `post-commit` hook pushes to `omo.memoryRepository.url` when configured. The real repo currently has no remote configured (`git remote -v` empty).

### 7.2 Scope

- Memory is per identity, not one global store. The default identity is derived from the session's working directory (`path` mode) or from the main checkout (`git` mode).
- `memory.agent` can pin an explicit identity name; an explicit name always wins over `auto_identity`.
- `system/*.md` is always projected into the prompt. Files outside `system/` are listed by name and description; their bodies are read on demand.
- `skills/` is exposed as user-scope skills, separate from harness bundled skills and project skills.
- `project_scope` grants read-only access to memory of child projects the session touches (up to 30 note paths in a tool result; Kibitzer considers up to 3 projects). The child project's `system/`, git metadata, writes and enumeration remain denied.
- Headless or one-shot sessions that own no repo use `transient-runs/<token>/agents/<id>`, not durable `agents/<id>`. A repo is the durable/transient discriminator.

### 7.3 Configuration

Configuration file resolution:

1. User layer: `~/.omo/omo.jsonc` (or `~/.omo/omo.json`), lowest precedence.
2. Project layers: `.omo/omo.jsonc` (then `.omo/omo.json`) from the working directory up to `$HOME`; the nearest file wins.
3. Native-specific keys can live in the shared base or the `[native]` block (`[senpi]` is the legacy spelling).
4. `~/.omo/config.jsonc` is read only by the migration engine; it is not a runtime memory config.
5. `~/.omo/agent/settings.json` is the Senpi agent settings file (default provider/model, skills include/exclude), not the memory config.

The `memory` block defaults in 5.1.84:

| Key | Default | Notes |
| --- | --- | --- |
| `enabled` | `true` | Master switch |
| `agent` | `"auto"` | `"auto"` uses `auto_identity`; any other string is an explicit identity name |
| `auto_identity` | `"path"` | `"path"` or `"git"`; root only, not accepted under `memory.agents.<id>` |
| `reflection.enabled` | `true` | - |
| `reflection.trigger.step_count` | `25` | `0` disables the step trigger |
| `reflection.trigger.on_compaction` | `true` | - |
| `reflection.merge` | `"auto"` | `"auto"` or `"integration"` |
| `reflection.category` | `"quick"` | Child task category |
| `reflection.timeout_minutes` | `15` | Hard timeout |
| `reflection.max_concurrent_runs` | `1` | Machine-wide across identities; root only |
| `reflection.sandbox` | `"auto"` | `"auto"`, `"required"`, `"off"` |
| `nudge.enabled` | `true` | - |
| `nudge.every_user_turns` | `10` | - |
| `facts.enabled` | `true` | - |
| `facts.debounce_settles` | `4` | - |
| `facts.model` | unset | Optional explicit model |
| `dream.enabled` | `true` | - |
| `dream.idle_minutes` | `30` | `0` disables the idle trigger |
| `dream.min_hours_between` | `24` | - |
| `dream.shutdown_launch` | `true` | - |
| `dream.auto_select_max` | `5` | 1-10 |
| `dream.auto_select_max_chars` | `150000` | UTF-8 bytes |
| `people.enabled` | `true` | - |
| `people.max_entries` | `40` | 1-100 |
| `people.max_entry_chars` | `200` | 50-500 |
| `agreements.enabled` | `true` | - |
| `agreements.needs_human_threshold` | `3` | Minimum 1 |
| `agreements.max_items` | `64` | 8-256 |
| `soul.edit_notice` | `true` | - |
| `write_notice.enabled` | `true` | - |
| `sync.enabled` | `true` | E2EE sync needs sign-in and account sync |
| `sync.remote` | unset | Deprecated/ignored; use the git mirror command |
| `search.enabled` | `true` | Memory search |
| `recall.enabled` | `true` | Kibitzer sidecar |
| `recall.max_items` | `2` | 1-5 |
| `recall.category` | `"quick"` | - |
| `recall.event_caps` | `tool_args: 400`, `result_head: 600`, `assistant: 1500`, `prompt: 4000` | - |
| `recall.sidecar_max_tokens` | `48000` | Reseed at 60% |
| `recall.max_concurrent_wakes` | `2` | Machine-wide |
| `recall.tool_budget` | `8` | Per wake |
| `recall.query_expansion` | `false` | - |
| `project_scope.nudge` | `true` | - |
| `project_scope.recall` | `true` | - |
| `projection.max_entries_per_directory` | `0` | `0` lists every entry |
| `projection.max_bytes` | `40960` | Byte budget for the file list |
| `runtime.retention_days` | `7` | - |
| `runtime.abandoned_journal_days` | `14` | Requires `discard_unreflected_journals` |
| `runtime.completions_days` | `30` | - |
| `runtime.pass_budget_ms` | `60000` | Per identity maintenance pass |
| `runtime.discard_unreflected_journals` | `false` | - |
| `runtime.max_bytes` | `2147483648` (2 GiB) | Per identity; `0` unbounded |
| `compile_warn_tokens` | `30000` | System block warning threshold |
| `agents.<identity>` | `{}` | Per-identity overrides; excludes `auto_identity` and `reflection.max_concurrent_runs` |

`OMO_MEMORY_HOME` overrides the memory root (default `~/.omo/memory`). The default root is also shown in error messages and in `/sleeptime`.

### 7.4 Update mechanism

- The agent writes memory through the `memory` and `memory_apply_patch` tools. Writes acquire the cross-process `memory-write` lock, require a clean repository, validate paths, screen for secret-like content, and commit only the affected paths.
- Every write is a git commit. The real repo's log shows commits such as `chore: initialize empty local memory`, `feat(reflection): ...`, `merge(reflection): ...`, and `chore(dream): ...`; commit trailers include `Omo-Writer`, `Omo-Session`, `Omo-Turn`, `Generated-By`, `Omo-Facts-Batch` and `Omo-Agreement-Evicted`.
- The memory repo's `pre-commit` hook validates frontmatter and runs the memory hook; `commit-msg` refuses hand-written claim receipts; `post-commit` pushes to the configured mirror.
- The system prompt is compiled from a committed revision pinned per session (`projection-pin`), not from the dirty working tree. `/recompile` clears the prompt cache so the next agent run recompiles from HEAD; a new session or accepted compaction repins. A memory commit after the pin produces a `<memory_notice>` line, and the next repin includes the change.
- `system/*.md` changes are projected. External memory and skills are listed by name/description, not injected in full. `expires` frontmatter is evaluated at the pinned time, not the turn clock.
- Sync:
  - Push-only git mirror: `/memory-repository set <url>`, then `status` / `push`. The post-commit hook only pushes branch `main` when `omo.memoryRepository.url` is set.
  - E2EE device sync: `memory.sync.enabled` (default true) plus account sign-in and account sync. `omo-memory-sync.js` exports `joinAccount`, `enableSync`, `disableSync`, `openDeviceSync`, `approveDevice`, `loadTrustAnchor`, `resolveSpace`. This is separate from the git mirror.
- Retention and maintenance: a background pass at most once every 12 hours per identity, plus `omo doctor --fix` and a host sweep. It retains live sessions, in-flight runs, locks and the newest reflection run; it enforces `runtime.max_bytes` (2 GiB default) and the retention windows.

## 8. Native Agreements

### 8.1 Answer

Yes, native Agreements are suitable for long-term owner working agreements. They are already used that way on this machine: `system/agreements.md` has 38 items, 38 authored by the agent, 2 flagged `needs-human`, and counts up to `broken x10`.

They are a better fit than free-form prose for this purpose because they have stable IDs, explicit scope, an author, a break count, a status, and a prompt projection on every turn. The caveats are the fixed limits and the fact that the count is driven by the facts extractor's `record_agreement` calls (repeated corrections), not by an independent policy engine.

### 8.2 Storage format

File: `repo/system/agreements.md`.

Real example from this machine:

```markdown
---
description: Agreements - standing working agreements with my person, with how often each was broken
---
- [project] 推送后由我审查；审查通过前不要合并或关闭 PR，也不要关闭对应 issue。 <!-- id: 640ca9a50e; by: agent; n: 2; since: 2026-12-04; last: 2026-12-06; status: active -->
- [project] ... <!-- id: 70c7ac371b; by: agent; n: 3; since: 2026-12-07; last: 2026-12-07; status: needs-human -->
```

The `/agreements add` command writes a human item in the same shape:

```text
c0657a9a49  [project] [human] broken x0
  Test long-term agreement for isolated probe
  since 2026-12-09, last never
```

And the file line:

```markdown
- [project] Test long-term agreement for isolated probe <!-- id: c0657a9a49; by: human; n: 0; since: 2026-12-09; status: active -->
```

Fields:

- `id`: first 10 hex of the SHA-256 of the normalized text.
- `by`: `human` or `agent`.
- `n`: break/reaffirmation count.
- `since`: first date.
- `last`: last reaffirmation date, if any.
- `status`: `active` or `needs-human`.
- Scope is `[global]` or `[project]` in the line.

### 8.3 How it is loaded

`memory-core/src/agreements/render.ts` builds the compiled `<agreements>` section from `system/agreements.md`:

```text
<agreements>
<projection>$MEMORY_DIR/system/agreements.md</projection>
Standing agreements with your person: [scope] [author] [broken xN] text. NEEDS-HUMAN means it was broken past the threshold: do not break it again; if the task requires it, stop and ask.
- [project] [agent] [broken x2] ...
- [project] [agent] [broken x3] NEEDS-HUMAN: ...
</agreements>
```

This is part of the compiled memory block, so it is present on every turn (subject to the session's pinned revision and the normal repin rules). `/agreements add` commits the change and busts the prompt cache; the next agent run sees it.

### 8.4 Counts, immutability, cap and lifecycle

- `/agreements add [--project] <text>` creates a `by: human` item. Human items are immutable to automation: memory tools and `memory_apply_patch` refuse edits; reflection/dream completion fails on any change to `system/agreements.md`; the facts lane only counts them. Only `/agreements` can create, reword, ack or drop a human item.
- The facts extractor receives the current agreement list and a `record_agreement` tool (`new` | `reaffirm`). A repeated correction increments `n`; at `needs_human_threshold` (default 3) the status becomes `needs-human` and one notice is emitted.
- `max_items` default 64. At the cap, the ledger evicts only the oldest never-reaffirmed, unflagged agent item (reported as `Omo-Agreement-Evicted`), or refuses the new item. It never merges distinct rules.
- `ack <id>` resets `n` to 0 and status to `active`; it does not remove the item. `drop <id>` removes it.
- Text limit is 240 characters; HTML comment markers are rejected. The ledger is one line per item; no per-item expiry is implemented. Cleanup is by `ack` or `drop`, not by time.

### 8.5 Suitability caveats

- The count is a correction-count proxy. It counts reaffirmations recorded by the facts extractor, not every possible violation. A silent violation may not increment it.
- There is no per-item `expires` field. If you need time-bounded agreements, drop them manually or use a separate memory file with `expires` frontmatter.
- The 64-item and 240-character limits are real. Long policy text belongs in a reference note; the agreement line should be the short rule.
- Agent-authored items can be evicted at the cap; human-authored items cannot. If an agreement must survive forever, add it through `/agreements` (human) rather than letting the agent create it.

## 9. Do multiple git worktrees share one Memory Identity?

### 9.1 Answer

By default, no. The default `memory.auto_identity: "path"` derives the identity from the session's absolute working directory. Every worktree is a different directory, so every worktree gets its own identity and its own empty memory.

With `memory.auto_identity: "git"`, linked worktrees of one clone share the main checkout's identity. Bare-repo worktrees share the bare repo's identity. Clones and submodules do not share.

### 9.2 Isolated experiment

Setup: a normal git repo `repoA`, a linked worktree `repoA-wt`, a second worktree `repoA-wt2`, a clone `repoA-clone`, and subdirectories. Each case ran `/memfs init` with the 5.1.84 app bundle and `OMO_MEMORY_HOME` pointing at a fresh temp root; the identity directory name is the result.

| cwd | mode | identity created |
| --- | --- | --- |
| `repoA` | `path` | `repoa-5c825c6e` |
| `repoA/sub` | `path` | `sub-51a3edbc` |
| `repoA-wt` | `path` | `repoa-wt-43dcf88b` |
| `repoA-wt2` | `path` | `repoa-wt2-c86f87e7` |
| `repoA-clone` | `path` | `repoa-clone-e8630009` |
| `repoA` | `git` | `repoa-5c825c6e` |
| `repoA/sub` | `git` | `sub-51a3edbc` |
| `repoA-wt` | `git` | `repoa-5c825c6e` |
| `repoA-wt2` | `git` | `repoa-5c825c6e` |
| `repoA-wt/sub` | `git` | `sub-51a3edbc` (hash of main checkout `repoA/sub`) |
| `repoA-clone` | `git` | `repoa-clone-e8630009` (clone stays separate) |

Bare repo experiment:

| cwd | mode | identity |
| --- | --- | --- |
| `bare-wt` | `path` | `bare-wt-2ca163a8` |
| `bare-wt2` | `path` | `bare-wt2-5b811e7c` |
| `bare-wt` | `git` | `bare-9d38341b` (hash of `bare.git`) |
| `bare-wt2` | `git` | `bare-9d38341b` |
| `bare-wt/sub` | `git` | `sub-6cdda529` (hash of `bare.git/sub`) |

The hash is the first 8 hex of SHA-256 over the identity's hash source:

- `path` mode: `realpath(session cwd)`.
- `git` mode: the main checkout root, bare repo root, or that root plus the relative subdirectory.

For the normal repo, `sha256(realpath(repoA))[:8] = 5c825c6e`; for the clone, `sha256(realpath(repoA-clone))[:8] = e8630009`; for the bare repo, `sha256(realpath(bare.git))[:8] = 9d38341b`.

### 9.3 Real-world confirmation

`git worktree list` in the LiveScreen repo:

```text
/Users/songshiyao/projects/livescreen-v3          -> livescreen-v3-1117cfae
/Users/songshiyao/projects/livescreen-v3-fv2      -> livescreen-v3-fv2-b5409814
/Users/songshiyao/projects/livescreen-v3-fv2-archive -> livescreen-v3-fv2-archive-f596399a
```

Disk identities:

```text
livescreen-v3-1117cfae          (main checkout; the current session)
livescreen-v3-fv2-b5409814      (worktree)
```

The archive worktree has no identity directory, which is consistent with never having run a memory-enabled session there. This is the default path mode producing separate worktree identities in real use.

### 9.4 Caveats

- A session that is already bound keeps its recorded identity on rebind. Changing `auto_identity` affects new worktree sessions, not existing ones.
- A normal `.git` directory repo, a clone, a submodule, a directory outside git, and a `--separate-git-dir` clone without `core.worktree` keep the path-derived identity even in `git` mode.
- Put `auto_identity` in the user config if worktrees are created outside the main checkout (for example by Orca), because the project `.omo/omo.jsonc` may not be found.
- A main checkout opened through a symlinked path resolves differently from its worktrees; use an explicit `memory.agent` in that case.

## 10. `memory.auto_identity` details

### 10.1 Supported values and default

The schema enum is `["path", "git"]`; the default is `"path"`. It lives on the root `memory` block. The per-agent override schema excludes it, so it is root-only. The same root-only rule applies to `reflection.max_concurrent_runs` because it is a machine-wide queue setting.

### 10.2 Resolution mechanism

`resolveAutoIdentity(cwd, env, mode, probe)` in `memory-core/src/identity/resolve.ts` is the entry point. In the 5.1.84 bundle the function is `wj`:

- Validate a non-empty `cwd`.
- If `mode === "git"`, call `YP(cwd, gitLayout)`.
- Otherwise use `path.resolve(cwd)` and `path.basename(cwd)`.
- Build the ID as `${slug}-${sha256(hashSource).slice(0, 8)}`.
- Normalize the slug: NFKD, lowercase, non-letter/number runs to `-`, at most 40 chars; fall back to `agent` if empty.
- If `agents/<new-id>` or `agents/<legacy-id>` already exists, reuse the existing one.

`YP` reads the `.git` pointer file, `commondir`, the admin `gitdir` back-pointer and the common `config` (`core.worktree`, `core.bare`) without spawning git:

- If the resolved common dir basename is `.git`, the root is its parent (the main working tree) and the slug is that directory's basename.
- If `core.worktree` is set, that path is the root.
- If `core.bare` is true, the git dir itself is the root and the slug is its basename without `.git`.
- If the layout is unreadable, forged or ambiguous, return no git mapping and fall back to path.

This explains the experiment: linked worktrees of a non-bare repo resolve to the main checkout; bare-repo worktrees resolve to the bare repo; normal `.git` directories are not handled by `YP` and fall back to path.

### 10.3 Actual scope of `git` mode

| Layout | `git` mode result |
| --- | --- |
| Normal repo root (`.git` directory) | Same as path identity (repo root) |
| Normal repo subdirectory | Same as path identity (subdirectory), not unified to repo root |
| Linked worktree root | Main checkout identity |
| Linked worktree subdirectory | Main checkout identity for that subdirectory (`main/sub`) |
| Second/third linked worktree | Same main checkout identity |
| Bare repo worktree root | Bare repo identity (`bare-<hash of bare.git>`) |
| Bare repo worktree subdirectory | `sub-<hash of bare.git/sub>` |
| Clone (separate `.git` directory) | Separate path-derived identity |
| Submodule | Path-derived identity (docs) |
| Directory outside git | Path-derived identity |
| `--separate-git-dir` clone without `core.worktree` | Path-derived identity (docs) |

### 10.4 Isolated experiment evidence

All identities above were created by running `/memfs init` with the 5.1.84 app bundle in the test cwd and inspecting the `agents/` directory inside each fresh `OMO_MEMORY_HOME` (headless runs place it under `transient-runs/<token>/agents/`). The test repos and worktrees were under `/tmp/omo-bundle-research-a-memory/idtest` and `/tmp/omo-bundle-research-a-memory/baretest`. No real memory was touched.

Official docs and the installed changelog agree:

- v5.1.42 changelog: "Git worktrees of one repository can share the main checkout's memory. Set `memory.auto_identity: "git"` ... every linked worktree ... reads and writes the main checkout's memory instead of starting empty. ... the default `"path"` leaves behavior unchanged."
- `docs/reference/configuration.md`: "every worktree of one clone then reads and writes the main checkout's memory, and a subdirectory maps onto the same subdirectory of the main checkout. Worktrees of a bare repository share one memory named after the repository. Directories outside git, submodules ... keep the path-derived identity, and an explicit `agent` name always wins."

## 11. Memory Skills

### 11.1 Storage

Memory skills are normal Markdown skill files inside the memory repo:

```text
repo/skills/<name>/SKILL.md
```

They use YAML frontmatter with at least `name` and `description`, and may carry `version`. Example from the real repo:

```markdown
---
name: memory-discipline
description: This skill should be used when deciding whether and where to save memory. ...
version: 0.1.0
---
```

The real identity currently has 9 memory skills:

```text
cross-branch-merge-rehearsal
git-repo-consolidation-cleanup
github-actions-ci-gate-triage
memory-discipline
multi-round-spec-revision
omo-capability-audit
operator-runbook-verification
real-platform-soak-trial-observation
security-finding-triage
```

`/memory` lists them under "Skills (committed)". The memory repo's pre-commit hook enforces the skill directory shape and frontmatter. `/doctor` repairs a missing `name:` frontmatter line.

### 11.2 Discovery

`packages/omo-senpi/src/components/memory/skills-scope.ts` registers a `resources_discover` handler:

```ts
export function createMemorySkillsScopeHandler(options) {
  return (payload, eventCtx) => {
    if (!isResourcesDiscoverPayload(payload)) return undefined
    const sessionId = readSessionId(eventCtx)
    const context = options.resolveContext(sessionId)
    const skillsDir = memorySkillsDir(context) // join(identityPaths.repo, "skills")
    if (!existsSync(skillsDir)) return undefined
    const entry = acceptsScopedEntries(payload)
      ? { path: skillsDir, scope: "user" }
      : skillsDir
    return { skillPaths: [entry] }
  }
}
```

Behavior:

- On a host that advertises `scopedEntries: true`, the path is contributed as `{ path, scope: "user" }`; on an older host it is a plain path.
- The memory skills directory is added to the session's skill roots. In this session the system prompt's `<skill_roots>` includes:
  `/Users/songshiyao/.omo/memory/agents/livescreen-v3-1117cfae/repo/skills`
  as root `r5`.
- Skill name collisions are first-path-wins; extension-provided paths are appended after the existing CLI/project/user/builtin discovery set, so memory skills load additively and yield on collision rather than displacing a built-in skill.
- Newly committed skills are picked up on the next `session_start` (reason "startup") or `/reload` (reason "reload").
- A missing `skills/` directory contributes nothing, avoiding a startup diagnostic for a first-run identity.

### 11.3 Usage and maintenance

- `runtime/skills-usage.json` tracks per-skill read counts and last-used timestamps. The real ledger currently has entries for `memory-discipline`, `github-actions-ci-gate-triage` and `verified-evidence-archive`.
- The Dream skill-audit phase reads this ledger. Unused skills (90+ days or no entry) are deprecation candidates for the report; they are not deleted on usage evidence alone. Contradicted skills can be updated/extended/deprecated in place.
- `/doctor` scans skill frontmatter and repairs missing `name:` lines; the memory repo hooks enforce the rest.
- Memory skills are user data, not harness payload. They live in the git repo, are committed like other memory, and sync with the memory repo.

## 12. Verified commands appendix

### 12.1 Version and environment

```text
$ ~/.local/bin/omo --version
omo 5.1.58 (engine: senpi 2026.11.2-1; scheme nodef)

$ /Applications/OmO.app/Contents/Resources/omo-runtime/darwin-arm64/omo --version
omo 5.1.84 (engine: senpi 2026.11.23) [account-adopt=omo-account-v1]

$ echo "$OMO_BIN"
/Applications/OmO.app/Contents/Resources/omo-runtime/darwin-arm64/omo
$ echo "$OMO_NATIVE_SURFACE"
desktop
```

CLI help has no memory subcommand:

```text
$ omo --help
Usage: omo [options] [message...]
       omo <command> [args]
Commands: setup, doctor, update, daemon, thread, login, logout, whoami, sync, account
Options: --version, -v, --help, -p, --print, --mode <json|rpc>, --session <file>
```

Memory commands are session slash commands. Running `omo memory --help` in the terminal is treated as a prompt, not a CLI subcommand.

### 12.2 Source hashes (5.1.84 app bundle)

```text
e1d289e2cfbd3a0b22372256af5cae4b1f5babf8e0699dfcc0866308c070ef27  extensions/omo.js
88b137e4112c013f3d07e1b89c5d1c9c0437371f059dd120c229a468688e8392  extensions/omo-memory-commands.js
cc362af389485eea5bc220879128242abb536b916cdfae0787be26ca7ca539c0  extensions/omo-memory-sync.js
66ba07e83363a65555e9231da44083c9e33111bdcd7f63fec66c30762f85c8ae  extensions/omo-memory-palace.js
664dde92d01965df38cf6e553b3397a9a0a83f213480b55811f6ad59fc7a1fd9  extensions/omo-memory-memfs.js
8e4749be3cb31ebfc8ece872f2f29e1d56501d8baf2a6606cd37b695277efec5  extensions/omo-memory-doctor.js
```

### 12.3 Real command invocation events

Command run:

```bash
env -i HOME="$HOME" PATH="$PATH" OMO_MEMORY_HOME=/tmp/omo-bundle-research-a-memory/cmdprobe4/mem \
  /Applications/OmO.app/Contents/Resources/omo-runtime/darwin-arm64/omo \
  --no-session --mode json -p "/<command>"
```

Every row below exited 0 and emitted a `command_invocation` event naming the command and the app-bundle extension path:

| Command | Exit | Event |
| --- | --- | --- |
| `/memfs init` | 0 | `command_invocation` name `memfs` |
| `/memory` | 0 | `command_invocation` name `memory` |
| `/sleeptime` | 0 | `command_invocation` name `sleeptime` |
| `/facts` | 0 | `command_invocation` name `facts` |
| `/agreements list` | 0 | `command_invocation` name `agreements` |
| `/doctor` | 0 | `command_invocation` name `doctor` |
| `/reflect --conversation x` | 0 | `command_invocation` name `reflect` |
| `/dream --conversation x` | 0 | `command_invocation` name `dream` |
| `/memory-repository status` | 0 | `command_invocation` name `memory-repository` |
| `/recompile` | 0 | `command_invocation` name `recompile` |
| `/search foo` | 0 | `command_invocation` name `search` |

The JSON event includes the source path, for example:

```json
{"type":"command_invocation","command":{"name":"memfs","source":"extension","sourceInfo":{"path":"/Applications/OmO.app/Contents/Resources/omo-runtime/darwin-arm64/plugin/extensions/omo.js","source":"cli","scope":"system","origin":"top-level","baseDir":"/Applications/OmO.app/Contents/Resources/omo-runtime/darwin-arm64/plugin"},"syntax":"slash"}}
```

Headless JSON mode does not print `ui.notify` output. The command handlers still run; the outputs below were captured by calling the same installed handlers with a stub UI.

### 12.4 `/sleeptime` output

```text
# Sleeptime reflection: direct-probe-00000000

Reflection: on
Step trigger: every 25 steps
On compaction: on
Merge policy: auto
Category: quick
Timeout: 15 minutes
Sandbox: auto

Nudge: on
Nudge every: every 10 turns

Facts: on
Facts debounce: debounce 4 settles

Dream: on
Dream idle: idle 30 minutes
Dream spacing: min 24h between
Dream shutdown: shutdown launch on
Dream select: select max 5
Dream select chars: max 150000 chars

People: on
People entries: max 40 entries
People chars: max 200 chars

Soul: edit notice on

Edit /tmp/omo-bundle-research-a-memory/direct/omo.jsonc under memory.reflection, or memory.agents.direct-probe-00000000 for this identity only.
Reflect now: /reflect [--recent N | --conversation <ids>] [focus]
Dream now: /dream [--auto|--recent N|--conversation <ids>] [focus]
```

### 12.5 `/reflect` direct output and request

Input: `/reflect --conversation s1,s2,s3,s4,s5,s6,s7`

Output:

```text
reflection run run-reflect-1 reserved (conversations s1, s2, s3, s4, s5, s6, s7); it starts at the next idle boundary
```

Captured request:

```json
{
  "conversationIds": ["s1", "s2", "s3", "s4", "s5", "s6", "s7"]
}
```

Input with `--recent 3` and focus text:

```text
/reflect --conversation s1,s2,s3,s4,s5,s6,s7 --recent 3 focus text
```

Output included both scopes:

```text
reflection run run-reflect-1 reserved (recent 3; conversations s1, s2, s3, s4, s5, s6, s7; focus "focus text"); it starts at the next idle boundary
```

Captured request:

```json
{
  "focus": "focus text",
  "recentN": 3,
  "conversationIds": ["s1", "s2", "s3", "s4", "s5", "s6", "s7"]
}
```

### 12.6 `/dream` direct output and request

Input: `/dream --conversation s1,s2,s3,s4,s5,s6,s7`

Output:

```text
dream run run-dream-1 reserved
```

Captured request:

```json
{
  "conversationIds": ["s1", "s2", "s3", "s4", "s5", "s6", "s7"]
}
```

Input `/dream --recent 7` against an empty isolated transcripts directory returned:

```text
--recent found no unreflected conversations
```

This is the expected empty-journal result, not a command failure.

### 12.7 `/facts` direct output

```text
# Facts pipeline: proj-c4923ff4

queued: 0 pending
no failing batches
```

### 12.8 `/agreements` direct output and file format

Input: `/agreements add --project Test long-term agreement for isolated probe`

Output:

```text
c0657a9a49  [project] [human] broken x0
  Test long-term agreement for isolated probe
  since 2026-12-09, last never
```

File written in the isolated repo:

```markdown
---
description: Agreements - standing working agreements with my person, with how often each was broken
---
- [project] Test long-term agreement for isolated probe <!-- id: c0657a9a49; by: human; n: 0; since: 2026-12-09; status: active -->
```

Note: in the direct-handler probe the git commit step failed with a Bun `EBADF` from the stub environment, so the file was left uncommitted in `/tmp`. The real memory repo's hooks and commits are present, and the command handler's commit path is in `bm()` and `commitMemoryWrite`. Do not treat the probe's uncommitted file as the product's commit behavior.

### 12.9 `/memfs init` real engine result

Command:

```bash
env -i HOME="$HOME" PATH="$PATH" OMO_MEMORY_HOME=/tmp/omo-bundle-research-a-memory/idtest/mem-path-repo \
  /Applications/OmO.app/Contents/Resources/omo-runtime/darwin-arm64/omo \
  --session-dir /tmp/omo-bundle-research-a-memory/idtest/sessions-path-repo \
  --mode json -p "/memfs init"
```

Exit 0. Headless sessions use a transient run root, so the created repo path is:

```text
/tmp/omo-bundle-research-a-memory/idtest/mem-path-repo/transient-runs/mxfl2yay-41781-ipf4pf/agents/repoa-5c825c6e/repo
```

Git log:

```text
a1e5def chore: initialize empty local memory
```

Identity: `repoa-5c825c6e`, which matches `sha256(realpath(/tmp/.../idtest/repoA))[:8] = 5c825c6e`.

### 12.10 Real memory repository evidence

```text
$ cd ~/.omo/memory/agents/livescreen-v3-1117cfae/repo
$ git log --oneline -4
d42b4b2 merge(reflection): dream reflection-run-150
117b877 chore(dream): rebalance system/ memory tier and refresh the human record
0b0e75f merge(reflection): step-count reflection-run-149
1de2731 feat(reflection): extend the CI gate skill and record the V3.1 RC close-out

$ git status --short
(empty)

$ git remote -v
(empty)
```

Agreements ledger:

```text
$ grep -c '^- \[' system/agreements.md
38
$ grep -c 'status: needs-human' system/agreements.md
2
$ grep -c 'by: human' system/agreements.md
0
$ grep -c 'by: agent' system/agreements.md
38
```

Hooks:

```text
repo/.git/hooks/pre-commit   frontmatter and memory hook
repo/.git/hooks/commit-msg   claim-receipt/provenance validation
repo/.git/hooks/post-commit  push to omo.memoryRepository.url when configured
```

The pre-commit hook points at the 5.1.84 app runtime:

```text
omo_hook_runtime='/Applications/OmO.app/Contents/Resources/omo-runtime/darwin-arm64/omo'
omo_hook_script='/Applications/OmO.app/Contents/Resources/omo-runtime/darwin-arm64/plugin/extensions/memory-run-supervisor.mjs'
```

### 12.11 Real historical journal

```text
~/.omo/memory/agents/livescreen-v3-1117cfae/runtime/transcripts/01a250fe-2416-7000-83b4-43bbaffe12aa/
  transcript.jsonl  3512155 bytes
  state.json        total_completed_steps 613
                    reflected_completed_steps 613
                    steps_since_last_successful_reflection 0
                    unreflected_bytes 0
                    reflected_through_byte_offset 3512155
```

This is the input shape `/reflect --conversation 01a250fe-2416-7000-83b4-43bbaffe12aa` would read. We did not run that command against the real identity because it would launch a real reflection child and write memory.

## 13. Source index

### 13.1 Installed 5.1.84 app bundle

| File | Key symbols |
| --- | --- |
| `plugin/extensions/omo.js` | `wj` / `YP` (auto identity), `$7` (dream runtime), `Os=Po({...})` (memory config defaults), `Ase` (resources_discover memory skills handler), command registrations for `memfs`, `doctor`, `palace`, `people`, `memory`, `remember`, `init`, `recompile`, `memory-repository`, `sleeptime`, `reflect`, `dream`, `search`, `facts`, `agreements` |
| `plugin/extensions/omo-memory-commands.js` | `runMemoryCommand` (`m$`), `memoryCommandHandler` (`p$`), `registerCommand("reflect")`, `registerCommand("dream")`, `registerCommand("sleeptime")`, `registerCommand("agreements")`, `registerCommand("facts")`, `registerCommand("memory")`, `registerCommand("search")`, `registerCommand("memory-repository")`, `registerCommand("recompile")`, `registerCommand("remember")`, `registerCommand("init")` |
| `plugin/extensions/omo-memory-memfs.js` | `runMemfs` (`ra`), `var ta={status,...}` |
| `plugin/extensions/omo-memory-doctor.js` | `runDoctor` (`Bm`) |
| `plugin/extensions/omo-memory-palace.js` | `runPalaceCommand` (`ka`), `runPeopleCommand` (`Kl`) |
| `plugin/extensions/omo-memory-sync.js` | `joinAccount`, `enableSync`, `disableSync`, `openDeviceSync`, `approveDevice`, `loadTrustAnchor`, `resolveSpace` |
| `plugin/extensions/dream-persona.md` | Dream subagent instructions; reads `$TRANSCRIPT_PATH` and the memory filesystem |
| `plugin/extensions/reflection-persona.md` | Reflection subagent instructions; reads the conversation payload and updates memory/skills |
| `plugin/extensions/kibitzer-persona.md` | Kibitzer read-only recall judge instructions |
| `plugin/CHANGELOG.md` | Worktree memory sharing at #9659, agreements at #10780, lazy memory commands at #10860/#10902 |

### 13.2 Upstream TypeScript sources (inspected, same behavior)

| File | Key symbols |
| --- | --- |
| `packages/memory-core/src/identity/resolve.ts` | `resolveAutoIdentity`, `resolveMemoryIdentity` |
| `packages/memory-core/src/identity/git-layout.ts` | Git layout probing |
| `packages/memory-core/src/reflection/machine.ts` | `evaluateTransitions`, manual branch, `REFLECTION_PENDING_MAX_CONVERSATIONS=32`, `REFLECTION_PENDING_MAX_BYTES=4MiB` |
| `packages/memory-core/src/journal/store.ts` | `captureReflectionSnapshot`, returns null when the journal does not exist |
| `packages/memory-core/src/agreements/render.ts` | `renderAgreementsSection`, `[scope] [author] [broken xN]` format |
| `packages/memory-core/src/agreements/record.ts` | `parseAgreementRecord`, `new`/`reaffirm`, `source` validation |
| `packages/memory-core/src/agreements/mutate.ts` | Count increment, needs-human threshold, cap eviction |
| `packages/memory-core/src/compile/` | Prompt compilation from committed revision, projection pin, expiry |
| `packages/omo-senpi/src/components/memory/commands/reflect.ts` | `/reflect` parsing, `parseConversationIds` |
| `packages/omo-senpi/src/components/memory/commands/dream.ts` | `/dream` parsing, `--auto`, `--recent`, `--conversation`, `--from`, `--to` |
| `packages/omo-senpi/src/components/memory/dream-selector.ts` | `loadConversations`, `selectRecentDreamConversations`, `selectLoadedConversations` |
| `packages/omo-senpi/src/components/memory/dream-trigger-fire.ts` | Dream gate: enabled, shutdown, minimum spacing, volume floor |
| `packages/omo-senpi/src/components/memory/trigger-wiring.ts` | Reflection triggers on `agent_settled` and `session_compact` |
| `packages/omo-senpi/src/components/memory/skills-scope.ts` | `createMemorySkillsScopeHandler`, `resources_discover` |
| `packages/omo-senpi/src/components/memory/kibitzer/` | Kibitzer sidecar, delivery, wake policy |
| `packages/omo-senpi/src/components/memory/facts-*` | Facts queue, debounce, run, failure backoff |
| `packages/omo-senpi/src/components/memory/worker/` | Reflection/dream child runner, completion, failure policy |
| `packages/omo-senpi/src/components/memory/AGENTS.md` | Component anatomy and deliberate constants |
| `packages/memory-core/AGENTS.md` | Memory-core invariants |

### 13.3 Official documentation links

- Configuration reference, Memory section:
  https://github.com/code-yeongyu/oh-my-openagent/blob/HEAD/docs/reference/configuration.md
- `omo.json` reference, `memory` (Native harness):
  https://github.com/code-yeongyu/oh-my-openagent/blob/HEAD/docs/reference/omo-json.md
- Memory-core architecture:
  https://github.com/code-yeongyu/oh-my-openagent/blob/dev/packages/memory-core/AGENTS.md
- Memory commands:
  https://github.com/code-yeongyu/oh-my-openagent/blob/dev/packages/omo-senpi/src/components/memory/commands/AGENTS.md
- Memory component:
  https://github.com/code-yeongyu/oh-my-openagent/blob/dev/packages/omo-senpi/src/components/memory/AGENTS.md
- v5.1.42 worktree memory sharing:
  https://github.com/code-yeongyu/oh-my-openagent/releases/tag/v5.1.42
- v5.1.45 lazy memory commands:
  https://github.com/code-yeongyu/oh-my-openagent/releases/tag/v5.1.45
- v5.1.41 agreements:
  https://github.com/code-yeongyu/oh-my-openagent/releases/tag/v5.1.41

Caveat: the upstream `HEAD`/`dev` docs can describe features newer than the installed 5.1.84. The installed bundle and the isolated experiments are authoritative for this machine. Where docs and installed source disagree (for example `/doctor` flag surface), the note follows the installed bundle.

## 14. UNVERIFIED and open items

1. **UNVERIFIED: End-to-end reflection over a real historical session**. The input journal, command parsing, request construction and snapshot path are verified. A real reflection child was not launched against the real identity because it would write memory and spend model budget.
2. **VERIFIED LIMITATION, not UNVERIFIED: `--recent N` as a selector**. In 5.1.84 and 5.1.58, `recentN` has no consumer beyond request construction/merge/serialization. It is a no-op for selecting recent sessions. Re-check in a later version.
3. **UNVERIFIED: E2EE memory sync state**. `memory.sync.enabled` defaults to true, and `omo-memory-sync.js` exposes the account/device functions. The real repo has no git remote, and no account sync status was checked. Whether this device has joined a sync stream is not verified.
4. **UNVERIFIED ASPECT: `/memory` and `/doctor` UI output**. The commands are registered and invoked (JSON `command_invocation`). Headless JSON mode suppresses `ui.notify`. `/memory`'s output format was read from `omo-memory-commands.js` (`# Memory: ...`, HEAD, system bodies, external memory, skills, uncommitted changes); it was not captured as a live UI string.
5. **UNVERIFIED ASPECT: `/agreements` real-engine commit**. The isolated direct handler wrote the file but the Bun stub environment failed at the git commit step (`EBADF`). The real memory repo has engine-created commits and hooks; the command's commit path (`bm()`, `commitMemoryWrite`) is source-verified but not reproduced end-to-end in the isolated harness.
6. **UNVERIFIED ASPECT: automatic timing**. Idle 30-minute and shutdown dream triggers are source-verified; no 30-minute wait or shutdown cycle was run in this research. The Dream timer/gate code is explicit.
7. **UNVERIFIED: OpenCode edition history**. The inspected upstream HEAD OpenCode adapter has no memory component. An older `oh-my-opencode` v4 npm release may have had different memory behavior; it is not installed here and was not verified.
8. **UNVERIFIED: bare-repo identity in production**. The isolated bare-repo experiment produced `bare-9d38341b` for both worktrees; this matches the source/documentation, but the machine's real LiveScreen repo is not bare, so only the isolated result applies.
9. **UNVERIFIED ASPECT: `/dream --recent 7` with real data**. The default `auto_select_max` is 5, so at most 5 conversations are selected. This is source-verified; it was not run against the real multi-hundred-journal corpus to avoid a real dream write.
10. **UNVERIFIED ASPECT: `/search` indexing**. The command searches past Senpi session transcripts, but its exact index/cache behavior across all session directories was not measured. It is not the memory-repo search.

## 15. Bottom line

- The current desktop runtime (5.1.84) has a full Native memory system: `/memory`, `/memfs`, `/remember`, `/init`, `/doctor`, `/recompile`, `/memory-repository`, `/sleeptime`, `/reflect`, `/dream`, `/search`, `/people`, `/facts`, `/agreements` and `/palace`.
- `/reflect` can target historical sessions by conversation ID and can carry seven IDs in one request, but only if their journals exist under the bound identity. `--recent N` is not a working historical selector in this build.
- `/dream` reads historical sessions and saved memory; it is a consolidation/audit pass over transcripts plus the memory filesystem.
- Default worktree identity is per worktree. Set `memory.auto_identity: "git"` to share the main checkout's memory across linked worktrees; clones and submodules stay separate.
- Native Agreements are suitable for long-term owner rules and are already used that way (38 items, 2 needs-human), with the limits and caveats above.
- All of the listed memory features are Native/Senpi-only in this install. `/review work` is a skill trigger, not a slash command.
