---
name: engineering-retrospective
description: Use when the owner asks for a retrospective, lessons, a memory or agreement update, or a reviewable proposal from one or more past sessions, and the evidence must come from real transcripts and native memory rather than an invented reflection run.
---

# Engineering Retrospective

This skill turns one session or a set of sessions into evidence-backed lessons and a reviewable update proposal. It routes the work to `coding-agent-sessions` for finding and reading transcripts, to the native `/reflect`, `/dream`, `/memory` and `/agreements` commands where they actually support the task, and to `task` subagents only when the native path cannot process the volume. It does not write memory, rules or agreements before the owner approves the proposal.

The flow is: session list, read-only transcript, native `/reflect` and `/dream` support check, lesson extraction, dedupe, A-G classification, update proposal, owner approval, version record.

## When to use

- The owner asks for a retrospective, lessons, a memory update or a rule, skill or agreement update.
- A milestone ended and the next round should not repeat the same failures.
- A session contains an owner correction that should become a durable preference or agreement.
- A batch of sessions needs a coverage audit before the lesson registry changes.
- An existing lesson, rule or memory item needs evidence, dedupe or retirement.

## When not to use

- A mid-task status update is enough. Report the current state instead.
- The session is still running and its outcome is unsettled. Wait for a closed unit or a later turn.
- A code review, diff review or test run is requested. Use `review-work`, `code-review` or `tdd`.
- A single fact lookup has no lesson and no update. Use the memory store or the transcript directly.
- The owner wants the current session's behavior changed now. That is a rule update with its own approval path, not a retrospective of history.

## Preconditions

- The session IDs or a selection rule: date range, project, task or owner request.
- The memory identity that owns the journals, when native commands are used.
- The scope: this project only, or cross-project.
- The privacy and redaction rules for the output.
- The current lesson registry, memory files, rules, preferences, `AGENTS.md` and skills, for dedupe.
- A scratch directory for extracts under `/tmp` or the project's documented scratch path.
- The owner who will approve the update, and the exact approval channel.
- If a field is missing, stop before extracting lessons. Do not fill the scope by guessing.

## Scale modes

| Mode | Scope | Output |
| --- | --- | --- |
| LIGHT | One session, one question | A short lesson note with locators, no registry rewrite |
| STANDARD | A few sessions or one project phase | Lesson registry delta, dedupe and an update proposal |
| COMPLEX | A batch of large sessions across projects | Coverage table, registry delta, conflict resolution, independent review and a version record |

Rules:

- Do not run the COMPLEX batch on a single question.
- Do not skip locators on a COMPLEX batch.
- A higher project risk tier can raise the mode, never lower it.
- The native commands are not a shortcut around the evidence. A reservation is not a run.

## What the native commands can and cannot do

This table is the contract for this skill. Do not present a capability that is not in it. The full command record is in [references/native-memory-commands.md](references/native-memory-commands.md).

| Command | Can | Cannot |
| --- | --- | --- |
| `/reflect [focus]` | Reflect the current conversation; `--conversation <ids>` accepts a comma-separated list of history IDs and carries all IDs in one request | Reflect a session with no journal under the bound identity; `--recent N` is not a historical selector; there is no `--from`; a one-shot CLI only reserves the run |
| `/dream` | `--conversation <ids>`, `--recent N`, `--from transcript:<path>`, `--auto`; reads transcripts plus the memory filesystem and consolidates memory | Import a transcript without `--from`; bypass `dream.auto_select_max` for `--recent`; start a real background run from a one-shot CLI that exits |
| `/memory` | Show the identity, repo, HEAD and committed system memory | Print its `ui.notify` output in headless JSON mode; a live TUI or stub UI is needed |
| `/memfs status` | Show the repo HEAD, working tree and mirror state | Import a seed or start a reflection |
| `/agreements` | List, add, ack and drop agreements; the ledger is projected into the prompt | Let automation change a human-owned agreement; a durable-identity commit path is not verified here |
| `/sleeptime` | Show reflection, facts, dream and people settings | Start a reflection or a dream |
| `/search` | Search past Senpi agent-store session transcripts under the agent sessions directory | Search the desktop session store or the memory repository |
| `thread list`, `thread read` | List live and resumable threads; read a live view or a `session_jsonl` | Return a complete history index; a live view may be compacted; a short prefix can be `not_found` |
| `coding-agent-sessions` | Find and read sessions across agent stores; its finder is the broad path | Parse the Senpi `spawnedBy` parent link; parse the task store and `session.spawnedBy` directly |

**Exact capability boundary:**

- `/reflect --conversation <ids>` and `/dream --conversation <ids>` work only for sessions whose journals exist under the bound identity. The journal path is `<identity>/runtime/transcripts/<conversation-id>/transcript.jsonl`.
- `/reflect --recent N` is not a historical selector. It records `recentN` in the request and reflects the current conversation or the explicit `--conversation` IDs.
- A one-shot CLI reserves a reflection or dream but does not start the background run. The run starts at the next idle boundary, and a process that exits before that boundary creates no run directory.
- A handler invocation with a stub UI or stub sinks is not a real reflection or dream run. It proves parsing and request construction only.
- A real run is proven by `final.json` with `outcome: merged`, a successful child model response and a memory commit. Without all three, the run is `UNVERIFIED` or failed.

## Minimal steps

1. **Define the scope and the mode.** Read the owner request and the current registry header with `read`. Record the session IDs or selection rule, the time window, the project scope, the redaction rules, the mode (LIGHT, STANDARD or COMPLEX) and the approval owner. Stop if the scope is still moving.
2. **List the sessions.** Use `thread_list` or `thread list --all-scope --json` and keep the exact full `thread` value for each target. Record the row cap and `inactive_dropped`. For sessions outside the list, use `coding-agent-sessions` to find the raw `thread-<id>-*.jsonl` by exact ID. Find child sessions through the task store and `session.spawnedBy`, not the finder's `parent_id`.
3. **Read the transcript read-only.** Use `coding-agent-sessions` for the finder and the raw file for exact evidence, or `thread_read` for one live or inactive view. Hash the source before and after with `shasum -a 256` (or `sha256sum`) and record both values. Stream large JSONL files in chunks with `read`; render extracts only to `<scratch>`. Keep locators: message index, timestamp, role, tool name and call id. Redact secrets and private data before any extract leaves the scratch directory.
4. **Check native support before running anything.** Use `read` on the journal path to confirm the transcript exists. Use `read` on the project and user config to confirm the reflection and dream settings, the bound identity and the child category. Use `/sleeptime` to confirm the current reflection and dream settings when the runtime exposes it. Decide whether the run needs an isolated memory home or the real one. Record the command, runtime, identity and the result or the `UNVERIFIED` reason.
5. **Run the native command only when it is supported and authorized.** Use `/reflect --conversation <ids>` for journaled sessions and `/dream --conversation <ids>` for journaled consolidation. Use `/dream --from transcript:<path>` only for a transcript that is not journaled. Do not use `/reflect --recent` as a history selector. A one-shot CLI is not enough: use a live session, or record that the reservation did not start. Verify the run directory with `read`: `final.json` must say `outcome: merged`, the child JSONL must show a successful model response, and the memory repo must contain a `merge(reflection):` or `chore(dream):` commit. If any check fails, record `UNVERIFIED` and the exact reason.
6. **Extract lessons with locators.** For a large batch, use `task` with a read-only brief, the fixed lesson schema and the instruction not to write anything outside `<scratch>`. For a small batch, use `read` in chunks. Each lesson gets: a stable ID, a one-line claim, a locator (session, message index, timestamp, role, quote of at most 30 characters), an evidence strength, a scope, a source type, counter-evidence and a destination proposal. An owner preference is not an agent suggestion. A project fact is not a global rule. A one-off model, quota or platform state is transient unless the owner makes it a rule.
7. **Deduplicate against everything that already exists.** Use `read` and `grep` on the lesson registry, the memory files, the rules, the preferences, `AGENTS.md` and the skills. Use `/memory`, `/memfs status` and `/agreements list` to confirm the bound identity and the current ledger. Exact duplicate: keep one ID, cite both sources, keep the stronger evidence. Near duplicate: merge the claims and keep the narrower scope. Conflict: do not merge; write both claims, the evidence and the proposed ruling. Do not create a second ID for the same lesson and do not renumber existing IDs.
8. **Classify A-G.** Use the table in [references/lesson-registry.md](references/lesson-registry.md) and `grep` the registry to confirm that no item already has a stronger class or a different carrier. A project-only item never enters the global `AGENTS.md` or a global rule. An obsolete item is kept in history with the reason it is obsolete. A `G_UNVERIFIED` item never becomes a rule.
9. **Write the update proposal, not the edits.** Use `write` to put the proposal in `<scratch>` or the project's proposal path. Each item states: the lesson ID, class and scope; the exact file or memory block it would change; the change in one or two sentences; the evidence and locator; the risk; the rollback; and whether it is rejected or deferred, with the reason. One item has one primary destination. If an item needs two destinations, split it into two items with a link.
10. **Get owner approval on the decision list.** Use `ask_user_question` when the proposal has more than one decision, or present the list in the conversation when it is short. Record the owner's exact words, the date and the items approved. Approval of one item is not approval of the whole proposal. A rejected item stays rejected until new evidence arrives.
11. **Apply only the approved items and record the version.** Use the native `memory` tool for approved memory notes, `/agreements add` for approved agreements, and `edit` or `write` for approved repository files. Use `git-master` to commit only the approved files, or record the memory commit if the native tool owns the write. The version record states: date, session IDs, lesson IDs, files changed, approver, approval reference, source hashes and the commit SHA or memory commit. If the change touches a frozen spec or a protected contract, stop; that is a spec change, not a retrospective update.

## Native tools and existing skills

| Tool or skill | Purpose in this flow |
| --- | --- |
| `coding-agent-sessions` | Find, read and reconstruct sessions across agent stores; use its finder for breadth and the raw file for exact evidence |
| `thread_list`, `thread_read` | Native session list and read; keep the full thread value and treat a live view as compacted |
| `/reflect --conversation` | Reflect one or more journaled historical conversations in one request |
| `/dream --conversation`, `/dream --from` | Consolidate journaled conversations, or import one non-journaled transcript |
| `/memory`, `/memfs status` | Confirm the identity, repo, HEAD, working tree and committed memory |
| `/agreements list`, `/agreements add` | Read the agreement ledger and propose an owner-approved agreement |
| `/sleeptime` | Confirm the current reflection, facts and dream settings |
| `task` | Read-only parallel extraction when the native path cannot process the volume |
| `memory` | Write an approved memory note; the tool commits the change |
| `edit`, `write` | Apply approved changes to repository files or write the proposal and version record |
| `git-master` | Commit only the approved files and report the commit SHA |
| `verified-evidence-archive` | Preserve raw extracts that must outlive the scratch directory |
| `handoff` | Compress the retrospective state for a later session when the work spans sessions |

Do not duplicate the body of any listed skill. This skill supplies the evidence order, the native capability boundary, the dedupe and classification rules, and the approval gate only.

## Output format

Write one retrospective record with these sections:

- `Scope`: mode, selection rule, session IDs, project scope, redaction rules.
- `Coverage`: one row per session with source path, bytes, SHA256 before and after, message count, read status and missing reason.
- `Native runs`: command, runtime, identity, run id, `final.json` outcome, child result, memory commit and the `UNVERIFIED` reason when not run.
- `Lessons`: the registry delta with IDs, classes, scopes, locators, strengths and carriers.
- `Dedupe`: exact and near duplicates, aliases and conflicts.
- `Classification`: counts by A-G class and the items that moved class.
- `Proposal`: one row per item with target, change, evidence, risk and rollback.
- `Approval`: owner words, date and the approved item list.
- `Version`: date, session IDs, lesson IDs, files changed, approver, approval reference, source hashes and the commit SHA or memory commit.
- `UNVERIFIED`: every unread session, unrun native command and open conflict.

## Acceptance

The retrospective is accepted only when these checks pass:

- The coverage table has one row per selected session. Every row has a source path, a byte count, a SHA256 before and a SHA256 after, and the two hashes are equal. A row with no readable source is `UNVERIFIED`, not omitted.
- Every native-run row names the journal path, the command, the run id and the identity. A claim of a successful reflection or dream also shows `final.json` with `outcome: merged`, a child JSONL with a successful model response and no error stop, and a memory commit whose subject starts with `merge(reflection):` or `chore(dream):`. A missing check makes the claim `UNVERIFIED`.
- No row uses a handler invocation, a stub sink or a one-shot reservation as a real run.
- Every lesson record has these fields: `id`, `title`, `class`, `scope`, `trigger`, `rule_or_guidance`, `evidence`, `counter_evidence`, `native_carrier` and `status`. Every evidence entry has `session`, `message_index`, `timestamp`, `role` and `quote`.
- Every ID is unique in the registry: a count of the exact `id:` line returns 1. Existing IDs are reused, not renumbered. New IDs follow the registry's namespace and do not collide with an existing ID.
- Every `A_ALWAYS` lesson has an `E1_DIRECT` locator with a non-assistant role. Every `C_PREFERENCE` has a verbatim owner quote or a repeated owner correction. No `A_ALWAYS` or `C_PREFERENCE` rests on an agent summary alone.
- The dedupe table gives every alias one canonical ID, and every conflict row states both claims, the evidence and the proposed ruling.
- Every proposal row has a target, a change, an evidence reference, a risk and a rollback. No repository or memory file changed before the approval record exists.
- The approval record quotes the owner, the date and the approved item list. Items not in that list are not applied.
- The version record lists the session IDs, lesson IDs, changed files, approver, approval reference and source hashes, and names the commit SHA or the memory commit.
- A secret scan of the output and the changed files reports 0 findings. No raw private data, credential, full transcript or project-only fact appears in a global scope.
- `git status --short` shows only the approved files, and `git diff --name-only <base>..HEAD` is a subset of the approved file list.

Paste the command output into the record. A check that was not run is `UNVERIFIED`, not `PASS`.

## Stop conditions

Stop and report when:

- A session is unreadable, its hash changes, or the source file cannot be identified. Mark it `UNVERIFIED` and keep the reason.
- The native command is unavailable, TUI-only or blocked by provider access. Write the exact user steps and do not fake execution.
- The journal is missing and the transcript was not imported through `/dream --from transcript:<path>`.
- The only native result is a reservation from a one-shot process, or a handler invocation with a stub UI. Do not call it a reflection or a dream.
- A lesson would require a spec, ticket or frozen contract change.
- The new rules would duplicate an existing rule or exceed the value and evidence threshold.
- The owner has not approved the update, or approved only part of it.
- The output would contain secrets, raw private data or project facts in a global scope.
- Two independent extraction passes disagree on the same quote or class and the conflict cannot be resolved from the source.

## Degradation

- **`coding-agent-sessions` missing:** record `SKILL_UNAVAILABLE`, use `thread_list` and `thread_read` plus the raw JSONL, and keep the same locator fields.
- **`thread_*` missing:** use the `coding-agent-sessions` finder and the raw session store. Record the missing native list and the row cap.
- **`/reflect` or `/dream` unavailable:** do not fake a run. Record the exact user command and steps, keep the transcript extraction as the evidence source, and mark the native memory update `UNVERIFIED`.
- **Journal missing:** use `/dream --from transcript:<path>` only. `/reflect` cannot import an arbitrary file. If the owner does not authorize the import, extract lessons without a native run and say so.
- **Provider 403 or quota block:** read `park.json`, the run ledger, `final.json`, the child JSONL and the child stderr. Record the exact access error as a current state, not as a permanent product rule.
- **Memory repo unavailable:** produce the proposal and the version record only. Do not write to a second store.
- **Subagent unavailable:** read the transcripts in chunks serially. Do not invent a locator or a quote.
- **Owner unavailable:** finish the coverage table, the registry delta and the proposal, then stop before applying anything.

## References

- [Native memory commands](references/native-memory-commands.md): journal layout, command support, reservation versus run, handler boundary, run verification and failure park evidence.
- [Lesson registry](references/lesson-registry.md): coverage table, lesson schema, evidence strength, A-G classes, dedupe and conflict rules, proposal and version templates.
