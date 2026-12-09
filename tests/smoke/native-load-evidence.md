# Native load evidence: omo-bundle v0.1.0

- Test window (UTC): 2026-12-09T05:31Z to 2026-12-09T05:41Z. The manifest changed after the window; see section 8.
- Bundle: `/Users/songshiyao/projects/omo-bundle-wt/omo-bundle`, branch `feat/omo-bundle-v0.1.0`
- Runtime: `/Applications/OmO.app/Contents/Resources/omo-runtime/darwin-arm64/omo`
- Runtime version: `omo 5.1.84 (engine: senpi 2026.11.23) [account-adopt=omo-account-v1]`
- Tested content: start commit `c6a215f`, evidence written against `760c02d`. The five tested paths are byte-identical across both commits: `git diff --stat c6a215f 760c02d -- AGENTS.md rules skills/engineering-delivery skills/parallel-implementation config/omo.snippet.jsonc` printed nothing.

This is a load test of the committed bundle content, not an installation test. The bundle was copied into a throwaway project. Nothing was merged into the real `~/.omo/omo.jsonc` and nothing was installed globally.

## 0. Environment and isolation

```sh
BASE=/tmp/omo-bundle-native-load-20261209T053135Z
PROJ=$BASE/project
AGENT=$BASE/agent
HOMEISO=$BASE/home
MEM=/tmp/omo-bundle-native-load-mem
BIN=/Applications/OmO.app/Contents/Resources/omo-runtime/darwin-arm64/omo
```

| Item | Path |
| --- | --- |
| Temp project | `/tmp/omo-bundle-native-load-20261209T053135Z/project` |
| Isolated agent dir | `/tmp/omo-bundle-native-load-20261209T053135Z/agent` |
| Isolated HOME | `/tmp/omo-bundle-native-load-20261209T053135Z/home` |
| Memory home | `/tmp/omo-bundle-native-load-mem` |
| Headless sessions | `/tmp/omo-bundle-native-load-20261209T053135Z/sessions` |
| TUI sessions | `/tmp/omo-bundle-native-load-20261209T053135Z/sessions-tui` |
| Context captures | `/tmp/omo-bundle-native-load-20261209T053135Z/context-capture*.json` |

`/tmp` is a symlink to `/private/tmp` on this host. The runtime reports `/private/tmp/...` in its own output. Both forms name the same files.

Tested file hashes (SHA-256):

| File | SHA-256 |
| --- | --- |
| `AGENTS.md` | `b2d652e187108d28b47bf5e43f0660532723b28193b7b17882cfffff5c292844` |
| `rules/README.md` | `2f5865598690f7c0a4d5c7fe682f987cb27789e8276b70045951db486fbdaf99` |
| `rules/engineering-principles.md` | `9796372972bda9297e407834e769fde9225ea66e6becbb870e0076bcf13253dd` |
| `rules/git-safety.md` | `71554df87fb9b27b1f3d08d77b2a2c345e0894470e0df7fb21b172591c3ddf26` |
| `rules/quality-gates.md` | `2a638677e11d70c043d7c1e33893b581da9ff6754bec6bb09dd62d90355fe0bc` |
| `skills/engineering-delivery/SKILL.md` | `dbde8e0c753098ea503bf3edb42a11b1ea2fc7e53c922b88aaeb8b859f567429` |
| `skills/parallel-implementation/SKILL.md` | `d3bf33bbfae8dbfd9f7f2a01bffb41630a0f9c0f6042746bda0966433288739b` |
| `config/omo.snippet.jsonc` | `8f86523a0edb881024001e2b47ca82bd608fcbc8653925fc821537cafbb6bfd2` |

The temp project also received a test-only rule, `zz-test-always.md`, and a test-only extension, `agent/extensions/zz-context-capture.ts`. Neither is bundle content. The rule proves the rules injector works. The extension captures the composed system prompt through the native `before_agent_start` event.

## 1. Verdict summary

| # | Item | Verdict | Reason |
| --- | --- | --- | --- |
| 1 | AGENTS.md load | PASS | A real one-shot session answered the exact section 2 heading. The captured `contextFiles` contains the bundle `AGENTS.md`, and the composed system prompt contains the bundle body. |
| 2 | Skills discovery and load | PASS | With project trust, the prompt lists both skills under `<skill_roots><r0>.../.omo/skills</r0>`. `$engineering-delivery` and `$parallel-implementation` both produced native `skill_invocation` events with paths under `.omo/skills`. |
| 3 | Rules injection | FAIL | The four committed bundle rules are not active. `/rules paths` lists only `AGENTS.md` and a test-only `alwaysApply` rule. `ENG-001`, `QUAL-001` and `GIT-001` are absent from the composed prompt. The bundle rule frontmatter has no `alwaysApply` and no globs. |
| 4 | Config syntax | PASS | `config/omo.snippet.jsonc` parsed after string-aware comment stripping. Exit 0. It was not merged. |
| 5 | Hooks | PASS (absence), runtime and trust UNVERIFIED | No `hooks.json` exists in the temp project or the isolated agent dir. `/hooks list` reports `hooks: no executable hooks`. No hook was executed. |
| 6 | Memory seed | UNVERIFIED | The seed exists at `760c02d`, but this test did not import or project it. The temp memory home contains no bundle seed. |
| 7 | Skills 2/3 and final MANIFEST | PENDING, not failed | Only the two skills named in the task were exercised. The final MANIFEST was regenerated at `760c02d` with content entries, but its install plan was not exercised. |

## 2. AGENTS.md load: PASS

Command:

```sh
cd "$PROJ"
env -i HOME="$HOMEISO" PATH="$PATH" \
  OMO_AGENT_DIR="$AGENT" OMO_CODING_AGENT_DIR="$AGENT" OMO_MEMORY_HOME="$MEM" \
  OMO_CAPTURE_CONTEXT="$BASE/context-capture.json" \
  "$BIN" --model magpie/auto/gpt-6.2-sol --session-dir "$BASE/sessions" --mode json \
  -p "Reply with the exact text of the section 2 heading in the project AGENTS.md, and nothing else."
```

Exit code: `0`. Session: `01a2594b-6c06-7dc5-95e3-12d0a463d883`.

Model answer:

```text
## 2. 业务价值优先
```

Composed-prompt capture from the native `before_agent_start` event:

```json
{
  "cwd": "/private/tmp/omo-bundle-native-load-20261209T053135Z/project",
  "systemPromptBytes": 33696,
  "contextFiles": [
    "/private/tmp/omo-bundle-native-load-20261209T053135Z/project/AGENTS.md"
  ],
  "markers": {
    "agentsSection2Heading": true,
    "agentsBusinessLoopLine": true,
    "agentsPassShaLine": true,
    "projectContextHeading": true,
    "userInstructionsHeading": false
  }
}
```

The prompt contains the bundle body directly:

```text
## Project Context

### /private/tmp/omo-bundle-native-load-20261209T053135Z/project/AGENTS.md

# AGENTS.md

## 1. 使命与边界
```

`userInstructionsHeading: false` confirms that no real global `~/.omo/agent/AGENTS.md` or `~/.claude/CLAUDE.md` was loaded. The only context file is the bundle copy in the temp project.

Model route note: the isolated agent dir has no upstream provider credentials. The session used the local magpie proxy at `http://127.0.0.1:3425/v1` with a dummy bearer token (`local-test`) and model `auto/gpt-6.2-sol`. The app-bundle binary composed the prompt and sent the request. No real credential was copied or printed. The default desktop model profile (`daily-normal`) was not exercised.

Artifacts:

- `/tmp/omo-bundle-native-load-20261209T053135Z/context-capture.json` (`7d52cd8d76bd1d960f5df22cd8a2cefc8862d0cdc5e6f918201d84ac88b5d6b4`)
- `/tmp/omo-bundle-native-load-20261209T053135Z/context-capture.json.prompt.txt`
- `/tmp/omo-bundle-native-load-20261209T053135Z/model-magpie.out` (`0e6e64217590a7412e4edee8adbeee1f24e40c025efdac4fe567c4115d668f24`)
- `/tmp/omo-bundle-native-load-20261209T053135Z/sessions/2026-12-09T05-34-04-806Z_01a2594b-6c06-7dc5-95e3-12d0a463d883.jsonl`

## 3. Skills discovery and load: PASS

Project `.omo/skills` discovery is trust-gated. Without trust the two skills did not appear. The pre-trust capture `context-capture.json` listed 30 application skills and neither project skill. The trusted capture lists both. The test set trust only in the isolated agent dir:

```sh
printf '{\n  "defaultProjectTrust": "always"\n}\n' > "$AGENT/settings.json"
cd "$PROJ" && git init -q
```

Discovery command:

```sh
env -i HOME="$HOMEISO" PATH="$PATH" \
  OMO_AGENT_DIR="$AGENT" OMO_CODING_AGENT_DIR="$AGENT" OMO_MEMORY_HOME="$MEM" \
  OMO_CAPTURE_CONTEXT="$BASE/context-capture-trusted.json" \
  "$BIN" --model magpie/auto/gpt-6.2-sol --session-dir "$BASE/sessions" --mode json \
  -p "List the exact names of project skills available from .omo/skills, then quote the section 2 heading of the project AGENTS.md. Be terse."
```

Exit code: `0`. Session: `01a2594c-e120-74c4-966d-3adb3168d319`.

Model answer:

```text
I read this as a request for the project’s available skill names and the verbatim heading.
- `engineering-delivery`
- `parallel-implementation`

> ## 2. 业务价值优先
```

Composed prompt, root mapping:

```text
<skill_roots>
  <r0>/private/tmp/omo-bundle-native-load-20261209T053135Z/project/.omo/skills</r0>
  <r1>/$bunfs</r1>
  <r2>/Applications/OmO.app/Contents/Resources/omo-runtime/darwin-arm64/node_modules/@code-yeongyu/senpi-codemode/src/skill</r2>
  <r3>/Applications/OmO.app/Contents/Resources/omo-runtime/darwin-arm64/plugin/skills</r3>
  <r4>/tmp/senpi-computer-skill-d2ed9af4a3269d57</r4>
</skill_roots>
```

Composed prompt, skill entries:

```text
<available_skills>
  <skill>
    <name>engineering-delivery</name>
    <location>r0/engineering-delivery/SKILL.md</location>
  </skill>
  <skill>
    <name>parallel-implementation</name>
    <location>r0/parallel-implementation/SKILL.md</location>
  </skill>
```

The TUI showed the same discovery through the native status panel:

```text
[Context]
  AGENTS.md

[Skills]
  computer-use, engineering-delivery, parallel-implementation

[Extensions]
  zz-context-capture.ts
```

Skill load, `engineering-delivery`:

```sh
env -i HOME="$HOMEISO" PATH="$PATH" \
  OMO_AGENT_DIR="$AGENT" OMO_CODING_AGENT_DIR="$AGENT" OMO_MEMORY_HOME="$MEM" \
  "$BIN" --model magpie/auto/gpt-6.2-sol --session-dir "$BASE/sessions" --mode json \
  -p '$engineering-delivery Reply with the exact first sentence after the "# Engineering Delivery" heading in the skill you loaded. Nothing else.'
```

Exit code: `0`. Session: `01a2594e-360a-74a4-be04-fa1e73d31330`.

Model answer:

```text
This is the routing layer between a requirement and a verified delivery.
```

Native invocation event:

```json
{"type":"skill_invocation","skills":[{"name":"engineering-delivery","path":"/private/tmp/omo-bundle-native-load-20261209T053135Z/project/.omo/skills/engineering-delivery/SKILL.md","syntax":"dollar"}]}
```

Skill load, `parallel-implementation`:

```sh
env -i HOME="$HOMEISO" PATH="$PATH" \
  OMO_AGENT_DIR="$AGENT" OMO_CODING_AGENT_DIR="$AGENT" OMO_MEMORY_HOME="$MEM" \
  "$BIN" --model magpie/auto/gpt-6.2-sol --session-dir "$BASE/sessions" --mode json \
  -p '$parallel-implementation Reply with the exact first sentence after the "# Parallel Implementation" heading in the skill you loaded. Nothing else.'
```

Exit code: `0`. Session: `01a2594f-2def-718e-a9ec-c40253072548`.

Model answer:

```text
This is the orchestration layer for parallel work.
```

Native invocation event:

```json
{"type":"skill_invocation","skills":[{"name":"parallel-implementation","path":"/private/tmp/omo-bundle-native-load-20261209T053135Z/project/.omo/skills/parallel-implementation/SKILL.md","syntax":"dollar"}]}
```

Artifacts:

- `/tmp/omo-bundle-native-load-20261209T053135Z/context-capture-trusted.json` (`c56fe43cc69554b11adb072eca4c99fd6a22b326e5cda803bc330815350563df`)
- `/tmp/omo-bundle-native-load-20261209T053135Z/model-trusted.out` (`80bc1e834ed87caaa4993d90b0fbd024cfaa1dea7c5e0b99078574262491deed`)
- `/tmp/omo-bundle-native-load-20261209T053135Z/model-skill-load.out` (`c8dac806297f82b9d4688c53a189c386ebecdffbe1495037794b63a896b48c2d`)
- `/tmp/omo-bundle-native-load-20261209T053135Z/model-skill-parallel.out` (`31b3f6c216e0661fc6d64446600518eaf86b01768995c5d116e998164f16cf38`)

Finding: a project install must ensure the project is trusted. Without trust, `.omo/skills` is not discovered. The installer documentation does not yet state this condition.

## 4. Rules injection: FAIL

The four committed rule files were copied to `.omo/rules/`:

```text
.omo/rules/README.md
.omo/rules/engineering-principles.md
.omo/rules/git-safety.md
.omo/rules/quality-gates.md
```

Their frontmatter has no `alwaysApply` and no `globs`, `paths` or `applyTo`. Example, `quality-gates.md`:

```text
---
id: rules-quality-gates
name: Quality Gates
description: Test, regression, review and evidence gates for the bundle, each sourced from corrected session lessons.
---
```

The native `/rules` command was exercised in the TUI. Before any test rule was added:

```text
/rules paths
AGENTS.md [AGENTS.md, single-file]
```

```text
/rules show .omo/rules/quality-gates.md
Error: Rule not found: .omo/rules/quality-gates.md
```

A test-only rule with `alwaysApply: true` was then added to prove the injector works:

```text
---
description: Test-only static rule for the native load probe
alwaysApply: true
---

BUNDLE-TEST-MARKER-ALWAYS-APPLY
```

```text
/reload-rules
Reloaded 2 rules from 2 sources

/rules list
/private/tmp/omo-bundle-native-load-20261209T053135Z/project/.omo/rules/zz-test-always.md
/private/tmp/omo-bundle-native-load-20261209T053135Z/project/AGENTS.md

/rules paths
.omo/rules/zz-test-always.md [.omo/rules, alwaysApply]
AGENTS.md [AGENTS.md, single-file]
```

The same rule set was checked headlessly. The test rule appeared in the composed prompt, the bundle rules did not:

```sh
env -i HOME="$HOMEISO" PATH="$PATH" \
  OMO_AGENT_DIR="$AGENT" OMO_CODING_AGENT_DIR="$AGENT" OMO_MEMORY_HOME="$MEM" \
  OMO_CAPTURE_CONTEXT="$BASE/context-capture-rule-test.json" \
  "$BIN" --model magpie/auto/gpt-6.2-sol --session-dir "$BASE/sessions" --mode json \
  -p "Reply OK."
```

Exit code: `0`. Session: `01a2594e-0caa-73de-961c-2f323f35a274`.

Capture markers and body checks:

```json
{
  "projectRulesStart": true,
  "ruleEng001": false,
  "ruleQual001": false,
  "ruleGit001": false
}
```

```text
line 386: <!--senpi:project-rules:1:start-->
line 391: BUNDLE-TEST-MARKER-ALWAYS-APPLY
ENG-001 0
QUAL-001 0
GIT-001 0
```

Interpretation: the rules extension is functional. The committed bundle rules are inactive because their frontmatter does not opt into static injection and does not declare a glob for dynamic injection. If static injection is intended, each rule needs `alwaysApply: true`. If on-demand reading is intended, this test item should be redefined and the rules must be read explicitly. That is a bundle design decision and was not changed here.

Artifacts:

- `/tmp/omo-bundle-native-load-20261209T053135Z/context-capture-rule-test.json` (`6cde042f047127fa6767abbed381a0b72145bef184a8a8f3f65ac7c3af25534c`)
- `/tmp/omo-bundle-native-load-20261209T053135Z/context-capture-rule-test.json.prompt.txt`
- `/tmp/omo-bundle-native-load-20261209T053135Z/model-rule-test.out` (`79cba7a1dcff5e6efb64faf442819e13a07b17be99c2f8454a92b571a6295344`)
- `/tmp/omo-bundle-native-load-20261209T053135Z/project/.omo/rules/zz-test-always.md` (`ed6d40ff17e720752f956969e7d3414b0068241bd6c898aca62c306f949f08f0`)

## 5. Config syntax: PASS

Command:

```sh
python3 "$BASE/parse-jsonc.py" "$PROJ/.omo/omo.snippet.jsonc"
```

Exit code: `0`.

Key output:

```text
PARSED OK
top_level_keys=$schema,agents,categories,disabled_skills,memory
memory_keys=agent,auto_identity,dream,reflection
agents=omo-native-code-reviewer,omo-native-gate-reviewer
categories=deep-high,deep-low,quick,writing
disabled_skills=example-bundled-skill-name
```

The parser is a small state machine that strips `//` comments outside strings, so the `https://` schema URL survives. It is left at `/tmp/omo-bundle-native-load-20261209T053135Z/parse-jsonc.py`; its source is in the appendix. The temp copy hash equals the bundle hash (`8f8652...`). The snippet was written only to `.omo/omo.snippet.jsonc` in the temp project. It was not merged into `omo.jsonc`.

## 6. Hooks: no hooks installed, runtime and trust UNVERIFIED

Checks:

```sh
find "$PROJ" "$AGENT" -name 'hooks.json' -o -path '*/.omo/hooks/*'
find /Users/songshiyao/projects/omo-bundle-wt/omo-bundle/hooks -type f
```

Output: the first command printed nothing. The second printed `hooks/README.md`.

TUI check:

```text
/hooks list
hooks: no executable hooks
```

`MANIFEST.json` has no `hook` kind entry. The install README says hooks are off by default and are installed only with `--with-hooks`.

Verdict split:

- No `hooks.json` is installed by default: PASS.
- Hook runtime and trust: UNVERIFIED. No hook file was installed, no `PreToolUse`, `PostToolUse`, `SessionStart` or other event was executed, and the trust prompt or `/hooks trust` flow was not exercised.

## 7. Memory seed: UNVERIFIED

At the start commit `c6a215f` the bundle had no `memory/` directory. `git ls-tree --name-only c6a215f memory` printed nothing. While the test was running, commit `fac404a` added the seed and `760c02d` added its manifest entries:

```text
memory/agreements-proposal.md
memory/memory-seed/README.md
memory/memory-seed/notes/engineering/context-and-orchestration.md
memory/memory-seed/notes/engineering/delivery.md
memory/memory-seed/notes/engineering/git-and-recovery.md
memory/memory-seed/notes/engineering/platform-validation.md
memory/memory-seed/notes/engineering/review-and-acceptance.md
memory/memory-seed/system/owner-preferences.md
```

The temp test did not copy or import these files. The isolated memory home contains only runtime state and the identity for the temp project:

```text
/tmp/omo-bundle-native-load-mem/agents/project-ba23812d/runtime
/tmp/omo-bundle-native-load-mem/runtime/locks
/tmp/omo-bundle-native-load-mem/transient-runs
```

No seed file was projected into a session. Verdict: UNVERIFIED.

Missing step for the next round: add `memory-seed` entries to `MANIFEST.json`, run the installer with `--with-memory-seed` against an isolated identity (or copy the seed to `agents/project-ba23812d/repo/notes/omo-bundle/`), start a new session, and verify that the projected `notes` block appears in the prompt and that the memory repo has the expected commit. The seed must be diffed, never overwritten.

## 8. Pending: skills 2/3 and the final MANIFEST

Skills: this test exercised only `engineering-delivery` and `parallel-implementation`, as the task specified. At evidence commit `760c02d` the repository has six committed skill directories:

```text
engineering-delivery
engineering-retrospective
native-platform-validation
parallel-implementation
release-and-recovery
review-repair-acceptance
```

At the start commit `c6a215f` four skills were committed: `engineering-delivery`, `native-platform-validation`, `parallel-implementation` and `review-repair-acceptance`. The other four now in the repository have no native load evidence in this document. They are PENDING, not failed. `release-and-recovery` and `engineering-retrospective` were added while this test was running and were never copied into the temp project.

Final MANIFEST: the manifest changed while the test was running. At `fac404a` it had 48 file entries and no content install entries. At `760c02d` it was regenerated to 96 entries with content kinds:

```text
{'agents': 1, 'config': 1, 'doc': 5, 'evidence': 18, 'install': 9, 'memory': 8, 'preference': 3, 'research': 7, 'rule': 3, 'skill': 19, 'test': 19, 'workflow': 3}
```

The regenerated manifest has entries for `AGENTS.md`, the three rules, the skill files and the memory seed. The entries use a `load_target` field. `install/README.md` accepts `targets`, `project_target` or `global_target`, not `load_target`. The install plan therefore remains PENDING: this load test did not run `install/install.sh` against the regenerated manifest, and the target-key contract was not exercised.

## 9. Isolation and cleanup

Isolation checks:

- The runtime used `HOME=$HOMEISO`, `OMO_AGENT_DIR=$AGENT`, `OMO_CODING_AGENT_DIR=$AGENT`, `OMO_MEMORY_HOME=$MEM` and `--session-dir` under the temp base. The TUI and all headless sessions wrote only there.
- Real `~/.omo/omo.jsonc` mtime: `2026-12-09T01:57:05Z`. Real `~/.omo/agent/AGENTS.md`: `2026-11-23T12:22:58Z`. Real `~/.omo/agent/settings.json`: `2026-12-09T03:20:50Z`. All are before the test start at `2026-12-09T05:31Z`.
- Real memory repo `~/.omo/memory/agents/livescreen-v3-1117cfae/repo` HEAD is `d42b4b26f08016627a4282e8083fcfa7ee348b04` at `2026-12-08T21:36:02+08:00` (`2026-12-08T13:36:02Z`), before the test. `git status --porcelain` printed 0 lines.
- No write to `~/.agents`, `livescreen-v3`, or governance.
- The temp agent dir has an empty `auth.json` (`{}`) and a test-only `models.json` whose `apiKey` is the dummy string `local-test`. No real credential was copied into the temp tree or printed.

Cleanup: the temp project, agent dir, sessions and memory home were left in place for inspection. Remove them with:

```sh
rm -rf /tmp/omo-bundle-native-load-20261209T053135Z /tmp/omo-bundle-native-load-mem
```

## 10. Limitations

- The model calls used the local magpie proxy (`magpie/auto/gpt-6.2-sol`), not the desktop default model chain. The app-bundle binary composed and sent the requests, and a real model answered. The default `daily-normal` profile was not exercised because the isolated agent dir has no upstream credentials.
- The TUI evidence is a screen capture from a PTY, not a raw terminal log file. The TUI session id is `01a2594d-4bdd-7585-889b-93d69b27bfe3`; no JSONL is present in `sessions-tui` after the TUI exited. The headless captures and model outputs are the durable artifacts.
- The rules result is a real finding: the committed rules are not injected. It was not fixed in this task. The bundle owner must decide between static injection (`alwaysApply: true`) and an explicit on-demand reading policy.
- The memory seed and the four additional skills were not exercised. The final MANIFEST now has content entries at `760c02d`, but its install plan was not exercised. These are pending, not failed.

## Appendix: JSONC parser source

Path: `/tmp/omo-bundle-native-load-20261209T053135Z/parse-jsonc.py`

```python
import json
import sys


def strip_line_comments(text: str) -> str:
    out = []
    i = 0
    in_string = False
    escaped = False
    while i < len(text):
        ch = text[i]
        if in_string:
            out.append(ch)
            if escaped:
                escaped = False
            elif ch == "\\":
                escaped = True
            elif ch == '"':
                in_string = False
            i += 1
            continue
        if ch == '"':
            in_string = True
            out.append(ch)
            i += 1
            continue
        if ch == "/" and i + 1 < len(text) and text[i + 1] == "/":
            while i < len(text) and text[i] != "\n":
                i += 1
            continue
        out.append(ch)
        i += 1
    return "".join(out)


path = sys.argv[1]
raw = open(path, encoding="utf-8").read()
data = json.loads(strip_line_comments(raw))
print("PARSED OK")
print("top_level_keys=" + ",".join(sorted(data)))
print("memory_keys=" + ",".join(sorted(data.get("memory", {}))))
print("agents=" + ",".join(sorted(data.get("agents", {}))))
print("categories=" + ",".join(sorted(data.get("categories", {}))))
print("disabled_skills=" + ",".join(data.get("disabled_skills", [])))
```
