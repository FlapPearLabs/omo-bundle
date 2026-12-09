---
id: rules-engineering-principles
name: Engineering Principles
description: Delivery, scope and evidence rules for the bundle, each sourced from corrected session lessons.
alwaysApply: true
---

# Engineering Principles

This file adds engineering detail; it does not repeat the team baseline. The team baseline in `~/.agents/AGENTS.md` remains higher authority for language, secrets, approval classes and destructive actions. On conflict, the stricter rule wins.

Scope is `global` unless a row says otherwise. Sources are lesson IDs from the corrected session reports under `evidence/sessions/`.

```yaml
rules:
  - id: ENG-001
    scope: global
    rule: "Deliver the smallest complete, verified business result first. Register deferred hardening in a visible debt entry instead of looping on local perfection."
    source: [L-24b91-07, L-24b91-12, L-24b91-14]
    rationale: "A runnable verified result is the unit of value; visible deferred debt keeps the remaining risk honest."

  - id: ENG-002
    scope: global
    rule: "Classify the task as LIGHT, STANDARD or COMPLEX before choosing process. LIGHT uses a direct edit, targeted tests and self-check. STANDARD adds a short spec, TDD and an independent review. COMPLEX adds a plan, waves, isolated worktrees, adversarial acceptance and an integration gate."
    source: [L-24ae2-14, L-24b91-20, L-24ae2-15]
    rationale: "Process weight is a cost; review loops and orchestration overhead dominate small changes."

  - id: ENG-003
    scope: global
    rule: "Done means reproducible evidence: a command, output, file, SHA or screenshot that another worker can check. Missing evidence is UNVERIFIED, never PASS."
    source: [L-24b91-12, L-250fe-21, L-250fe-08, L-24ae2-21]
    rationale: "Assertion without an artifact cannot be reviewed or reproduced."

  - id: ENG-004
    scope: global
    rule: "Keep development, candidate delivery and field acceptance separate. A green build or a candidate package does not prove field acceptance."
    source: [L-250fe-18, L-25650-08]
    rationale: "Each stage has a different environment and a different claim; merging them hides the unverified part."

  - id: ENG-005
    scope: global
    rule: "Keep the requested scope. Give every confirmed out-of-scope defect an explicit disposition: fix now, defer with impact, or reject. Do not fix it silently."
    source: [L-253a6-23, L-24b91-07, L-25081-20]
    rationale: "Silent fixes expand the change and hide risk; an explicit disposition keeps scope and debt visible."

  - id: ENG-006
    scope: global
    rule: "The team baseline owns scope honesty (`~/.agents/AGENTS.md` section 一.4); this gate adds only that the authorized scope ends at the phase or milestone, where the worker stops and reports instead of starting the next phase or a refactor the owner did not request."
    source: [L-24705-01, L-24705-17, L-24b91-14, L-25650-06]
    rationale: "Phase boundaries are authorization boundaries, not suggestions."

  - id: ENG-007
    scope: global
    rule: "After a compaction, do not act on the summary. Read the plan, Boulder state, the ledger tail, the todo list, git status and git log with the current SHA; reconstruct the current wave and the last verified checkpoint. Resume at that checkpoint, record the resume event, and do not restart from the first wave, re-plan or re-ticket. A completed item counts only when the ledger holds its evidence on the current SHA; a missing or inconsistent state file is named, not guessed."
    source: [L-CURRENT-STATE-01, L-CONTINUE-GOAL-01]
    rationale: "The summary is a lossy copy of durable state; restarting repeats work and re-planning reopens a frozen contract."
```

## Source notes

- ENG-002: `L-24ae2-14` and `L-24b91-20` support bounded review operations and orchestration capacity; `L-24ae2-15` records that a single-child task needs no lane reserve. The LIGHT, STANDARD and COMPLEX labels and their exact boundaries are a bundle design convention, not a measured threshold. The earlier `L-24ae2-24` was dropped in the lesson registry as an inference; do not cite it as a stable rule.
- ENG-004: `L-250fe-18` is project-scoped; the general separation is supported by the global lesson `L-25650-08`. `L-250fe-31` is the project-scoped field-acceptance gap and is not used as a global source.
- ENG-006: the baseline owns scope honesty; the phase and milestone stop is the bundle addition supported by the corrected reports.
- ENG-007: `L-CURRENT-STATE-01` requires live state and provenance before continuing; `L-CONTINUE-GOAL-01` forbids re-planning or redoing completed work; `tests/scenarios/06-compact-progress.md` is the replay case.
- No rule in this file contains a project-specific name, measured value or model identifier. Project facts stay in project-scoped notes, as required by ENG-005 and the team baseline.
