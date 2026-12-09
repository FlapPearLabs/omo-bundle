# Session Retrospective

Status: workflow reference for omo-bundle v0.1.0. It uses the native memory commands where they
exist, and states their limits instead of assuming more than the evidence supports.

References:

- [OmO Native capability matrix](../research/OMO-NATIVE-CAPABILITY-MATRIX.md). `N##` in this file is a
  row in that matrix.
- [Native command experiments](../research/NATIVE-COMMAND-EXPERIMENTS.md). `NATIVE` in this file is
  that record.

## Purpose

Turn one session or a set of sessions into evidence-backed lessons and a reviewable update proposal.

Flow: session list -> read-only transcript -> native `/reflect` and `/dream` support check ->
lesson extraction -> dedupe -> A-G classification -> update proposal -> owner approval -> version
record.

## When to use

- The owner asks for a retrospective, lessons, a memory update or a rule or skill update.
- A milestone ends and the next round should not repeat the same failures.
- A session contains a correction that should become a durable preference or agreement.

## When not to use

- A mid-task status update is enough.
- The session is still running and the outcome is not settled.
- The owner wants a code review, not a retrospective. Use `code-review`.

## Scale mode

| Mode | Scope | Output |
| --- | --- | --- |
| LIGHT | One session, one question | A short lesson note with locators, no registry rewrite |
| STANDARD | A few sessions or one project phase | Lesson registry delta, dedupe and a proposal |
| COMPLEX | A batch of large sessions across projects | Coverage table, registry delta, conflict resolution, independent review |

Do not run the COMPLEX batch on a single question. Do not skip the locators on a COMPLEX batch.

## Inputs

- The session IDs or the selection rule (date range, project, task).
- The memory identity that owns the journals, when native commands are used.
- The scope: this project only, or cross-project.
- The privacy and redaction rules for the output.
- The current lesson registry, memory, rules, AGENTS.md and skills, for dedupe.
- The scratch directory for extracts, under `/tmp` or the project's documented scratch path.

## What the native commands can and cannot do

This table is the contract for this workflow. It comes from the capability matrix and the native
command experiments. Do not present a capability that is not in this table. `N##` is a matrix row;
`NATIVE section` is a section in the native command experiments record.

| Command | Can | Cannot | Evidence |
| --- | --- | --- | --- |
| `/reflect [focus]` | reflect the current conversation; `--conversation <ids>` accepts a comma-separated list of history IDs; the request carries all IDs in one run | `--recent N` is not a historical selector; no `--from`; a missing journal contributes no snapshot; end-to-end run on real history is UNVERIFIED | N29, N30; NATIVE section 3.2, 3.3, 7 U1 |
| `/dream` | `--conversation <ids>`, `--recent N`, `--from transcript:<path>`, `--auto`; reads transcripts plus the memory filesystem; consolidates memory, audits skills, updates people | `--recent N` is capped by `dream.auto_select_max` (default 5, max 10); end-to-end dream on real history is UNVERIFIED | N31; NATIVE section 3.3, 7 U2, U11 |
| `/memory` | show the identity, repo, HEAD and committed system memory | output is `ui.notify`; a live TUI or stub UI is needed to see it | N32; NATIVE section 2 |
| `/memfs status` | show the repo HEAD, working tree and mirror state | it does not import a seed or start a reflection | N34; NATIVE section 2 |
| `/agreements` | list, add, ack and drop agreements; the ledger is projected into the prompt | a human-owned agreement is immutable to automation; a durable-identity commit path is UNVERIFIED | N51; NATIVE section 2, 7 U6 |
| `/sleeptime` | show reflection, facts, dream and people settings | it does not start a reflection or a dream | N50; NATIVE section 2 |
| `/search` | search past Senpi agent-store session transcripts under `<agentDir>/sessions` | it does not cover the desktop `omo-sessions` store; it does not search the memory repository; exact corpus coverage is UNVERIFIED | N49; NATIVE section 7 U4 |
| `/recompile` | clear the memory prompt cache for the next run | it does not commit or import anything | N32; NATIVE section 2 |
| `thread list` | list live and resumable threads with `--all-scope --json` | capped at 202 rows in the observed desktop snapshot, with `inactive_dropped`; not a complete history index | N41; NATIVE section 3.1 |
| `thread read` | read a live thread or a `session_jsonl` by the full thread value | a short prefix can be `not_found`; a live view can be compacted and is not the full transcript | N42, N48; NATIVE section 3.2 |
| `thread search` | none | no native session search command | N43 |

Additional rules:

- A one-shot CLI can reserve a reflection or dream, but the run starts at the next idle boundary. A
  one-shot process that exits before that boundary creates no run directory. Use a live TUI or a
  session that stays alive, or record that the run was not started.
- The journal is the input. The conversation ID must have a journal under the bound identity at
  `<identity>/runtime/transcripts/<conversation-id>/`. A session that is not journaled under that
  identity can be read from its raw JSONL; `/dream --from transcript:<path>` is the only native
  import path for a non-journaled transcript.
- A successful reflection or dream requires `final.json` with `outcome: merged`, a successful child
  model response, and a memory commit (`merge(reflection): ...` or `chore(dream): ...`). Without
  those, the run is `UNVERIFIED` or failed.
- If the run parks on a provider error, read `park.json`, `runs/<run-id>/final.json`, the child
  JSONL and `child-stderr.log`. Record the exact provider error. Do not claim the reflection worked.
- A 403 or quota block is a current access state, not a permanent product rule. Do not write it into
  AGENTS.md or the memory as a durable fact.

## Steps

### 1. List the sessions

- Use `thread list --all-scope --json` and keep the exact full `thread` value for each target.
- Record `inactive_dropped` and note that the list is capped.
- If a target is not in the list, locate its raw `thread-<id>-*.jsonl` by the exact session ID.
- Do not use a short prefix as an address; it can be ambiguous or stale.
- Find child sessions through `session.spawnedBy` and the task store. Do not trust a finder's
  `parent_id` if it does not parse the native child link.

Output: a coverage table with session ID, source path, size, message count, read status and missing
reason.

### 2. Read the transcript read-only

- Hash the source before and after (SHA256) and record both values.
- Stream the JSONL. Do not load a multi-hundred-megabyte file into memory at once.
- Render to a scratch directory under `/tmp/...`; never write into the session store.
- Keep locators: message index, timestamp, role, tool name and call id.
- Redact secrets and private data before any extract leaves the scratch directory.
- Do not copy raw session text into the repository. The repository gets the lesson and the locator,
  not the transcript.

Output: a digest and a manifest per session, with hashes and coverage counts.

### 3. Check native support

Before running `/reflect` or `/dream`, answer:

- Is there a journal for this conversation under the bound identity?
- Is the command available in the current runtime, and is it a live session?
- Which model category will the child use, and is it accessible? Record the category, not a
  hardcoded model name.
- Will the run write to the real memory repository? If yes, use an isolated `OMO_MEMORY_HOME` or get
  owner approval.

Then run the command or record why it was not run. The exact commands:

```text
/reflect --conversation <id1>,<id2>,...
/dream --conversation <id1>,<id2>,...
/dream --from transcript:<path>
```

Do not use `/reflect --recent N` as a history selector. Do not claim a dream read a session that is
not journaled and was not imported with `--from`.

Output: a native-run record with command, runtime, identity, result or UNVERIFIED reason.

### 4. Extract lessons

For each lesson:

- ID (stable, unique, with the session or registry prefix);
- one-line claim;
- evidence locator: session ID, message index or timestamp, and a short quote (20 to 30 words);
- evidence strength: strong, medium or weak;
- scope: global, project or transient;
- source type: owner words, owner correction, agent proposal or observed result;
- counter-evidence or the condition under which it fails;
- the destination proposal (AGENTS.md, rule, preference, memory, skill, workflow, agreement, none).

Rules:

- Separate an owner preference from an agent suggestion. An agent suggestion that the owner did not
  approve is not an owner preference.
- Separate a project-specific fact from a global rule. Project facts stay in the project.
- A one-off model choice, quota state or platform incident is transient unless the owner makes it a
  rule.
- If the quote is missing, the lesson is `UNVERIFIED`, not strong.

Output: lesson records with locators and source types.

### 5. Deduplicate

- Compare against the existing lesson registry, memory, rules, preferences, AGENTS.md and skills.
- Exact duplicate: keep one ID, cite both sources, keep the stronger evidence.
- Near duplicate: merge the claims, keep the narrower scope and the stronger evidence.
- Conflict: do not merge. Write a conflict row with both claims, the evidence, the proposed ruling
  and the reason. Ask the owner if the conflict changes behavior.
- Do not create a second ID for the same lesson. Do not renumber existing IDs.

Output: a dedupe table and a conflict table.

### 6. Classify A-G

| Class | Meaning | Destination |
| --- | --- | --- |
| A ALWAYS | must hold in every session | AGENTS.md or a hard rule |
| B CONDITIONAL | holds when a named condition is true | rule or skill step |
| C PREFERENCE | the owner's style or choice | preferences or agreements |
| D LESSON | a reusable engineering lesson | rules, skill or memory note |
| E PROJECT_ONLY | true only for one project | project memory or project rules |
| F OBSOLETE | was true, no longer applies | history only, not active config |
| G UNVERIFIED | evidence is missing or too weak | open question, not a rule |

Rules:

- A project-only item never enters the global AGENTS.md or a global rule.
- An obsolete item is kept in history with the reason it is obsolete. It is not silently deleted.
- A G item does not become a rule. It gets a closing probe or stays open.
- One item, one primary destination. If it needs two, split it into two items with a link.

Output: a classified registry delta.

### 7. Propose updates

Build a reviewable proposal, not a set of edits:

- the item, its class and scope;
- the exact file or memory block it would change;
- the change in one or two sentences;
- the evidence and the lesson ID;
- the risk and the rollback;
- the items rejected or deferred, with the reason.

Memory rules:

- Use the native memory tools for the memory repository. Do not hand-edit `system/agreements.md`.
- An agreement is a proposal with scope, evidence and approver. The owner approves before it enters
  the ledger.
- A seed is imported into an isolated identity first, diffed, and never overwritten.

Output: an update proposal with a decision list.

### 8. Get owner approval

- Present the proposal in the owner's language, with the decisions and the recommended option.
- Record the exact approval: the owner's message, date and the items approved.
- Approval of one item is not approval of the whole proposal.
- If the owner rejects an item, record the rejection and the reason. Do not re-propose it without
  new evidence.

Output: an approval record.

### 9. Record the version

- Write the approved changes to the bundle or the memory with the version or changelog entry.
- Record: date, session IDs, lesson IDs, files changed, approver, approval reference and evidence
  hashes.
- If the change is to a frozen spec or a protected contract, stop: that is a spec change, not a
  retrospective update.
- Commit only the files the owner approved. Do not bundle unrelated edits.

Output: a version record and the changed files.

## Outputs

- Session coverage table.
- Read-only extract manifest with source hashes.
- Native run record with commands and results or UNVERIFIED reasons.
- Lesson records with locators and source types.
- Dedupe and conflict tables.
- A-G classification.
- Update proposal and approval record.
- Version record.

## Stop conditions

- A session is unreadable or its hash cannot be verified; mark it UNVERIFIED.
- The native command is unavailable, TUI-only or blocked by provider access; document the exact
  steps and do not fake execution.
- The journal is missing and the transcript was not imported through a supported path.
- A lesson would require a spec, ticket or frozen contract change.
- The new rules would exceed the value and evidence threshold, or duplicate an existing rule.
- The owner has not approved the update.
- The output would contain secrets, raw private data or project facts in a global scope.
