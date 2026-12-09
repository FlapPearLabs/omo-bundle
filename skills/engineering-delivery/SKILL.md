---
name: engineering-delivery
description: Use when a confirmed requirement needs to move through spec, tickets, dependency planning, construction, independent acceptance and a verified delivery record.
---

# Engineering Delivery

This is the routing layer between a requirement and a verified delivery. It chooses the scale, names the skill that does each stage, and defines the evidence that closes the task. It does not copy the body of `to-spec`, `to-tickets`, `implement`, `tdd`, `ulw-plan` or `ulw-execute`.

## When to use

- A feature or fix has an approved outcome and needs more than a one-line edit.
- A spec or ticket set already exists and needs dependency order, construction and acceptance.
- A change crosses files, modules, platforms or sessions and needs an evidence trail.
- The owner asks for a scale decision, a gate check, a status report or a delivery record.

## When not to use

- A one-line answer, a pure lookup, or a mechanical edit with an existing command.
- A requirement that is still changing and has no approved scope. Use `grill-with-docs` or `grill-me` first.
- A foggy area that needs decisions before a plan. Use `wayfinder` first and return here when its decision tickets are closed.
- A task that a native or Matt skill already covers directly. Call that skill instead of this router.

## Preconditions

- The requirement in the owner's words plus the approval reference. Silence is not approval.
- Repository, base branch, base SHA, integration branch and the worktree rule.
- Acceptance owner, decision maker, verification commands, target platforms and evidence location.
- Existing specs, tickets, ADRs, rules and known `UNVERIFIED` items.
- A scratch directory for logs and a path for the delivery record.
- If a field is missing, stop before writing the spec. Do not fill it by guessing.

## Scale modes

| Mode | Choose when | What this skill adds | What it skips |
| --- | --- | --- | --- |
| LIGHT | One or a few files, low risk, no shared contract, easy rollback | Short restatement, one checklist, targeted test, self-check | Spec, ticket set, worktree, multi-agent review |
| STANDARD | A business function across a few files or modules, regression risk | Spec or issue, small ticket set, dependency table, TDD, independent review on the exact SHA | Wave isolation and adversarial platform gates |
| COMPLEX | Cross-module or cross-platform, shared contract, production path, long run, parallel units | Plan plus ticket DAG, waves, one worktree per unit, independent review, adversarial and real-platform gates | Nothing that the project risk tier requires |

Rules:

- A higher project risk tier always wins. The scale mode can raise process, never lower a gate.
- If the mode is unclear, start at STANDARD and downgrade only after the first read.
- Do not force the COMPLEX path on a LIGHT task.
- `ulw-plan` and `ulw-execute` are explicit-request workflows. Do not claim they ran when the owner did not request them.

## Minimal steps

1. **Classify the scale.** Apply the table above and record the mode, the reason and the artifact list. Use `ask-matt` only when the workflow itself is unclear; do not use it to avoid deciding.
2. **Confirm the requirement.** Restate the problem, the user, the success condition, the non-goals and the constraints. Separate owner words from agent inference. Use `grill-with-docs` or `grill-me` when a real gap, conflicting constraint or unstated trade-off exists. For LIGHT, a short restatement is enough.
3. **Write the spec.** Use `to-spec` to publish the problem, users, behavior, non-goals, acceptance criteria and constraints. LIGHT may skip the spec when the task and its acceptance fit in the issue or checklist. Record the approval reference before tickets are executed. If `to-spec` is unavailable, use the spec fields in [references/scale-and-evidence.md](references/scale-and-evidence.md) and record `SKILL_UNAVAILABLE`.
4. **Break the work into tickets.** Use `to-tickets` to produce vertical slices. Each ticket states the outcome, an independent acceptance check, the blocking edges, the files or modules it owns and the evidence it leaves. One ticket must be verifiable without reading the implementation. A shared file or shared contract is a serialization edge, never a parallel edge. LIGHT uses one checklist item.
5. **Plan the dependencies.** For COMPLEX with an explicit ULW request, run `ulw-plan` to write `.omo/plans/<slug>.md`, then have `plan-reviewer` review it. Otherwise build the wave table from the ticket edges. Merge HARD, INTERFACE, FILE and ACCEPTANCE edges before checking for cycles; a graph that ignores FILE edges can still deadlock. Derive file ownership from the ticket declarations, not from a hand-written matrix. If the checker is new or changed, run it on a known-bad graph first and confirm it fails for the expected reason. Do not start construction with an unresolved dependency or an unowned shared file.
6. **Construct.** Use `implement` and `tdd` for each ticket: red test first, then the minimal fix, then the affected regression on the same SHA. STANDARD uses one implementer per ticket on one branch or worktree. COMPLEX hands the wave table to `parallel-implementation`; use `ulw-execute` only when the owner requested ULW and the plan exists. LIGHT edits directly and runs the targeted test.
7. **Accept.** Use `review-work` at the ticket or candidate boundary and `code-review` for the diff. The reviewer is not the implementer. The verdict binds to the full HEAD SHA, and one `APPROVE` covers one SHA. Repair findings with `tdd`: add the failing test first, fix, rerun and record both outputs. When the same failure signature repeats twice, stop and report instead of forcing a third round.
8. **Deliver.** Use `handoff` from the `software-engineering` group (the compression path, not `productivity/handoff`) for a session handoff. Use `release-and-recovery` when a candidate, tag, bundle or restore test is needed. Do not push, open a PR, merge, publish or deploy without the approval the project requires. When the milestone is complete, stop; do not open the next phase.

## Native tools and existing skills

| Tool or skill | Purpose in this flow |
| --- | --- |
| `ask-matt` | Route to the right workflow when the workflow itself is unclear |
| `grill-with-docs`, `grill-me` | Close a requirement gap or conflicting constraint |
| `to-spec` | Publish the spec and its acceptance criteria |
| `to-tickets` | Produce vertical tickets with blocking edges and acceptance checks |
| `ulw-plan`, `plan-reviewer` | Write and review a COMPLEX plan when ULW is explicitly requested |
| `ulw-execute` | Durable execution with Boulder state and the evidence ledger when requested |
| `implement`, `tdd` | Construction and test-first repair |
| `parallel-implementation` | Wave execution, one worktree per unit, file ownership and integration |
| `review-work`, `code-review` | Independent acceptance and diff review |
| `test-and-ci-gate-integrity` | Create or change a gate, checker, manifest or must-reject test |
| `verified-evidence-archive` | Preserve volatile evidence and bind it to a frozen SHA |
| `handoff` | Compress the current state into a handoff for the next session (`software-engineering/handoff`, not the resume path) |
| `release-and-recovery` | Candidate package, tags, archive, restore test and cleanup |

Do not duplicate the body of any listed skill. This skill supplies routing, gates, acceptance and stop conditions only.

## Output format

Write one delivery record per task or ticket set. The record contains:

- `Scale`: LIGHT, STANDARD or COMPLEX, with the reason.
- `Requirement`: owner words and approval reference.
- `Spec`: link or path, or `not required` with the LIGHT reason.
- `Tickets`: one row per ticket with outcome, owned files, acceptance check and evidence.
- `Plan`: wave table or plan path, including the edge types that were checked.
- `Construction`: changed files, red command and output, green command and output, affected regression.
- `Review`: reviewer, full reviewed SHA, verdict and any open findings.
- `Acceptance`: command, output, environment and SHA for every claim.
- `Delivery`: commit, branch, PR, package or handoff, with its SHA.
- `UNVERIFIED`: every remaining item with its unlock condition.
- `Deferred`: hardening or out-of-scope findings, with impact and a fix direction.

Use the templates in [references/handoff-and-acceptance.md](references/handoff-and-acceptance.md) for the acceptance packet and handoff.

## Acceptance

The delivery record is accepted only when these checks pass:

- Every required label above is present: `grep -E '^- (Scale|Requirement|Spec|Tickets|Plan|Construction|Review|Acceptance|Delivery|UNVERIFIED|Deferred):' <delivery-record>` returns 11 lines, one per label.
- No ticket row contains `TBD`, `TODO` or `n/a` in the outcome, acceptance or owned-files fields.
- Re-run each green command from the record. It exits 0 and prints a pass count or equivalent result on the recorded SHA.
- `git rev-parse HEAD` equals the SHA named in the review and acceptance rows.
- For every ticket, `git diff --name-only <ticket-base>..<ticket-head>` is a subset of the files the ticket owns.
- The review row names a reviewer who did not implement the change, and the verdict is bound to the same full SHA.
- Every `UNVERIFIED` row has an unlock condition. No unrun check is labeled `APPROVE`.
- The approval reference is an owner message, issue comment or gate phrase, not the agent's own statement.

Paste the command output into the record. A check that was not run is `UNVERIFIED`, not `APPROVE`.

## Stop conditions

Stop and report when:

- The spec or the acceptance criteria are not approved.
- A ticket has no independent acceptance check or no owned file set.
- A shared file or shared contract has no single owner, or the dependency graph has a cycle.
- Acceptance evidence is missing or was produced on an older SHA than the reviewed HEAD.
- The same failure signature repeats twice.
- A fix requires a spec, ticket or frozen contract change.
- A destructive, paid, public, credential or production action needs owner approval.
- The required real platform or environment is unavailable and the fallback evidence cannot support the claim.
- The milestone is complete and the owner has not opened a new one.

## Degradation

- **Matt skill missing:** record `SKILL_UNAVAILABLE`, use the matching template in `references/`, and say which stage lost its native procedure. Do not copy a replacement skill body.
- **`ulw-plan` missing:** write the plan and the ticket graph by hand, review it with `plan-reviewer` if available, and record that ULW planning did not run. Do not claim Boulder state exists.
- **`ulw-execute` missing:** execute with `task` and `parallel-implementation` and its wave evidence record. Record `SKILL_UNAVAILABLE` and the manual fallback.
- **Independent reviewer missing:** mark the review `PENDING` or `INCONCLUSIVE`, never `APPROVE`. Queue an external re-review with the exact SHA and the open risks.
- **Real platform missing:** mark the platform claim `UNVERIFIED`, give the exact next step and keep the local evidence separate from the real evidence.
- **`handoff` or `release-and-recovery` missing:** use the templates in `references/handoff-and-acceptance.md`, keep destructive git operations out of the fallback, and record `SKILL_UNAVAILABLE` plus the checks that remain unrun.
- **Evidence archive unavailable:** keep the raw outputs in a scratch directory, record their hashes and paths, and mark the archive step `UNVERIFIED`.

## References

- [Scale and evidence](references/scale-and-evidence.md): mode selection, dependency edge types, evidence classes and false-green checks.
- [Handoff and acceptance](references/handoff-and-acceptance.md): acceptance packet, repair loop, status labels and handoff template.
