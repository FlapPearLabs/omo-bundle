---
name: review-repair-acceptance
description: Use when a ticket, pull request, branch or release candidate needs an independent verdict, or when a review finding needs a frozen acceptance criterion, a TDD repair and an adversarial re-check.
---

# Review, Repair and Acceptance

This is the routing layer between a review finding and a verdict that can ship. It freezes the acceptance criteria, separates blocking findings from deferred work, drives a test-first repair and binds the final verdict to one full SHA. It does not copy the bodies of `review-work`, `code-review`, `omo-native-gate-reviewer` or `tdd`.

## When to use

- A ticket, branch, pull request or candidate needs an independent verdict before merge or delivery.
- A reviewer returned `REJECT` and the finding needs a repair plan and a re-check.
- A release gate needs the exact SHA, the finding classification and the residual risk in one record.
- A finding may be a blocker or deferred hardening, and the delivery decision needs a business filter.
- A platform-specific path needs a dual-platform gate before the verdict is final.

## When not to use

- A typo or a one-line edit with a direct test and no review requirement. Use the repository's normal check.
- A design that is still changing. Freeze the design or the acceptance criteria first.
- A pure code-reading question with no verdict and no repair.
- A review that the implementer would run on their own change. That is self-review, not review.
- A task that `review-work` or `code-review` already covers directly with no extra routing. Call that skill.

## Preconditions

- The exact candidate SHA, the branch or worktree and the merge target.
- The ticket or spec with the requirement and acceptance IDs.
- The changed files, the full diff and the call chain or contract the change touches.
- The red and green commands with their real output.
- A reviewer who did not write the change, the tests or the acceptance criteria.
- The platform matrix and the real surfaces available.
- A scratch path for the review package and a path for the finding ledger.
- If a field is missing, record it as `UNVERIFIED` or `PENDING`. Do not fill it by guessing.

## Scale modes

| Mode | Choose when | What this skill adds | What it skips |
| --- | --- | --- | --- |
| LIGHT | One direct fix, one test, no review requirement | A short self-check and the targeted test | Independent reviewer, finding ledger, dual-platform gate |
| STANDARD | One ticket, one reviewer, one repair loop | Review package, business filter, frozen acceptance, TDD repair, focused re-review | Adversarial prober, multi-wave FAIL LOOP, dual-platform gate |
| COMPLEX | Release candidate, shared contract, multiple findings, platform path | Full flow: independent review, adversarial verification, FAIL LOOP, dual-platform gate | Nothing the project risk tier requires |

Rules:

- A higher project risk tier wins. The mode can add process, never remove a gate.
- Do not force the COMPLEX path on a LIGHT task.
- If the mode is unclear, start at STANDARD and downgrade after the first read.

## Verdict vocabulary

Use exactly one canonical verdict in every review record, finding ledger and handoff:

- `APPROVE`: the named checks ran on the named SHA and met the frozen acceptance criteria. No blocking finding remains.
- `REJECT`: at least one blocking finding remains.
- `INCONCLUSIVE`: the review did not reach a decision, or required evidence is missing. It cannot close the candidate.

`PENDING` is a review status, not a verdict. A required reviewer, command or external result has not returned; record `PENDING` until a review returns one of the three verdicts.

Mapping table. This is the only place a legacy verdict name may appear.

| Input | Source | Canonical verdict |
| --- | --- | --- |
| `APPROVE` | native `review-work` gate reviewer | `APPROVE` |
| `REJECT` | native `review-work` gate reviewer | `REJECT` |
| `INCONCLUSIVE` | native `review-work` gate reviewer that reaches no decision | `INCONCLUSIVE` |
| Standards and Spec reported, no blocking finding on either axis | native `code-review` two-axis output | `APPROVE` |
| A blocking finding on either axis | native `code-review` two-axis output | `REJECT` |
| A missing axis, a skipped report or no aggregate conclusion | native `code-review` two-axis output | `INCONCLUSIVE` |
| `PASS` | legacy bundle verdict | `APPROVE` |
| `CHANGES_REQUIRED` or `CHANGES REQUIRED` | legacy bundle verdict | `REJECT` |
| `NOT PASS` | legacy bundle verdict | `REJECT` |
| `INTERIM` | legacy bundle verdict | `INCONCLUSIVE` |

A review record uses the canonical token. It does not quote a legacy name except in a note that cites this table.

## Hard rules

### 1. One `APPROVE` covers one SHA

- The review package names a full commit SHA, never a branch name, tag or "latest".
- A verdict on an older SHA is not a verdict on the current candidate.
- If the candidate moves, re-review the new SHA.
- A delta review is allowed only when the same reviewer reviewed the previous SHA, the delta is the only change, and the verdict names the new full SHA and the delta range.
- A merge or conflict resolution creates a new SHA. A fast-forward of the reviewed SHA may transfer the verdict. A merge commit that changes content must be re-reviewed.
- The merge gate checks that the SHA being merged is the SHA the reviewer named. A clean merge is not an approval.

### 2. The implementer is not the reviewer

- The reviewer did not write any part of the change, the tests or the acceptance criteria.
- The reviewer is read-only: no edits, no commits, no branch changes, no pushes.
- If the reviewer wrote part of the change, choose another reviewer.
- A reviewer blocked by quota, access or time is `PENDING`, not `APPROVE`. Record the pending state and the exact SHA. Do not transfer an older verdict.
- A different model is not enough by itself. The reviewer must be a different agent or person with a fresh context and the actual diff.

### 3. Classify findings, do not expand scope

| Class | Meaning | Delivery effect |
| --- | --- | --- |
| `PROTOTYPE_BLOCKER` | The result is wrong, unsafe or cannot be demonstrated | Blocks merge or delivery |
| `HARDENING_DEFERRED` | Real but not needed for this milestone | Does not block; record the ID, impact, usage limit and fix direction |
| `OPTIONAL` | Style, polish or a future improvement | Does not block; record it |

- Classify by symptom and impact, not by who reported it. If the same symptom appears in a review report and a real-platform run, it is one finding and it takes the higher severity.
- A deferred item is never marked `FIXED`.
- Do not expand the milestone to fix a deferred item. Do not hide a blocker by calling it hardening.
- A bug outside the finding is recorded in the ledger, not fixed in this repair.
- If a finding needs a spec, ticket or frozen contract change, stop and ask the owner.

### 4. The same failure signature stops at two

- Compare the signature, not the wording: the failing test or command, the error code or message class, the file and the mechanism.
- If the second repair attempt produces the same signature, stop. Do not start a third attempt.
- Report the ticket, both rejection texts, what each attempt established, the current SHA, the evidence, your judgment and the options.
- A new signature is a new finding, not a third attempt. It gets its own count.
- If the owner reopens the issue with new evidence, the count restarts and the reason is recorded.

### 5. Tests are not deleted or weakened

- Never delete or weaken a test to make a repair pass.
- If an old assertion is wrong, replace it with a contract-based assertion and add a positive test for the new behavior.
- A test that cannot fail is not a test. Mutate the fix or revert it once on a scratch branch to prove the test catches the finding, then restore.
- No "fixed" claim without the red output and the green output.

## Minimal steps

1. **Freeze the review package.** Use `bash` to run `git rev-parse HEAD`, `git status --short` and `git diff <base>..<head>`. Use `git-master` for history questions and `read` for the ticket, spec and affected contracts. Write the package with `write`. The package states the full SHA, changed files, full diff, red and green commands, known risks and the reviewer independence declaration. Do not paste the whole governance corpus. Do not hide the diff.
2. **Request an independent review.** Use `code-review` for the two-axis review (Standards and Spec) and `review-work` for the post-implementation gate. For a high-risk gate, spawn `omo-native-gate-reviewer` with a fresh context through `task`, then read the verdict with `task_output`. The reviewer runs the relevant tests and reads the real output. A verdict based only on the diff is a code-reading verdict, not a test verdict.
3. **Apply the business filter.** Use `read` on the finding report and `write` to record one row per finding in the ledger. Assign `PROTOTYPE_BLOCKER`, `HARDENING_DEFERRED` or `OPTIONAL`. Record the symptom, evidence, impact, delivery effect and owner. Do not classify by reporter.
4. **Write the repair plan.** For each blocker, state the wrong behavior, the test that will fail for the expected reason, the file or mechanism that causes it, the acceptance command and the platform where it must be checked. If the cause is not understood, use `diagnosing-bugs` to build a failing feedback loop before editing. A guard over an unknown cause is not a fix.
5. **Freeze acceptance.** Use `write` to record the acceptance criteria from the ticket, spec or finding before the fix. Hash the acceptance file with `shasum -a 256` and record the hash. Do not change the criteria to match the fix. If the fix cannot meet the frozen criteria without a spec change, stop and ask the owner.
6. **Repair with TDD.** Use `tdd` for the red-green loop. Add the failing test first, run it with `bash` and confirm it fails for the expected reason. Commit the test separately with a `test(...)` message using `git-master`. Fix the cause with `edit` or `write`. Run the failing test again, then the affected regression, and record both outputs. Commit the fix separately with a `fix(...)` message.
7. **Verify adversarially.** Use a different angle from the implementer and, when possible, a fresh `task` child. Try the named failure mode plus one adjacent failure mode. Run the real entry point with `bash`, not only the unit test. Check the rendered value, not only that a flag exists. If the fix adds a guard, try to bypass it with the input the guard is meant to reject. Use `visual-qa` when the claim is visual. Record what was tried, what passed and what remains.
8. **Run the FAIL LOOP.** If the repair passes, record the verdict. If it fails, send the focused package back with `task_send` to the same reviewer or a fresh independent reviewer. The package contains the previous finding, the before and after diff, the new failing test, the regression result, the final HEAD and the affected call chain. Count the failure signature. On the second same signature, invoke the stop rule. A reviewer's acceptance is not the owner's final acceptance.
9. **Close the dual-platform gate.** When the change touches a platform-specific path, load `native-platform-validation` and prove both declared platforms. Run the same gate command on each platform or the documented platform equivalent. A CI leg is one environment, not a real platform. If only one platform is available, mark the other `UNVERIFIED` with the exact command and expected output. Do not infer one platform from the other. A platform compile error is never fixed by deleting a cross-platform business test.

## Native tools and existing skills

| Tool or skill | Purpose in this flow |
| --- | --- |
| `code-review` | Two-axis review: repository standards and the ticket's acceptance criteria |
| `review-work` | Post-implementation gate on a candidate or a release |
| `omo-native-gate-reviewer` | Fresh-context reviewer for a high-risk gate, when the target machine configures it |
| `tdd` | Red-green repair with a test that can fail |
| `diagnosing-bugs` | Build a failing feedback loop when the cause is not understood |
| `test-and-ci-gate-integrity` | Audit a gate, checker, manifest or must-reject test |
| `exact-sha-review-merge` | Exact-SHA re-review and fast-forward merge discipline |
| `verified-evidence-archive` | Preserve volatile evidence and bind it to a frozen SHA |
| `native-platform-validation` | Real device, real platform, CI substitute and fixture boundary |
| `task`, `task_send`, `task_output`, `task_cancel` | Spawn and steer an independent reviewer or prober |
| `bash`, `monitor` | Run commands, watch long runs and capture output |
| `read`, `write`, `edit` | Read the package, write the ledger and repair the cause |
| `git-master` | Git history, atomic commits and exact-SHA checks |
| `visual-qa` | Visual claim review when the change renders a UI |

Probe each skill by name before use. If a skill is missing, record `SKILL_UNAVAILABLE` and use the fallback in the Degradation section. Do not copy a replacement body.

## Output format

Write one review record and one finding ledger per candidate.

Review record fields:

- `Reviewer`: identity and the independence statement.
- `SHA`: the full reviewed SHA.
- `Verdict`: `APPROVE`, `REJECT` or `INCONCLUSIVE`. `PENDING` is a review status, not a verdict.
- `Commands`: each command, exit code and key output.
- `Findings`: one line per finding with its ledger ID.
- `Delta`: the previous SHA and delta range when a focused re-review was used.
- `Merge gate`: the reviewed SHA and the SHA to merge.
- `UNVERIFIED`: every claim that did not run.
- `Deferred`: every deferred or optional finding with impact and fix direction.

Finding ledger fields:

- `ID`: stable within the candidate.
- `Class`: `PROTOTYPE_BLOCKER`, `HARDENING_DEFERRED` or `OPTIONAL`.
- `Symptom`: the failing behavior, not the reporter's wording.
- `Evidence`: command, output and SHA.
- `Impact`: what the user or the delivery loses.
- `Status`: `OPEN`, `CLOSED` or `DEFERRED`.
- `Closing test`: the test that fails before and passes after.
- `Closing SHA`: the SHA that carries the fix.

## Acceptance

The review is accepted only when these checks pass:

- `git rev-parse HEAD` equals the `SHA` in the review record.
- The `Reviewer` field names a different agent or person from the implementer, and the record states that the reviewer did not write the change, the tests or the acceptance criteria.
- Every `PROTOTYPE_BLOCKER` has a red command and output, a green command and output, and a closing test on the final SHA.
- Every finding has a `Class` and a `Status`. No deferred item is marked `FIXED`.
- The frozen acceptance file has the same `shasum -a 256` before the repair and after the final green run.
- `git diff --diff-filter=D --name-only <base>..<head> -- '*test*' '*spec*'` is empty, or every deleted test file has a replacement test recorded in the ledger.
- `git diff --unified=0 <base>..<head> -- '*test*' '*spec*' | grep -E '^-[^-]'` shows no removed assertion without a replacement contract assertion and a positive test in the ledger.
- No `PENDING` or `UNVERIFIED` row is written as `APPROVE`.
- The merge target is the reviewed SHA, or the merge result was re-reviewed.
- Every dual-platform claim is `PROVEN` in the platform evidence record or `UNVERIFIED` with the exact next command.

Paste the command output into the record. A check that was not run is `UNVERIFIED`, not `APPROVE`.

## Stop conditions

Stop and report when:

- The reviewer is unavailable, not independent or blocked. Record `PENDING`, not `APPROVE`.
- The same failure signature appears twice. Do not start a third repair.
- The acceptance criteria would need to change.
- The candidate SHA moved and cannot be re-reviewed.
- A finding needs a spec, ticket or frozen contract change.
- The repair would expand the milestone or touch an unrelated file.
- A real platform is required but unavailable, and the fallback cannot support the claim.
- A destructive, paid, public or credential action needs owner approval.
- The owner decides the scope or the risk differently.
- The milestone is complete. Do not open the next phase.

## Degradation

- **A named review skill is missing:** record `SKILL_UNAVAILABLE`, use the review package and finding ledger in `references/`, and state which procedure lost its native skill.
- **`review-work` missing:** use `code-review` for the two-axis review and a fresh `task` reviewer for the gate. Record the substitution.
- **`code-review` missing:** use `review-work` and the package template. If neither is available, use a fresh `task` child with the diff and the acceptance criteria, record an `INCONCLUSIVE` note, and keep the status `PENDING` until an independent review exists.
- **`omo-native-gate-reviewer` missing:** spawn a fresh `task` child with `code-review` and the package. Record the substitution. If no independent reviewer is available, `PENDING`.
- **`tdd` missing:** write the failing test first, run it, fix, rerun, and record the same red and green evidence. Record `SKILL_UNAVAILABLE`.
- **`diagnosing-bugs` missing:** build the smallest failing reproduction with `bash` and record it before editing.
- **`verified-evidence-archive` missing:** keep the raw outputs in a scratch directory, record their paths and hashes, and mark the archive step `UNVERIFIED`.

## References

- [Review package](references/review-package.md): package fields, independence declaration, delta review and merge gate.
- [Finding ledger](references/finding-ledger.md): classification, failure signature counter, test integrity audit and verdict record.
