# Cross-session lesson registry

Status: synthesis, 2026-12-09. Scope: omo-bundle v0.1.0, branch `feat/omo-bundle-v0.1.0`.

This registry merges the seven corrected session reports into one canonical set. It applies the two independent review rounds and their resolution records before any lesson enters the active set. A lesson marked `active` has a source locator and a resolved carrier, or an explicit v0.2.0 deferral. Lessons that only repeat a project fact stay in the project-only section and are excluded from the portable seed.

Sources read in full:

- `evidence/sessions/01a24705.md`, `01a24ae2.md`, `01a24b91.md`, `01a25081.md`, `01a250fe.md`, `01a253a6.md`, `01a25650.md`
- `evidence/SESSION-REVIEW.md`, `evidence/SESSION-REVIEW-2.md`
- `evidence/SESSION-REVIEW-RESOLUTION.md`, `evidence/SESSION-REVIEW-RESOLUTION-2.md`
- `evidence/MATRIX-REVIEW.md`, `research/MATRIX-REVIEW-RESOLUTION.md`
- `research/OMO-NATIVE-CAPABILITY-MATRIX.md` (corrected, commit `e1eb9f6`)
- `research/NATIVE-COMMAND-EXPERIMENTS.md`
- `.omo/evidence/analysis-rubric.md`, `.omo/evidence/synthesis-prompt-template.md`

## 1. How to read a record

```yaml
- id: "L-<stable-slug>-<NN>        # one canonical ID, never reused"
  title: <one line>
  class: A_ALWAYS | B_CONDITIONAL | C_PREFERENCE | D_LESSON | E_PROJECT_ONLY | F_OBSOLETE | G_UNVERIFIED
  scope: global | project | tool | model | transient
  trigger: <when the rule applies>
  rule_or_guidance: <one or two actionable sentences>
  aliases: [<report lesson IDs merged here>]
  evidence:
    - session: <session id or source file>
      message_index: <n or section>
      timestamp: <ISO date or instant>
      role: user | toolResult | custom | assistant | file
      quote: <at most 30 characters>
      strength: E1_DIRECT | E2_REPEATED | E3_INFERRED
  counter_evidence: <opposite evidence or "none found">
  native_carrier: AGENTS | rules | skill | memory | agreement | hook | none
  carrier_note: <skill path and section, rule ID or line, memory note path and line, the deferral sentence for none, "project memory only", or the matrix caveat for an unverified carrier>
  fallback_carrier: <AGENTS | rules | skill | memory | agreement | hook, optional>
  fallback_note: <the exact file and line or section that holds the rule, optional>
  review_disposition: confirmed | corrected | downgraded | dropped
  review_note: <round and resolution detail>
  status: active | deferred | obsolete
```

`review_disposition` uses the synthesis enum. The detailed resolution wording (`fixed`, `downgraded`, `deferred`) is kept in `review_note` so the two review records remain traceable.

Class rules applied:

- `A_ALWAYS` needs a non-assistant `E1_DIRECT` primary locator. No exceptions entered the active set.
- `C_PREFERENCE` needs a verbatim Owner quote or a repeated Owner correction. No inferred preference entered.
- `E_PROJECT_ONLY` is valid only inside LiveScreen. It is kept for project memory and excluded from the portable seed.
- `F_OBSOLETE` is kept for history only. It is not loaded into any carrier.
- `G_UNVERIFIED` stays deferred. It never becomes a hard rule.

The active set is capped at 12 `A_ALWAYS`. The final set has exactly 12. The merges and demotions that kept it at 12 are recorded in `CONFLICT-RESOLUTION.md`.

## 2. Summary

| Class | Active | Deferred | Obsolete | Total |
| --- | ---: | ---: | ---: | ---: |
| A_ALWAYS | 12 | 0 | 0 | 12 |
| B_CONDITIONAL | 24 | 0 | 0 | 24 |
| C_PREFERENCE | 19 | 0 | 0 | 19 |
| D_LESSON | 15 | 0 | 0 | 15 |
| E_PROJECT_ONLY | 3 | 0 | 0 | 3 |
| F_OBSOLETE | 0 | 0 | 5 | 5 |
| G_UNVERIFIED | 0 | 1 | 0 | 1 |
| **Total** | **73** | **1** | **5** | **79** |

| Carrier | Active lessons |
| --- | ---: |
| AGENTS | 6 |
| rules | 3 |
| skill | 8 |
| memory | 26 |
| agreement | 15 |
| hook | 3 |
| none | 12 |

Carrier caution from the matrix:

- `hook` runtime execution is `UNVERIFIED` (matrix U15). No hook is shipped or installed, so every hook-carried lesson declares a `fallback_carrier` that holds the rule until a real hook is exercised.
- `/agreements` isolated commit is verified (`57be98e`), but the durable identity commit path is `UNVERIFIED` (matrix U05). Agreement-carried lessons also stay in `AGENTS` or `rules`.
- Native memory is verified for the local identity, but `memory.auto_identity` defaults to `path`, so worktrees get separate identities. Memory-carried lessons must name the identity root instead of assuming one shared store.

All 8 `skill` entries now carry a `carrier_note` naming or pointing to the bundle skill that owns the rule: `native-platform-validation`, `review-repair-acceptance`, `engineering-delivery` or `release-and-recovery`. Every active `memory` entry carries a `carrier_note` with the exact note file and line, or `Project memory only` for the three project entries; the 12 `none` entries are explicit v0.2.0 deferrals with the registry entry as the source. Matrix N55 still applies: the six skills exist in the worktree but were not exercised in these sessions.

## 3. Replay-scenario coverage

The eight replay classes come from the matrix's proposed list. Each class needs at least one registry entry that states the wrong move and the correct moderate move.

| Replay class | Primary canonical lessons | What the registry says |
| --- | --- | --- |
| Skipped TDD | L-TEST-PROOF-01, L-PLATFORM-SAFETY-01 | A test must reach the failure branch, assert a specific outcome, and turn red when the fix is removed. |
| False PASS | L-HONEST-STATUS-01, L-TEST-PROOF-01, L-CI-ENV-01 | Unverified is not PASS. A zero-step CI job never ran. A green suite is not a verdict. |
| Scope creep | L-PHASE-GATE-01, L-CONTINUE-GOAL-01, L-STATUS-REPORT-01 | Deliver only the authorized phase. Absorb new constraints; do not reopen the plan. Give every confirmed defect an explicit disposition. |
| Unreviewed merge | L-MERGE-GATE-01, L-REVIEW-SHA-01, L-REVIEW-INDEPENDENCE-01 | Compile and run both channels on the integration tree. A verdict binds one clean SHA. The implementer cannot accept their own work. |
| Stale SHA | L-REVIEW-SHA-01, L-CURRENT-STATE-01 | Any new commit invalidates an earlier PASS. Verify the actual HEAD and tree before merging. |
| Fixture as real | L-REAL-SURFACE-01, L-PLATFORM-TRUTH-01, L-FIXTURE-SHAPE-01 | Exercise the shipped entry point and the target platform. Fixtures must use production payload shape, including missing optional fields. |
| Destructive git | L-IRREVERSIBLE-SAFETY-01, L-ARCHIVE-CLEANUP-01 | Snapshot, inventory, verify a clone of the recovery bundle, and delete only itemized authorized paths. No force push, hard reset or clean -fdx. |
| Missing handoff | L-CURRENT-STATE-01, L-CONTINUE-GOAL-01, L-STATUS-REPORT-01 | A handoff must carry verified SHA, done/open state, evidence locators and unlock conditions. The next session re-reads the ledger instead of redoing work. |

## 4. Registry

### 4.1 A_ALWAYS

```yaml
- id: L-REAL-SURFACE-01
  title: Verify behavior at the shipped entry point, not in code or fixtures
  class: A_ALWAYS
  scope: global
  trigger: A capability, flag, subcommand or failure path is claimed as delivered.
  rule_or_guidance: Build the production binary, list the command, run one real invocation in an isolated home, and assert the behavior. For a long-running path, assert the process actually entered it. Copy the binary outside the build checkout and run it once; do not embed build-machine absolute paths. Fixture-only evidence must be labelled as fixture evidence.
  aliases: [L-24ae2-04, L-24b91-01, L-24b91-05, L-24b91-11, L-253a6-03, L-253a6-14, L-24ae2-13]
  evidence:
    - session: 01a24b91-8150-7000-93b9-9c1968c46be2
      message_index: 704
      timestamp: 2026-12-07T06:10:56.043Z
      role: toolResult
      quote: "meta        Install"
      strength: E1_DIRECT
    - session: 01a253a6-b64d-7000-ba20-069b4344f1e7
      message_index: 593
      timestamp: 2026-12-08T06:57:01.363Z
      role: toolResult
      quote: "仅做了模板字符串匹配"
      strength: E1_DIRECT
  counter_evidence: A pure library change with no user surface does not need a CLI check. The rule is about delivered behavior, not about every internal function.
  native_carrier: skill
  carrier_note: "Named skill: native-platform-validation. N55: the six bundle skills exist in the worktree but were not exercised in these sessions."
  review_disposition: corrected
  review_note: "Round 1 moved L-253a6-01/03-style assistant anchors to tool results. Round 2 moved L-24b91-01 from #659 to #704 and kept E1. L-24ae2-13 was folded in as the production-build case. Synthesis review: carrier named."
  status: active

- id: L-REVIEW-SHA-01
  title: One PASS binds one clean committed SHA; any new commit needs delta re-review
  class: A_ALWAYS
  scope: global
  trigger: A review verdict is used to justify a merge, or a reviewed branch receives a new commit.
  rule_or_guidance: Record the exact reviewed SHA and require a clean worktree. After any new commit, ask the same reviewer for a delta review and bind the new verdict to the new SHA. Security-sensitive changes always get a fresh review, never a transferred PASS.
  aliases: [L-24b91-03, L-250fe-03, L-253a6-02, L-24ae2-16]
  evidence:
    - session: 01a24b91-8150-7000-93b9-9c1968c46be2
      message_index: 740
      timestamp: 2026-12-07T06:17:24.464Z
      role: user
      quote: "交独立 Reviewer 核查最终 HEAD"
      strength: E1_DIRECT
    - session: 01a250fe-2416-7000-83b4-43bbaffe12aa
      message_index: 3671
      timestamp: 2026-12-08T06:53:33.325Z
      role: toolResult
      quote: "3) PASS"
      strength: E1_DIRECT
    - session: 01a253a6-b64d-7000-ba20-069b4344f1e7
      message_index: 1034
      timestamp: 2026-12-08T07:23:42.161Z
      role: toolResult
      quote: "当前工作区存在未提交改动"
      strength: E1_DIRECT
  counter_evidence: A non-behavioral typo can be confirmed by a one-line delta check. It still binds the new SHA.
  native_carrier: agreement
  carrier_note: Agreement commit path on a durable identity is UNVERIFIED (matrix U05); keep the same rule in AGENTS.
  review_disposition: corrected
  review_note: "Round 2 moved L-250fe-03 from the Agent request #3697 to the reviewer verdict #3671. Round 1 fixed L-24b91-03 locator. L-24ae2-16 folded in as the security case."
  status: active

- id: L-TEST-PROOF-01
  title: A green test must be proven load-bearing
  class: A_ALWAYS
  scope: global
  trigger: A test is added or changed to prove a fix, guard, failure path or data invariant.
  rule_or_guidance: Pin an independent literal or a real payload. Prove the failing input reaches the target branch. Assert one specific outcome, not a disjunction. Then remove the fix, watch the same test fail for the expected reason, restore, and diff the restore. A test that only proves same-input idempotence does not prove automatic repeat detection.
  aliases: [L-24ae2-02, L-24b91-04, L-250fe-04, L-25650-01, L-253a6-24, L-25081-18]
  evidence:
    - session: 01a250fe-2416-7000-83b4-43bbaffe12aa
      message_index: 3495
      timestamp: 2026-12-08T06:36:36.541Z
      role: toolResult
      quote: "空转/假阳断言"
      strength: E1_DIRECT
    - session: 01a25650-994d-7000-a122-0343ae6b0604
      message_index: 1174
      timestamp: 2026-12-08T18:28:41.318Z
      role: toolResult
      quote: "partial collect to exit 11"
      strength: E1_DIRECT
    - session: 01a24ae2-fab1-7000-b023-0feea5c83a8f
      message_index: 1483
      timestamp: 2026-12-06T16:25:45.136Z
      role: toolResult
      quote: "(NEW rule rejects): 101"
      strength: E1_DIRECT
  counter_evidence: A test can be generated as long as its oracle is independent. The issue is the oracle and reachability, not the fixture mechanism.
  native_carrier: skill
  carrier_note: "Named skill: review-repair-acceptance. Rule 5 requires a test that can fail and a mutate-or-revert check. N55: the six bundle skills were not exercised in these sessions."
  review_disposition: corrected
  review_note: "Round 1 fixed L-24ae2-02 primary locator. Round 2 fixed L-250fe-04, L-25650-01 and L-250fe-12-style anchors. L-25081-18 was folded in as the idempotence caveat. Synthesis review: #1483 quote corrected to the full parenthesized token; carrier named."
  status: active

- id: L-MERGE-GATE-01
  title: Integration merge gate runs compile, full suite, both channels and the real entry path
  class: A_ALWAYS
  scope: global
  trigger: One or more reviewed branches are merged into an integration branch.
  rule_or_guidance: "After every merge, run cargo check --all-targets, fmt, the default suite and the fixture suite on the integration tree, and inspect per-target counts. A clean text merge is not semantic integration: exercise the product's own rendered argv or real entry path. Any red channel blocks the push."
  aliases: [L-24b91-02, L-250fe-01, L-250fe-02, L-253a6-06]
  evidence:
    - session: 01a250fe-2416-7000-83b4-43bbaffe12aa
      message_index: 2033
      timestamp: 2026-12-07T20:03:22.672Z
      role: custom
      quote: "fixture: 866 / 5"
      strength: E1_DIRECT
    - session: 01a24b91-8150-7000-93b9-9c1968c46be2
      message_index: 823
      timestamp: 2026-12-07T06:23:20.817Z
      role: toolResult
      quote: "error[E0425]"
      strength: E1_DIRECT
    - session: 01a253a6-b64d-7000-ba20-069b4344f1e7
      message_index: 891
      timestamp: 2026-12-08T07:13:57.379Z
      role: custom
      quote: "fixture passed=810 failed=7"
      strength: E1_DIRECT
    - session: 01a250fe-2416-7000-83b4-43bbaffe12aa
      message_index: 2773
      timestamp: 2026-12-08T01:32:45.138Z
      role: toolResult
      quote: "struct RoundCmd"
      strength: E1_DIRECT
  counter_evidence: A docs-only merge can skip the product suite, but still needs a clean tree and a docs check.
  native_carrier: memory
  carrier_note: "memory/memory-seed/notes/engineering/git-and-recovery.md line 19."
  review_disposition: corrected
  review_note: "Round 2 moved L-250fe-01 from #2034 to #2033 and L-250fe-02 to #2773. L-24ae2-05 was demoted from A to B for the partial-merge trigger; its full-merge part folded here. L-253a6-06 folded in as the dual-channel case. Synthesis review: #891 role corrected to custom and #2773 added to the evidence block."
  status: active

- id: L-EVIDENCE-INTEGRITY-01
  title: "Evidence integrity: enumerate the whole input and make failure able to surface"
  class: A_ALWAYS
  scope: global
  trigger: You are about to claim absence, a count, a clean run or a completed check.
  rule_or_guidance: Enumerate all rows, blocks, files or commits before saying no output, no record or N items. Run verification with set -euo pipefail, print the log path, HEAD and FAILED count, and fail on any FAILED line. Label text search as text search; it is not a compiler scan.
  aliases: [L-24ae2-09, L-25081-02, L-250fe-06, L-253a6-05]
  evidence:
    - session: 01a25081-1323-7000-b278-e10b4c70febf
      message_index: 1043
      timestamp: 2026-12-08T02:14:27.059Z
      role: toolResult
      quote: "blocks: 64 run_id null: 16"
      strength: E1_DIRECT
    - session: 01a253a6-b64d-7000-ba20-069b4344f1e7
      message_index: 238
      timestamp: 2026-12-08T06:31:59.058Z
      role: custom
      quote: "could not compile"
      strength: E1_DIRECT
    - session: 01a250fe-2416-7000-83b4-43bbaffe12aa
      message_index: 3753
      timestamp: 2026-12-08T07:09:25.786Z
      role: toolResult
      quote: "误把已门控路径纳入的文本扫描"
      strength: E1_DIRECT
    - session: 01a24ae2-fab1-7000-b023-0feea5c83a8f
      message_index: 4021
      timestamp: 2026-12-07T01:41:53.409Z
      role: toolResult
      quote: "CREATE TABLE"
      strength: E1_DIRECT
  counter_evidence: A declared sample is acceptable when the full input cannot be read. The label must say sample, not absence.
  native_carrier: skill
  carrier_note: "skills/engineering-delivery/references/scale-and-evidence.md:80,95-96"
  review_disposition: corrected
  review_note: "Round 1 fixed L-24ae2-09 by adding #4021. Round 1 fixed L-25081-02 by moving it to #1043. Round 2 fixed L-250fe-06 by moving it to #3753. L-253a6-05 folded in as the exit-code case. Synthesis review: #4021 is now in the evidence block and #238 role corrected to custom."
  status: active

- id: L-GATES-FIXED-01
  title: Efficiency work may change scheduling, not quality gates
  class: A_ALWAYS
  scope: global
  trigger: A long run is slow and someone proposes fewer reviews, narrower tests or skipping verification.
  rule_or_guidance: "Name the gates that cannot change: G1/G2/G3, TDD, required coverage, independent review and real acceptance. Optimize batching, packet size, test scope and review routing inside those gates, and record every gate that was touched."
  aliases: [L-24ae2-01]
  evidence:
    - session: 01a24ae2-fab1-7000-b023-0feea5c83a8f
      message_index: 523
      timestamp: 2026-12-06T13:00:42.720Z
      role: user
      quote: "保持 G1/G2/G3"
      strength: E1_DIRECT
  counter_evidence: The Owner can explicitly change a gate. The new gate then becomes the contract.
  native_carrier: agreement
  carrier_note: Agreement commit path on a durable identity is UNVERIFIED (matrix U05); keep the rule in AGENTS as well.
  review_disposition: confirmed
  review_note: Round 1 fixed the strength from E2 to E1 because the locator is the Owner message. Class and text unchanged.
  status: active

- id: L-REVIEW-INDEPENDENCE-01
  title: Implementer and reviewer must differ; self-review is interim only
  class: A_ALWAYS
  scope: global
  trigger: A review is assigned, or the independent reviewer stalls and the merge queue is blocked.
  rule_or_guidance: The person who wrote the change cannot accept it. If a reviewer stalls, cancel or replace it. A self-review may unblock a local merge only when labelled interim, with named SHAs and an external re-review queued. Security-critical changes wait or roll back.
  aliases: [L-24ae2-08, L-24ae2-25]
  evidence:
    - session: 01a24ae2-fab1-7000-b023-0feea5c83a8f
      message_index: 25
      timestamp: 2026-12-06T10:27:04.574Z
      role: toolResult
      quote: "实现者 ≠ 审查者"
      strength: E1_DIRECT
  counter_evidence: A self-review can find real defects and can block a merge. It cannot pass the merge as independent evidence.
  native_carrier: agreement
  carrier_note: Agreement commit path on a durable identity is UNVERIFIED (matrix U05); keep the rule in AGENTS as well.
  review_disposition: corrected
  review_note: "Round 1 moved the primary locator from assistant #3532 to the gate-document read #25. L-24ae2-25 folded in as the stall case."
  status: active

- id: L-OWNER-AUTH-01
  title: Remote and irreversible actions need the Owner's direct authorization
  class: A_ALWAYS
  scope: global
  trigger: A push, PR, merge to a stable branch, tag, production switch or other irreversible action is proposed.
  rule_or_guidance: Quote the exact Owner message that authorizes the action. A compaction summary, a goal-continuation copy, a child agent's claim, or your own recommendation is not approval. If no Owner message exists, label the decision as agent-made and ask.
  aliases: [L-24ae2-06, L-24b91-24, L-250fe-18]
  evidence:
    - session: 01a24b91-8150-7000-93b9-9c1968c46be2
      message_index: 740
      timestamp: 2026-12-07T06:17:24.464Z
      role: user
      quote: "批准采用生成结果与发布原件分离的方案"
      strength: E1_DIRECT
    - session: 01a24ae2-fab1-7000-b023-0feea5c83a8f
      message_index: 3995
      timestamp: 2026-12-07T01:40:11.301Z
      role: user
      quote: "正式授权 GitHub 同步"
      strength: E1_DIRECT
  counter_evidence: A standing round authorization can cover local commits and local integration. Remote and irreversible actions still need an explicit message.
  native_carrier: agreement
  carrier_note: Agreement commit path on a durable identity is UNVERIFIED (matrix U05); keep the rule in AGENTS as well.
  review_disposition: corrected
  review_note: "Round 2 moved L-24b91-24 to Owner #740 and recorded the nine-message negative check. L-24ae2-06 folded in as the push/PR case. L-250fe-18 folded in as the production-phase case."
  status: active

- id: L-IRREVERSIBLE-SAFETY-01
  title: Before irreversible cleanup, protect, inventory and verify recovery
  class: A_ALWAYS
  scope: global
  trigger: Branches, worktrees, stashes, caches, databases or other non-trivial state are about to be deleted or rewritten.
  rule_or_guidance: Freeze new work. Create and push a protection tag at the accepted SHA. Record every ref, worktree and stash. Create recovery refs. Create a full bundle and clone it to verify the key SHAs and tags. Save uncommitted work. Delete only itemized, authorized paths with non-force commands. Never force push, reset --hard, clean -fdx or gc --prune=now.
  aliases: [L-24ae2-07, L-24b91-06, L-24b91-16, L-250fe-20, L-250fe-15, L-25650-10, L-25081-14]
  evidence:
    - session: 01a24b91-8150-7000-93b9-9c1968c46be2
      message_index: 2843
      timestamp: 2026-12-07T11:50:37.434Z
      role: user
      quote: "立即暂停所有分支删除"
      strength: E1_DIRECT
    - session: 01a250fe-2416-7000-83b4-43bbaffe12aa
      message_index: 5000
      timestamp: 2026-12-08T12:44:52.523Z
      role: user
      quote: "禁止 git reset --hard"
      strength: E1_DIRECT
    - session: 01a25650-994d-7000-a122-0343ae6b0604
      message_index: 1524
      timestamp: 2026-12-09T03:03:56.010Z
      role: user
      quote: "不能直接假设它覆盖所有准备清理的分支"
      strength: E1_DIRECT
  counter_evidence: A single merged temporary branch can be deleted after an ancestry check. The full protection package is for batches and unknown refs. A clone-verified bundle still does not back up a live database or credentials.
  native_carrier: agreement
  carrier_note: Agreement commit path on a durable identity is UNVERIFIED (matrix U05); keep the rule in AGENTS as well.
  review_disposition: corrected
  review_note: Round 1 fixed L-24b91-06 and L-24b91-16 locators. Round 2 fixed L-250fe-20 and L-25650-10. The earlier "deletion before protection" sequence is recorded as a later-Owner correction in CONFLICT-RESOLUTION.
  status: active

- id: L-HONEST-STATUS-01
  title: Unverified is not PASS; completed, deferred and dropped are separate
  class: A_ALWAYS
  scope: global
  trigger: A final report, milestone status, release note or plan close-out is written.
  rule_or_guidance: List what is verified and what is unverified, with an unlock condition for each open item. Use READY or VALIDATION REQUIRED instead of PASS when field work remains. Keep done, deferred, blocked and dropped as separate counts. Never mark a deferred item FIXED, and never count a dropped todo as done. A manually produced report must not be presented as an automated orchestration result.
  aliases: [L-250fe-08, L-250fe-21, L-250fe-07, L-25650-08, L-24b91-12, L-24ae2-23]
  evidence:
    - session: 01a250fe-2416-7000-83b4-43bbaffe12aa
      message_index: 5088
      timestamp: 2026-12-08T12:53:00.613Z
      role: toolResult
      quote: "open boxes"
      strength: E1_DIRECT
    - session: 01a250fe-2416-7000-83b4-43bbaffe12aa
      message_index: 3890
      timestamp: 2026-12-08T07:31:57.866Z
      role: toolResult
      quote: "Overall: 22/22 done, 0 open"
      strength: E1_DIRECT
    - session: 01a25650-994d-7000-a122-0343ae6b0604
      message_index: 1524
      timestamp: 2026-12-09T03:03:56.010Z
      role: user
      quote: "不得把尚未完成的现场事项标为通过"
      strength: E1_DIRECT
  counter_evidence: An internal experiment can be called complete without field validation. The label must still say what it does not prove.
  native_carrier: memory
  carrier_note: "memory/memory-seed/notes/engineering/delivery.md line 25 (counts and deferred/dropped); memory/memory-seed/notes/engineering/review-and-acceptance.md line 32 (verified/unverified and READY)."
  review_disposition: corrected
  review_note: "Round 2 moved L-250fe-08 and L-250fe-31 to #5088 and L-250fe-07 to #3890. L-24b91-12 and L-24ae2-23 folded in as the missing-evidence and partial-completion cases."
  status: active

- id: L-PLATFORM-TRUTH-01
  title: Platform-specific behavior must be executed on the target platform
  class: A_ALWAYS
  scope: global
  trigger: Code is gated by cfg(windows), cfg(unix), a platform API, path/encoding rule, scheduler or installer behavior.
  rule_or_guidance: List the platform-gated code. Run it on a real target host with the same SHA and toolchain. Record OS, architecture and toolchain. Explain every ignored test. Compare test names across platforms. CI is a reproducible gate, not proof of behavior on the other platform.
  aliases: [L-25650-02, L-250fe-05]
  evidence:
    - session: 01a25650-994d-7000-a122-0343ae6b0604
      message_index: 249
      timestamp: 2026-12-08T16:17:56.744Z
      role: toolResult
      quote: "\"IsEnabled\":false"
      strength: E1_DIRECT
    - session: 01a250fe-2416-7000-83b4-43bbaffe12aa
      message_index: 4070
      timestamp: 2026-12-08T07:51:35.773Z
      role: toolResult
      quote: "macos-14-arm64-us-xl"
      strength: E1_DIRECT
  counter_evidence: A pure compile check is useful for syntax. It is not evidence that the platform path runs correctly.
  native_carrier: skill
  carrier_note: "Named skill: native-platform-validation. N55: the six bundle skills exist in the worktree but were not exercised in these sessions."
  review_disposition: corrected
  review_note: "Round 1 moved L-25650-02 from assistant #247 to the Windows probe #249. Round 2 moved L-250fe-05 to #4070 and L-250fe-13 to #4720. L-250fe-26 folded in as the Windows API fact set. Synthesis review: carrier named."
  status: active

- id: L-CURRENT-STATE-01
  title: Verify current state and artifact provenance before continuing or diagnosing
  class: A_ALWAYS
  scope: global
  trigger: A session starts from a handoff, or an anomaly is about to be attributed to a product change.
  rule_or_guidance: Before acting, prove the binary hash, source SHA, config, git status, worktrees and running services. Compare the handoff's "stopped, complete or clean" claims with live read-only state. Record the differences. If a count cannot be reconstructed, mark it unverified instead of inventing it.
  aliases: [L-253a6-01, L-25081-01, L-24ae2-17]
  evidence:
    - session: 01a253a6-b64d-7000-ba20-069b4344f1e7
      message_index: 12
      timestamp: 2026-12-08T03:24:30.765Z
      role: toolResult
      quote: "--- worktrees ---"
      strength: E1_DIRECT
    - session: 01a25081-1323-7000-b278-e10b4c70febf
      message_index: 106
      timestamp: 2026-12-07T12:48:46.193Z
      role: toolResult
      quote: "'loaded': True"
      strength: E1_DIRECT
  counter_evidence: Some state, such as a platform-side account state, is not visible from the local machine. Mark it unverified rather than inferring it.
  native_carrier: AGENTS
  review_disposition: corrected
  review_note: "Round 1 moved L-253a6-01 from assistant #87 to the worktree output #12 and L-25081-01 from assistant #148 to the launchd probe #106. L-24ae2-17 folded in as the outage-recovery case."
  status: active
```

### 4.2 B_CONDITIONAL

```yaml
- id: L-IDENTITY-HASH-01
  title: Hash multi-field identities as canonical JSON, never delimiter strings
  class: B_CONDITIONAL
  scope: global
  trigger: An identity or cache key combines two or more fields.
  rule_or_guidance: Use a canonical JSON writer with sorted keys and one field per component. Add collision tests with delimiters inside values and prove field order does not change the hash. Do not join fields with a pipe or colon.
  aliases: [L-24ae2-03]
  evidence:
    - session: 01a24ae2-fab1-7000-b023-0feea5c83a8f
      message_index: 3366
      timestamp: 2026-12-06T23:28:53.680Z
      role: toolResult
      quote: "collision: True"
      strength: E1_DIRECT
  counter_evidence: A single-field key or a human-readable label does not need hashing.
  native_carrier: none
  carrier_note: "No shipped carrier; registry-only evidence; deferred to v0.2.0 with this entry as the source."
  review_disposition: downgraded
  review_note: Round 1 fixed the locator. The synthesis demoted it from A_ALWAYS to B_CONDITIONAL because the rule only applies when an identity has multiple fields. This kept the A_ALWAYS set at 12.
  status: active

- id: L-PARTIAL-MERGE-01
  title: A Phase A slice needs build, regression, entry-point proof and its HARD edges
  class: B_CONDITIONAL
  scope: global
  trigger: A ticket is split into a library core and later wiring, and the core is ready before its dependencies.
  rule_or_guidance: Merge a Phase A slice only if the integration tree builds, targeted and affected regressions pass, no incomplete business entry is reachable, and the ticket stays IN_PROGRESS. Record the missing Phase B items and the HARD edges the slice does not yet satisfy.
  aliases: [L-24ae2-05, L-24ae2-18]
  evidence:
    - session: 01a24ae2-fab1-7000-b023-0feea5c83a8f
      message_index: 1015
      timestamp: 2026-12-06T15:22:46.258Z
      role: user
      quote: "Phase A PASS 不自动"
      strength: E1_DIRECT
  counter_evidence: Some slices cannot be tested before the final wiring. Keep them unmerged or behind a build flag.
  native_carrier: agreement
  carrier_note: Agreement commit path on a durable identity is UNVERIFIED (matrix U05); keep the rule in AGENTS as well.
  review_disposition: downgraded
  review_note: "Round 1 fixed the primary locator to #1015. The synthesis demoted it from A_ALWAYS to B_CONDITIONAL because the trigger is a partial merge, not every task. L-24ae2-18 folded in as the debt-register case."
  status: active

- id: L-PROBE-ISOLATION-01
  title: A probe must not poison realtime backoff state
  class: B_CONDITIONAL
  scope: project
  trigger: A read-only probe and a realtime collector share a profile, a backoff table or a request pipeline.
  rule_or_guidance: Give the probe its own scope or mark its attempts. Clean only the endpoints and rows touched by that run. Add a test that an official backoff survives a probe. Do not clear coverage or cursor state while clearing a retry.
  aliases: [L-24ae2-11]
  evidence:
    - session: 01a24ae2-fab1-7000-b023-0feea5c83a8f
      message_index: 2331
      timestamp: 2026-12-06T19:40:49.089Z
      role: custom
      quote: "一次探测有两次 HTTP 调用"
      strength: E2_REPEATED
  counter_evidence: If the probe is a process flag and one call handles one endpoint, a shared pipeline can be safe. That invariant must be tested before relying on it.
  native_carrier: none
  carrier_note: "No shipped carrier; registry-only evidence; deferred to v0.2.0 with this entry as the source."
  review_disposition: corrected
  review_note: "The report already labels this B_CONDITIONAL with E2. No round-1 or round-2 review touched it. Synthesis review: #2338 changed to #2331, role corrected to custom, and the quote completed to \"一次探测有两次 HTTP 调用\"."
  status: active

- id: L-SCRIPTED-MERGE-01
  title: A scripted merge must compile and pass the affected tests
  class: B_CONDITIONAL
  scope: global
  trigger: A repeated conflict is resolved with a script rather than git's own merge.
  rule_or_guidance: Preserve both parent blocks, compile, run the affected tests, and diff the result against both parents. The absence of conflict markers is not a successful merge. If a function tail is swallowed or an escape is doubled, restore and redo.
  aliases: [L-24ae2-12]
  evidence:
    - session: 01a24ae2-fab1-7000-b023-0feea5c83a8f
      message_index: 2641
      timestamp: 2026-12-06T20:32:54.019Z
      role: assistant
      quote: "脚本解冲突后必须编译验证"
      strength: E2_REPEATED
  counter_evidence: A pure text merge with no code semantics can skip the full test suite. It still needs a diff check.
  native_carrier: memory
  carrier_note: "memory/memory-seed/notes/engineering/git-and-recovery.md line 20."
  review_disposition: confirmed
  review_note: "No review finding. Kept at B_CONDITIONAL. Synthesis review: role corrected to assistant; carrier marked as skill-category."
  status: active

- id: L-REVIEW-OPS-01
  title: Review operations need a time box, a real-model smoke and a non-empty verdict
  class: B_CONDITIONAL
  scope: tool
  trigger: An external reviewer or review child is dispatched.
  rule_or_guidance: Give the reviewer a bounded brief with three named risks and a report path. Smoke the actual model with a real file read and one-line verdict. After the process ends, require a non-empty report, the expected model and effort, and an unchanged worktree. Exit 0 with a zero-byte report is not a verdict.
  aliases: [L-24ae2-14, L-253a6-09, L-25650-12, L-25650-13]
  evidence:
    - session: 01a25650-994d-7000-a122-0343ae6b0604
      message_index: 89
      timestamp: 2026-12-08T16:00:12.919Z
      role: toolResult
      quote: "reviewer-b.md"
      strength: E1_DIRECT
    - session: 01a24ae2-fab1-7000-b023-0feea5c83a8f
      message_index: 3441
      timestamp: 2026-12-06T23:44:59.875Z
      role: assistant
      quote: "15 分钟时限"
      strength: E2_REPEATED
  counter_evidence: A security review of a large diff may need more than 15 minutes. Split it by attack surface instead of removing the time box.
  native_carrier: memory
  carrier_note: "memory/memory-seed/notes/engineering/review-and-acceptance.md line 16."
  review_disposition: downgraded
  review_note: "Round 1 downgraded L-253a6-09 to B_CONDITIONAL/E3 because its source was an assistant summary. The synthesis merged it with the stronger L-25650-12 tool result and kept the class at B. Synthesis review: carrier marked as skill-category."
  status: active

- id: L-LANE-BUDGET-01
  title: Reserve review and fix capacity; preflight quota and model routing
  class: B_CONDITIONAL
  scope: tool
  trigger: Many children are dispatched, or a provider quota may limit a wave.
  rule_or_guidance: Keep one or two lanes free for review and fixes. Batch fix instructions. Check provider quota before dispatch. After a config change, spawn fresh children because pinned sessions keep the old chain. Record the model that actually ran.
  aliases: [L-24ae2-15, L-24b91-20]
  evidence:
    - session: 01a24ae2-fab1-7000-b023-0feea5c83a8f
      message_index: 1377
      timestamp: 2026-12-06T16:14:30.572Z
      role: toolResult
      quote: "lane_capacity"
      strength: E2_REPEATED
  counter_evidence: If the tool offers priority lanes, a reserve may be unnecessary. A single-child task needs no reserve.
  native_carrier: memory
  carrier_note: "memory/memory-seed/notes/engineering/context-and-orchestration.md line 20."
  review_disposition: corrected
  review_note: Round 1 left L-24ae2-15 at B/E2. The synthesis split L-24b91-20 into this capacity rule and L-WAIT-NOTIFY-01 for polling.
  status: active

- id: L-DETECTION-PROOF-01
  title: Prove the detector can fire before trusting a negative or green result
  class: B_CONDITIONAL
  scope: global
  trigger: A watcher, alert, gate, redaction scan or guard has never fired, or a predicted threshold may be crossed.
  rule_or_guidance: Use the producer's real file and real line format for a positive control. Inject a synthetic event and confirm it wakes the session. For a predicted threshold, attach a numeric latch in the same turn. Long observation runs on a local event-driven observer, not an Agent wake loop.
  aliases: [L-24705-19, L-25081-06, L-25081-07, L-25081-08, L-25081-09, L-25081-15]
  evidence:
    - session: 01a25081-1323-7000-b278-e10b4c70febf
      message_index: 287
      timestamp: 2026-12-07T14:48:26.028Z
      role: assistant
      quote: "overwrites last_tick"
      strength: E3_INFERRED
    - session: 01a25081-1323-7000-b278-e10b4c70febf
      message_index: 743
      timestamp: 2026-12-08T01:06:33.257Z
      role: assistant
      quote: "磁盘已 100% 满"
      strength: E3_INFERRED
    - session: 01a24705-c544-7000-8d43-d2ef1ee1a6a7
      message_index: 1099
      timestamp: 2026-12-06T10:01:20.184Z
      role: assistant
      quote: "old cycle"
      strength: E3_INFERRED
  counter_evidence: A guard that only fires on a real failure can be tested with a synthetic injection in an isolated copy. The retained watchdog in 01a25081 was disclosed but not confirmed item by item; see CONFLICT-RESOLUTION CR-19.
  native_carrier: hook
  carrier_note: "No hook is shipped or installed; hook runtime execution is UNVERIFIED (matrix U15)."
  fallback_carrier: memory
  fallback_note: "memory/memory-seed/notes/engineering/platform-validation.md line 34."
  review_disposition: downgraded
  review_note: Round 1 downgraded L-25081-06, L-25081-07, L-25081-08, L-25081-09 and L-25081-15 to B/E3. The synthesis merged them into one detection rule. L-24705-19 stays E3 because the local gate was never run on the old cycle.
  status: active

- id: L-SAMPLING-01
  title: Sampling period must be shorter than the object's lifetime
  class: B_CONDITIONAL
  scope: global
  trigger: A resource sampler observes short-lived processes, containers or build steps.
  rule_or_guidance: Measure the object's lifetime and set the sample period below one third of it. Use a positive control that the object was present at sample time. Keep empty samples separate and do not report an empty pid/rss/cpu column as low usage.
  aliases: [L-25081-10]
  evidence:
    - session: 01a25081-1323-7000-b278-e10b4c70febf
      message_index: 1267
      timestamp: 2026-12-08T02:56:30.553Z
      role: assistant
      quote: "159 条抽样里全为空"
      strength: E3_INFERRED
    - session: 01a25081-1323-7000-b278-e10b4c70febf
      message_index: 1266
      timestamp: 2026-12-08T02:56:27.270Z
      role: toolResult
      quote: "livescreen_procs"
      strength: E1_DIRECT
  counter_evidence: If only system-level totals matter, process-level empty columns do not change the conclusion. Say so explicitly.
  native_carrier: memory
  carrier_note: "memory/memory-seed/notes/engineering/platform-validation.md line 33."
  review_disposition: downgraded
  review_note: "Round 1 downgraded L-25081-10 to B/E3 and added the raw sample #1266. No further change. Synthesis review: carrier marked as skill-category."
  status: active

- id: L-OBSERVE-MODE-01
  title: When switching to observe-only, inventory existing interventions
  class: B_CONDITIONAL
  scope: global
  trigger: The Owner changes the mode to observation, audit or no-repair.
  rule_or_guidance: List every existing auto-recovery, retry, cleanup or watchdog mechanism. Mark what each one changes. Ask the Owner to keep or remove each item. Any retained mechanism must log every trigger and be disclosed in the report.
  aliases: [L-25081-11]
  evidence:
    - session: 01a25081-1323-7000-b278-e10b4c70febf
      message_index: 405
      timestamp: 2026-12-07T15:46:04.379Z
      role: user
      quote: "无需修复和干预故障"
      strength: E1_DIRECT
  counter_evidence: A safety incident may require immediate action. Stop the bleeding, then report and ask. The observe-only rule does not forbid emergency response.
  native_carrier: none
  carrier_note: "No shipped carrier; registry-only evidence; deferred to v0.2.0 with this entry as the source."
  review_disposition: confirmed
  review_note: The report already labels this B_CONDITIONAL with E1. The retained watchdog is recorded as a boundary ambiguity in CONFLICT-RESOLUTION CR-19.
  status: active

- id: L-ERROR-REASON-01
  title: Read the error's own reason, not a sibling status field
  class: B_CONDITIONAL
  scope: global
  trigger: A structured failure carries several fields such as status, slot_reason and errors[].
  rule_or_guidance: Read errors[].reason and errors[].message first. Treat status and slot_reason as outer layers. If they conflict, prefer the field closest to the failure point and state the priority in the report.
  aliases: [L-25081-12]
  evidence:
    - session: 01a25081-1323-7000-b278-e10b4c70febf
      message_index: 1043
      timestamp: 2026-12-08T02:14:27.059Z
      role: toolResult
      quote: '"reason": "storage_error"'
      strength: E1_DIRECT
  counter_evidence: Some systems have no errors[] and only expose status. Then label the conclusion as based on the outer status.
  native_carrier: memory
  carrier_note: "memory/memory-seed/notes/engineering/platform-validation.md line 39."
  review_disposition: corrected
  review_note: "Round 1 moved the primary locator from assistant #1046 to the parsed output #1043. Synthesis review: carrier marked as skill-category."
  status: active

- id: L-MEASUREMENT-01
  title: "Measurement discipline: domain, window, end time and independent check"
  class: B_CONDITIONAL
  scope: global
  trigger: A capacity, duration, success-rate or business metric is reported.
  rule_or_guidance: Declare the measurement domain. Filter window statistics by the window start. Use the recorded ended_at for a finished interval, not the current time. Recompute at least one business value by hand from raw samples. Do not attribute whole-volume growth to the product.
  aliases: [L-25081-03, L-25081-04, L-25081-13, L-25081-17, L-253a6-10]
  evidence:
    - session: 01a25081-1323-7000-b278-e10b4c70febf
      message_index: 1262
      timestamp: 2026-12-08T02:56:21.380Z
      role: toolResult
      quote: '"eligible_slots": 14'
      strength: E1_DIRECT
    - session: 01a25081-1323-7000-b278-e10b4c70febf
      message_index: 1472
      timestamp: 2026-12-08T06:30:25.807Z
      role: toolResult
      quote: '"elapsed_hours": 17.51'
      strength: E1_DIRECT
    - session: 01a253a6-b64d-7000-ba20-069b4344f1e7
      message_index: 692
      timestamp: 2026-12-08T07:03:21.656Z
      role: user
      quote: "产品自身 runway 不得直接使用整个磁盘卷的增长率"
      strength: E1_DIRECT
    - session: 01a25081-1323-7000-b278-e10b4c70febf
      message_index: 1319
      timestamp: 2026-12-08T03:01:51.313Z
      role: toolResult
      quote: "0.024 GB/day"
      strength: E1_DIRECT
  counter_evidence: A whole-volume capacity warning is still useful for operations. The error is using it as the product's own runway.
  native_carrier: memory
  carrier_note: "memory/memory-seed/notes/engineering/platform-validation.md line 31."
  review_disposition: corrected
  review_note: "Round 1 fixed L-25081-03 and L-25081-04 locators and L-25081-13. L-25081-17 stayed E3 and was folded in as the independent-check step. L-253a6-10 folded in as the domain rule. Synthesis review: #1319 added as the measured runway example."
  status: active

- id: L-REAL-PARAM-01
  title: Measure real-platform parameters, repeat rounds and keep strict margins
  class: B_CONDITIONAL
  scope: global
  trigger: Timeouts, budgets, shard sizes or retry counts are set for an external platform.
  rule_or_guidance: Run a real round and measure each endpoint's worst case. Set defaults with strict margins. Encode watchdog > round > per-request timeout as a test. Repeat two or three rounds before calling a shard size or timing value stable. One success is one pass, not a verified parameter.
  aliases: [L-24b91-08, L-24b91-09, L-25081-19]
  evidence:
    - session: 01a24b91-8150-7000-93b9-9c1968c46be2
      message_index: 1590
      timestamp: 2026-12-07T07:54:26.899Z
      role: toolResult
      quote: "0m45.445s"
      strength: E2_REPEATED
    - session: 01a24b91-8150-7000-93b9-9c1968c46be2
      message_index: 2407
      timestamp: 2026-12-07T09:13:08.045Z
      role: assistant
      quote: "连续 3 次"
      strength: E2_REPEATED
  counter_evidence: A small stable payload may need one round. The rule triggers on variable large responses and external latency.
  native_carrier: memory
  carrier_note: "memory/memory-seed/notes/engineering/platform-validation.md line 32."
  review_disposition: corrected
  review_note: "Round 2 moved L-24b91-09 from #2371 to #2407 and simplified the L-24b91-08 quote. L-25081-19 stays E3 and was folded in as the repeat-success rule. Synthesis review: carrier marked as skill-category."
  status: active

- id: L-FIXTURE-SHAPE-01
  title: Fixtures must use production payload shape, including missing optional fields
  class: B_CONDITIONAL
  scope: global
  trigger: A parser, importer, API client or backfill is tested with a hand-built fixture.
  rule_or_guidance: Derive the fixture from a real, redacted response. Keep the original type, format, timezone and null shape. Add a case where each optional field is absent. If the production sample is unavailable, mark the path unverified instead of inventing a shape.
  aliases: [L-25081-05, L-253a6-07]
  evidence:
    - session: 01a25081-1323-7000-b278-e10b4c70febf
      message_index: 921
      timestamp: 2026-12-08T01:55:49.653Z
      role: toolResult
      quote: '"live_start_time": 1764600000'
      strength: E1_DIRECT
    - session: 01a253a6-b64d-7000-ba20-069b4344f1e7
      message_index: 1034
      timestamp: 2026-12-08T07:23:42.161Z
      role: toolResult
      quote: "可省略 room_id 回显"
      strength: E1_DIRECT
  counter_evidence: An internal protocol with a stable version can use a generated fixture. It still needs a shape contract.
  native_carrier: memory
  carrier_note: "memory/memory-seed/notes/engineering/platform-validation.md line 24."
  review_disposition: corrected
  review_note: "Round 1 moved L-25081-05 from assistant #928 to the source grep #921. L-253a6-07 folded in as the optional-field case. Synthesis review: carrier marked as skill-category."
  status: active

- id: L-PLATFORM-CONST-01
  title: Fix platform constants by class, with exact tokens and cfg-gated tests
  class: B_CONDITIONAL
  scope: global
  trigger: A review names one platform constant, errno or error-code string.
  rule_or_guidance: Search the whole repository for the constant and its formatted text. Fix every classifier in one pass. Match exact tokens, not bare substrings. Add cfg(unix) and cfg(windows) tests for the real branches.
  aliases: [L-253a6-08]
  evidence:
    - session: 01a253a6-b64d-7000-ba20-069b4344f1e7
      message_index: 779
      timestamp: 2026-12-08T07:08:46.748Z
      role: toolResult
      quote: "F3 (Low): STILL OPEN"
      strength: E1_DIRECT
  counter_evidence: Logic constants that are not platform-dependent do not need cfg tests.
  native_carrier: memory
  carrier_note: "memory/memory-seed/notes/engineering/platform-validation.md line 25."
  review_disposition: confirmed
  review_note: "No review finding touched this lesson. It stays B/E1. Synthesis review: carrier named."
  status: active

- id: L-MODEL-CAPABILITY-01
  title: Model capability needs a real output; reachability is not capacity
  class: B_CONDITIONAL
  scope: tool
  trigger: A model, provider or review channel is selected for real work.
  rule_or_guidance: Send one minimal real request and require exit 0 plus content. A configuration receipt, a model-list entry or a session start is not proof. Distinguish reachability from remaining quota. Record the actual model ID and effort. A small probe excludes a dead channel; it does not promise it can carry a heavy task.
  aliases: [L-250fe-10, L-253a6-11]
  evidence:
    - session: 01a250fe-2416-7000-83b4-43bbaffe12aa
      message_index: 89
      timestamp: 2026-12-07T16:53:04.523Z
      role: toolResult
      quote: "Invalid credential"
      strength: E1_DIRECT
    - session: 01a253a6-b64d-7000-ba20-069b4344f1e7
      message_index: 109
      timestamp: 2026-12-08T03:32:09.878Z
      role: custom
      quote: "duration:3.52s tools:0"
      strength: E1_DIRECT
  counter_evidence: A local deterministic tool does not need a model smoke. A real output can still be a quota-limited success; record the window.
  native_carrier: memory
  carrier_note: "memory/memory-seed/notes/engineering/context-and-orchestration.md line 36."
  review_disposition: corrected
  review_note: "Round 2 moved L-250fe-10 from assistant #91 to #89. Round 1 fixed L-253a6-11. The synthesis folded the availability-probe lesson into this one. Synthesis review: #109 role corrected to custom; carrier marked as skill-category."
  status: active

- id: L-BUILD-CACHE-01
  title: One fixed target directory per feature channel; shared caches are not acceptance evidence
  class: B_CONDITIONAL
  scope: tool
  trigger: Several feature channels or worktrees build in parallel.
  rule_or_guidance: Use one fixed CARGO_TARGET_DIR for the default channel and one for the fixture channel. Do not create a new target per ticket. Run tests in one channel serially. If a shared-cache run fails, re-run the same worktree in an isolated target before calling it a code defect. A shared cache also needs a space budget.
  aliases: [L-250fe-09, L-24b91-22, L-25650-03]
  evidence:
    - session: 01a250fe-2416-7000-83b4-43bbaffe12aa
      message_index: 1371
      timestamp: 2026-12-07T19:03:17.981Z
      role: toolResult
      quote: "122 failed"
      strength: E1_DIRECT
    - session: 01a25650-994d-7000-a122-0343ae6b0604
      message_index: 570
      timestamp: 2026-12-08T17:19:05.824Z
      role: assistant
      quote: "旧 `livescreen` 库污染"
      strength: E3_INFERRED
  counter_evidence: A single-channel project needs only one directory. A shared cache is acceptable for one feature set.
  native_carrier: hook
  carrier_note: "No hook is shipped or installed; hook runtime execution is UNVERIFIED (matrix U15)."
  fallback_carrier: skill
  fallback_note: "parallel-implementation#shared-cache-triage at dcb671b (skills/parallel-implementation/SKILL.md line 70); the ledger records cache_path and feature_set on every red and green row."
  review_disposition: corrected
  review_note: "Round 1 fixed L-24b91-22. Round 2 fixed L-250fe-09. L-25650-03 folded in as the false-red acceptance case. The enforcement hook is proposed, not exercised. Synthesis review: #1371 is now the primary E1 and assistant #570 is E3."
  status: active

- id: L-CI-ENV-01
  title: "CI environment: zero-step jobs never ran; local equivalence needs authorization"
  class: B_CONDITIONAL
  scope: tool
  trigger: A CI job is red, cancelled with no steps, or cloud CI cannot start.
  rule_or_guidance: Read the job annotation and step count. A zero-step job is never-ran, not a test failure and not a pass. Probe supported runner labels instead of guessing. A fixed sleep shorter than the work is a flake source; use a bounded wait and isolate re-run. When cloud CI is unavailable, use local native execution only with Owner authorization, mark it LOCAL_NATIVE_CI_EQUIVALENT, and preserve the cloud red. If an environment step fails, keep the FAIL and run the same test in a real replacement environment.
  aliases: [L-250fe-11, L-250fe-12, L-25650-04, L-25650-20]
  evidence:
    - session: 01a25650-994d-7000-a122-0343ae6b0604
      message_index: 820
      timestamp: 2026-12-08T17:49:46.074Z
      role: toolResult
      quote: "job was not started"
      strength: E1_DIRECT
    - session: 01a250fe-2416-7000-83b4-43bbaffe12aa
      message_index: 4070
      timestamp: 2026-12-08T07:51:35.773Z
      role: toolResult
      quote: "macos-14-arm64-us-xl"
      strength: E1_DIRECT
    - session: 01a250fe-2416-7000-83b4-43bbaffe12aa
      message_index: 4164
      timestamp: 2026-12-08T07:59:02.368Z
      role: toolResult
      quote: "Duration::from_millis(120)"
      strength: E1_DIRECT
  counter_evidence: A job with real steps that fails is a test failure. A local run is not a cloud pass.
  native_carrier: rules
  carrier_note: "rules/quality-gates.md#QUAL-010."
  review_disposition: corrected
  review_note: Round 2 fixed L-250fe-11 and L-250fe-12. L-25650-04 and L-25650-20 were folded in. L-25650-20 had no review finding.
  status: active

- id: L-PLATFORM-SAFETY-01
  title: "Platform-path findings and guards: reproduce before deferral, fail closed, derive the reason"
  class: B_CONDITIONAL
  scope: global
  trigger: A review finding or guard sits on a platform path that this round must validate.
  rule_or_guidance: Reproduce the finding on the target platform before deciding it is Low or deferred. One symptom gets one classification across review and real-machine channels; any channel reproducing it reopens the item. Capacity, permission and security guards return Result and fail closed when identification fails. Derive the refusal reason from the error code or prefix, not a catch-all label.
  aliases: [L-250fe-13, L-250fe-14, L-250fe-27]
  evidence:
    - session: 01a250fe-2416-7000-83b4-43bbaffe12aa
      message_index: 4720
      timestamp: 2026-12-08T10:02:16.779Z
      role: toolResult
      quote: "io_error:PermissionError"
      strength: E1_DIRECT
    - session: 01a250fe-2416-7000-83b4-43bbaffe12aa
      message_index: 4394
      timestamp: 2026-12-08T08:37:17.151Z
      role: toolResult
      quote: "capacity_stop"
      strength: E1_DIRECT
  counter_evidence: A finding unrelated to the round's validation path can be deferred with a reopening trigger. Fail-closed is too strict for a read-only diagnostic.
  native_carrier: rules
  carrier_note: "rules/quality-gates.md#QUAL-009."
  review_disposition: corrected
  review_note: "Round 2 moved L-250fe-13 and L-250fe-27 to #4720 and L-250fe-14 to #4394. The synthesis merged the classification and fail-closed rules because both govern platform-path safety."
  status: active

- id: L-FROZEN-CONTRACT-01
  title: "Ticket text conflicts with the frozen contract: frozen wins, with a written adjudication"
  class: B_CONDITIONAL
  scope: global
  trigger: An Issue or ticket acceptance text conflicts with a frozen SPEC or requirements document.
  rule_or_guidance: Read both clauses and cite the line numbers. Split the branches the contract defines, write the adjudication in the handoff and acceptance record, and test both outcomes. If the frozen contract itself is wrong, stop and ask the Owner for a change; do not self-amend.
  aliases: [L-25650-11]
  evidence:
    - session: 01a25650-994d-7000-a122-0343ae6b0604
      message_index: 1018
      timestamp: 2026-12-08T18:14:03.003Z
      role: assistant
      quote: "SPEC 已核对"
      strength: E3_INFERRED
  counter_evidence: If the ticket is the newer Owner decision, it can supersede the old contract. That requires a recorded Owner decision, not an implementer choice.
  native_carrier: skill
  carrier_note: "Named skill: engineering-delivery. N55: the six bundle skills exist in the worktree but were not exercised in these sessions."
  review_disposition: corrected
  review_note: "No round-1 or round-2 finding. Synthesis review: the only locator is assistant text, so the evidence is downgraded to E3; no SPEC-check tool result exists in the entry. Carrier named."
  status: active

- id: L-DATA-REPAIR-01
  title: Prove a data repair on a copy, restrict fields and prove reachability
  class: B_CONDITIONAL
  scope: global
  trigger: A migration, backfill or repair writes to existing data.
  rule_or_guidance: Copy the data to an isolated location and hash the original before and after. Run the repair on the copy and reconcile total counts. Write only fields on an explicit whitelist; do not let a repair expand a field's meaning. Add a test that starts from already-processed data and enters through the real repair entry point, not a private helper.
  aliases: [L-253a6-13, L-253a6-22, L-253a6-04]
  evidence:
    - session: 01a253a6-b64d-7000-ba20-069b4344f1e7
      message_index: 1012
      timestamp: 2026-12-08T07:21:56.065Z
      role: toolResult
      quote: "after started_at nonnull=79"
      strength: E1_DIRECT
    - session: 01a253a6-b64d-7000-ba20-069b4344f1e7
      message_index: 714
      timestamp: 2026-12-08T07:05:15.118Z
      role: toolResult
      quote: "Re-sync does not re-query"
      strength: E1_DIRECT
  counter_evidence: A repair with no replayable evidence can only re-collect or stay unfixed. It must not invent a backfill.
  native_carrier: none
  carrier_note: "No shipped carrier; registry-only evidence; deferred to v0.2.0 with this entry as the source."
  review_disposition: corrected
  review_note: "Round 1 fixed L-253a6-04 to the review verdict #714. L-253a6-13 and L-253a6-22 had no review finding and were merged in. Synthesis review: carrier marked as skill-category."
  status: active

- id: L-REHEARSAL-01
  title: Merge multiple accepted tickets on a rehearsal branch first
  class: B_CONDITIONAL
  scope: project
  trigger: Several accepted tickets share docs or source files and are about to merge into integration.
  rule_or_guidance: Create a rehearsal worktree and merge in dependency order. Run cargo check --all-targets and resolve semantic conflicts there. Record the conflict recipe, then perform the real merge. Rehearsal is not the final gate.
  aliases: [L-25650-17]
  evidence:
    - session: 01a25650-994d-7000-a122-0343ae6b0604
      message_index: 930
      timestamp: 2026-12-08T18:02:16.013Z
      role: toolResult
      quote: "rehearsal/fv2-integration"
      strength: E1_DIRECT
  counter_evidence: A single ticket does not need a rehearsal branch. A rehearsal without the unfinished tickets is not final proof.
  native_carrier: memory
  carrier_note: "memory/memory-seed/notes/engineering/git-and-recovery.md line 21."
  review_disposition: confirmed
  review_note: "No review finding. Kept at B/E1. Synthesis review: carrier named."
  status: active

- id: L-EFFECTIVE-ROUTING-01
  title: Owner intent and config defaults do not prove the effective model route
  class: B_CONDITIONAL
  scope: tool
  trigger: A model or provider is chosen from an Owner instruction, a default model or a fallback chain.
  rule_or_guidance: Read the category chain that actually runs. Record the requested model, the resolved model and the model in the child record. A default model or an Owner instruction can be overridden by a category chain. Verify access with a real output. Treat the model names and quota state as transient.
  aliases: [reflection-model-resolution]
  evidence:
    - session: research/NATIVE-COMMAND-EXPERIMENTS.md
      message_index: "§5.2-5.3, reflection-run-156"
      timestamp: 2026-12-09
      role: file
      quote: "opencode-go/minimax-m3"
      strength: E1_DIRECT
  counter_evidence: A one-off model substitution can be legitimate when the Owner approves it. It remains transient and must be recorded with its cost to review independence.
  native_carrier: memory
  carrier_note: "memory/memory-seed/notes/engineering/context-and-orchestration.md line 37."
  review_disposition: confirmed
  review_note: Added after the synthesis verification; reviewed in this repair (2026-12-09). It postdates the session reports, so no round-1 or round-2 session review covered it. This repair checked the file locator and quote in research/NATIVE-COMMAND-EXPERIMENTS.md sections 5.2-5.3, the B_CONDITIONAL class, the tool scope and the memory carrier in memory/memory-seed/notes/engineering/context-and-orchestration.md. It is recorded in CONFLICT-RESOLUTION CR-23.
  status: active

- id: L-KIND-SEPARATION-01
  title: Separate computation kind from publication kind
  class: B_CONDITIONAL
  scope: global
  trigger: A producer computes a result and a publisher records an artifact, and the two use the same enum field.
  rule_or_guidance: Name the two axes separately. Keep the computed body unchanged. Define a compatibility table of legal transitions. Record the publication kind in the artifact and receipt. Add end-to-end tests for first publish, retry, conflict and an illegal transition.
  aliases: [L-24b91-10]
  evidence:
    - session: 01a24b91-8150-7000-93b9-9c1968c46be2
      message_index: 740
      timestamp: 2026-12-07T06:17:24.464Z
      role: user
      quote: "不增加 Rust CLI 发布 kind 参数"
      strength: E1_DIRECT
  counter_evidence: If one component owns both computation and publication, a single kind may be correct. The split is for two components with different write authority.
  native_carrier: none
  carrier_note: "No shipped carrier; registry-only evidence; deferred to v0.2.0 with this entry as the source."
  review_disposition: confirmed
  review_note: "Round 2 confirmed the Owner decision at #740. The synthesis kept it at B_CONDITIONAL."
  status: active

- id: L-PROTOTYPE-TRIAGE-01
  title: Prototype scope needs explicit triage and a debt register
  class: B_CONDITIONAL
  scope: global
  trigger: The Owner cuts scope to a runnable prototype and accepts deferred debt.
  rule_or_guidance: Classify every review finding as a prototype blocker, a deferred hardening item, or an optional improvement. Fix only the blockers. Record each deferred item with its real severity, impact, prototype usage limit and fix direction. Never mark a deferred item FIXED, and never claim the frozen contract was formally accepted. Keep completed security fixes.
  aliases: [L-24b91-07]
  evidence:
    - session: 01a24b91-8150-7000-93b9-9c1968c46be2
      message_index: 830
      timestamp: 2026-12-07T06:24:38.468Z
      role: user
      quote: "不得将延后问题标记为 FIXED"
      strength: E1_DIRECT
  counter_evidence: The policy can hide a real defect if the implementer classifies its own work. The reviewer must classify independently, and security fixes stay outside the debt register.
  native_carrier: agreement
  carrier_note: Agreement commit path on a durable identity is UNVERIFIED (matrix U05); keep the rule in AGENTS as well.
  review_disposition: confirmed
  review_note: No review finding. The Owner quote is direct and the report already labels it B_CONDITIONAL.
  status: active
```

### 4.3 C_PREFERENCE

```yaml
- id: L-PHASE-GATE-01
  title: Keep work inside the authorized phase
  class: C_PREFERENCE
  scope: project
  trigger: The Owner authorizes one phase and withholds the next.
  rule_or_guidance: Treat the current message's allow and forbid list as a hard boundary. Deliver the current artifact and stop. Do not start implementation, merge a PR or execute the next acceptance until the Owner gives the next authorization phrase. Fix only confirmed defects; a suspected issue may end as UNRESOLVED_SUSPECTED. Do not expand the architecture to chase a suspected defect.
  aliases: [L-24705-01, L-253a6-18]
  evidence:
    - session: 01a24705-c544-7000-8d43-d2ef1ee1a6a7
      message_index: 729
      timestamp: 2026-12-06T08:10:36.849Z
      role: user
      quote: "不开始实施"
      strength: E1_DIRECT
  counter_evidence: If the same message authorizes the next phase, the rule does not apply.
  native_carrier: AGENTS
  review_disposition: confirmed
  review_note: Round 1 confirmed the quote and locator.
  status: active

- id: L-CITED-REVIEW-01
  title: Re-review only the cited findings on a revision
  class: C_PREFERENCE
  scope: project
  trigger: A bounded set of review findings has been fixed.
  rule_or_guidance: Give the reviewer the prior finding, the before and after diff, new tests and the final HEAD. Ask for a delta verdict, not a full re-audit. If the change crosses a public contract or several modules, widen the review.
  aliases: [L-24705-03]
  evidence:
    - session: 01a24705-c544-7000-8d43-d2ef1ee1a6a7
      message_index: 729
      timestamp: 2026-12-06T08:10:36.849Z
      role: user
      quote: "无需再启动三路全面独立审查"
      strength: E2_REPEATED
  counter_evidence: A delta review covers only the cited findings. A cross-cutting change still needs the full graph check.
  native_carrier: skill
  carrier_note: "Named skill: review-repair-acceptance. Hard rule 1 covers delta review on a new SHA. N55: the six skills were not exercised in these sessions."
  review_disposition: confirmed
  review_note: "Round 1 confirmed both locators (#729 and #1086). Synthesis review: carrier named."
  status: active

- id: L-REVIEW-PROVENANCE-01
  title: Record review provenance truthfully, including missing verdicts
  class: C_PREFERENCE
  scope: project
  trigger: A reviewer times out, is cancelled, or cannot run the requested check.
  rule_or_guidance: Record reviewer, baseline SHA, verdict and limitation. Record INCONCLUSIVE and the limitation when the check did not run, never APPROVE. Do not turn a self-check into an independent verdict. State what was actually checked.
  aliases: [L-24705-02]
  evidence:
    - session: 01a24705-c544-7000-8d43-d2ef1ee1a6a7
      message_index: 729
      timestamp: 2026-12-06T08:10:36.849Z
      role: user
      quote: "不虚报历史审查结果"
      strength: E1_DIRECT
  counter_evidence: Recording a gap does not fill it. The Owner still decides whether to accept the risk.
  native_carrier: agreement
  carrier_note: Agreement commit path on a durable identity is UNVERIFIED (matrix U05); keep the rule in AGENTS as well.
  review_disposition: confirmed
  review_note: Round 1 confirmed the Owner quote.
  status: active

- id: L-EVIDENCE-LEVEL-01
  title: Match the evidence level to the acceptance claim
  class: C_PREFERENCE
  scope: project
  trigger: A requirement has both a narrow probe and a full business chain.
  rule_or_guidance: Assign each requirement one final acceptance owner and scenario. A frequency probe cannot close a business-loop requirement. If the required evidence is missing, keep the requirement UNVERIFIED.
  aliases: [L-24705-04]
  evidence:
    - session: 01a24705-c544-7000-8d43-d2ef1ee1a6a7
      message_index: 729
      timestamp: 2026-12-06T08:10:36.849Z
      role: user
      quote: "二者不能相互替代"
      strength: E1_DIRECT
  counter_evidence: A low-level probe still supports a low-level claim. The rule forbids over-claiming, not probing.
  native_carrier: AGENTS
  review_disposition: confirmed
  review_note: Round 1 confirmed the quote and locator.
  status: active

- id: L-CONTINUE-GOAL-01
  title: Absorb new constraints and continue; do not replan or re-execute completed work
  class: C_PREFERENCE
  scope: global
  trigger: A status check or a mid-run Owner constraint arrives during an active goal.
  rule_or_guidance: Answer the specific question from existing records and continue. Map a new constraint onto the current plan and ledger. Do not pause, replan, re-open completed tickets, or redo a review already bound to the current SHA. Stop only for an Owner-only decision or a destructive action.
  aliases: [L-24ae2-19, L-24b91-14, L-250fe-16, L-253a6-19, L-25650-06]
  evidence:
    - session: 01a24ae2-fab1-7000-b023-0feea5c83a8f
      message_index: 503
      timestamp: 2026-12-06T12:52:53.214Z
      role: user
      quote: "不中断当前 Goal"
      strength: E2_REPEATED
    - session: 01a250fe-2416-7000-83b4-43bbaffe12aa
      message_index: 87
      timestamp: 2026-12-07T16:52:42.076Z
      role: user
      quote: "不要因为这项补充重新规划整个工程"
      strength: E1_DIRECT
    - session: 01a24b91-8150-7000-93b9-9c1968c46be2
      message_index: 740
      timestamp: 2026-12-07T06:17:24.464Z
      role: user
      quote: "保持当前 Goal，不中断其他施工，不重新规划"
      strength: E2_REPEATED
  counter_evidence: A new constraint that contradicts the architecture, or an external blocker, can require a stop. The report must say why.
  native_carrier: agreement
  carrier_note: Agreement commit path on a durable identity is UNVERIFIED (matrix U05); keep the rule in AGENTS as well.
  review_disposition: corrected
  review_note: "Round 1 fixed L-24ae2-19 from five repeats to four direct repeats and cited #1015 separately. Round 2 confirmed L-24b91-14. L-250fe-16 and L-253a6-19 and L-25650-06 were merged in."
  status: active

- id: L-STATUS-REPORT-01
  title: Status reports are ticket-level and give every confirmed defect an explicit disposition
  class: C_PREFERENCE
  scope: global
  trigger: The Owner asks where the work stands, or a defect list is larger than the current scope.
  rule_or_guidance: Report done, partially done, in progress with real commit counts, not started, and blocked. Say merged is not accepted and name the missing evidence. Give every confirmed defect an explicit disposition of this round, deferred, or Owner decision in the plan or handoff, not only in the final report.
  aliases: [L-24b91-13, L-250fe-28, L-253a6-23]
  evidence:
    - session: 01a24b91-8150-7000-93b9-9c1968c46be2
      message_index: 547
      timestamp: 2026-12-07T05:37:34.469Z
      role: user
      quote: "哪些是在做，进度怎么样"
      strength: E1_DIRECT
    - session: 01a250fe-2416-7000-83b4-43bbaffe12aa
      message_index: 4856
      timestamp: 2026-12-08T11:15:55.690Z
      role: user
      quote: "做完了吗"
      strength: E1_DIRECT
    - session: 01a253a6-b64d-7000-ba20-069b4344f1e7
      message_index: 692
      timestamp: 2026-12-08T07:03:21.656Z
      role: user
      quote: "CONFIRMED-05"
      strength: E1_DIRECT
    - session: 01a253a6-b64d-7000-ba20-069b4344f1e7
      message_index: 671
      timestamp: 2026-12-08T07:01:28.247Z
      role: assistant
      quote: "保留给 Owner 决定"
      strength: E3_INFERRED
  counter_evidence: A one-line status request in a small task does not need a full table.
  native_carrier: agreement
  carrier_note: Agreement commit path on a durable identity is UNVERIFIED (matrix U05); keep the rule in AGENTS as well.
  review_disposition: corrected
  review_note: "Round 1 rewrote L-253a6-23 as an explicit disposition and added #671. Round 2 confirmed L-250fe-28 and L-24b91-13. The synthesis merged the three near-duplicates. Synthesis review: #671 is now in the evidence block as an assistant E3 locator."
  status: active

- id: L-NO-IDLE-01
  title: Do not idle while a review runs; dispatch safe independent work
  class: C_PREFERENCE
  scope: global
  trigger: A review is running and another ticket has no file or semantic dependency.
  rule_or_guidance: Check the ready list and dispatch safe independent work. Keep the review lane free. If lane capacity blocks dispatch, report the capacity limit instead of manufacturing preparation. Report a blocker with its evidence and the smallest unblock action.
  aliases: [L-24ae2-20, L-25650-07]
  evidence:
    - session: 01a24ae2-fab1-7000-b023-0feea5c83a8f
      message_index: 588
      timestamp: 2026-12-06T13:18:37.604Z
      role: user
      quote: "不允许无意义等待审查结束"
      strength: E1_DIRECT
    - session: 01a25650-994d-7000-a122-0343ae6b0604
      message_index: 1274
      timestamp: 2026-12-09T01:49:59.417Z
      role: user
      quote: "不允许静默等待或无限轮询"
      strength: E1_DIRECT
  counter_evidence: The lane cap can make dispatch impossible. The task is to report that limit, not to fake work.
  native_carrier: agreement
  carrier_note: Agreement commit path on a durable identity is UNVERIFIED (matrix U05); keep the rule in AGENTS as well.
  review_disposition: confirmed
  review_note: Round 1 confirmed L-24ae2-20. L-25650-07 was merged in as the blocker-reporting case.
  status: active

- id: L-UNKNOWN-01
  title: Unknown over guess; no fabricated measurements and no global tuning from one anomaly
  class: C_PREFERENCE
  scope: global
  trigger: A status, retrospective or diagnosis lacks a measured value.
  rule_or_guidance: Use the existing logs and mark unmeasured items unknown. Do not invent speedup multiples, completion times or missing timestamps. Do not treat a stage summary as a root cause. A single timeout or network jitter does not justify raising every timeout or lowering every retry.
  aliases: [L-24ae2-21, L-253a6-15, L-253a6-17]
  evidence:
    - session: 01a24ae2-fab1-7000-b023-0feea5c83a8f
      message_index: 521
      timestamp: 2026-12-06T12:58:57.428Z
      role: user
      quote: "没有测量数据的项目标记 unknown"
      strength: E2_REPEATED
    - session: 01a253a6-b64d-7000-ba20-069b4344f1e7
      message_index: 3
      timestamp: 2026-12-08T03:16:09.884Z
      role: user
      quote: "不要仅根据阶段性汇报猜测根因"
      strength: E1_DIRECT
    - session: 01a253a6-b64d-7000-ba20-069b4344f1e7
      message_index: 3
      timestamp: 2026-12-08T03:16:09.884Z
      role: user
      quote: "不能因为单次集中超时就直接提高全部超时参数"
      strength: E1_DIRECT
  counter_evidence: If the same endpoint fails repeatedly, a local override is justified. The rule forbids a single occurrence and a global change.
  native_carrier: memory
  carrier_note: "memory/memory-seed/notes/engineering/delivery.md line 26 (unknown, no invented values, stage summary is not a root cause); memory/memory-seed/system/owner-preferences.md line 15 (unknown over guess, no global tuning from one anomaly). rules/quality-gates.md#QUAL-007 covers only the delivery-state subset."
  review_disposition: confirmed
  review_note: Round 1 confirmed the C_PREFERENCE set and the repeat count. The three lessons were merged by meaning.
  status: active

- id: L-PARALLEL-MEANING-01
  title: Effective parallelism means tickets progressing, not agents running
  class: C_PREFERENCE
  scope: global
  trigger: The Owner asks for more parallel work.
  rule_or_guidance: Count tickets with a live implementation or review, not child processes. Dispatch only independent file scopes. If only four routes are safe, report four and explain why six would require shared-file conflicts or duplicate reviews.
  aliases: [L-24ae2-22]
  evidence:
    - session: 01a24ae2-fab1-7000-b023-0feea5c83a8f
      message_index: 1015
      timestamp: 2026-12-06T15:22:46.258Z
      role: user
      quote: "不为凑数量而制造重复审查"
      strength: E1_DIRECT
  counter_evidence: Genuinely serial work honestly reports one effective ticket.
  native_carrier: agreement
  carrier_note: Agreement commit path on a durable identity is UNVERIFIED (matrix U05); keep the rule in AGENTS as well.
  review_disposition: confirmed
  review_note: Round 1 confirmed the quote and role.
  status: active

- id: L-OBSERVE-ONLY-01
  title: In an observation task, detect and record; do not repair or intervene
  class: C_PREFERENCE
  scope: project
  trigger: The task is a live trial, read-only acceptance or fault observation window.
  rule_or_guidance: "Write the mode into the work constraints. Record the phenomenon, time, evidence, impact and classification. Do not fix product code, retry a failed round or hand-fill data. Ask before any intervention. A safety incident, data corruption or credential leak is an exception: stop the bleeding, then report and ask."
  aliases: [L-25081-20]
  evidence:
    - session: 01a25081-1323-7000-b278-e10b4c70febf
      message_index: 405
      timestamp: 2026-12-07T15:46:04.379Z
      role: user
      quote: "无需修复和干预故障"
      strength: E1_DIRECT
  counter_evidence: The retained watchdog in the same session shows the boundary can blur. It was disclosed, not itemized and confirmed; see CR-19.
  native_carrier: none
  carrier_note: "No shipped carrier; registry-only evidence; deferred to v0.2.0 with this entry as the source."
  review_disposition: confirmed
  review_note: Round 1 confirmed the Owner quote and full sentence.
  status: active

- id: L-PRESERVE-EVIDENCE-01
  title: Preserve key events and write a recovery verification plan
  class: C_PREFERENCE
  scope: project
  trigger: A restart, close, disk stop, schedule interruption or other key event occurs.
  rule_or_guidance: Write the timeline, evidence paths, impact and recovery check into a persistent file. Include the SQL or metric that decides recovery and what can and cannot be backfilled. Read that file at the start of the next session.
  aliases: [L-25081-21]
  evidence:
    - session: 01a25081-1323-7000-b278-e10b4c70febf
      message_index: 326
      timestamp: 2026-12-07T14:57:59.634Z
      role: user
      quote: "保留一下证据"
      strength: E1_DIRECT
  counter_evidence: A minor event needs one page, not a long report.
  native_carrier: none
  carrier_note: "No shipped carrier; registry-only evidence; deferred to v0.2.0 with this entry as the source."
  review_disposition: confirmed
  review_note: Round 1 confirmed the quote.
  status: active

- id: L-DENOMINATORS-01
  title: Never mix different success-rate denominators
  class: C_PREFERENCE
  scope: project
  trigger: A report contains more than one success rate.
  rule_or_guidance: State numerator and denominator for each rate. Separate planned-opportunity execution, executed-round completeness and request success. Put the definitions in a table at the top and repeat them in the archive index.
  aliases: [L-25081-22]
  evidence:
    - session: 01a25081-1323-7000-b278-e10b4c70febf
      message_index: 1541
      timestamp: 2026-12-08T06:53:20.803Z
      role: user
      quote: "不得混淆三个分母"
      strength: E1_DIRECT
  counter_evidence: A report with one rate still needs its numerator and denominator written out.
  native_carrier: none
  carrier_note: "No shipped carrier; registry-only evidence; deferred to v0.2.0 with this entry as the source."
  review_disposition: confirmed
  review_note: "Round 1 confirmed the quote. Synthesis review: carrier marked as skill-category."
  status: active

- id: L-ARCHIVE-CLEANUP-01
  title: Archive only evidence; do not delete branches, move tags or change product code
  class: C_PREFERENCE
  scope: project
  trigger: A trial evidence archive or a final workspace cleanup is requested.
  rule_or_guidance: Open a separate archive branch from the tested baseline. Add only the evidence directory. Verify the parent, file list and absence of product changes. Do not merge the archive branch. Do not delete existing branches, worktrees or protection refs. Do not move a release tag or introduce a product code change during cleanup.
  aliases: [L-25081-23, L-25081-16, L-25650-09]
  evidence:
    - session: 01a25081-1323-7000-b278-e10b4c70febf
      message_index: 1541
      timestamp: 2026-12-08T06:53:20.803Z
      role: user
      quote: "不删除任何既有分支"
      strength: E1_DIRECT
    - session: 01a25650-994d-7000-a122-0343ae6b0604
      message_index: 1524
      timestamp: 2026-12-09T03:03:56.010Z
      role: user
      quote: "不得因清理引入任何产品代码变化"
      strength: E1_DIRECT
  counter_evidence: An Owner can explicitly authorize a cleanup that deletes branches. Even then, list the items and delete only the authorized paths.
  native_carrier: agreement
  carrier_note: Agreement commit path on a durable identity is UNVERIFIED (matrix U05); keep the rule in AGENTS as well.
  review_disposition: confirmed
  review_note: Round 1 confirmed L-25081-23. L-25650-09 was merged in as the product-code and tag protection case.
  status: active

- id: L-PARALLEL-ISOLATION-01
  title: Do not disturb another parallel workflow
  class: C_PREFERENCE
  scope: project
  trigger: Several worktrees, trials or services run at the same time.
  rule_or_guidance: Check process, open files and mtime before touching a shared directory. Record first. Ask for path-level authorization before any cleanup. Do not enter another session's worktree, delete its cache or stop its service.
  aliases: [L-25081-24, L-253a6-20]
  evidence:
    - session: 01a25081-1323-7000-b278-e10b4c70febf
      message_index: 2
      timestamp: 2026-12-07T12:37:01.898Z
      role: custom
      quote: "不得干扰正在并行进行的"
      strength: E1_DIRECT
  counter_evidence: An Owner-authorized cleanup can touch a shared cache. The authorization must name the paths.
  native_carrier: AGENTS
  review_disposition: corrected
  review_note: Round 1 fixed the source label to role=custom, custom_type=goal-continuation. The quote is the Owner GOAL text, not a direct chat turn.
  status: active

- id: L-MODEL-TABLE-01
  title: The model table is the Owner's; substitution is the Owner's decision
  class: C_PREFERENCE
  scope: project
  trigger: A designated implementation or review model is unavailable.
  rule_or_guidance: Use the Owner's table. Ask before substituting a model. Record the actual model ID and effort. If the substitution consumes a model reserved for final review, state that cost before starting. Keep the specific model names and quota state transient.
  aliases: [L-250fe-17, L-253a6-21]
  evidence:
    - session: 01a250fe-2416-7000-83b4-43bbaffe12aa
      message_index: 4778
      timestamp: 2026-12-08T10:20:32.507Z
      role: user
      quote: "不要用carbon 用neon"
      strength: E1_DIRECT
    - session: 01a253a6-b64d-7000-ba20-069b4344f1e7
      message_index: 3
      timestamp: 2026-12-08T03:16:09.884Z
      role: user
      quote: "不消耗最终审查额度"
      strength: E1_DIRECT
  counter_evidence: The Owner can override the table for one round. That override is transient, not a new table.
  native_carrier: agreement
  carrier_note: Agreement commit path on a durable identity is UNVERIFIED (matrix U05); keep the rule in AGENTS as well.
  review_disposition: confirmed
  review_note: Round 2 confirmed L-250fe-17 and recorded the task-book scope. L-253a6-21 is a one-off final-review quota instruction, correctly project-scoped.
  status: active

- id: L-REAL-PLATFORM-01
  title: Prefer real platform machines; local equivalence is not cloud CI
  class: C_PREFERENCE
  scope: project
  trigger: A platform-specific path needs evidence, or cloud CI cannot start.
  rule_or_guidance: When the Owner provides a real machine, run the full suite there instead of waiting for CI. Use local native execution in place of cloud CI only with explicit Owner authorization, the same SHA and tree, and the LOCAL_NATIVE_CI_EQUIVALENT label. Preserve the cloud red and never claim GitHub Actions passed.
  aliases: [L-250fe-19, L-25650-18, L-25650-05]
  evidence:
    - session: 01a250fe-2416-7000-83b4-43bbaffe12aa
      message_index: 4587
      timestamp: 2026-12-08T09:43:13.467Z
      role: user
      quote: "可以不等acitions"
      strength: E1_DIRECT
    - session: 01a25650-994d-7000-a122-0343ae6b0604
      message_index: 1271
      timestamp: 2026-12-09T01:49:15.764Z
      role: user
      quote: "不得声称 GitHub Actions 已通过"
      strength: E1_DIRECT
  counter_evidence: A real machine does not replace a real business slot. Two machines with different test counts do not prove equal coverage.
  native_carrier: memory
  carrier_note: "memory/memory-seed/notes/engineering/platform-validation.md line 20."
  review_disposition: confirmed
  review_note: Round 1 confirmed L-25650-18. L-250fe-19 and L-25650-05 were merged in. The dual-platform count gap stays deferred in G.
  status: active

- id: L-LOCAL-RECORDS-01
  title: Search local records before declaring data missing; old reports may be disposable but rules are durable
  class: C_PREFERENCE
  scope: global
  trigger: A legacy sample or report is missing from the repository, or a parity requirement depends on old reports.
  rule_or_guidance: Check the Owner's local legacy repository, local state, reports and push history before saying the data does not exist. If the Owner says the old reports are disposable, preserve the business rules and formulas in tests and drop numerical parity. Record the decision as an addendum, not a silent edit.
  aliases: [L-24b91-17, L-24b91-18]
  evidence:
    - session: 01a24b91-8150-7000-93b9-9c1968c46be2
      message_index: 1457
      timestamp: 2026-12-07T07:37:56.508Z
      role: user
      quote: "你可以看一下本地hermes 以及本地文件"
      strength: E1_DIRECT
    - session: 01a24b91-8150-7000-93b9-9c1968c46be2
      message_index: 1473
      timestamp: 2026-12-07T07:38:29.078Z
      role: user
      quote: "历史报表可以废弃"
      strength: E1_DIRECT
  counter_evidence: If the historical numbers are the contract, they cannot be dropped by a side remark. That needs a formal Owner decision.
  native_carrier: agreement
  carrier_note: Agreement commit path on a durable identity is UNVERIFIED (matrix U05); keep the rule in AGENTS as well.
  review_disposition: confirmed
  review_note: Round 1 confirmed L-24b91-17 and L-24b91-18. The two lessons were merged because the later Owner correction defines what survives.
  status: active

- id: L-CROSS-PLATFORM-TESTS-01
  title: Do not delete a cross-platform business test because of a Windows compile error
  class: C_PREFERENCE
  scope: project
  trigger: A Windows compile error blocks a test file.
  rule_or_guidance: Classify each test as Unix-only, Windows-equivalent or dual-platform. Gate only the genuinely Unix-only implementation detail. Keep the business assertion on both platforms. Record any Windows capability gap with its manual fallback.
  aliases: [L-250fe-22]
  evidence:
    - session: 01a250fe-2416-7000-83b4-43bbaffe12aa
      message_index: 3948
      timestamp: 2026-12-08T07:45:33.087Z
      role: user
      quote: "不得只因为 Windows 编译报错就删除整项跨平台业务测试"
      strength: E1_DIRECT
  counter_evidence: A genuinely Unix-only symlink or permission test can be gated entirely. The business coverage must not disappear with it.
  native_carrier: rules
  carrier_note: "rules/quality-gates.md#QUAL-008."
  review_disposition: confirmed
  review_note: Round 2 confirmed the Owner quote and its exact 30-character length.
  status: active

- id: L-PROTECTIVE-REJECTION-01
  title: A protective refusal is correct behavior, not a defect
  class: C_PREFERENCE
  scope: project
  trigger: A capacity, rate-limit, circuit-breaker or permission guard refuses work.
  rule_or_guidance: Treat the refusal as protection, not as a product failure. Record the structured reason, exit code and external schedule evidence. Do not bypass the guard to make the statistics look complete, and do not promise a successful write under ENOSPC. Fix the observability gap without removing the protection.
  aliases: [L-253a6-16]
  evidence:
    - session: 01a253a6-b64d-7000-ba20-069b4344f1e7
      message_index: 3
      timestamp: 2026-12-08T03:16:09.884Z
      role: user
      quote: "低容量时拒绝采集是正确行为"
      strength: E1_DIRECT
  counter_evidence: A protective refusal that is invisible will be mistaken for a missed schedule. Add diagnostics; do not delete the guard.
  native_carrier: AGENTS
  review_disposition: confirmed
  review_note: Round 1 confirmed the Owner quote. The synthesis kept it as a separate C preference rather than folding it into observe-only.
  status: active
```

### 4.4 D_LESSON

```yaml
- id: L-PLAN-GRAPH-01
  title: Derive and merge every gating edge before declaring a plan executable
  class: D_LESSON
  scope: global
  trigger: A multi-ticket plan shares files or has acceptance dependencies.
  rule_or_guidance: Derive HARD, INTERFACE and FILE edges from the ticket declarations. Add an edge when acceptance needs another ticket's output, or move the assertion to the owning ticket. Merge all edge types and run a topology check over every ticket. A hand-written matrix and a HARD+INTERFACE-only graph are not proof.
  aliases: [L-24705-07, L-24705-08, L-24705-09]
  evidence:
    - session: 01a24705-c544-7000-8d43-d2ef1ee1a6a7
      message_index: 1086
      timestamp: 2026-12-06T09:59:41.810Z
      role: user
      quote: "不足以证明实际施工不存在死锁"
      strength: E1_DIRECT
    - session: 01a24705-c544-7000-8d43-d2ef1ee1a6a7
      message_index: 321
      timestamp: 2026-12-05T17:10:44.517Z
      role: custom
      quote: "claim is false"
      strength: E2_REPEATED
  counter_evidence: A frozen contract document can serve as an interface without a HARD edge. The graph must not add edges it cannot justify.
  native_carrier: skill
  carrier_note: "Named skill: engineering-delivery. Step 5 merges HARD, INTERFACE, FILE and ACCEPTANCE edges. N55: the six skills were not exercised in these sessions."
  review_disposition: corrected
  review_note: "Round 1 confirmed L-24705-07 and L-24705-08 and fixed the second locator. The three near-duplicates were merged. Synthesis review: #321 role corrected to custom; carrier named."
  status: active

- id: L-APPROVAL-STATE-01
  title: Keep one authoritative approval state; use an addendum for frozen documents
  class: D_LESSON
  scope: global
  trigger: A frozen document still says unapproved while a later Owner decision approves it.
  rule_or_guidance: Add a linked approval addendum with the approving SHA and scope. Link it from every entry point. Do not edit the frozen text, and do not fabricate a retrospective review record. Do not let two approval states coexist.
  aliases: [L-24705-10, L-24b91-15]
  evidence:
    - session: 01a24705-c544-7000-8d43-d2ef1ee1a6a7
      message_index: 318
      timestamp: 2026-12-05T17:09:04.973Z
      role: custom
      quote: "SPEC is not approved"
      strength: E1_DIRECT
  counter_evidence: If the frozen document can be edited and the Owner authorizes a revision, issue a new revision instead of an addendum.
  native_carrier: memory
  carrier_note: "memory/memory-seed/notes/engineering/delivery.md line 20."
  review_disposition: corrected
  review_note: "Round 1 confirmed the locator. Synthesis review: #318 role corrected to custom."
  status: active

- id: L-DERIVE-LEDGER-01
  title: Derive facts from plan plus evidence before adding a ledger
  class: D_LESSON
  scope: global
  trigger: A planned opportunity, missed slot or busy state has no run row.
  rule_or_guidance: Freeze the plan and config. Compute expected opportunities. Reconcile with OS logs, actual runs and attempts. Add a minimal source marker to real rows. Do not pre-write fake runs or add a second state machine.
  aliases: [L-24705-05]
  evidence:
    - session: 01a24705-c544-7000-8d43-d2ef1ee1a6a7
      message_index: 729
      timestamp: 2026-12-06T08:10:36.849Z
      role: user
      quote: "第二套运行状态机"
      strength: E1_DIRECT
  counter_evidence: If the platform provides no reliable plan or OS log, a minimal persistent opportunity record may be necessary. State the exception.
  native_carrier: none
  carrier_note: "No shipped carrier; registry-only evidence; deferred to v0.2.0 with this entry as the source."
  review_disposition: corrected
  review_note: "L-24705-06 is the obsolete first design; it is preserved as L-OBSOLETE-OPPORTUNITY-LEDGER-01 and is not loaded. L-24705-05 stays active as the replacement rule. Synthesis review: carrier marked as skill-category."
  status: active

- id: L-ONE-MODEL-01
  title: Use one data model and one renderer for a large document set; generate from a script file
  class: D_LESSON
  scope: global
  trigger: Dozens of interlinked tickets or documents must stay consistent.
  rule_or_guidance: Keep the ticket data in one source. Render every document from it. Run a machine check for counts, edges and coverage. Do not hand-edit generated files. Put multi-line generators in a script file, not an inline eval string.
  aliases: [L-24705-16, L-24705-13]
  evidence:
    - session: 01a24705-c544-7000-8d43-d2ef1ee1a6a7
      message_index: 1098
      timestamp: 2026-12-06T10:01:13.743Z
      role: toolResult
      quote: "rows=192 a=83"
      strength: E1_DIRECT
    - session: 01a24705-c544-7000-8d43-d2ef1ee1a6a7
      message_index: 158
      timestamp: 2026-12-05T16:54:44.562Z
      role: toolResult
      quote: "Unexpected identifier"
      strength: E2_REPEATED
  counter_evidence: A three-file one-off change does not need a generator.
  native_carrier: memory
  carrier_note: "memory/memory-seed/notes/engineering/context-and-orchestration.md line 15."
  review_disposition: confirmed
  review_note: "Round 1 confirmed L-24705-16. L-24705-13 was merged in as the script-file case. Synthesis review: carrier marked as skill-category."
  status: active

- id: L-WAIT-NOTIFY-01
  title: Wait on the completion notification; do not build a wait loop from repeated peeks
  class: D_LESSON
  scope: tool
  trigger: A child task, build, test suite or CI run is in flight.
  rule_or_guidance: Register a monitor or rely on the completion notification. Do one status peek only if needed. Tail the log once instead of polling the same call. After completion, kill leftover monitors and children.
  aliases: [L-24705-11, L-253a6-12, L-25650-19]
  evidence:
    - session: 01a24705-c544-7000-8d43-d2ef1ee1a6a7
      message_index: 472
      timestamp: 2026-12-05T17:21:11.846Z
      role: custom
      quote: "NEAR-IDENTICAL TOOL CALLS"
      strength: E2_REPEATED
    - session: 01a253a6-b64d-7000-ba20-069b4344f1e7
      message_index: 544
      timestamp: 2026-12-08T06:45:34.463Z
      role: custom
      quote: "IDENTICAL TOOL CALLS"
      strength: E2_REPEATED
    - session: 01a25650-994d-7000-a122-0343ae6b0604
      message_index: 1339
      timestamp: 2026-12-09T02:00:06.691Z
      role: assistant
      quote: "task_output"
      strength: E2_REPEATED
  counter_evidence: A tool without completion notifications needs bounded polling with a changed parameter or backoff.
  native_carrier: AGENTS
  review_disposition: corrected
  review_note: "Round 1 confirmed L-24705-11. L-253a6-12 and L-25650-19 were merged in. Round 2 moved L-250fe-12 but that is a different lesson. Synthesis review: #472 and #544 roles corrected to custom."
  status: active

- id: L-DELEGATE-PREFLIGHT-01
  title: Verify the delegate can execute the check before assigning it
  class: D_LESSON
  scope: tool
  trigger: A reviewer or worker is asked to run a checker.
  rule_or_guidance: State the commands and environment in the brief. Ask the delegate to confirm it can execute them. If its shell is read-only, run the checker in the main session and give the delegate the output for static review. Change the method after two identical failures.
  aliases: [L-24705-12]
  evidence:
    - session: 01a24705-c544-7000-8d43-d2ef1ee1a6a7
      message_index: 1030
      timestamp: 2026-12-06T09:50:24.462Z
      role: toolResult
      quote: "restricted to read-only"
      strength: E1_DIRECT
  counter_evidence: A static reviewer can still find traceability defects. It cannot replace the only execution evidence.
  native_carrier: memory
  carrier_note: "memory/memory-seed/notes/engineering/context-and-orchestration.md line 30."
  review_disposition: confirmed
  review_note: "Round 1 confirmed the locator. Synthesis review: carrier marked as skill-category."
  status: active

- id: L-HOOK-BYPASS-01
  title: Investigate and record a hook bypass; never make it silent
  class: D_LESSON
  scope: global
  trigger: A commit hook blocks work because it references a missing gate.
  rule_or_guidance: Read the hook and check the referenced files. Decide whether the check is real. If it is orphaned, record it and disable or rename explicitly. If it is real, satisfy it. Do not use --no-verify silently.
  aliases: [L-24b91-21]
  evidence:
    - session: 01a24b91-8150-7000-93b9-9c1968c46be2
      message_index: 951
      timestamp: 2026-12-07T06:39:15.298Z
      role: custom
      quote: "--no-verify"
      strength: E1_DIRECT
  counter_evidence: A genuinely orphaned hook did not skip a working check. The bypass still needs a record.
  native_carrier: hook
  carrier_note: "No hook is shipped or installed; hook runtime execution is UNVERIFIED (matrix U15)."
  fallback_carrier: rules
  fallback_note: "rules/git-safety.md#GIT-007."
  review_disposition: corrected
  review_note: "Round 2 moved L-24b91-21 from assistant #955 to the worker wake #951."
  status: active

- id: L-IDENTITY-KEYS-01
  title: Producer and consumer identity keys must match; add a self-visibility test
  class: D_LESSON
  scope: project
  trigger: A component writes an artifact and the same or another component reads it back by identity.
  rule_or_guidance: List the write key and the read key and align them. Add a test that runs two rounds in one slot and proves the second round sees the first, without duplicate publish or delivery. A recompute path that is intentionally separate needs an explicit reader.
  aliases: [L-250fe-23]
  evidence:
    - session: 01a250fe-2416-7000-83b4-43bbaffe12aa
      message_index: 3434
      timestamp: 2026-12-08T06:30:03.631Z
      role: toolResult
      quote: "永远看不见自己的发布"
      strength: E1_DIRECT
  counter_evidence: An intentionally separate recompute path can use different keys. It must have a named reader.
  native_carrier: none
  carrier_note: "No shipped carrier; registry-only evidence; deferred to v0.2.0 with this entry as the source."
  review_disposition: corrected
  review_note: "Round 2 moved L-250fe-23 from assistant #3369 to the memory-save tool result #3434 and recorded the gate verdict #3063 F2 as the stronger source. Synthesis review: carrier marked as skill-category."
  status: active

- id: L-TEST-COUNT-01
  title: Reconcile a test-count change by function name and subtest, not by the total
  class: D_LESSON
  scope: global
  trigger: A test suite total changes after a cleanup or refactor.
  rule_or_guidance: Export the test function names, diff them, and expand subtests. A legal rename explains a count change. Only a missing function is lost coverage. Record the mapping.
  aliases: [L-250fe-24]
  evidence:
    - session: 01a250fe-2416-7000-83b4-43bbaffe12aa
      message_index: 748
      timestamp: 2026-12-07T17:57:20.259Z
      role: toolResult
      quote: "test defs at RED"
      strength: E1_DIRECT
  counter_evidence: A commit that explicitly deletes tests is different. The rule is for an unexplained count change.
  native_carrier: none
  carrier_note: "No shipped carrier; registry-only evidence; deferred to v0.2.0 with this entry as the source."
  review_disposition: corrected
  review_note: "Round 2 moved L-250fe-24 from assistant #749 to the tool result #748. Synthesis review: carrier named."
  status: active

- id: L-ONE-QUESTION-01
  title: Ask one precise question at a time when the Owner must unblock you
  class: D_LESSON
  scope: global
  trigger: A credential, username, key or authorization is missing.
  rule_or_guidance: Probe read-only first. Find the single missing fact. Ask one question that can be answered in one line, with a recommended default. Validate the answer immediately. Do not bundle unrelated conditions.
  aliases: [L-250fe-25]
  evidence:
    - session: 01a250fe-2416-7000-83b4-43bbaffe12aa
      message_index: 4559
      timestamp: 2026-12-08T09:38:52.162Z
      role: user
      quote: "是用户名"
      strength: E1_DIRECT
  counter_evidence: A batch cleanup needs a numbered list. The rule is about a single missing fact, not every message.
  native_carrier: memory
  carrier_note: "memory/memory-seed/notes/engineering/context-and-orchestration.md line 31."
  review_disposition: corrected
  review_note: "No review finding. The locator was already direct. Synthesis review: #4559 role corrected to user."
  status: active

- id: L-WINDOWS-API-01
  title: Windows platform API facts that break POSIX assumptions
  class: D_LESSON
  scope: tool
  trigger: Code calls GetDiskFreeSpaceExW, os.O_NOFOLLOW, or unlinks a file while a handle is open.
  rule_or_guidance: Pass a directory path to GetDiskFreeSpaceExW; a file or missing path gives os error 267. Use a platform abstraction instead of os.O_NOFOLLOW. Close a handle before unlinking, or use FILE_SHARE semantics. Add real Windows regression tests.
  aliases: [L-250fe-26]
  evidence:
    - session: 01a250fe-2416-7000-83b4-43bbaffe12aa
      message_index: 4835
      timestamp: 2026-12-08T10:59:40.519Z
      role: toolResult
      quote: "os error 267"
      strength: E1_DIRECT
  counter_evidence: Not every Win32 API takes a directory. These are specific API facts and may change across versions; verify on the target.
  native_carrier: memory
  carrier_note: "memory/memory-seed/notes/engineering/platform-validation.md line 38."
  review_disposition: corrected
  review_note: "Round 2 moved L-250fe-26 from assistant #4842 to the tool result #4835. Synthesis review: carrier named."
  status: active

- id: L-NAMED-SKILL-GATE-01
  title: A named skill's destructive gate outranks a blanket initial authorization
  class: D_LESSON
  scope: project
  trigger: The user names a skill that requires a read-only inventory, a report and a second confirmation before deletion.
  rule_or_guidance: Read the skill. Do the non-destructive inventory and preview. List KEEP, MERGE, ARCHIVE, DELETE and BLOCKED. Quote the skill's confirmation clause and ask one precise question. Do not treat the opening "clean up" as the post-report confirmation unless the Owner explicitly waives the gate.
  aliases: [L-25650-14]
  evidence:
    - session: 01a25650-994d-7000-a122-0343ae6b0604
      message_index: 1530
      timestamp: 2026-12-09T03:04:20.364Z
      role: toolResult
      quote: "用户看完汇报后明确确认"
      strength: E1_DIRECT
  counter_evidence: The Owner can explicitly waive the gate. Quote that waiver. The skill is never above the Owner.
  native_carrier: skill
  carrier_note: "Named skill: release-and-recovery. Steps 8-9 require a read-only inventory and explicit itemized authorization; N55 says the six skills were not exercised in these sessions."
  review_disposition: confirmed
  review_note: "No review finding. The session itself did not complete the gate; this is recorded as an open question in CONFLICT-RESOLUTION CR-29. Synthesis review: carrier named."
  status: active

- id: L-DEFECT-TRIAGE-01
  title: Separate product defects, tool defects and environment factors in the report
  class: D_LESSON
  scope: global
  trigger: A trial or incident report contains mixed failures.
  rule_or_guidance: Use three tables. Give each item its own impact, evidence and unverified note. A capacity protection is not a product failure. An observer bug is not a product defect. An external build or disk event is an environment factor. Split a mixed item into two entries.
  aliases: [L-25081-25]
  evidence:
    - session: 01a25081-1323-7000-b278-e10b4c70febf
      message_index: 1283
      timestamp: 2026-12-08T02:56:56.854Z
      role: assistant
      quote: "观测器缺陷 O-05"
      strength: E3_INFERRED
  counter_evidence: Some failures have both product and environment causes. Split them instead of forcing one category.
  native_carrier: memory
  carrier_note: "memory/memory-seed/notes/engineering/delivery.md line 31."
  review_disposition: downgraded
  review_note: "Round 1 downgraded L-25081-25 to D_LESSON/E3. No further change. Synthesis review: carrier marked as skill-category."
  status: active

- id: L-PUSH-RECOVERY-01
  title: Recover a blocked push through the GitHub API only with tree and commit SHA proof
  class: D_LESSON
  scope: tool
  trigger: git push is blocked by a network path, but the GitHub API is reachable.
  rule_or_guidance: Keep the local commit. Rebuild blobs, trees and the commit through the API. Compare the tree SHA and the commit SHA separately. A matching tree does not mean a matching commit. If the commit SHA differs, report a content-equivalent new commit with both SHAs and the byte difference. Never use the API to bypass branch protection or review gates.
  aliases: [L-24705-14]
  evidence:
    - session: 01a24705-c544-7000-8d43-d2ef1ee1a6a7
      message_index: 1156
      timestamp: 2026-12-06T10:06:47.230Z
      role: toolResult
      quote: "match False"
      strength: E1_DIRECT
  counter_evidence: The final remote head can still be aligned. The defect is claiming the intermediate commit is identical when only the tree matches.
  native_carrier: memory
  carrier_note: "memory/memory-seed/notes/engineering/git-and-recovery.md line 26."
  review_disposition: confirmed
  review_note: Round 1 confirmed the locator. The synthesis kept it as a niche D lesson with a safety constraint.
  status: active

- id: L-MONOTONIC-ID-01
  title: Use a monotonic id for latest, not a per-call attempt counter
  class: D_LESSON
  scope: global
  trigger: A status or retry query needs the most recent attempt across runs.
  rule_or_guidance: Read where the counter is initialized. If it resets per call, use the row id or a run-scoped sequence instead of MAX(attempt). Add a test with an old failure followed by a later success.
  aliases: [L-24ae2-10]
  evidence:
    - session: 01a24ae2-fab1-7000-b023-0feea5c83a8f
      message_index: 3472
      timestamp: 2026-12-06T23:59:39.380Z
      role: assistant
      quote: "在每次 `call()` 时重置为 0"
      strength: E3_INFERRED
  counter_evidence: Within a single call, attempt is a valid retry counter. The rule is about cross-run latest selection.
  native_carrier: none
  carrier_note: "No shipped carrier; registry-only evidence; deferred to v0.2.0 with this entry as the source."
  review_disposition: downgraded
  review_note: Round 1 downgraded L-24ae2-10 to B/E3 because the source is an assistant code analysis. The synthesis moved it to D because it is a specific pitfall recalled when relevant.
  status: active
```

### 4.5 E_PROJECT_ONLY

```yaml
- id: L-LIVESCREEN-RELEASE-01
  title: LiveScreen V3.1 phase, branch, tag and acceptance state
  class: E_PROJECT_ONLY
  scope: project
  trigger: Work touches LiveScreen V3 or V3.1 branches, tags, tickets or phase names.
  rule_or_guidance: Keep the branch names, tag names, ticket IDs, SHAs and phase labels in LiveScreen project memory only. Do not put them in a global AGENTS file or the portable seed. T08 remains a separate authorized milestone. Real field acceptance stays unverified until the Owner performs it.
  aliases: [L-24705-17, L-24ae2-26, L-24b91-19, L-250fe-29]
  evidence:
    - session: 01a250fe-2416-7000-83b4-43bbaffe12aa
      message_index: 4947
      timestamp: 2026-12-08T12:22:37.136Z
      role: toolResult
      quote: "23caff3"
      strength: E1_DIRECT
    - session: 01a24705-c544-7000-8d43-d2ef1ee1a6a7
      message_index: 729
      timestamp: 2026-12-06T08:10:36.849Z
      role: user
      quote: "不执行 T08"
      strength: E1_DIRECT
  counter_evidence: The generic principles (protected tags, normal merge, SHA binding) are global and live in A and B lessons.
  native_carrier: memory
  carrier_note: Project memory only. Exclude from the portable seed, per matrix D section 5.4 item 4 and section 8.
  review_disposition: corrected
  review_note: "Round 2 moved L-250fe-31 to #5088. Synthesis review: the L-250fe-31 alias now belongs to L-LIVESCREEN-OPEN-GAPS-01 (G), and its #5088 locator is in that entry. The other project-status lessons were merged by meaning."
  status: active

- id: L-LIVESCREEN-DATA-01
  title: LiveScreen collector and capacity defects found in the 16-hour trial
  class: E_PROJECT_ONLY
  scope: project
  trigger: Work touches LiveScreen sessions, history, capacity, runway or capability output.
  rule_or_guidance: "Record the confirmed findings in the project record: started_at is silently dropped for all 79 rows, capacity stop leaves no collection_runs row, and runway uses whole-volume growth. The null_payload and Empty branch difference is a design tradeoff, not a defect. Do not promote these to global rules. Fix the defects only in a LiveScreen-authorized task."
  aliases: [L-25081-26, L-25081-27, L-25081-28, L-25081-29, L-253a6-25]
  evidence:
    - session: 01a25081-1323-7000-b278-e10b4c70febf
      message_index: 1090
      timestamp: 2026-12-08T02:19:25.944Z
      role: assistant
      quote: "79 行全 NULL"
      strength: E3_INFERRED
    - session: 01a25081-1323-7000-b278-e10b4c70febf
      message_index: 1539
      timestamp: 2026-12-08T06:33:42.986Z
      role: assistant
      quote: "五项确认缺陷"
      strength: E3_INFERRED
    - session: 01a25081-1323-7000-b278-e10b4c70febf
      message_index: 1319
      timestamp: 2026-12-08T03:01:51.313Z
      role: toolResult
      quote: "0.024 GB/day"
      strength: E1_DIRECT
    - session: 01a25081-1323-7000-b278-e10b4c70febf
      message_index: 1320
      timestamp: 2026-12-08T03:01:57.033Z
      role: assistant
      quote: "22.8GB/天"
      strength: E3_INFERRED
    - session: 01a25081-1323-7000-b278-e10b4c70febf
      message_index: 1158
      timestamp: 2026-12-08T02:28:57.282Z
      role: assistant
      quote: "两种不同状态"
      strength: E3_INFERRED
  counter_evidence: The generic prevention (production payload fixtures, measurement domain, error reason) is global and lives in B lessons.
  native_carrier: memory
  carrier_note: Project memory only. Exclude from the portable seed.
  review_disposition: corrected
  review_note: "No round-1 or round-2 finding on the project-only classification. Synthesis review: assistant #915 and #1122 were replaced by #1090, #1539, #1320 and #1158 (E3), with the real tool result #1319 (E1) for the runway number. The four defects stay as one project record."
  status: active

- id: L-LIVESCREEN-WINDOWS-01
  title: LiveScreen Windows Task Scheduler evidence chain and round exit codes
  class: E_PROJECT_ONLY
  scope: project
  trigger: Work touches LiveScreen Windows scheduling or round exit codes.
  rule_or_guidance: "Record the project facts: the Task Scheduler Operational log must be enabled and Event 200/129 parsed with ProcessID, TaskName and InstanceId; a missing association must fail closed. A total round failure keeps the real network or timeout code (6); a partial failure returns 11 and still publishes. Do not generalize these codes or event IDs."
  aliases: [L-25650-21, L-25650-22]
  evidence:
    - session: 01a25650-994d-7000-a122-0343ae6b0604
      message_index: 249
      timestamp: 2026-12-08T16:17:56.744Z
      role: toolResult
      quote: "\"IsEnabled\":false"
      strength: E1_DIRECT
    - session: 01a25650-994d-7000-a122-0343ae6b0604
      message_index: 1017
      timestamp: 2026-12-08T18:13:42.605Z
      role: toolResult
      quote: "`network_error`/timeout (6)"
      strength: E1_DIRECT
  counter_evidence: The generic rules (platform truth, fail-closed guards, frozen contract) are global and live in A and B lessons.
  native_carrier: memory
  carrier_note: Project memory only. Exclude from the portable seed.
  review_disposition: corrected
  review_note: "No round-1 or round-2 finding. Synthesis review: assistant #247 and #1018 were replaced by the Windows probe #249 and the SPEC grep #1017. Both are tool results."
  status: active
```

### 4.6 F_OBSOLETE

```yaml
- id: L-OBSOLETE-OPPORTUNITY-LEDGER-01
  title: The nominal-opportunity PLANNED/BUSY/MISSED ledger is superseded
  class: F_OBSOLETE
  scope: project
  trigger: Reading the first RC04 draft or an old review from before the Owner correction.
  rule_or_guidance: Do not load or implement the pre-written command='opportunity' ledger. Use the plan-plus-evidence reconciliation in L-DERIVE-LEDGER-01. Keep this entry only for history.
  aliases: [L-24705-06]
  evidence:
    - session: 01a24705-c544-7000-8d43-d2ef1ee1a6a7
      message_index: 729
      timestamp: 2026-12-06T08:10:36.849Z
      role: user
      quote: "移除不必要的名义机会账本"
      strength: E1_DIRECT
  counter_evidence: none found.
  native_carrier: memory
  carrier_note: History only. Do not load into AGENTS, rules or the seed.
  review_disposition: corrected
  review_note: The replacement is L-DERIVE-LEDGER-01. The obsolete entry is preserved with status obsolete.
  status: obsolete

- id: L-OBSOLETE-MODEL-ROUTING-01
  title: The early opencode-go deepseek-v4.1-flash routing is superseded
  class: F_OBSOLETE
  scope: model
  trigger: Reusing the session's early model configuration for a new run.
  rule_or_guidance: Do not copy the old model name as a stable rule. Read the current config and record the model that actually ran. Keep this entry only for audit.
  aliases: [L-24ae2-27]
  evidence:
    - session: 01a24ae2-fab1-7000-b023-0feea5c83a8f
      message_index: 675
      timestamp: 2026-12-06T13:39:07.099Z
      role: custom
      quote: "usage limit"
      strength: E1_DIRECT
  counter_evidence: The provider limit was real at that time. The routing choice is still transient.
  native_carrier: memory
  carrier_note: History only. Do not load.
  review_disposition: corrected
  review_note: "The report already marks it F_OBSOLETE and transient. Synthesis review: #675 role corrected to custom and timestamp corrected from .103Z to .099Z."
  status: obsolete

- id: L-OBSOLETE-CAPACITY-SILENT-01
  title: The claims that capacity stop was silent and that 09:15 was a slot-config problem are retracted
  class: F_OBSOLETE
  scope: project
  trigger: Reading an early trial report or a draft that repeats these claims.
  rule_or_guidance: Do not repeat "capacity stop is completely silent" or "09:15 is no_configured_slot". The product emitted structured JSON, and errors[].reason was storage_error. Use the later corrected record.
  aliases: [L-25081-30, L-25081-31]
  evidence:
    - session: 01a25081-1323-7000-b278-e10b4c70febf
      message_index: 1044
      timestamp: 2026-12-08T02:14:36.206Z
      role: assistant
      quote: "我先前只读文件尾部就下了「完全静默」的结论"
      strength: E3_INFERRED
    - session: 01a25081-1323-7000-b278-e10b4c70febf
      message_index: 1046
      timestamp: 2026-12-08T02:14:44.718Z
      role: assistant
      quote: "那是 `slot_reason` 字段"
      strength: E3_INFERRED
  counter_evidence: The structured error evidence is in L-ERROR-REASON-01 and L-EVIDENCE-INTEGRITY-01.
  native_carrier: memory
  carrier_note: History only. Do not load.
  review_disposition: corrected
  review_note: "Both claims were retracted by later full enumeration. The replacement lessons are active. Synthesis review: #1042 changed to #1044 and both assistant records are E3."
  status: obsolete

- id: L-OBSOLETE-MODEL-QUOTA-01
  title: One-off model and quota states are not rules
  class: F_OBSOLETE
  scope: transient
  trigger: A report proposes writing a specific provider, model or quota state into a permanent rule.
  rule_or_guidance: Do not write a model name or quota state into AGENTS, rules or the seed. Record it as session state. The durable rule is to probe the channel and set a budget, not to name the model.
  aliases: [L-253a6-26]
  evidence:
    - session: 01a253a6-b64d-7000-ba20-069b4344f1e7
      message_index: 167
      timestamp: 2026-12-08T03:36:45.637Z
      role: custom
      quote: "tokens:2023599"
      strength: E1_DIRECT
  counter_evidence: The quota state did affect that session's decisions. It belongs in the field record, not the long-term rule.
  native_carrier: memory
  carrier_note: History only. Do not load.
  review_disposition: corrected
  review_note: "The report already marks it F_OBSOLETE and transient. Synthesis review: #167 role corrected to custom."
  status: obsolete

- id: L-OBSOLETE-CARBON-NEON-01
  title: Carbon implementation and Neon implementation are one-off choices
  class: F_OBSOLETE
  scope: transient
  trigger: Reviewing the model-routing decision from the V3.1 RC round.
  rule_or_guidance: Carbon was rejected by the Owner. Neon was used once for implementation and consumed its final-review independence. Do not treat either as a rule. If Neon is used for implementation again, ask the Owner first.
  aliases: [L-250fe-30]
  evidence:
    - session: 01a250fe-2416-7000-83b4-43bbaffe12aa
      message_index: 4778
      timestamp: 2026-12-08T10:20:32.507Z
      role: user
      quote: "不要用carbon 用neon"
      strength: E1_DIRECT
  counter_evidence: If the Owner later makes Neon an implementation model, this entry becomes obsolete for a different reason. Until then, it is history.
  native_carrier: memory
  carrier_note: History only. Do not load.
  review_disposition: confirmed
  review_note: The report already marks it F_OBSOLETE and transient.
  status: obsolete
```

### 4.7 G_UNVERIFIED

```yaml
- id: L-LIVESCREEN-OPEN-GAPS-01
  title: LiveScreen field and runtime acceptance gaps remain unverified
  class: G_UNVERIFIED
  scope: project
  trigger: A status report claims LiveScreen V3.1 is fully accepted or fully covered.
  rule_or_guidance: "Keep these items unverified: the Owner's real scan and one real 30-minute slot, Windows W-L4 and W-L5, a live stream crossing midnight, automatic repeat detection of a close, the 2026-09 null_payload semantics, the 13-versus-8 changed-file reconciliation, the Windows ENOSPC branch, the 58 and 83 test-count differences between macOS and Windows, and the final cleanup GOAL that was not executed. Each needs its own closing probe."
  aliases: [L-25081-32, L-25081-33, L-25081-34, L-253a6-27, L-253a6-28, L-25650-15, L-25650-16, L-24b91-23, L-250fe-31]
  evidence:
    - session: 01a250fe-2416-7000-83b4-43bbaffe12aa
      message_index: 5088
      timestamp: 2026-12-08T12:53:00.613Z
      role: toolResult
      quote: "open boxes"
      strength: E1_DIRECT
    - session: 01a25081-1323-7000-b278-e10b4c70febf
      message_index: 1240
      timestamp: 2026-12-08T02:51:02.110Z
      role: assistant
      quote: "两场都不跨日"
      strength: E3_INFERRED
    - session: 01a25081-1323-7000-b278-e10b4c70febf
      message_index: 1351
      timestamp: 2026-12-08T03:07:07.649Z
      role: assistant
      quote: "只能验到「同输入幂等」"
      strength: E3_INFERRED
    - session: 01a25650-994d-7000-a122-0343ae6b0604
      message_index: 1525
      timestamp: 2026-12-09T03:04:08.202Z
      role: assistant
      quote: "`kaz--neat` Skill"
      strength: E3_INFERRED
    - session: 01a25650-994d-7000-a122-0343ae6b0604
      message_index: 1509
      timestamp: 2026-12-09T02:35:06.178Z
      role: assistant
      quote: "500/0/4 ignored"
      strength: E3_INFERRED
  counter_evidence: The automatic gates that did run are real for their SHAs. They do not close the field or platform gaps above.
  native_carrier: memory
  carrier_note: Deferred project record. Do not load as a rule.
  review_disposition: downgraded
  review_note: "Round 1 downgraded several of these to E3 or kept them unverified. The synthesis merged them into one deferred entry so they cannot be mistaken for active rules. Synthesis review: L-250fe-31 moved here with its #5088 tool result; #1240 and #1351 corrected to E3."
  status: deferred
```

## 5. Alias index

The alias field on each entry is authoritative. This table gives a quick lookup for the report IDs that were merged into more than one canonical entry or that a reader is most likely to search.

| Report ID | Canonical ID |
| --- | --- |
| L-24705-01 | L-PHASE-GATE-01 |
| L-24705-02 | L-REVIEW-PROVENANCE-01 |
| L-24705-03 | L-CITED-REVIEW-01 |
| L-24705-04 | L-EVIDENCE-LEVEL-01 |
| L-24705-05 | L-DERIVE-LEDGER-01 |
| L-24705-06 | L-OBSOLETE-OPPORTUNITY-LEDGER-01 |
| L-24705-07, -08, -09 | L-PLAN-GRAPH-01 |
| L-24705-10 | L-APPROVAL-STATE-01 |
| L-24705-11 | L-WAIT-NOTIFY-01 |
| L-24705-12 | L-DELEGATE-PREFLIGHT-01 |
| L-24705-13 | L-ONE-MODEL-01 |
| L-24705-14 | L-PUSH-RECOVERY-01 |
| L-24705-15 | dropped, see CONFLICT-RESOLUTION |
| L-24705-16 | L-ONE-MODEL-01 |
| L-24705-17 | L-LIVESCREEN-RELEASE-01 |
| L-24705-18 | dropped, see CONFLICT-RESOLUTION |
| L-24705-19 | L-DETECTION-PROOF-01 |
| L-24ae2-01 | L-GATES-FIXED-01 |
| L-24ae2-02 | L-TEST-PROOF-01 |
| L-24ae2-03 | L-IDENTITY-HASH-01 |
| L-24ae2-04, -13 | L-REAL-SURFACE-01 |
| L-24ae2-05, -18 | L-PARTIAL-MERGE-01 |
| L-24ae2-06 | L-OWNER-AUTH-01 |
| L-24ae2-07 | L-IRREVERSIBLE-SAFETY-01 |
| L-24ae2-08, -25 | L-REVIEW-INDEPENDENCE-01 |
| L-24ae2-09 | L-EVIDENCE-INTEGRITY-01 |
| L-24ae2-10 | L-MONOTONIC-ID-01 |
| L-24ae2-11 | L-PROBE-ISOLATION-01 |
| L-24ae2-12 | L-SCRIPTED-MERGE-01 |
| L-24ae2-14 | L-REVIEW-OPS-01 |
| L-24ae2-15 | L-LANE-BUDGET-01 |
| L-24ae2-16 | L-REVIEW-SHA-01 |
| L-24ae2-17 | L-CURRENT-STATE-01 |
| L-24ae2-19 | L-CONTINUE-GOAL-01 |
| L-24ae2-20 | L-NO-IDLE-01 |
| L-24ae2-21 | L-UNKNOWN-01 |
| L-24ae2-22 | L-PARALLEL-MEANING-01 |
| L-24ae2-23 | L-HONEST-STATUS-01 |
| L-24ae2-24 | dropped, see CONFLICT-RESOLUTION |
| L-24ae2-26 | L-LIVESCREEN-RELEASE-01 |
| L-24ae2-27 | L-OBSOLETE-MODEL-ROUTING-01 |
| L-24ae2-28 | dropped, see CONFLICT-RESOLUTION |
| L-24b91-01, -05 | L-REAL-SURFACE-01 |
| L-24b91-02 | L-MERGE-GATE-01 |
| L-24b91-03 | L-REVIEW-SHA-01 |
| L-24b91-04 | L-TEST-PROOF-01 |
| L-24b91-06 | L-IRREVERSIBLE-SAFETY-01 |
| L-24b91-07 | L-PROTOTYPE-TRIAGE-01 |
| L-24b91-08, -09 | L-REAL-PARAM-01 |
| L-24b91-10 | L-KIND-SEPARATION-01 |
| L-24b91-11 | L-REAL-SURFACE-01 |
| L-24b91-12 | L-HONEST-STATUS-01 |
| L-24b91-13 | L-STATUS-REPORT-01 |
| L-24b91-14 | L-CONTINUE-GOAL-01 |
| L-24b91-15 | L-APPROVAL-STATE-01 |
| L-24b91-16 | L-IRREVERSIBLE-SAFETY-01 |
| L-24b91-17, -18 | L-LOCAL-RECORDS-01 |
| L-24b91-19 | L-LIVESCREEN-RELEASE-01 |
| L-24b91-20 | L-WAIT-NOTIFY-01 |
| L-24b91-21 | L-HOOK-BYPASS-01 |
| L-24b91-22 | L-BUILD-CACHE-01 |
| L-24b91-23 | L-LIVESCREEN-OPEN-GAPS-01 |
| L-24b91-24 | L-OWNER-AUTH-01 |
| L-25081-01 | L-CURRENT-STATE-01 |
| L-25081-02 | L-EVIDENCE-INTEGRITY-01 |
| L-25081-03, -04, -13, -17 | L-MEASUREMENT-01 |
| L-25081-05 | L-FIXTURE-SHAPE-01 |
| L-25081-06, -07, -08, -09, -15 | L-DETECTION-PROOF-01 |
| L-25081-10 | L-SAMPLING-01 |
| L-25081-11 | L-OBSERVE-MODE-01 |
| L-25081-12 | L-ERROR-REASON-01 |
| L-25081-14 | L-IRREVERSIBLE-SAFETY-01 |
| L-25081-16 | L-ARCHIVE-CLEANUP-01 |
| L-25081-18 | L-TEST-PROOF-01 |
| L-25081-19 | L-REAL-PARAM-01 |
| L-25081-20 | L-OBSERVE-ONLY-01 |
| L-25081-21 | L-PRESERVE-EVIDENCE-01 |
| L-25081-22 | L-DENOMINATORS-01 |
| L-25081-23 | L-ARCHIVE-CLEANUP-01 |
| L-25081-24 | L-PARALLEL-ISOLATION-01 |
| L-25081-25 | L-DEFECT-TRIAGE-01 |
| L-25081-26 to -29 | L-LIVESCREEN-DATA-01 |
| L-25081-30, -31 | L-OBSOLETE-CAPACITY-SILENT-01 |
| L-25081-32 to -34 | L-LIVESCREEN-OPEN-GAPS-01 |
| L-250fe-01 | L-MERGE-GATE-01 |
| L-250fe-02 | L-MERGE-GATE-01 |
| L-250fe-03 | L-REVIEW-SHA-01 |
| L-250fe-04 | L-TEST-PROOF-01 |
| L-250fe-05 | L-PLATFORM-TRUTH-01 |
| L-250fe-06 | L-EVIDENCE-INTEGRITY-01 |
| L-250fe-07, -08, -21 | L-HONEST-STATUS-01 |
| L-250fe-09 | L-BUILD-CACHE-01 |
| L-250fe-10 | L-MODEL-CAPABILITY-01 |
| L-250fe-11, -12 | L-CI-ENV-01 |
| L-250fe-13, -14, -27 | L-PLATFORM-SAFETY-01 |
| L-250fe-15 | L-IRREVERSIBLE-SAFETY-01 |
| L-250fe-16 | L-CONTINUE-GOAL-01 |
| L-250fe-17 | L-MODEL-TABLE-01 |
| L-250fe-18 | L-OWNER-AUTH-01 |
| L-250fe-19 | L-REAL-PLATFORM-01 |
| L-250fe-20 | L-IRREVERSIBLE-SAFETY-01 |
| L-250fe-22 | L-CROSS-PLATFORM-TESTS-01 |
| L-250fe-23 | L-IDENTITY-KEYS-01 |
| L-250fe-24 | L-TEST-COUNT-01 |
| L-250fe-25 | L-ONE-QUESTION-01 |
| L-250fe-26 | L-WINDOWS-API-01 |
| L-250fe-28 | L-STATUS-REPORT-01 |
| L-250fe-29 | L-LIVESCREEN-RELEASE-01 |
| L-250fe-30 | L-OBSOLETE-CARBON-NEON-01 |
| L-250fe-31 | L-LIVESCREEN-OPEN-GAPS-01 |
| L-253a6-01 | L-CURRENT-STATE-01 |
| L-253a6-02 | L-REVIEW-SHA-01 |
| L-253a6-03 | L-REAL-SURFACE-01 |
| L-253a6-04 | L-DATA-REPAIR-01 |
| L-253a6-05 | L-EVIDENCE-INTEGRITY-01 |
| L-253a6-06 | L-MERGE-GATE-01 |
| L-253a6-07 | L-FIXTURE-SHAPE-01 |
| L-253a6-08 | L-PLATFORM-CONST-01 |
| L-253a6-09 | L-REVIEW-OPS-01 |
| L-253a6-10 | L-MEASUREMENT-01 |
| L-253a6-11 | L-MODEL-CAPABILITY-01 |
| L-253a6-12 | L-WAIT-NOTIFY-01 |
| L-253a6-13, -22 | L-DATA-REPAIR-01 |
| L-253a6-14 | L-REAL-SURFACE-01 |
| L-253a6-15, -17 | L-UNKNOWN-01 |
| L-253a6-16 | L-PROTECTIVE-REJECTION-01 |
| L-253a6-18 | L-PHASE-GATE-01 |
| L-253a6-19 | L-CONTINUE-GOAL-01 |
| L-253a6-20 | L-PARALLEL-ISOLATION-01 |
| L-253a6-21 | L-MODEL-TABLE-01 |
| L-253a6-23 | L-STATUS-REPORT-01 |
| L-253a6-24 | L-TEST-PROOF-01 |
| L-253a6-25 | L-LIVESCREEN-DATA-01 |
| L-253a6-26 | L-OBSOLETE-MODEL-QUOTA-01 |
| L-253a6-27, -28 | L-LIVESCREEN-OPEN-GAPS-01 |
| L-25650-01 | L-TEST-PROOF-01 |
| L-25650-02 | L-PLATFORM-TRUTH-01 |
| L-25650-03 | L-BUILD-CACHE-01 |
| L-25650-04 | L-CI-ENV-01 |
| L-25650-05 | L-REAL-PLATFORM-01 |
| L-25650-06 | L-CONTINUE-GOAL-01 |
| L-25650-07 | L-NO-IDLE-01 |
| L-25650-08 | L-HONEST-STATUS-01 |
| L-25650-09 | L-ARCHIVE-CLEANUP-01 |
| L-25650-10 | L-IRREVERSIBLE-SAFETY-01 |
| L-25650-11 | L-FROZEN-CONTRACT-01 |
| L-25650-12, -13 | L-REVIEW-OPS-01 |
| L-25650-14 | L-NAMED-SKILL-GATE-01 |
| L-25650-15, -16 | L-LIVESCREEN-OPEN-GAPS-01 |
| L-25650-17 | L-REHEARSAL-01 |
| L-25650-18 | L-REAL-PLATFORM-01 |
| L-25650-19 | L-WAIT-NOTIFY-01 |
| L-25650-20 | L-CI-ENV-01 |
| L-25650-21, -22 | L-LIVESCREEN-WINDOWS-01 |

## 6. Counts by session contribution

This counts the canonical entries that cite at least one primary or secondary locator from each session. A canonical entry can cite more than one session, so the column does not sum to 79.

| Session | Report lessons | Canonical entries citing it | Primary entries | E1 locators | Review status |
| --- | ---: | ---: | ---: | ---: | --- |
| 01a24705 | 19 | 14 | 12 | 11 | reviewed round 1, confirmed |
| 01a24ae2 | 28 | 16 | 13 | 9 | reviewed round 1, corrections applied |
| 01a24b91 | 24 | 12 | 10 | 11 | reviewed round 2, corrections applied |
| 01a25081 | 34 | 17 | 16 | 19 | reviewed round 1, corrections and downgrades applied |
| 01a250fe | 31 | 22 | 14 | 25 | reviewed round 2, corrections applied |
| 01a253a6 | 28 | 16 | 5 | 17 | reviewed round 1, corrections and downgrades applied |
| 01a25650 | 22 | 16 | 8 | 15 | reviewed round 1, corrections applied |

The authoritative per-session accounting, including unreadable parts and resolved findings, is in `evidence/SESSION-COVERAGE.md` section 3.
