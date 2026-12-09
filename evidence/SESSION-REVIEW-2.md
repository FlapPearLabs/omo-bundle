# Independent session review — Round 2

## Scope

- Reviewed this round: `01a24b91` (24 lessons) and `01a250fe` (31 lessons).
- Already covered by Round 1 (`evidence/SESSION-REVIEW.md`), not re-reviewed here: `01a253a6`, `01a24ae2`, `01a25081`, `01a24705`, `01a25650`. Round 1 left `01a24b91` and `01a250fe` explicitly pending; they are the subject of this round.
- Reviewer note: the built-in gate reviewer was unavailable because of the commandcode usage limit. This review was performed by a fresh independent worker that did not write either report. I read the reports and the normalized session material; I did not edit the reports or any bundle file.
- Read-only inputs: the two reports under `evidence/sessions/`, plus `/tmp/omo-bundle-sessions/<session-id>/{skim-part1.md,skim-part2.md,index.json,full/chunk-*.md}`, `.omo/evidence/analysis-rubric.md`, `.omo/evidence/session-review-prompt.md`, and Round 1 for format and consistency.

## Method and limits

- I sampled 15 lessons across the two reports: at least one A/PREFERENCE claim, one C failure claim, and one D decision claim per report, plus the additional records needed to check the locator pattern.
- I checked all 13 `C_PREFERENCE` evidence records in the two reports (6 in `01a24b91`, 7 in `01a250fe`), not only the sampled ones.
- One `message_index` can contain several blocks (`thinking`, `text`, `tool_call`, `tool_result`). I matched each quote across all blocks carrying that index and checked the role and timestamp from the locator. This matters: a naive one-block parse produces false "quote missing" results. The corrections below use the actual block that contains the quote.
- `confirmed` below means the quoted text exists at the stated message, role, and timestamp. It does not mean the lesson's interpretation is beyond dispute; interpretation and evidence-strength issues are called out in the correction column.
- I did not re-read every tool result or thinking block. Numbers and claims outside the sampled lessons and the complete `C_PREFERENCE` set were not independently recomputed. The full locator scan was used to find adjacent-message errors; the fixes below are based on the excerpt actually found.

## Sampled lesson verdicts

| Session | Lesson | Claim | Locator checked | Verdict | Correction |
|---|---|---|---|---|---|
| 01a24b91 | L-24b91-13 | Progress reports must account for partial, in-progress and unverified work (`C_PREFERENCE`). | #547 user, 2026-12-07T05:37:34.469Z, `哪些是在做，进度怎么样` | confirmed | Verbatim. The full message also says `还有几票没有完全赶完`. |
| 01a24b91 | L-24b91-02 | Gate every integration merge on compile and the full suite (`A_ALWAYS`). | #823 toolResult, 2026-12-07T06:23:20.817Z, `error[E0425]` | confirmed | Verbatim command output. `A_ALWAYS` currently carries `E2_REPEATED` as its only strength; see the rubric fix below. |
| 01a24b91 | L-24b91-10 | Separate computation kind from publication kind (D decision; recorded as `B_CONDITIONAL`). | #740 user, 2026-12-07T06:17:24.464Z, `不增加 Rust CLI 发布 kind 参数` | confirmed | Verbatim Owner decision. The same message approves the RC19 file-responsibility amendment. |
| 01a24b91 | L-24b91-01 | Verify the capability at the shipped entry point (`A_ALWAYS`). | #659 toolResult, 2026-12-07T05:57:16.485Z, `meta        Install` | needs-fix | The quote is not at #659. #659 is the production CLI command list without a `meta` row. The quote is at #704 toolResult (2026-12-07T06:10:56.043Z) and #1167 toolResult (2026-12-07T07:03:21.706Z). Replace the locator with #704; that is also direct command output, so `E1_DIRECT` is available. |
| 01a24b91 | L-24b91-09 | One successful real round does not establish a stable parameter (`B_CONDITIONAL`). | #2371 assistant, 2026-12-07T09:10:59.873Z, `连续 3 次` | needs-fix | #2371 says `两次都 body 失败`; it does not contain `连续 3 次`. The quote is at #2407 assistant (2026-12-07T09:13:08.045Z): `4 字段分片连续 3 次 body 失败`. Replace the locator with #2407. |
| 01a24b91 | L-24b91-12 | Missing evidence means UNVERIFIED, not fabricated parity (`B_CONDITIONAL`). | #1173 toolResult, 2026-12-07T07:03:42.943Z, `unverified":8` | confirmed | The YAML `\"` is an escaping artifact; the actual text is `counts={"match":0,"mismatch":0,"unverified":8}`. Quoting the full JSON counter is clearer. |
| 01a24b91 | L-24b91-24 | Owner approval requires a direct Owner message, not a summary (`A_ALWAYS`). | #1913 assistant, 2026-12-07T08:20:45.796Z, `按你的批准落定` | confirmed with note | The quote is the Agent's own misattribution, which is the artifact under review. I enumerated all nine Owner messages (#547, #740, #830, #1085, #1457, #1473, #1545, #2696, #2843); none approves the 15-minute cadence or the 600/660/840 budgets. Record that enumeration in the evidence block, because the no-approval conclusion is a negative check. |
| 01a250fe | L-250fe-17 | The model table is the Owner's; substitution is the Owner's decision (`C_PREFERENCE`). | #4778 user, 2026-12-08T10:20:32.507Z, `不要用carbon 用neon` | confirmed | Verbatim. Task-book message #5, chunk-0001:535-599, confirms Hydrogen High per ticket/Wave, Codex GPT-6.2-Sol High for the final review, and Neon only for the final product review. The report keeps this project-scoped and marks Carbon/Neon transient. |
| 01a250fe | L-250fe-01 | Merge gate must run both lanes on the integration tree (`A_ALWAYS`; C1 failure). | #2034 assistant, 2026-12-07T20:03:29.767Z, `866 passed / 5 failed` | needs-fix | The raw terminal notification is #2033 custom (2026-12-07T20:03:22.672Z): `fixture: 866 / 5` and `test result: FAILED. 3 passed; 5 failed`. Replace the locator with #2033 and keep `E1_DIRECT`; or keep #2034 and downgrade to E2/E3. |
| 01a250fe | L-250fe-02 | Clean text merge is not semantic integration (D1 decision; recorded as `A_ALWAYS`). | #2774 assistant, 2026-12-08T01:32:49.076Z, `RoundCmd 没有这些参数` | needs-fix | The raw tool results are #2773 (2026-12-08T01:32:45.138Z; wrapper argv plus `struct RoundCmd`) and #2775 (2026-12-08T01:32:49.103Z; full wrapper format string plus CollectCmd flags). The original text also puts backticks around `RoundCmd`. Replace the locator with #2773 or #2775, or downgrade to E2/E3. |
| 01a250fe | L-250fe-31 | Real field acceptance is still unverified (`G_UNVERIFIED`). | #5093 assistant, 2026-12-08T12:53:24.173Z, `20 完成 / 2 标记阻塞` | needs-fix | This is the final assistant summary. The tool evidence is #5088 (2026-12-08T12:53:00.613Z; `open boxes` lists V31-10 and FV-2) and #4985/#5086 (custom; `Remaining top-level checkboxes: 2 of 22`). Cite #5088 and keep E1, or mark the current #5093 evidence `E3_INFERRED`. |
| 01a250fe | L-250fe-12 | Fixed sleep is a flake source on shared runners (`B_CONDITIONAL`). | #4165 assistant thinking, 2026-12-08T07:59:08.374Z, `120 ms 的工作只等了 150 ms` | needs-fix | #4165 says in English `120ms work + 150ms wait = 30ms margin`; the exact Chinese quote is at #4181 assistant (2026-12-08T08:00:38.286Z). Replace the locator with #4181, or use the exact English phrase at #4165. The stronger E1 source is #4164 toolResult (the test code with the 120 ms / 150 ms values). |
| 01a250fe | L-250fe-23 | Producer and consumer identity keys must match (`D_LESSON`). | #3369 assistant, 2026-12-08T03:13:35.894Z, `永远看不见自己的发布` | needs-fix | #3369 says `每个轮次都看不见自己发的报表`; the exact quote is at #3434 toolResult (2026-12-08T06:30:03.631Z) and #3433/#3435 assistant. #3434 is a memory-save summary, not the primary finding; the stronger source is the gate review verdict that found F2. Replace the locator with the review verdict or use the exact #3369 phrase. |
| 01a250fe | L-250fe-03 | A review verdict binds one SHA (`A_ALWAYS`). | #3697 assistant, 2026-12-08T06:56:53.961Z, `PASS 绑定的是 569d162` | confirmed (format-only) | The original has backticks around `569d162`; the quote is otherwise verbatim. The role is assistant (the Agent is asking for a narrow re-review), so E1 for the rule is weak; part of the A_ALWAYS evidence pass below. |
| 01a250fe | L-250fe-14 | Security guards must fail-closed and derive the refusal reason (`B_CONDITIONAL`). | #4397 assistant, 2026-12-08T08:37:29.234Z, `所有错误都被标成 capacity_stop` | confirmed (format-only) | The original has backticks around `capacity_stop`; the quote is verbatim after markdown stripping. No blocking change for a `B_CONDITIONAL` lesson, but a tool result or review verdict would be stronger than the assistant summary. |

## Owner preference claims

All 13 `C_PREFERENCE` evidence records were checked. Every one has a verbatim Owner quote in a `user` message; none is `E3`-only, and none rests on an Agent statement. The `message_index`, role, and timestamp in the evidence blocks all match.

| Session | Lesson | Quote (<=30 chars) | Locator / role | Verbatim Owner quote? |
|---|---|---|---|---|
| 01a24b91 | L-24b91-13 | `哪些是在做，进度怎么样` | #547 user, 2026-12-07T05:37:34.469Z | yes |
| 01a24b91 | L-24b91-14 | `保持当前 Goal，不中断其他施工，不重新规划` | #740 user, 2026-12-07T06:17:24.464Z | yes |
| 01a24b91 | L-24b91-15 | `不追溯伪造历史审查记录` | #740 user, 2026-12-07T06:17:24.464Z | yes |
| 01a24b91 | L-24b91-16 | `安全性优先于分支数量和磁盘清洁程度` | #2843 user, 2026-12-07T11:50:37.434Z | yes |
| 01a24b91 | L-24b91-17 | `你可以看一下本地hermes 以及本地文件` | #1457 user, 2026-12-07T07:37:56.508Z | yes |
| 01a24b91 | L-24b91-18 | `历史报表可以废弃` | #1473 user, 2026-12-07T07:38:29.078Z | yes |
| 01a250fe | L-250fe-16 | `不要因为这项补充重新规划整个工程` | #87 user, 2026-12-07T16:52:42.076Z | yes |
| 01a250fe | L-250fe-17 | `不要用carbon 用neon` | #4778 user, 2026-12-08T10:20:32.507Z | yes; this is the model-table correction, correctly project-scoped |
| 01a250fe | L-250fe-18 | `不得提前切换生产环境` | #3021 user, 2026-12-08T02:29:42.923Z | yes |
| 01a250fe | L-250fe-19 | `可以不等acitions` | #4587 user, 2026-12-08T09:43:13.467Z | yes |
| 01a250fe | L-250fe-20 | `禁止 git reset --hard` | #5000 user, 2026-12-08T12:44:52.523Z | yes |
| 01a250fe | L-250fe-21 | `不要把未验证项目标记 PASS` | #5000 user, 2026-12-08T12:44:52.523Z | yes |
| 01a250fe | L-250fe-22 | `不得只因为 Windows 编译报错就删除整项跨平台业务测试` | #3948 user, 2026-12-08T07:45:33.087Z | yes; exactly 30 characters |

## Project-only / transient leakage

No violation found in the two reports.

- `01a250fe` keeps the model table at `scope: project` (`L-250fe-17`) and explicitly records Carbon and Neon as one-off/transient (`L-250fe-30` is `F_OBSOLETE`, `scope: transient`; A.2 lists both under "not a preference"). The report does not turn either model name into a permanent global rule. The task book itself scopes the table to this round (§5), and the report's limits say the model names and quota state are session state.
- `01a250fe` keeps the Windows machine preference (`L-250fe-19`) and the cross-platform test-preservation rule (`L-250fe-22`) at `scope: project`; `L-250fe-29` is explicitly `E_PROJECT_ONLY` for the V3.1 branch/tag/SHA/phase names.
- `01a24b91` keeps the old-report decision (`L-24b91-18`) at `scope: project`; `L-24b91-19` is `E_PROJECT_ONLY` for the LiveScreen contract topology and measured 60/120/600/660/840 values; `L-24b91-08` explicitly says the measured values are platform-specific and must not be copied. `L-24b91-13` is correctly marked `transient` for the Codex quota-based routing.
- Borderline but acceptable: `L-24b91-16` is `scope: global`, but the quoted preference (`安全性优先于分支数量和磁盘清洁程度`) is a general cleanup-safety preference, not a LiveScreen-only fact. `L-24b91-17` is `scope: global`, but "search local records before declaring data missing" is a general working preference. Neither is a clear project-only leak.

## Coverage gaps

- No report is missing a required A-E section. Both have A (preferences), B (successes), C (failures), D (decisions), E (evidence/locators), plus a lesson index.
- No report covers only the tail. `01a24b91` covers message indexes 1-2881 and all 9 Owner messages; `01a250fe` covers message indexes 1-5093 and all 29 Owner messages. I verified the user counts (9 and 29) and the first/last indexes against `index.json`.
- Both reports disclose their limits: `01a24b91` lists 2,343 dropped skim blocks and truncated tool results; `01a250fe` lists 4,468 dropped blocks and unread/truncated material. No chunk is reported missing or unreadable.
- Reproducibility gap (same as Round 1): locators are message-level, not block-level. A message index can contain `thinking`, `text`, `tool_call`, and `tool_result` blocks; the `L-24b91-01` mismatch is an example of a quote that exists at a different message. Adding `content_type` or the block header to each evidence locator would make the reports auditable without opening the chunk.
- Registry-readiness gap: `01a24b91` has five `A_ALWAYS` lessons (`L-24b91-01` through `L-24b91-05`) whose only strength is `E2_REPEATED`; the rubric requires `A_ALWAYS` to have `E1` evidence. `01a250fe` has eight `A_ALWAYS` lessons (`L-250fe-01` through `L-250fe-08`) anchored mostly on assistant-authored text rather than command output, review verdicts, or exact SHAs. These are not coverage gaps, but they must be fixed before the lessons can enter the registry as `A_ALWAYS`.

## Round 2 verdict

**CHANGES-REQUIRED**

The analysis is factually strong and the preference layer is solid: every sampled quote exists at its stated message and timestamp, all 13 `C_PREFERENCE` records have direct Owner quotes, and there is no project-only or transient leakage. The blocking issues are locator precision and evidence-strength compliance, not the substance of the lessons. Several lessons cite an adjacent message rather than the block containing the quote, several `A_ALWAYS` lessons rest on assistant summaries, and `01a24b91` has five `A_ALWAYS` lessons with `E2` as the only strength. These are mechanical fixes; the reports do not need a rewrite.

### Minimum fix list

1. **`01a24b91` L-24b91-01:** change the locator from #659 to #704 (toolResult; quote `meta        Install`), or #1167. Set the primary strength to `E1_DIRECT`; #704 is direct command output.
2. **`01a24b91` L-24b91-09:** change the locator from #2371 to #2407; `连续 3 次` is verbatim there.
3. **`01a24b91` A_ALWAYS evidence pass:** `L-24b91-02` through `L-24b91-05` currently carry `E2_REPEATED` as the only strength. The rubric requires `E1` for `A_ALWAYS`. Relabel the primary locator `E1_DIRECT` where it is a direct command output or Owner quote: L-02 #823 (`error[E0425]`), L-03 #740 (`交独立 Reviewer 核查最终 HEAD`), L-04 #740 (`禁止通过放宽断言掩盖回归`), L-05 #1043 (the custom wake carries an independent reviewer verdict: `codeQualityStatus: BLOCK`, `recommendation: REQUEST_CHANGES`). Keep the repetition as a secondary note, not as the only strength.
4. **`01a250fe` L-250fe-01:** change the locator from #2034 to #2033 (custom terminal notification; `fixture: 866 / 5` or `test result: FAILED. 3 passed; 5 failed`), and keep `E1_DIRECT`.
5. **`01a250fe` L-250fe-02:** change the locator from #2774 to #2773 or #2775 (toolResult; `round --profile {profile} --schedule` or `struct RoundCmd`), and keep the backticks around `RoundCmd` if quoting that phrase.
6. **`01a250fe` L-250fe-12:** change the locator from #4165 to #4181 (verbatim `120 ms 的工作只等了 150 ms`), and preferably add #4164 (toolResult with the 120 ms / 150 ms test code) as the E1 source.
7. **`01a250fe` L-250fe-23:** change the locator from #3369 to #3434, or use the exact #3369 phrase `每个轮次都看不见自己发的报表`; the strongest source is the gate review verdict that found F2, not the later memory-save summary.
8. **`01a250fe` L-250fe-31:** change the locator from #5093 to #5088 (toolResult; `open boxes` lists V31-10 and FV-2) or #4985/#5086 (custom; `Remaining top-level checkboxes: 2 of 22`); otherwise mark the #5093 evidence `E3_INFERRED`.
9. **`01a250fe` A_ALWAYS evidence pass:** replace assistant-text anchors with tool results or review verdicts:
   - L-03: cite the reviewer verdict/receipt that binds PASS to `569d162`, not the Agent's request at #3697. If no single verdict exists, downgrade the class.
   - L-04: #3495 toolResult (review verdict: `空转/假阳断言`).
   - L-05: #4070 toolResult (GitHub annotation: `macos-14-arm64-us-xl`).
   - L-06: #3753 toolResult (review verdict: `误把已门控路径纳入的文本扫描`).
   - L-07: #3890 toolResult (todo: `Overall: 22/22 done, 0 open`).
   - L-08: #5088 toolResult (open boxes) or #5086 custom (boulder status: `Remaining top-level checkboxes: 2 of 22`).
   If a suitable non-assistant E1 source cannot be found for one of these, downgrade that lesson to `B_CONDITIONAL` or `D_LESSON`.
10. **Optional, same as Round 1:** add `content_type` or the block header to every evidence locator, and quote tabs/backticks exactly where they are part of the output (`L-24b91-08` uses a tab between `real` and `0m45.445s`; `L-250fe-03` and `L-250fe-14` have backticks in the original).

Once these locator and evidence-strength fixes are in place, the two reports can move to a final independent pass. The analysis itself is well-grounded and does not need to be rewritten.
