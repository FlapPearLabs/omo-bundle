# Review package reference

This file supports `review-repair-acceptance`. It holds the package fields, the independence declaration, the delta review rules and the merge gate.

## 1. Package fields

- Candidate: ticket or pull request ID and one-sentence outcome.
- Base SHA and head SHA, both full 40-character values.
- Branch or worktree, merge target and the exact command that will merge.
- Requirement and acceptance IDs from the ticket or spec.
- Changed files and the full diff.
- Key contracts, schemas, state machines or public interfaces the change touches.
- Red command and output, green command and output, affected regression command and output.
- Known risks, deferred items and `UNVERIFIED` items.
- Reviewer identity and the independence declaration.
- Authoritative document paths, not pasted copies.

## 2. Independence declaration

The reviewer states:

- "I did not write any part of the change, the tests or the acceptance criteria."
- "I am read-only. I will not edit, commit, branch or push."
- "I reviewed the full SHA named above, not a branch name."

If any statement is false, stop and choose another reviewer.

## 3. Delta review

A delta review is allowed only when:

- the same reviewer reviewed the previous SHA;
- the delta is the only change;
- the verdict names the new full SHA and the delta range;
- the reviewer re-runs the tests that cover the delta.

Otherwise, request a full re-review.

## 4. Merge gate

- The merge target must equal the reviewed SHA, or the merge result must be re-reviewed.
- A fast-forward of the reviewed SHA may transfer the verdict.
- A merge commit that changes content creates a new SHA and needs a new verdict.
- A clean merge is not an approval.
- Record the reviewed SHA, the merge SHA and the command that proves the relationship.

## 5. Verdict format

Use exactly one canonical verdict from [the mapping table](../SKILL.md#verdict-vocabulary):

- `APPROVE`: the named checks ran on the named SHA and met the frozen acceptance criteria.
- `REJECT`: a blocking finding remains.
- `INCONCLUSIVE`: the review did not reach a decision, or required evidence is missing.

`PENDING` is a review status, not a verdict. Do not invent a fourth verdict.

## 6. Review questions

Ask the reviewer to answer:

- Does the change meet the acceptance criteria on this SHA?
- Does it follow the repository's standards and existing patterns?
- Which tests ran, and which did not?
- What is the highest-risk path that is not covered?
- Which findings are blockers, deferred hardening or optional?
