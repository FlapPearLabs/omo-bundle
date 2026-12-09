# Session review round 1: resolution record

- Date: 2026-12-09
- Input review: `evidence/SESSION-REVIEW.md` (round 1, verdict CHANGES-REQUIRED)
- Scope: the five reviewed reports under `evidence/sessions/`; the two pending reports (`01a24b91`, `01a250fe`) were not touched.
- Executor: repair agent, not the author of the five reports and not the round-1 reviewer.
- Constraint: only the five reports and this file were edited; all probes read `/tmp/omo-bundle-sessions/` read-only.

## Summary

| Status | Count | Meaning |
| --- | ---: | --- |
| fixed | 20 | Class and strength now meet the rubric; the primary locator is a non-assistant source or the wording was corrected. |
| downgraded | 17 | The source is assistant-authored, so the lesson was moved to `B_CONDITIONAL` or `D_LESSON` and/or `E3_INFERRED`. |
| deferred | 2 | A residual proof gap or an optional full-sweep item, recorded below with the exact reason. |

## Minimum fix list mapping

### 1. A_ALWAYS evidence pass

Every `A_ALWAYS` now has `E1_DIRECT` and a primary locator that is not assistant-authored.

| Report | Lesson | Status | New class | New strength | Primary locator | Secondary |
| --- | --- | --- | --- | --- | --- | --- |
| 01a253a6 | L-253a6-01 | fixed | A_ALWAYS | E1_DIRECT | #12 toolResult `eval` (`--- worktrees ---`), 2026-12-08T03:24:30.765Z | #87 assistant summary retained in the narrative only |
| 01a24ae2 | L-24ae2-01 | fixed | A_ALWAYS | E1_DIRECT | #523 user `保持 G1/G2/G3`, 2026-12-06T13:00:42.720Z | none |
| 01a24ae2 | L-24ae2-02 | fixed | A_ALWAYS | E1_DIRECT | #1483 toolResult `NEW rule rejects: 101`, 2026-12-06T16:25:45.136Z | none |
| 01a24ae2 | L-24ae2-03 | fixed | A_ALWAYS | E1_DIRECT | #3366 toolResult `collision: True`, 2026-12-06T23:28:53.680Z | none |
| 01a24ae2 | L-24ae2-04 | fixed | A_ALWAYS | E1_DIRECT | #1991 toolResult `TOTAL: 128/128 complete`, 2026-12-06T18:56:11.530Z | none |
| 01a24ae2 | L-24ae2-06 | fixed | A_ALWAYS | E1_DIRECT | #3995 user `正式授权 GitHub 同步`, 2026-12-07T01:40:11.301Z | #25 toolResult `Ticket PR 不得自行合并` |
| 01a24ae2 | L-24ae2-08 | fixed | A_ALWAYS | E1_DIRECT | #25 toolResult `实现者 ≠ 审查者`, 2026-12-06T10:27:04.574Z | #3532 assistant self-review account |
| 01a24ae2 | L-24ae2-09 | fixed | A_ALWAYS | E1_DIRECT | #4019 toolResult `条数: 9`, 2026-12-07T01:41:50.496Z | #4021 toolResult showing the two test DDL lines behind the wrong 11 |
| 01a25081 | L-25081-01 | fixed | A_ALWAYS | E1_DIRECT | #106 toolResult launchd probe `{'loaded': True, 'runs': 13}`, 2026-12-07T12:48:46.193Z | none |
| 01a25081 | L-25081-02 | fixed | A_ALWAYS | E1_DIRECT | #1043 toolResult `blocks: 64 run_id null: 16`, 2026-12-08T02:14:27.059Z | none |
| 01a25081 | L-25081-03 | fixed | A_ALWAYS | E1_DIRECT | #1262 toolResult `"eligible_slots": 14`, 2026-12-08T02:56:21.380Z | #1272 toolResult `"eligible_slots": 6` |
| 01a25081 | L-25081-04 | fixed | A_ALWAYS | E1_DIRECT | #1472 toolResult `"elapsed_hours": 17.51`, 2026-12-08T06:30:25.807Z | #1476 toolResult `"elapsed_hours": 16.0` |
| 01a25081 | L-25081-05 | fixed | A_ALWAYS | E1_DIRECT | #921 toolResult source line `"live_start_time": 1764600000`, 2026-12-08T01:55:49.653Z | none |
| 01a25081 | L-25081-06 | downgraded | B_CONDITIONAL | E3_INFERRED | #287 assistant analysis `overwrites last_tick`, 2026-12-07T14:48:26.028Z | #286 toolResult empty `INCIDENTS:` |
| 01a25650 | L-25650-01 | fixed | A_ALWAYS | E1_DIRECT | #1174 toolResult `partial collect to exit 11`, 2026-12-08T18:28:41.318Z; `commit: 7d05f8f` | none |
| 01a25650 | L-25650-02 | fixed | A_ALWAYS | E1_DIRECT | #249 toolResult `"IsEnabled":false`, 2026-12-08T16:17:56.744Z | #242 toolResult `IsEnabled   : False` |

`L-25081-06` is the only A_ALWAYS item from the fix list that could not be attached to a non-assistant cause locator. The empty incident list is observed in #286, but the `observer_last_tick` overwrite order exists only in the assistant analysis #287. It was downgraded to `B_CONDITIONAL` and `E3_INFERRED`; the residual causal proof is listed under deferred.

### 2. Re-grade summary-only E1 claims

| Report | Lesson | Status | New class | New strength | Primary locator | Reason |
| --- | --- | --- | --- | --- | --- | --- |
| 01a253a6 | L-253a6-09 | downgraded | B_CONDITIONAL | E3_INFERRED | #641 assistant `空转 19 分钟无输出` | Assistant summary of the stall. |
| 01a24ae2 | L-24ae2-24 | downgraded | D_LESSON | E3_INFERRED | #522 assistant `审查-修复-复审循环是主瓶颈` | Assistant bottleneck analysis. |
| 01a24ae2 | L-24ae2-10 | downgraded | B_CONDITIONAL | E3_INFERRED | #3472 assistant `在每次 call() 时重置为 0` | Assistant code analysis. |
| 01a24ae2 | L-24ae2-17 | downgraded | B_CONDITIONAL | E3_INFERRED | #1650 assistant `零产出` | Assistant summary. |
| 01a24ae2 | L-24ae2-18 | downgraded | B_CONDITIONAL | E3_INFERRED | #4100 assistant `HARD 前置确实不满足` | Assistant summary. |
| 01a24ae2 | L-24ae2-25 | downgraded | D_LESSON | E3_INFERRED | #3532 assistant `各停滞两次` | Assistant summary. |
| 01a24ae2 | L-24ae2-26 | downgraded | E_PROJECT_ONLY | E3_INFERRED | #4136 assistant `20 张票最多到 REVIEWED` | Assistant summary. |
| 01a25081 | L-25081-02 | fixed | A_ALWAYS | E1_DIRECT | #1043 toolResult | Relocated to a non-assistant locator instead of downgrading. |
| 01a25081 | L-25081-07 | downgraded | B_CONDITIONAL | E3_INFERRED | #206 assistant `Each consumes tokens` | Assistant summary. |
| 01a25081 | L-25081-08 | downgraded | B_CONDITIONAL | E3_INFERRED | #734 assistant `一两小时内触达` | Assistant prediction. |
| 01a25081 | L-25081-09 | downgraded | B_CONDITIONAL | E3_INFERRED | #743 assistant `磁盘已 100% 满` | Assistant summary. |
| 01a25081 | L-25081-10 | downgraded | B_CONDITIONAL | E3_INFERRED | #1267 assistant `159 条抽样里全为空` | Assistant interpretation; #1266 added as the raw sample. |
| 01a25081 | L-25081-15 | downgraded | B_CONDITIONAL | E3_INFERRED | #1549 assistant `验证扫描器本身是否失效` | Assistant summary. |
| 01a25081 | L-25081-17 | downgraded | B_CONDITIONAL | E3_INFERRED | #952 assistant `保本数值独立复核通过` | Assistant summary. |
| 01a25081 | L-25081-18 | downgraded | B_CONDITIONAL | E3_INFERRED | #1497 assistant `自动重复检测未验证` | Assistant summary. |
| 01a25081 | L-25081-19 | downgraded | B_CONDITIONAL | E3_INFERRED | #382 assistant `等 23:30 轮复测确认恢复` | Assistant summary. |
| 01a25081 | L-25081-25 | downgraded | D_LESSON | E3_INFERRED | #1283 assistant `观测器缺陷 O-05` | Assistant summary. |
| 01a25650 | L-25650-01 | fixed | A_ALWAYS | E1_DIRECT | #1174 toolResult | Relocated to the red-test commit log instead of downgrading. |

Two 01a25081 B lessons were relocated instead of downgraded because a direct tool result exists:

- L-25081-12 now uses #1043 (`"reason": "storage_error"`), which shows `errors[].reason` beside `slot_reason`.
- L-25081-13 now uses #1319 (`0.024 GB/day`), the computed volume-vs-product growth output.

`L-24ae2-06` and `L-24ae2-08` were also relocated rather than downgraded: #3995 is the Owner's GitHub-sync authorization, and #25 is the exact gate-document read `实现者 ≠ 审查者`. This is the item-1 alternative to a class downgrade and keeps both rules at `A_ALWAYS` with `E1_DIRECT`.

### 3. Repeat count in L-24ae2-19

- Status: fixed.
- `A.1` P1 and `A.3` no longer count #1015 as the same instruction.
- The lesson now says the status-check rule has four direct repeats: #503, #521, #523, #588.
- #1015 is cited separately as `不使用 DAG，不迁移当前 Goal`.
- `repeated_locators` records all four user messages.

### 4. Source label in L-25081-24

- Status: fixed.
- `A.1` P5 now records `message 2, role=custom, custom_type=goal-continuation`.
- The lesson evidence adds `role: custom`, `content_type: custom_message`, `custom_type: goal-continuation`.
- The table no longer implies a direct chat turn.

### 5. CONFIRMED-05 lesson

- Status: fixed.
- `L-253a6-23` is now `给每个确认缺陷记录显式处置`.
- The statement asks for an explicit disposition in the plan or handoff, not a claim that the first plan missed the item.
- #671 is attached as a secondary locator: the final-report edit already wrote `不在本轮授权范围，保留给 Owner 决定`.
- The primary E1 locator remains #692, the Owner message that names CONFIRMED-05.

### 6. Locator clarity

- Status: fixed for every changed lesson; deferred for the optional full sweep.
- Every changed evidence block now records `role` and `content_type`; the goal-continuation source also records `custom_type`.
- `L-24ae2-09` now has a second locator (#4021) and the first wrong count (11 from grep, caused by two test DDL lines).
- `L-25081-03`, `L-25081-04`, `L-25081-10`, `L-24ae2-06` and `L-24ae2-08` also carry secondary locators where the primary alone did not show the contrast.

## Verification

Command:

```bash
python3 /tmp/omo-bundle-review-fix/verify_evidence.py
```

Result:

```text
A_ALWAYS lessons:
  01a253a6 L-253a6-01: strength=E1_DIRECT role=toolResult msg=#12 type=tool_result
  01a253a6 L-253a6-02: strength=E1_DIRECT role=toolResult msg=#1034 type=tool_result
  01a253a6 L-253a6-03: strength=E1_DIRECT role=toolResult msg=#593 type=tool_result
  01a253a6 L-253a6-04: strength=E1_DIRECT role=toolResult msg=#714 type=tool_result
  01a253a6 L-253a6-05: strength=E1_DIRECT role=custom msg=#238 type=custom_message
  01a24ae2 L-24ae2-01: strength=E1_DIRECT role=user msg=#523 type=text
  01a24ae2 L-24ae2-02: strength=E1_DIRECT role=toolResult msg=#1483 type=tool_result
  01a24ae2 L-24ae2-03: strength=E1_DIRECT role=toolResult msg=#3366 type=tool_result
  01a24ae2 L-24ae2-04: strength=E1_DIRECT role=toolResult msg=#1991 type=tool_result
  01a24ae2 L-24ae2-05: strength=E1_DIRECT role=user msg=#1015 type=text
  01a24ae2 L-24ae2-06: strength=E1_DIRECT role=user msg=#3995 type=text
  01a24ae2 L-24ae2-07: strength=E1_DIRECT role=user msg=#3995 type=text
  01a24ae2 L-24ae2-08: strength=E1_DIRECT role=toolResult msg=#25 type=tool_result
  01a24ae2 L-24ae2-09: strength=E1_DIRECT role=toolResult msg=#4019 type=tool_result
  01a25081 L-25081-01: strength=E1_DIRECT role=toolResult msg=#106 type=tool_result
  01a25081 L-25081-02: strength=E1_DIRECT role=toolResult msg=#1043 type=tool_result
  01a25081 L-25081-03: strength=E1_DIRECT role=toolResult msg=#1262 type=tool_result
  01a25081 L-25081-04: strength=E1_DIRECT role=toolResult msg=#1472 type=tool_result
  01a25081 L-25081-05: strength=E1_DIRECT role=toolResult msg=#921 type=tool_result
  01a25650 L-25650-01: strength=E1_DIRECT role=toolResult msg=#1174 type=tool_result
  01a25650 L-25650-02: strength=E1_DIRECT role=toolResult msg=#249 type=tool_result
  01a25650 L-25650-04: strength=E1_DIRECT role=toolResult msg=#820 type=tool_result
A_ALWAYS count: 22
sampled summary-only checks: 22
OK: no A_ALWAYS at assistant text and no sampled summary-only E1 at assistant text
```

The script reads each lesson's primary `message_index` from the YAML block and resolves its `role`/`content_type` through `/tmp/omo-bundle-sessions/<session>/index.json`. It fails if any `A_ALWAYS` is not `E1_DIRECT`, if any `A_ALWAYS` primary locator is `role=assistant`, or if any sampled summary-only lesson still has `E1_DIRECT` on an assistant message.

## Round-1 verification follow-up

`evidence/SESSION-REPAIR-VERIFY.md` returned CHANGES-REQUIRED with five locator defects in changed lessons. All five are corrected here; no other content changed.

| Lesson | File | Fix | Source check |
| --- | --- | --- | --- |
| L-24ae2-02 | `evidence/sessions/01a24ae2.md` | Quote replaced with the exact #1483 line. | `grep -n` in `chunk-0019.md` returns line 2137: `rows not equal to RC02 short-name list (NEW rule rejects): 101`. The `#001483` header gives `role=toolResult`, `content_type=tool_result`, `timestamp=2026-12-06T16:25:45.136Z`. |
| L-24ae2-17 | `evidence/sessions/01a24ae2.md` | Quote changed from `零产出` to `没有产出`; the locator stays #1650. | #1650 is an assistant text block that reads `六个任务全部中断且**没有产出**`; `grep -n 没有产出` in `chunk-0020.md` returns line 2386. `零产出` only appears at #1653, which says five tasks, so the #1650 locator matches the six-task statement. |
| L-25081-06 | `evidence/sessions/01a25081.md` | `content_type` changed from `text` to `thinking`. | The `#000287` thinking block contains `overwrites last_tick`; the source header at `chunk-0007.md:1539` records `content_type=thinking`. |
| L-25081-07 | `evidence/sessions/01a25081.md` | `content_type` changed from `text` to `thinking`. | The `#000206` thinking block contains `Each consumes tokens`; the source header at `chunk-0005.md:3035` records `content_type=thinking`. |
| L-25081-18 | `evidence/sessions/01a25081.md` | `content_type` changed from `text` to `thinking`. | The `#001497` thinking block contains `自动重复检测未验证` (the `edit` tool_call also contains it); the source header at `chunk-0024.md:1942` records `content_type=thinking`. |

Commands and results:

```bash
grep -n 'rows not equal to RC02 short-name list (NEW rule rejects): 101' /tmp/omo-bundle-sessions/01a24ae2-fab1-7000-b023-0feea5c83a8f/full/chunk-0019.md
# 2137:rows not equal to RC02 short-name list (NEW rule rejects): 101

grep -n '没有产出' /tmp/omo-bundle-sessions/01a24ae2-fab1-7000-b023-0feea5c83a8f/full/chunk-0020.md
# 2386:六个任务全部中断且**没有产出**：证据目录里只有 RC02 的审查报告，其余五份审查和 RC15 实现都没落盘。先确认没有半成品残留。

grep -n 'content_type: thinking' evidence/sessions/01a25081.md
# 529:    content_type: thinking
# 558:    content_type: thinking
# 798:    content_type: thinking

git diff --check
# exit 0, no output
```

## Deferred and gaps

| Item | Reason | What would close it |
| --- | --- | --- |
| L-25081-06 causal proof | The symptom is directly observed (#286 empty `INCIDENTS:`), but the `observer_last_tick` overwrite order is only in the assistant analysis #287. The lesson is now `B_CONDITIONAL`/`E3`. | A diff or a positive test showing the old order would raise it back to E1. |
| Full `content_type` sweep across every existing locator | This round added block-level fields to every changed lesson, but not to all unchanged lessons in the five reports. The review called this an optional clarity fix. | A separate mechanical pass over all lesson records, with the same index-based role check. |

No quote, locator, tool result, or Owner statement was invented. Where a direct source could not be verified, the lesson was downgraded and the reason was recorded. The two pending reports (`01a24b91`, `01a250fe`) remain outside this round and are not counted as reviewed.
