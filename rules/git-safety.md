---
id: rules-git-safety
name: Git Safety
description: Destructive-command, isolation and history rules for the bundle, each sourced from corrected session lessons.
alwaysApply: true
---

# Git Safety

This file defines the engineering safety rules that follow the team baseline. The baseline in `~/.agents/AGENTS.md` reserves destructive actions for the owner; this file adds the operational red-line command list, the recovery package, worktree isolation and history detail.

Scope is `global` unless a row says otherwise. Sources are lesson IDs from the corrected session reports under `evidence/sessions/`.

```yaml
rules:
  - id: GIT-001
    scope: global
    rule: "The team baseline owns destructive-command approval (`~/.agents/AGENTS.md` section 一.6); this bundle adds the operational red line, where force push, reset --hard, clean -fdx, gc --prune=now and unaudited bulk delete each need a named owner approval and a checked recovery plan."
    source: [L-24ae2-07, L-24b91-16, L-250fe-20, L-24b91-06]
    rationale: "These commands can destroy work that no later step can reconstruct."

  - id: GIT-002
    scope: global
    rule: "When more than one worker or ticket runs in parallel, give each independent unit its own worktree and branch; do not mix parallel workers in one branch. Derive file ownership mechanically instead of claiming disjointness by hand."
    source: [L-253a6-20, L-24705-08]
    rationale: "Shared branches and hand-written ownership maps hide write conflicts until merge time."

  - id: GIT-003
    scope: global
    rule: "Before deleting branches or worktrees, create and push a protection tag at the accepted SHA, record the inventory, create recovery refs, create and verify an external bundle, and save uncommitted work. Never move a protection tag."
    source: [L-24b91-16, L-24b91-06, L-250fe-15, L-25650-10]
    rationale: "A recovery package created after the delete proves only what survived, not that the delete was safe."

  - id: GIT-004
    scope: global
    rule: "Deleting a branch, worktree, cache or data set requires explicit owner authorization for the named items and a verified backup. A prior cleanup authorization does not cover a different batch or a whole directory."
    source: [L-24b91-16, L-25081-14, L-250fe-20, L-25650-09, L-24b91-06]
    rationale: "Authorization is item-scoped; a broad reading of a narrow approval is how protected work gets deleted."

  - id: GIT-005
    scope: global
    rule: "Stage only the paths named in the task or the evidence directory. Never stage the whole worktree with `git add .`; keep an archive or evidence commit limited to its declared artifacts."
    source: [L-25081-21, L-25081-23]
    rationale: "A scoped commit is auditable and cannot carry unrelated work."

  - id: GIT-006
    scope: global
    rule: "Do not rewrite published history. Repair a reviewed commit with a new commit and re-review the new SHA; amend only an unpushed local commit that no one else depends on."
    source: [L-24ae2-07, L-253a6-02, L-24b91-03]
    rationale: "Published history is shared state; a new commit preserves review provenance and other workers' bases."

  - id: GIT-007
    scope: global
    rule: "When a commit hook blocks work, read the hook and verify the gate it references. If the hook is orphaned, record it and disable or rename it explicitly; if the gate is real, satisfy it. Never use `--no-verify` silently."
    source: [L-HOOK-BYPASS-01]
    rationale: "A silent bypass leaves no record of which check was skipped and why."
```

## Source notes

- GIT-001: the baseline owns destructive-command approval; the named red-line commands and the checked recovery plan are the bundle addition.
- GIT-002: `L-253a6-20` is project-scoped; the worktree form generalizes its physical-isolation statement and contains no project facts. `L-24705-08` is the global lesson for mechanical file ownership.
- GIT-005: the corrected reports directly evidence explicit path staging and evidence-only archive commits in `L-25081-21` and `L-25081-23`. The broader one-commit-one-purpose form is `unverified` in the corrected reports; do not cite it as measured evidence.
- GIT-006: `L-24ae2-07` records the no-force-push and no-history-rewrite boundary; `L-253a6-02` and `L-24b91-03` record that a repair gets a new commit and a new SHA review.
- GIT-007: `L-HOOK-BYPASS-01` records a silent `--no-verify`; the rule keeps the explicit record and makes a real gate mandatory.
