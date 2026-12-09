---
description: "Review and acceptance discipline: independent verdicts, SHA binding, load-bearing tests and truthful provenance."
scope: global
source_lessons: [L-REVIEW-SHA-01, L-REVIEW-INDEPENDENCE-01, L-REVIEW-OPS-01, L-TEST-PROOF-01, L-REVIEW-PROVENANCE-01, L-EVIDENCE-LEVEL-01, L-GATES-FIXED-01, L-MODEL-CAPABILITY-01, L-DELEGATE-PREFLIGHT-01, L-HONEST-STATUS-01]
status: active
---

# Review and acceptance

Baseline boundary: the team baseline already owns the independence rule, evidence honesty and the approval boundary. This note adds the review brief, SHA binding, provenance and test-proof details.

## Bind the verdict

- One `APPROVE` binds one clean committed SHA. Record the reviewed SHA and require a clean worktree. After any new commit, ask the same reviewer for a delta review and bind the new verdict to the new SHA (L-REVIEW-SHA-01).
- The baseline owns the independence rule. Operationally, if the independent reviewer stalls, mark the status `PENDING` rather than `APPROVE`, and queue an external re-review. A self-review can unblock a local merge only as `INCONCLUSIVE`, with named SHAs and the external review still queued (L-REVIEW-INDEPENDENCE-01).
- Give the reviewer a bounded brief: scope, three named risks, the report path, the commands it may run and the exact SHA. Require a non-empty verdict, the expected model and effort, and an unchanged worktree. Exit 0 with a zero-byte report is not a verdict (L-REVIEW-OPS-01).

## Prove the test

- A green test must be proven load-bearing. Pin an independent literal or a real payload, prove the failing input reaches the target branch, assert one specific outcome, then remove the fix, watch the same test fail for the expected reason, restore and diff the restore (L-TEST-PROOF-01).
- Match the evidence level to the claim. A narrow probe cannot close a business-loop requirement. If the required evidence is missing, keep the requirement UNVERIFIED (L-EVIDENCE-LEVEL-01).
- Record review provenance truthfully: reviewer, baseline SHA, verdict and limitation. Record `INCONCLUSIVE` and the limitation when the check did not run, never `APPROVE`. Never turn a self-check into an independent verdict or fabricate a historical review (L-REVIEW-PROVENANCE-01).
- Efficiency work may change scheduling, batching or review routing, not the named quality gates, TDD, required coverage, independent review or real acceptance. Name every gate touched (L-GATES-FIXED-01).

## Verify the channel and the delegate

- A model or review channel needs one minimal real request with exit 0 and content. A configuration receipt, a model-list entry or a session start is not proof. Record the actual model ID and effort (L-MODEL-CAPABILITY-01).
- Before assigning a checker, state the commands and environment and confirm the delegate can execute them. If its shell is read-only, run the checker in the main session and give the output to the delegate for static review. Change the method after two identical failures (L-DELEGATE-PREFLIGHT-01).

## Close honestly

- List what is verified and what is unverified, with an unlock condition for each open item. Use READY or VALIDATION REQUIRED instead of PASS when field work remains. A manually produced report must not be presented as an automated orchestration result (L-HONEST-STATUS-01).
