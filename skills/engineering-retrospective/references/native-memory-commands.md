# Native memory commands reference

This file supports `engineering-retrospective`. It records what the native reflection, dream, memory and session commands can do, where their evidence lives, and which results are real runs rather than reservations or handler probes.

Placeholders: `<identity>` is the memory identity root, `<memory-home>` is the memory home that contains `agents/<identity>`, `<agent-dir>` is the agent runtime directory, `<run-id>` is the id printed by the command, and `<scratch>` is a directory outside the repository.

## 1. Identity and journal

The memory identity is per directory or per git root, depending on `memory.auto_identity`. The default is `path`, so linked worktrees get separate identities. `git` mode shares linked worktrees of one clone; clones and submodules stay separate.

A conversation is journaled at:

```text
<identity>/runtime/transcripts/<conversation-id>/
  transcript.jsonl
  state.json
```

The journal is the input for `/reflect --conversation` and `/dream --conversation`. If the journal is missing, the command contributes no snapshot for that ID. `/reflect` has no `--from`. `/dream --from transcript:<path>` is the only native import path for a non-journaled transcript.

Check the journal before the command:

```bash
test -f <identity>/runtime/transcripts/<conversation-id>/transcript.jsonl
test -f <identity>/runtime/transcripts/<conversation-id>/state.json
```

## 2. Command support

| Command | Exact form | What it does | What it does not do |
| --- | --- | --- | --- |
| Reflect current | `/reflect [focus]` | Reflects the current conversation | Does not select a historical session |
| Reflect history | `/reflect --conversation <id1>,<id2>,...` | Carries all IDs in one request; the journal must exist for each | Does not import a raw session file; does not start from a one-shot CLI |
| Reflect recent | `/reflect --recent <n>` | Records `recentN` in the request metadata | Is not a historical selector; no consumer selects N sessions |
| Dream history | `/dream --conversation <id1>,<id2>,...` | Consolidates journaled conversations and the memory filesystem | Does not import a non-journaled file |
| Dream recent | `/dream --recent <n>` | Selects recent conversations with a real selector | Is capped by `dream.auto_select_max` (default 5) even when N is larger |
| Dream import | `/dream --from transcript:<path>` | Imports one transcript that is not journaled | Is not available for reflection |
| Dream auto | `/dream --auto` | Uses the automatic selection path | Does not prove a run started |
| Memory | `/memory` | Shows identity, repo, HEAD and committed system memory | Output is `ui.notify`; headless JSON suppresses it |
| Memfs | `/memfs status` | Shows repo HEAD, working tree and mirror state | Does not import a seed or start a reflection |
| Agreements | `/agreements list\|add\|ack\|drop` | Reads and edits the agreement ledger | Automation cannot change a human-owned agreement; the durable identity commit path is not verified |
| Sleeptime | `/sleeptime` | Shows reflection, facts, dream and people settings | Does not start a reflection or a dream |
| Search | `/search <query>` | Searches past Senpi agent-store sessions under `<agent-dir>/sessions` | Does not cover the desktop session store; does not search the memory repository |

Additional verified limits:

- `/reflect --recent N` has no selector consumer in either the desktop or standalone build. It records the value and reflects the current conversation or the explicit IDs.
- `/dream --recent N` is capped by `dream.auto_select_max`. `--conversation` bypasses the auto cap.
- A reflection request with seven IDs is one request carrying seven IDs, not seven runs. The pending slot is bounded (32 conversations and 4 MiB of JSON in the observed build).
- A missing journal contributes no snapshot. The command does not infer a transcript from the ID.

## 3. Reservation, run and handler

These are three different events. Do not collapse them into "the reflection ran".

| Event | Evidence | What it proves |
| --- | --- | --- |
| Handler invocation | A `command_invocation` event, exit 0, or stub output | The command was parsed and the handler was reached. It does not prove a run. |
| Reservation | Receipt text: `reflection run <run-id> reserved (conversations ...); it starts at the next idle boundary` or `dream run <run-id> reserved` | The runtime accepted the request and queued it. It does not prove a child started. |
| Run | A run directory with `final.json`, a child JSONL and a memory commit | A child started and produced a result. Only this can support a success claim. |

Rules:

- A one-shot CLI (`--mode json -p "/reflect ..."`) exits before the idle boundary. It prints the reservation and creates no run directory. That is a reservation, not a run.
- A handler probe with a stub UI and stub reflection or dream sinks is a parsing and request-construction test. It is not a run.
- A live TUI or a session that stays alive past the idle boundary is the designed path for a real run.
- A successful run needs `final.json` with `outcome: merged`, a child model response without an error stop, and a memory commit. If one is missing, the run is `UNVERIFIED` or failed.

## 4. Run result verification

Use the run id from the receipt and inspect the run directory. For reflection the observed layout is:

```text
<identity>/runtime/reflection/runs/<run-id>/final.json
<identity>/runtime/reflection/runs/<run-id>/child-exit.json
<identity>/runtime/reflection/runs/<run-id>/child-stderr.log
<identity>/runtime/reflection/runs/<run-id>/ledger.json
<identity>/runtime/reflection/park.json
```

The dream run uses the runtime's dream run directory. Read the path from the command output or the run ledger; do not invent a path.

Checklist:

1. `final.json` exists and its `outcome` is `merged`. A `failed`, `aborted` or missing outcome is not success.
2. The child JSONL shows a `model_change` to the resolved model and no `stopReason=error`. A child that exited before a model response proves a launch, not a reflection.
3. `child-exit.json` shows the attempt and exit code. A non-zero code with `timedOut: false` is a child failure, not a timeout.
4. The memory repository has a new commit whose subject starts with `merge(reflection):` or `chore(dream):`. The commit must be in the bound identity's repo, not in a scratch copy.
5. The real memory repository HEAD changed from the recorded base SHA, and the working tree is clean.
6. The final.json, child JSONL and memory commit agree on the run id or conversation IDs.

If any check is missing, record `UNVERIFIED` and the exact missing item. Do not say "reflection works" or "dream consolidated the history".

## 5. Failure park

A blocked or failed run writes a park record. Read the whole record before deciding the cause:

```text
<identity>/runtime/reflection/park.json
```

Fields seen in a real park: `streak`, `firstFailureAt`, `lastFailure.runId`, `lastFailure.at`, `lastFailure.reason`, `lastFailure.retryable`, `lastFailure.detail`, `parkedAt`. A `reason: child_exit` with a provider error in `detail` is a child failure, not a missing journal.

Also read:

```text
<identity>/runtime/reflection/runs/<run-id>/ledger.json
<identity>/runtime/reflection/runs/<run-id>/final.json
<identity>/runtime/reflection/runs/<run-id>/child-exit.json
<identity>/runtime/reflection/runs/<run-id>/child-stderr.log
```

Rules:

- A 403, 429 or quota error is a current access state. Do not write it into a global rule or treat it as a permanent product limit.
- The configured default or the owner's model instruction does not prove the effective route. The child JSONL and the ledger record the model that actually ran. Record both the category and the actual model id.
- A manual reflection bypasses the automatic park gate but does not grant model access. Fix the provider access before retrying.
- Do not infer a failure from a missing output file alone. Read the park, the ledger and the child logs.

## 6. Isolation

A probe or a real run can write memory. Isolate it unless the owner approved the real identity:

```bash
env -i HOME="$HOME" PATH="$PATH" \
  OMO_MEMORY_HOME=<scratch>/mem \
  <omo-binary> --no-session --session-dir <scratch>/sessions \
  --mode json -p "/memfs status"
```

Rules:

- Use a fresh `OMO_MEMORY_HOME` and a fresh `--session-dir` for every probe.
- Do not point a probe at the real memory home, the real session store or the live workspace's `.omo` directory.
- Before and after any probe that touches a real repository, run `git status --short` and `git rev-parse HEAD`. Record both.
- A transient identity under a run root is not the durable identity. Check the path before claiming a durable write.
- For a real run, either use an isolated identity or get the owner's approval to write the real memory repo.

## 7. Session listing and reading

- `thread list --all-scope --json` is capped (202 rows in the observed snapshot) and reports `inactive_dropped`. It is not a complete history index.
- `thread read` on a live thread returns the live host's current context view, which may be compacted. The raw JSONL is the source for the full transcript.
- A short thread prefix can return `not_found`. Use the exact full `thread` value from the list.
- `coding-agent-sessions` is the broad finder across agent stores. Its finder parses Codex `thread_spawn` but not Senpi `spawnedBy`; the `parent_id` is null for these sessions. Parse the project task store and `session.spawnedBy` directly for child links.
- `/search` covers the Senpi agent store, not the desktop `omo-sessions` store and not the memory repo. Use the raw desktop JSONL and `grep` when the target is there.

## 8. What not to claim

- "The reflection ran" when all you have is a handler exit 0, a reservation or a stub sink.
- "The dream consolidated the history" when no journal or `--from` import existed.
- "The model is accessible" from a config value, a model list or a task receipt. A real child response is the evidence.
- "The session was reflected" when the journal is missing and the run directory is absent.
- "`/search` covers the desktop store" or "`/search` searches memory". It does neither.
- "The durable identity committed the agreement" when only an isolated copy committed. The durable commit path is not verified.
