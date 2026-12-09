---
id: preferences-owner-preferences
name: Owner Preferences
description: Long-term owner preferences with lesson sources, scope and explicit override paths.
---

# Owner Preferences

This file records defaults, not hard gates. The owner can override any preference in the current session; record the override. The team baseline in `~/.agents/AGENTS.md` remains higher authority for hard boundaries.

Scope values: `long_term`, `project_specific`, `transient`, `obsolete`. A preference with no corrected lesson source is marked `unverified` and is not a basis for blocking work.

```yaml
preferences:
  - id: PREF-001
    scope: long_term
    preference: "The team baseline owns reply language (`~/.agents/AGENTS.md` section 一.1); this bundle adds only plain owner-facing wording without em dash or en dash characters."
    source: []
    status: unverified
    source_note: "No corrected session lesson covers language or punctuation. The baseline owns the rule; this entry only points to it and stays unverified."
    override: "The owner may ask for another language or style in the current session."

  - id: PREF-002
    scope: long_term
    preference: "The owner sets the model table. Do not substitute, rename or invent a model; report the model that actually ran."
    source: [L-250fe-17, L-250fe-10, L-250fe-30, L-25650-13]
    source_note: "L-250fe-17 is project-scoped because its model names are; this preference keeps only the owner-authority part and contains no model name."
    override: "The owner may change the table or name a substitute in the current session. The current table wins."

  - id: PREF-003
    scope: long_term
    preference: "Use the installed CodeGraph and Matt Pocock skills for navigation and delivery instead of rebuilding them."
    source: []
    status: unverified
    source_note: "No corrected session lesson directly proves this preference. Contextual evidence: `research/OMO-NATIVE-CAPABILITY-MATRIX.md` section 7 lists both as reused tools; the crosscheck candidate remains pending."
    override: "The owner may require a different tool or a manual path for a specific task."

  - id: PREF-004
    scope: long_term
    preference: "Parallel work needs real artifacts: task IDs, worktrees, handoffs and evidence. Agent count or a claim of parallelism is not progress."
    source: [L-24ae2-22, L-253a6-20, L-25081-24, L-24705-08]
    source_note: "L-253a6-20 and L-25081-24 are project-scoped; this preference keeps only the isolation and real-artifact parts and contains no project fact."
    override: "A small task may run serially with one worker and one evidence trail."

  - id: PREF-005
    scope: long_term
    preference: "The team baseline owns the approval classes (`~/.agents/AGENTS.md` section 一.6); this bundle adds only that a narrow approval covers the named items and a new batch needs a new approval."
    source: [L-25081-14, L-24b91-16, L-250fe-20, L-250fe-18, L-25650-09]
    source_note: "The approval classes are baseline-owned and are not claimed as session evidence. The narrow-approval scope is the bundle addition supported by the corrected reports."
    override: "The owner may authorize a named action explicitly. A new batch needs a new approval."

  - id: PREF-006
    scope: long_term
    preference: "Keep project facts out of global rules. A branch name, threshold, ticket ID, platform path or measured value stays in project-scoped memory or project rules."
    source: [L-24b91-19, L-250fe-29, L-25081-26, L-24ae2-26, L-24705-17]
    override: "The owner may explicitly promote a general lesson to global scope after removing the project facts."

  - id: PREF-007
    scope: long_term
    preference: "Business delivery first. Prefer a complete verified result over endless local hardening, and do not repeat reviews that add no new evidence."
    source: [L-24b91-07, L-24b91-14, L-24ae2-23, L-24705-03, L-24ae2-22]
    override: "The owner may require a hardening round or a full review for a named risk."

  - id: PREF-008
    scope: long_term
    preference: "The team baseline owns evidence honesty (`~/.agents/AGENTS.md` section 一.3); this bundle adds only the split between a missing feature and missing verification, with the missing part marked UNVERIFIED."
    source: [L-24b91-12, L-250fe-21, L-250fe-08, L-24ae2-21, L-25650-08]
    source_note: "The baseline owns the honesty rule. The feature-versus-verification split is the bundle addition supported by the corrected reports."
    override: "None. This is a baseline honesty requirement, not a style default."

  - id: PREF-009
    scope: long_term
    preference: "When a real device or real platform is available, use it for platform evidence. CI green or a local equivalent is not a substitute."
    source: [L-25650-02, L-25650-18, L-250fe-19, L-250fe-05, L-25650-05]
    override: "If the real environment is unavailable, record the substitute evidence and the remaining gap; do not claim the real surface passed."

  - id: PREF-010
    scope: long_term
    preference: "The team baseline owns scope honesty (`~/.agents/AGENTS.md` section 一.4); this bundle adds only the milestone stop, with no unrequested phase, re-review or refactor after the goal is complete."
    source: [L-24705-01, L-24705-17, L-24b91-14, L-25650-06]
    source_note: "The baseline owns scope honesty. The milestone stop is the bundle addition supported by the corrected reports."
    override: "The owner may open the next phase explicitly."

  - id: PREF-011
    scope: project_specific
    preference: "Project-specific measured values and names stay at project scope. Only the general lesson may be promoted after review and removal of the project facts."
    source: [L-24b91-19, L-250fe-29, L-25081-26]
    override: "The owner may promote a project rule to global scope explicitly."
```

## Notes on the sources

- PREF-001 and PREF-003 are marked `unverified` because no corrected session lesson directly supports them. PREF-001 points to the baseline language rule; PREF-003 points to bundle research. Neither is evidence that the bundle passed a review.
- PREF-002 is a long-term preference about authority, not a model list. The model identifiers in the source lessons are transient and do not appear here.
- PREF-005 points to the baseline approval classes and keeps only the narrow-approval addition; the classes themselves are not claimed as session evidence.
- PREF-011 is the explicit project-scope boundary. It contains no project name or measured value.
