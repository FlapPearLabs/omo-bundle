---
id: preferences-model-routing
name: Model Routing Policy
description: Policy for reading the owner model table, using configured chains and reporting the model that actually ran.
---

# Model Routing Policy

This is policy, not a model list. It contains no model identifier and no provider name. The owner's current configuration is the only source of truth.

## Policies

```yaml
policies:
  - id: MR-001
    scope: long_term
    preference: "Read the owner's current model table before choosing a route. Do not invent, rename or infer a model from an old session."
    source: [L-250fe-17, L-250fe-10, L-250fe-30]
    override: "The owner may update the table at any time; the current table wins."

  - id: MR-002
    scope: long_term
    preference: "Use the configured chain for the task category. Never substitute an unconfigured model, even when the current channel looks faster or cheaper."
    source: [L-250fe-17, L-250fe-30, L-24ae2-27]
    override: "Only the owner can name a substitute."

  - id: MR-003
    scope: long_term
    preference: "If the primary is unavailable, use the configured fallback chain. If every entry is unavailable, report the exact error and reduce concurrency or wait; do not invent a route."
    source: [L-250fe-10, L-24ae2-27, L-25650-13]
    override: "The owner may authorize a different route for the current run."

  - id: MR-004
    scope: long_term
    preference: "Report the model that actually ran, not the display name or the requested name. Verify the resolved model from the task record or a real output."
    source: [L-250fe-10, L-250fe-17, L-24ae2-27]
    source_note: "The reflection experiment recorded a requested model on attempt 1 and a different resolved model on attempt 2. See `research/NATIVE-COMMAND-EXPERIMENTS.md` U13 and `research/OMO-NATIVE-CAPABILITY-MATRIX.md` U01. A receipt that the route was accepted is not evidence that the intended model ran."
    override: "None. This is an evidence requirement, not a routing default."

  - id: MR-005
    scope: transient
    preference: "A provider outage, quota state or one-off route applies to the current run only. Do not write it into AGENTS.md, rules or long-term memory as a permanent rule."
    source: [L-250fe-10, L-24ae2-27, L-250fe-30, L-25650-13]
    override: "Not needed; the state expires with the run."

  - id: MR-006
    scope: obsolete
    preference: "A model route that the owner has corrected or replaced is obsolete. Keep it only as an audit note; never use it as an active default."
    source: [L-250fe-30, L-24ae2-27]
    override: "The owner may explicitly restore an old route."
```

## How to read and verify a route

1. Read the current model table from the live configuration, not from this file or from a previous session summary.
2. Use the chain configured for the task category. A custom agent name does not authorize a different model unless the table says so.
3. Before calling a channel available, get one real output. A configuration receipt, a successful tool return or a model name in a list is not a working model.
4. After the run, read the task record fields `requested_model`, `fallback_models`, `resolved_model` and `effective_model`. If the resolved or effective model differs from the requested one, report the difference and the fallback attempt.
5. Report the model identifier that actually ran. Do not report a display name, a friendly label or the model you intended to use.
6. If all configured entries are unavailable, report the exact error and stop or wait. Do not switch to an unconfigured model. Do not reuse a model that the owner reserved for an independent review as an implementer without saying that the independence is lost.

## Review independence

Review independence is a quality gate, not a routing preference. See [quality-gates.md](../rules/quality-gates.md) QUAL-006. A blocked, quota-limited or silent reviewer is pending, not PASS.

## Why this file has no model list

The source lessons are project-scoped because their model names are. This policy keeps only the authority, configured-chain and verification parts; it contains no model identifier or provider name. Model availability and quota are transient; they belong to the current run, not to a permanent rule.
