---
id: preferences-readme
name: Preferences README
description: Authority order, scope definitions and update procedure for the bundle preferences.
---

# Preferences README

`preferences/` holds defaults that the owner can override. A preference is not a hard gate and never overrides a rule or the team baseline.

## Layer status

Status: `provisional` pending the Owner's exact-text approval (design review N7). The implementer does not self-approve this layer.

The team baseline in `~/.agents/AGENTS.md` owns language, approval classes, evidence honesty, scope honesty, reviewer independence and destructive-command approval. This directory adds only bundle-specific defaults and operational detail: model-routing authority, narrow approval scope, project-fact isolation, delivery-first sequencing, real-platform evidence and the milestone stop. On overlap, the baseline wins.

## Authority order

1. The owner's current instruction in the session.
2. The team baseline in `~/.agents/AGENTS.md` and the project `AGENTS.md`.
3. `rules/`. A hard rule outranks a preference.
4. The preference files in this directory.
5. `skills/` and `workflows/`. Procedure never outranks a preference.

If a preference and a rule disagree, follow the rule. If two preferences disagree, the more specific scope wins: `project_specific` outranks `long_term`, and `transient` is not a basis for a durable decision.

## Files

- [owner-preferences.md](owner-preferences.md): long-term and project-specific owner preferences (PREF).
- [model-routing.md](model-routing.md): model routing policy (MR).

## Scope values

| Scope | Meaning | Promotion |
| --- | --- | --- |
| `long_term` | A durable owner preference that applies across projects. | Requires repeated evidence and owner approval. |
| `project_specific` | A preference for one project or one round. | Does not become global without an explicit owner decision. |
| `transient` | A one-off model, quota, provider or environment state. | Expires with the run; never promote it. |
| `obsolete` | A preference the owner corrected or replaced. | Keep as an audit note only. |

## How to add or change a preference

1. Proposal: state the preference ID, scope, exact text, and the behavior it should change.
2. Evidence: cite a direct owner statement or at least one corrected lesson ID from `evidence/sessions/`. An agent suggestion, a rejected option or a single observation is not an owner preference.
3. Owner approval: the owner approves the exact text in the current session. Record the approval in the commit message or a decision note. The implementer does not self-approve a preference, and this layer stays `provisional` until the approval is recorded.
4. Scope: use `transient` for a one-off model, quota or provider state. Use `project_specific` for a project fact. Use `long_term` only when the preference is meant to survive the project.
5. Override: write how the owner can override the preference. If there is no override, say so and explain why.
6. Update: keep the ID stable. When a preference is replaced, mark the old entry `obsolete` with the date and the replacement.
7. Verify: run the token, link, duplicate and secret checks, and confirm that no project fact or model identifier leaked into a global entry.
8. Commit: one scoped commit with the preference change and its evidence. Do not stage unrelated paths.

## What does not belong here

- A hard boundary, a language rule, a destructive-action gate or a secrets rule. Those live in the team baseline; this directory adds only the bundle-specific default or points to [rules/](../rules/README.md) for operational detail.
- A model list or a provider name. The owner's current table is the source of truth; see [model-routing.md](model-routing.md).
- A project fact presented as a global default.
- A one-off state presented as a long-term preference.
