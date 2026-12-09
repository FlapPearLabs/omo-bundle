---
description: "Context and orchestration: plan graphs, lane budgets, wait discipline, delegate preflight and handoff state."
scope: global
source_lessons: [L-PLAN-GRAPH-01, L-PARALLEL-MEANING-01, L-NO-IDLE-01, L-LANE-BUDGET-01, L-WAIT-NOTIFY-01, L-DELEGATE-PREFLIGHT-01, L-CURRENT-STATE-01, L-ONE-MODEL-01, L-ONE-QUESTION-01, L-MODEL-CAPABILITY-01, L-EFFECTIVE-ROUTING-01, L-PARALLEL-ISOLATION-01, L-CONTINUE-GOAL-01]
status: active
---

# Context and orchestration

Baseline boundary: the team baseline already owns the collaboration and approval rules. This note records the plan, lane, wait and handoff details that keep a multi-agent run honest.

## Plan the graph

- Derive HARD, INTERFACE and FILE edges from the ticket declarations. Add an edge when acceptance needs another ticket's output, or move the assertion to the owning ticket. Merge all edge types and run a topology check over every ticket. A hand-written matrix and a HARD plus INTERFACE-only graph are not proof (L-PLAN-GRAPH-01).
- Keep ticket data in one source and render every document from it. Run a machine check for counts, edges and coverage, never hand-edit generated files, and put multi-line generators in a script file rather than an inline eval string (L-ONE-MODEL-01).

## Count real parallelism

- Count tickets with a live implementation or review, not child processes. Dispatch only independent file scopes. If only four routes are safe, report four and explain why six would require shared-file conflicts or duplicate reviews (L-PARALLEL-MEANING-01).
- Keep one or two lanes free for review and fixes. Batch fix instructions and preflight provider quota before dispatch. After a config change, spawn fresh children because pinned sessions keep the old chain, and record the model that actually ran (L-LANE-BUDGET-01).
- Check process, open files and mtime before touching a shared directory. Record first and ask for path-level authorization before any cleanup. Do not enter another session's worktree, delete its cache or stop its service (L-PARALLEL-ISOLATION-01).

## Wait correctly

- Register a monitor or rely on the completion notification. Do one status peek only if needed. Tail the log once instead of polling the same call. After completion, kill leftover monitors and children (L-WAIT-NOTIFY-01).
- While a review runs, dispatch safe independent work. If lane capacity blocks dispatch, report the real limit and the smallest unblock action instead of waiting silently (L-NO-IDLE-01).

## Prepare the delegate

- State the commands and environment in the brief and confirm the delegate can execute them. If its shell is read-only, run the checker in the main session and give the delegate the output for static review. Change the method after two identical failures (L-DELEGATE-PREFLIGHT-01).
- When the owner must unblock you, probe read-only first, find the single missing fact, ask one question that can be answered in one line with a recommended default, and validate the answer immediately (L-ONE-QUESTION-01).

## Re-enter and route honestly

- Before acting on a handoff, prove the binary hash, source SHA, config, git status, worktrees and running services. Compare the handoff's claims with live read-only state (L-CURRENT-STATE-01).
- A model or review channel needs one minimal real request with exit 0 and content. A config receipt, a model-list entry or a session start is not proof. Distinguish reachability from remaining quota and record the actual model ID and effort (L-MODEL-CAPABILITY-01).
- Read the category chain that actually runs. Record the requested model, the resolved model and the model in the child record. A default model or an owner instruction can be overridden by a category chain. Treat model names and quota state as transient (L-EFFECTIVE-ROUTING-01).
- Absorb new constraints into the current plan and continue. Do not pause, replan, reopen completed tickets or redo a review already bound to the current SHA. Stop only for an owner-only decision or a destructive action (L-CONTINUE-GOAL-01).
