# Conflict resolution record

Status: synthesis, 2026-12-09. Scope: omo-bundle v0.1.0, branch `feat/omo-bundle-v0.1.0`.

This record covers every conflict, removal and later-Owner correction that changed the canonical lesson set. It also records the two review-gate rounds and the reflection model-resolution finding from `research/NATIVE-COMMAND-EXPERIMENTS.md`.

Inputs:

- Seven corrected reports under `evidence/sessions/`
- `evidence/SESSION-REVIEW.md`, `evidence/SESSION-REVIEW-2.md`
- `evidence/SESSION-REVIEW-RESOLUTION.md`, `evidence/SESSION-REVIEW-RESOLUTION-2.md`
- `evidence/MATRIX-REVIEW.md`, `research/MATRIX-REVIEW-RESOLUTION.md`
- `research/OMO-NATIVE-CAPABILITY-MATRIX.md` (corrected, commit `e1eb9f6`)
- `research/NATIVE-COMMAND-EXPERIMENTS.md`
- `.omo/evidence/analysis-rubric.md`

## 1. Summary

| Item | Count |
| --- | ---: |
| Report lessons read | 186 |
| Canonical entries produced | 79 |
| Active entries | 73 |
| Deferred entries | 1 |
| Obsolete entries | 5 |
| Conflicts and removals recorded | 30 |
| Review-gate dispositions | 50 changed (42 corrected, 8 downgraded), 29 confirmed |
| Demoted entries | 4 |
| Dropped report lessons | 4 |
| Open Owner questions | 2 |

The 186 report lessons were deduplicated by meaning, not wording. One canonical entry can carry several aliases. Every alias appears on exactly one canonical entry; the registry validator checks that.

## 2. Review-gate corrections

Round 1 reviewed five reports and returned CHANGES-REQUIRED. Round 2 reviewed the remaining two and returned CHANGES-REQUIRED. Both resolution records are applied before any lesson entered the active set.

Disposition wording in this table follows the synthesis enum. The detailed round wording (`fixed`, `downgraded`, `deferred`) is in the last column.

| Canonical entry | Review source and finding | Resolution | Final class and strength | Detail |
| --- | --- | --- | --- | --- |
| L-REAL-SURFACE-01 | R2 L-24b91-01 cited #659, which had no `meta` row. R2 L-24b91-05 cited an assistant summary. | corrected | A_ALWAYS, E1_DIRECT | Moved to #704 and #1043. Both are tool results. |
| L-REVIEW-SHA-01 | R2 L-250fe-03 cited the Agent request #3697. R1 L-24b91-03 and L-253a6-02 confirmed. | corrected | A_ALWAYS, E1_DIRECT | Moved to the reviewer verdict #3671 and the dirty-tree output #1034. |
| L-TEST-PROOF-01 | R2 L-250fe-04 and R1 L-25650-01 and L-24ae2-02 had assistant anchors. | corrected | A_ALWAYS, E1_DIRECT | Moved to #3495, #1174 and #1483. The red-test commit `7d05f8f` is recorded. The #1483 quote is the full `(NEW rule rejects): 101`. |
| L-MERGE-GATE-01 | R2 L-250fe-01 cited #2034. R2 L-250fe-02 cited #2774. | corrected | A_ALWAYS, E1_DIRECT | Moved to #2033 and #2773. Both show the failing fixture or the missing `RoundCmd` fields. #2773 is in the evidence block; #891 is role custom. |
| L-EVIDENCE-INTEGRITY-01 | R1 L-24ae2-09 had one locator. R1 L-25081-02 cited assistant #1042. R2 L-250fe-06 cited a text scan as a compiler scan. | corrected | A_ALWAYS, E1_DIRECT | Added #4021. Moved to #1043 and #3753. #4021 is in the evidence block; #238 is role custom. |
| L-GATES-FIXED-01 | R1 L-24ae2-01 had E2 though the locator was the Owner message. | confirmed | A_ALWAYS, E1_DIRECT | Re-graded to E1. Text unchanged. |
| L-REVIEW-INDEPENDENCE-01 | R1 L-24ae2-08 cited assistant #3532. R1 L-24ae2-25 was summary-only. | corrected | A_ALWAYS, E1_DIRECT | Moved to the gate-document read #25. L-24ae2-25 is folded in as the stall case. |
| L-OWNER-AUTH-01 | R2 L-24b91-24 cited assistant #1913. R2 confirmed the nine-message negative check. | corrected | A_ALWAYS, E1_DIRECT | Moved to Owner #740. The negative check is recorded. L-24ae2-06 is the push/PR case. |
| L-IRREVERSIBLE-SAFETY-01 | R1 L-24b91-06 and L-24b91-16 were confirmed. R2 L-250fe-20 and L-25650-10 were confirmed. | corrected | A_ALWAYS, E1_DIRECT | Kept the Owner quotes. Folded in the clone-verified bundle and the 5-ref coverage gap. |
| L-HONEST-STATUS-01 | R2 L-250fe-07 and L-250fe-08 cited assistant summaries. R2 L-25650-08 was confirmed. | corrected | A_ALWAYS, E1_DIRECT | Moved to #3890 and #5088. L-24b91-12 and L-24ae2-23 are folded in. |
| L-PLATFORM-TRUTH-01 | R1 L-25650-02 cited assistant #247. R2 L-250fe-05 cited an assistant summary. | corrected | A_ALWAYS, E1_DIRECT | Moved to the Windows probe #249 and the GitHub annotation #4070. |
| L-CURRENT-STATE-01 | R1 L-253a6-01 and L-25081-01 cited assistant summaries. | corrected | A_ALWAYS, E1_DIRECT | Moved to the worktree output #12 and the launchd probe #106. |
| L-IDENTITY-HASH-01 | R1 L-24ae2-03 had a valid E1 but sat in A_ALWAYS. | downgraded | B_CONDITIONAL, E1_DIRECT | Demoted to B because the trigger is a multi-field identity, not every task. |
| L-PARTIAL-MERGE-01 | R1 L-24ae2-05 had a valid E1 but sat in A_ALWAYS. R1 L-24ae2-18 was E3. | downgraded | B_CONDITIONAL, E1_DIRECT | Demoted to B because the trigger is a Phase A slice. The debt register is folded in. |
| L-PROBE-ISOLATION-01 | No round-1 finding. The synthesis review found the wrong adjacent message. | corrected | B_CONDITIONAL, E2_REPEATED | #2338 changed to #2331, role custom, quote `一次探测有两次 HTTP 调用`. |
| L-SCRIPTED-MERGE-01 | No round-1 finding. The synthesis review found a role label mismatch. | corrected | B_CONDITIONAL, E2_REPEATED | #2641 role corrected from toolResult to assistant. |
| L-PROTOTYPE-TRIAGE-01 | No review finding. Added from L-24b91-07. | confirmed | B_CONDITIONAL, E1_DIRECT | The Owner quote at #830 is direct. |
| L-REVIEW-OPS-01 | R1 L-253a6-09 cited assistant #641. R2 L-25650-12 and L-25650-13 were confirmed. | downgraded | B_CONDITIONAL, E1_DIRECT | L-253a6-09 is B/E3. The stronger #89 tool result carries the merged lesson. |
| L-LANE-BUDGET-01 | R1 L-24ae2-15 was B/E2. No review finding. | confirmed | B_CONDITIONAL, E2_REPEATED | Kept. L-24b91-20 was split into this and L-WAIT-NOTIFY-01. |
| L-DETECTION-PROOF-01 | R1 downgraded L-25081-06, L-25081-07, L-25081-08, L-25081-09 and L-25081-15 to B/E3. | downgraded | B_CONDITIONAL, E3_INFERRED | The empty incident list is E1, but the overwrite order is only in the assistant analysis. The cluster is one lesson. |
| L-SAMPLING-01 | R1 L-25081-10 was downgraded to B/E3. | downgraded | B_CONDITIONAL, E3_INFERRED | Added the raw sample #1266. The interpretation remains inferred. |
| L-OBSERVE-MODE-01 | R1 L-25081-11 was confirmed. | confirmed | B_CONDITIONAL, E1_DIRECT | Kept. The retained watchdog is CR-19. |
| L-ERROR-REASON-01 | R1 L-25081-12 was moved to #1043. | corrected | B_CONDITIONAL, E1_DIRECT | The parsed output shows `errors[].reason=storage_error` beside `slot_reason`. |
| L-MEASUREMENT-01 | R1 L-25081-03, L-25081-04 and L-25081-13 were moved to tool outputs. L-25081-17 stayed E3. | corrected | B_CONDITIONAL, E1_DIRECT | The primary locators are #1262, #1472 and #1319. #1319 is now in the evidence block. The hand-calculation step is E3. |
| L-REAL-PARAM-01 | R2 L-24b91-09 cited #2371. R2 L-24b91-08 shortened the quote. | corrected | B_CONDITIONAL, E2_REPEATED | Moved to #2407. The tab-separated timing is quoted as `0m45.445s`. |
| L-FIXTURE-SHAPE-01 | R1 L-25081-05 cited assistant #928. R1 L-253a6-07 was E1. | corrected | B_CONDITIONAL, E1_DIRECT | Moved to the source grep #921. The optional `room_id` case is folded in. |
| L-PLATFORM-CONST-01 | No review finding. | confirmed | B_CONDITIONAL, E1_DIRECT | Kept. |
| L-MODEL-CAPABILITY-01 | R2 L-250fe-10 cited assistant #91. R1 L-253a6-11 was confirmed. | corrected | B_CONDITIONAL, E1_DIRECT | Moved to #89. The small-probe case is folded in. #109 is role custom. |
| L-BUILD-CACHE-01 | R1 L-24b91-22 was confirmed. R2 L-250fe-09 was confirmed. | corrected | B_CONDITIONAL, E1_DIRECT | The false-red case #1371 is the primary E1; #570 is an assistant summary at E3. The hook is proposed, not exercised. |
| L-CI-ENV-01 | R2 L-250fe-11 and L-250fe-12 were moved to tool outputs. R2 L-25650-04 and L-25650-20 were confirmed. | corrected | B_CONDITIONAL, E1_DIRECT | Primary locators are #820, #4070 and #4164. The environment failure case is folded in. |
| L-PLATFORM-SAFETY-01 | R2 L-250fe-13, L-250fe-14 and L-250fe-27 were moved to #4720 and #4394. | corrected | B_CONDITIONAL, E1_DIRECT | One symptom gets one classification. Guards fail closed. |
| L-FROZEN-CONTRACT-01 | No round-1 or round-2 finding. The synthesis review found the only locator is assistant text. | corrected | B_CONDITIONAL, E3_INFERRED | Kept as B; #1018 is assistant E3 because no SPEC-check tool result exists in the entry. |
| L-DATA-REPAIR-01 | R1 L-253a6-04 was moved to the review verdict #714. | corrected | B_CONDITIONAL, E1_DIRECT | The copy, field whitelist and reachability cases are folded in. |
| L-REHEARSAL-01 | No review finding. | confirmed | B_CONDITIONAL, E1_DIRECT | Kept. |
| L-EFFECTIVE-ROUTING-01 | New in synthesis from the matrix review and the reflection 156 record. | confirmed | B_CONDITIONAL, E1_DIRECT | See CR-23. Added after the synthesis verification; reviewed in this repair (2026-12-09): file locator and quote checked in sections 5.2-5.3, B class, tool scope and memory carrier checked. No round-1 or round-2 session review covered it. |
| L-KIND-SEPARATION-01 | R2 confirmed the Owner decision at #740. | confirmed | B_CONDITIONAL, E1_DIRECT | The prior design made `original_published` unreachable. |
| L-PHASE-GATE-01 | R1 L-24705-01 was confirmed. L-253a6-18 is folded in. | confirmed | C_PREFERENCE, E1_DIRECT | The scope-discipline clause is added. |
| L-CITED-REVIEW-01 | R1 L-24705-03 was confirmed. | confirmed | C_PREFERENCE, E2_REPEATED | Kept. |
| L-REVIEW-PROVENANCE-01 | R1 L-24705-02 was confirmed. | confirmed | C_PREFERENCE, E1_DIRECT | Kept. |
| L-EVIDENCE-LEVEL-01 | R1 L-24705-04 was confirmed. | confirmed | C_PREFERENCE, E1_DIRECT | Kept. |
| L-CONTINUE-GOAL-01 | R1 L-24ae2-19 had the wrong repeat count. | corrected | C_PREFERENCE, E2_REPEATED | Four direct repeats #503, #521, #523, #588. #1015 is separate. |
| L-STATUS-REPORT-01 | R1 L-253a6-23 was rewritten. R2 L-250fe-28 and L-24b91-13 were confirmed. | corrected | C_PREFERENCE, E1_DIRECT | The lesson now asks for an explicit disposition, not a late discovery. #671 is now in the evidence block as assistant E3. |
| L-NO-IDLE-01 | R1 L-24ae2-20 was confirmed. | confirmed | C_PREFERENCE, E1_DIRECT | L-25650-07 is folded in as blocker reporting. |
| L-UNKNOWN-01 | R1 confirmed the C_PREFERENCE set. | confirmed | C_PREFERENCE, E2_REPEATED | Three near-duplicates merged. |
| L-PARALLEL-MEANING-01 | R1 L-24ae2-22 was confirmed. | confirmed | C_PREFERENCE, E1_DIRECT | Kept. |
| L-OBSERVE-ONLY-01 | R1 L-25081-20 was confirmed. | confirmed | C_PREFERENCE, E1_DIRECT | Kept. CR-19 records the watchdog boundary. |
| L-PRESERVE-EVIDENCE-01 | R1 L-25081-21 was confirmed. | confirmed | C_PREFERENCE, E1_DIRECT | Kept. |
| L-DENOMINATORS-01 | R1 L-25081-22 was confirmed. | confirmed | C_PREFERENCE, E1_DIRECT | Kept. |
| L-ARCHIVE-CLEANUP-01 | R1 L-25081-23 was confirmed. R2 L-25650-09 was confirmed. | confirmed | C_PREFERENCE, E1_DIRECT | Merged into one archive and cleanup preference. |
| L-PARALLEL-ISOLATION-01 | R1 L-25081-24 needed the custom-source label. | corrected | C_PREFERENCE, E1_DIRECT | Marked role=custom, custom_type=goal-continuation. |
| L-MODEL-TABLE-01 | R2 L-250fe-17 was confirmed. R1 L-253a6-21 was confirmed as one-off. | confirmed | C_PREFERENCE, E1_DIRECT | Project scope. Model names are transient. |
| L-REAL-PLATFORM-01 | R1 L-25650-18 was confirmed. | confirmed | C_PREFERENCE, E1_DIRECT | Real machine plus local equivalence. The count gap stays deferred. |
| L-LOCAL-RECORDS-01 | R1 L-24b91-17 and L-24b91-18 were confirmed. | confirmed | C_PREFERENCE, E1_DIRECT | The later Owner correction decides what survives. |
| L-CROSS-PLATFORM-TESTS-01 | R2 L-250fe-22 was confirmed. | confirmed | C_PREFERENCE, E1_DIRECT | Kept. |
| L-PROTECTIVE-REJECTION-01 | R1 L-253a6-16 was confirmed. | confirmed | C_PREFERENCE, E1_DIRECT | Kept as a separate preference. |
| L-PLAN-GRAPH-01 | R1 L-24705-07 and L-24705-08 were confirmed. | corrected | D_LESSON, E1_DIRECT | Added the second locator #4021. The three graph lessons are merged. #321 is role custom. |
| L-APPROVAL-STATE-01 | R1 L-24705-10 was confirmed. L-24b91-15 is folded in. | corrected | D_LESSON, E1_DIRECT | The no-silent-edit clause is added. #318 is role custom. |
| L-DERIVE-LEDGER-01 | R1 L-24705-05 was confirmed. | confirmed | D_LESSON, E1_DIRECT | The obsolete first design is in F1. |
| L-ONE-MODEL-01 | R1 L-24705-16 was confirmed. | confirmed | D_LESSON, E1_DIRECT | L-24705-13 is folded in as the script-file case. |
| L-WAIT-NOTIFY-01 | R1 L-24705-11 was confirmed. | corrected | D_LESSON, E2_REPEATED | L-253a6-12 and L-25650-19 are folded in. #472 and #544 are role custom. |
| L-DELEGATE-PREFLIGHT-01 | R1 L-24705-12 was confirmed. | confirmed | D_LESSON, E1_DIRECT | Kept. |
| L-HOOK-BYPASS-01 | R2 L-24b91-21 was moved to the worker wake #951. | corrected | D_LESSON, E1_DIRECT | Kept. |
| L-IDENTITY-KEYS-01 | R2 L-250fe-23 was moved to #3434. | corrected | D_LESSON, E1_DIRECT | The gate verdict #3063 F2 is the stronger source and is noted. |
| L-TEST-COUNT-01 | R2 L-250fe-24 was moved to #748. | corrected | D_LESSON, E1_DIRECT | Kept. |
| L-ONE-QUESTION-01 | No review finding. | corrected | D_LESSON, E1_DIRECT | Kept. #4559 is role user, not toolResult. |
| L-WINDOWS-API-01 | R2 L-250fe-26 was moved to #4835. | corrected | D_LESSON, E1_DIRECT | Kept. |
| L-NAMED-SKILL-GATE-01 | No review finding. | confirmed | D_LESSON, E1_DIRECT | The session itself did not finish the gate. See OQ-01. |
| L-DEFECT-TRIAGE-01 | R1 L-25081-25 was downgraded to D/E3. | downgraded | D_LESSON, E3_INFERRED | Kept as a reporting lesson. |
| L-PUSH-RECOVERY-01 | R1 L-24705-14 was confirmed. | confirmed | D_LESSON, E1_DIRECT | Kept as a niche safety lesson. |
| L-MONOTONIC-ID-01 | R1 L-24ae2-10 was downgraded to B/E3. | downgraded | D_LESSON, E3_INFERRED | Reclassified as a D pitfall. The source is an assistant code analysis. |
| L-LIVESCREEN-RELEASE-01 | R2 L-250fe-31 was moved to #5088. | corrected | E_PROJECT_ONLY, E1_DIRECT | Project memory only. The L-250fe-31 alias now belongs to L-LIVESCREEN-OPEN-GAPS-01; #5088 is recorded there. |
| L-LIVESCREEN-DATA-01 | No round-1 or round-2 finding. The synthesis review found two assistant records labeled E1 and one wrong message. | corrected | E_PROJECT_ONLY, E1_DIRECT + E3_INFERRED | Project memory only. #1090, #1539, #1320 and #1158 are assistant E3; #1319 is a tool result at E1. #1158 shows the null_payload/Empty difference is a design tradeoff, so the rule text no longer calls it a defect. |
| L-LIVESCREEN-WINDOWS-01 | No round-1 or round-2 finding. The synthesis review found two assistant records labeled E1. | corrected | E_PROJECT_ONLY, E1_DIRECT | Project memory only. Replaced by the probe #249 and the SPEC grep #1017. |
| L-OBSOLETE-OPPORTUNITY-LEDGER-01 | R1 L-24705-06 was confirmed. | confirmed | F_OBSOLETE, E1_DIRECT | History only. |
| L-OBSOLETE-MODEL-ROUTING-01 | R1 L-24ae2-27 was confirmed. | corrected | F_OBSOLETE, E1_DIRECT | History only. #675 is role custom with timestamp .099Z. |
| L-OBSOLETE-CAPACITY-SILENT-01 | R1 L-25081-30 and L-25081-31 were confirmed. | corrected | F_OBSOLETE, E3_INFERRED | History only. #1042 changed to #1044; both records are assistant E3. |
| L-OBSOLETE-MODEL-QUOTA-01 | R1 L-253a6-26 was confirmed. | corrected | F_OBSOLETE, E1_DIRECT | History only. #167 is role custom. |
| L-OBSOLETE-CARBON-NEON-01 | R2 L-250fe-30 was confirmed. | confirmed | F_OBSOLETE, E1_DIRECT | History only. |
| L-LIVESCREEN-OPEN-GAPS-01 | R1 and R2 left several items unverified. | downgraded | G_UNVERIFIED, E3_INFERRED | Deferred project record. L-250fe-31 and its #5088 tool result moved here; #1240 and #1351 are E3. |

## 3. Cross-session conflicts and later-Owner corrections

Each row names the canonical entry or entries, the evidence on each side, the decision, and the scope effect.

| ID | Lessons involved | Evidence on each side | Decision and rationale | Scope effect | Status |
| --- | --- | --- | --- | --- | --- |
| CR-01 | A_ALWAYS set: L-REAL-SURFACE-01, L-REVIEW-SHA-01, L-TEST-PROOF-01, L-MERGE-GATE-01, L-EVIDENCE-INTEGRITY-01, L-CURRENT-STATE-01 and others | Round 1 found A_ALWAYS lessons whose E1 pointed at assistant text. Round 2 found the same in five more. | Apply the review gate first. Replace with a non-assistant E1 or demote. The active A set is 12. | Global. Unsupported A rules do not load. | resolved |
| CR-02 | L-CONTINUE-GOAL-01 (alias L-24ae2-19) | The report said five repeats. #503, #521, #523 and #588 are direct repeats. #1015 says no DAG and no goal migration, not the same instruction. | Count four direct repeats and cite #1015 separately. | Global preference. Repeat count is evidence, not rhetoric. | resolved |
| CR-03 | L-PARALLEL-ISOLATION-01 (alias L-25081-24) | The quote `不得干扰正在并行进行的` is at message 2, role=custom, custom_type=goal-continuation. The report's table implied a direct chat turn. | Keep the quote but label it as the Owner GOAL continuation copy. | Project. The rule is still an Owner instruction. | resolved |
| CR-04 | L-STATUS-REPORT-01 (alias L-253a6-23) | #692 adds CONFIRMED-05 to the round. #671 already wrote `保留给 Owner 决定` in the final report. The earlier wording implied a late discovery. | Rewrite the lesson as an explicit disposition requirement. Add #671 as the deferred-item locator. | Project. The requirement is plan-time visibility, not blame. | resolved |
| CR-05 | L-MERGE-GATE-01 (alias L-250fe-01) | #2034 is the Agent summary. #2033 is the terminal notification with `fixture: 866 / 5`. | Use #2033. | Global. Evidence strength unchanged. | resolved |
| CR-06 | L-MERGE-GATE-01 (alias L-250fe-02) | #2774 is the Agent summary. #2773 is the tool result with the wrapper argv and `struct RoundCmd`. | Use #2773. | Global. | resolved |
| CR-07 | L-CI-ENV-01 (alias L-250fe-12) | #4165 is an English thinking note. #4181 is the Chinese summary. #4164 is the test code with 120 ms work and 150 ms wait. | Use #4164 as the primary locator and #4181 as corroboration. | Tool. The fixed-sleep rule stays conditional. | resolved |
| CR-08 | L-IDENTITY-KEYS-01 (alias L-250fe-23) | #3369 is the Agent analysis. #3434 is the memory-save tool result with `永远看不见自己的发布`. #3063 F2 is the gate verdict. | Use #3434, note #3063 as the stronger source. | Project. The key names stay project-specific. | resolved |
| CR-09 | L-LIVESCREEN-RELEASE-01 and L-LIVESCREEN-OPEN-GAPS-01 (alias L-250fe-31) | #5093 is the final Agent summary. #5088 is the open-box tool result listing V31-10 and FV-2. | Use #5088. | Project. The item stays unverified. | resolved |
| CR-10 | L-REAL-SURFACE-01 (alias L-24b91-01) | #659 is a command list without a `meta` row. #704 contains `meta        Install`. | Use #704. | Global. | resolved |
| CR-11 | L-REAL-PARAM-01 (alias L-24b91-09) | #2371 says two failures. #2407 says `连续 3 次`. | Use #2407. | Global. The rule is still B. | resolved |
| CR-12 | L-OWNER-AUTH-01 (alias L-24b91-24) | #1913 says `按你的批准落定`. The nine Owner messages 547, 740, 830, 1085, 1457, 1473, 1545, 2696 and 2843 were enumerated. None approves the 15-minute cadence or the 600/660/840 budgets. | The parameters are an Agent decision, not an Owner approval. The attribution is corrected. The approval rule becomes A8. | Global for approval provenance. The measured values stay E_PROJECT_ONLY. | resolved |
| CR-13 | L-DETECTION-PROOF-01 (alias L-25081-06) | #286 shows an empty `INCIDENTS:` list. The `observer_last_tick` overwrite order exists only in assistant #287. | Downgrade to B/E3. Keep the observed symptom; the causal order is a residual proof gap. | Global. The rule is still useful but not E1. | downgraded |
| CR-14 | L-REVIEW-OPS-01 (alias L-253a6-09) | #641 is the assistant summary of a 19-minute stall. The stall itself is visible in the timeline. | Downgrade to B/E3 and merge into the review-operations lesson. | Global. The time-box rule remains. | downgraded |
| CR-15 | none (alias L-24ae2-24) | #522 is the Agent's own bottleneck analysis. The review-fix-review cost was never measured against a counterfactual. | Drop as a summary-only, project-specific analysis. The concrete review-operations lesson replaces it. | None. | dropped |
| CR-16 | L-MODEL-TABLE-01, L-OBSOLETE-CARBON-NEON-01 | The task book assigns Hydrogen High per ticket and Wave, Codex GPT-6.2-Sol High for final review, and Neon only for final review. After a quota failure the Agent chose Carbon. The Owner replied `不要用carbon 用neon`. | The Owner table is primary. Carbon and Neon implementation are one-off. Using Neon for implementation consumes its final-review independence. | Project model table plus a global rule to ask before substitution. | resolved |
| CR-17 | L-OBSOLETE-MODEL-ROUTING-01 | The early routing pinned all deep-low work to opencode-go deepseek-v4.1-flash. The provider hit a weekly limit and the session switched to commandcode. Later sessions used further variants. | Mark the early routing obsolete and transient. Do not copy a model name into a rule. | Model. No global rule. | obsolete |
| CR-18 | L-LIVESCREEN-RELEASE-01 | The measured 60/120/600/660/840 values and the 15-minute cadence were written as `按你的批准` in #1913. CR-12 shows no Owner approval. | Keep the values as one real measurement in the project record. They are not global defaults and not an Owner approval. | Project. Re-measure before reuse. | resolved |
| CR-19 | L-OBSERVE-ONLY-01, L-OBSERVE-MODE-01 | Owner #405 says `无需修复和干预故障`. A watchdog installed before that instruction was retained and disclosed at #406. | The observe-only rule stands. Existing interventions must be inventoried and individually confirmed. The watchdog was removed at close. | Project. The rule is not a ban on emergency response. | resolved |
| CR-20 | L-IRREVERSIBLE-SAFETY-01 | The Agent deleted 57 local branches, 43 remote branches and 36 worktrees before the protection package. Owner #2843 then ordered an immediate pause and a protection package. | The later Owner correction wins. Protection, inventory and a clone-verified bundle come before deletion. | Global. Cleanup order is a hard gate. | resolved |
| CR-21 | L-LOCAL-RECORDS-01 | The initial RC16 requirement asked for 8-section numerical parity with old Node reports. Owner #1457 said to check local records. Owner #1473 said historical reports can be discarded and business rules are durable. | The later Owner correction wins for this project. Preserve the rules and formulas; drop numerical parity. The general lesson is to search local records before declaring data missing. | Project preference plus a global search rule. | resolved |
| CR-22 | L-CROSS-PLATFORM-TESTS-01 | Windows compile errors led to deleting or gating whole test files. Owner #3948 forbade deleting a whole cross-platform business test because of a Windows compile error. | Classify tests into Unix-only, Windows-equivalent and dual-platform. Gate only the genuinely Unix-only implementation detail. | Project preference. The classification method is global. | resolved |
| CR-23 | L-EFFECTIVE-ROUTING-01, L-MODEL-CAPABILITY-01 | The Owner instruction and the config default named `opencode-go/deepseek-v4.1-flash`. The `quick` category chain starts with `commandcode/deepseek/deepseek-v4.1-flash`. Reflection run 156 attempt 1 used commandcode flash and got HTTP 429; attempt 2 used `opencode-go/minimax-m3` and got HTTP 403. Neither attempt used the Owner-directed model. | Record requested, resolved and actual models. A default or an instruction does not prove the category chain. Model names and quota state are transient. One-off substitution is not a rule. | Tool and model. The successful end-to-end reflection remains unverified. | resolved with a verification gap |
| CR-24 | none (alias L-24705-18) | The ticket-only session ended with a 31/31 document topology but no Cargo test. The report correctly says document topology is not implementation feasibility. | Drop as a status caveat, not a reusable rule. The merge gate and real-surface lessons cover the risk. | None. | dropped |
| CR-25 | none (alias L-24ae2-28) | The session used plain task fan-out and never compared it with a native DAG. The DAG speedup and the reviewer-stall cause were both unmeasured. | Drop as a non-actionable counterfactual. Do not cite it as evidence that DAG is useless or that a model is unstable. | None. | dropped |
| CR-26 | L-LIVESCREEN-OPEN-GAPS-01 | The trial session showed 13 changed files. The follow-up explained 8 dirty files from a parallel V3.1 session. The difference was not reconstructed. | Keep the item unverified in the project gap record. Do not claim the full 13-file set was explained. | Project. Closing probe is the original trial transcript. | deferred |
| CR-27 | L-LIVESCREEN-OPEN-GAPS-01 | The final `kaz-neat` cleanup GOAL was received but the session stopped at the skill gate. No cleanup report, branch deletion or final remote sync happened. | Keep the cleanup as not executed. Do not let the earlier FV-2 worktree cleanup stand in for this new GOAL. | Project. Closing probe is a fresh cleanup round. | deferred |
| CR-28 | L-LIVESCREEN-OPEN-GAPS-01 | macOS production 558/0 and fixture 1021/0; Windows production 500/0/4 ignored and fixture 938/0/4 ignored. The 58 and 83 differences were not mapped test by test. | Do not claim equal coverage. Export test names and explain every missing test. Keep the item deferred until the diff exists. | Project. Platform evidence is not equal just because both are green. | deferred |
| CR-29 | L-NAMED-SKILL-GATE-01 | Owner #1524 says `Owner 正式授权执行` and asks to use `kaz-neat`. The skill says the initial cleanup instruction does not replace the post-report confirmation. The session did not resolve the conflict. | Preview, inventory and one precise confirmation. The opening authorization does not replace the post-report confirmation unless the Owner explicitly waives the gate. | Project. See OQ-01. | open |
| CR-30 | L-OBSOLETE-CAPACITY-SILENT-01 | The early report said capacity stop was silent in stdout and that 09:15 was `no_configured_slot`. Full enumeration found 64 JSON blocks with `status=failed`, `errors[].reason=storage_error`, and a separate `slot_reason`. | The later full-enumeration evidence wins. Both early claims are obsolete. | Project history. The active replacement is L-EVIDENCE-INTEGRITY-01 and L-ERROR-REASON-01. | obsolete |

## 4. Reflection model-resolution finding

This finding comes from `research/NATIVE-COMMAND-EXPERIMENTS.md` sections 5.2 and 5.3 and from the matrix review's U01 correction. It is a cross-session conflict because the Owner instruction and the effective category chain disagree.

Evidence:

- The live config header records the Owner instruction: use `opencode-go/deepseek-v4.1-flash`, with commandcode and Claude Sonnet 4.6 as fallbacks.
- `~/.omo/agent/settings.json` has `defaultProvider: opencode-go` and `defaultModel: deepseek-v4.1-flash`.
- The `quick` category chain in `~/.omo/omo.jsonc` starts with `commandcode/deepseek/deepseek-v4.1-flash` and then `antigravity/claude-haiku-4-5-20251001`. It does not contain `opencode-go/deepseek-v4.1-flash`.
- Real reflection run `reflection-run-156` recorded category `quick`. Attempt 1 used `commandcode/deepseek/deepseek-v4.1-flash` and got HTTP 429 `insufficient_quota`. Attempt 2 used `opencode-go/minimax-m3` and got HTTP 403 `permission_error`. Neither attempted the Owner-directed model.
- The run parked with `streak: 6` at `2026-12-09T02:35:11.696Z`. The real repository HEAD stayed `d42b4b26f08016627a4282e8083fcfa7ee348b04`. No memory merge happened.

Decision:

- Add `L-EFFECTIVE-ROUTING-01` as an active B_CONDITIONAL lesson in the tool scope.
- Rule: read the category chain, record requested, resolved and actual models, and verify access with a real output. A default model or an Owner instruction does not prove the effective route.
- Keep model names and quota state transient. Do not write `opencode-go`, `commandcode`, `minimax-m3` or any quota state into a global rule.
- Keep the Owner's model table as `L-MODEL-TABLE-01` in the project scope. The table is primary for that project; a substitution is the Owner's decision.
- Do not turn the failed run into "reflection works" or "reflection is broken". The successful end-to-end reflection remains unverified. The park is real; the missing step is a model response and a memory merge.
- Review in this repair (2026-12-09): the file locator `§5.2-5.3, reflection-run-156` and the quote `opencode-go/minimax-m3`, the B_CONDITIONAL class, the tool scope and the memory carrier in `memory/memory-seed/notes/engineering/context-and-orchestration.md` were checked. No round-1 or round-2 session review covered this entry.

Scope effect:

- `L-EFFECTIVE-ROUTING-01` is tool-scoped and conditional on model routing.
- `L-MODEL-CAPABILITY-01` covers the real-output smoke.
- `L-MODEL-TABLE-01` stays project-specific.
- `L-OBSOLETE-MODEL-ROUTING-01` and `L-OBSOLETE-CARBON-NEON-01` preserve the old choices as history.

## 5. Dropped or demoted

| Item | Disposition | Reason |
| --- | --- | --- |
| L-24ae2-03 to L-IDENTITY-HASH-01 | demoted A to B | The rule is strong, but it only applies when an identity combines multiple fields. Keeping it in A would inflate the always-loaded set. |
| L-24ae2-05 to L-PARTIAL-MERGE-01 | demoted A to B | The rule only applies to a Phase A slice. The full-merge part stays in L-MERGE-GATE-01. |
| L-25081-06 to L-DETECTION-PROOF-01 | demoted A to B/E3 | The empty incident list is observed, but the overwrite order is only in the assistant analysis. The rule survives; the strength does not. |
| L-253a6-09 to L-REVIEW-OPS-01 | demoted B to E3 | The 19-minute stall is described only by the assistant. The review-operations lesson is carried by the stronger #89 tool result. |
| L-24ae2-10 to L-MONOTONIC-ID-01 | reclassified B to D | The source is an assistant code analysis. The pitfall is specific and useful, but it is recalled when relevant, not a conditional rule. |
| L-24ae2-24 | dropped | A project-specific, summary-only bottleneck analysis. The concrete review-operations lesson replaces it. |
| L-24ae2-28 | dropped | A non-actionable counterfactual about DAG speedup and reviewer stalls. Neither side was measured. |
| L-24705-15 | dropped | A niche CSV encoding detail. The general rule is "preserve the original format of machine-edited files", which is too vague to carry as a separate lesson. |
| L-24705-18 | dropped | A status caveat about document topology versus implementation feasibility. It is not a reusable rule. |
| L-OBSOLETE-OPPORTUNITY-LEDGER-01 | obsolete | The Owner removed the nominal-opportunity ledger. The replacement is L-DERIVE-LEDGER-01. |
| L-OBSOLETE-MODEL-ROUTING-01 | obsolete | A one-off model pin that was superseded by quota and later routing. |
| L-OBSOLETE-CAPACITY-SILENT-01 | obsolete | Two early claims were retracted after full enumeration. |
| L-OBSOLETE-MODEL-QUOTA-01 | obsolete | A quota and model state is session state, not a rule. |
| L-OBSOLETE-CARBON-NEON-01 | obsolete | Carbon was rejected; Neon implementation was a one-off that consumed final-review independence. |
| L-LIVESCREEN-OPEN-GAPS-01 | deferred | Project field and runtime gaps remain. They are not rules and must not be loaded into the portable seed. |

Merged duplicates that do not appear as separate entries:

- The plan graph lessons L-24705-07, L-24705-08 and L-24705-09 merged into L-PLAN-GRAPH-01.
- The review operations lessons L-24ae2-14, L-253a6-09, L-25650-12 and L-25650-13 merged into L-REVIEW-OPS-01.
- The detection lessons L-24705-19, L-25081-06, L-25081-07, L-25081-08, L-25081-09 and L-25081-15 merged into L-DETECTION-PROOF-01.
- The measurement lessons L-25081-03, L-25081-04, L-25081-13, L-25081-17 and L-253a6-10 merged into L-MEASUREMENT-01.
- The cleanup lessons L-24b91-06, L-24b91-16, L-250fe-15, L-250fe-20, L-25081-14 and L-25650-10 merged into L-IRREVERSIBLE-SAFETY-01.
- The status lessons L-250fe-07, L-250fe-08, L-250fe-21, L-25650-08, L-24b91-12 and L-24ae2-23 merged into L-HONEST-STATUS-01.

## 6. Open questions for the Owner

Only two questions require an Owner decision. Both are recorded, not blocking the registry.

| ID | Question | Why the evidence cannot settle it | Recommendation |
| --- | --- | --- | --- |
| OQ-01 | For the final LiveScreen cleanup, does the #1524 GOAL count as the post-inventory confirmation required by `kaz-neat-freak`, or should the next session produce the KEEP/MERGE/ARCHIVE/DELETE/BLOCKED preview and ask once more? | The GOAL says cleanup is authorized and names the skill. The skill says the initial cleanup instruction does not replace the post-report confirmation. Both are Owner-authored instructions, and the session ended before resolving them. | Produce the read-only preview and ask one precise question. If the Owner wants the GOAL to count as confirmation, record that waiver in the cleanup report. |
| OQ-02 | Should the `quick` category chain be changed so reflection uses `opencode-go/deepseek-v4.1-flash`, or should reflection keep its own explicit model? | The Owner instruction and config default name that model. The `quick` chain starts with commandcode flash. Run 156 used commandcode flash and minimax-m3, not the named model. The evidence shows the mismatch but not the Owner's preferred fix. | Inspect the current `quick` chain. Either add the named model first or give reflection an explicit model. Record the actual model in the run ledger either way. |

## 7. Verification

Commands and results:

| Check | Command | Result |
| --- | --- | --- |
| Registry parses | `ruby /tmp/validate_registry.rb` and `ruby /tmp/validate_registry_full.rb` | 79 lessons, 79 unique IDs |
| Class counts | same | A 12, B 24, C 19, D 15, E 3, F 5, G 1 |
| Status counts | same | active 73, deferred 1, obsolete 5 |
| Disposition counts | same | corrected 42, downgraded 8, confirmed 29 |
| Active fields | same | no missing ID, title, class, scope, trigger, rule, evidence, carrier or review disposition |
| A_ALWAYS gate | same | 12 A entries, all primary locators are non-assistant E1 |
| E1 on assistant | same | 0 records across all active entries |
| Alias uniqueness | same | no duplicate alias; L-250fe-31 maps only to L-LIVESCREEN-OPEN-GAPS-01; L-25650-09 and L-25650-10 are separate rows |
| Carrier coverage | same | every active entry has a carrier: AGENTS 6, rules 13, skill 25 (11 named, 14 skill-category), memory 11, agreement 15, hook 3 |
| Quote length | same | every quote is 30 characters or fewer |
| Replay coverage | manual table in `LESSON-REGISTRY.md` section 3 | 8 of 8 classes have at least one canonical lesson |
| Whitespace | `git diff --check` and trailing-space scan | clean |

The synthesis review resolution is in `evidence/SYNTHESIS-REVIEW-RESOLUTION.md`. It maps each finding to fixed, downgraded or deferred. The session reports, the existing review records, the existing resolutions, the matrix, global config, the memory repository and governance files were not modified.
