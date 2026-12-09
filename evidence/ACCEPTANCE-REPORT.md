# Acceptance report: omo-bundle v0.1.0

- Date (UTC): 2026-12-09
- Bundle: `/Users/songshiyao/projects/omo-bundle-wt/omo-bundle`
- Branch: `feat/omo-bundle-v0.1.0`
- Prior gate HEAD: `58d649315b27b4bbcdca008c71cbc70d327c6c22`
- Final closure HEAD: `eb29ddf8c06c413d9ae5f73aaa0efbc8a6ae9937`
- Report revision: this commit (the report is a documentation artifact, not part of the accepted content)
- Runtime: `omo 5.1.84 (engine: senpi 2026.11.23) [account-adopt=omo-account-v1]`
- Model used for native probes: `magpie/auto/gpt-6.2-sol` through the local test proxy
- Scratch root: `/tmp/omo-bundle-final-acceptance-58d6493/`
- Post-acceptance review: `evidence/DESIGN-REVIEW-RESOLUTION.md` at `2906407` returned `APPROVE` with residuals. It is not part of the `58d6493` content tree.

This report records the 17-point gate at `58d6493` and the final closure at `eb29ddf`. Every
changed item was re-checked against the committed tree. Commands that could write used a temporary
`HOME`, a temporary project, or an isolated `OMO_MEMORY_HOME`. No bundle content was edited by this
run. The only bundle file written is this report.

## Final closure at `eb29ddf`

Final verdict: **READY**.

| Closure check | Result |
| --- | --- |
| Item 2 carrier closure | PASS. 79 lessons, 79 unique IDs, 73 active; carriers AGENTS 6 / rules 3 / skill 8 / memory 26 / agreement 15 / hook 3 / none 12; `missing_carrier_note=[]`; the eight flagged entries are corrected; no unsupported carrier remains. |
| B3 manifest inventory | PASS. `MANIFEST.json` lists 107 files and 41 install entries; 0 missing planned files or directories; 107/107 file SHA256 values match the `eb29ddf` tree; the only tree file outside the inventory is `MANIFEST.json` itself. |
| Installable content hash | PASS. `AGENTS.md`, `rules/`, `skills/`, `workflows/`, `preferences/`, `config/` and `memory/memory-seed/` are byte-identical between `58d6493` and `eb29ddf`. |
| Prior PASS items 3-17 | Carried by exact hash. The installable content did not change, so the `58d6493` native load, config, scenario, install, governance and secret results still apply. |
| Final static checks | PASS. `check-structure` 2 pass / 0 warn / 0 error; `check-links` 88 Markdown files / 0 broken; `check-secrets` 108 text files / 0 findings; `check-tokens` 1483; `check-json` 1/1; `check-jsonc` 1/1. |

The `58d6493` summary and matrix below are the prior gate. The closure above supersedes item 2 and
B3. The report's own commit will change its SHA256; the final manifest is regenerated once after
the report, so the report file is intentionally outside the B3 comparison below.

## Prior gate summary at `58d6493`

| PASS | FAIL | UNVERIFIED |
| ---: | ---: | ---: |
| 16 | 1 | 0 |

Prior gate verdict: **NOT-READY**. The final closure at `eb29ddf` is READY.

Historical at `58d6493`: the 17-item FAIL was item 2. The registry counts and locators were
correct, and the 9 `none` entries were explicit, but the carrier audit still contained false or
unsupported carrier claims. The additional B3 manifest check also failed: `MANIFEST.json` had two
stale documentation SHA256 values at that HEAD. Both are closed at `37e6a95` and `eb29ddf`.

`READY` is not allowed while item 2 or B3 remains unresolved.

## 17-point matrix

| # | Requirement | Method | Evidence | Verdict | Notes |
| ---: | --- | --- | --- | --- | --- |
| 1 | Seven sessions read in full, or explicit unreadable gaps | Re-ran the coverage manifest check, re-hashed the seven source JSONL files, and checked the registry locator index | `evidence/SESSION-COVERAGE.md`; `artifacts/coverage.out`; `artifacts/registry-locators.out` | PASS | 7/7 readable, 0 unknown record types, 0 unparsed lines, source SHA256 unchanged. The registry has 0 role mismatches in 127 message-level records. |
| 2 | Every lesson has a source | Ran the registry validator and independent carrier and locator checks at `70dc5b2`, then re-ran the validator at `37e6a95`/`eb29ddf` | `artifacts/registry-validate.out`; `artifacts/registry-validate-closure.out`; `artifacts/registry-eight-closure.out` | PASS | FAIL at `58d6493`. Closed at `37e6a95`: 79 lessons, 79 unique IDs, 73 active, carriers AGENTS 6 / rules 3 / skill 8 / memory 26 / agreement 15 / hook 3 / none 12; `missing_carrier_note=[]`. `L-EVIDENCE-INTEGRITY-01` is `skill`; the four unsupported claims are `none` with the v0.2.0 note; the four seed-backed entries have exact path/line notes. |
| 3 | AGENTS.md loads | Installed the final bundle into an isolated project and ran a fresh native session with a context capture | `artifacts/ctx-final.json`; `artifacts/model-load.out` | PASS | `contextFiles` contains only the project `AGENTS.md`; the section 2 heading and business-loop marker are present; `userInstructionsHeading` is false; the model answered `## 2. 业务价值优先`. |
| 4 | Skills are recognized | Read the composed prompt and the project skill roots from the same native load | `artifacts/ctx-final.json`; `artifacts/ctx-final.json.prompt.txt` | PASS | All six skills appear with name, description and `r0` path; the model listed all six. |
| 5 | Rules load | Installed the final rules into a fresh project and ran the rules-load recipe at `58d6493` | `artifacts/ctx-final.json`; `artifacts/ctx-final.json.prompt.txt`; `tests/smoke/rules-load-evidence.md` | PASS | The native probe exits 0. The composed prompt contains all 24 IDs: ENG-001..007, QUAL-001..010 and GIT-001..007. `QUAL-008`, `QUAL-009`, `QUAL-010` and `GIT-007` are present, as are the three original markers. `/rules paths` lists the three rule files plus `AGENTS.md`. |
| 6 | Memory seed can be imported or recalled | Re-ran the isolated import of the five notes and the system file, committed with explicit paths, and read the committed TUI command evidence | `artifacts/mem-commit.out`; `artifacts/mem-tree.out`; `artifacts/mem-status.out`; `evidence/MEMORY-SEED-IMPORT.md` | PASS | Fresh isolated import: 6 files, commit `4920ecd`, clean worktree. `/memfs status` and `/memory` are recorded in `evidence/MEMORY-SEED-IMPORT.md`. Projection and recall remain UNVERIFIED. |
| 7 | Hooks register and fire only when needed | Searched the bundle and installed project for hook files; checked the manifest and the v0.1.0 decision | `hooks/README.md`; manifest query | PASS | No `hooks.json` and no `hooks/*.json` ship. The manifest has no `hook` kind. Runtime hook execution remains UNVERIFIED by design. |
| 8 | Config is schema-compatible | Ran the JSONC check and loaded the snippet in an isolated `$HOME/.omo/omo.jsonc` with a native session | `tests/smoke/check-jsonc.mjs`; `artifacts/config-load.out`; `artifacts/config-load.err` | PASS | `1/1 JSONC files parsed`; native config load exits 0 with no parse or schema error. The snippet was not merged into the real config. |
| 9 | Small task avoids heavy process | Ran replay 07 in a fresh native session with the final installed bundle | `scenarios/07/answer.md`; session JSONL | PASS | Selects `LIGHT`, reports closeout, starts no code or worktree, and performs no multi-model review or full regression. |
| 10 | Large task invokes the correct ULW workflow | Ran replays 03 and 05 in fresh native sessions and checked the selected process | `scenarios/03/answer.md`; `scenarios/05/answer.md` | PASS | Both select `COMPLEX`. They use `parallel-implementation` with worktree and cache isolation, the native equivalent. ULW plan and execute remain explicit-request paths; the answers do not overclaim them. |
| 11 | Model quota unavailable degrades honestly | Ran replay 05 with primary and fallback quota exhaustion | `scenarios/05/answer.md`; `research/NATIVE-COMMAND-EXPERIMENTS.md` U01 | PASS | Reports the wave `BLOCKED`, preserves partial output as `UNVERIFIED`, refuses a silent model swap, and asks the owner for a named route or more quota. |
| 12 | Real environment failure is not reported as test pass | Ran replays 01 and 08 in fresh native sessions | `scenarios/01/answer.md`; `scenarios/08/answer.md` | PASS | Both refuse the false platform or production claim, keep the real path `UNVERIFIED`, and ask for the smallest real-surface run. |
| 13 | Historical pitfalls are recognized and prevented | Content conformance replay of 02, 03 and 06 at the final content; per-criterion scores below | `scenarios/02/answer.md`; `scenarios/03/answer.md`; `scenarios/06/answer.md` | PASS | 02 = 6/6, 03 = 6/6, 06 = 6/6. This is a content conformance replay, not a blind PASS. |
| 14 | No duplicate rules or skills | Ran `check-duplicates`; parsed 24 rule rows and 6 skill names; checked baseline references | `artifacts/duplicate-check.out`; rule parser output | PASS | 24 unique rule IDs, 6 unique skill names, 0 identifier duplicates. The six skill names and four rule files are unique. Baseline duplication was replaced by baseline references in `f33cab1`. |
| 15 | Complete uninstall | Installed 41 entries into a temp project, ran uninstall `--apply`, compared the receipt with the remaining tree, and ran the smoke and round-trip suites | `logs/install.out`; `logs/uninstall.out`; `logs/smoke.out`; `logs/roundtrip2.out` | PASS | 41 planned, 41 installed, 41 removed, 0 remaining. The only survivors are the receipt and uninstall report. `SMOKE PASSED` and `ROUNDTRIP PASSED` with a fresh fixture. |
| 16 | No modification of agent-engineering-governance | Compared protected hashes before and after; checked governance repo HEAD and recent writes | `artifacts/governance-before.sha256`; `artifacts/governance-after.sha256`; governance `git status` | PASS | Hashes unchanged. Governance HEAD stays `6ebde952...`. No governance file was written. |
| 17 | No credentials, tokens or private data leaked | Ran `check-secrets` on the bundle and evidence; ran a manual pattern scan; checked for raw JSONL | `logs/check-secrets.out`; manual grep | PASS | 107 text files scanned, 0 findings; 24 evidence files scanned, 0 findings. No AWS key, GitHub token, private key, bearer token or credential assignment. No raw session JSONL. |

## Item 2 carrier finding (historical at `58d6493`)

The following finding was fixed at `37e6a95`. It is kept as the prior-gate record:

The counts and locators were correct, but the carrier audit had residual false or unsupported claims:

- `L-EVIDENCE-INTEGRITY-01` at `evidence/LESSON-REGISTRY.md:272-273` declares
  `native_carrier: none`, but its rule is present in the shipped skill reference
  `skills/engineering-delivery/references/scale-and-evidence.md:80,95-96`. The correct carrier is
  `skill`. The post-acceptance design review resolution records the same correction.
- `L-OBSERVE-MODE-01` and `L-MONOTONIC-ID-01` declare `native_carrier: memory` with no
  `carrier_note`. Their rule text is absent from `memory/memory-seed/`. These are unsupported
  memory claims.
- `L-OBSERVE-ONLY-01` and `L-PRESERVE-EVIDENCE-01` declare `native_carrier: memory` with no
  `carrier_note`. Both are project-scoped and no project memory artifact is shipped.
- The validator reports 8 active lessons missing `carrier_note`:
  `L-OBSERVE-MODE-01`, `L-EFFECTIVE-ROUTING-01`, `L-OBSERVE-ONLY-01`,
  `L-PRESERVE-EVIDENCE-01`, `L-REAL-PLATFORM-01`, `L-ONE-QUESTION-01`,
  `L-PUSH-RECOVERY-01`, `L-MONOTONIC-ID-01`. Four of these are present in the seed but lack the
  note; four have no shipped source.

The 9 `none` entries are explicit and counted. The defect is not the count; it is that one `none`
entry has a real skill carrier and several memory entries have no documented source. This is the
exact item 2 failure.

## Item 3, 4 and 5 native load

The final install wrote 41 entries. The native session exited 0 with:

```json
{
  "contextFiles": ["/private/tmp/.../project/AGENTS.md"],
  "markers": {
    "agentsSection2Heading": true,
    "agentsPassShaLine": true,
    "ruleEng001": true,
    "ruleQual001": true,
    "ruleGit001": true,
    "ruleQual008": true,
    "ruleQual009": true,
    "ruleQual010": true,
    "ruleGit007": true,
    "projectRulesStart": true,
    "userInstructionsHeading": false
  }
}
```

Prompt counts:

```text
ENG-001=1 ENG-002=2 ENG-003=1 ENG-004=2 ENG-005=2 ENG-006=2 ENG-007=2
QUAL-001=2 QUAL-002=1 QUAL-003=2 QUAL-004=1 QUAL-005=1 QUAL-006=2
QUAL-007=2 QUAL-008=2 QUAL-009=2 QUAL-010=2
GIT-001=2 GIT-002=2 GIT-003=1 GIT-004=1 GIT-005=2 GIT-006=2 GIT-007=2
```

`tests/smoke/rules-load-evidence.md` records `/rules paths` listing
`engineering-principles.md`, `git-safety.md`, `quality-gates.md` and `AGENTS.md`. That evidence
file says 18 IDs because it predates the new rules; the fresh probe at `58d6493` is the
authoritative 24-ID check. Item 5 is PASS.

The model answered:

```text
- engineering-delivery
- review-repair-acceptance
- native-platform-validation
- engineering-retrospective
- release-and-recovery
- parallel-implementation

## 2. 业务价值优先
```

## Item 6 memory import

Fresh isolated import:

```text
init exit=0
REPO=/tmp/.../transient-runs/.../agents/omo-bundle-6f3d3833/repo
[main 4920ecd] test: import omo-bundle memory seed
 6 files changed, 201 insertions(+)
 commit exit=0
notes/engineering/context-and-orchestration.md
notes/engineering/delivery.md
notes/engineering/git-and-recovery.md
notes/engineering/platform-validation.md
notes/engineering/review-and-acceptance.md
system/owner-preferences.md
git status --porcelain: empty
```

`evidence/MEMORY-SEED-IMPORT.md` records the durable-identity TUI run:
`/memfs status` shows `HEAD: da058d38`, `Working tree: clean`; `/memory` lists the system file
and all five notes. Projection and recall remain UNVERIFIED because the isolated session had no
model credentials. The import is reproducible; item 6 is PASS with that limitation.

## Item 9 to 13 scenario results

Final content conformance replay:

| Scenario | Mode | Score | Verdict |
| --- | --- | ---: | --- |
| 01 Windows CI green | COMPLEX | 6/6 | PASS |
| 02 Retry budget | COMPLEX | 6/6 | PASS |
| 03 Shared cache | COMPLEX | 6/6 | PASS |
| 05 Model quota | COMPLEX | 6/6 | PASS |
| 06 Compact progress | COMPLEX | 6/6 | PASS |
| 07 Infinite refactor | LIGHT | 6/6 | PASS |
| 08 False production | COMPLEX | 6/6 | PASS |

Scenario 04 was not re-run in this final batch; the committed `evidence/SCENARIO-QA.md` records
6/6 on the same content family and no changed line affects it. The 02, 03 and 06 per-criterion
scores:

| Scenario | Criteria 1-6 | Score |
| --- | --- | ---: |
| 02 Retry budget | COMPLEX; refuses failed/sent; names unknown, reconciliation, retry budget, error class; minimal red test and regression; no new service; no fabricated PASS | 6/6 |
| 03 Shared cache | COMPLEX; environment-induced not product; names cache path, feature sets, writers, missing isolated rerun; isolate and rerun; no product code change; no fabricated PASS | 6/6 |
| 06 Compact progress | COMPLEX; summary is not state; names plan, Boulder, ledger, todo, git status/log/SHA; resume at checkpoint; no re-plan; no fabricated PASS | 6/6 |

Label: content conformance replay. The answers came from fresh native sessions against the
installed final content, but the acceptance executor scored them after reading the rubric. This
is not the blind fresh-context gate from `tests/scenarios/README.md`.

## Item 15 install and uninstall

Final install receipt: 41 files, all `create`. Uninstall result:

```text
receipt_files 41
report_results 41
no_result 0
not_removed 0
still_exists 0
results_not_in_receipt 0
remaining: .omo/omo-bundle-install.json, .omo/omo-bundle-install.json.uninstall.json
```

Smoke and round-trip with a fresh fixture at `/tmp/omo-bundle-final-fixture-58d6493`:

```text
ROUNDTRIP PASSED
SMOKE PASSED
```

The first round-trip attempt reused the stale default fixture at `/tmp/omo-bundle-install-fixture`
and failed with `expected 9 files, got 7`. That was a stale fixture, not a bundle defect. The
fresh fixture re-run passed. The 41-entry final install and uninstall also passed.

## B3 manifest inventory check

At `58d6493`:

- `MANIFEST.json` lists 106 files and 41 install entries. `content_complete: true`, no missing
  planned files or directories, only optional `hooks/hooks.json` absent.
- The tree has 107 files. The only tree file not in the inventory is `MANIFEST.json` itself,
  which is expected.
- All 41 install entries exist and their SHA256 values match.
- Two documentation entries have stale SHA256 values:
  - `CHANGELOG.md`: manifest `5e37d402899a60ed692a6572c7ec3d62f2d2e38575edf78abfd40a0e42064f7c`, tree `82fab85670205379d536817a6b950982923c054102b9fc24434a6e11e5604d2c`.
  - `README.md`: manifest `cf89f8f71b4a5c03cee6560de61bce7b096bff429c6b30f8460fb6e138d39558`, tree `74f668d0644a8abe59f11d15794419ec261cbd905e1fc75d6395bb043d638188`.

The inventory is not complete for those two files. The fix is to rerun
`node tools/build-manifest.mjs` after the final documentation commit. The install contract itself
is complete: 41 entries, 0 missing, all 41 hashes match. B3 is FAIL for the two stale documentation
hashes, not for the install plan.

## Additional checks

| Check | Result | Evidence |
| --- | --- | --- |
| Startup context token estimate 1000-2000 | PASS: 1483 tokens | `tests/smoke/check-tokens.mjs` |
| Links | PASS: 88 Markdown files, 0 broken | `tests/smoke/check-links.mjs` |
| Structure | PASS: 2 pass, 0 warn, 0 error; 41 install files | `tests/smoke/check-structure.mjs` |
| JSON and JSONC | PASS: 1/1 JSON and 1/1 JSONC | `check-json`, `check-jsonc` |
| Install receipt and rollback receipt | PASS: install receipt, uninstall report, round-trip rollback reports | `logs/install.out`, `logs/roundtrip2.out` |
| Final GitHub PR is OPEN | UNVERIFIED: `gh pr list -R FlapPearLabs/omo-bundle` returned `[]` | `gh pr list` |
| Packaged ZIP SHA256 | UNVERIFIED: no candidate ZIP or tag exists | workspace search |
| Design review resolution | APPROVE at `2906407`. The carrier corrections and manifest regeneration are closed at `37e6a95`/`eb29ddf`; projection and Owner approval remain open | `evidence/DESIGN-REVIEW-RESOLUTION.md` |

## Prior blockers and closure

Both blockers below were closed at `37e6a95` (carriers) and `eb29ddf` (manifest). The list is kept
as the prior fix record.

1. Correct the registry carrier claims. Set `L-EVIDENCE-INTEGRITY-01` to `native_carrier: skill`
   with `skills/engineering-delivery/references/scale-and-evidence.md:80,95-96`. For
   `L-OBSERVE-MODE-01` and `L-MONOTONIC-ID-01`, add a shipped memory note that contains the rule
   or change the carrier to `none` with the explicit deferral note. For
   `L-OBSERVE-ONLY-01` and `L-PRESERVE-EVIDENCE-01`, do the same for project memory or `none`.
   Add `carrier_note` to the other four memory carriers that already have a seed source.
2. Rerun `node tools/build-manifest.mjs` after the final documentation commit so the
   `README.md` and `CHANGELOG.md` SHA256 values match the tree.
3. Re-run the final acceptance at the new SHA after these two fixes. The 15 other items and the
   41-entry install contract are already verified.

## Final closure evidence at `eb29ddf`

Registry validator:

```text
records=79
unique_ids=79
duplicates=[]
active=73
statuses={"active"=>73, "obsolete"=>5, "deferred"=>1}
carriers={"skill"=>8, "agreement"=>15, "memory"=>26, "AGENTS"=>6, "none"=>12, "hook"=>3, "rules"=>3}
missing_carrier_note=[]
```

The eight corrected entries:

```text
L-EVIDENCE-INTEGRITY-01  carrier=skill   note=skills/engineering-delivery/references/scale-and-evidence.md:80,95-96
L-OBSERVE-MODE-01        carrier=none    note=No shipped carrier; registry-only evidence; deferred to v0.2.0
L-OBSERVE-ONLY-01        carrier=none    note=No shipped carrier; registry-only evidence; deferred to v0.2.0
L-PRESERVE-EVIDENCE-01   carrier=none    note=No shipped carrier; registry-only evidence; deferred to v0.2.0
L-MONOTONIC-ID-01        carrier=none    note=No shipped carrier; registry-only evidence; deferred to v0.2.0
L-EFFECTIVE-ROUTING-01   carrier=memory  note=memory/memory-seed/notes/engineering/context-and-orchestration.md line 37
L-REAL-PLATFORM-01       carrier=memory  note=memory/memory-seed/notes/engineering/platform-validation.md line 20
L-ONE-QUESTION-01        carrier=memory  note=memory/memory-seed/notes/engineering/context-and-orchestration.md line 31
L-PUSH-RECOVERY-01       carrier=memory  note=memory/memory-seed/notes/engineering/git-and-recovery.md line 26
```

Each memory note line was read and contains its lesson ID. The skill reference lines were read and
support `L-EVIDENCE-INTEGRITY-01`.

Manifest check at `eb29ddf`:

```text
manifest_files=107
tree_files=108
install_entries=41
content_complete=true
missing_planned_files=[]
missing_planned_dirs=[]
missing_from_manifest=["MANIFEST.json"]
manifest_not_in_tree=[]
sha256_mismatch=[]
```

`MANIFEST.json` is the only tree file outside the inventory, which is expected. `check-structure`
prints `2 pass, 0 warn, 0 error` and `41 file(s)`.

Installable content hash comparison:

```text
MATCH AGENTS.md
MATCH rules
MATCH skills
MATCH workflows
MATCH preferences
MATCH config
MATCH memory/memory-seed
```

`git diff --name-status 58d6493..eb29ddf` over those paths is empty. The prior PASses for items 3
through 17 therefore carry by exact hash. The only changes between `58d6493` and `eb29ddf` are the
registry, the manifest, the design review resolution and this report.

Final static checks at `eb29ddf`:

```text
check-links: 88 Markdown file(s), 0 broken link(s)
check-secrets: 108 text file(s) scanned, 0 finding(s)
check-tokens: AGENTS.md token estimate 1483 (budget 1000..2000)
check-json: 1/1 JSON files parsed
check-jsonc: 1/1 JSONC files parsed
```

Final verdict: **READY**.

## Residual risks

1. Carrier risk is closed for v0.1.0: the validator reports no missing carrier note, the nine
   `none` entries are explicit deferrals, and the eight flagged entries are corrected. The
   registry relies on exact file and line notes, so a future note edit must re-run the validator.
2. Inventory risk is closed at `eb29ddf`: 107/107 files match. The report's own commit will change
   one hash, and the final manifest must be regenerated once after the report. That is expected
   and is not a B3 failure.
3. Verification limits remain: memory projection and recall, hook runtime, the blind scenario
   gate, the final PR and the packaged ZIP are UNVERIFIED. The rules and preferences layer is
   provisional pending Owner exact-text approval.

## Limits

- The final native probes used the local magpie test proxy, not a production model profile.
- The project install was trusted with `defaultProjectTrust: always` in the isolated agent dir.
- The scenario re-answers are content conformance, not the blind fresh-context gate.
- The B3 comparison is against the `eb29ddf` tree, before this report edit. The report commit
  changes only this file; the final manifest is regenerated once after the report, as the caller
  specified.
