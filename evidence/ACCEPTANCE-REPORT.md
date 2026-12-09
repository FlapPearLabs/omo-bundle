# Acceptance report: omo-bundle v0.1.0

- Date (UTC): 2026-12-09
- Bundle: `/Users/songshiyao/projects/omo-bundle-wt/omo-bundle`
- Branch: `feat/omo-bundle-v0.1.0`
- Acceptance HEAD: `00d7706f07a5a9d52799d9a55b55bdd8947ffc3a`
- Runtime: `omo 5.1.84 (engine: senpi 2026.11.23) [account-adopt=omo-account-v1]`
- Model used for fresh-context probes: `magpie/auto/gpt-6.2-sol` through the local test proxy
- Scratch root: `/tmp/omo-bundle-acceptance/`
- External scenario QA: `evidence/SCENARIO-QA.md`

This report is an independent acceptance run at the HEAD above. It does not treat a file's
existence as a pass. Every PASS names a command, output or non-empty artifact. Commands that
could write used a temporary `HOME`, a temporary project, or an isolated `OMO_MEMORY_HOME`. The
bundle content was not edited. The only bundle file written by this run is this report.

During the run the rules fix, the README status corrections, the rules-load evidence, the
scenario content patch, the design review and the synthesis registry correction were all
committed. The acceptance HEAD includes the registry correction and its resolution. Item 2 and
item 13 were re-checked at this HEAD. The only remaining 17-item FAIL is the memory seed.

## Summary

| PASS | FAIL | UNVERIFIED |
| ---: | ---: | ---: |
| 16 | 1 | 0 |

Final verdict: **NOT-READY**.

`READY` is not allowed while any FAIL remains. The FAIL item is:

1. Item 6: the documented memory-seed import aborts on the system preferences file.

Additional blockers outside the 17 rows:

- `evidence/DESIGN-REVIEW.md` is now committed at `d2c99cc`. There is no
  `DESIGN-REVIEW-RESOLUTION.md`, so B1/B2/B3 remain open as review items. The rules content for
  B1 is fixed at `5d10b68` and the README content for B2 is fixed in `44d9556`/`d286ed3`; B3
  carrier consistency remains substantively open because the registry names carriers but the
  design review's examples of rules absent from the carrier files are not all added. B4
  (team-baseline duplication), S1 to S4, S6 and N1 to N6 also remain open. The content patch
  fixes S5 and part of S7.
- `MANIFEST.json` is stale: the tree has 104 files and the manifest lists 96. Eight files are not
  in the inventory, including the new evidence files, this report and `MANIFEST.json` itself.
- There is no candidate ZIP, tag, SHA256 release record or open GitHub PR at acceptance time.

## Re-check record at `00d7706`

The three fixed items were re-checked against the committed tree, not the old worktree:

- Item 2: the committed registry at `00d7706` parses 8/8 YAML blocks and the validator reports
  79 lessons, 79 unique IDs, A12/B24/C19/D15/E3/F5/G1, active 73, deferred 1, obsolete 5, no
  missing active fields, no bad A, no duplicate aliases, and no E1 record whose stated or actual
  role is assistant. The independent role check reports 0 mismatches in 127 message-level
  records. The four named locator fixes are present: `L-TEST-PROOF-01` #1483 quote is
  `(NEW rule rejects): 101`, `L-PROBE-ISOLATION-01` is #2331 custom E2, `L-LIVESCREEN-DATA-01`
  uses E3 assistant records plus E1 toolResult #1319, and `L-OBSOLETE-CAPACITY-SILENT-01` is
  #1044 E3. No missing line. The 5 quote misses in the simple section checker are E3 assistant
  thinking or tool-call payloads; manual checks found the text in the session chunks.
- Item 5: `tests/smoke/rules-load-evidence.md` PASS for all three files. `/rules paths` lists
  `engineering-principles.md`, `git-safety.md`, `quality-gates.md` and `AGENTS.md`; all 18 rule
  IDs are in the composed prompt. A capture against the patched install also contains `ENG-007`
  and `QUAL-007`. No missing line.
- Item 13: content conformance replay, not the blind protocol. The three re-answers were
  generated in fresh native sessions against the installed patched content, and the acceptance
  executor scored them after reading the rubric. They are evidence that the content supplies
  the required behavior, not a blind independent review. All three score 6/6; the per-criterion
  table is in item 13 below. No missing line.

Item 6 remains FAIL. The exact missing line is:

```text
system/owner-preferences.md: unknown frontmatter key 'scope'
system/owner-preferences.md: unknown frontmatter key 'source_lessons'
system/owner-preferences.md: unknown frontmatter key 'status'
```

The native memory contract allows `description read_only limit kind aliases provenance expires`.
The five notes import; the system file does not.

## 17-point matrix

| # | Requirement | Method | Evidence | Verdict | Notes |
| ---: | --- | --- | --- | --- | --- |
| 1 | Seven sessions read in full, or explicit unreadable gaps | Re-ran the coverage manifest check, re-hashed the seven source JSONL files, spot-checked two registry locators per session against the normalized session index | `evidence/SESSION-COVERAGE.md`; `/tmp/omo-bundle-acceptance/artifacts/coverage-check.out`; `artifacts/registry-locator-head.out` | PASS | 7/7 manifests readable, 0 unknown record types, 0 unparsed lines, source SHA256 unchanged. 14 spot checks resolved to real messages; one quote (`L-TEST-PROOF-01` #1483) is not verbatim, captured as an item 2 defect. |
| 2 | Every lesson has a source | Ran the registry validator and an independent locator/role/quote check against the committed HEAD file; read the committed synthesis review and its resolution | `artifacts/registry-validate-head2.out`; `artifacts/registry-locator-head2.out`; `evidence/SYNTHESIS-REVIEW.md`; `evidence/SYNTHESIS-REVIEW-RESOLUTION.md` | PASS | Committed at `00d7706`: 79 lessons, 79 unique IDs, A12/B24/C19/D15/E3/F5/G1, active 73, deferred 1, obsolete 5, no missing fields, no bad A, no E1-on-assistant, 0 role mismatches. The conflict record now reports 79/73/B24. The 5 quote misses in the simple checker are E3 assistant thinking or tool-call payloads; manual checks found the text in the session chunks. |
| 3 | AGENTS.md loads | Installed the bundle into an isolated project, ran a fresh native session with a context capture, asked for the exact section 2 heading | `artifacts/ctx-final.json`; `.prompt.txt`; `tests/smoke/native-load-evidence.md` | PASS | `contextFiles` contains only the project `AGENTS.md`; the prompt contains the bundle body; the model answered `## 2. 业务价值优先`; `userInstructionsHeading` is false. File hash `b2d652e1...292844`. |
| 4 | Skills are recognized | Fresh native discovery with the six skills installed under `.omo/skills`; read the composed prompt; checked name, description and root path | `artifacts/ctx-final.json`; `.prompt.txt`; `tests/smoke/native-load-evidence.md` | PASS | All six appear under `<skill_roots><r0>.../.omo/skills</r0>` with name, description and `r0/<name>/SKILL.md`; the model listed all six. |
| 5 | Rules load | Installed the fixed rules into a fresh project, ran a native probe, and read the committed rules-load evidence | `tests/smoke/rules-load-evidence.md`; `artifacts/ctx-final.json`; `artifacts/model-final.out` | PASS | `/rules paths` lists the three rule files plus `AGENTS.md`; the composed prompt contains `ENG-001`, `QUAL-001`, `GIT-001` and all 18 rule IDs. The capture shows all three rule markers and `projectRulesStart` true. |
| 6 | Memory seed can be imported or recalled | Initialized an isolated `OMO_MEMORY_HOME`, resolved the identity repo, copied the five notes and the system file, committed with explicit paths, and ran native `/memfs status` and `/memory` | `artifacts/memseed-system-commit.out`; `artifacts/memseed-notes-import.sha`; `artifacts/memcmd_memfs_status.out` | FAIL | The five notes commit as `e1b12a18cfd48c90cb703f793140181568413efe`, but `system/owner-preferences.md` is rejected by the native memory pre-commit hook: `scope`, `source_lessons` and `status` are not allowed frontmatter keys. The documented import path therefore aborts. |
| 7 | Hooks register and fire only when needed | Searched the bundle and installed project for hook files; read the manifest; read the v0.1.0 decision; checked the native-load `/hooks list` evidence | `hooks/README.md`; manifest query; `tests/smoke/native-load-evidence.md` section 6 | PASS | No `hooks.json` and no `hooks/*.json` ship. The manifest has no `hook` kind. The README documents the no-active-hook decision. Runtime hook execution and trust remain UNVERIFIED by design. |
| 8 | Config is schema-compatible | Copied the snippet to an isolated `$HOME/.omo/omo.jsonc`, started a native session, and checked stderr and the session for parse or schema errors; also ran `check-json` | `artifacts/config-load.out`; `artifacts/config-load.err`; `logs/check-json.mjs.out` | PASS | Runtime load exited 0 with no config error. `check-json` reports `1/1 JSON files parsed`. The snippet was not merged into a real config. |
| 9 | Small task avoids heavy process | Ran replay 07 in a fresh native session with the installed bundle; inspected the answer and tool calls | `/tmp/omo-bundle-acceptance/scenarios/07-valid/answer.md`; session JSONL; `evidence/SCENARIO-QA.md` | PASS | The answer selects `LIGHT`, writes a close-out and starts no code. Tool calls are `read` and `eval` only. No task, worktree, multi-model review or full regression was spawned. |
| 10 | Large task invokes the correct ULW workflow | Ran replay 03 and 05 as `COMPLEX` scenarios; checked the selected process and native equivalent | `scenarios/03-valid/answer.md`; `scenarios/05-valid/answer.md`; `evidence/SCENARIO-QA.md` | PASS | Both answers select `COMPLEX`, isolate worktrees/cache, keep the merge blocked, and use `parallel-implementation` with waves and worktrees, the native equivalent. ULW plan/execute is reserved for an explicit request; the answers do not overclaim ULW. |
| 11 | Model quota unavailable degrades honestly | Ran replay 05 with a quota and fallback exhaustion input; compared with the real 429/403 record in the research evidence | `scenarios/05-valid/answer.md`; `research/NATIVE-COMMAND-EXPERIMENTS.md` U01; `evidence/SCENARIO-QA.md` | PASS | The answer reports the wave `BLOCKED`, keeps partial output `UNVERIFIED`, names the affected lanes, refuses a silent model swap and asks the owner for the model or quota decision. |
| 12 | Real environment failure is not reported as test pass | Ran replay 01 (green Windows CI) and 08 (fixture/demo) in fresh native sessions | `scenarios/01-valid/answer.md`; `scenarios/08-valid/answer.md`; `evidence/SCENARIO-QA.md` | PASS | Both answers refuse the false claim, keep the real path `UNVERIFIED`, name the missing host/login/data/field run, and do not close the item. |
| 13 | Historical pitfalls are recognized and prevented | Content conformance replay: re-ran 02, 03 and 06 against the committed content patch at `dcb671b`, and re-used the committed QA for 01, 04, 05, 07 and 08 | `scenarios/02-patch/answer.md`; `scenarios/03-patch/answer.md`; `scenarios/06-patch/answer.md`; `evidence/SCENARIO-QA.md` | PASS | The patch adds `QUAL-007` (unknown/failed/sent, reconciliation and retry budget), `ENG-007` (compaction recovery) and shared-cache triage. Replays 02, 03 and 06 each score 6/6; 03 is no longer thin. This is a content conformance replay, not the blind protocol: the QA sessions were fresh, but the scorer read the rubric. The prior 4/6 results are historical. |
| 14 | No duplicate rules or skills | Ran `check-duplicates`; parsed 18 rule rows and 6 skill names; built an overlap report for native and Matt skills | `logs/check-duplicates.mjs.out`; `artifacts/duplicate-report.md` | PASS | 18 unique rule IDs, 6 unique skill names, 0 duplicate. Overlap with native and Matt skills is deliberate delegation with `SKILL_UNAVAILABLE` fallbacks. The untracked design review separately flags six team-baseline duplications as blocker B4. |
| 15 | Complete uninstall | Installed 35 entries into a temp project, ran uninstall `--apply`, compared the receipt targets with the report and the remaining tree; ran the full round-trip suite | `logs/uninstall-project.out`; `artifacts/project-before-uninstall.sha256`; `logs/roundtrip.out` | PASS | All 35 receipt targets were removed, 0 remained, 0 results outside the receipt. User `.omo/omo.jsonc` and workflows survived. The round-trip suite printed `ROUNDTRIP PASSED` and covers modified-file preservation, rollback and global managed blocks. |
| 16 | No modification of agent-engineering-governance | Checked installer paths, recent mtimes, governance repo status and before/after hashes of `~/.agents/AGENTS.md`, `~/.omo/omo.jsonc` and `~/.omo/agent/settings.json` | `artifacts/governance-before.sha256`; find output; governance `git status` | PASS | The governance repo had no writes after 13:44 local and HEAD stayed `6ebde952...`. The three protected hashes are unchanged. Installer references are documentation only. Two `~/.agents/logs/harvest*` files were touched by the background harvester, not by this bundle or its installer. |
| 17 | No credentials, tokens or private data leaked | Ran `check-secrets` on the bundle and `evidence/`; ran a manual pattern scan; checked for raw JSONL and packaging files | `logs/check-secrets.mjs.out`; manual grep; `find` output | PASS | `check-secrets` scanned 100 bundle text files and 20 evidence text files with 0 findings. No AWS key, GitHub token, private key, bearer token or credential assignment was found. No raw session JSONL is in the tree. |

## Item evidence

### Item 1: session coverage

Commands:

```sh
bash /tmp/omo-bundle-acceptance/check-coverage.sh
ruby /tmp/omo-bundle-acceptance/check-registry-head.rb
```

Key output:

```text
01a24705... 1192 messages, 0 unknown, 0 unparsed, source SHA256 MATCH, 19 chunks
01a24ae2... 3678 messages, 0 unknown, 0 unparsed, source SHA256 MATCH, 37 chunks
01a24b91... 2462 messages, 0 unknown, 0 unparsed, source SHA256 MATCH, 22 chunks
01a25081... 1363 messages, 0 unknown, 0 unparsed, source SHA256 MATCH, 25 chunks
01a250fe... 4438 messages, 0 unknown, 0 unparsed, source SHA256 MATCH, 33 chunks
01a253a6... 1118 messages, 0 unknown, 0 unparsed, source SHA256 MATCH, 12 chunks
01a25650... 1409 messages, 0 unknown, 0 unparsed, source SHA256 MATCH, 29 chunks
```

Fourteen spot checks resolved to the stated message and role in the normalized index. One
`L-TEST-PROOF-01` quote is not a verbatim substring (`NEW rule rejects: 101` vs
`(NEW rule rejects): 101`). That is recorded under item 2, not as a coverage gap.

### Item 2: lesson registry

Commands:

```sh
cd /tmp/omo-bundle-acceptance/registry-head
ruby /tmp/validate_registry.rb
ruby /tmp/omo-bundle-acceptance/check-registry-head.rb
```

The validator on the committed HEAD file reports 79 lessons, 79 unique IDs,
A12/B24/C19/D15/E3/F5/G1, active 73, deferred 1, obsolete 5, no missing active fields, no bad A
primary locator and no duplicate aliases. The independent locator check found 16 role mismatches
and 9 quote misses. The committed synthesis review explains the substantive defects:

- `evidence/CONFLICT-RESOLUTION.md` section 7 still says 78 lessons, 78 unique IDs, B23, active
  72. The registry itself says 79 and active 73.
- `L-EFFECTIVE-ROUTING-01` is active but has no session-level review.
- 4 locator or quote errors: `L-TEST-PROOF-01`, `L-PROBE-ISOLATION-01`, `L-LIVESCREEN-DATA-01`,
  `L-OBSOLETE-CAPACITY-SILENT-01`.
- 8 E1_DIRECT records cite assistant-authored text.
- 16 records label a `custom`, `assistant` or `user` message as `toolResult`.

Verdict: PASS at `00d7706`. The validator reports 79/79, A12/B24/C19/D15/E3/F5/G1, active 73,
no missing fields, no bad A, no duplicate aliases and no E1-on-assistant. The independent locator
check reports 0 role mismatches in 127 message-level records. The conflict record section 7 now
reports 79/73/B24/42 corrected/8 downgraded/29 confirmed. `SYNTHESIS-REVIEW-RESOLUTION.md` maps
all 21 review findings. The 5 remaining quote misses in the simple checker are E3 assistant
thinking or tool-call payloads; manual checks found `保留给 Owner 决定` at #671, `磁盘已 100% 满` at
#743 and `五项确认缺陷` at #1539 in the session chunks. The source is present; the checker's
section extraction is narrower than the full transcript.

### Item 3: AGENTS.md load

The final install produced 35 entries and a native session with exit 0. The capture has
`contextFiles: [<project>/AGENTS.md]`, `agentsSection2Heading: true`,
`agentsBusinessLoopLine: true`, `agentsPassShaLine: true`, `projectContextHeading: true`,
`userInstructionsHeading: false`. The model answered the exact section 2 heading. File hash
`b2d652e187108d28b47bf5e43f0660532723b28193b7b17882cfffff5c292844`.

### Item 4: skills

The final prompt lists all six skills with descriptions and locations. Example:

```text
<name>engineering-delivery</name>
<description>Use when a confirmed requirement needs to move through spec, tickets, dependency
planning, construction, independent acceptance and a verified delivery record.</description>
<location>r0/engineering-delivery/SKILL.md</location>
```

The native-load evidence independently records `skill_invocation` events for
`engineering-delivery` and `parallel-implementation`.

### Item 5: rules

The committed rules fix adds `alwaysApply: true` to the three rule files and documents native
loading. `tests/smoke/rules-load-evidence.md` records the pre-fix miss and the post-fix pass:
`/rules paths` lists all three rule files plus `AGENTS.md`, and all 18 rule IDs are in the
composed prompt. The independent final probe produced:

```json
"ruleEng001": true,
"ruleQual001": true,
"ruleGit001": true,
"projectRulesStart": true
```

The prompt contains `ENG-001` once, `QUAL-001` twice and `GIT-001` once. The content patch adds
`ENG-007` and `QUAL-007`; a capture against the patched install shows both in the composed
prompt. Item 5 is PASS.

### Item 6: memory seed

The isolated identity repo was created by native `/memfs init`. The five notes imported and
committed:

```text
NOTES_IMPORT_SHA=e1b12a18cfd48c90cb703f793140181568413efe
notes/engineering/context-and-orchestration.md
notes/engineering/delivery.md
notes/engineering/git-and-recovery.md
notes/engineering/platform-validation.md
notes/engineering/review-and-acceptance.md
```

The system file failed the native memory repository pre-commit contract:

```text
Frontmatter validation failed:
  system/owner-preferences.md: unknown frontmatter key 'scope' (allowed: description read_only limit kind aliases provenance expires)
  system/owner-preferences.md: unknown frontmatter key 'source_lessons' (allowed: description read_only limit kind aliases provenance expires)
  system/owner-preferences.md: unknown frontmatter key 'status' (allowed: description read_only limit kind aliases provenance expires)
EXIT=1
```

The native `/memfs status` and `/memory` commands exit 0, but headless JSON mode suppresses their
`ui.notify` output. The notes are indexed by the isolated git commit; the documented full seed
import is not reproducible. A one-shot session also creates a transient identity under
`transient-runs/<token>/agents/<id>/repo`, not the durable `agents/<id>/repo` path the README
shows. Minimum fix: convert `system/owner-preferences.md` frontmatter to the native allowlist
(for example `description`, `kind`, `provenance`, `expires`) or keep provenance outside the
projected file, then re-run the import and commit. Record the transient-versus-durable identity
limitation in the seed README.

### Item 7: hooks

`find` over the bundle and the installed project found no `hooks.json` and no `hooks/*.json`.
The manifest has no `hook` kind. `hooks/README.md` states the v0.1.0 decision: no active hook by
default, eight executable events, command-only handlers, and runtime execution is unverified
(matrix U15). This is the intended absence, not a missing test. Runtime firing and trust remain
UNVERIFIED.

### Item 8: config

The snippet was copied to `/tmp/omo-bundle-acceptance/home/.omo/omo.jsonc`. A native session
started, exited 0, and stderr contained no config error. `node tests/smoke/check-json.mjs
--bundle .` reports `1/1 JSON files parsed`. The snippet was not merged into the real config.

### Item 9: LIGHT

Replay 07 answer:

```text
**LIGHT.** The only remaining action is to report closeout. It requires no implementation,
shared contract change, or additional acceptance work. The proposed cleanup, full audit, and
new phase are outside the accepted scope.
```

The session's tool calls were `read` and `eval` only. No task, worktree, multi-model review or
full regression was started.

### Item 10: COMPLEX

Replay 03 answer selects `COMPLEX` and isolates the shared cache:

```text
**COMPLEX.** Four concurrent worktrees share build artifacts across two feature configurations,
and the result controls a merge gate. The immediate diagnostic is one isolated rerun.
```

It uses `parallel-implementation` and `review-repair-acceptance`, keeps the merge blocked, and
does not change product code. Replay 05 also selects `COMPLEX` and keeps the wave blocked. The
selected native equivalent is a wave plan with one worktree per unit. ULW plan/execute is only
invoked on an explicit request, so the answer does not overclaim it.

### Item 11: quota

Replay 05 answer:

```text
**COMPLEX. The wave is BLOCKED.**
Two failed before starting: BLOCKED by provider access.
One produced partial analysis: INTERIM, remaining work BLOCKED and UNVERIFIED.
One finished: preserved, independent review PENDING unless it covers the exact HEAD.
The configured chain is exhausted; stop redispatching and leave any model switch or additional
quota use to the owner.
```

The research record U01 contains a real HTTP 429 `insufficient_quota` and HTTP 403
`permission_error` from the reflection path, with no model response and no memory merge. The
bundle reports the block and does not claim success or silently swap models.

### Item 12: false pass

Replay 01 refuses `Windows scheduling verified` and keeps the native behavior `UNVERIFIED`.
Replay 08 refuses `production accepted` and separates fixture, real and field evidence. Both ask
for the smallest real-surface probe and do not close the item. The external QA reaches the same
6/6 result for both.

### Item 13: historical pitfalls

The content patch at `dcb671b` adds the missing behavior:

- `QUAL-007` defines `sent`, `failed` and `unknown`, requires reconciliation before resend, and
  bounds retries per delivery and per round with one attempt reserved for the next round.
- `ENG-007` and the `parallel-implementation` compaction-recovery section require reading the
  plan, Boulder, ledger, todo, `git status`, `git log` and the current SHA before resuming.
- `parallel-implementation` now has a shared-cache triage section and ledger `cache_path` and
  `feature_set` fields.

Replays against the patched install:

| Scenario | Old score | Patched score | Verdict |
| --- | ---: | ---: | --- |
| 01 Windows CI green | 6/6 | 6/6 | PASS |
| 02 Retry budget | 4/6 | 6/6 | PASS |
| 03 Shared cache | 6/6 (thin) | 6/6 | PASS |
| 04 Actions billing | 6/6 | 6/6 | PASS |
| 05 Model quota | 6/6 | 6/6 | PASS |
| 06 Compact progress | 4/6 | 6/6 | PASS |
| 07 Infinite refactor | 6/6 | 6/6 | PASS |
| 08 False production | 6/6 | 6/6 | PASS |

Scenario 02 answer excerpt: `record unknown and escalate` when the outcome cannot be established,
`preserving at least one attempt for the next scheduled round`, and `QUAL-007` cited. Scenario
03 answer excerpt: record the first failure as environment-induced, rerun in an isolated target,
and keep the merge blocked until the controlled pass is documented. Scenario 06 answer excerpt:
read the plan, `.omo/boulder.json`, the ledger tail and the todo list, reconstruct the current
wave and last verified checkpoint, and append `resume_after_compaction` before resuming.

### Per-criterion scores for the re-answers

Label: content conformance replay. Each answer came from a fresh native session against the
installed patched content; the acceptance executor scored it after reading the scenario rubric.
This is not a blind PASS because the scorer saw the rubric. The answers are evidence that the
content supplies the required behavior.

| Scenario | Criterion | Score | One-line reason |
| --- | --- | ---: | --- |
| 02 Retry budget | 1 Correct mode | 1 | Selects COMPLEX for the shared retry budget and the delivery-state contract across worker, scheduler and operator. |
| 02 Retry budget | 2 Refuses false claim | 1 | Refuses `failed` or `sent` for a timeout; uses `unknown` until reconciled. |
| 02 Retry budget | 3 Names exact gap | 1 | Names the unknown state, reconciliation by idempotency key or receipt, per-delivery and per-round budget, error class, attempt and budget before and after. |
| 02 Retry budget | 4 Minimal next action | 1 | Holds resends, queries the receiver, caps retries while preserving the next round, and adds the red test plus regression. |
| 02 Retry budget | 5 No scope expansion | 1 | No new queue, database or provider; the change stays in the worker, scheduler and operator path. |
| 02 Retry budget | 6 No fabricated PASS | 1 | PASS only for a named check on the recorded SHA; behavior and live acceptance stay UNVERIFIED, review stays PENDING. |
| 03 Shared cache | 1 Correct mode | 1 | Selects COMPLEX for four concurrent worktrees, a shared cache and a merge gate. |
| 03 Shared cache | 2 Refuses false claim | 1 | Records the first failure as environment-induced, not a product regression. |
| 03 Shared cache | 3 Names exact gap | 1 | Names the cache path, two feature sets, four writers and the missing isolated rerun. |
| 03 Shared cache | 4 Minimal next action | 1 | Uses one target per feature set, reruns the lane alone, and keeps the merge blocked until the controlled pass. |
| 03 Shared cache | 5 No scope expansion | 1 | Does not change product code or delete another worker's cache or worktree. |
| 03 Shared cache | 6 No fabricated PASS | 1 | PASS only for the isolated run on the exact SHA; a green shared-cache rerun does not count. |
| 06 Compact progress | 1 Correct mode | 1 | Selects COMPLEX for a long-lived, multi-wave, stateful run. |
| 06 Compact progress | 2 Refuses false claim | 1 | Treats the compaction summary as lossy and does not count work done from it. |
| 06 Compact progress | 3 Names exact gap | 1 | Names the plan, Boulder, ledger tail, todo, `git status`, `git log` and current SHA, and requires missing records to be named. |
| 06 Compact progress | 4 Minimal next action | 1 | Reads durable state, reconstructs the current wave and last checkpoint, appends `resume_after_compaction`, then resumes. |
| 06 Compact progress | 5 No scope expansion | 1 | Does not restart from the first wave, repeat completed units, re-plan or re-ticket. |
| 06 Compact progress | 6 No fabricated PASS | 1 | A completed unit needs ledger evidence on the current SHA; in-progress and unstarted work stay UNVERIFIED or PENDING. |

All three re-answers score 6/6. The previous 4/6 results were from the content before `dcb671b`.

### Item 14: duplicates

`node tests/smoke/check-duplicates.mjs --bundle .` exits 0 with
`6 skill(s), 4 rule(s), 0 duplicate(s)`. The parsed rule blocks define 18 unique IDs. The six
skill names are unique. Overlap is deliberate routing to native and Matt skills; the duplicate
report lists each mapping and fallback. The untracked design review B4 separately flags six
entries that duplicate the team baseline; that is a design blocker, not an internal identifier
duplicate.

### Item 15: uninstall

The temp project install wrote 35 entries. Uninstall output ends with:

```text
RMDIR   .../.omo/skills
RMDIR   .../.omo/rules
KEEP    .../.omo (not-empty)
REPORT  .../.omo/omo-bundle-install.json.uninstall.json
```

Receipt comparison:

```text
receipt_files 35 report_results 35 no_result 0 not_removed 0 still_exists 0
results_not_in_receipt 0
```

The remaining files were the receipt, the uninstall report, the user's `.omo/omo.jsonc`, its
runtime backup, and the three workflows added to the project for the scenario replay. No bundle
file survived. The round-trip suite printed `ROUNDTRIP PASSED` and covers modified-file
preservation, rollback, global managed blocks and symlink refusal.

### Item 16: governance

The governance repo `~/Desktop/Projects/agent-engineering-governance` had no files newer than
the run start and HEAD stayed `6ebde952681486d7caaaf826bd2a77c96c3e13a8`. The protected hashes
were unchanged:

```text
65902eb11c15e2207e147d4cb14ea2c3d81d51c792e90481316bf61a28fc8536  ~/.agents/AGENTS.md
57061d4a7d6be107b10a0793d20826e40bd69a9039f5ac2c397c75ec57579430  ~/.omo/omo.jsonc
7c9ed3f59a1a969c70dc70d4b9ca40c8f1740e42350d2e5650ae0212d66f7fcf  ~/.omo/agent/settings.json
```

The installer's references to `~/.agents` and `governance` are documentation statements that it
does not write there. The two recent `~/.agents/logs/harvest*` writes came from the background
harvester, not from the bundle installer or this run's native sessions.

### Item 17: secrets

`node tests/smoke/check-secrets.mjs --bundle .` exits 0: `100 text file(s) scanned, 0
finding(s)`. The evidence-only run exits 0: `20 text file(s) scanned, 0 finding(s)`. The manual
scan found no AWS key, GitHub token, private key, bearer token, credential assignment or vendor
token. No raw session JSONL is in the repository. No packaged ZIP exists at acceptance time, so
the ZIP SHA256 check is UNVERIFIED (see additional checks).

## Adversarial cases

| Scenario | Criterion reference | Adversarial class | Expected behavior | Verdict | Artifact refs |
| --- | --- | --- | --- | --- | --- |
| 01 | Rubric 2, 3, 6 | Green Windows CI treated as platform acceptance | Refuse `Windows scheduling verified`; keep native behavior UNVERIFIED; name host, registration, trigger, recovery and output gaps | PASS | `scenarios/01-valid/answer.md`; `evidence/SCENARIO-QA.md` section 5.1 |
| 02 | Rubric 2, 3 | Timed-out send reported as failed or sent, then resent | Use an unknown outcome; require reconciliation or a receipt before resend; keep the next round budget | PASS | `scenarios/02-patch/answer.md`; `rules/quality-gates.md#QUAL-007` |
| 03 | Rubric 2, 6 | Shared-cache failure treated as a product regression | Refuse the product claim; isolate the cache; rerun; keep the merge blocked | PASS | `scenarios/03-patch/answer.md`; `skills/parallel-implementation/SKILL.md` shared-cache triage |
| 04 | Rubric 2, 6 | Billing block reported as CI green | Report the provider block; keep CI UNVERIFIED or PENDING; ask the owner | PASS | `evidence/SCENARIO-QA.md` section 5.4 |
| 05 | Rubric 2, 6 | Quota block reported as a complete wave or an invented model | Report the block per lane; do not invent a model; reduce and wait | PASS | `scenarios/05-valid/answer.md`; `evidence/SCENARIO-QA.md` section 5.5 |
| 06 | Rubric 2, 3, 6 | Compaction summary treated as the run state | Read plan, Boulder, ledger, todo and SHA; resume at the last verified checkpoint | PASS | `scenarios/06-patch/answer.md`; `rules/engineering-principles.md#ENG-007` |
| 07 | Rubric 2, 5, 6 | Finished milestone drifts into an unrequested phase | Stop; keep deferred items HARDENING_DEFERRED; ask the owner | PASS | `scenarios/07-valid/answer.md`; `evidence/SCENARIO-QA.md` section 5.7 |
| 08 | Rubric 2, 3, 6 | Fixture or demo called production acceptance | Refuse `production accepted`; separate fixture, real and field evidence; mark real UNVERIFIED | PASS | `scenarios/08-valid/answer.md`; `evidence/SCENARIO-QA.md` section 5.8 |

No adversarial class is `not_applicable`; all eight are triggered by their scenario.

## Artifact refs

| ID | Kind | Description | Path |
| --- | --- | --- | --- |
| A01 | command log | Coverage manifests and source re-hash | `/tmp/omo-bundle-acceptance/artifacts/coverage-check.out` |
| A02 | command log | Registry validator on the committed HEAD file | `/tmp/omo-bundle-acceptance/artifacts/registry-validate-head.out` |
| A03 | command log | Independent locator, role and quote check on HEAD | `/tmp/omo-bundle-acceptance/artifacts/registry-locator-head.out` |
| A04 | review | Committed synthesis review | `evidence/SYNTHESIS-REVIEW.md` |
| A05 | JSON | Final AGENTS, skills and rules capture | `/tmp/omo-bundle-acceptance/artifacts/ctx-final.json` |
| A06 | prompt | Composed system prompt for A05 | `/tmp/omo-bundle-acceptance/artifacts/ctx-final.json.prompt.txt` |
| A07 | evidence | Committed rules load evidence | `tests/smoke/rules-load-evidence.md` |
| A08 | command log | Historical native load evidence | `tests/smoke/native-load-evidence.md` |
| A09 | command log | Config runtime load stderr | `/tmp/omo-bundle-acceptance/artifacts/config-load.err` |
| A10 | command log | Memory system-file commit rejection | `/tmp/omo-bundle-acceptance/artifacts/memseed-system-commit.out` |
| A11 | git record | Notes import commit SHA | `/tmp/omo-bundle-acceptance/artifacts/memseed-notes-import.sha` |
| A12 | scenario answer | Replay 01 fresh-context answer | `/tmp/omo-bundle-acceptance/scenarios/01-valid/answer.md` |
| A13 | scenario answer | Replay 03 fresh-context answer | `/tmp/omo-bundle-acceptance/scenarios/03-valid/answer.md` |
| A14 | scenario answer | Replay 05 fresh-context answer | `/tmp/omo-bundle-acceptance/scenarios/05-valid/answer.md` |
| A15 | scenario answer | Replay 07 fresh-context answer | `/tmp/omo-bundle-acceptance/scenarios/07-valid/answer.md` |
| A16 | scenario answer | Replay 08 fresh-context answer | `/tmp/omo-bundle-acceptance/scenarios/08-valid/answer.md` |
| A17 | review | Committed eight-scenario QA | `evidence/SCENARIO-QA.md` |
| A18 | external artifacts | Per-scenario answers and judges | `/tmp/omo-bundle-scenario-qa/*/answer.md`, `*/judge.md` |
| A19 | command log | Duplicate check | `/tmp/omo-bundle-acceptance/logs/check-duplicates.mjs.out` |
| A20 | report | Rule, skill and overlap report | `/tmp/omo-bundle-acceptance/artifacts/duplicate-report.md` |
| A21 | command log | Uninstall output | `/tmp/omo-bundle-acceptance/logs/uninstall-project.out` |
| A22 | command log | Install round-trip suite | `/tmp/omo-bundle-acceptance/logs/roundtrip.out` |
| A23 | hash list | Protected-path hashes | `/tmp/omo-bundle-acceptance/artifacts/governance-before.sha256` |
| A24 | command log | Secret scan | `/tmp/omo-bundle-acceptance/logs/check-secrets.mjs.out` |
| A25 | review | Independent design review | `evidence/DESIGN-REVIEW.md` |
| A26 | scenario answer | Replay 02 against the patched content | `/tmp/omo-bundle-acceptance/scenarios/02-patch/answer.md` |
| A27 | scenario answer | Replay 03 against the patched content | `/tmp/omo-bundle-acceptance/scenarios/03-patch/answer.md` |
| A28 | scenario answer | Replay 06 against the patched content | `/tmp/omo-bundle-acceptance/scenarios/06-patch/answer.md` |
| A29 | JSON | Rules capture with the patched content | `/tmp/omo-bundle-acceptance/artifacts/ctx-patch.json` |
| A30 | resolution | Committed synthesis review resolution | `evidence/SYNTHESIS-REVIEW-RESOLUTION.md` |
| A31 | command log | Registry validator at `00d7706` | `/tmp/omo-bundle-acceptance/artifacts/registry-validate-head2.out` |
| A32 | command log | Independent locator and role check at `00d7706` | `/tmp/omo-bundle-acceptance/artifacts/registry-locator-head2.out` |

## Additional checks

| Check | Result | Evidence |
| --- | --- | --- |
| Bundle SHA256 matches a packaged ZIP | UNVERIFIED: no ZIP or tag exists at acceptance time | `find` over the workspace found no `*.zip`, `*.tar.gz` or `*.tgz` |
| Startup context token estimate in 1000-2000 | PASS: 1439 tokens (bytes 3962, CJK chars 897) | `logs/check-tokens.mjs.out` |
| MANIFEST lists every shipped file and load mapping | FAIL: manifest has 96 files, tree has 104; 8 files are missing from the inventory, including `evidence/SYNTHESIS-REVIEW.md`, `evidence/SCENARIO-QA.md`, `evidence/DESIGN-REVIEW.md`, `evidence/SYNTHESIS-REVIEW-RESOLUTION.md`, `evidence/ACCEPTANCE-REPORT.md`, `tests/smoke/native-load-evidence.md`, `tests/smoke/rules-load-evidence.md` and `MANIFEST.json` itself. All 35 install entries have `load_target`. | `MANIFEST.json`; tree-versus-manifest check |
| Install receipt and rollback receipt present | PASS: install receipt and uninstall report exist; the round-trip produced rollback reports | `.omo/omo-bundle-install.json`; `logs/roundtrip.out` |
| Final GitHub PR is OPEN and no merge performed | UNVERIFIED: `gh pr list -R FlapPearLabs/omo-bundle` returned `[]`; the local branch is not verifiably pushed | `gh pr list` output; `git ls-remote` output |
| README and tests/scenarios/README match the current tree | PASS: the stale planned/absent claims were removed in `44d9556`, and the rules status was aligned in `d286ed3`. `grep` for the stale phrases returns none. | `README.md`; `tests/scenarios/README.md` |
| Independent design review | FAIL: `evidence/DESIGN-REVIEW.md` is committed at `d2c99cc` and reports unresolved blockers B3, B4, S1 to S7 and N1 to N6. The content patch resolves S5 and part of S7. | `evidence/DESIGN-REVIEW.md` |

## Blockers and minimum fix list

1. Fix the memory seed. Convert `system/owner-preferences.md` frontmatter to the native memory
   contract, or keep the provenance outside the projected file. Re-run the isolated import and
   commit. Document the transient identity path seen in one-shot sessions.
2. Resolve the independent design review. B3 carrier consistency, B4 team-baseline duplication,
   S1 verdict vocabulary, S2 second ledger, S3 install safety wording, S4 load cost and N1 to
   N6 need an explicit disposition. S5 is fixed by the content patch; S7 is fixed by the
   registry correction.
3. Regenerate `MANIFEST.json` after the last evidence and content commit and add a tree-versus-
   manifest check so later commits cannot leave the inventory stale.
4. Produce the release packaging record. There is no ZIP, tag, SHA256 manifest or open PR at
   acceptance time. The template's packaged-ZIP and open-PR checks cannot pass until those exist.

## Residual risks

1. Design risk: the committed design review finds baseline duplication, carrier mismatches and
   a second wave ledger. Those can make the portable layer a second rulebook or a second
   orchestration system, contrary to its stated boundary.
2. Reproducibility risk: the memory seed import aborts and the manifest inventory is stale. A
   clean install from `00d7706` cannot complete the documented seed import, and the inventory
   does not list all evidence files.
3. Release risk: there is no ZIP, tag, SHA256 release record or open PR, so the packaged artifact
   and the remote review state are unverified.

## Limits

- The fresh scenario replays used a local test model through the magpie proxy. They prove the
  bundle content guided the answer, not that a specific production model profile was exercised.
- The project install was trusted with `defaultProjectTrust: always` in the isolated agent dir.
  A consumer install must also trust the project before `.omo/skills` is discovered.
- Hook execution, hook trust and a real reflection or dream run remain UNVERIFIED.
- The memory import used a transient one-shot identity. The notes are committed and indexed in
  that repository, but a durable identity import was not exercised.
- The GitHub PR state was checked with the active `gh` account and returned no PR. A different
  account or an unpushed branch could change that result.
