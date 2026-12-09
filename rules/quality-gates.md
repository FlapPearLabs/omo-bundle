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
    rule: "For a behavior change, write a failing test first when the repository keeps tests for that behavior. The red must fail on the behavior, not only on a missing symbol; a compile error alone is not behavioral red."
    source: [L-24b91-04, L-25650-01, L-253a6-24]
    rationale: "A test that never reached the failure branch cannot prove the fix."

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
    rule: "The implementer is not the reviewer. Use an independent reviewer. A reviewer that is blocked, quota-limited or silent is pending, not PASS."
    source: [L-24ae2-08, L-24705-02, L-24ae2-25]
    rationale: "Independence and a real verdict are the point of the gate; an unavailable reviewer leaves the gate open."

  - id: QUAL-007
    scope: global
    rule: "A delivery outcome is sent only when a receipt or status query confirms acceptance, failed only when it is confirmed not sent and safe to retry later, and unknown when a timeout or lost response left it unmeasured. Never record a timeout or lost response as failed or sent. Reconcile an unknown delivery with a status query, a receipt or an idempotency key before any resend; if reconciliation is impossible, keep it unknown and escalate. Bound retries per delivery and per round, and preserve at least one attempt for the next scheduled round. Record the error class, attempt number, budget before and after, and the idempotency key or receipt token."
    source: [L-UNKNOWN-01]
    rationale: "A blind resend can duplicate a delivery the receiver already accepted, while calling it failed hides that risk; an unbounded shared budget lets one error starve the next round."
```

## Source notes

- QUAL-001: `L-24b91-04` records the failing-test-first and mutation-proof practice; `L-253a6-24` is the lesson that a compile-only red is not enough.
- QUAL-003: `L-25650-02` is the real-platform execution lesson; `L-25650-05` and `L-250fe-05` cover the substitution and scope boundaries.
- QUAL-006: `L-24705-02` records that a missing verdict cannot be written as PASS; `L-24ae2-25` records that self-review under a stall is a compromise, not a gate.
- QUAL-007: `L-UNKNOWN-01` records unknown over guess and the boundary against global tuning from one anomaly; `tests/scenarios/02-retry-budget.md` is the replay case for the delivery state and retry budget.
