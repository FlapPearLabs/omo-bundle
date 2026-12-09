---
id: rules-quality-gates
name: Quality Gates
description: Test, regression, review and evidence gates for the bundle, each sourced from corrected session lessons.
alwaysApply: true
---

# Quality Gates

This file defines the gates that must hold before a change is called complete. It does not repeat the team baseline in `~/.agents/AGENTS.md`; approval classes, secrets and destructive actions stay there.

Scope is `global` unless a row says otherwise. Sources are lesson IDs from the corrected session reports under `evidence/sessions/`.

```yaml
rules:
  - id: QUAL-001
    scope: global
    rule: "The team baseline owns evidence honesty (`~/.agents/AGENTS.md` section 一.3); this gate adds the acceptance evidence standard: for a behavior change, write a failing test first when the repository keeps tests for that behavior, and make the red fail on the behavior rather than on a missing symbol. A compile error alone is not behavioral red, and a green test alone is not acceptance evidence."
    source: [L-24b91-04, L-25650-01, L-253a6-24]
    rationale: "A test that never reached the failure branch cannot prove the fix; acceptance evidence needs the behavioral red and the green result."

  - id: QUAL-002
    scope: global
    rule: "A change to a shared contract, schema, state machine or integration node needs the affected full-chain regression on the integration tree, not only the changed module."
    source: [L-24b91-02, L-250fe-01, L-24ae2-05, L-250fe-02]
    rationale: "A clean text merge and a green unit test can both miss a broken downstream path."

  - id: QUAL-003
    scope: global
    rule: "CI green is not real platform behavior. Name the real surface: platform, device, production build or live service. If the real surface was not exercised, say UNVERIFIED."
    source: [L-25650-02, L-25650-05, L-250fe-05, L-25650-18]
    rationale: "A substitute environment proves only what it ran; the claim must match the surface."

  - id: QUAL-004
    scope: global
    rule: "One PASS covers one SHA. Review the exact HEAD that will ship. After any change, re-review the new SHA or mark the old verdict stale."
    source: [L-24b91-03, L-250fe-03, L-253a6-02]
    rationale: "A verdict on another tree or commit does not transfer."

  - id: QUAL-005
    scope: global
    rule: "Never delete or weaken a test to make a change pass. If an old assertion is wrong, replace it with a contract-based assertion and add a positive test for the new behavior."
    source: [L-24b91-04, L-25650-22, L-25650-01]
    rationale: "Deleting coverage converts a failure into silence."

  - id: QUAL-006
    scope: global
    rule: "The team baseline owns implementer not reviewer (`~/.agents/AGENTS.md` section 一.5); this gate adds only the independent reviewer's review package and exact SHA binding, and a reviewer that is blocked, quota-limited or silent is pending, not PASS."
    source: [L-24ae2-08, L-24705-02, L-24ae2-25]
    rationale: "Independence and a real verdict are the point of the gate; the package binds the verdict to the exact SHA, and an unavailable reviewer leaves the gate open."

  - id: QUAL-007
    scope: global
    rule: "A delivery outcome is sent only when a receipt or status query confirms acceptance, failed only when it is confirmed not sent and safe to retry later, and unknown when a timeout or lost response left it unmeasured. Never record a timeout or lost response as failed or sent. Reconcile an unknown delivery with a status query, a receipt or an idempotency key before any resend; if reconciliation is impossible, keep it unknown and escalate. Bound retries per delivery and per round, and preserve at least one attempt for the next scheduled round. Record the error class, attempt number, budget before and after, and the idempotency key or receipt token."
    source: [L-UNKNOWN-01]
    rationale: "A blind resend can duplicate a delivery the receiver already accepted, while calling it failed hides that risk; an unbounded shared budget lets one error starve the next round."

  - id: QUAL-008
    scope: global
    rule: "A cross-platform compile error is not a reason to delete a business test. Classify each affected test as Unix-only, Windows-equivalent or dual-platform; gate only the genuinely Unix-only implementation detail, keep the business assertion on both platforms, and record any Windows capability gap with its manual fallback."
    source: [L-CROSS-PLATFORM-TESTS-01]
    rationale: "A platform-specific detail can be gated; deleting the whole test removes the business coverage on every platform."

  - id: QUAL-009
    scope: global
    rule: "A finding or guard on a platform path is reproduced on the target platform before it is called Low or deferred. One symptom gets one classification across review and real-machine channels, and any channel that reproduces it reopens the item. Capacity, permission and security guards fail closed when identification fails, and the refusal reason is derived from the error code or prefix rather than a catch-all label."
    source: [L-PLATFORM-SAFETY-01]
    rationale: "A deferral based on the reporting channel rather than the symptom lets a known platform defect ship."

  - id: QUAL-010
    scope: global
    rule: "Read the CI job annotation and step count: a zero-step job never ran, which is neither a test failure nor a pass. When cloud CI is unavailable, local native execution requires Owner authorization, the same SHA and tree as the cloud job, and the LOCAL_NATIVE_CI_EQUIVALENT label; preserve the cloud red and do not report it as green."
    source: [L-CI-ENV-01]
    rationale: "A job that never started and a local run are two different claims; labelling both green hides the one environment that did not execute."
```

## Source notes

- QUAL-001: the baseline owns evidence honesty; the failing-test-first practice is the bundle addition. `L-24b91-04` records the practice; `L-253a6-24` is the lesson that a compile-only red is not enough.
- QUAL-003: `L-25650-02` is the real-platform execution lesson; `L-25650-05` and `L-250fe-05` cover the substitution and scope boundaries.
- QUAL-006: the baseline owns implementer not reviewer; the exact-SHA review package and pending status are the bundle additions. `L-24705-02` records that a missing verdict cannot be written as PASS; `L-24ae2-25` records that self-review under a stall is a compromise, not a gate.
- QUAL-007: `L-UNKNOWN-01` records unknown over guess and the boundary against global tuning from one anomaly; `tests/scenarios/02-retry-budget.md` is the replay case for the delivery state and retry budget.
- QUAL-008: `L-CROSS-PLATFORM-TESTS-01` is project-scoped; the global rule keeps only the platform classification and the business-coverage constraint and contains no project fact.
- QUAL-009: `L-PLATFORM-SAFETY-01` merges the review-channel and real-machine classification rule with the fail-closed guard and the derived refusal reason; the evidence rows are a permission error and a capacity refusal.
- QUAL-010: `L-CI-ENV-01` records the zero-step job, the runner-label probe, the fixed-sleep flake and the authorized local-equivalence rule; a local run is never a cloud pass.
