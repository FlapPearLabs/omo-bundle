# C. Rules, Skills, Hooks, Commands, Agents, ULW and Persistence in OmO Native

Status: research note from a read-only investigation. No global config, skill, AGENTS.md or memory repository was modified.

Date: 2026-12-09
Target: omo-bundle research, question set C
Primary runtime for the bundle: the desktop app bundle at `/Applications/OmO.app/Contents/Resources/omo-runtime/darwin-arm64` (`omo 5.1.84`, `senpi 2026.11.23`). The standalone CLI at `/Users/songshiyao/.local/bin/omo` (`omo 5.1.58`, `senpi 2026.11.2-1`) was used for the shipped engine docs and the readable copy of the core source.

## 0. Scope, versions and evidence method

Two installations exist on this machine and they are not the same build:

| Install | Binary | Version | Engine | Evidence |
|---|---|---|---|---|
| Desktop app runtime | `/Applications/OmO.app/Contents/Resources/omo-runtime/darwin-arm64/omo` | `omo 5.1.84` | `senpi 2026.11.23` | `omo --version` |
| Standalone CLI | `/Users/songshiyao/.local/bin/omo` | `omo 5.1.58` | `senpi 2026.11.2-1` | `omo --version` and `omo doctor` |

The task brief names `omo 5.1.58` / `senpi 2026.11.2-1`, which matches the standalone CLI. The current desktop session runs the app bundle `5.1.84` / `2026.11.23`. The bundle no longer ships `docs/`; the 5.1.58 standalone install does (`/Users/songshiyao/.omo/binary-runtime/5.1.58/docs`). I used the 5.1.58 docs for prose behavior and re-checked the decisive constants listed in section 1.1 against the 5.1.84 app bundle. The active session evidence is explicit: `OMO_BIN=/Applications/OmO.app/Contents/Resources/omo-runtime/darwin-arm64/omo`, `OMO_NATIVE_SURFACE=desktop`, `OMO_NATIVE=1`, `OMO_PROFILE=omo-desktop`, `PI_PROVIDER=opencode-go`, `PI_MODEL=deepseek-v4.1-flash`, `PI_REASONING_LEVEL=max`.

For the omo-bundle decision, the 5.1.84 app bundle is authoritative because that is the binary the desktop surface runs. The 5.1.58 install is the standalone CLI and the docs/source reference. A row marked `5.1.58 only` below is a docs-only statement or a standalone-CLI statement; it needs a 5.1.84 check before it is treated as a bundle fact. Section 1.1 records the re-check.

Evidence types used, in order of strength:

1. Real installed files and their bytes: `~/.omo/omo.jsonc`, `~/.omo/agent/settings.json`, `~/.omo/agent/AGENTS.md`, `.omo/boulder.json`, task records, goal store paths.
2. Code embedded in the installed `omo` binaries. The 5.1.58 binary contains readable module source (function names, string constants); the 5.1.84 binary contains the same code minified. Exact anchors are named per section.
3. The 5.1.58 engine docs shipped with the standalone install.
4. The composed system prompt of the current session, which shows the runtime actually loaded `~/.omo/agent/AGENTS.md`, the project `AGENTS.md`, and a `~/.claude/CLAUDE.md` rules block.

Not used as Native fact: OpenCode docs, Claude Code docs, or any OpenCode-only concept. Where a Claude Code compatibility surface exists inside the vendored SDK, it is labeled as such.

## 1. Required answers: 11-row matrix

Classification values are exactly `native | config | skill | hook | unsupported | unverified`.

| # | Capability | Primary class | Secondary | Version verified | Verdict | What actually exists | Main evidence |
|---|---|---|---|---|---|---|
| 1 | AGENTS.md loading | native | config | 5.1.84 code (loader/limits); 5.1.58 docs (reload) | Supported | Global `~/.omo/agent/AGENTS.md` plus per-directory `AGENTS.md` / `CLAUDE.md` from root to cwd; `AGENTS.override.md` replaces a directory's file; both global and project load; nested `AGENTS.md` injected on read; 64 KiB/file, 128 KiB total; reload requires restart or `/reload` | `loadProjectContextFiles`, `loadContextFileFromDir` in 5.1.58 binary; 5.1.84 `_9e`/`BGt` and `bud=65536`/`Eud=131072`/`Qus=1024` in section 1.1; `docs/usage.md:128-138`; `docs/settings.md:211-216` |
| 2 | Rules file format and loading, Rules Injector | native | config | 5.1.58 + 5.1.84 (arrays/limits/parser re-checked) | Supported, injector exists | Builtin `rules` extension (`pi-rules`) with static and dynamic injection; `/rules`, `/reload-rules`; sources under `.pi/rules`, `.omo/rules`, `.claude/rules`, `.cursor/rules`, `.github/instructions`, plus single files and user-home rules | `piRulesExtension` in 5.1.58 binary; 5.1.84 `aTs`/`s5t`/`cTs`/`lTs`/`BZe` and `dTs=12000`/`pTs=40000` in section 1.1; observed `<project_rules>` block in this session |
| 3 | SKILL.md format, paths, scope, precedence | native | config | 5.1.84 code (roots/parser); 5.1.58 docs (invocation) | Supported | `SKILL.md` with required `name` and `description`; global `~/.omo/agent/skills` and `~/.agents/skills`; project `.omo/skills` and `.agents/skills`; packages, `settings.skills`, `--skill`; `/skill:name` and `$name`; duplicates keep the first found | `docs/skills.md:1-242`; `docs/settings.md:825-835`; 5.1.84 `addAutoDiscoveredResources` roots in section 1.1; real skill roots in this session |
| 4 | Native memory skills | native | config | 5.1.84 app bundle; live repo | Supported | Per-agent git repo at `~/.omo/memory/agents/<agent-id>/repo`; `system/` projected into every prompt; `skills/<name>/SKILL.md` added as a user-scope skill root; memory files are Markdown with YAML frontmatter | Real repo layout; `resources_discover` path in `omo.js`; `memory-discipline/SKILL.md`; composed prompt `<memory>` block |
| 5 | Custom commands | native | config | 5.1.84 bundle (commands/prompts dirs); 5.1.58 docs (template args) | Supported, but not as arbitrary command files | Prompt templates under `~/.omo/agent/prompts` and `.omo/prompts`, plus extension commands registered in TypeScript, plus skills exposed as `/skill:name`; there is no `.omo/commands` directory and no `commands` config key | `docs/prompt-templates.md`; `registerCommand` in `omo.js` and in the binary; `omo.schema.json` top-level keys |
| 6 | Agents and categories | native | config | 5.1.84 bundle; omo.schema.json | Supported | `agents.<name>` and `categories.<name>` in `omo.jsonc`; 10 builtin categories; 7 builtin agents; per-entry model chains; `model_profiles`; `exclude_models`; worker spawned by the `task` tool in `process` or `in-process` mode | `omo-task.js` category and agent definitions; `omo.schema.json`; `omo doctor` agent list; live task JSON |
| 7 | Hooks | hook | native | 5.1.58 + 5.1.84 (events/sources/handlers re-checked) | Supported, command-only in hooks v1 | Builtin `hooks` extension reads `~/.omo/agent/hooks.json`, `.omo/hooks.json`, auto-discovered `hooks/` directories, `settings.hooks` local paths and override patterns, plugin hook sources and runtime `hookPaths`; 8 executable events; only `type: "command"` handlers execute | `hooksExtension`, `parseHookConfig`, `SUPPORTED_HOOK_EVENTS` in 5.1.58 binary; 5.1.84 `mgr`/`hgr`/`RTp` and command-only parser in section 1.1; `docs/release-guide.md:143-190` |
| 8 | ULW Plan / ULW Execute / Goal / delegation | skill | native | 5.1.84 bundle and core; 5.1.58 docs | Supported | ULW Plan and ULW Execute are shipped skills; ULW Execute is paired with an automatic continuation hook; Goal is a builtin core extension with a JSON store; delegation is the OMO `task` tool plus DAG and team runtimes | `plugin/skills/ulw-plan`, `plugin/skills/ulw-execute`; `omo-senpi-ulw-execute-continuation` in `omo.js`; 5.1.84 `gVe=8`/`Gtd=60` goal caps in section 1.1; `omo-task.js` |
| 9 | Persistent tasks, Notepad, Boulder | native | skill | 5.1.84 bundle; live files | Supported, with one caveat | Task records under `~/.omo/agent/projects/<project>/senpi-task/tasks`; Boulder at `.omo/boulder.json`; ledger at `.omo/ulw-execute/ledger.jsonl`; the ultrawork notepad is a temporary `mktemp` Markdown file, not a durable native store | Live task JSON; live `boulder.json`; live `ledger.jsonl`; `ultrawork/SKILL.md:220-260` |
| 10 | Compact recovery | native | skill | 5.1.58 docs (compaction); 5.1.84 code (ULW/goal recovery) | Supported | Session file keeps the full history; compaction replaces only model context with summary plus retained messages; system prompt, context files, skills and rules are rebuilt; plan, Boulder and ledger are re-injected by the ULW continuation block; Goal store persists and re-arms | `docs/compaction.md:37-47,75-81`; 5.1.84 ULW continuation code; goal store code and `PI_GOAL_STORE_FILE` |
| 11 | Project vs global config precedence | config | native | 5.1.58 docs (settings layers); 5.1.84 code (OMO loader) | Supported | Settings: global < project (trust-gated) < CLI flag; AGENTS: global first, then ancestors root to cwd; rules: project before global, all included; skills: first found wins; OMO config: user file first, then project ancestors, later overrides earlier | `docs/settings.md:5-9,129`; `loadProjectContextFiles`; `compareCandidates`; 5.1.84 `_c`/`addAutoDiscoveredResources`; `omo.schema.json` |

### 1.1 Version provenance and 5.1.84 re-check

The matrix version column has three forms:

- `5.1.58 + 5.1.84 (both code-checked)`: the same constant or function was found in both binaries.
- `5.1.84 code/bundle`: the behavior is proven in the active app bundle; docs may come from 5.1.58.
- `5.1.58 docs`: the statement comes from the 5.1.58 engine docs and was not independently re-proven in 5.1.84. Treat it as documentation, not a 5.1.84 runtime fact.

Decisive constants re-checked in the 5.1.84 app bundle:

| Constant or behavior | 5.1.58 value | 5.1.84 value and anchor |
|---|---|---|
| Context file candidates | `AGENTS.override.md`, `AGENTS.md`, `AGENTS.MD`, `CLAUDE.md`, `CLAUDE.MD` | Same array in `_9e` at byte 169413428 |
| Context file limits | 64 KiB per file, 128 KiB total, 1024 minimum | `bud=65536`, `Eud=131072`, `Qus=1024` at byte 171239292 |
| Context walk | global agentDir, then ancestors root to cwd, home scope user, worktree shadow | `BGt` at byte 169414975 has `xud` global, `_9e` ancestor unshift, `vud` shadow |
| Nested AGENTS.md | only `AGENTS.md`; 32 KiB per file; 128 KiB per read | `zKt=["AGENTS.md"]`, `QQs=32768`, `eea=131072` |
| Rule project directories | `.pi/rules`, `.omo/rules`, `.claude/rules`, `.cursor/rules`, `.github/instructions` | Same `aTs` array at byte 172644675 |
| Rule project single files | `.github/copilot-instructions.md`, `AGENTS.md`, `CLAUDE.md`, `CONTEXT.md` | Same `s5t` array at byte 172644675 |
| Rule user directories | `~/.pi/rules`, `~/.omo/rules`, `~/.opencode/rules`, `~/.claude/rules` | Same `cTs` array at byte 172644675 |
| Rule user single files | `~/.config/opencode/AGENTS.md`, `~/.claude/CLAUDE.md` | Same `lTs` array at byte 172644675 |
| Rule extensions and priority | `.md`, `.mdc`; priority 0 to 8 project, 100 to 105 user | Same `uTs` and `BZe` map at byte 172644675 |
| Rule limits | 12,000 per rule, 40,000 per result, global distance 9999 | `dTs=12000`, `pTs=40000`, `WAr=9999` at byte 172644675 |
| Rule tracked tools | `read`, `edit`, `write` | `Typ=["read","edit","write"]` at byte 172644675 |
| Hook executable events | 8: PreToolUse, PostToolUse, UserPromptSubmit, SessionStart, PreCompact, PostCompact, Stop, Notification | Same `mgr` array at byte 172360513 |
| Hook unsupported events | 22 known events | Same `hgr` array at byte 172360513 |
| Hook handler types | command only | Same `Only type: "command" hook handlers are executable in builtin hooks v1.` at byte 128313896 and 173230301 |
| Hook unsupported fields | `if`, `shell`, `asyncRewake`, `terminalSequence`, `continueOnBlock` | Same `RTp` array at byte 173232606 |
| Hook sources | `hooks.json`, `hooks/` dirs, `settings.hooks` paths and patterns, plugin and runtime hook paths | `getLoadedHookSources`, `globalHooksPath`, `projectHooksPath`, `hookSourcePaths` present; project dir uses `CONFIG_DIR_NAME` |
| Goal statuses | `active`, `paused`, `blocked`, `complete` | Same `QPt` array at byte 169881860 |
| Goal continuation caps | 8 consecutive, 60 no-progress, 3 repetition, 3 toolless, 1 length recovery, 10 s grace | `gVe=8`, `Gtd=60`, `Dtd=3`, `Ntd=3`, `Ftd=1`, `j7t=1e4` at byte 170660900 |
| Goal objective limit | 4,000 code points, 200 whitespace lookback | `wWo=4000`, `UBu=200` at byte 169882605 |
| ULW Execute continuation cap | 8 consecutive | `consecutiveContinuations>=8` in the 5.1.84 `omo.js` |
| Skill roots | global `agentDir/skills`, `~/.agents/skills`; project `.omo/skills`, ancestor `.agents/skills`; packages, settings, CLI | `addAutoDiscoveredResources` at byte 167692707: `m=no(Y4n(),".agents","skills")`, `u.skills`, `d.skills`, ancestor `h` |
| Hooks directories | `agentDir/hooks/*.json`, `.omo/hooks/*.json` | `c8e(d.hooks,sMt.hooks)` and `c8e(u.hooks,sMt.hooks)` in the same 5.1.84 function |
| Prompt directories | `agentDir/prompts/*.md`, `.omo/prompts/*.md` | `e8n(d.prompts)` and `e8n(u.prompts)` in the same 5.1.84 function |
| Config directory | `.omo` | `SENPI_BRAND.configDir=.omo`; `OMO_PROFILE=omo-desktop` |

What remains 5.1.58-only or docs-only:

- The exact prose of the engine docs (`docs/usage.md`, `docs/skills.md`, `docs/settings.md`, `docs/compaction.md`). The 5.1.84 bundle has no docs tree, so those statements are documentation.
- The `loadStaticCandidates` and `loadDynamicRules` function names are readable only in 5.1.58. The 5.1.84 binary has the same arrays, limits and behavior, but the names are minified.
- The exact 5.1.58 `goalStoreRef` function name is readable only in 5.1.58; the 5.1.84 binary has the same goal fields, statuses, caps and 4,000-character objective limit.
- The Claude Code compatibility hook schema (prompt/http/agent/mcp_tool) exists in both, but the Native hooks v1 parser rejects those types in both. Do not count them as Native hook support in either build.

## 2. AGENTS.md and context files (native)

### 2.1 Startup discovery

The core context loader exists in both builds. In 5.1.58 it is `loadProjectContextFiles(options)`; in the 5.1.84 app bundle the same logic is `BGt` with `_9e` and the limits `bud=65536`, `Eud=131072`, `Qus=1024`. It takes `cwd`, `agentDir`, `homeDir`, and the context file size limits.

It loads:

1. One global file from `agentDir`: `~/.omo/agent/AGENTS.md` in this install. `agentDir` is `SENPI_CODING_AGENT_DIR` / `OMO_CODING_AGENT_DIR`, which is `/Users/songshiyao/.omo/agent`. The environment confirms `SENPI_CODING_AGENT_DIR=/Users/songshiyao/.omo/agent`.
2. One file per directory walking up from `cwd` to the filesystem root.
3. The walk includes `cwd` itself and every ancestor, including the home directory.
4. Files are pushed as `[global, outermost ancestor, ..., cwd]`. The code walks from `cwd` upward and `unshift`s each directory's file, then appends the ancestor list after the global file.

Per-directory candidate order, first existing regular file wins (`loadContextFileFromDir`):

```
AGENTS.override.md
AGENTS.md
AGENTS.MD
CLAUDE.md
CLAUDE.MD
```

So `AGENTS.override.md` replaces `AGENTS.md` and `CLAUDE.md` for that directory, but other directories still load normally.

Two special rules:

- A file in the user's home directory is tagged `scope: "user"` rather than project scope.
- In a linked git worktree, `findShadowedContextFile` shadows the main repository's context file with the same basename, so the worktree's own file is not duplicated by the main checkout's file.

### 2.2 Size, truncation and caching

Defaults from `DEFAULT_CONTEXT_FILE_MAX_BYTES` and `DEFAULT_CONTEXT_FILES_MAX_TOTAL_BYTES`:

- 64 KiB per file (`contextFiles.maxBytesPerFile`).
- 128 KiB total (`contextFiles.maxTotalBytes`).
- The budget is consumed from the nearest files first: `applyContextFileLimits` iterates the list in reverse, so `cwd` gets budget before distant ancestors.
- Truncation keeps the first bytes, closes any open code fence, and appends a note; the diagnostic names both the file size and the loaded bytes.

Caching and reload:

- Context files are read at startup.
- `docs/quickstart.md` and `docs/usage.md` both say restart senpi or run `/reload` after changing them.
- `--no-context-files` / `-nc` disables all `AGENTS.md` and `CLAUDE.md` discovery.
- `refreshState` style hot reload in the `rules` extension does not apply to the core context files; the context loader is not a per-turn watcher. Treat the startup copy as cached until `/reload` or a new process.

Project trust does not block context files. `docs/security.md` says `AGENTS.override.md`, `AGENTS.md` and `CLAUDE.md` are loaded regardless of project trust unless context loading is disabled. Trust gates project settings, project extensions and project packages, not these instruction files.

### 2.3 Nested AGENTS.md injection on read (important)

There is a separate builtin extension, `nested-agents-md` (builtin id `nested-agents-md`, flag `--no-nested-agents`). It listens to `tool_result` for the `read` tool:

- It starts at the directory of the file that was read and walks up to, but not including, `cwd`.
- It looks only for `AGENTS.md` (`DEFAULT_FILE_NAMES=["AGENTS.md"]`; the 5.1.84 app bundle has `zKt=["AGENTS.md"]`, `QQs=32768`, `eea=131072`). It does not look for `CLAUDE.md` or `AGENTS.override.md` in this path.
- It injects each directory's `AGENTS.md` once per session, in outermost to nearest order, as a model-only text block appended to the tool result.
- Limits: 32 KiB per file, 128 KiB per read.
- The cache is per session and per directory; it is cleared on accepted `session_compact`.
- `/nested-agents` toggles a debug widget that lists injected files.

This is why a monorepo can have a root `AGENTS.md` plus per-package `AGENTS.md` files that appear only when the agent reads a file in that package. It is not the same mechanism as the startup ancestor walk.

### 2.4 System prompt files

The engine also supports:

- `.omo/SYSTEM.md` (project) or `~/.omo/agent/SYSTEM.md` (global) to replace the default system prompt.
- `APPEND_SYSTEM.md` in either location to append without replacing.
- `--system-prompt <text-or-path>` to replace the base prompt for one run; context files and skills are still appended.

These are documented in `docs/usage.md` under "System Prompt Files". The brand config directory is `.omo` (`SENPI_BRAND.configDir` is `.omo`), so the documented `.senpi` paths map to `.omo` here.

### 2.5 What this session actually loaded

The composed system prompt of the current child session contains:

- `## User Instructions` with `### /Users/songshiyao/.omo/agent/AGENTS.md` (the generated 230-line global file).
- `## Project Context` with `### /Users/songshiyao/projects/livescreen-v3/AGENTS.md` (the project file).
- A `<!--senpi:project-rules:1:start-->` block with `## Project Instructions` and `Instructions from: /Users/songshiyao/.claude/CLAUDE.md`.

The third block is not a context file. It is produced by the `rules` extension. Its presence is a live proof that the rules injector is active in this version.

### 2.6 What does not happen

- `@~/.agents/AGENTS.md` in `~/.claude/CLAUDE.md` is not expanded. The injected block contains the literal line. The `pi-rules` parser only handles `description`, `alwaysApply`, `globs`, `paths`, `applyTo` in frontmatter and treats the body as plain Markdown. There is no import resolver.
- `~/.claude/CLAUDE.md` is not loaded by the core context loader. It is loaded by the rules injector as a user-home single-file rule (`~/.claude/CLAUDE.md`, source priority 105). It is not subject to the 64 KiB / 128 KiB context file budget; it is subject to the rules limits (12,000 chars per rule, 40,000 per result).
- `~/.agents/AGENTS.md` is not a context file and not a rule source. In this install the team baseline reaches the model through the generated `~/.omo/agent/AGENTS.md`, not through the `@` line.

## 3. Rules (native, the `rules` builtin extension)

### 3.1 Injector existence

Yes, this version has a Rules Injector. The builtin extension id is `rules` (number 25 in the release guide's ordered builtin list, `docs/release-guide.md:166`). The source function is `piRulesExtension(pi)`.

It registers:

- Flag `pi-rules-disabled` (boolean, default false).
- Flag `pi-rules-mode` (string, default `both`; valid values `static`, `dynamic`, `both`, `off`).
- Slash command `/rules` with subcommands `list`, `show`, `paths`, `status`.
- Slash command `/reload-rules`.

It listens to:

- `session_start`: reset the session state and record a `pi-rules.scan` entry.
- `session_compact` with `accepted: true`: reset the state so rules can be injected again after compaction.
- `before_agent_start` with `previewSafe: true`: static injection.
- `tool_result`: dynamic injection after `read`, `edit` or `write`.

### 3.2 Sources and priority

Project rule directories (`PROJECT_RULE_SUBDIRS`):

```
.pi/rules
.omo/rules
.claude/rules
.cursor/rules
.github/instructions
```

Project single-file sources (`PROJECT_SINGLE_FILES`):

```
.github/copilot-instructions.md
AGENTS.md
CLAUDE.md
CONTEXT.md
```

User-home rule directories (`USER_HOME_RULE_SUBDIRS`):

```
~/.pi/rules
~/.omo/rules
~/.opencode/rules
~/.claude/rules
```

User-home single files (`USER_HOME_SINGLE_FILES`):

```
~/.config/opencode/AGENTS.md
~/.claude/CLAUDE.md
```

Only `.md` and `.mdc` files are scanned. The scanner excludes `node_modules`, `.git`, `dist`, `build`, `.turbo`, `.next` and `coverage`.

Source priority (`SOURCE_PRIORITY`), lower number first:

| Source | Priority |
|---|---|
| `.pi/rules` | 0 |
| `.omo/rules` | 1 |
| `.claude/rules` | 2 |
| `.cursor/rules` | 3 |
| `.github/instructions` | 4 |
| `.github/copilot-instructions.md` | 5 |
| `AGENTS.md` | 6 |
| `CLAUDE.md` | 7 |
| `CONTEXT.md` | 8 |
| `~/.pi/rules` | 100 |
| `~/.omo/rules` | 101 |
| `~/.opencode/rules` | 102 |
| `~/.claude/rules` | 103 |
| `~/.config/opencode/AGENTS.md` | 104 |
| `~/.claude/CLAUDE.md` | 105 |

`compareCandidates` orders by `isGlobal` (project first), then distance (nearer target first), then source priority, then relative path, then real path. This is prompt order, not override semantics: project and global rules are both included.

Project root detection uses `PROJECT_MARKERS`: `.git`, `pnpm-workspace.yaml`, `package.json`, `pyproject.toml`, `Cargo.toml`, `go.mod`, `.venv`.

### 3.3 File format

Frontmatter is parsed by `parseYamlFrontmatter`, not a general YAML parser. Supported keys:

| Key | Meaning |
|---|---|
| `description` | Stored but not used for matching |
| `alwaysApply` | Boolean. `true` makes the rule statically injected |
| `globs` | One string, comma-separated string, inline array or multiline array |
| `paths` | Same value forms as `globs` |
| `applyTo` | Same value forms as `globs` |

`globs`, `paths` and `applyTo` are merged into one pattern list. `!` prefix is a negative pattern. Matching uses picomatch with `{ bash: true, dot: true }`.

Example that works statically:

```markdown
---
description: Repository-wide safety rules
alwaysApply: true
---

- Never force-push.
- Never edit generated files.
```

Example that works only dynamically:

```markdown
---
description: Rust store rules
globs: ["src/store/**/*.rs", "tests/*.rs"]
---

- Use transactions for multi-row writes.
```

Malformed frontmatter falls back to the whole file as the body with a diagnostic. Unknown keys are ignored.

### 3.4 Static versus dynamic injection

Static injection (`before_agent_start`):

- Candidate set is the project root only plus user-home rules. It does not walk ancestors.
- `staticMatchReason` returns a match only for `alwaysApply: true` or for a single-file source.
- Consequence: a directory rule such as `.omo/rules/foo.md` with `globs` but no `alwaysApply` is not in the static block. It is only injected dynamically after a matching read/edit/write.
- Rules already present in `systemPromptOptions.contextFiles` are skipped, so `AGENTS.md` and `CLAUDE.md` are not injected twice. The rule source and the context loader both see them; the context loader wins the dedupe.
- The static block is wrapped in the exact markers observed in this session:

```
<!--senpi:project-rules:1:start-->
<project_rules>
## Project Instructions
Instructions from: <absolute path>
<body>
</project_rules>
<!--senpi:project-rules:1:end-->
```

5.1.84 re-check: the app bundle has the same `aTs` project rule directories, `s5t` single files, `cTs` user directories, `lTs` user single files, `uTs` extensions, `BZe` priority map, `dTs=12000`, `pTs=40000` and `Typ=["read","edit","write"]`. The static/dynamic split is unchanged.

Dynamic injection (`tool_result`):

- Only for `read`, `edit`, `write`.
- Extracts the target file path from the tool input.
- Walks from the target file's directory up to the project root and collects rules in nested `.omo/rules` style directories, so a package-level rule can apply only to that package.
- Matching uses the project-relative path, the scope-relative path and the basename.
- Appends a model-only text block to the tool result:

```
Additional project instructions matched for <relative path>:
Instructions from: <absolute path>
<body>
```

- Each rule is injected once per scope; a per-target fingerprint cache avoids re-injection when nothing changed.

### 3.5 Limits and knobs

| Knob | Value |
|---|---|
| `DEFAULT_MAX_RULE_CHARS` | 12,000 characters per rule |
| `DEFAULT_MAX_RESULT_CHARS` | 40,000 characters per result block |
| `PI_RULES_DISABLED` | Environment switch |
| `PI_RULES_MAX_RULE_CHARS` | Environment override |
| `PI_RULES_MAX_RESULT_CHARS` | Environment override |
| `--pi-rules-mode` | `static`, `dynamic`, `both`, `off` |
| `--pi-rules-disabled` | Boolean |

Truncation appends `[Rule truncated. Read full rule: <path>]`.

### 3.6 Observed effect in this session

The `~/.claude/CLAUDE.md` file is 780 bytes. Its content appears under `## Project Instructions` with `Instructions from: /Users/songshiyao/.claude/CLAUDE.md`. That is the `formatRule` output, not the context file format. This confirms the user-home single-file source is active.

## 4. Skills (native)

### 4.1 SKILL.md format

A skill is a directory with a `SKILL.md`. Everything else is freeform (scripts, references, assets, optional `mcp.json`).

Frontmatter fields:

| Field | Required | Behavior |
|---|---|---|
| `name` | Yes | 1 to 64 chars, lowercase letters, digits, hyphens; no leading/trailing hyphen, no consecutive hyphens. Senpi does not require it to match the directory name |
| `description` | Yes | Max 1024 chars; drives when the model loads the skill |
| `license` | No | Free text |
| `compatibility` | No | Max 500 chars |
| `metadata` | No | Arbitrary key/value map |
| `allowed-tools` | No | Parsed but ignored; Senpi does not implement pre-approved tools |
| `disable-model-invocation` | No | `true` hides the skill from the system prompt; the user must invoke `/skill:name` |
| `argument-hint` | No | Hint text in the slash picker |
| `requires-arguments` | No | Whether the picker waits for arguments |

Validation is lenient: bad names and long descriptions warn but load; missing description or malformed `SKILL.md` does not load; unknown fields are ignored.

5.1.84 re-check: the app bundle's skill parser reads `description`, `name`, `argument-hint`, `disable-model-invocation` and the same metadata fields; a missing description keeps the skill unloaded, and `allowed-tools` is not enforced.

### 4.2 Search paths

Global:

```
~/.omo/agent/skills/
~/.agents/skills/
```

Project, only after project trust:

```
.omo/skills/
.agents/skills/ in cwd and ancestor directories, up to the git repo root
```

5.1.84 re-check: `addAutoDiscoveredResources` resolves the same roots: `m=no(Y4n(),".agents","skills")` for `~/.agents/skills`, `u.skills` for `agentDir/skills`, `d.skills` for `.omo/skills`, and ancestor `.agents/skills` via `h`. `settings.skills` is split into plain local paths and `!`/`+`/`-` overrides by `resolveLocalEntries`.

Packages:

```
<package>/skills/ or pi.skills entries in package.json
```

Settings:

```json
{ "skills": ["/path/to/skills", "!/path/to/excluded/**"] }
```

CLI:

```
--skill <path>   (repeatable, additive even with --no-skills)
```

Discovery rules:

- In `~/.omo/agent/skills/` and `.omo/skills/`, direct root `.md` files are discovered as individual skills when they have valid skill frontmatter and a non-empty description.
- In all locations, directories containing `SKILL.md` are discovered recursively.
- In `~/.agents/skills/` and project `.agents/skills/`, root `.md` files are ignored, but nested `.md` files in grouping folders are discovered when they declare skill frontmatter.
- `.gitignore`, `.ignore` and `.fdignore` inside a skill location hide listed folders and files. A symlink into another tree is not hidden by the link location's ignore file; the linked tree's own ignore files still apply.
- `--no-skills` disables discovery; explicit `--skill` paths still load.

### 4.3 Invocation and prompt budget

- The system prompt lists available skills as XML names and descriptions.
- Full `SKILL.md` loads on demand with `read` (or `bash` if `read` is unavailable).
- `/skill:name` and `$name` force loading.
- OmO Desktop skill chips serialize as `$skill:name`.
- Skill bodies are inlined until about 128K characters; skills past that are still loaded as a reference that names the `SKILL.md` path and tells the model to read it. The first skill is always inlined.
- `enableSkillCommands` defaults to `true`.

### 4.4 Precedence and filtering

- `docs/skills.md:242`: "Name collisions (same name from different locations) warn and keep the first skill found."
- The documented location order is global, project, packages, settings, CLI. Treat that as the discovery order for collision purposes.
- `settings.skills` arrays support glob patterns and exclusions: `!pattern` excludes, `+path` force-includes an exact path, `-path` force-excludes an exact path.

This installation's real config is a good example:

```json
{
  "defaultProvider": "opencode-go",
  "defaultModel": "deepseek-v4.1-flash",
  "skills": [
    "!/Users/songshiyao/.agents/skills/**",
    "!/Users/songshiyao/.omo/agent/skills/session-handoff"
  ]
}
```

The first negation disables the broad `~/.agents/skills` auto-discovery. The curated symlinks under `~/.omo/agent/skills` still load, which is why the session sees the selected skill set rather than every skill in `~/.agents/skills`. The second negation removes one specific symlink.

### 4.5 Skill roots observed in this session

The session skill list points at five roots:

```
/Users/songshiyao/.omo/agent/skills
/$bunfs
/Applications/OmO.app/Contents/Resources/omo-runtime/darwin-arm64/node_modules/@code-yeongyu/senpi-codemode/src/skill
/Applications/OmO.app/Contents/Resources/omo-runtime/darwin-arm64/plugin/skills
/var/folders/.../senpi-computer-skill-...
```

and the memory repo:

```
/Users/songshiyao/.omo/memory/agents/livescreen-v3-1117cfae/repo/skills
```

That last root is the native memory skill store described in section 5.

## 5. Native memory (native)

### 5.1 Store layout

Each agent identity has a git repository:

```
~/.omo/memory/agents/<agent-id>/repo/
```

For this agent (`AGENT_ID: livescreen-v3-1117cfae`):

```
~/.omo/memory/agents/livescreen-v3-1117cfae/repo/
  .git/
  system/
    persona.md
    identity.md        (optional)
    human.md
    project.md
    agreements.md
    boundaries.md
    self-aware.md
  people/
  reference/
  notes/
  skills/
    memory-discipline/SKILL.md
    ...
```

The repository is version controlled. The memory tool commits changes with a reason; a memory mirror and sync extension maintain it. `system/` files are projected into the system prompt on every run. `notes/` and `reference/` are indexed but not fully injected; `people/` holds person cards and observations.

Memory files are Markdown with YAML frontmatter. `system/` blocks carry a `description` in frontmatter because the projection index surfaces it. A time-boxed block uses `expires:` and stops being projected after that date.

### 5.2 How memory skills are discovered

The memory extension contributes its `repo/skills` directory through the `resources_discover` event as a `skillPaths` entry with user scope. The relevant code path in `omo.js` resolves:

```js
join(identityPaths.repo, "skills")
```

and returns:

```js
{ skillPaths: [{ path, scope: "user" }] }
```

Consequences:

- A memory skill is a normal skill: `repo/skills/<name>/SKILL.md` with the same frontmatter rules.
- It is loaded from the memory repository, not from `.omo/skills` or `~/.agents/skills`.
- It survives sessions because the repository does.
- It is visible in the system prompt as a separate skill root.

The `memory-discipline` skill itself is the best example: it tells the agent where to route durable facts, repeatable procedures (skills), person facts and boundaries. It lives at `repo/skills/memory-discipline/SKILL.md`.

### 5.3 Memory commands and tools

Native memory surfaces observed in this install:

- The `memory` tool (read/write memory files, commits with a reason).
- `/memfs`, `/palace`, `/people` (OMO extension commands).
- `/reflect`: consolidate one conversation into memory; also runs automatically on step count and on compaction.
- `/dream`: multi-conversation consolidation, skill audit, people derivation.
- `/search`: query memory.
- Memory reflection settings in `omo.jsonc`: `memory.reflection.trigger.step_count` (default 25) and `memory.reflection.trigger.on_compaction` (default true), merge mode, category and timeout.
- Memory nudge: `memory.nudge.every_user_turns` default 10.
- Facts extraction: `memory.facts.debounce_settles` default 4.

The memory subsystem also has a "kibitzer" read-only memory tool used by a side agent. It is not the write path.

### 5.4 Separate `agentmemory` MCP server

The `mcp_agentmemory_*` tools visible in this session are not the native memory store. They come from the user's `~/.omo/agent/mcp.json`:

```json
"agentmemory": {
  "type": "stdio",
  "command": "/usr/bin/python3",
  "args": ["/Users/songshiyao/.agentmemory-patches/runtime-guard-code/guard.py", "mcp"],
  "env": { "AGENTMEMORY_URL": "http://localhost:3111", "AGENTMEMORY_FORCE_PROXY": "1" }
}
```

That is a separate MCP service. Do not describe it as OmO Native memory.

## 6. Custom commands (native)

### 6.1 Prompt templates

Prompt templates are the Native mechanism for user-defined slash commands.

Locations:

```
~/.omo/agent/prompts/*.md
.omo/prompts/*.md            (project, after trust)
<package>/prompts/*.md       or pi.prompts in package.json
settings.prompts array       files or directories
--prompt-template <path>     repeatable
```

Format:

```markdown
---
description: Review staged git changes
argument-hint: "[scope]"
requires-arguments: false
---
Review the staged changes (`git diff --cached`). Focus on $1.
```

Behavior:

- Filename without `.md` becomes the command: `review.md` is `/review`.
- `description` is optional; if missing, the first non-empty line is used.
- `argument-hint` shows in the picker; `requires-arguments` controls whether Enter waits.
- Arguments: `$1`, `$2`, ...; `$@` or `$ARGUMENTS`; `${1:-default}`; `${@:-default}`; `${@:N}`; `${@:N:L}`.
- Discovery in `prompts/` is non-recursive. Subdirectories must be added explicitly in `prompts` settings or a package manifest.
- `--no-prompt-templates` disables discovery.

### 6.2 Extension commands

Any TypeScript extension can call:

```ts
pi.registerCommand("name", {
  description: "…",
  handler: async (args, ctx) => { … }
})
```

This is how the native `/rules`, `/reload-rules`, `/hooks`, `/goal`, `/compact`, `/reload`, `/settings` and `/nested-agents` commands exist. It is also how OMO adds its commands.

OMO extension commands extracted from `omo.js` and `omo-task.js`:

```
/bug
/computer
/dag
/doctor
/feedback
/memfs
/palace
/people
/remote
/side-panel-diff
/task-kill
/tasks
```

These are registered programmatically, not read from a config directory.

### 6.3 Skill commands

Skills are available as `/skill:name` and as `$name`. This is a command surface, but the content is a skill body, not a prompt template.

### 6.4 What does not exist

- There is no `.omo/commands` directory.
- There is no `commands` top-level key in `omo.schema.json`.
- `.claude/commands/*.md` is mentioned only inside the vendored Claude Code settings schema ("Plugins, .claude/skills/, and .claude/commands/ are unaffected"); it is not a Native prompt template source. Do not plan around it for Native.
- OpenCode command files are not a Native mechanism.

## 7. Agents and categories (native)

### 7.1 Configuration schema

`omo.schema.json` (fetched from the URL in `~/.omo/omo.jsonc`, 1,044,624 bytes) has top-level keys:

```
$schema, [codex], [native], [opencode], [senpi], _migrations,
agents, categories, computer, device_service, disabled_skills, enabled_skills,
exclude_models, formatOnMutation, git_master, github_cli_reminder, keyword_detector,
legacy_migrations, memory, model_pad, model_profile, model_profiles, models,
operator_alerts, profiles, provenance, session_wake, side_panel, task, teams, telemetry
```

The `[native]`, `[senpi]`, `[codex]` and `[opencode]` namespaces are scoped override blocks. `omo doctor` explicitly suggests `"[native]": { "categories": ... }` for Native-only overrides.

An `agents.<name>` entry supports:

- `description`, `prompt`
- `model` or `models` (string or object entries with `model`, `reasoning`, `temperature`, `top_p`, `max_tokens`, `provider_options`, `variant`, `reasoningEffort`, `thinking`, `textVerbosity`, `maxTokens`)
- `models_distribution`: `sequential` or `round_robin`
- `tools`: pattern map to boolean
- `execution_mode`: `in-process` or `process`
- `background`, `max_depth`, `allowed_subagents`, `disallowed_tools`, `max_turns`
- `temperature`, `disable`, `permission`, `prompt_append`

A `categories.<name>` entry supports the same model fields plus:

- `description`
- `fallback_models`
- `tools`
- `prompt_append`
- `max_prompt_tokens`
- `is_unstable_agent`
- `disable`
- `warn_unavailable`

`task` settings include `isolation`, `default_execution_mode`, `process_runner`, `host_engine_policy`, `default_concurrency`, `global_concurrency`, `provider_concurrency`, `model_concurrency`, `max_depth`, `residency_max_children`, `resident_idle_timeout_ms`, `ttl_ms`, `state_dir`, `reattach_on_reconcile`, `resume_children`, `warnings`, `wait`, `team`, `dag`.

### 7.2 Builtin categories

The 10 categories and their intended routing:

| Category | Purpose |
|---|---|
| `deep-low` | Default deep lane; one goal, one deliverable, decisions the child can settle from what it reads |
| `deep-high` | Escalation deep lane; the central decision cannot be settled from evidence alone |
| `ultrabrain` | Genuinely hard, logic-heavy tasks; give the goal, not steps |
| `architect` | Big-picture system design and broad debugging across code, logs, git history, docs and runtime evidence |
| `unspecified-high` | No specialist category fits, substantial effort spanning systems/modules |
| `unspecified-low` | No specialist category fits, moderate effort within a few files/modules |
| `quick` | Trivial single-file changes, typos, simple modifications |
| `writing` | Documentation, prose, technical writing |
| `artistry` | Unconventional, creative approaches beyond standard patterns |
| `visual-engineering` | Visual design, UI/UX, frontend, styling, animation |

Category definitions live in `omo-task.js` (`Oy`, `Py`, `Ry`, `ok` initialization blocks) with `config`, `description`, `callerGuidance`, `promptAppend` and `requiresModel`. They are defaults; `categories.<name>` in `omo.jsonc` overrides models and can add custom categories.

### 7.3 Builtin agents

`omo doctor` lists exactly:

```
explore
librarian
omo-native-code-reviewer
omo-native-gate-reviewer
omo-native-qa-executor
plan-consultant
plan-reviewer
```

Plan gating:

- `plan-consultant` and `plan-reviewer` are spawnable only after the user explicitly requests the ulw-plan workflow, a `.omo/plans/*.md` plan artifact was touched in this session, and `ulw-execute` was never invoked.
- `plan-reviewer` is one-shot; its prompt is replaced by the canonical plan-review contract (one plan path only); `task_send` is refused.
- The reviewer agents and `plan-*` agents refuse a `model` override; they run on `agents.<name>.models`.

### 7.4 Model routing

The real `~/.omo/omo.jsonc` in this install:

```jsonc
"model_profiles": {
  "daily-normal": {
    "display_name": "日常（DeepSeek Flash → Sonnet）",
    "family": "daily",
    "tier": "normal",
    "models": [
      { "model": "opencode-go/deepseek-v4.1-flash", "reasoning": "max" },
      { "model": "commandcode/deepseek/deepseek-v4.1-flash", "reasoning": "max" },
      { "model": "antigravity/claude-sonnet-4-6", "reasoning": "high" }
    ]
  }
},
"model_profile": "daily-normal",
"agents": { "plan-consultant": { "models": [...] }, ... },
"categories": { "deep-low": { "models": [...] }, ... },
"exclude_models": ["gpt-6.1-sol", ...]
```

Routing rules:

- A category-routed task takes its model from `categories.<name>.models`; the `task` tool rejects `model` together with `category`.
- A custom `subagent_type` may take an explicit `model`; builtin agents refuse it.
- Each entry can be a string or an object with `model` and reasoning/sampling fields.
- `model_profile` selects a `model_profiles` chain used as the session default; per-agent and per-category chains override it.
- `exclude_models` removes ids from builtin fallback chains.
- `profiles.<name>` (for example `profiles.omo-desktop`) overlays the same file for a named profile. `OMO_PROFILE=omo-desktop` selects it.
- The live session env confirms the result: `PI_PROVIDER=opencode-go`, `PI_MODEL=deepseek-v4.1-flash`, `PI_REASONING_LEVEL=max`.

### 7.5 Worker spawning and state

The `task` tool is implemented in `omo-task.js`.

- A spawn provides exactly one of `category` or `subagent_type`.
- `run_in_background=true` returns a task id immediately; `false` blocks the turn.
- `load_skills` prepends named skills to the child prompt.
- `isolated` runs the child in a checkout clone; `apply` and `merge` control merge-back; defaults come from `task.isolation` (disabled by default, backend `auto`, apply true, merge patch).
- `task.default_execution_mode` defaults to `auto`; entries can force `in-process` or `process`.
- `task.process_runner` is `host` or `child-process`.
- `task.max_depth` defaults to 1.
- `task.default_concurrency` defaults to 5; `global_concurrency` to 8.
- `task.resident_idle_timeout_ms` defaults to 900000 (15 minutes); `ttl_ms` defaults to 86400000 (24 hours).
- `task.resume_children` defaults to true; `reattach_on_reconcile` controls reattachment after a host reconcile.
- `task.team` caps teams at 8 members, 4 parallel members and 120 minutes wall clock.

Live task record sample (trimmed):

```json
{
  "effect_seq": 1,
  "task_id": "st_01a258e2",
  "status": "running",
  "residency_state": "resident",
  "parent_session_id": "01a258d5-...",
  "root_session_id": "01a258d5-...",
  "depth": 1,
  "execution_mode": "process",
  "model": "opencode-go/deepseek-v4.1-flash",
  "notify_on_terminal": true,
  "created_at": "2026-12-09T03:36:34.478Z",
  "started_at": "2026-12-09T03:36:34.479Z",
  "name": "st_01a258e2",
  "category": "deep-low"
}
```

### 7.6 Teams and DAG

- Teams are part of the OMO task extension: `team_create`, `task_create`, `task_send`, `team_delete`, subscriptions, member backends `in-process` or `tmux`, max 8 members.
- The DAG runtime is `plugin/runtime/dag/sdk.js` and `library.js`; the `workflow` tool is an eval-only tool. The `mass-ulw` skill documents the graph shape: a stable key, nodes with `category`, `dependsOn`, `load_skills`; saved graphs rotate the key on load.
- DAG limits are in `task.dag`: 64 nodes per run, 16 runs per session, 7 day retention, 256 KiB prompt cap, 15 s heartbeat.

## 8. Hooks (hook)

### 8.1 Builtin `hooks` extension

The builtin extension list starts with `hooks` (`docs/release-guide.md:143`). It is enabled by default. It is a native hook system, not only a Claude Code compatibility layer.

### 8.2 Sources

`createSourceCandidates` builds hook config sources in this order:

1. Global file `~/.omo/agent/hooks.json` (`globalHooksPath` default `${agentDir}/hooks.json`).
2. Global hook directory `~/.omo/agent/hooks/*.json` (auto-discovered by `collectFiles(userDirs.hooks, /\.json$/)`).
3. Global `settings.hooks` from `~/.omo/agent/settings.json`. Plain paths and directories are local hook sources; `!`, `+` and `-` entries filter the auto-discovered `hooks/` files. Inline hook objects are not loaded by this build.
4. Additional global hook paths contributed by resources (`globalHookSourcePaths`).
5. Project file `.omo/hooks.json` (`projectHooksPath` default `${cwd}/${CONFIG_DIR_NAME}/hooks.json`; `CONFIG_DIR_NAME` is `.omo` in this build).
6. Project hook directory `.omo/hooks/*.json` (auto-discovered only after project trust).
7. Project `settings.hooks`; same plain-path and override-pattern semantics as the global list.
8. Additional project hook paths (`projectHookSourcePaths`).
9. Plugin hook sources (`preSessionHookSourcePaths`), including the `.codex-plugin/plugin.json` hook plugin loader mentioned in `docs/release-guide.md:189`.
10. Runtime hook paths discovered through `resources_discover` (`hookPaths`).

The legacy project directory `.pi/hooks/` is also scanned when it differs from `.omo`.

One nuance: the `hooks` extension itself accepts `globalSettingsHooks` / `projectSettingsHooks` as inline hook objects. The 5.1.58 `buildLoadedHookSources` return value does not include those fields, so the built-in resource loader does not populate them. In this build, put hook objects in `hooks.json` (or a `hooks/*.json` file), not inline in `settings.json`.

5.1.84 re-check: `globalHooksPath`, `projectHooksPath`, `globalHookSourcePaths` and `getLoadedHookSources` are present in the app bundle; `CONFIG_DIR_NAME` is `.omo`; `hooks/` directories are collected with `c8e(...,sMt.hooks)`. The inline settings-hook field is still not populated by the built-in loader.

`/hooks reload` calls `ctx.reload()` and prints the refreshed status.

### 8.3 File format

```json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "write|edit",
        "hooks": [
          {
            "type": "command",
            "command": "/path/to/guard.sh",
            "commandWindows": "powershell -File C:\\path\\guard.ps1",
            "timeout": 30,
            "statusMessage": "checking write policy"
          }
        ]
      }
    ],
    "SessionStart": [
      {
        "hooks": [
          { "type": "command", "command": "echo session started" }
        ]
      }
    ]
  }
}
```

- Top level must be an object with a `hooks` object.
- Each event maps to an array of matcher groups.
- A group may have a string `matcher` and must have a `hooks` array.
- A handler must be an object.
- Only `type: "command"` executes in builtin hooks v1.

### 8.4 Executable events

`SUPPORTED_HOOK_EVENTS` in 5.1.58; the 5.1.84 app bundle has the same array as `mgr` and the same 22-entry `hgr` list:

```
PreToolUse
PostToolUse
UserPromptSubmit
SessionStart
PreCompact
PostCompact
Stop
Notification
```

Known but not executable in v1 (`UNSUPPORTED_KNOWN_HOOK_EVENTS`, 22 events):

```
PermissionRequest, PermissionDenied, SubagentStart, SubagentStop, Setup,
UserPromptExpansion, PostToolUseFailure, PostToolBatch, TaskCreated, TaskCompleted,
StopFailure, TeammateIdle, InstructionsLoaded, ConfigChange, CwdChanged, FileChanged,
WorktreeCreate, WorktreeRemove, MessageDisplay, SessionEnd, Elicitation, ElicitationResult
```

Loading a config with an unsupported event produces a warning diagnostic, not a failure.

The 5.1.84 app bundle keeps the same 8/22 split. The command-only parser message is at byte 173230301; the unsupported-field array is `RTp=["if","shell","asyncRewake","terminalSequence","continueOnBlock"]` at byte 173232606.

### 8.5 Handler types

In 5.1.58 `parseHandler` accepts only:

```ts
type === "command"
```

The vendored Claude Code settings schema also describes `prompt`, `http`, `agent` and `mcp_tool` hook types, but the Native hooks v1 parser rejects them with:

```
Only type: "command" hook handlers are executable in builtin hooks v1.
```

Command handler fields:

- `command` (string, required)
- `commandWindows` or `command_windows` (string, optional)
- `timeout` (positive finite number of seconds, optional)
- `statusMessage` (string, optional)

Unsupported command fields:

```
if, shell, async, asyncRewake, terminalSequence, continueOnBlock
```

Exec-form commands (`command` as an object, or `args`) are rejected. `async: true` is rejected.

### 8.6 Decision semantics

Command hooks receive the hook input as JSON on stdin. The engine captures bounded stdout and stderr.

- Exit code 2: block. For `PreToolUse` and `UserPromptSubmit`, stderr becomes the block reason. For `PreCompact`, exit code 2 cancels compaction.
- Exit code 0 with empty stdout: no decision.
- Exit code 0 with JSON stdout: parsed as an object.
- Other non-zero exit codes: diagnostic warning, not a block.

Supported stdout fields include:

- `continue` (boolean)
- `stopReason`
- `suppressOutput`
- `systemMessage` (only for events in `SYSTEM_MESSAGE_EVENTS`)
- `decision` (`block` or `allow` where the event supports it)
- `reason`
- `hookSpecificOutput` with `hookEventName`, `permissionDecision`, `permissionDecisionReason`, `additionalContext`, `updatedInput`, `updatedToolOutput`, `customInstructions`

Event-specific behavior in v1:

- `PreToolUse`: can block, allow, update tool input, or add context.
- `PostToolUse`: can block, replace tool output, or add context.
- `UserPromptSubmit`: can block the prompt or add context.
- `SessionStart`: lifecycle record; runtime `SessionStart` hooks are loaded for reload or the next session only.
- `PreCompact`: can cancel compaction; `additionalContext` is diagnostic-only; `customInstructions` cannot mutate compaction in v1.
- `PostCompact`: lifecycle record.
- `Stop` and `Notification`: lifecycle records.

### 8.7 Trust and commands

The extension tracks a trust state per hook source, stored under the agent directory (`hooks` trust storage with `proper-lockfile`). `/hooks` subcommands:

```
list
diagnostics
trust
disable
enable
reload
```

A hook that has not been trusted may be reported or skipped depending on mode. This is a security boundary: a project `hooks.json` can execute commands, so do not treat it as data.

### 8.8 Extension events are the general mechanism

If you need behavior beyond command hooks, the Native surface is a TypeScript extension. `pi.on(...)` supports a large event set, including:

```
session_start, session_shutdown, session_before_switch, session_before_reload,
session_before_fork, session_before_tree, session_before_compact, session_compact,
session_compact_failed, session_tree, session_resumed, session_parked, session_hold_changed,
session_move_import, session_move_export, session_info_changed, session_control_wake,
project_trust, resources_discover, input, input_disposition, user_bash,
before_agent_start, agent_start, agent_end, agent_settled, agent_before_settle,
turn_start, turn_end, message_start, message_update, message_end,
tool_call, tool_result, tool_execution_start, tool_execution_update, tool_execution_end,
tool_activated, before_provider_request, before_provider_headers,
after_provider_response, model_select, thinking_level_select, provider_login_start,
mcp_servers_change, ui_prompt_start, ui_prompt_end, held_wakes_released,
context, context_with_system, ask-user:asked
```

The exact names and payloads are in `docs/extensions.md`. This is the closest native guard mechanism: `tool_call` can block a tool, `input` can transform or block a prompt, `before_agent_start` can rewrite the system prompt, and `session_*` events cover lifecycle.

### 8.9 Hook plugins

`docs/release-guide.md:189` says `.codex-plugin/plugin.json` belongs to the hooks plugin-manifest loader. Runtime-discovered hook plugins are user resources; no hook plugin is bundled. A plugin can also contribute `hookPaths` through `resources_discover`. This is a second, plugin-level hook surface distinct from `hooks.json`.

## 9. ULW Plan / ULW Execute / Goal / delegation (skill + native)

### 9.1 ULW Plan

- Shipped skill: `/Applications/OmO.app/Contents/Resources/omo-runtime/darwin-arm64/plugin/skills/ulw-plan/SKILL.md` (and the same skill in the 5.1.58 plugin).
- It is a planning consultant. It reads, searches, runs read-only analysis, and writes only plan artifacts under `.omo/`.
- It never edits product code and never implements. It waits for the user to start execution.
- It writes `.omo/plans/<slug>.md`.
- It has a plan-review gate: only a plan file produced by the skill and recorded with `review_required` authorizes `plan-reviewer` or `plan-consultant`.
- It is explicit-request only; a bare `ulw` run does not trigger it.

### 9.2 ULW Execute

- Shipped skill: `plugin/skills/ulw-execute/SKILL.md`.
- It executes a plan until every top-level checkbox is `[x]` or `[~]`.
- The root session is an orchestrator: it must delegate every implementation, test, QA and review unit to a subagent. It may edit only `.omo/` state (Boulder, ledger, plan checkboxes), decompose work, dispatch, judge verdicts and record evidence.
- It uses `.omo/boulder.json` as the durable work state and `.omo/ulw-execute/ledger.jsonl` as the evidence ledger.
- It supports `--worktree`, `--make-pr`, `--ship` and `--light`.

The automatic continuation is implemented in `omo.js`, not in the skill:

- On `agent_end`, it stores the pending run.
- On `agent_settled`, it checks for active or paused Boulder work with a matching `senpi:<sessionId>`.
- It parses the plan's top-level checkboxes.
- It refuses to continue if the last turn had a terminal outcome (`blockedBy`, stop reason, abort, retry), if 8 consecutive continuations were already sent, if the signature is stale, or if there is no active work.
- It sends a hidden follow-up message with `customType: "omo-senpi:ulw-execute-continuation"`, `triggerTurn: true`, `deliverAs: "followUp"`.
- The state block contains:

```
<omo-senpi-ulw-execute-continuation>
You are mid-flight on a ulw-execute work plan; this turn is an automatic continuation. Do NOT ask whether to continue: the contract is auto-continue until every top-level checkbox is `- [x]`.

# State

- Plan: `<plan name>`
- Plan file: `<path>`
- Boulder state: `.omo/boulder.json`
- Remaining top-level checkboxes: N of M
- [Status: completed/total, next: <task>]
- Ledger: `.omo/ulw-execute/ledger.jsonl`
- Your session id in boulder.json: `senpi:<id>`
- Worktree: `<path>` (when set)

# What to do this turn

1. Read the plan file AND the ledger first: they are the only sources of truth for what remains and what evidence exists; do not trust your memory of prior turns.
2. When the remaining count is 0, skip checkbox execution and perform the Final gate now. Otherwise, pick the FIRST unchecked top-level checkbox in `## TODOs` or `## Final Verification Wave`.
3. Apply the checkbox's tier and verify with real-surface evidence. Decompose and dispatch sub-tasks in parallel via Senpi's `task` tool when safe.
4. Honor the delivery mode recorded in the goal/ledger at session start.
5. After verification, apply the checkbox, append a durable evidence record to the ledger, and continue.
</omo-senpi-ulw-execute-continuation>
```

- A short reminder is also appended to user input while an active plan exists: `<omo-senpi-ulw-execute>` telling the model to read `.omo/boulder.json` and the active plan before continuing.
- The cap is 8 consecutive continuations, and a stale signature stops the loop. This is in addition to the goal extension's own caps.

### 9.3 ULW Loop

- Shipped skill: `plugin/skills/ulw-loop/SKILL.md`.
- It uses the `agentToolkit` SDK from `OMO_AGENT_TOOLKIT_SDK_ROOT` (`plugin/runtime/agent-toolkit-sdk/sdk.js`).
- State lives under `.omo/ulw-loop/<session-id>/`, with a `.state.lock` serializing mutations.
- Methods: `status`, `createGoals`, `completeGoals`, `criteria`, `recordEvidence`, `checkpoint`, `steer`, `addGoal`, `recordReviewBlockers`.
- It also registers a goal with `create_goal`; one work session, one registered goal.
- The loop ledger is the notepad; the contract says do not create a second notepad.

### 9.4 Goal

Goal is a builtin core extension, not a skill. The source is `goalExtension` in the binary.

- Store path: `goalStoreRef` returns `<sessionDir>/extensions/goal`, and `goalFilePath` appends `<encodeURIComponent(sessionId)>.json`.
- The live env confirms `PI_GOAL_STORE_FILE` points at a file under `.../sessions/<session>/extensions/goal/<uuid>.json`.
- Fallback detection also looks at `<cwd>/.omo/goal/<id>.json`.
- No session file: `~/.omo/agent/extensions/goal/no-session/<cwd-hash>/<threadId>.json`.
- Store version: 1 (`STORE_VERSION=1`).
- Status values: `active`, `paused`, `blocked`, `complete`.
- Model-settable statuses: `complete`, `blocked`.
- Objective length: 4000 code points; longer objectives are truncated with a pointer to a full-text file.
- Record fields include: `id`, `threadId`, `objective`, `status`, `tokensUsed`, `timeUsedSeconds`, `consecutiveContinuations`, `unattendedContinuations`, `noProgressContinuations`, `createdAt`, `updatedAt`, `lastStartedAt`, `tokenBudget`, `lastContinuationSignature`, `continuationStoppedAt`, `blockedReason`.
- `/goal` subcommands: no argument shows the goal; `pause`; `resume`; `clear`; any other text sets the objective.
- `create_goal` and `update_goal` are the model-facing tools.

Continuation guards in the goal extension:

```
GOAL_CONTINUATION_CAP = 8
GOAL_NO_PROGRESS_CONTINUATION_LIMIT = 60
GOAL_REPETITION_HASH_STREAK = 3
GOAL_STALL_TOOLLESS_THRESHOLD = 3
GOAL_LENGTH_RECOVERY_LIMIT = 1
GOAL_USER_GRACE_DELAY_MS = 10000
```

5.1.84 re-check: `gVe=8`, `Gtd=60`, `Dtd=3`, `Ntd=3`, `Ftd=1`, `j7t=1e4` at byte 170660900, and `wWo=4000`, `UBu=200` at byte 169882605. The 5.1.84 status array is `QPt=["active","paused","blocked","complete"]`.

Denial reasons include `context-overflow`, `not-eligible`, `single-flight`, `repetition`, `no-progress`, `cap`, `stale`, `length-exhausted`.

### 9.5 Delegation

- `task` tool: `omo-task.js`.
- `task_send` steers an existing child.
- `task_output` reads status or transcript.
- `task_cancel` ends a child.
- `workflow` (eval-only) runs a DAG. The DAG SDK is `plugin/runtime/dag/sdk.js`; saved graphs are in `plugin/runtime/dag/library.js`.
- Teams are the OMO team surface; `task.team` caps them.
- `mass-ulw` is the skill that documents DAG orchestration; it prefers `workflow` when ordering matters and plain parallel `task` when it does not.

### 9.6 State file table

| Mechanism | State file | Format |
|---|---|---|
| ULW plan | `.omo/plans/<slug>.md` | Markdown with top-level checkboxes, `## TODOs`, `## Final Verification Wave` |
| Boulder | `.omo/boulder.json` | JSON schema version 2 |
| ULW Execute ledger | `.omo/ulw-execute/ledger.jsonl` | JSON Lines, one event per line |
| ULW Loop | `.omo/ulw-loop/<session-id>/` | SDK-managed state plus `.state.lock` |
| Goal | `<sessionDir>/extensions/goal/<sessionId>.json` or `.omo/goal/<sessionId>.json` | JSON version 1 |
| Task records | `~/.omo/agent/projects/<project>/senpi-task/tasks/<task_id>.json` | JSON record with event log |
| Task pause | `.../senpi-task/pause/<session-id>.json` | JSON pause sequence |
| Child sessions | `.../senpi-task/children/<task_id>/sessions/...` | Normal session JSONL |
| Teams | Managed by the task runtime under the same project state dir | JSON team records |
| Workflow DAG | Managed by the DAG runtime; saved graphs in `plugin/runtime/dag/library.js` | JSON graph definitions and run history |

## 10. Persistence: tasks, Notepad, Boulder (native + skill)

### 10.1 Task store

The task state directory is `task.state_dir` if set, otherwise:

```
~/.omo/agent/projects/<basename>-<hash>/senpi-task
```

For this project:

```
/Users/songshiyao/.omo/agent/projects/livescreen-v3-1117cfae3b4d/senpi-task
```

Layout:

```
tasks/<task_id>.json          task record
tasks/<task_id>.*            append-only transition/event log managed by the store
pause/<session_id>.json       pause sequence
children/<task_id>/...        child session files
completion-results/<task_id>.txt
```

Record fields observed in a live task:

```
effect_seq, last_effect_id, task_id, status, residency_state,
parent_session_id, root_session_id, depth, execution_mode, model,
notify_on_terminal, created_at, updated_at, notification,
started_at, name, task_summary, description, category,
requested_model, fallback_models, resolved_model, run_epoch,
run_stats, failure_kind, failure_reason, ...
```

Observed status and transition values include `pending`, `running`, `paused`, `complete`, `failed`, `cancelled`, `interrupted`, `lost`. Residency values include `resident`, `evicted`, `disposed`, `persisted_only`, `rpc_detached`.

### 10.2 Recovery behavior

- `resume_children` defaults to true. After a host reconcile, children can be reattached and resumed.
- `reattach_on_reconcile` controls reattachment.
- `resident_idle_timeout_ms` defaults to 15 minutes; an idle resident child can be evicted while its record remains.
- `ttl_ms` defaults to 24 hours; expired records can be tombstoned and later expunged.
- `task_output` on a lost task returns a status view with a lost explanation and pid/session breadcrumbs.
- Killed, cancelled and lost children never revive.
- Pause files record a parent session's pause sequence and participant set; they are used to hold or release work during pause and resume.
- `task_send` to a parked in-process or detached RPC child can resume that session; this is documented in the tool's own description.

### 10.3 Notepad

The notepad is not a native store. It is an ultrawork convention defined in `plugin/skills/ultrawork/SKILL.md:220-260`:

```sh
NOTE=$(mktemp -t ulw-$(date +%Y%m%d-%H%M%S).XXXXXX.md)
```

The file is append-only and has these sections:

```
# Ultrawork Notepad - <one-line goal>
Started: <ISO timestamp>

## Plan (exhaustively detailed)
## Success criteria + QA scenarios
## Now
## Todo
## Findings
## Learnings
```

The directive says to re-read the whole notepad after any compaction or context loss and resume from `## Now`. In `ulw-loop`, the loop ledger replaces the notepad. In `ulw-execute`, the plan plus Boulder and the ledger are the durable state, and the notepad convention is not the primary store.

Caveat: `mktemp` places the notepad in `$TMPDIR` unless the environment changes it. It is durable for the session but not a guaranteed long-term project artifact. If durability matters, write the plan to `.omo/plans/<slug>.md` and use Boulder and the ledger.

### 10.4 Boulder

Real file from this repo, `.omo/boulder.json`:

```json
{
  "schema_version": 2,
  "active_work_id": "v31-implementation",
  "works": {
    "v31-implementation": {
      "work_id": "v31-implementation",
      "active_plan": ".omo/plans/v31-implementation.md",
      "plan_name": "v31-implementation",
      "session_ids": ["senpi:01a250fe-2416-7000-83b4-43bbaffe12aa"],
      "status": "complete",
      "worktree_path": null,
      "notes": "...",
      "session_origins": {},
      "stale_since": "2026-12-07T17:02:19.358Z",
      "task_sessions": {}
    }
  },
  "session_ids": ["senpi:01a250fe-2416-7000-83b4-43bbaffe12aa"],
  "active_plan": ".omo/plans/v31-implementation.md",
  "plan_name": "v31-implementation",
  "status": "complete",
  "worktree_path": null,
  "session_origins": {},
  "task_sessions": {}
}
```

Key fields:

- `schema_version`: 2.
- `active_work_id`: the current work.
- `works`: map of work id to work record.
- `active_plan`: plan path.
- `plan_name`: plan stem.
- `session_ids`: `senpi:<session-id>` entries.
- `status`: `active`, `paused`, `complete`, etc.
- `worktree_path`: absolute path or null.
- `stale_since`: set when the record has not been touched.
- `session_origins`: `direct` or `appended`.
- `task_sessions`: child task session mapping.

The ULW continuation reads this file, finds the work whose `session_ids` contains the current `senpi:<id>`, requires status `active` or `paused`, finds the plan, and counts top-level checkboxes. If the plan has zero top-level checkboxes, it does not continue.

### 10.5 Ledger

`.omo/ulw-execute/ledger.jsonl` is JSON Lines. Real first line:

```json
{"event":"run-start","profile":"full","plan":".omo/plans/livescreen-requirements-completion.md","session_id":"senpi:01a24ae2-fab1-7000-b023-0feea5c83a8f","baseline":{"pr13_head":"...","merge_commit":"...","product_baseline":"...","spec":"..."},"commands":["python3 docs/completion-tickets/check_tickets.py","cargo test --all-targets"],"result":{"check_tickets":"...","baseline_tests":"exit 0, all green"},"cleanup":"none"}
```

Subsequent events include `task-dispatched`, review findings, checkpoints, and final verification. The ledger is append-only evidence, not executable state.

## 11. Compact recovery (native)

### 11.1 What compaction does

`docs/compaction.md:37-47`:

- Automatic compaction triggers when the context approaches the limit; manual `/compact [instructions]` also works.
- It summarizes older messages, writes a `CompactionEntry` with the summary and `firstKeptEntryId`, and rebuilds the context for the next request as summary plus messages from `firstKeptEntryId` onward.
- The full conversation remains in the session file; `/tree` can navigate back to the unsummarized history.

The context diagram in `docs/compaction.md:75-81` is:

```
system | summary | user | assistant | tool | tool | assistant | tool ...
```

The system prompt is not part of the compacted history. It is rebuilt for the next request.

### 11.2 What survives

- The system prompt, including context files, skills and rules, is rebuilt from the current session state.
- The session file keeps the complete transcript.
- Project files on disk (plan, Boulder, ledger, goal store, task records) are untouched.
- Memory reflection is triggered on accepted compaction (`memory.reflection.trigger.on_compaction` default true).
- The nested AGENTS.md injection cache is cleared on accepted compaction, so nested files can be injected again.
- `pi-rules` resets its session state on accepted compaction and can inject static rules again.
- Hooks `PreCompact` and `PostCompact` fire. `PreCompact` can cancel compaction, but v1 cannot mutate the summary (`customInstructions` is unsupported).

### 11.3 How plans, Boulder and the ledger are re-injected

There are three layers:

1. The `ulw-execute` skill tells the agent to treat the plan and ledger as the only source of truth and to re-read them, not rely on memory.
2. The OMO continuation hook appends the `<omo-senpi-ulw-execute>` reminder to user input while an active plan exists, and sends the full `<omo-senpi-ulw-execute-continuation>` state block on the next automatic continuation after `agent_settled`.
3. The Goal extension has its own store and continuation admission. On session start, resume, delayed monitor, provider recovery or system recovery, it can queue a continuation if the goal is active and eligible. The goal record is on disk, so it survives compaction and process restart.

`ulw-execute` does not inline the full plan into the state block. It names the plan path and tells the model to read it. This is deliberate: the plan can be long and the ledger can be large; the state block carries only the pointer plus the remaining count.

### 11.4 Guards that prevent runaway recovery

- ULW Execute: max 8 consecutive continuations; stale signature check; terminal outcome check; no active work check.
- Goal: max 8 consecutive, 60 no-progress, repetition hash streak 3, length recovery 1, context overflow denial, single-flight denial.
- Task children: independent sessions; parent compaction does not compact a child. Notifications and `task_output` re-deliver results.
- `session_compact` with `accepted: false` does not reset caches.

## 12. Config precedence (config)

### 12.1 senpi settings

Locations:

```
~/.omo/agent/settings.json      global
.omo/settings.json              project, after trust
CLI flags                       highest
```

`docs/settings.md:129`: "Project settings in `.senpi/settings.json` override global settings in `~/.senpi/agent/settings.json`." In this build the directory is `.omo`.

Merge behavior:

- Global and project settings merge recursively before model lookup. A project can override one field without replacing the whole model entry.
- Some environment overrides follow `env > project settings > global settings > default` (`docs/settings.md:445`).
- `disabledBuiltinExtensions` overrides `enabledBuiltinExtensions`.
- Project settings and project resources are loaded only after project trust. `defaultProjectTrust` is `ask`; non-interactive modes use the saved decision or `defaultProjectTrust`.
- `--approve` / `--no-approve` override trust for one run.

### 12.2 AGENTS.md

Order: global `~/.omo/agent/AGENTS.md` first, then ancestors from the outermost directory to `cwd`. Both load. No override, all are included. Per-directory `AGENTS.override.md` replaces the other candidates in that directory. Worktree shadowing prevents the main checkout's file from duplicating the worktree's file.

Nested `AGENTS.md` injection is additive and on-demand, not a precedence layer.

### 12.3 Rules

Order: project rules first, then global rules; within each, nearer distance first, then source priority. All matching rules are included. `!` patterns exclude. A rule that is already a context file is skipped. The rules block is appended to the system prompt, so it appears after the base prompt and context sections.

### 12.4 Skills

Name collision: first found wins, with a warning. The documented location order is global, project, packages, settings, CLI. `settings.skills` can force include or exclude with `+path` and `-path`.

### 12.5 OMO config

`_c(e)` in `omo.js`:

```
user:    ~/.omo/omo.jsonc   (fallback ~/.omo/omo.json)
project: walk from cwd up to home/root, collecting .omo/omo.jsonc or .omo/omo.json
```

The project list is reversed before merging, so the order is outermost ancestor first, `cwd` last. Later files override earlier ones. The user file is first, so project config overrides user config.

5.1.84 re-check: the app bundle's `addAutoDiscoveredResources` still calls `resolveLocalEntries` for plain paths and `iMt` for `!`/`+`/`-` patterns, then auto-discovers `agentDir/{extensions,skills,prompts,themes,hooks}` and `.omo/{extensions,skills,prompts,themes,hooks}`. The loader structure is unchanged.

Additional layers:

- `profiles.<name>` overlay, selected by `OMO_PROFILE` (`omo-desktop` in this session).
- `[native]`, `[senpi]`, `[codex]`, `[opencode]` scoped namespaces.
- `model_profiles` and `model_profile` for model chains.
- `agents.<name>` and `categories.<name>` for per-role model routing.
- `exclude_models` for fallback removal.

### 12.6 MCP

`~/.omo/agent/mcp.json` is the user MCP config. A project `mcp.json` can add servers. The plugin README says a server of the same name in user or project `mcp.json` wins over the bundled `context7` and `grep_app`, so `{ "mcpServers": { "context7": { "enabled": false } } }` turns one off. The bundled MCPs are lazy and cost no prompt tokens until a tool call needs them.

### 12.7 Model routing precedence

The practical order for a spawned worker:

1. `categories.<name>.models` or `agents.<name>.models` from merged OMO config.
2. `model_profile` chain as the session default for the main session.
3. `profiles.<name>` overlay for the active profile.
4. `exclude_models` removes ids from builtin fallbacks.
5. Builtin fallback chains fill gaps that are not excluded.

The live task record carries `requested_model`, `fallback_models`, `resolved_model`, `effective_model` and `fallback_attempts`, so the route actually used is inspectable after the fact.

## 13. Load path map

### 13.1 Instructions

| What | Path |
|---|---|
| Global context | `~/.omo/agent/AGENTS.md` or `CLAUDE.md` |
| Project context | `<dir>/AGENTS.md` or `CLAUDE.md`, from root to cwd |
| Per-directory override | `<dir>/AGENTS.override.md` |
| Nested on read | `<subdir>/AGENTS.md`, subdir of cwd |
| System prompt replace | `~/.omo/agent/SYSTEM.md`, `.omo/SYSTEM.md` |
| System prompt append | `~/.omo/agent/APPEND_SYSTEM.md`, `.omo/APPEND_SYSTEM.md` |
| User rules | `~/.claude/CLAUDE.md`, `~/.config/opencode/AGENTS.md` |
| Project rules | `.pi/rules`, `.omo/rules`, `.claude/rules`, `.cursor/rules`, `.github/instructions` |
| Project rule single files | `AGENTS.md`, `CLAUDE.md`, `CONTEXT.md`, `.github/copilot-instructions.md` |

### 13.2 Skills

| What | Path |
|---|---|
| Global | `~/.omo/agent/skills/`, `~/.agents/skills/` |
| Project | `.omo/skills/`, `.agents/skills/` up to git root |
| Packages | `<package>/skills/`, `pi.skills` |
| Settings | `settings.skills` array |
| CLI | `--skill <path>` |
| Memory | `~/.omo/memory/agents/<agent-id>/repo/skills/` |

### 13.3 Commands

| What | Path |
|---|---|
| Global prompt templates | `~/.omo/agent/prompts/*.md` |
| Project prompt templates | `.omo/prompts/*.md` |
| Packages | `<package>/prompts/`, `pi.prompts` |
| Settings | `settings.prompts` array |
| CLI | `--prompt-template <path>` |
| Extension commands | TypeScript `pi.registerCommand` |
| Skill commands | `/skill:name`, `$name` |

### 13.4 Hooks

| What | Path |
|---|---|
| Global hooks file | `~/.omo/agent/hooks.json` |
| Global hooks directory | `~/.omo/agent/hooks/*.json` |
| Project hooks file | `.omo/hooks.json` |
| Project hooks directory | `.omo/hooks/*.json` |
| Settings paths and overrides | `settings.hooks` plain paths plus `!` / `+` / `-` patterns |
| Plugin hooks | `.codex-plugin/plugin.json`, `hookPaths` from `resources_discover` |
| Trust state | Agent directory `hooks` trust storage |

### 13.5 State

| What | Path |
|---|---|
| Plan | `.omo/plans/<slug>.md` |
| Boulder | `.omo/boulder.json` |
| ULW Execute ledger | `.omo/ulw-execute/ledger.jsonl` |
| ULW Loop | `.omo/ulw-loop/<session-id>/` |
| Goal | `<sessionDir>/extensions/goal/<sessionId>.json` |
| Goal fallback | `.omo/goal/<sessionId>.json` |
| Task store | `~/.omo/agent/projects/<project>/senpi-task/` |
| Session files | `~/.omo/agent/sessions/` and `.../senpi-task/children/<task>/sessions/` |
| Memory repo | `~/.omo/memory/agents/<agent-id>/repo/` |

## 14. Unsupported or not native

This is the list to design around. Do not assume these exist.

1. **Hook handler types other than `command`.** `prompt`, `http`, `agent` and `mcp_tool` appear in the vendored Claude Code settings schema, but Native hooks v1 rejects them.
2. **Hook command fields** `if`, `shell`, `async`, `asyncRewake`, `terminalSequence`, `continueOnBlock`, exec-form `command` objects and `args` are rejected.
3. **22 known hook events** are not executable: `PermissionRequest`, `PermissionDenied`, `SubagentStart`, `SubagentStop`, `Setup`, `UserPromptExpansion`, `PostToolUseFailure`, `PostToolBatch`, `TaskCreated`, `TaskCompleted`, `StopFailure`, `TeammateIdle`, `InstructionsLoaded`, `ConfigChange`, `CwdChanged`, `FileChanged`, `WorktreeCreate`, `WorktreeRemove`, `MessageDisplay`, `SessionEnd`, `Elicitation`, `ElicitationResult`.
4. **No arbitrary user command files.** There is no `.omo/commands` directory and no `commands` config key. Use prompt templates, extension commands or skills.
5. **No `.claude/commands/*.md` native discovery.** It appears only in the Claude Code settings compatibility text.
6. **No `@path` import expansion** in `AGENTS.md`, `CLAUDE.md` or rules. The observed `@~/.agents/AGENTS.md` is literal.
7. **`~/.claude/CLAUDE.md` is not a context file.** It is a user-home rule source. It does not get the context file limits or the context file ordering.
8. **Nested directory injection only handles `AGENTS.md`.** It does not look for `CLAUDE.md` or `AGENTS.override.md` in the read path.
9. **Static rule injection ignores directory rules without `alwaysApply: true`.** A rule with only `globs` is dynamic-only; it will not appear in the static block.
10. **`SKILL.md` `allowed-tools` is ignored.** Senpi does not implement pre-approved tools from that field.
11. **The ultrawork notepad is not a durable native store.** It is a `mktemp` Markdown file; use `.omo/plans`, Boulder and the ledger when durability matters.
12. **OpenCode-only mechanisms are not Native.** `call_omo_agent`, OpenCode plugin names, OpenCode agent names and OpenCode command files do not exist here. `omo doctor` explicitly rejects the OpenCode agents `sisyphus` and `hephaestus` with "omo has no agent of that name" and points to categories instead.
13. **The 5.1.84 app bundle does not ship docs.** Do not cite a path under the app bundle for engine docs; use the 5.1.58 standalone docs and cross-check the code.
14. **`omo --help` on the bundled binary fails outside the app host** with `senpi rpc host: internal_key_unavailable: no key within 2000ms`. Use `~/.local/bin/omo --help` for CLI help, or run inside the app.
15. **No per-project `commands` or `hooks` under `.senpi` for Native.** The actual config dir is `.omo`; `.senpi` is the upstream default and appears only as a fallback in code.
16. **No general "rules injector plugin" API.** The rules injector is a builtin; extensions can register commands, events and tools, but there is no documented third-party rules provider plugin interface in this version.
17. **No automatic reading of `~/.agents/AGENTS.md`.** It is not a context path and not a rule path. The team baseline arrives through the generated `~/.omo/agent/AGENTS.md`.
18. **Inline hook objects in `settings.json` are not loaded by this build.** `settings.hooks` takes plain paths/directories as local sources and `!`, `+`, `-` override patterns for the auto-discovered `hooks/` directory. It is not an inline `hooks` object. Put hook objects in `~/.omo/agent/hooks.json`, `.omo/hooks.json`, or a `hooks/*.json` file.

## 15. Blockers and unverified items

### Blockers

1. **Version ambiguity, resolved for this note.** The task names 5.1.58 / senpi 2026.11.2-1, but the desktop session runs 5.1.84 / senpi 2026.11.23. The owner clarified that the desktop bundle is what matters for omo-bundle. 5.1.84 is therefore the authoritative runtime in this note; 5.1.58 remains the standalone CLI and the docs source. The remaining risk is quoting 5.1.58 docs as a 5.1.84 runtime fact; every such statement is labeled `5.1.58 docs` or `5.1.58 only`.
2. **Runtime hook execution was not exercised.** I did not install a test `hooks.json` because that would modify global config, which this task forbids. Hook behavior is source-verified from the installed binary, not proven by a live hook run. If runtime proof is required, use a temporary `LIVESCREEN_HOME`-style isolated agent dir and a throwaway project, not the real `~/.omo`.
3. **Project-level hooks/config behavior is source-derived.** This repo has no `.omo/hooks.json` and no `.omo/settings.json`. The project path logic is clear in code (`CONFIG_DIR_NAME` is `.omo`), but there is no live project example in this workspace.
4. **Goal store format has no live sample.** The current session has no goal registered; `PI_GOAL_STORE_FILE` points to a path that does not exist yet. The schema is source-derived from `createGoal`, `parseGoalFile` and the status constants.
5. **Exact skill collision order was not tested with a duplicate name.** The docs say first found wins; the documented location order is global, project, packages, settings, CLI. I did not create duplicate skills to prove the order experimentally.

### Unverified, explicitly labeled

- The 5.1.84 re-check covers the decisive constants and arrays in section 1.1, not a line-by-line diff of every module. The 5.1.84 binary is minified, so function names and some diagnostics differ even where the behavior is the same.
- The 5.1.84 bundle has no engine `docs/` tree. Prose statements from `docs/usage.md`, `docs/skills.md`, `docs/settings.md` and `docs/compaction.md` remain 5.1.58 documentation unless a 5.1.84 code anchor is cited next to them.
- The 5.1.84 skill frontmatter validation was confirmed by code strings and the live skill roots, not by loading a malformed skill in the desktop session.
- Whether `~/.claude/CLAUDE.md` is loaded by any additional path in the 5.1.84 app bundle. The rules source list is present in both binaries; the observed block proves the 5.1.84 behavior.
- The exact trust prompt behavior for a project `hooks.json` in the desktop surface. The trust storage and `/hooks trust` command exist; the UI flow was not exercised.
- The exact interaction between `exclude_models` and a user category chain when every model in the chain is excluded. The code has a `model_unavailable` path and the task tool returns valid category names; the full fallback sequence was not run.
- Whether a saved DAG in `plugin/runtime/dag/library.js` survives a version upgrade without migration. The library file is shipped; no migration code was traced.

## 16. Evidence log

### 16.1 Versions

```
$ /Applications/OmO.app/Contents/Resources/omo-runtime/darwin-arm64/omo --version
omo 5.1.84 (engine: senpi 2026.11.23) [account-adopt=omo-account-v1]

$ /Users/songshiyao/.local/bin/omo --version
omo 5.1.58 (engine: senpi 2026.11.2-1; scheme nodef)

$ python3 -c "import json;print(json.load(open('.../plugin/package.json'))['version'])"
5.1.84
$ python3 -c "import json;print(json.load(open('/Users/songshiyao/.omo/binary-runtime/5.1.58/plugin/package.json'))['version'])"
5.1.58
```

`omo doctor` (standalone 5.1.58) reports:

```
PASS plugin manifest: plugin/package.json
PASS extension: plugin/extensions/omo.js
PASS lsp-daemon runtime: plugin/runtime/lsp-daemon/dist/cli.js
INFO omo 5.1.58 (engine: senpi 2026.11.2-1; scheme nodef)
INFO config dir: /Users/songshiyao/.omo/agent
PASS task categories: all 10 usable with your connected providers
```

It also lists the Native agents:

```
explore, librarian, omo-native-code-reviewer, omo-native-gate-reviewer,
omo-native-qa-executor, plan-consultant, plan-reviewer
```

### 16.2 Real config

`~/.omo/agent/settings.json`:

```json
{
  "defaultProvider": "opencode-go",
  "defaultModel": "deepseek-v4.1-flash",
  "skills": [
    "!/Users/songshiyao/.agents/skills/**",
    "!/Users/songshiyao/.omo/agent/skills/session-handoff"
  ]
}
```

`~/.omo/omo.jsonc` key fields:

```jsonc
"model_profiles": { "daily-normal": { ... } },
"model_profile": "daily-normal",
"agents": { "plan-consultant": { "models": [...] }, ... },
"categories": { "deep-low": { "models": [...] }, ... },
"exclude_models": ["gpt-6.1-sol", ...],
"profiles": { "omo-desktop": { "telemetry": { "enabled": false } } }
```

### 16.3 Real memory layout

```
$ ls ~/.omo/memory/agents/livescreen-v3-1117cfae/repo
.git  notes  people  reference  skills  system

$ ls ~/.omo/memory/agents/livescreen-v3-1117cfae/repo/system
agreements.md  boundaries.md  human.md  persona.md  project.md  self-aware.md

$ ls ~/.omo/memory/agents/livescreen-v3-1117cfae/repo/skills
memory-discipline  git-repo-consolidation-cleanup  github-actions-ci-gate-triage
real-platform-soak-trial-observation  security-finding-triage
cross-branch-merge-rehearsal  multi-round-spec-revision
operator-runbook-verification  omo-capability-audit
```

### 16.4 Real Boulder

See the full file in section 10.4. The live file is at `/Users/songshiyao/projects/livescreen-v3/.omo/boulder.json`, schema version 2, status `complete`.

### 16.5 Real task record

See the sample in section 7.5. The live file is at:

```
/Users/songshiyao/.omo/agent/projects/livescreen-v3-1117cfae3b4d/senpi-task/tasks/st_01a258e2.json
```

### 16.6 Real ledger

See the first line in section 10.5. The live file is at:

```
/Users/songshiyao/projects/livescreen-v3/.omo/ulw-execute/ledger.jsonl
```

### 16.7 Composed prompt observation

The current session's composed system prompt contains:

- `### /Users/songshiyao/.omo/agent/AGENTS.md` under User Instructions.
- `### /Users/songshiyao/projects/livescreen-v3/AGENTS.md` under Project Context.
- `<!--senpi:project-rules:1:start-->` with `## Project Instructions` and `Instructions from: /Users/songshiyao/.claude/CLAUDE.md`.

That is direct runtime evidence for the context loader and the rules injector.

### 16.8 Code anchors

5.1.58 binary:

- `loadProjectContextFiles`, `loadContextFileFromDir`, `findShadowedContextFile`, `applyContextFileLimits`.
- `piRulesExtension`, `loadStaticCandidates`, `loadDynamicRules`, `matchRule`, `sortCandidates`, `parseYamlFrontmatter`.
- `hooksExtension`, `createSourceCandidates`, `parseHookConfig`, `parseHandler`, `SUPPORTED_HOOK_EVENTS`.
- `goalExtension`, `goalStoreRef`, `goalFilePath`, `GOAL_CONTINUATION_CAP`.
- `nestedAgentsMd`, `injectDirectoryContext`, `DEFAULT_FILE_NAMES`.
- `builtinExtensions` list with `hooks`, `permission-system`, `compaction`, `nested-agents-md`, `rules`, `goal`, `config-reload`, `mcp`.

5.1.84 app bundle core (minified; exact string and constant anchors):

- Context files: `_9e` candidate array at byte 169413428; `BGt` at 169414975; `bud=65536`, `Eud=131072`, `Qus=1024` at 171239292.
- Nested AGENTS.md: `zKt=["AGENTS.md"]`, `QQs=32768`, `eea=131072`.
- Rules: `aTs`, `s5t`, `cTs`, `lTs`, `uTs`, `BZe`, `dTs=12000`, `pTs=40000`, `WAr=9999`, `Typ=["read","edit","write"]` at 172644675.
- Hooks: `mgr` 8-event array at 172360513; command-only message at 173230301; `RTp` unsupported fields at 173232606.
- Goal: `QPt` statuses at 169881860; `gVe=8`, `Gtd=60`, `Dtd=3`, `Ntd=3`, `Ftd=1`, `j7t=1e4` at 170660900; `wWo=4000`, `UBu=200` at 169882605.
- Skills: `addAutoDiscoveredResources` at 167692707; `m=no(Y4n(),".agents","skills")`, `u.skills`, `d.skills`, ancestor `h`, `c8e(...,sMt.hooks)`.

Byte offsets are from the 5.1.84 binary as installed on 2026-12-09. They shift after an update; re-run the same string searches before reusing them.

5.1.84 extension bundle:

- `omo-senpi-ulw-execute-continuation`, `omo-senpi-ulw-execute`.
- `PI_GOAL_STORE_FILE` usage and `jSe` goal path discovery.
- `registerCommand` list for OMO commands.
- `resources_discover` memory `skills` path.

Docs:

- `docs/usage.md:128-153` context files, trust, `/reload`.
- `docs/settings.md:5-9,129,211-216,825-835` settings locations, precedence, context limits, skills arrays.
- `docs/skills.md:1-242` skill format, locations, invocation, validation, collision.
- `docs/prompt-templates.md` template locations, format, arguments.
- `docs/compaction.md:37-47,75-81` compaction algorithm and context layout.
- `docs/extensions.md:415-470` `resources_discover`; event list throughout.
- `docs/release-guide.md:143-190` builtin order, hooks plugin loader.

## 17. One-page conclusion

OmO Native is not a thin Claude Code clone. Its instruction stack is five separate mechanisms:

1. Core context files: global and project `AGENTS.md` / `CLAUDE.md`, with per-directory override, root-to-cwd layering, 64/128 KiB budgets and restart/`/reload` caching.
2. Nested `AGENTS.md` injection on read: 32/128 KiB, once per directory per session.
3. A real `pi-rules` injector: static `alwaysApply` and single-file rules, dynamic globbed rules on read/edit/write, with `/rules`, `/reload-rules` and 12K/40K limits.
4. Skills: `SKILL.md` across global, project, package, settings, CLI and memory-repo roots; descriptions in the prompt, bodies on demand; first found wins.
5. Hooks: a command-only hooks v1 over 8 events, with `hooks.json` at global and project scope, plus TypeScript extension events as the general guard surface.

The persistence stack is also layered:

- Session JSONL is the transcript of record.
- Goal JSON is per session.
- Boulder JSON is per work tree.
- The ULW ledger is append-only evidence.
- Task records are per project.
- The memory repo is a git repository per agent.
- The ultrawork notepad is a temporary append-only Markdown file, not a native store.

The compact story is consistent: compaction changes what the model sees, not what exists on disk. The plan, Boulder, ledger, goal, task records and memory survive. The ULW continuation and the goal continuation re-inject pointers and short state blocks; they do not rely on the model remembering the pre-compaction transcript.

The main risks for omo-bundle are version drift (5.1.58 vs 5.1.84) and the temptation to treat Claude Code or OpenCode surfaces as Native. The installed 5.1.84 build keeps the same rules and hooks architecture as 5.1.58, but the docs only ship with 5.1.58, and some Claude Code compatibility schemas are wider than what Native actually executes.
