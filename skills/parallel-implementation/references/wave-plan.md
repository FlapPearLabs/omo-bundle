# Wave plan reference

This file supports `parallel-implementation`. It holds the edge model, the wave algorithm, the ownership rules and the unit contract.

## 1. Inputs

Collect before the first dispatch:

- The approved plan or ticket set.
- The base SHA and the integration branch.
- The worktree root and the branch naming rule.
- The evidence root and the ledger path.
- The reviewer path and the lane budget.
- The real verification commands for the repository.

If the base SHA is not the SHA named by the plan, stop. If the main checkout is dirty, stop.

## 2. Edge model

| Edge | Read from | Effect on the wave |
| --- | --- | --- |
| HARD | Ticket dependency field | The later unit waits for the earlier unit's merge |
| INTERFACE | Frozen contract or fixture reference | The later unit waits for the contract, not necessarily the implementation |
| FILE | Ticket owned-file declarations | The units serialize in a deterministic order; one owner |
| ACCEPTANCE | Acceptance text that reads another unit's output | Add the edge or move the assertion to the owning unit |

Rules:

- Union the owned files from every ticket. Mark every file with more than one writer.
- Give each shared file one owner. The owner merges first; the other units wait or are rewritten.
- Include registration files, shared fixtures and generated indexes in the union. They are the usual misses.
- A wave is a set of units that can be built and verified independently after the wave, not a set of units that merely start together.
- Recompute the waves after any ticket edit. Do not carry a wave table across a spec change.

## 3. Wave algorithm

1. Parse all units and their edges.
2. Remove from the graph any unit whose HARD or INTERFACE predecessor is still open.
3. Collapse each FILE group into a serial chain with one owner.
4. Topological sort the remaining units.
5. Group the zero-indegree units into a wave.
6. Remove the wave, decrement the edges and repeat.
7. If a cycle remains, stop and report the exact edges.

The result is a wave table, not a priority list. A unit may start only when every edge into it is closed.

## 4. Ownership rules

- One worktree, one branch and one owner per independent unit.
- A shared file has one serial owner. The other units list it as forbidden.
- A registration file or generated index is a shared file even if it is small.
- A fixture is shared when two units read or write it in the same wave. Serialize it or give each unit its own copy.
- A unit may write only its owned files and its declared evidence path. Anything else is a stop.
- A unit that needs a new file outside its ownership must request the change from the orchestrator; it may not create the file alone.

## 5. Unit contract

Every `task` prompt includes these fields:

```markdown
Unit: <id>
Goal: <one sentence outcome>
Repository: <path>
Worktree: <path>
Branch: <branch>
Base SHA: <sha>
Owned files: <list>
Forbidden files: <list>
Acceptance command: <command>
Regression command: <command>
Evidence path: <path>
Review target: <full SHA after the commit>
Report format: <fields>
Do not: push, merge, force, rewrite history, edit outside the worktree, change the plan.
```

The done contract is executable:

- A test can be written that fails before the change and passes after it.
- The acceptance command has a deterministic exit code.
- The evidence path is writable and outside the product source.
- The reviewer can evaluate the result without reading the whole plan.

If any field is empty, the unit is not ready to dispatch.

## 6. Worktree table

```markdown
| Unit | Depends on | Worktree | Branch | Base SHA | Owned files | Reviewer | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
```

Status values: `planned`, `dispatched`, `red`, `green`, `in review`, `merged`, `blocked`, `cancelled`, `lost`.

Rules:

- Create the worktree from the frozen base SHA, not from the current integration HEAD, unless the plan says otherwise.
- Do not reuse a worktree across waves. A new wave gets a fresh worktree and branch, or a documented rebase-free restart.
- Record the worktree path in the ledger at creation time. If the worktree is missing later, the entry is `lost`, not `merged`.
- The main checkout is never a worker worktree.

## 7. Wave gate

Before starting a wave:

- Every unit in the wave has a closed predecessor or no predecessor.
- Every shared file has one owner.
- Every unit has a done contract and an evidence path.
- Every reviewer is named or the review path is explicitly `PENDING`.
- The base SHA is frozen and the main checkout is clean.

Before closing a wave:

- Every unit is `merged`, `blocked`, `cancelled` or `lost`, with a reason.
- Every merged unit has a reviewed SHA and a merge SHA.
- The integration gate ran on the integration HEAD.
- The ledger and the wave table agree on the unit set and the SHAs.
- The cleanup receipt is written or the cleanup is explicitly deferred.

## 8. Example

Two units touch different files and have no HARD dependency. The first writes the library module; the second writes the CLI adapter and lists the library module as forbidden. Both start from the same base SHA in separate worktrees. The library unit merges first; the adapter unit's branch is then updated only by a normal merge from the integration branch, never by rewriting its history. If both need the same registration file, that file gets one owner and the other unit waits for the next wave.
