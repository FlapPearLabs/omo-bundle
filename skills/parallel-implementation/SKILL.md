---
name: parallel-implementation
description: Use when two or more independent work units can proceed in parallel, or a complex wave needs worktree isolation, file ownership, evidence ledgers and reviewed integration.
---

# Parallel Implementation

This is the orchestration layer for parallel work. It turns a dependency graph into waves, gives every independent unit its own worktree and task, collects evidence, and integrates only reviewed SHAs. It calls `ulw-execute`, `git-master`, `task`, `task_output` and `monitor`; it does not add a task database, a queue, a scheduler or a second task ledger. Outside `ulw-execute`, it keeps one wave evidence record, not a ledger.

## When to use

- Two or more tickets or units have no shared-file or contract dependency and can proceed at the same time.
- A COMPLEX plan needs waves, one worktree per independent unit and a file-ownership table.
- Several agents are already running and their evidence must be collected before any merge.
- A branch set needs an ordered integration, a merge rehearsal or a cleanup receipt.

## When not to use

- One file, one unit or one shared contract that must serialize. Use `engineering-delivery` directly.
- A plan with no dependency graph or no acceptance check per unit. Finish the plan first.
- A task that a single agent can finish before the dispatch overhead pays off.
- A request to push, open a PR, merge into a protected branch or clean up data without the required authorization.

## Preconditions

- An approved plan or ticket set, with HARD, INTERFACE, FILE and ACCEPTANCE edges.
- A frozen base SHA and a named integration branch.
- A clean main checkout, a worktree root and a branch naming rule.
- Authorization to create worktrees and branches in the assigned repository.
- A place for the wave plan, the evidence ledger and the cleanup receipt.
- A reviewer path that is not the implementer, and a lane budget that leaves room for review and repair.
- If a precondition is missing, do not dispatch. A wide fan-out on a moving base is not parallelism; it is drift.

## Scale modes

| Mode | Use this skill? | Shape |
| --- | --- | --- |
| LIGHT | No, unless one unit genuinely needs an isolated worktree | Direct edit or one worktree, targeted test, self-check |
| STANDARD | Yes, for a small wave | One worktree per independent unit, one reviewer per unit, integration after review |
| COMPLEX | Required | Multiple waves, `ulw-execute` state when ULW is requested, one worktree per unit, file ownership, adversarial review, integration gates |

Rules:

- `ulw-execute` is an explicit-request workflow. If the owner did not request ULW, orchestrate with `task` and `git-master` and record the manual path.
- Do not open a worktree per ticket when the tickets share a file. Serialize the shared file into one lane or one wave with a single owner.
- Effective parallelism is the number of tickets making verified progress, not the number of running agents.

## Minimal steps

1. **Freeze the input.** Load the plan through `ulw-execute` when ULW was requested, or load the ticket set directly. Record the repository, base SHA, integration branch, worktree root and evidence root. Use `git-master` to confirm the base is clean and the SHA is the one the plan names. Do not dispatch from a dirty or moving base.
2. **Build the dependency graph.** Parse every ticket's blocking edges and owned files. Merge HARD, INTERFACE, FILE and ACCEPTANCE edges, add the FILE serialization edges, and run a topological sort over the construction edges. Use `ulw-plan` plus `plan-reviewer` when the plan is a ULW plan; otherwise use the ticket checker. If the checker is new or changed, run it on a known-bad graph first and confirm it fails for the expected reason (`test-and-ci-gate-integrity`).
3. **Assign ownership and a done contract.** For each unit record: unit id, branch, base SHA, owned files, forbidden files, acceptance command, regression command, evidence path, reviewer and integration order. A shared file has exactly one serial owner. A unit is ready only when its done contract is executable and its dependencies are closed. Record the table in the plan when `ulw-plan` is active, and use each row as the contract for its `task`. The table format is in [references/wave-plan.md](references/wave-plan.md).
4. **Create one worktree per independent unit.** Use `git-master` to create a branch and worktree from the frozen base. Never share a worktree, branch or target directory between two units. Use one fixed target directory per feature set and never one cache across feature sets. Record the worktree path, branch, base SHA, cache path and feature set in the wave table. Keep the main checkout untouched.
5. **Dispatch one `task` per unit.** Give each child the unit contract, owned files, forbidden files, acceptance command, evidence path, the review target and the instruction not to push, merge or edit outside the worktree. Use `run_in_background: true`, `load_skills` for `tdd` and `implement` when the child supports it, and one task per unit. Choose the category or subagent type from the installed configuration; do not invent a model or a name. Do not spawn a duplicate for a unit that is already running.
6. **Supervise without polling.** Register `monitor` on the completion line, the evidence file or the branch marker. Use `task_output` once for a midpoint status only; the completion notification is the signal. Use `task_send` to correct scope or supply a missing input, and `task_cancel` when a unit is stalled, off-contract or has lost its base. Do not build a wait loop out of repeated status reads.
7. **Collect evidence per unit.** Require the red test output, the green output on the same SHA, the affected regression, the changed-file list and the unit HEAD. Verify the HEAD and the worktree status yourself; do not accept the child's summary as the record. When `ulw-execute` is active, append to the native task ledger `.omo/ulw-execute/ledger.jsonl`. Otherwise write `<evidence-root>/wave-evidence.jsonl`, a wave evidence record with the fields in [references/ledger-and-integration.md](references/ledger-and-integration.md). The native ledger is the task ledger; the wave evidence record is not a second ledger and does not copy the native schema. A unit with no red evidence is not ready.
8. **Review before integration.** Send the unit HEAD and a minimal packet to a reviewer who did not implement it. Use `code-review` or `review-work`, or a reviewer `task` with a time box and three named questions. A green unit suite is not a review. A stalled or quota-blocked reviewer is `PENDING`, never `APPROVE`. If self-review is the only path, record the verdict as `INCONCLUSIVE` and queue an external re-review with the exact SHA and open risks.
9. **Integrate in dependency order.** Merge only reviewed SHAs with `git-master`. After each merge, run the integration gate on the integration tree: compile or check, the affected regression, and the full regression when the change touches a shared contract, schema, state machine or integration node. A conflict-free merge is not proof; compile and run the real entry point. Use `resolving-merge-conflicts` when a conflict is real, then compile and test the result before continuing.
10. **Clean up with receipts.** After integration and with the required authorization, remove only the worktrees and branches created for this wave. Use `git worktree remove` and `git branch -d`, never force. Record the path, branch, unit HEAD, reviewed SHA, merge SHA, whether the branch was protected, and the before and after `git worktree list`. Keep long-lived branches and any work that is unmerged or unreviewed. Write the cleanup receipt using [references/ledger-and-integration.md](references/ledger-and-integration.md).

## Compaction recovery

A compaction summary is not the run state. After a compaction, reconstruct before dispatching or editing:

1. Read the plan checkboxes, the Boulder state (`.omo/boulder.json` when ULW is active), the task ledger tail under ULW or the wave evidence record tail otherwise, the todo list, `git status --short` and `git log --oneline -n 20`; record `git rev-parse HEAD`.
2. Reconstruct the current wave, each unit's status, the open finding and the last verified checkpoint. A unit is done only when the evidence record holds its green and reviewed evidence on the current SHA.
3. Resume at the last verified checkpoint. Do not restart from the first wave, repeat a completed unit, re-plan or re-ticket. If a state file is missing or inconsistent, name it, rebuild what the evidence record and git can prove, and ask the owner only for what is genuinely lost.
4. Append a `resume_after_compaction` event row to the evidence record (the native task ledger under ULW, otherwise `wave-evidence.jsonl`) with the state files read, the resumed-from SHA and the current HEAD, then take the smallest next action.

## Shared-cache triage

A failure that appears only when several lanes build at once is a cache suspect before it is a product defect.

1. Record the cache path, the feature set and the concurrent writers for the failing lane.
2. Re-run the same worktree and SHA in an isolated target that matches its feature set. Do not delete another worker's cache or worktree (`GIT-004`).
3. A product verdict needs the isolated rerun. A green rerun on the shared cache is not evidence, and a failure that survives the isolated rerun is the product-defect candidate.
4. Record the first failure as environment-induced with the cache path, feature set, SHA and result. Keep the merge blocked until the controlled rerun passes on the exact SHA.

## Native tools and existing skills

| Tool or skill | Purpose in this flow |
| --- | --- |
| `ulw-execute` | Durable plan execution, Boulder state and the native evidence ledger when ULW is requested |
| `ulw-plan`, `plan-reviewer` | Write and review the plan and its dependency graph |
| `git-master` | Branch, worktree, merge and history-safe git operations |
| `task` | Spawn one child per independent unit with a done contract |
| `task_send` | Steer a running unit with a scope correction or missing input |
| `task_cancel` | End a stalled or off-contract unit |
| `task_output` | One midpoint status read; not a polling loop |
| `monitor` | Wake on a completion line, marker file or branch change |
| `code-review`, `review-work` | Independent review of the unit HEAD |
| `resolving-merge-conflicts` | Resolve a real merge conflict and verify the result |
| `tdd`, `implement` | The work inside each unit |
| `engineering-delivery` | The surrounding lifecycle when the graph is not yet ready |
| `test-and-ci-gate-integrity` | Check a new gate, checker or must-reject test |

Do not duplicate the body of any listed skill. This skill supplies wave order, ownership, evidence and integration gates only.

## Output format

Write a wave record with these sections:

- `Inputs`: plan or ticket link, base SHA, integration branch, worktree root.
- `Graph`: edge types checked, cycle result and the known-bad test result for any new checker.
- `Waves`: one table row per unit with unit id, dependencies, worktree, branch, owned files, done contract, reviewer and status.
- `Wave evidence`: the native task ledger path under ULW, otherwise the `wave-evidence.jsonl` path, with one entry per unit for base SHA, unit HEAD, red, green, reviewed SHA, verdict and merge SHA.
- `Integration`: merge order, integration HEAD, gate commands and results.
- `Cleanup`: every removed worktree and branch with its SHA, authorization and before and after state.
- `UNVERIFIED`: open items with unlock conditions.
- `Deferred`: findings that did not block this wave, with impact and fix direction.

## Acceptance

The wave is accepted only when these checks pass:

- The wave table has one row per unit and the rows cover every ticket in the wave exactly once.
- At dispatch, `git worktree list --porcelain` shows one worktree per planned unit plus the main checkout. At cleanup, only the long-lived worktrees remain.
- For every active unit, `git -C <worktree> status --short` shows only files the unit owns plus its declared evidence path. Any other path stops the unit.
- For every unit, the evidence record (the native task ledger under ULW, otherwise `wave-evidence.jsonl`) has `unit`, `base_sha`, `head_sha`, `red`, `green`, `reviewed_sha`, `verdict` and `merge_sha`.
- Every `verdict` is bound to the full `reviewed_sha`, and `git -C <worktree> rev-parse HEAD` equals that SHA at review time.
- For every merged unit, `git merge-base --is-ancestor <reviewed_sha> <integration_head>` exits 0.
- For every unit, `git diff --name-only <base_sha>..<head_sha>` is a subset of the unit's owned files.
- The integration gate ran after the last merge on the integration HEAD and its log shows exit 0 for every required command.
- The cleanup receipt lists every removed worktree and branch with its SHA and the authorization, and the after state matches `git worktree list --porcelain`.
- Every `UNVERIFIED` row has an unlock condition. No child summary is used as the only evidence for a green claim.

Paste the command output into the wave record. A check that was not run is `UNVERIFIED`.

## Stop conditions

Stop and report when:

- Two lanes touch the same file, or a shared file has no single owner.
- The dependency graph has a cycle, including a FILE edge cycle.
- A worktree is dirty outside its declared files or evidence path.
- A unit's HEAD moved after review, or the reviewed SHA is not the SHA that would be merged.
- The same failure signature repeats twice in one unit or across the wave.
- A reviewer is unavailable and no independent path exists; mark `PENDING` or `INCONCLUSIVE` and stop rather than claim an approval.
- The integration gate is red after a merge.
- A cleanup would remove an unmerged branch, a protected branch or uncommitted work without authorization.
- Lane capacity, quota or a provider outage leaves no room for review and repair; reduce the wave and report the real limit.
- A ticket, plan or frozen contract change is needed to continue.

## Degradation

- **`ulw-execute` missing:** use the same plan manually with `task` and `git-master`, and write the wave evidence record described in the reference. Record `SKILL_UNAVAILABLE`; do not claim Boulder state or a native ledger.
- **`git-master` missing:** use plain `git worktree`, `git merge` and `git branch` only for safe operations. Never use force push, rebase, `reset --hard` or history rewrite. If the safe operation cannot be expressed, stop.
- **`monitor` missing:** take one bounded `task_output` reading when a checkpoint is due, then continue with independent work or end the turn. Do not poll.
- **`task` or subagents missing:** execute the units serially in one worktree and record that parallelism was not used. Do not invent task ids or child sessions.
- **Reviewer missing:** mark `PENDING` or `INCONCLUSIVE`, bind the exact SHA and keep the merge open. A local review cannot become `APPROVE` by being repeated.
- **Worktree support missing:** serialize the units and record the limitation. Do not simulate isolation with branch switches in one checkout.
- **Lane capacity or provider quota exhausted:** shrink the wave, keep the review lane, and record the provider error. Do not bypass the cap.

## References

- [Wave plan](references/wave-plan.md): edge model, wave algorithm, ownership rules, unit contract and worktree table.
- [Wave evidence and integration](references/ledger-and-integration.md): wave evidence fields, review packet, integration order, cleanup receipt and failure signatures.
