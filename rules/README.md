---
id: rules-readme
name: Rules README
description: Authority order, scope and update procedure for the bundle rules.
---

# Rules README

`rules/` holds hard constraints. A rule is binding inside its declared scope; it is not a workflow and it does not replace the team baseline.

## Layer status

Status: `provisional` pending the Owner's exact-text approval (design review N7). The implementer does not self-approve this layer.

The team baseline in `~/.agents/AGENTS.md` owns language, approval classes, evidence honesty, scope honesty, reviewer independence and destructive-command approval. This directory adds only bundle-specific operational detail: the scale selector, delivery and regression gates, exact-SHA review mechanics, delivery-state retries, worktree isolation and the recovery sequence before deletion. On overlap, the baseline wins.

## Authority order

1. The owner's current instruction in the session.
2. The team baseline in `~/.agents/AGENTS.md` and the project `AGENTS.md`. On a local fact, the project rule wins; on a hard boundary, the stricter rule wins.
3. The rule files in this directory.
4. `preferences/`. A preference is a default; it never overrides a rule or the team baseline.
5. `skills/` and `workflows/`. They describe procedure and never override items 1 to 4.

`AGENTS.md` is the router. It points to these files and does not create a second rulebook. If a rule already exists in the team baseline, reference it instead of copying it here.

## Files

- [engineering-principles.md](engineering-principles.md): delivery, scope and evidence rules (ENG).
- [quality-gates.md](quality-gates.md): test, regression, review, SHA, platform-validation and CI gates (QUAL).
- [git-safety.md](git-safety.md): destructive commands, worktree isolation, history and hook-bypass rules (GIT).

Rule inventory: 24 IDs in total.

| Prefix | Range | Count |
| --- | --- | ---: |
| ENG | ENG-001 to ENG-007 | 7 |
| QUAL | QUAL-001 to QUAL-010 | 10 |
| GIT | GIT-001 to GIT-007 | 7 |
| **Total** | | **24** |

IDs are never reused; a retired rule keeps its ID and is marked obsolete.

## Native loading

The native `rules` extension scans this directory (installed as `.omo/rules/`) and injects a file only when its frontmatter opts in:

- `alwaysApply: true` injects the rule statically into every composed system prompt. The three rule files here use it because they are global hard constraints.
- `globs` (or `paths` / `applyTo`) injects the rule dynamically, only after a matching `read`, `edit` or `write`; it is not in the startup prompt.
- A file in this directory with no frontmatter, or with neither `alwaysApply: true` nor a glob, is not injected at all. It is only read if something opens it explicitly.

Frontmatter is parsed by a line-based parser, not a general YAML parser. The supported keys are `description`, `alwaysApply`, `globs`, `paths` and `applyTo`; other keys such as `id` and `name` are ignored. `alwaysApply` must be the literal boolean `true`, and a rule body is injected as plain Markdown without expanding imports such as `@path`.

## How to add or change a rule

1. Proposal: state the rule ID, scope, exact change and the failure it prevents. Keep an existing ID stable.
2. Evidence: cite at least one corrected lesson ID from `evidence/sessions/`, plus a locator or a reproducible command. If no corrected lesson supports the rule, mark it `unverified` or leave it out. Do not invent a source.
3. Owner approval: the owner approves the exact text in the current session. Record the approval in the commit message or a decision note. The implementer does not self-approve a rule, and this layer stays `provisional` until the approval is recorded.
4. Scope: write `global` only when the rule text contains no project-specific fact. A project fact stays `project_specific` or is omitted.
5. Update: change the rule file, keep the ID, and add a source note for any generalization from a project-scoped lesson.
6. Verify: run the token, link, duplicate and secret checks, and confirm that no model identifier or project fact leaked into a global row.
7. Commit: one scoped commit with the rule change and its evidence. Do not stage unrelated paths.

## Retiring a rule

A rule that no longer applies is marked `obsolete` with the date and the replacement. Do not delete it while other documents still cite its ID. If a rule was wrong, say so in the source note and keep the correction trace.

## What does not belong here

- A second copy of the baseline's language, approval classes, evidence honesty, scope honesty, reviewer independence or destructive-command approval. Point to `~/.agents/AGENTS.md` and add only bundle-specific operational detail.
- A second risk scale or a second governance system.
- Project-specific names, measured values, branch names or ticket IDs in a global row.
- Model identifiers or provider names.
