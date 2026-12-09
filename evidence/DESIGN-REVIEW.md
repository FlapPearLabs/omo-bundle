# Independent design review: omo-bundle v0.1.0

Status: independent design and content review, 2026-12-09. The reviewer did not write the bundle content.
Reviewed commit: `5d10b68` (`fix(rules): load rules with alwaysApply`), branch `feat/omo-bundle-v0.1.0`.
The review began at `e8556be`. Two fixes landed during the review: `44d9556` updated the README and the scenario README for complete content, and `5d10b68` added the rules loader opt-in and a rules load test. Those fixes are credited below. The branch advanced again after the review target to `a6bc808`; those later commits are outside this review and the checks must be repeated on the final packaging SHA. The worktree at review time also contained an uncommitted repair set in `AGENTS.md`, `rules/`, `skills/parallel-implementation/` and the evidence files. It is treated as in flight, is not part of the reviewed commit, and is not credited here.

Only this file and scratch under `/tmp/omo-bundle-design-review/` were written. No bundle file was edited.

## 1. Scope and method

Read in full:

- `AGENTS.md`, `README.md`, `CHANGELOG.md`, `MANIFEST.json`
- all of `rules/` and `preferences/`
- all six `skills/*/SKILL.md` and all 13 reference files
- all three `workflows/`, `hooks/README.md`, `config/README.md`, `config/omo.snippet.jsonc`
- `evidence/LESSON-REGISTRY.md` (2220 lines), `evidence/CONFLICT-RESOLUTION.md`, `evidence/SYNTHESIS-REVIEW.md`
- `research/OMO-NATIVE-CAPABILITY-MATRIX.md` (all 323 lines)
- `install/README.md`, the four install entry points, the six static checks, `tests/smoke/RESULTS.md`, `tests/smoke/native-load-evidence.md`, `tests/smoke/rules-load-evidence.md`, `evidence/SCENARIO-QA.md`
- `tests/scenarios/README.md` and `tests/scenarios/01-windows-ci-green.md`
- the memory seed and agreements proposal, marked pending review

Machine checks, all read-only:

- `node tests/smoke/check-tokens.mjs --bundle . --min 1000 --max 2000`: PASS, 1439 estimate.
- `node tests/smoke/check-links.mjs --bundle .`: 83 Markdown files including this review, 0 broken.
- `node tests/smoke/check-secrets.mjs --bundle .`: 102 text files including this review, 0 findings.
- `node tests/smoke/check-duplicates.mjs --bundle .`: 6 skills, 4 rules, 0 identifier duplicates.
- `node tests/smoke/check-json.mjs --bundle .`: 1 of 1 JSON files parsed.
- `node tests/smoke/check-structure.mjs --bundle . --install-root .`: 2 pass, 0 warn, 0 error; 35 install files.
- SHA256 of every `MANIFEST.files` and `install.files` entry: 131 checked, 11 bad. Six committed files have stale hashes, and the working tree also has one uncommitted registry edit.
- Tree versus manifest inventory: 96 listed files, four committed files missing from the inventory, plus this review once it is committed.
- `install/install.sh --help` and `install/check-conflicts.sh --help`: exit 0.
- Project dry-run against the final manifest: 27 planned writes plus 8 memory-seed skips, 0 conflicts, nothing written.
- Registry parse: 79 canonical records, 79 unique IDs, 12 A, 24 B, 19 C, 15 D, 3 E, 5 F, 1 G; 73 active, 1 deferred, 5 obsolete.
- 8-word shingle comparison between every bundle `SKILL.md` and every installed native or Matt `SKILL.md`: 0 shared shingles.
- Grep for project names, branch names, known SHAs, provider names and model IDs in the installable content: no match.
- Grep for em dash and en dash in the installable content: no match.

Not run here: the eight replay scenarios in a blind fresh-context protocol, a new native load test, hook runtime, memory seed import and projection, real platform acceptance, and a behavioral test of all six skills. These remain `UNVERIFIED` unless the cited committed evidence proves them.

## 2. Changes that landed during the review

- At `e8556be`, the committed rules did not opt into native injection. `tests/smoke/native-load-evidence.md` section 1 item 3 and section 4 record FAIL: `ENG-001`, `QUAL-001` and `GIT-001` were absent from the composed prompt. That was a blocker at that SHA.
- `5d10b68` added `alwaysApply: true` to the three rule files, documented the native loading rule in `rules/README.md`, and added `tests/smoke/rules-load-evidence.md`. That evidence records PASS: all three rule files inject statically and all 18 rule IDs appear in the composed prompt.
- The rules blocker is therefore resolved at `5d10b68`. The remaining references to the rules fix in the README are stale and are part of S1.
- `44d9556` updated the README content status and the scenario README for the complete tree. The top-level content status is now correct.
- The uncommitted registry edit names the skill for 11 skill-carried lessons and marks 14 as `skill-category`. It also fixes several evidence defects from the synthesis review. It does not fix the rules-carrier mismatch or the hook fallback absence, and it is not part of `5d10b68`.

## 3. Findings

| ID | Dimension | Finding | File and locator | Severity | Recommendation |
| --- | --- | --- | --- | --- | --- |
| B1 | Registry and matrix consistency | The registry still claims carriers that do not hold the rule. Several `skill` entries are only in the memory seed, several `rules` entries are only in a skill, and the three `hook` carrier notes say to keep the rule in AGENTS or rules where it is absent. The in-flight registry edit names skills but does not fix the rules-carrier or hook-fallback mismatch. | `evidence/LESSON-REGISTRY.md` entries `L-ONE-MODEL-01`, `L-WINDOWS-API-01`, `L-DEFECT-TRIAGE-01`, `L-REHEARSAL-01` (skill); `L-CROSS-PLATFORM-TESTS-01`, `L-PLATFORM-SAFETY-01`, `L-CI-ENV-01` (rules); `L-BUILD-CACHE-01`, `L-DETECTION-PROOF-01`, `L-HOOK-BYPASS-01` (hook plus fallback note); `evidence/SYNTHESIS-REVIEW.md` section 5 | blocker | Add each rule to the named carrier, or change `native_carrier` to the file that actually holds it. Add a carrier checker that resolves every active lesson to a locator in the carrier file. Fix the hook fallback before calling those rules active. |
| B2 | Rules, preferences and duplication | Six committed entries duplicate the team baseline that the same READMEs say not to duplicate: language, approval classes, evidence honesty, scope honesty, implementer not reviewer, and the red-line command list. The bundle therefore adds a second rule and preference layer while the README says it is not a second governance system. | `preferences/owner-preferences.md:15`, `:45`, `:64`, `:76`; `rules/quality-gates.md:45`; `rules/git-safety.md:15`; `rules/README.md:41-46`; `preferences/README.md:46-51`; `README.md:23`; memory seed `system/owner-preferences.md` says it omits these because the baseline owns them | blocker | Replace the duplicated entries with explicit references to `~/.agents/AGENTS.md`. Keep only the new semantics, such as narrow approval scope and the recovery sequence. Then either the "not a second governance system" claim becomes true or the portable layer is stated explicitly. |
| B3 | MANIFEST accuracy | The manifest was regenerated at `760c02d`, before the README, scenario README, rules and rules-load evidence changed. At `5d10b68`, six committed files have stale SHA256 values: `README.md`, `tests/scenarios/README.md`, `rules/README.md` and the three rule files. Four committed files are missing from the inventory: `evidence/SYNTHESIS-REVIEW.md`, `evidence/SCENARIO-QA.md`, `tests/smoke/native-load-evidence.md` and `tests/smoke/rules-load-evidence.md`. The installer recomputes source hashes and still works, but the manifest hash and inventory contract is false. | `MANIFEST.json` `files` and `install.files`; `README.md:5`; commits `44d9556`, `5d10b68`, `4483058`, `0923f4d`, `e8556be` | blocker | Rerun `node tools/build-manifest.mjs` after the last content and evidence commit. Add a tree-versus-manifest and hash-versus-file check to the smoke suite. Do not call the manifest a valid inventory until both pass. |
| S1 | Status documentation | The README still says the rules fix is in progress and that `tests/smoke/rules-load-evidence.md` does not exist, although both are committed. The CHANGELOG still says the lesson registry and the content are not present. Matrix `N55` still says the six skills are "not built yet." | `README.md:7`, `:270`, `:395`; `CHANGELOG.md:12`, `:39-40`; `research/OMO-NATIVE-CAPABILITY-MATRIX.md:126` | should-fix | Update the three documents in one pass. Say that the rules fix is committed and has a PASS. Replace the CHANGELOG "not present" lines with the current state. Change `N55` to "built; behavior not exercised." |
| S2 | Skill and workflow consistency | The review verdict vocabulary differs across the gate: `CHANGES_REQUIRED` in the review skill, `CHANGES REQUIRED` and `NOT PASS` in the delivery reference, `NOT PASS` and `INTERIM` in the parallel ledger. Native `review-work` returns `APPROVE`, `REJECT` or `INCONCLUSIVE`, and `code-review` returns Standards and Spec findings, not a verdict. | `skills/review-repair-acceptance/SKILL.md:140`; `references/review-package.md:52`; `skills/engineering-delivery/references/handoff-and-acceptance.md:30`; `skills/parallel-implementation/references/ledger-and-integration.md:25`, `:148`; `workflows/review-repair-loop.md:104`; native `review-work/SKILL.md:174`, `:218-220` | should-fix | Define one canonical verdict enum and one mapping table from native outputs. Remove `NOT PASS` and `INTERIM` as verdicts. Add a grep check that only the canonical tokens appear. |
| S3 | Second ledger and native reuse | `parallel-implementation` says it does not add a second ledger, then writes `wave-ledger.jsonl`. It also says the manual and native ledgers keep the same fields, but the manual fields are unit, base SHA, head SHA, worktree, red, green, reviewer and merge, while the native ULW ledger uses event, plan, task, session, commands, artifact, adversarial classes and cleanup. | `skills/parallel-implementation/SKILL.md:8`, step 7; `skills/parallel-implementation/references/ledger-and-integration.md:7`, `:25`; native `ulw-execute/SKILL.md` Phase 4 | should-fix | Use the native ledger schema, or call the file a wave evidence record and drop the field-parity claim. Do not present a second ledger as native reuse. |
| S4 | Install safety claim | The installer README says it never touches the live memory repository, but `--with-memory-seed` writes a reference copy under the identity repo's `notes/omo-bundle/` path. The README also says the installer works without touching the live memory repository. | `install/README.md:130-133`; `MANIFEST.json` global memory-seed targets; `tests/smoke/RESULTS.md` global install row with `--with-memory-seed`; `README.md:16` | should-fix | Say that the installer never overwrites, imports or commits existing memory, and that with `--with-memory-seed` it writes a new reference file under `notes/omo-bundle/` and leaves the repository uncommitted. |
| S5 | Over-engineering and load cost | The six "thin" skills are 11,874 to 19,426 bytes each, or 2,969 to 4,857 estimated tokens per `SKILL.md`, with 21,668 tokens of references. Several re-encode procedures already owned by native skills: ULW Execute for waves and worktrees, review-work and exact-sha-review-merge for review, coding-agent-sessions for session reading, and git-workspace-hygiene-cleanup for cleanup. There is no verbatim copying: 0 shared 8-word shingles. | all six `skills/*/SKILL.md`; native `ulw-execute`, `review-work`, `exact-sha-review-merge`, `coding-agent-sessions`, `git-workspace-hygiene-cleanup` | should-fix | Cut each skill to trigger, delegation table, acceptance, stop and degradation. Move detail to one reference. Name `git-workspace-hygiene-cleanup` as the cleanup owner, and use the native verdict and ledger. Measure the total load, not only AGENTS.md. |
| S6 | Registry counts and verification | `CONFLICT-RESOLUTION.md` section 7 says 78 lessons, B23 and active 72, while its own section 1 and the registry say 79, B24 and active 73. The verification command is `ruby /tmp/validate_registry.rb`, which is not in the repository, so a reader cannot reproduce the table. | `evidence/CONFLICT-RESOLUTION.md:230-232`; `evidence/LESSON-REGISTRY.md` summary; `evidence/SYNTHESIS-REVIEW.md` section 7.1 | should-fix | Fix the table to the actual 79, B24, active 73, or move the 79th entry to deferred and restore 78. Commit the validator, or replace it with a reproducible command, and record the output. |
| N1 | Scenario QA | The committed scenario QA reports 6 of 8 pass and 2 fail (retry budget and compaction), and marks the blind protocol UNVERIFIED because the QA agent saw the rubric and judged its own answer. The README now records the two failures and the non-blind caveat. The two content gaps remain open. | `evidence/SCENARIO-QA.md:13`, `:24`, `:28`, `:32`; `README.md:275`, `:397`; `tests/scenarios/README.md` | note | Keep the result recorded as a content conformance replay, not a blind PASS. Add the failed versus unknown retry rule and the compaction-state recovery rule, or keep both as known gaps with the scenario IDs. Run the blind protocol separately. |
| N2 | Install completeness | The installer copies AGENTS, rules, skills, config and the memory seed. It does not copy `preferences/` or `workflows/`. The installed `AGENTS.md` points to `skills/`, `rules/`, `workflows/` and `preferences/`, and the installed skills and rules live under `.omo/`. | `MANIFEST.json` `install.files`; `README.md:211`; `AGENTS.md:5`, `:74`; `install/README.md` target table | note | Either add targets for preferences and workflows, or make the installed `AGENTS.md` name the bundle root and the real install roots. |
| N3 | Smoke evidence gaps | `check-duplicates.mjs` checks skill names and rule IDs only, not content duplication. The final bundle check table in `RESULTS.md` omits `check-tokens` and `check-duplicates` on the final bundle. `check-json.mjs` skips `.jsonc`, so the config snippet has no syntax check. | `tests/smoke/check-duplicates.mjs`; `tests/smoke/RESULTS.md` "Final bundle checks"; `tests/smoke/check-json.mjs`; `config/omo.snippet.jsonc` | note | Rename or extend the duplicate check. Add final token and duplicate rows to `RESULTS.md`. Add a JSONC parser check for the config snippet. |
| N4 | Acceptance artifacts | The README lists a 17-point acceptance matrix and a cross-runtime skill probe as bundle acceptance assets, but neither is defined or implemented in the tree. | `README.md:244`, `:268`, `:390`; `research/OMO-NATIVE-CAPABILITY-MATRIX.md:240-242`; no probe or acceptance matrix file | note | Define the 17 checks and the probe, or mark both as planned and remove the implication that they exist. |
| N5 | Native load evidence count | The native load evidence says four skills existed at the start and "the other four" or "four additional skills" were not exercised. The bundle has six skills, so two were added later. | `tests/smoke/native-load-evidence.md:430-460` and section 10 | note | Correct the count. Keep the two added skills as PENDING, not "other four." |
| N6 | Memory seed | The seed and agreements proposal are committed at `fac404a`, but the seed import and prompt projection were not run. | `memory/memory-seed/README.md` "Known unverified items"; `tests/smoke/native-load-evidence.md:55`, item 6 | note (pending review) | Keep the seed `pending review` until an isolated import, `/memory` check and projection check run. Do not call it accepted. |
| N7 | Rule and preference approval | The rules and preferences READMEs require the owner to approve the exact text and record the approval. The commit `7836e7a` records sources and checks but no approval reference for the exact rule or preference text. | `rules/README.md` "Owner approval"; `preferences/README.md` "Owner approval"; `git log -1 --format=%B 7836e7a` | note | Record the owner approval for the exact text, or mark the layer provisional until the owner approves it. Do not self-approve. |

Counts: 3 blockers, 6 should-fix, 7 notes. The resolved rules loader finding from `e8556be` is recorded in section 2 and is not counted as an open finding at `5d10b68`.

### 3.1 Reproducible checks for the blockers

B1:

```sh
grep -n 'native_carrier' evidence/LESSON-REGISTRY.md | head
grep -RIn -i -E 'one source|render every|GetDiskFreeSpaceExW|three tables|identity key' skills
grep -RIn -i -E 'cross-platform business test|fail closed|zero-step|CARGO_TARGET_DIR|detector|hook bypass' rules AGENTS.md
```

Examples: `L-ONE-MODEL-01` says `native_carrier: skill`, but "one source" and "render every" are absent from all six skills and present in `memory/memory-seed/notes/engineering/context-and-orchestration.md`. `L-CROSS-PLATFORM-TESTS-01` says `native_carrier: rules`, but "cross-platform business test" is absent from `rules/` and `AGENTS.md` and present in `skills/review-repair-acceptance/SKILL.md` and `skills/native-platform-validation/SKILL.md`. `L-BUILD-CACHE-01` says `native_carrier: hook` with a note to keep it in rules and AGENTS, but "CARGO_TARGET_DIR" is absent from both and present in the memory seed platform note.

B2:

```sh
grep -n -E 'PREF-001|PREF-005|PREF-008|PREF-010' preferences/owner-preferences.md
grep -n 'QUAL-006' rules/quality-gates.md
grep -n 'GIT-001' rules/git-safety.md
sed -n '41,50p' rules/README.md
sed -n '46,55p' preferences/README.md
grep -n 'not a second governance system' README.md
```

The team baseline is `~/.agents/AGENTS.md`. Its hard rules include language, secrets, evidence honesty, scope honesty, implementer not reviewer, and the approval classes. The fresh memory seed `system/owner-preferences.md` says it omits these because the baseline owns them. The committed preferences and rules do not.

B3:

```sh
node -e 'const fs=require("fs"),c=require("crypto");const m=require("./MANIFEST.json");for(const e of m.files){const h=c.createHash("sha256").update(fs.readFileSync(e.path)).digest("hex");if(h!==e.sha256)console.log("STALE",e.path)}'
node -e 'const fs=require("fs"),p=require("path");const m=require("./MANIFEST.json");const s=new Set(m.files.map(x=>x.path));const out=[];const walk=d=>{for(const e of fs.readdirSync(d,{withFileTypes:true})){if([".git","node_modules","dist"].includes(e.name))continue;const a=p.join(d,e.name);if(e.isDirectory())walk(a);else out.push(p.relative(".",a))}};walk(".");for(const f of out)if(f!=="MANIFEST.json"&&!s.has(f))console.log("MISSING",f)'
git show --stat 44d9556 5d10b68 4483058 0923f4d e8556be
```

At `5d10b68`, the stale paths are `README.md`, `tests/scenarios/README.md`, `rules/README.md`, `rules/engineering-principles.md`, `rules/git-safety.md` and `rules/quality-gates.md`. The missing paths are `evidence/SYNTHESIS-REVIEW.md`, `evidence/SCENARIO-QA.md`, `tests/smoke/native-load-evidence.md` and `tests/smoke/rules-load-evidence.md`. This review adds one more missing inventory entry when it is committed.

## 4. Duplication matrix: six skills versus native and Matt skills

Text overlap was measured with 8-word shingles over lowercased tokens. Every bundle `SKILL.md` shared 0 shingles with every installed native or Matt `SKILL.md`. The issue is procedural overlap and load cost, not copied bodies.

| Bundle skill | Native or Matt skills it delegates to | Text overlap | Procedural overlap | Verdict |
| --- | --- | --- | --- | --- |
| `engineering-delivery` | `to-spec`, `to-tickets`, `implement`, `tdd`, `ulw-plan`, `ulw-execute`, `review-work`, `code-review`, `handoff` | 0 | Medium. It restates the spec and ticket fields and the delivery record, then delegates. | Acceptable router, but trim the restated fields to the reference. |
| `parallel-implementation` | `ulw-execute`, `git-master`, `task`, `task_output`, `monitor`, `code-review`, `resolving-merge-conflicts` | 0 | High. It re-encodes waves, worktrees, review and integration, and adds a second `wave-ledger.jsonl`. | Should-fix. Use ULW Execute for ULW runs and the native ledger. For non-ULW work, keep a minimal task list, not a second ledger. |
| `review-repair-acceptance` | `review-work`, `code-review`, `exact-sha-review-merge`, `tdd`, `diagnosing-bugs`, `test-and-ci-gate-integrity`, `visual-qa` | 0 | High. The review package, independence, exact SHA and repair loop are already in `review-work` and `exact-sha-review-merge`. New: finding classification, frozen acceptance and the dual-platform gate. | Should-fix. Keep the classification and frozen acceptance. Reference the native review and SHA skills. Map the verdicts. |
| `native-platform-validation` | `review-work`, `huashu-mac-use`, `browser`, `ego-browser`, `visual-qa`, `github-workflows`, `verified-evidence-archive` | 0 | Medium. The real-surface QA and login steps overlap native skills. New: the evidence record and the claim classes. | Keep, but trim the login steps to a reference and keep the evidence record as the differentiator. |
| `release-and-recovery` | `git-master`, `verified-evidence-archive`, `git-workspace-hygiene-cleanup`, `review-work`, `code-review` | 0 | High. The cleanup gate duplicates the installed `git-workspace-hygiene-cleanup` inventory, archive-before-delete and PASS contract. The bundle and restore checks are new. | Should-fix. Name and delegate the cleanup to `git-workspace-hygiene-cleanup`. Keep only the bundle, tag, restore and coverage gates. |
| `engineering-retrospective` | `coding-agent-sessions`, `/reflect`, `/dream`, `/memory`, `/agreements`, `verified-evidence-archive`, `handoff` | 0 | High. The session list, hash-before-after, streaming and locator recipe duplicate `coding-agent-sessions`. New: A-G classification, lesson registry, approval and version record. | Should-fix. Reference `coding-agent-sessions` for the read recipe and keep the lesson proposal and approval gate. Do not grow a second knowledge system by default. |

## 5. Token, scope and leakage checks

### 5.1 Token budget

- `AGENTS.md`: 1439 estimated tokens by the bundle's own method, CJK characters plus ASCII bytes divided by four. The 1000 to 2000 budget passes.
- Six `SKILL.md` bodies: 22,468 estimated tokens in total. Individual files: engineering-delivery 2969, engineering-retrospective 4857, native-platform-validation 3446, parallel-implementation 3286, release-and-recovery 3891, review-repair-acceptance 4019.
- References: 21,668 estimated tokens. All six skills with all references would be about 44,136 tokens if loaded together. The skills are on demand, so this is a load-cost note, not a single context load.
- The three rule files are 2649 estimated tokens. With `alwaysApply: true`, the always-on context becomes about 4088 tokens (AGENTS plus rules). The token check measures only `AGENTS.md`, so the static load is understated.

### 5.2 Scope and leakage

- No LiveScreen name, douyin, V3.1, T01 to T08, known SHA, provider name or model ID was found in `AGENTS.md`, `rules/`, `preferences/`, `skills/`, `workflows/`, `config/`, `hooks/` or `memory/`. The independent `evidence/SYNTHESIS-REVIEW.md` section 6 also found no ticket ID or measured value in the global carriers.
- The project-only lessons stay in `evidence/LESSON-REGISTRY.md` with `scope: project` and `native_carrier: memory` plus an exclusion note. They are not in the installable content.
- The memory seed excludes project facts, credentials, model identifiers and quota state. It is a portable seed, not an import.
- No em dash or en dash was found in the installable content. This review file also avoids both.
- `check-secrets.mjs` scanned 102 text files and found 0 secrets. No cookie, token, private key or credential appears in the reviewed files.

### 5.3 Native reuse and unsupported claims

- The bundle names the native and Matt skills it delegates to and does not copy their bodies: 0 shared 8-word shingles.
- The matrix labels 2 unsupported rows (`N43` session search, `N59` OpenCode-only mechanisms), 3 unverified rows (`N60`, `N61`, `N63`) and 36 UNVERIFIED register items. The README and skills keep real-platform, reflection, dream, hooks and desktop loader claims bounded.
- Hooks: no `hooks.json` is shipped or installed by default. The README documents the eight executable events and the command-only handler, and marks runtime proof `UNVERIFIED`.
- Config: `config/omo.snippet.jsonc` is a reference and is not auto-applied. The installer copies it, never merges it into `omo.jsonc`.
- Rules: `5d10b68` adds `alwaysApply: true` and `tests/smoke/rules-load-evidence.md` records PASS for the three rule files and all 18 rule IDs.

## 6. Install and evidence checks

- `MANIFEST.files`: 96 entries. Six committed files have stale hashes and four committed files are missing from the inventory.
- `install.files`: 35 entries. The rule hashes are stale after `5d10b68`.
- `check-structure`: 2 pass, 0 warn, 0 error; 35 install files. It does not compare hashes or the full tree inventory.
- Project dry-run: 27 writes plus 8 memory-seed skips, 0 conflicts, no files written.
- `tests/smoke/RESULTS.md` final install check: 35 writes, 0 conflicts; uninstall removed 35 files.
- `tests/smoke/RESULTS.md` final bundle checks: build-manifest, JSON, structure, links and secrets. Token and duplicate checks on the final bundle are missing from that table, even though they pass when run (1439 tokens, 0 identifier duplicates).
- `tests/smoke/native-load-evidence.md`: AGENTS.md load PASS; two skills PASS; rules injection FAIL at `760c02d`; config syntax PASS; hooks absence PASS with runtime UNVERIFIED; memory seed UNVERIFIED; two skills PENDING.
- `tests/smoke/rules-load-evidence.md`: rules injection PASS at `5d10b68` for all three rule files and all 18 rule IDs; the pre-fix failure reproduces; the README rule is documented and is not injected, as expected.
- `evidence/SCENARIO-QA.md`: 6 of 8 pass, 2 fail, and the run is UNVERIFIED for the blind protocol because the QA agent saw the rubric and judged its own answer.
- `MANIFEST.files` is four committed files behind the tree: `evidence/SYNTHESIS-REVIEW.md`, `evidence/SCENARIO-QA.md`, `tests/smoke/native-load-evidence.md` and `tests/smoke/rules-load-evidence.md`. It will be five behind after this review is committed.

## 7. Final verdict

**`CHANGES-REQUIRED`**

The bundle has a strong evidence base, a working 35-entry install path and good leakage control. The rules loader fix is real and has a PASS. The remaining blockers are the false carrier claims, the duplicated team baseline and the stale manifest. They are fixable without redesign.

### Minimum fix list

1. Regenerate the manifest after the last content and evidence commit. Include `evidence/SYNTHESIS-REVIEW.md`, `evidence/SCENARIO-QA.md`, `tests/smoke/native-load-evidence.md`, `tests/smoke/rules-load-evidence.md` and this review. Refresh the six stale hashes. Add a tree-versus-manifest and hash check to the smoke suite.
2. Make the registry carriers true. Add each rule to the named carrier or change the carrier to the file that actually holds it. Fix the hook fallback notes. Add a carrier checker. Keep the in-flight skill naming and evidence repairs.
3. Remove the duplicated team-baseline rules and preferences. Replace them with references to `~/.agents/AGENTS.md`. Keep only the new semantics. Then either the "not a second governance system" claim is true or the portable layer is stated explicitly.
4. Update the remaining status docs. Change the README rules paragraph, the CHANGELOG and matrix `N55` to the `5d10b68` state. Say that the rules fix is committed and has a PASS.
5. Unify the verdict enum. Use one canonical set and one mapping table from native `APPROVE`, `REJECT` and `INCONCLUSIVE` and from the two-axis `code-review` output. Remove `NOT PASS` and `INTERIM` as verdicts.
6. Remove the second ledger. Use the native ULW ledger schema, or rename the file and drop the field-parity claim.
7. Fix the installer safety wording. Say that `--with-memory-seed` writes a new reference copy under `notes/omo-bundle/` and never overwrites, imports or commits existing memory.
8. Trim the six skills. Keep trigger, delegation, acceptance, stop and degradation. Delegate cleanup to `git-workspace-hygiene-cleanup`, session reading to `coding-agent-sessions`, and the review and SHA gates to the native skills. Measure the total load, not only AGENTS.md.
9. Fix the registry count table and commit the validator. The registry and the synthesis review say 79, B24, active 73; `CONFLICT-RESOLUTION.md` section 7 says 78, B23, active 72.
10. Record the scenario QA result and the two content gaps. Add the failed versus unknown retry rule and the compaction-state recovery rule, or keep both as known gaps with the scenario IDs. Run the blind protocol separately.

The notes N2 to N7 can follow in the same documentation pass. They do not change the verdict, but they should be closed before a release claim.

### What already passes

- `AGENTS.md` is 1439 estimated tokens, within the 1000 to 2000 budget, and contains scale modes, skill routing, native memory rules, hard boundaries and stop conditions without copying a full workflow.
- No installable content contains a project name, branch, known SHA, provider name or model ID.
- The six skills have valid frontmatter, explicit triggers and non-triggers, preconditions, steps, named native tools, output, acceptance, stop conditions and degradation.
- No bundle skill body copies an installed native or Matt body: 0 shared 8-word shingles.
- The manifest install plan has 35 entries, the install and uninstall work in a temporary project, and the dry-run writes nothing.
- The compatibility matrix, the UNVERIFIED register, the session reviews and the synthesis review are honest about what was not run.
- The memory seed is portable and excludes project facts. Its import and projection stay `pending review`.
- The rules loader fix at `5d10b68` has a real PASS: all three rule files inject statically and all 18 rule IDs appear in the composed prompt.
