# Rules load evidence: omo-bundle v0.1.0

- Test window (UTC): 2026-12-09T05:48:45Z to 2026-12-09T05:54Z.
- Bundle: the `feat/omo-bundle-v0.1.0` checkout, baseline commit `4483058`.
- Branch note: other documentation commits landed on `feat/omo-bundle-v0.1.0` while this test ran (HEAD reached `44d9556`). `git diff --stat 4483058..44d9556 -- AGENTS.md rules` printed nothing, so the tested rule content is unchanged. The post-fix hashes in section 3 identify the exact content tested.
- Runtime: `/Applications/OmO.app/Contents/Resources/omo-runtime/darwin-arm64/omo`.
- Runtime version: `omo 5.1.84 (engine: senpi 2026.11.23) [account-adopt=omo-account-v1]`.
- Prerequisite: this is a follow-up to [native-load-evidence.md](native-load-evidence.md) section 4, which recorded the rules injection FAIL. That historical file was not edited.

This is a load test of the fixed bundle content, not an installation test. The bundle was copied into a throwaway project. Nothing was merged into the real `~/.omo/omo.jsonc` and nothing was installed globally.

## 0. Verdict

| # | Item | Verdict | Reason |
| --- | --- | --- | --- |
| 1 | Three bundle rule files inject statically | PASS | `/rules paths` lists all three and all 18 rule IDs are in the composed prompt. |
| 2 | Pre-fix state reproduces the failure | PASS | Before the fix, `ENG-001`, `QUAL-001` and `GIT-001` had 0 hits and the project-rules block was absent. |
| 3 | `rules/README.md` documents the native requirement | PASS | A new `Native loading` section states the `alwaysApply: true` and glob rules. |
| 4 | README is not injected | PASS, expected | It has no `alwaysApply` and no globs. `/rules status` counts 4 rules from 2 sources, not 5. |

## 1. Environment and isolation

```sh
BUNDLE=$(git rev-parse --show-toplevel)   # run inside the bundle checkout
BASE=/tmp/omo-bundle-rules-fix-20261209T054845Z
PROJ=$BASE/project
AGENT=$BASE/agent
HOMEISO=$BASE/home
MEM=$BASE/mem
PREVIOUS_TEST_AGENT=/tmp/omo-bundle-native-load-20261209T053135Z/agent
BIN=/Applications/OmO.app/Contents/Resources/omo-runtime/darwin-arm64/omo
```

| Item | Path |
| --- | --- |
| Temp project | `/tmp/omo-bundle-rules-fix-20261209T054845Z/project` |
| Isolated agent dir | `/tmp/omo-bundle-rules-fix-20261209T054845Z/agent` |
| Isolated HOME | `/tmp/omo-bundle-rules-fix-20261209T054845Z/home` |
| Memory home | `/tmp/omo-bundle-rules-fix-20261209T054845Z/mem` |
| Headless sessions | `/tmp/omo-bundle-rules-fix-20261209T054845Z/sessions` |
| TUI sessions | `/tmp/omo-bundle-rules-fix-20261209T054845Z/sessions-tui*` |
| Context captures | `/tmp/omo-bundle-rules-fix-20261209T054845Z/context-capture-*.json` |

`/tmp` is a symlink to `/private/tmp` on this host. The runtime reports `/private/tmp/...` in its own output. Both forms name the same files.

Setup:

```sh
mkdir -p "$PROJ/.omo/rules" "$AGENT/extensions" "$HOMEISO" "$MEM" "$BASE/sessions"
cp "$BUNDLE/AGENTS.md" "$PROJ/AGENTS.md"
cp "$BUNDLE"/rules/*.md "$PROJ/.omo/rules/"
cp "$PREVIOUS_TEST_AGENT/models.json" "$AGENT/models.json"
printf '{\n  "defaultProjectTrust": "always"\n}\n' > "$AGENT/settings.json"
printf '{}\n' > "$AGENT/auth.json"
cp "$PREVIOUS_TEST_AGENT/extensions/zz-context-capture.ts" "$AGENT/extensions/zz-context-capture.ts"
cd "$PROJ" && git init -q
```

`$PREVIOUS_TEST_AGENT` is the isolated agent dir from the earlier native-load test. `models.json` declares only the local magpie provider and a dummy bearer token. The relevant fields are:

```json
{
  "providers": {
    "magpie": {
      "api": "openai-completions",
      "apiKey": "local-test",
      "baseUrl": "http://127.0.0.1:3425/v1",
      "models": [
        { "api": "openai-responses", "id": "auto/gpt-6.2-sol", "reasoning": true }
      ]
    }
  }
}
```

No real credential was copied, printed or sent. The capture extension is test-only. It listens to the native `before_agent_start` event and writes the composed system prompt to `OMO_CAPTURE_CONTEXT` plus a `.prompt.txt` copy.

The project was trusted only in the isolated agent dir, matching the historical test. This run does not isolate whether rules discovery itself requires trust.

## 2. Pre-fix reproduction (red)

The pre-fix files were copied from the bundle before any edit. Their SHA-256 values match the historical evidence:

| File | SHA-256 |
| --- | --- |
| `AGENTS.md` | `b2d652e187108d28b47bf5e43f0660532723b28193b7b17882cfffff5c292844` |
| `rules/README.md` | `2f5865598690f7c0a4d5c7fe682f987cb27789e8276b70045951db486fbdaf99` |
| `rules/engineering-principles.md` | `9796372972bda9297e407834e769fde9225ea66e6becbb870e0076bcf13253dd` |
| `rules/git-safety.md` | `71554df87fb9b27b1f3d08d77b2a2c345e0894470e0df7fb21b172591c3ddf26` |
| `rules/quality-gates.md` | `2a638677e11d70c043d7c1e33893b581da9ff6754bec6bb09dd62d90355fe0bc` |

Headless command:

```sh
cd "$PROJ"
env -i HOME="$HOMEISO" PATH="$PATH" \
  OMO_AGENT_DIR="$AGENT" OMO_CODING_AGENT_DIR="$AGENT" OMO_MEMORY_HOME="$MEM" \
  OMO_CAPTURE_CONTEXT="$BASE/context-capture-before.json" \
  "$BIN" --model magpie/auto/gpt-6.2-sol --session-dir "$BASE/sessions" --mode json \
  -p "Reply OK." > "$BASE/model-before.out" 2> "$BASE/model-before.err"
```

Exit code: `0`. Session: `01a25958-f757-788c-a54c-c51d66b10f37`. Model answer: `OK`.

Capture markers:

```json
{
  "projectRulesStart": false,
  "ruleEng001": false,
  "ruleQual001": false,
  "ruleGit001": false
}
systemPromptBytes=33694
contextFiles=['/private/tmp/omo-bundle-rules-fix-20261209T054845Z/project/AGENTS.md']
```

Prompt grep:

```text
ENG-001 0
QUAL-001 0
GIT-001 0
```

Interpretation: the rules extension is functional, but the three bundle rule files do not opt into static injection and declare no glob. The project-rules block is absent.

## 3. Fix

Each of the three rule files received one frontmatter line. The IDs, names, descriptions and bodies were not changed.

```diff
 ---
 id: rules-engineering-principles
 name: Engineering Principles
 description: Delivery, scope and evidence rules for the bundle, each sourced from corrected session lessons.
+alwaysApply: true
 ---
```

The same line was added to `rules/quality-gates.md` and `rules/git-safety.md`.

`rules/README.md` gained a `Native loading` section. It states:

- `alwaysApply: true` injects the rule statically into every composed system prompt.
- `globs` or `paths` or `applyTo` injects the rule dynamically, only after a matching `read`, `edit` or `write`.
- A file in the rules directory with no frontmatter, or with neither `alwaysApply: true` nor a glob, is not injected at all.
- The parser is line based and supports only `description`, `alwaysApply`, `globs`, `paths` and `applyTo`. `alwaysApply` must be the literal boolean `true`.

Post-fix hashes:

| File | SHA-256 |
| --- | --- |
| `rules/README.md` | `5b977802763742d347b4377f96ec89a7294087e4cf1381179a5e8271b1d25f97` |
| `rules/engineering-principles.md` | `c0fa8dbea1611e38ddedfa90a971aa21a0846ad12cc450f3c1a4edaaec93da36` |
| `rules/quality-gates.md` | `72e9532e0cf3200145da63c75ff2cf16b74f5e0ab7b49b4ba1ae9680d3192c88` |
| `rules/git-safety.md` | `8794899d194138b0cc02cd7fd6cbda664655b269f9e218e9d38b2c01dbad3a30` |

The fixed files were copied into the same temp project before the green run.

## 4. Headless verification (green)

```sh
cd "$PROJ"
env -i HOME="$HOMEISO" PATH="$PATH" \
  OMO_AGENT_DIR="$AGENT" OMO_CODING_AGENT_DIR="$AGENT" OMO_MEMORY_HOME="$MEM" \
  OMO_CAPTURE_CONTEXT="$BASE/context-capture-after.json" \
  "$BIN" --model magpie/auto/gpt-6.2-sol --session-dir "$BASE/sessions" --mode json \
  -p "Reply OK." > "$BASE/model-after.out" 2> "$BASE/model-after.err"
```

Exit code: `0`. Session: `01a25959-6f98-7296-92e9-c9103bc3542c`. Model answer: `OK`. Stderr is empty.

Capture markers:

```json
{
  "projectRulesStart": true,
  "ruleEng001": true,
  "ruleQual001": true,
  "ruleGit001": true,
  "agentsSection2Heading": true
}
systemPromptBytes=44167
contextFiles=['/private/tmp/omo-bundle-rules-fix-20261209T054845Z/project/AGENTS.md']
```

Required prompt grep:

```text
ENG-001 1
QUAL-001 2
GIT-001 1
```

All rule IDs in the composed prompt:

```text
ENG-001=1  ENG-002=2  ENG-003=1  ENG-004=2  ENG-005=2  ENG-006=1
QUAL-001=2 QUAL-002=1 QUAL-003=2 QUAL-004=1 QUAL-005=1 QUAL-006=2
GIT-001=1  GIT-002=2  GIT-003=1  GIT-004=1  GIT-005=2  GIT-006=2
```

Counts above 1 come from the source notes at the end of each rule file, which also name the rule ID. Each file body appears once in the prompt.

Injected block boundaries and source lines:

```text
375: <!--senpi:project-rules:1:start-->
378: Instructions from: /private/tmp/omo-bundle-rules-fix-20261209T054845Z/project/.omo/rules/engineering-principles.md
432: Instructions from: /private/tmp/omo-bundle-rules-fix-20261209T054845Z/project/.omo/rules/git-safety.md
486: Instructions from: /private/tmp/omo-bundle-rules-fix-20261209T054845Z/project/.omo/rules/quality-gates.md
540: <!--senpi:project-rules:1:end-->
```

The block is 10,471 bytes. The three rule files total 10,589 bytes before frontmatter removal. The prompt grew by 10,473 bytes (`33694` to `44167`), which is consistent with the three rule bodies replacing their frontmatter with the `Instructions from` headers.

## 5. Native `/rules` command evidence (TUI)

Launch:

```sh
cd "$PROJ"
env -i HOME="$HOMEISO" PATH="$PATH" TERM=xterm-256color \
  OMO_AGENT_DIR="$AGENT" OMO_CODING_AGENT_DIR="$AGENT" OMO_MEMORY_HOME="$MEM" \
  "$BIN" --model magpie/auto/gpt-6.2-sol --session-dir "$BASE/sessions-tui"
```

Then type `/rules paths` in the prompt.

Output, as rendered in the TUI:

```text
/private/tmp/omo-bundle-rules-fix-20261209T054845Z/project/.omo/rules/engineering-principles.md
/private/tmp/omo-bundle-rules-fix-20261209T054845Z/project/.omo/rules/git-safety.md
/private/tmp/omo-bundle-rules-fix-20261209T054845Z/project/.omo/rules/quality-gates.md
/private/tmp/omo-bundle-rules-fix-20261209T054845Z/project/AGENTS.md
```

`/rules status`:

```text
pi-rules: 4 rules from 2 sources
```

Four rules are the three fixed files plus `AGENTS.md`. `rules/README.md` is not among them because it has no `alwaysApply` and no glob.

`/rules show .omo/rules/quality-gates.md` printed the full rule body. The screen capture contained, among others:

```text
- id: QUAL-006
  scope: global
  rule: "The implementer is not the reviewer. Use an independent reviewer. A reviewer that is blocked, quota-limited or silent is pending, not PASS."
```

Before the fix, the historical test recorded `Error: Rule not found: .omo/rules/quality-gates.md`. The same command now resolves and prints the file.

The TUI stream was captured with `expect` to `tui-rules-paths.raw` and cleaned with the ANSI stripper to `tui-rules-paths.clean.txt`. The clean log contains each rule path exactly once.

## 6. Per-rule verdict

| File | ID prefix | `alwaysApply` | `/rules paths` | Required ID in prompt | All IDs in prompt | Verdict |
| --- | --- | --- | --- | --- | --- | --- |
| `rules/engineering-principles.md` | ENG | `true` | yes | ENG-001=1 | 6 of 6 | PASS |
| `rules/quality-gates.md` | QUAL | `true` | yes | QUAL-001=2 | 6 of 6 | PASS |
| `rules/git-safety.md` | GIT | `true` | yes | GIT-001=1 | 6 of 6 | PASS |
| `rules/README.md` | none | absent | no | not applicable | not applicable | Not injected, by design |

## 7. Isolation checks

- The runtime used `HOME=$HOMEISO`, `OMO_AGENT_DIR=$AGENT`, `OMO_CODING_AGENT_DIR=$AGENT`, `OMO_MEMORY_HOME=$MEM` and `--session-dir` under the temp base. All sessions wrote only there.
- Real `~/.omo/omo.jsonc` mtime: `2026-12-09T01:57:05Z`.
- Real `~/.omo/agent/AGENTS.md` mtime: `2026-11-23T12:22:58Z`.
- Real `~/.omo/agent/settings.json` mtime: `2026-12-09T03:20:50Z`.
- Real `~/.omo/agent/models.json` mtime: `2026-12-09T05:37:13Z`.
- The temp base was created at `2026-12-09T05:48:45Z`. All real file mtimes predate the test.
- Real memory repo `~/.omo/memory/agents/livescreen-v3-1117cfae/repo` HEAD is `d42b4b26f08016627a4282e8083fcfa7ee348b04` at `2026-12-08T21:36:02+08:00`. `git status --porcelain` printed 0 lines.
- The test runtime wrote nothing outside the temp base. The only bundle writes are the three rule files, `rules/README.md` and this evidence file.
- The temp agent dir has an empty `auth.json` (`{}`). Its `models.json` uses the dummy string `local-test` for the magpie provider. No real credential was copied or printed.

## 8. Limitations and gaps

- The model calls used the local magpie proxy (`magpie/auto/gpt-6.2-sol`), not the desktop default model profile. The app-bundle binary composed and sent the requests, and a real model answered.
- The TUI evidence is a PTY stream and a rendered screen capture, not a JSONL session. The headless captures and model outputs are the durable artifacts.
- `rules/README.md` is intentionally not injected. It documents the rules and is not itself a rule.
- The test set `defaultProjectTrust: "always"` in the isolated agent dir, matching the historical test. It did not isolate whether rules discovery requires trust.
- Only static injection was tested. No globs were added, and dynamic glob injection was not exercised.
- The three rule IDs and bodies are unchanged. Only the frontmatter opt-in and the README documentation changed.

## 9. Artifacts and cleanup

| Artifact | SHA-256 |
| --- | --- |
| `context-capture-before.json` | `908f4e6092083a940b47a14c87aea00d54616317eb04a6574de56fea1a6a964e` |
| `context-capture-before.json.prompt.txt` | `5555597c1ad3a567c6aa00ac2cfef5873b48cb740277457dc482824ec9235569` |
| `context-capture-after.json` | `05c804e4bb9e3d84742d7c55d70d573afb050f1a41b4565ae2859f700f640ca5` |
| `context-capture-after.json.prompt.txt` | `54ec7732063c1e0312a600dd0352d042fdfdf4e6826f33508e2c20a3ff7ed9c8` |
| `tui-rules-paths.raw` | `dd2ad611eff64881a07385cd90dfc1ad24fec1e584f7e50291d0e25cf534502e` |
| `tui-rules-paths.clean.txt` | `91c40a07fb836445d3b42e9be04e1223eb2bc49f437b6084cfd6de9f84add11a` |
| `tui-rules-status-show.raw` | `713f905cf9cad8aaae3aef726871802cf5845d0b173a0533f9cb5c4279cf4105` |
| `model-before.out` | `f992f86cb7a1f95de6fa9f10d26bae9577aebe129b842bb9e2bf58a80949e53b` |
| `model-after.out` | `d8f0651176fe7d342c3539f384f6a95a2ddca8f55d5472bc5550287496160227` |

The `tui-rules-status-show.raw` capture contains the `/rules status` line. The expect script was stopped while waiting for the `/rules show` output, so the `/rules show` result quoted above comes from the separate manual TUI session screen capture. The `/rules paths` capture in `tui-rules-paths.raw` completed with exit 0.

Cleanup:

```sh
rm -rf /tmp/omo-bundle-rules-fix-20261209T054845Z
```

The temp tree was left in place for inspection.

## 10. Final count note

This record stays bound to the 18 IDs present at `5d10b68`. After the carrier patch, `rules/` holds 24 unique IDs (ENG-001 to ENG-007, QUAL-001 to QUAL-010, GIT-001 to GIT-007). The native load above was not re-run for the six added rules, so the final native load must be re-run at the final packaging SHA and recorded separately.
