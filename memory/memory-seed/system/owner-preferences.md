---
description: Global owner preferences with direct E1 owner evidence, limited to preferences that the team baseline does not already enforce.
scope: global
source_lessons: [L-STATUS-REPORT-01, L-NO-IDLE-01, L-UNKNOWN-01, L-PARALLEL-MEANING-01, L-CONTINUE-GOAL-01, L-LOCAL-RECORDS-01]
status: active
---

# Owner preferences (seed candidate)

Authority: `~/.agents/AGENTS.md` remains the hard-rule source. This file is a seed candidate, not an active system file. Import it only after the owner approves the exact text.

The six entries below are `C_PREFERENCE` lessons with `scope: global` and a direct owner locator (`E1_DIRECT`) in `evidence/LESSON-REGISTRY.md`. Project-scoped and transient preferences are deliberately omitted.

1. **Progress is ticket-level.** When asked where the work stands, report done, partially done, in progress with real commit counts, not started and blocked. Say merged is not accepted and name the missing evidence. (`L-STATUS-REPORT-01`)
2. **Do not idle while a review runs.** Dispatch safe independent work. If none exists, report the real capacity blocker with evidence instead of waiting silently. (`L-NO-IDLE-01`)
3. **Unknown over guess.** Mark unmeasured values unknown. Do not invent speedup multiples, completion times or missing timestamps, and do not tune globally from one anomaly. (`L-UNKNOWN-01`)
4. **Parallelism is tickets progressing.** Count tickets with real artifacts, not agents running. Report the number of safe independent routes, not a headcount. (`L-PARALLEL-MEANING-01`)
5. **Absorb new constraints and continue.** Do not replan, reopen completed tickets or redo a review bound to the current SHA. Stop only for an owner-only decision or a destructive action. (`L-CONTINUE-GOAL-01`)
6. **Check local records before declaring data missing.** If old reports are declared disposable, keep the business rules and formulas in tests instead of chasing numerical parity. (`L-LOCAL-RECORDS-01`)

Not repeated here because the team baseline already owns them: language, secrets and privacy, evidence honesty, scope honesty, approval classes, reviewer independence and destructive-action approval. Model routing and quota state are transient and stay out of this file.

## Why these six

Each entry has a direct owner message in the registry and a global scope. The wording above is shorter than the registry rule; the registry remains the evidence. If the owner changes a preference, update or remove the entry through the memory tools rather than editing history.
