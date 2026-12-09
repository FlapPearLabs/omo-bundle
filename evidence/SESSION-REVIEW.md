# Independent session review — Round 1

## Scope

- Reviewed: `01a253a6` (28 lessons), `01a24ae2` (28), `01a25081` (34), `01a24705` (19), `01a25650` (22).
- Pending, not reviewed this round: `01a24b91`, `01a250fe`.
- Reviewer note: the built-in gate reviewer was unavailable because of the commandcode usage limit. This review was performed by a fresh independent worker that did not write any of the five reports. I only read the reports and the normalized session material; I did not edit the reports.
- Read-only inputs: the five reports under `evidence/sessions/`, plus `/tmp/omo-bundle-sessions/<session-id>/{skim*.md,full/chunk-*.md,index.json}`. The raw JSONL was not read.

## Method and limits

- I sampled 21 lessons across the five reports: at least one A/PREFERENCE claim, one C failure claim, and one D decision claim per session where available.
- I checked all 27 C_PREFERENCE evidence records in the five reports, not only the sampled ones.
- A `message_index` in the full chunks can contain several blocks (`thinking`, `text`, `tool_call`, `tool_result`). I matched each quote against all blocks carrying that `message_index`, then checked the timestamp and role from the locator. This matters: an early naive parse that kept only one block per index produced false "quote missing" results; the reports were not at fault.
- `confirmed` below means the quoted text exists at the stated message and timestamp. It does not mean the lesson's interpretation is beyond dispute; interpretation issues are called out in the correction column.
- I did not re-read every tool result or thinking block. Numbers and claims outside the sampled lessons were not independently recomputed.

## Sampled lesson verdicts

| Session | Lesson | Claim | Locator checked | Verdict | Correction |
|---|---|---|---|---|---|
| 01a253a6 | L-253a6-01 | Prove artifact provenance before explaining an anomaly. | #87 assistant text, 2026-12-08T03:29:27Z, `8 个脏文件是 V3.1 会话` | needs-fix | Quote is verbatim, but the source is an assistant summary. `E1_DIRECT` is wrong; cite the `git status`/`worktree list` tool output or downgrade to E2/E3. |
| 01a253a6 | L-253a6-04 | A backfill repair must prove reachability for already-processed data. | #714 toolResult (review verdict), 2026-12-08T07:05:15Z, `Re-sync does not re-query` | confirmed | F1 High review verdict; E1 is valid. |
| 01a253a6 | L-253a6-23 | Give every confirmed defect a disposition at plan time, not at the final report. | #692 user, 2026-12-08T07:03:21Z, `CONFIRMED-05` | needs-fix | The quote proves the Owner added CONFIRMED-05, not that the first plan missed it. Add #671 (the final-report edit says `CONFIRMED-05` was out of scope) or rewrite the lesson as an explicit deferral, not a late discovery. |
| 01a253a6 | L-253a6-15 | Evidence first; unknown over guess. | #3 user, 2026-12-08T03:16:09Z, `不要仅根据阶段性汇报猜测根因` | confirmed | Verbatim Owner quote. |
| 01a24ae2 | L-24ae2-22 | Effective parallelism means tickets progressing, not agents running. | #1015 user, 2026-12-06T15:22:46Z, `不为凑数量而制造重复审查` | confirmed | Verbatim; the same message says the goal is not 6-8 agents with only a few tickets moving. |
| 01a24ae2 | L-24ae2-09 | Enumerate the whole evidence set before absence or count claims. | #4100 assistant text, 2026-12-07T01:46:39Z, `9 张物理表` | confirmed | Quote is verbatim. E2 is defensible (11→9 tables; 9/10→4 bypasses), but the evidence block lists only one locator. Add the second locator and the first wrong count. A_ALWAYS should still be re-graded per the rubric fix below. |
| 01a24ae2 | L-24ae2-24 | The review-fix-review loop is the main schedule risk. | #522 assistant text, 2026-12-06T13:00:42Z, `审查-修复-复审循环是主瓶颈` | needs-fix | Verbatim, but this is the Agent's own bottleneck analysis, not a measured verdict. `E1_DIRECT` is wrong; downgrade to E3_INFERRED (or E2 if a second measurement is cited). |
| 01a24ae2 | L-24ae2-19 | Do not stop or replan a running goal for a status check. | #503 user, 2026-12-06T12:52:53Z, `不中断当前 Goal` | needs-fix | The preference is supported, but "The Owner stated this five times" overstates. #1015 says `不使用 DAG，不迁移当前 Goal`, which is a no-migration instruction, not a repeat of the status-check rule. Use #503, #521, #523, #588 as the four direct repeats and cite #1015 separately. |
| 01a25081 | L-25081-20 | In an observation run, detect and record, do not repair or intervene. | #405 user, 2026-12-07T15:46:04Z, `无需修复和干预故障` | confirmed | Verbatim; the full sentence is `你只负责检测，负责任的记录数据和情况即可，无需修复和干预故障`. |
| 01a25081 | L-25081-02 | "No output" must enumerate the whole input. | #1042 assistant text, 2026-12-08T02:14:26Z, `推翻了我先前 D-05 的判断` | needs-fix | Quote is verbatim, but the source is an assistant summary. Cite #1043 toolResult (`blocks: 64 run_id null: 16` plus the capacity_stop JSON) or downgrade. |
| 01a25081 | L-25081-14 | Destructive cleanup needs path-level authorization and itemized records. | #748 toolResult (ask_user_question answer), 2026-12-08T01:17:15Z, `授权我清理构建缓存` | confirmed | Direct Owner answer. The path-level/itemized procedure is the Agent's own method; keep it as a lesson, not as an Owner requirement. |
| 01a25081 | L-25081-24 | Parallel workflows must not interfere. | #2 custom (`goal-continuation`), 2026-12-07T12:37:01Z, `不得干扰正在并行进行的` | confirmed | Quote is verbatim, but the locator is a goal-continuation copy, not a direct user turn. The A.1 table's "Owner 直接说过" should say "Owner GOAL (goal-continuation copy)". |
| 01a25081 | L-25081-05 | Fixtures must use the production payload shape. | #928 assistant text, 2026-12-08T01:56:50Z, `fixture 用的是数字` | needs-fix | Quote is a verbatim substring of the assistant text (`测试 fixture 用的是数字…`), but `E1_DIRECT` is wrong: it is an assistant summary. Cite the fixture source or the replay test, or downgrade. |
| 01a24705 | L-24705-01 | Keep phase-gated work inside the authorized phase. | #729 user, 2026-12-06T08:10:36Z, `不开始实施` | confirmed | Verbatim; #729 also says `不合并 PR #13` and `不执行 T08`. |
| 01a24705 | L-24705-08 | Derive file ownership mechanically from ticket declarations. | #321 custom wake containing Reviewer B's report, 2026-12-05T17:10:44Z, `claim is false` | confirmed | Reviewer B H3 is embedded in the wake; E2 with #1030 is appropriate. |
| 01a24705 | L-24705-07 | Merge HARD, INTERFACE and FILE edges before declaring a schedule executable. | #1086 user, 2026-12-06T09:59:41Z, `不足以证明实际施工不存在死锁` | confirmed | Direct Owner review receipt; E1 is valid. |
| 01a24705 | L-24705-14 | Recover a blocked push through the GitHub API only with SHA proof. | #1156 toolResult, 2026-12-06T10:06:47Z, `match False` | confirmed | Direct command output: `tree ... match True`, `commit ... match False`. |
| 01a25650 | L-25650-05 | Local equivalent acceptance must not claim GitHub Actions passed. | #1271 user, 2026-12-09T01:49:15Z, `不得声称 GitHub Actions 已通过` | confirmed | Verbatim; the same message also says `不伪造 GitHub Actions 通过状态`. |
| 01a25650 | L-25650-01 | A failure-path test must prove it reached the failure branch. | #1123 assistant text, 2026-12-08T18:25:44Z, `是假阳性` | needs-fix | Quote is verbatim, but it is the Agent's own summary. Cite the test fixture and red-test commit (or the施工者's message), or downgrade. A_ALWAYS also needs E1. |
| 01a25650 | L-25650-02 | Platform-specific code must run on the target platform. | #247 assistant text, 2026-12-08T16:17:52Z, `IsEnabled=False` | needs-fix | Quote is in an assistant summary, and E2 on an A_ALWAYS violates the rubric's A_ALWAYS=E1 rule. Cite the Windows probe output or downgrade to B_CONDITIONAL. |
| 01a25650 | L-25650-18 | Use Owner-authorized real machines for platform evidence when cloud CI cannot start. | #1271 user, 2026-12-09T01:49:15Z, `正式授权使用双平台本地原生测试` | confirmed | Verbatim; the same message limits the authorization to the test environment, not the quality bar. |

## Owner preference claims

All 27 C_PREFERENCE evidence records were checked. Every one has a verbatim quote; none is E3-only, and none rests on an Agent statement alone. The only caveat is 01a25081 L-25081-24, whose quote comes from a `goal-continuation` custom message rather than a user turn.

| Session | Lesson | Quote (<=30 chars) | Locator / role | Verbatim Owner quote? |
|---|---|---|---|---|
| 01a253a6 | L-253a6-15 | `不要仅根据阶段性汇报猜测根因` | #3 user | yes |
| 01a253a6 | L-253a6-16 | `低容量时拒绝采集是正确行为` | #3 user | yes |
| 01a253a6 | L-253a6-17 | `不能因为单次集中超时就直接提高全部超时参数` | #3 user | yes |
| 01a253a6 | L-253a6-18 | `标记 UNRESOLVED_SUSPECTED` | #692 user | yes |
| 01a253a6 | L-253a6-19 | `不重新规划，不丢弃已经完成的代码` | #692 user | yes |
| 01a253a6 | L-253a6-20 | `不得进入 V3.1 实施者的 Worktree` | #3 user | yes |
| 01a253a6 | L-253a6-21 | `不消耗最终审查额度` | #3 user | yes; one-off quota instruction, correctly project-scoped; keep it out of global rules |
| 01a24ae2 | L-24ae2-19 | `不中断当前 Goal` | #503 user | yes; repeat count needs fixing (see table) |
| 01a24ae2 | L-24ae2-20 | `不允许无意义等待审查结束` | #588 user | yes |
| 01a24ae2 | L-24ae2-21 | `没有测量数据的项目标记 unknown` | #521 user | yes |
| 01a24ae2 | L-24ae2-22 | `不为凑数量而制造重复审查` | #1015 user | yes |
| 01a24ae2 | L-24ae2-23 | `不得标记为 ACCEPTED` | #3995 user | yes |
| 01a25081 | L-25081-20 | `无需修复和干预故障` | #405 user | yes |
| 01a25081 | L-25081-21 | `保留一下证据` | #326 user | yes |
| 01a25081 | L-25081-22 | `不得混淆三个分母` | #1541 user | yes |
| 01a25081 | L-25081-23 | `不删除任何既有分支` | #1541 user | yes |
| 01a25081 | L-25081-24 | `不得干扰正在并行进行的` | #2 custom (`goal-continuation`) | yes, but from the GOAL continuation copy, not a direct user turn; label it as such |
| 01a24705 | L-24705-01 | `不开始实施` | #729 user | yes |
| 01a24705 | L-24705-02 | `不虚报历史审查结果` | #729 user | yes |
| 01a24705 | L-24705-03 | `无需再启动三路全面独立审查` | #729 user; #1086 corroborates | yes |
| 01a24705 | L-24705-04 | `二者不能相互替代` | #729 user | yes |
| 01a25650 | L-25650-05 | `不得声称 GitHub Actions 已通过` | #1271 user | yes |
| 01a25650 | L-25650-06 | `不要重新审查、重新施工` | #1274 user | yes |
| 01a25650 | L-25650-07 | `不允许静默等待或无限轮询` | #1274 user | yes |
| 01a25650 | L-25650-08 | `不得把尚未完成的现场事项标为通过` | #1524 user | yes |
| 01a25650 | L-25650-09 | `不得因清理引入任何产品代码变化` | #1524 user | yes |
| 01a25650 | L-25650-10 | `不能直接假设它覆盖所有准备清理的分支` | #1524 user | yes |

## Project-only / transient leakage

No violation found in the sampled set.

- No LiveScreen-only fact was promoted to a global rule. The reports consistently use `E_PROJECT_ONLY` for LiveScreen facts and keep project-specific preferences at `scope: project`.
- No one-off model name or quota state was written as a permanent rule. The reports explicitly mark model/quota state as `transient` and include `F_OBSOLETE` lessons for the old model routing.
- Two caveats, not violations: 01a253a6 L-253a6-21 is a one-off final-review quota instruction; it is correctly project-scoped and medium-confidence, but a future registry editor could mistake it for a durable policy. 01a25081 L-25081-24's quote is from a goal-continuation copy; it is still the Owner's GOAL text, but the locator should say so.
- 01a25650 L-25650-13 lists specific model names in its failure narrative, but the rule itself is general ("smoke the reviewer, record the actual model ID") and its limits say those names are transient. This is acceptable.

## Coverage gaps

- No report is missing a required A-E section. All five have A (preferences), B (successes), C (failures), D (decisions), E (evidence/locators), plus a lesson index.
- No report covers only the tail. Each has a coverage table and a stated reading method: 01a253a6 reads 1,427 digest blocks, 01a24ae2 5,094, 01a25081 630 kept skim blocks, 01a24705 1,565, 01a25650 756 kept blocks plus the seven messages after the skim cutoff.
- The disclosed boundaries are honest: 01a253a6 did not read every thinking block; 01a24ae2 did not read `signal.md` line by line; 01a25081 did not read the 1,262 dropped blocks; 01a24705 sampled tool results and thinking; 01a25650 found that `skim` ended at #1525 and read #1526-#1532 from the full chunk.
- Reproducibility gap: the evidence locators are message-level (`message_index`), not block-level. Because the normalized transcript splits one message into multiple `thinking`/`text`/`tool_call` blocks, a reader cannot tell which block contains the quote without opening the chunk. Add `content_type` or the block header to each evidence locator. This is a clarity gap, not a missing session.
- Pending: `01a24b91` and `01a250fe` have no reports in this round. They must not be counted as reviewed or approved.

## Round 1 verdict

**CHANGES-REQUIRED**

The five reports are factually well-grounded: every sampled quote exists at its stated message and timestamp, the C_PREFERENCE set has direct Owner quotes, and the project/transient boundaries are mostly correct. The blocking issue is rubric compliance in evidence strength, not the analysis itself. As written, several `A_ALWAYS` lessons do not have the `E1` evidence the rubric requires, and several summary-only claims are labeled `E1_DIRECT`. If merged as-is, the registry would promote unsupported "always" rules.

### Minimum fix list

1. **A_ALWAYS evidence pass.** For every `A_ALWAYS`, either attach a non-assistant `E1` locator (direct Owner quote, command output, review verdict, or exact SHA) or downgrade the class to `B_CONDITIONAL` / `D_LESSON`.
   - `01a24ae2` L-24ae2-01, L-24ae2-02, L-24ae2-03, L-24ae2-04, L-24ae2-09 are `A_ALWAYS` with `E2`; L-24ae2-01 has a direct Owner quote and can be re-labeled `E1`, the other four need an `E1` locator or a class change.
   - `01a25650` L-25650-02 is `A_ALWAYS` with `E2`; add the Windows probe output or downgrade it.
   - `01a253a6` L-253a6-01, `01a25081` L-25081-01/02/03/04/05/06, and `01a25650` L-25650-01 are `A_ALWAYS` with `E1` pointing at assistant-authored content (text or tool-call arguments); replace each with a tool result/review verdict or downgrade.
2. **Re-grade summary-only `E1` claims.** At minimum: 01a253a6 L-253a6-09, 01a24ae2 L-24ae2-24, 01a25081 L-25081-02, 01a25650 L-25650-01. The same pattern also appears in 01a24ae2 L-24ae2-06/08/10/17/18/25/26 and several 01a25081 B/D lessons; sweep them rather than fixing only the sampled rows.
3. **Fix the repeat count.** 01a24ae2 L-24ae2-19 says the Owner stated the status-check rule five times; #1015 is `不使用 DAG，不迁移当前 Goal`, not the same instruction. Use #503/#521/#523/#588 as the four direct repeats and cite #1015 separately.
4. **Label the goal-continuation source.** 01a25081 L-25081-24 should record `message 2, role=custom, custom_type=goal-continuation`; the A.1 table should not imply it was a direct chat turn.
5. **Tighten the CONFIRMED-05 lesson.** 01a253a6 L-253a6-23 currently reads as a late discovery; the cited #692 only shows the Owner adding the item. Add #671 (the final-report edit explicitly deferred it to the Owner) or rewrite the lesson as "record an explicit disposition", not "the first plan missed it".
6. **Optional clarity fix.** Add `content_type`/block header to every evidence locator, and add the second locator to E2 claims that currently list only one (e.g., 01a24ae2 L-24ae2-09).

Once items 1-5 are fixed and the two pending reports are reviewed, this round can move to a second independent pass. The reports do not need to be rewritten; the corrections are evidence-grade and locator fixes.
