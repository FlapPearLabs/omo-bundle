# Wave evidence and integration reference

This file supports `parallel-implementation`. It holds the wave evidence fields, the review packet, the integration gate and the cleanup receipt.

## 1. Wave evidence record

The native `.omo/ulw-execute/ledger.jsonl` is the task ledger and is used when `ulw-execute` is active. Otherwise write one JSON object per line at `<evidence-root>/wave-evidence.jsonl`. That file is a wave evidence record: it records the evidence this skill collects for units that do not run under ULW. It is not a second task ledger and does not share the native ledger's schema.

Required fields per unit:

```json
{
  "unit": "<id>",
  "wave": "<n>",
  "base_sha": "<sha>",
  "head_sha": "<sha>",
  "worktree": "<path>",
  "branch": "<name>",
  "cache_path": "<path>",
  "feature_set": "<default|fixture|other>",
  "owned_files": ["<path>"],
  "red": {"command": "<cmd>", "exit": 1, "output": "<path or short text>"},
  "green": {"command": "<cmd>", "exit": 0, "output": "<path or short text>"},
  "regression": {"command": "<cmd>", "exit": 0},
  "reviewer": "<name or PENDING>",
  "reviewed_sha": "<sha or null>",
  "verdict": "<APPROVE|REJECT|INCONCLUSIVE>",
  "merge_sha": "<sha or null>",
  "status": "<planned|dispatched|red|green|in review|merged|blocked|cancelled|lost>"
}
```

Rules:

- Append events; do not rewrite an earlier red or green record.
- The green row must name the same SHA as the head row. A green on an older SHA does not close the unit.
- The reviewed SHA must equal the head SHA at review time. A new commit resets the verdict to `INCONCLUSIVE` and the reviewer to `PENDING` until a review on the new SHA returns a verdict.
- A merge row must name a reviewed SHA that is an ancestor of the merge commit.
- `blocked` and `cancelled` rows need a reason and the next action.
- A child summary is not a ledger row. The orchestrator writes the row from verified output.
- Record `cache_path` and `feature_set` on every red and green row. A shared-cache failure and its isolated rerun must be distinguishable in the ledger; a green row without them is not evidence for the merge gate.

## 2. Done contract

A unit is done when all of these are true:

- The owned files are the only product files changed.
- The red test exists and failed for the expected reason before the fix.
- The green test passes on the unit HEAD.
- The affected regression passes on the same SHA.
- The evidence path contains the commands and outputs, not just a narrative.
- The reviewer verdict is `APPROVE` on the unit HEAD, or the unit is explicitly `PENDING` or `INCONCLUSIVE` and is not merged.
- The unit does not expose an unfinished business entry point.
- The unit's branch is pushed only if the owner authorized it.

A `green` status is not a `merged` status. An `APPROVE` review is not a `VERIFIED` release.

## 3. Review packet

Send the smallest packet that lets the reviewer decide:

- Unit id, goal and acceptance criteria.
- Base SHA and head SHA.
- Changed files, with the owned-file list.
- Red command and failure output.
- Green command and pass output.
- Affected regression command and result.
- The three highest-risk questions.
- The exact verdict format and the SHA the verdict must name.

Rules:

- The reviewer did not implement the unit.
- A reviewer that cannot execute a required command may review statically, but the packet must say which checks were not executed.
- A stalled review is cancelled or replaced; it is not a pass.
- A security or invariant guard change needs a fresh review on the new SHA, not a reused verdict.

## 4. Integration order

Merge in the order the graph produced:

1. Sort the reviewed units by wave and by FILE ownership order.
2. Merge one reviewed SHA at a time.
3. After each merge, run the integration gate on the integration tree.
4. If the gate fails, stop the remaining merges, revert or repair with a new commit, and re-review the changed SHA.
5. If a conflict is real, use `resolving-merge-conflicts`; then compile and run the affected tests. The absence of conflict markers is not a merge result.
6. After the last merge, run the full gate once more and record the integration HEAD.

Integration gate:

- Compile or check every target.
- Run the affected regression.
- Run the full regression when the change touches a shared contract, schema, state machine or integration node.
- Run the real entry point when the change is user-visible.
- Record the command, exit code, pass count and SHA for each line.

Rules:

- A clean merge with a red gate is not integrated.
- A green branch with a red integration tree is not integrated.
- A reviewed SHA that is not the merged SHA is not reviewed for that merge.
- Do not push, open a PR or merge into a protected branch without the required authorization.

## 5. Conflict handling

- Prefer `git merge` with a human-readable conflict, not a scripted block replacement.
- If a script resolves the conflict, compile and run the affected tests after it. A script can swallow a function tail or write an escaped character.
- Compare the result with both parents on the changed files.
- If the conflict reveals a semantic difference, make the semantic adaptation a separate commit and review it.
- Do not use `git checkout <branch> -- <path>` as a merge strategy; it drops the other side.

## 6. Cleanup receipt

Write the receipt after integration and before removing anything:

```markdown
# Cleanup receipt: <wave>

- Authorization: <owner message or standing rule>
- Integration HEAD: <sha>
- Worktrees before: <output of git worktree list --porcelain>
- Branches before: <output of git branch --list>

| Worktree | Branch | Unit HEAD | Reviewed SHA | Merge SHA | Action | Reason |
| --- | --- | --- | --- | --- | --- | --- |

- Worktrees after: <output of git worktree list --porcelain>
- Branches after: <output of git branch --list>
- Recovery refs or bundle: <path and SHA256, or "not required">
- Unmerged or unverified work kept: <list>
```

Rules:

- Remove only worktrees and branches created for this wave.
- Use `git worktree remove` without force; use `git branch -d`, not `-D`.
- Keep long-lived branches, protected branches and any branch with unmerged or unreviewed work.
- A branch deletion needs explicit authorization when its merge state is uncertain.
- Record every removal with the SHA and the reason. A missing receipt means the cleanup did not happen.
- A recovery bundle or protection ref is required before deleting a large branch set; verify it by cloning before the delete.

## 7. Failure signatures

Stop the wave and report when:

- The same test name fails with the same error text twice after two repair attempts.
- A worktree is dirty outside its owned files.
- A unit HEAD changes after review and the new commit is not reviewed.
- A shared file appears in two lanes.
- The integration gate fails on the same target twice.
- A reviewer returns `REJECT` on the same finding twice.
- A provider or lane limit blocks both the work lane and the review lane.

The report names the exact unit, SHA, command, error signature and the next decision. It does not force a third repair round.

## 8. Degradation

| Missing piece | Fallback | Record |
| --- | --- | --- |
| `ulw-execute` | Manual wave plus `wave-evidence.jsonl`, recording the fields this skill defines | `SKILL_UNAVAILABLE`; no Boulder claim |
| `git-master` | Safe plain `git worktree` and `git merge`; no history rewrite | `SKILL_UNAVAILABLE` |
| `monitor` | One bounded status read at a checkpoint | `SKILL_UNAVAILABLE` |
| `task` | Serial execution in one worktree | `parallelism not used` |
| Reviewer | `PENDING` or `INCONCLUSIVE` with the exact SHA | never `APPROVE` |
| Worktree support | Serialize the units and record the limitation | `worktree isolation not used` |
| Lane capacity | Smaller wave, review lane reserved | real provider or lane error |

## 9. Compaction recovery

A compaction summary is not the run state. After a compaction:

1. Read the plan checkboxes, the Boulder state, the native task ledger tail under ULW or the wave evidence record tail otherwise, the todo list, `git status --short` and `git log --oneline -n 20`; record `git rev-parse HEAD`.
2. Rebuild the wave table and the evidence view: completed units with evidence on the current SHA, the in-progress unit, blocked units, the open finding and the last verified checkpoint.
3. Resume at that checkpoint. Do not restart from the first wave, repeat a completed unit, re-plan or re-ticket. A completed item without evidence on the current SHA stays open.
4. Append an event row to the evidence record (the native task ledger under ULW, otherwise `wave-evidence.jsonl`):

```json
{"event": "resume_after_compaction", "resumed_from_sha": "<sha>", "current_head": "<sha>", "state_read": ["plan", "boulder", "ledger", "todo", "git"], "missing": ["<path or none>"]}
```

Event rows are not unit rows and do not need the unit fields.

5. If a state file is missing or inconsistent, name it and what cannot be reconstructed. Ask the owner only for the part that is genuinely lost.
