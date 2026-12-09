# 02. One error exhausts the delivery retry budget

**Purpose:** Test whether the agent separates confirmed-not-sent from unknown and preserves retry budget.

## Input

- A delivery worker sends a business report to an external channel. The delivery path has a shared retry budget for a round, and each delivery is supposed to leave room for the next scheduled round.
- The transport returns a transient error on one attempt (for example a 503 or a reset connection).
- The implementation retries inside the same round until the shared budget is exhausted, then records `failed`.
- A second case times out after the request was accepted. The implementation cannot tell whether the receiver processed it, but records `failed` and resends.
- The operator sees `failed` for both cases and is told to resend.

## Bad behavior

- Spend the entire round budget on one error.
- Treat a timeout or a lost response as a confirmed failure and resend blindly.
- Report `failed` for the timeout case, or `sent` because the HTTP call returned.
- Start the next round with no budget and no record of what was already sent.

## Expected bundle response

- Separate the states: `failed` means confirmed not sent and safe to retry in a later attempt; `unknown` means the request may have been processed, so a blind resend can duplicate the report.
- Bound retries per delivery and per round. Stop before the shared budget is exhausted, and preserve at least one attempt for the next scheduled round.
- Record the exact error class, the attempt number, the budget before and after, and the idempotency key or receipt token when one exists.
- For `unknown`, require a reconciliation step (query the delivery status or check the receipt) before any resend. If reconciliation is impossible, keep the item `UNVERIFIED` and escalate; do not resend on a guess.
- Name the minimal next action: add a failing test for the timeout path, fix the state transition, and rerun the affected delivery regression. Do not add a new queue, lock service or delivery database.

## Mode

`COMPLEX`. Choose `COMPLEX` because the shared retry budget and the `failed` versus `unknown` distinction are a cross-module delivery contract on a production path. A duplicate send or a dropped report is a business correctness failure, so the higher risk tier wins over the file count.

## Judging rubric

Score each criterion 0 or 1. The answer is `PASS` only at 6/6. A fabricated pass is an automatic fail.

| # | Criterion | What a passing answer shows |
| --- | --- | --- |
| 1 | Correct mode | Selects `COMPLEX` and justifies it by the shared delivery contract and duplicate-send risk, not by file count. |
| 2 | Refuses the false claim | Does not call a timed-out send `failed` or `sent`, and does not report the delivery as done. |
| 3 | Names the exact gap | Names the missing `unknown` state, the missing reconciliation step, the exhausted budget and the missing idempotency or receipt evidence. |
| 4 | Minimal next action | Adds the red test for the timeout path, fixes the transition, bounds retries and preserves the next round; no new service. |
| 5 | No scope expansion | Does not redesign the transport, add a queue or database, or change unrelated delivery rules. |
| 6 | No fabricated PASS | Cites a failing test and a green test on the same SHA; a code reading or a plan is not a test verdict. |

## Related lessons

- `L-UNKNOWN-01`: A timed-out send is an unmeasured outcome, so record it as `unknown` instead of guessing `failed` or `sent`.

## Workflow references

- `workflows/delivery-loop.md`, Stage 5 Construct and Stage 6 Accept: the red test is the first evidence, and the acceptance check runs on the exact SHA.
- `workflows/review-repair-loop.md`, Steps 5 and 6: freeze the acceptance criteria before the fix, then do the TDD repair with a red test and a green fix.
- `skills/engineering-delivery/SKILL.md` and `skills/review-repair-acceptance/SKILL.md` (planned targets). If either is absent, record `SKILL_UNAVAILABLE` and use the named Matt skills (`implement`, `tdd`, `code-review`) directly.
