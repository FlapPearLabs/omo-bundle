# Config snippet

`omo.snippet.jsonc` is a sample for `~/.omo/omo.jsonc`. It is not applied by the installer and it is
not a complete configuration.

Reference: [OmO Native capability matrix](../research/OMO-NATIVE-CAPABILITY-MATRIX.md), rows N14,
N28, N34, N57 and V12, V20.

## What the snippet contains

- `memory`: identity mode and the reflection and dream switches.
- `disabled_skills`: a name list for bundled skills.
- `agents` and `categories`: names only, with `disable: false`; no model ids.

## Merge rules

1. Back up the current file:
   `cp ~/.omo/omo.jsonc ~/.omo/omo.jsonc.bak.$(date +%Y%m%d%H%M%S)`
2. Open both files and merge one block at a time. Do not replace the file and do not paste the whole
   snippet.
3. Keep the owner's `model_profiles`, `model_profile`, `agents.*.models`, `categories.*.models`,
   `exclude_models`, `profiles`, provider settings and credentials unchanged.
4. `memory` is merged by key. Do not replace the whole block. `auto_identity` is root-only; it is
   not valid under `memory.agents.<id>`.
5. `disabled_skills` is a name list. Check the name against the installed skill list before adding
   it. An empty list or a placeholder name disables nothing.
6. The `agents` and `categories` entries pin names and the `disable` flag. They carry no model keys.
   If your merge is not deep, copy the owner's existing entry and keep its model fields.
7. Never add a `skills` key to `omo.jsonc`; it is not a schema key. Use `disabled_skills` for
   bundled skill names, or the `settings.json` `skills` array for discovery patterns.
8. Validate with `omo doctor` (standalone CLI) or the app's equivalent. If the merge fails, restore
   the backup.
9. Record the merge date and the blocks changed. Do not record secrets.

## Skill include and exclude

There are two different mechanisms:

| Mechanism | File | Shape | Use |
| --- | --- | --- | --- |
| `disabled_skills` | `~/.omo/omo.jsonc` | array of skill names | hide a bundled skill by name |
| `skills` | `~/.omo/agent/settings.json` | array of paths and `!`, `+`, `-` patterns | control discovery roots and individual skills |

The verified discovery-level example is:

```jsonc
{
  "skills": [
    "!/absolute/path/to/a/wide/skill/root/**",
    "+/absolute/path/to/one/kept/skill",
    "-/absolute/path/to/one/excluded/skill"
  ]
}
```

This is a `settings.json` fragment, not an `omo.jsonc` fragment. The first negation disables a broad
auto-discovery root; `+` force-includes an exact path; `-` force-excludes an exact path. Use
absolute paths. The real settings on the research machine use this shape (matrix N57, V12).

## Precedence

- `omo.jsonc`: the user file `~/.omo/omo.jsonc` is first, then project `.omo/omo.jsonc` files from
  the outermost ancestor to the current directory; later files override earlier ones. The
  `profiles.<name>` overlay is selected by `OMO_PROFILE`. The `[native]`, `[senpi]`, `[codex]` and
  `[opencode]` namespaces scope overrides.
- Settings: global `~/.omo/agent/settings.json` < project `.omo/settings.json` (after project trust)
  < CLI flags.
- Skills: first found wins on a name collision; `settings.skills` patterns force include or exclude.
- Hooks: global and project sources; project hooks are trust-gated. See `../hooks/README.md`.
- AGENTS.md and rules have their own order; they are not part of this snippet.

## Agent and category names

| Name | Kind | Role in the bundle |
| --- | --- | --- |
| `omo-native-code-reviewer` | agent | code review |
| `omo-native-gate-reviewer` | agent | independent gate review |
| `deep-low` | category | one goal, one deliverable, evidence-settled decisions |
| `deep-high` | category | escalate a decision that evidence cannot settle |
| `quick` | category | small, contained changes |
| `writing` | category | documentation and prose |

The names are builtin names confirmed in 5.1.84 `omo-task.js`; the standalone 5.1.58 `omo doctor`
lists them (matrix N14; V20 is standalone only, not a desktop PASS). The model chain behind each
name comes from the owner's table. This bundle does not ship, recommend or rename a model id.

## Warning

The snippet is not auto-applied. The installer copies it as a reference under the project or the
global agent directory; it never merges it into `omo.jsonc`. A runtime does not read
`omo.snippet.jsonc`. If you do not merge it by hand, nothing changes.

The merge is the owner's decision. If the owner's model table and the snippet disagree, the owner's
table wins.
