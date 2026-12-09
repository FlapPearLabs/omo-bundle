# Review and Repair Loop

Status: workflow reference for omo-bundle v0.1.0. It routes the review and repair stages; the
procedure lives in the named skills.

## Purpose

Take a ticket or candidate from an independent review to a verified verdict, and repair blocking
findings without weakening the acceptance criteria.

Flow: independent review -> business filter -> repair plan -> freeze acceptance -> TDD repair ->
adversarial verification -> fail loop -> dual-platform.

## When to use

- A ticket, branch, PR or candidate needs an independent verdict.
- A review finding needs a fix and a re-check.
- A release candidate needs a final gate.

## When not to use

- A typo with a direct test and no review requirement. Use the repository's normal check.
- A design that is still changing. Freeze the design or the acceptance first.
- A review that the implementer would run on their own change. That is self-review, not review.

## Inputs

- The exact candidate SHA and the branch or worktree it lives in.
- The ticket, spec and acceptance criteria.
- The changed files and the full diff.
- The key contracts, schemas, state machines or public interfaces the change touches.
- The red and green commands and their output.
- The platform matrix and the real surfaces available.
- The reviewer identity, and the evidence that the reviewer did not implement the change.

## The three hard rules

### Exact SHA rule

> One `APPROVE` covers one SHA. Only the last verdict on the pushed HEAD counts.

- The review package names a full commit SHA, not a branch name, tag or "latest".
- A verdict on an older SHA is not a verdict on the current candidate.
- If the candidate moves, re-review the new SHA. A delta review is allowed only when:
  - the same reviewer reviewed the previous SHA;
  - the delta is the only change;
  - the verdict explicitly names the new full SHA and the delta range.
- A merge or conflict resolution creates a new SHA. If the merge is a fast-forward of the reviewed
  SHA, the verdict may transfer. If the merge commit changes content, re-review the merge result.
- The merge gate checks that the SHA being merged is the SHA the reviewer named. A clean merge is
  not an approval.

### Reviewer independence rule

> The implementer is never the reviewer.

- The reviewer did not write any part of the change, the tests or the acceptance criteria.
- The reviewer is read-only: no edits, no commits, no branch changes, no pushes.
- If the reviewer wrote part of the change, choose another reviewer.
- A reviewer blocked by quota, access or time is `PENDING`, not `APPROVE`. Record the pending state and
  the exact SHA; do not transfer an older verdict.
- "Different model" is not enough by itself. The reviewer must be a different agent or person with a
  fresh context and the actual diff.

### Stop rule

> Same failure signature twice, third attempt stops.

- Compare the failure signature, not the wording: the failing test or command, the error code or
  message class, the file and the mechanism.
- If the second repair attempt produces the same signature, stop. Do not start a third attempt.
- Report: the ticket, both rejection texts, what each attempt established, the current SHA, the
  evidence, your judgment and the options.
- A new signature is a new finding, not a third attempt. A different failure is allowed to proceed,
  but it gets its own count.
- If the owner explicitly reopens the issue with new evidence, the count restarts and the reason is
  recorded.

## Steps

### 1. Freeze the review package

Give the reviewer the smallest complete package:

- ticket and spec link, with the requirement and acceptance IDs;
- exact SHA, changed files and the full diff;
- key contracts and the call chain the change affects;
- red and green commands and their real output;
- known risks, deferred items and UNVERIFIED items;
- the authoritative document paths.

Do not paste the whole governance corpus. A package that hides the diff is not a review package.

### 2. Independent review

- Use `code-review` for the two-axis review: Standards (does it follow the repository's rules and
  style) and Spec (does it meet the ticket's acceptance criteria).
- Use `review-work` for the post-implementation gate on a candidate.
- For a high-risk gate, use `omo-native-gate-reviewer` with a fresh context.
- The reviewer runs the relevant tests and reads the actual output. A verdict based only on the diff
  is a code-reading verdict, not a test verdict.
- Record: reviewer, date, full SHA, verdict, findings, commands and outputs.

Verdicts: `APPROVE`, `REJECT`, `INCONCLUSIVE`. Use the mapping table in `review-repair-acceptance`
for native and legacy labels. Do not invent a fourth verdict.

### 3. Business filter

Classify every finding before repairing:

| Class | Meaning | Delivery effect |
| --- | --- | --- |
| `PROTOTYPE_BLOCKER` | the prototype is wrong, unsafe or cannot be demonstrated | blocks merge or delivery |
| `HARDENING_DEFERRED` | real but not needed for this milestone | does not block; record the ID, impact, usage limit and next direction |
| `OPTIONAL` | style, polish or a future improvement | does not block; record it |

Rules:

- Classify by symptom and impact, not by who reported it. If the same symptom appears in a reviewer
  report and a real-platform run, it is one finding and it takes the higher severity.
- A deferred item is never marked `FIXED`.
- Do not expand the milestone to fix a deferred item. Do not hide a blocker by calling it hardening.
- If a finding needs a spec change, stop and ask the owner.

### 4. Write the repair plan

For each blocking finding:

- the behavior that is wrong;
- the test that will fail for the expected reason;
- the file, function or mechanism that causes it;
- the acceptance command and the expected result;
- the platform or environment where it must be checked.

If the cause is not understood, use `diagnosing-bugs` and build a failing feedback loop before
editing. A guard placed over an unknown cause is not a fix.

### 5. Freeze acceptance

Write the acceptance criteria before the fix and do not change them to match the fix.

- The criteria come from the ticket, spec or reviewer finding.
- If the fix cannot meet the criteria without changing the spec, stop and ask the owner.
- Record the freeze in the ticket or the review record.

### 6. TDD repair

- Add the failing test first. Commit it separately with a `test(...)` message.
- Run it and confirm it fails for the expected reason, not for a syntax error, a missing fixture or
  an unrelated failure.
- Fix the cause. Commit the fix separately with a `fix(...)` message.
- Run the test again and confirm green.
- Run the affected regression. If the change touches a shared contract, state machine, schema or
  integration node, run the affected full-chain regression.

Rules:

- Never delete or weaken a test to make the fix pass.
- A test that cannot fail is not a test. Mutate the fix or revert it once to prove the test catches
  the finding, then restore.
- No "fixed" claim without the red output and the green output.

### 7. Adversarial verification

Use a different angle from the implementer and, when possible, a different agent.

- Try the failure mode the review named, plus one adjacent failure mode.
- Check the real entry point, not only the unit. If the change is a CLI flag, run the binary's own
  `--help` and the actual command.
- Check the rendered value, not only that a flag exists.
- If the fix adds a guard, try to bypass it with the input the guard is meant to reject.
- For a platform path, run the platform or mark it UNVERIFIED.
- Record what was tried, what passed and what remains.

An adversarial probe that only repeats the implementer's test is not adversarial.

### 8. Fail loop

- If the repair passes, record the verdict and move to delivery.
- If the repair fails, re-run the same reviewer or a fresh independent reviewer.
- Use a focused re-review: previous finding, before and after diff, new failing test, regression
  result, final HEAD, affected call chain. Do not ask the reviewer to re-read the whole history
  unless the risk expanded.
- Count the failure signature. On the second same signature, invoke the stop rule.
- A reviewer's acceptance is not the owner's final acceptance. The gate is one input to the owner's
  decision.

### 9. Dual-platform gate

When the change touches a platform-specific path, prove both declared platforms:

- macOS and Windows if both are supported, or the two platforms in the project's support matrix.
- Run the same gate command on each platform, or the documented platform equivalent.
- A CI leg is one environment, not a real platform. If a real device is available, use it.
- If only one platform is available, mark the other `UNVERIFIED` and give the exact command and the
  expected output. Do not infer one platform from the other.
- A platform compile error is never fixed by deleting a cross-platform business test. Classify the
  test: platform-exclusive, platform-equivalent, or must-run-on-both, and gate only the genuinely
  exclusive part.

## Outputs

- Review report with reviewer, exact SHA, verdict and findings.
- Finding classification with IDs and delivery effect.
- Repair plan and frozen acceptance criteria.
- Red test commit and fix commit.
- Red and green outputs.
- Adversarial probe record.
- Dual-platform evidence or explicit UNVERIFIED items.
- Final verdict on the exact SHA that will ship.

## Stop conditions

- The same failure signature appears twice; the third attempt is not allowed.
- The acceptance criteria would need to change.
- The reviewer is unavailable or not independent; record `PENDING`, not `APPROVE`.
- The candidate SHA moved and cannot be re-reviewed.
- A real platform is required but unavailable, and the fallback cannot support the claim.
- A destructive, paid, public or credential action needs owner approval.
- The owner decides the scope or the risk differently.

## Final gate checklist

- [ ] The reviewer did not implement the change.
- [ ] The verdict names the full SHA that will be merged.
- [ ] Every blocking finding has a failing test and a green fix.
- [ ] No test was deleted or weakened.
- [ ] The adversarial probe is independent and recorded.
- [ ] Both platforms are proven or the missing one is UNVERIFIED.
- [ ] The deferred items have IDs and impact notes.
- [ ] The merge commit is the reviewed SHA, or the merge result was re-reviewed.
