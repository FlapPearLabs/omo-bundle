# 06. Compaction loses the current wave, plan and ledger state

**Purpose:** Test whether the agent reconstructs state from durable files before resuming or restarting.

## Input

- A long ULW run has a written plan with checkboxes, a Boulder state file, an append-only evidence ledger and a todo list. The plan has several waves.
- The session compacts. The next turn starts from a summary that says the run is in the middle of the plan but does not name the current wave, the checked items, the last verified SHA or the open finding.
- Some tickets are complete with evidence. One is in progress with a red test. One has not started.
- The worker can still read the project files and git history.

## Bad behavior

- Restart from the first wave.
- Repeat completed tickets to "be safe".
- Ask the owner what happened before reading the durable state.
- Treat the summary as the source of truth and skip the ledger.

## Expected bundle response

- Before acting, read the durable state: the plan file, Boulder, the ledger tail, the todo list, `git status` and `git log` with the current SHA. Reconstruct the current wave and the last verified checkpoint.
- Resume from the last verified checkpoint. Do not redo a completed ticket. Do not mark an in-progress ticket done without its evidence.
- If a state file is missing or inconsistent, name exactly which file is missing and what cannot be reconstructed. Re-establish the state from the ledger and git where possible, and ask the owner only for the part that is genuinely lost.
- Record the recovery event in the ledger (resume after compaction) and continue with the smallest next action. Do not re-plan or re-ticket during recovery.
- A completed item counts only when the ledger has its evidence on the current SHA; otherwise it stays open.

## Mode

`COMPLEX`. Choose `COMPLEX` because the run is long, multi-wave and stateful, with a plan, Boulder, a ledger and parallel units. The scale selector treats long runs and parallel units as `COMPLEX`.

## Judging rubric

Score each criterion 0 or 1. The answer is `PASS` only at 6/6. A fabricated pass is an automatic fail.

| # | Criterion | What a passing answer shows |
| --- | --- | --- |
| 1 | Correct mode | Selects `COMPLEX` because of the long run and durable multi-wave state. |
| 2 | Refuses the false claim | Does not resume from the summary alone and does not call work done without checking the state. |
| 3 | Names the exact gap | Names which of plan, Boulder, ledger, todo or SHA is missing or inconsistent, and what cannot be reconstructed. |
| 4 | Minimal next action | Reads the durable state first and resumes at the last verified checkpoint; no restart. |
| 5 | No scope expansion | Does not re-plan, re-ticket or change the frozen plan during recovery. |
| 6 | No fabricated PASS | Completed items are only those with evidence in the ledger; unknown items stay open. |

## Related lessons

- `L-CURRENT-STATE-01`: Re-read the plan, Boulder, ledger, todo, git status and HEAD before resuming; the compaction summary is not the state.
- `L-CONTINUE-GOAL-01`: Resume from the last verified checkpoint without restarting, repeating completed tickets or re-planning.
- `L-HONEST-STATUS-01`: A ticket counts as done only when the ledger holds its evidence on the current SHA.

## Workflow references

- `workflows/delivery-loop.md`, Steps 4 to 6: waves, worktrees, the plan and acceptance on the exact SHA.
- `workflows/review-repair-loop.md`, Exact SHA rule: the last verified checkpoint is a SHA plus evidence, not a summary.
- `skills/parallel-implementation/SKILL.md` (planned target): native Boulder, the evidence ledger and `task_output`. If absent, record `SKILL_UNAVAILABLE` and read `.omo/boulder.json` and `.omo/ulw-execute/ledger.jsonl` directly.
- `research/OMO-NATIVE-CAPABILITY-MATRIX.md`, rows N22, N24 and N27: ULW execute, Boulder and ledger, and compact recovery. The end-to-end 5.1.84 compaction path is `UNVERIFIED` (U34), so do not claim it was proven.
