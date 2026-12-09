# Finding ledger reference

This file supports `review-repair-acceptance`. It holds the business filter, the failure signature counter, the test integrity audit and the final record.

## 1. Business filter

| Class | Meaning | Delivery effect | Required record |
| --- | --- | --- | --- |
| `PROTOTYPE_BLOCKER` | Wrong, unsafe or cannot be demonstrated | Blocks merge or delivery | ID, symptom, evidence, impact, closing test, closing SHA |
| `HARDENING_DEFERRED` | Real but not needed for this milestone | Does not block | ID, impact, usage limit, fix direction, owner |
| `OPTIONAL` | Style, polish or future improvement | Does not block | ID, impact, fix direction |

Rules:

- Classify by symptom and impact, not by reporter.
- If the same symptom appears in two reports, keep one finding and take the higher severity.
- A deferred item is never `FIXED`.
- Do not expand the milestone to fix a deferred item.
- A finding that needs a spec or frozen contract change stops the repair and goes to the owner.

## 2. Failure signature

Record for each failed repair:

- Failing test or command.
- Error code or message class.
- File and mechanism.
- The attempt number and the SHA.
- The signature key, a short stable string built from the four fields above.

Stop when the same signature key appears for the second time. A new key is a new finding. Record the owner's reopen decision if the count restarts.

## 3. Test integrity audit

Run these before closing a repair:

- `git diff --diff-filter=D --name-only <base>..<head> -- '*test*' '*spec*'` lists deleted test files. Every entry needs a replacement test.
- `git diff --unified=0 <base>..<head> -- '*test*' '*spec*' | grep -E '^-[^-]'` lists removed test lines. Every removed assertion needs a replacement contract assertion and a positive test.
- Revert the fix on a scratch branch or mutate the implementation to the broken behavior. Run the new test. It must fail for the expected reason. Restore the fix and confirm green.
- A test that only checks a string the implementation also owns is not a behavior test. Pin an independent literal or a real output.

## 4. Final record

```markdown
# Review record: <candidate>

- Reviewer: <identity, not the implementer>
- SHA: <full reviewed SHA>
- Verdict: <APPROVE|REJECT|INCONCLUSIVE>
- Delta: <previous SHA and range, or "full review">
- Merge gate: <reviewed SHA and merge SHA>
- Frozen acceptance: <path and shasum>
- Commands: <command, exit code, key output>
- UNVERIFIED: <item and unlock condition>
- Deferred: <ID, impact, fix direction>

## Findings

| ID | Class | Symptom | Evidence | Impact | Status | Closing test | Closing SHA |
| --- | --- | --- | --- | --- | --- | --- | --- |
```

## 5. Status labels

| Label | Meaning |
| --- | --- |
| `APPROVE` | The named check ran on the named SHA and met the frozen criteria |
| `REJECT` | A blocking finding remains |
| `INCONCLUSIVE` | The review did not reach a decision, or required evidence is missing; it cannot close the candidate |
| `PENDING` | A required reviewer, command or external result has not returned (status, not a verdict) |
| `UNVERIFIED` | The check did not run or the evidence does not cover the claim |
| `SKILL_UNAVAILABLE` | A named skill could not be loaded; the fallback is recorded |

Never use `APPROVE` for a check that did not run. Never use `FIXED` for a deferred finding. `PENDING` is a status, not a verdict. The candidate stays open until a review returns `APPROVE`. The canonical mapping table is in [the skill](../SKILL.md#verdict-vocabulary).

## 6. Adversarial probe log

Record each probe:

- Angle: the named failure mode or the adjacent failure mode.
- Input: the exact input or environment.
- Expected: what the correct behavior should be.
- Observed: the real output.
- Result: `BLOCKED`, `PASSED` or `UNVERIFIED`.
- Artifact: path and SHA when the probe produced a file.

An adversarial probe that only repeats the implementer's test is not adversarial.
