# Hooks

Status: documentation for omo-bundle v0.1.0. The hook engine is source-verified on the installed
runtime; no hook was installed or executed during the bundle research. Runtime proof is an open item
(matrix U15, U16, U21).

References:

- [OmO Native capability matrix](../research/OMO-NATIVE-CAPABILITY-MATRIX.md), rows N18, N19, N62
  and U15, U16, U21.
- [Rules, skills and hooks research](../research/notes/C-rules-skills-hooks.md), section 8.

## v0.1.0 decision: no active hook by default

The bundle ships no `hooks.json` and no `hooks/*.json` file. This directory contains only this
README. There is no hook file to install by default, and there is no default guard, logger or
command hook. If the owner adds a hook deliberately, the installer's optional hook switch can copy
that file.

Why:

- A hook executes a command with the user's privileges. It is code, not configuration data.
- The native guards already cover the common cases: the permission system, project rules, AGENTS.md,
  the review gates and CI.
- Hook runtime execution was not exercised on this machine. Shipping an active hook by default would
  present an unverified surface as a working guard.

If the owner wants a hook, use the opt-in example at the end of this file. It is a template, not an
installed file.

## The executable surface

The builtin `hooks` extension in this runtime supports exactly eight executable events:

| Event | When it fires | What v1 can do |
| --- | --- | --- |
| `PreToolUse` | before a tool call | block, allow, update tool input, add context |
| `PostToolUse` | after a tool call | block, replace tool output, add context |
| `UserPromptSubmit` | before a submitted prompt is processed | block the prompt, add context |
| `SessionStart` | when a session starts or reloads | lifecycle record; the hook is loaded for the reload or the next session |
| `PreCompact` | before compaction | cancel compaction; `additionalContext` is diagnostic only |
| `PostCompact` | after compaction | lifecycle record |
| `Stop` | when a stop is requested | lifecycle record |
| `Notification` | when a notification is emitted | lifecycle record |

These eight names are the exact `SUPPORTED_HOOK_EVENTS` set in the installed 5.1.58 engine and the
same 8/22 split in the 5.1.84 app bundle (matrix N18, C section 8.4).

Other event names exist in the broader schema but are not executable in hooks v1. Loading one
produces a warning diagnostic, not a hook run. The verified count is 22 known but non-executable
events. Do not plan around them.

## Handler types

Only `type: "command"` executes in builtin hooks v1.

A command handler supports:

- `command` (string, required);
- `commandWindows` or `command_windows` (string, optional);
- `timeout` (positive finite seconds, optional);
- `statusMessage` (string, optional).

The parser rejects:

- handler types `prompt`, `http`, `agent` and `mcp_tool`;
- command fields `if`, `shell`, `async`, `asyncRewake`, `terminalSequence` and `continueOnBlock`;
- exec-form commands (`command` as an object) and `args`;
- `async: true`.

A rejected handler is not silently downgraded. Fix the file or remove the handler.

## File shape

```json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "write|edit",
        "hooks": [
          {
            "type": "command",
            "command": "/absolute/path/to/guard.sh",
            "commandWindows": "powershell -NoProfile -File C:\\path\\guard.ps1",
            "timeout": 30,
            "statusMessage": "checking write policy"
          }
        ]
      }
    ]
  }
}
```

Rules:

- The top level is an object with a `hooks` object.
- Each event maps to an array of matcher groups.
- A group may have a string `matcher` and must have a `hooks` array.
- A handler is an object with `type: "command"`.
- Use absolute paths. A relative path is resolved from an unknown working directory.
- Use `commandWindows` for a Windows-specific command; do not write a POSIX path that Windows cannot
  run.

## Sources

- Global file: `~/.omo/agent/hooks.json`
- Global directory: `~/.omo/agent/hooks/*.json`
- Project file: `.omo/hooks.json`
- Project directory: `.omo/hooks/*.json` (auto-discovered only after project trust)
- `settings.hooks` in `~/.omo/agent/settings.json` or `.omo/settings.json`: plain paths and
  directories, plus `!`, `+` and `-` override patterns. Inline hook objects in `settings.json` are
  not loaded by this build; put hooks in a `hooks.json` file or a `hooks/*.json` file.
- Plugin hooks: `.codex-plugin/plugin.json` and `hookPaths` from `resources_discover`. The bundle
  ships none.

Both global and project sources can load. A project file is a separate source, not a replacement.
Use `/hooks list` and `/hooks diagnostics` to see the effective set before relying on any hook.

## Security and trust boundary

A project `.omo/hooks.json` can run commands. Treat it as executable code from the project, not as
data.

- Project hooks are trust-gated. Trust is tracked per hook source under the agent directory.
- `/hooks list`, `/hooks diagnostics`, `/hooks trust`, `/hooks disable`, `/hooks enable` and
  `/hooks reload` are the operator surface.
- An untrusted project hook may be reported or skipped. Do not assume it ran; check `/hooks list`.
- The trust prompt UI was not exercised in the research (matrix U21). Verify the decision in the live
  app before relying on it.
- Never put a secret, token, cookie or credential in a hook command, argument or log.
- Never point a hook at a network endpoint that receives session data or credentials.
- Keep hook output small and deterministic. A hook is not a second agent.
- A hook cannot replace the permission system, the review gates or the owner's approval.

## Decision semantics

The command receives the hook input as JSON on stdin. The engine captures bounded stdout and stderr.

| Result | Effect |
| --- | --- |
| exit 2 | block; for `PreToolUse` and `UserPromptSubmit`, stderr becomes the reason; for `PreCompact`, cancel compaction |
| exit 0, empty stdout | no decision |
| exit 0, JSON stdout | parsed as an object; may set `continue`, `stopReason`, `suppressOutput`, `systemMessage`, `decision`, `reason`, `hookSpecificOutput` |
| any other non-zero exit | diagnostic warning, not a block |

Event-specific limits:

- `PreCompact` can cancel compaction but cannot mutate the summary in v1.
- `SessionStart`, `PostCompact`, `Stop` and `Notification` are lifecycle records, not general
  control surfaces.
- `PreToolUse` can block, allow, update input and add context; `PostToolUse` can block, replace
  output and add context.

A hook that exits 0 with a JSON object must still be tested: a parser error or an unsupported field
is not a block.

## Opt-in example (not installed by default)

The following example is a template. It is not in the manifest, it is not installed by the installer,
and it is not trusted automatically. It writes one timestamp line to a file under the user's temp
directory on `SessionStart`. It does not block, read prompts or touch project files.

```json
{
  "hooks": {
    "SessionStart": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "sh -c 'printf \"%s\\n\" \"$(date -u +%Y-%m-%dT%H:%M:%SZ)\" >> \"${TMPDIR:-/tmp}/omo-bundle-session-start.log\"'",
            "commandWindows": "powershell -NoProfile -Command \"Add-Content -Path (Join-Path $env:TEMP 'omo-bundle-session-start.log') -Value (Get-Date).ToUniversalTime().ToString('o')\"",
            "timeout": 10,
            "statusMessage": "omo-bundle example: record session start"
          }
        ]
      }
    ]
  }
}
```

Before using it:

1. Copy it to a throwaway project's `.omo/hooks.json`; do not put it in the global `hooks.json`.
2. Start the runtime, review the trust prompt, and approve only that file.
3. Check `/hooks list` and the temp log.
4. If the hook does not run, read `/hooks diagnostics` and fix the trust state. Do not assume the
   example works because the JSON parses.
5. Record the runtime evidence. The research did not exercise a hook run (matrix U15).

## Checklist for adding a hook

- [ ] The invariant is deterministic and cheap.
- [ ] A native guard (permission, rule, AGENTS.md, review, CI) cannot cover it.
- [ ] The command is absolute, local and has no secrets.
- [ ] The event is one of the eight executable names.
- [ ] The handler is `type: "command"` and uses only supported fields.
- [ ] The exit-code behavior is documented and tested.
- [ ] The hook is tested in an isolated agent dir and a throwaway project.
- [ ] The trust decision and `/hooks list` output are recorded.
- [ ] The hook is opt-in, not part of the default install.
- [ ] A rollback removes the file and the trust entry.

## What the bundle does instead

The default enforcement is:

- `AGENTS.md` and the rules extension for standing constraints;
- the permission system and the review gates for tool and change control;
- `review-work` and `code-review` for the change verdict;
- CI and the real-platform gate for the build and platform claims.

A hook is an exception for a deterministic external check, not the default policy layer.
