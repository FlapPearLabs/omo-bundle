# Scale and evidence reference

This file supports `engineering-delivery`. The skill keeps the short selector; this file holds the decision detail, the dependency edge model and the evidence rules.

## 1. Choosing the mode

Ask in this order:

1. Is there a shared contract, schema, state machine, production path, cross-platform behavior or a long-running run? If yes, choose COMPLEX.
2. Does the change cross more than one module, need a regression beyond the touched tests, or need an independent reviewer? If yes, choose STANDARD.
3. Can one person finish and verify it in one or a few files with an existing command? If yes, choose LIGHT.

If two answers conflict, take the higher mode. A project risk tier can raise the mode but never lower it. Do not use line count as the primary test.

When the mode is still unclear, start at STANDARD and downgrade after the first read. Record the reason in the delivery record.

## 2. Artifacts by stage

| Stage | LIGHT | STANDARD | COMPLEX | Gate |
| --- | --- | --- | --- | --- |
| Requirement | Short restatement | Restatement plus approval | Restatement, decision log and approval | Owner approval or a recorded standing authorization |
| Spec | Skip when the issue or checklist carries the behavior and acceptance | Spec link | Spec link plus non-goals and constraints | Approved before tickets are executed |
| Tickets | One checklist item | Small ticket set | Ticket DAG with blocking edges | Every ticket has an independent acceptance check |
| Dependency | None | Dependency table | HARD, INTERFACE, FILE and ACCEPTANCE edges | Acyclic construction graph; one owner per shared file |
| Construction | Direct edit plus targeted test | TDD on one branch or worktree | Waves, one worktree per unit, evidence ledger | Red then green on the same SHA |
| Acceptance | Targeted test plus repository checks | Independent review plus affected regression | Independent review, full-chain regression and real-platform gate | Verdict bound to the exact HEAD SHA |
| Delivery | Commit or handoff | PR or handoff as approved | Candidate, release record and recovery evidence | Approval plus artifact SHA |

## 3. Spec fields

When `to-spec` is unavailable, write these fields into the issue tracker and record `SKILL_UNAVAILABLE`:

- Problem: the observed condition and why it matters.
- Users: who consumes the result and what they do with it.
- Behavior: the expected outcome, inputs, outputs and error cases.
- Non-goals: what this change deliberately does not cover.
- Acceptance criteria: one check per observable behavior, each with a command or scenario.
- Constraints: compatibility, data, platform, security and approval limits.
- Open questions: any item the owner must answer before construction.

A spec without acceptance criteria is not ready for tickets.

## 4. Dependency edges

| Edge | Meaning | Rule |
| --- | --- | --- |
| HARD | One ticket needs another ticket's implemented output | Add the edge; do not start the later ticket before the earlier one lands |
| INTERFACE | One ticket needs a frozen contract, fixture or schema | Add the edge; a frozen document may satisfy it without an implementation ticket |
| FILE | Two tickets write the same file | Serialize them, name one contract owner, and make the order deterministic |
| ACCEPTANCE | A ticket's acceptance reads another ticket's output | Add the edge or move the assertion to the owning ticket |

Rules:

- Merge every gating edge type before a topological sort. HARD plus INTERFACE can be acyclic while the FILE edges still deadlock.
- Derive file ownership from the ticket declarations. Do not hand-write a matrix that claims independence.
- Include registration files, shared fixtures and generated indexes in the owned-file set. They are the usual omissions.
- A checker that proves the graph must be proved itself: run it on a known-bad graph and confirm it fails for the expected reason before trusting a green run.
- ACCEPTANCE edges are for readiness, not construction order. Do not put them into the construction wave graph.
- If the same source file must change in two waves, the second wave owns the file and the first wave must not leave an unfinished edit.

## 5. Evidence classes

| Claim | Minimum evidence | Not evidence |
| --- | --- | --- |
| Requirement confirmed | Owner words plus approval reference | "The owner probably wants this" |
| Spec approved | Spec link plus a dated approval | A chat message that says "looks good" without scope |
| Ticket ready | Outcome, acceptance command, owned files, evidence path | A list of file names |
| Red test | Command, nonzero exit and failure text on the base SHA | "A test was written" |
| Green | Command, exit 0 and pass count on the new SHA | "It compiles" |
| Review | Reviewer identity, full SHA, verdict | The implementer's own summary |
| Acceptance | Command, output, environment and SHA | A screenshot with no SHA or environment |
| Delivery | Artifact path or URL, SHA and approval | "Pushed" with no commit id |
| Platform | Real device or OS, command and output | CI green on a different platform |

Rules:

- One `APPROVE` covers one SHA. A new commit invalidates the old verdict unless a focused delta review binds the new SHA.
- Fixture, real and production evidence are different classes. Never label one as another.
- A sample is not a census. Label it as a sample.
- Enumerate the full file, schema or commit set before saying "none" or giving a count.
- Missing evidence is `UNVERIFIED`. Do not use "probably", "should" or "likely" in a completion claim.
- Manual evidence never stands in for automated evidence, and automated evidence never stands in for field acceptance.

## 6. False-green checks

| Symptom | Check that catches it |
| --- | --- |
| Unit tests pass but real data fails | Run a real payload and compare counts and bytes |
| Test oracle comes from the implementation | Pin an independent literal and mutate the implementation |
| A merge has no conflict but the product is broken | Compile and run the real entry point after the merge |
| A CI job cancels in seconds with zero steps | Read the platform annotation; treat it as not run |
| Only the default feature channel is green | Run every configured feature channel in its own target directory |
| A PASS is attached to an older SHA | Compare `git rev-parse HEAD` with the reviewed SHA |
| A ledger counts dropped items as done | Reconcile plan boxes and the todo list; report done, deferred and blocked separately |
| A text search is reported as a compiler scan | Name the command; if the compiler did not run, label the result as text search |
| "No output" comes from one grep | Enumerate the whole file or stream before claiming absence |
| A platform finding is deferred because its severity is low | Reproduce it on the target platform if it lies on this round's verification path |

## 7. Delivery record template

```markdown
# Delivery record: <title>

- Scale: <LIGHT|STANDARD|COMPLEX> because <reason>
- Requirement: <owner words and approval reference>
- Spec: <link or path, or "not required" with the LIGHT reason>
- Tickets: <ticket table path or inline table>
- Plan: <plan path or wave table path; edge types checked>
- Construction: <changed files, red command, green command, regression>
- Review: <reviewer, full SHA, verdict, open findings>
- Acceptance: <command, output, environment, SHA>
- Delivery: <commit, branch, PR, package or handoff, and SHA>
- UNVERIFIED: <item and unlock condition>
- Deferred: <finding, impact, fix direction>
```

Ticket table columns:

```markdown
| Ticket | Outcome | Owned files | Depends on | Acceptance check | Evidence |
| --- | --- | --- | --- | --- | --- |
```

## 8. Stop checklist

Stop before construction when any answer is false:

- The spec or acceptance criteria have an approval reference.
- Every ticket has an outcome and an independent acceptance check.
- Every shared file has exactly one owner and a deterministic order.
- The construction graph is acyclic with every gating edge type included.
- The verification commands exist and run on the base SHA.
- The review path names a reviewer who did not implement the change.

Stop before delivery when any answer is false:

- The reviewed SHA equals the delivery SHA, or a focused delta review covers the difference.
- Every acceptance claim has a command, output, environment and SHA.
- Every unrun check is labeled `UNVERIFIED`.
- No required approval is missing.
- The milestone is still the agreed scope.
