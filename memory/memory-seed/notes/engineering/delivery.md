---
description: Delivery discipline for scope, phase boundaries, status truth and the smallest verified result.
scope: global
source_lessons: [L-HONEST-STATUS-01, L-STATUS-REPORT-01, L-CONTINUE-GOAL-01, L-PHASE-GATE-01, L-UNKNOWN-01, L-NO-IDLE-01, L-ONE-QUESTION-01, L-DEFECT-TRIAGE-01, L-CURRENT-STATE-01, L-APPROVAL-STATE-01]
status: active
---

# Delivery

Baseline boundary: the team baseline already owns scope honesty, evidence honesty, approval classes and the rule that the implementer is not the reviewer. This note records the transferable delivery lessons that are not a second rulebook.

## Start from the authorized outcome

- Restate the deliverable, the acceptance evidence and the stop condition before building. A new constraint is absorbed into the current plan, not used to reopen completed work (L-CONTINUE-GOAL-01).
- When the only blocker is one missing fact, ask one question with a recommended default and validate the answer immediately (L-ONE-QUESTION-01).

## Keep the phase boundary

- Treat the current authorization as a hard boundary. Deliver the current artifact and stop. Do not begin the next phase or acceptance step without a new owner decision (L-PHASE-GATE-01).
- Keep one authoritative approval state. If a frozen document is approved later, add a linked addendum with the approving SHA and scope instead of editing the frozen text or maintaining two states (L-APPROVAL-STATE-01).

## Report status truthfully

- Report at ticket level: done, partially done, in progress with real commit counts, not started, blocked. Say merged is not accepted and name the missing evidence (L-STATUS-REPORT-01).
- Keep done, deferred, blocked and dropped as separate counts. Use READY or VALIDATION REQUIRED when field work remains. Never mark a deferred item FIXED or count a dropped item as done (L-HONEST-STATUS-01).
- Mark unmeasured values unknown. Do not invent speedup multiples, completion times or missing timestamps, and do not turn a stage summary into a root cause (L-UNKNOWN-01).

## Use the wait productively

- While a review runs, dispatch safe independent work. If lane capacity blocks dispatch, report the real limit and the smallest unblock action instead of manufacturing preparation or waiting silently (L-NO-IDLE-01).
- Classify failures as product, tool or environment before assigning impact. A capacity guard is not a product defect, an observer bug is not a product defect, and an external disk event is an environment factor (L-DEFECT-TRIAGE-01).

## Re-enter a running task safely

- Before continuing from a handoff, prove the binary hash, source SHA, config, git status, worktrees and running services. Compare the handoff's clean or complete claims with live state and record the differences (L-CURRENT-STATE-01).

## Stop condition

- The phase is complete when its named evidence exists and the authorized scope is covered. Report the result, the evidence and the remaining gaps, then stop. Do not start an unrequested next phase (L-PHASE-GATE-01, L-HONEST-STATUS-01).
