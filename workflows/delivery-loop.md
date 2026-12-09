# Delivery Loop

Status: workflow reference for omo-bundle v0.1.0. This file routes work; it does not replace the
skills it names.

## Purpose

Move a confirmed requirement through seven stages to a verified delivery:

requirement -> spec -> tickets -> dependency planning -> construction -> acceptance -> delivery.

The workflow is a routing layer. The procedure for each stage lives in the named skill; do not copy
that procedure here. If a named skill is unavailable, use the fallback in the stage and record
`SKILL_UNAVAILABLE` instead of inventing a replacement.

## When to use

- A feature or fix needs more than a one-line answer and the owner wants a reviewable result.
- A spec or ticket is already approved and needs execution.
- A change crosses files, modules, platforms or sessions.

## When not to use

- A pure lookup, a one-line answer or a mechanical edit with an existing command.
- A change the owner has not approved, when the project rules require approval.
- A huge, foggy area that needs decisions before a plan. Use `wayfinder` first; return here when its
  decision tickets are closed.

## Scale mode

| Mode | Choose when | Artifacts | Review | Isolation |
| --- | --- | --- | --- | --- |
| LIGHT | One or a few files, low risk, no shared contract, easy rollback | Short intent note, one checklist, targeted test | Self-check plus the repository's required checks | Current branch or one small worktree |
| STANDARD | A business function across a few files or modules, regression risk | Spec or issue, a small ticket set, dependency table | Independent review on the exact SHA | One branch or worktree |
| COMPLEX | Cross-module or cross-platform, shared contract, production path, long run, parallel units | `.omo/plans/<slug>.md` when ULW is requested, or a written plan; ticket DAG; evidence ledger | Independent review plus adversarial and real-platform gates | One worktree per independent unit |

Rules:

- Classify before choosing tools. Do not run the COMPLEX path on a LIGHT task.
- A higher project risk tier always wins. The scale mode can raise the process, not lower a gate.
- If the mode is unclear, start at STANDARD and downgrade only after the first read.
- ULW Plan is explicit-request only. Do not claim `ulw-plan` or `ulw-execute` ran when the owner did
  not request that workflow.

## Inputs

- The requirement in the owner's words, plus the approval reference.
- The acceptance owner and the decision maker.
- The repository path, branch, base SHA and worktree rule.
- Existing specs, tickets, issues, ADRs, rules and known UNVERIFIED items.
- The verification commands the repository already uses.
- The target platforms and the real surfaces available.
- The current evidence locations and the scratch directory for this run.

## Steps

### 1. Confirm the requirement

Restate the problem, the user, the success condition, the non-goals and the constraints. Separate
what the owner said from what the agent inferred.

- STANDARD and COMPLEX: use `grill-with-docs` or `grill-me` when the requirement has a real gap,
  conflicting constraints or an unstated trade-off. Record the answers.
- LIGHT: a short restatement in the task or issue is enough.
- Do not write a spec for a requirement that is still changing in the owner's head.

Output: a confirmed requirement statement with open questions listed, or a stop.

### 2. Write the spec

Use `to-spec` to turn the confirmed requirement into a spec in the project's issue tracker. The spec
states the problem, the users, the behavior, the non-goals, the acceptance criteria and the
constraints. It does not contain the implementation plan.

Gate: the owner approves the spec before tickets are executed. Record the exact approval (issue
comment, gate phrase or message) and the date. Silence is not approval.

Fallback: if `to-spec` is unavailable, write the same sections into the issue tracker by hand and
mark `SKILL_UNAVAILABLE` in the run record.

Output: a spec link and the approval reference.

### 3. Break the spec into tickets

Use `to-tickets` to produce tracer-bullet tickets. Each ticket must state:

- the outcome and the acceptance criteria;
- the blocking edges (what must land first);
- the verification command or scenario;
- the files or modules it owns;
- the evidence it must leave.

Rules:

- One ticket, one vertical slice. Do not split by layer when the slice can ship end to end.
- A shared file or shared contract is a serialization edge, not a parallel edge.
- Every ticket has an independent acceptance check. A ticket that cannot be checked is not ready.

Output: a ticket set with blocking edges and acceptance checks.

### 4. Plan the dependency order

Build the graph from the tickets, not from the file tree.

- Sort by blocking edges; put independent tickets in the same wave.
- Mark shared-file owners and shared-contract changes as serial.
- For COMPLEX, when the owner requests ULW, write the plan to `.omo/plans/<slug>.md`, then run
  `plan-reviewer`. The plan lists every top-level checkbox with its acceptance command. If ULW was
  not requested, use a written plan plus `to-tickets` instead.
- For STANDARD, a dependency table in the issue is enough.
- For LIGHT, a checklist in the task is enough.

Rules:

- A wave is a set of tickets that can be verified independently after the wave.
- Do not open a worktree per ticket when the tickets share a file; serialize them instead.
- Do not start construction from a plan that has an unresolved dependency or an unowned shared file.

Output: waves, worktree list, file ownership and the first wave to start.

### 5. Construct

Use `implement` and `tdd` for each ticket. The red test is the first evidence.

- STANDARD: one branch or worktree, one implementer per ticket.
- COMPLEX: one worktree per independent unit; use `parallel-implementation` for waves; use
  `ulw-execute` only when the owner requested it and the plan exists.
- LIGHT: direct edit plus the targeted test; do not force a worktree or a multi-agent review.
- Keep the change as small as the ticket requires. Log an out-of-scope defect instead of fixing it
  silently.

Evidence: the failing test output before the fix, the passing test output after, and the affected
regression command.

### 6. Accept

Run the acceptance checks from the spec and the tickets, on the exact SHA.

- Use `review-work` at the end of a ticket or candidate.
- If the work touches a platform path, use `native-platform-validation` and keep fixture, real and
  production evidence separate.
- If a finding appears, enter `review-repair-loop.md`; do not mark the ticket done from the
  implementer's own report.
- One PASS covers one SHA. A green check on an older SHA is not evidence for the current HEAD.

Evidence: command, exit code, key output, artifact path or screenshot, and the SHA.

### 7. Deliver

Use the delivery mode the project declared: commit, branch, PR, package or handoff.

- Use `release-and-recovery` when a candidate, tag, bundle or restore test is needed.
- Use `software-engineering/handoff` (the compression path) for a session handoff. Do not use
  `productivity/handoff` (the resume path) unless resuming is the intent. State the exact SHA, what
  is verified, what is unverified and the next command.
- Do not push, open a PR, merge, publish or deploy without the approval the project requires.
- After delivery, the milestone stops. Do not start the next phase because the current one is done.

Output: the delivered artifact, its SHA and a handoff or release record.

## Outputs

- Requirement statement and approval reference.
- Spec link and ticket set.
- Dependency waves and worktree list.
- Changed files and the red and green commands.
- Review verdict on the exact SHA.
- Acceptance evidence per ticket.
- Delivery artifact, SHA and handoff.
- Open UNVERIFIED items and deferred findings.

## Evidence

| Stage | Minimum evidence | Not enough |
| --- | --- | --- |
| Requirement | Owner words and approval reference | "The owner probably wants" |
| Spec | Link plus approval | A chat message that says "looks good" without scope |
| Tickets | Acceptance check per ticket | A list of file names |
| Plan | Blocking edges and waves | A flat list with no order |
| Construction | Red test then green test on the same SHA | "It compiles" |
| Acceptance | Command, output, SHA, environment | A screenshot with no SHA or environment |
| Delivery | Artifact, SHA, restore or handoff | "Pushed" with no commit id |

Rules:

- Fixture E2E, real E2E and production acceptance are different evidence classes. Never label one as
  another.
- CI green is not real platform behavior. Name the real surface and what it proved.
- If the evidence is missing, the item is `UNVERIFIED`, not PASS.

## Stop conditions

Stop and report when:

- the spec or the acceptance criteria are not approved;
- a ticket has no independent acceptance check;
- a shared file or contract has no owner and two waves would touch it;
- the same failure signature repeats twice (see `review-repair-loop.md`);
- the fix requires a spec, ticket or frozen contract change;
- a destructive, paid, public or credential action needs owner approval;
- the required real platform or environment is unavailable, and the fallback evidence cannot support
  the claim;
- the milestone is complete and the owner has not opened a new one.

## Handoffs

- Write the handoff where the project expects it (issue comment, `handoffs/<ticket>.md`, or the
  session handoff file). Do not duplicate the whole plan.
- The handoff names the exact SHA, the changed files, the commands already run, the open items and
  the next command. It does not claim a check that was not run.
