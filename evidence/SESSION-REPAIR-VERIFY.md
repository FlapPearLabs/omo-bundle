# Session repair verification: round 1

## Scope and method

- Verified commit: `55302b5` (`fix(evidence): apply round 1 review corrections`), branch `feat/omo-bundle-v0.1.0`.
- Read: `evidence/SESSION-REVIEW.md` (round 1), `evidence/SESSION-REVIEW-RESOLUTION.md`, and the four corrected reports `01a253a6.md`, `01a24ae2.md`, `01a25081.md`, `01a25650.md`.
- Source of truth for each locator: `/tmp/omo-bundle-sessions/<session-id>/full/chunk-*.md`. I resolved `message_index`, `role`, `content_type`, `timestamp` and the quoted text directly from the normalized blocks. I read the original block for every A_ALWAYS primary locator and for every changed locator in the sample below.
- I did not edit the four reports or the resolution file. This file is the only repository change produced by this verification.
- I did not re-read every unchanged lesson. The sweep covers the repair commit, all 22 A_ALWAYS records, and all 37 changed lesson records.

## Sampled changes

Ten changed lessons were read at the new locators. The sample contains six A_ALWAYS changes and four locator fixes.

| Lesson | Change checked | Locator checked | Verdict | Correction |
|---|---|---|---|---|
| 01a253a6 L-253a6-01 | A_ALWAYS primary moved from assistant #87 to #12 | #12 toolResult, 2026-12-08T03:24:30.765Z, chunk-0001; quote `--- worktrees ---` present; block lists worktrees and dirty files | confirmed | None. The block is the provenance inventory; the ownership conclusion remains an interpretation, but the source is now direct. |
| 01a24ae2 L-24ae2-01 | E2 re-graded to E1 on the Owner message | #523 user, 2026-12-06T13:00:42.720Z, chunk-0009; quote `保持 G1/G2/G3` present | confirmed | None. |
| 01a24ae2 L-24ae2-02 | A_ALWAYS primary moved from assistant #1494 to #1483 | #1483 toolResult, 2026-12-06T16:25:45.136Z, chunk-0019; quote `NEW rule rejects: 101` is not present; the exact line is `rows not equal to RC02 short-name list (NEW rule rejects): 101` | needs-fix | Quote is a paraphrase. Use the exact line or a verbatim substring. Message, role and timestamp are correct. |
| 01a25081 L-25081-01 | A_ALWAYS primary moved from assistant #148 to #106 | #106 toolResult, 2026-12-07T12:48:46.193Z, chunk-0003; quote `'loaded': True` present; the same line has `'runs': 13` | confirmed | None. |
| 01a25081 L-25081-02 | A_ALWAYS primary moved from assistant #1042 to #1043 | #1043 toolResult, 2026-12-08T02:14:27.059Z, chunk-0019; quote `blocks: 64 run_id null: 16` present | confirmed | None. |
| 01a25081 L-25081-03 | Locator #1263 moved to #1262, secondary #1272 added | #1262 toolResult, 2026-12-08T02:56:21.380Z, chunk-0021, `"eligible_slots": 14`; #1272 toolResult, 2026-12-08T02:56:41.101Z, `"eligible_slots": 6` | confirmed | None. The pair shows the wrong and corrected counts. |
| 01a25081 L-25081-04 | Locator #1473 moved to #1472, secondary #1476 added | #1472 toolResult, 2026-12-08T06:30:25.807Z, chunk-0024, `"elapsed_hours": 17.51`; #1476 toolResult, 2026-12-08T06:30:40.281Z, `"elapsed_hours": 16.0` | confirmed | None. |
| 01a24ae2 L-24ae2-09 | Locator #4100 moved to #4019, secondary #4021 added | #4019 toolResult, 2026-12-07T01:41:50.496Z, chunk-0036, `条数: 9`; #4021 toolResult, 2026-12-07T01:41:53.409Z, `CREATE TABLE unrelated` | confirmed | None. #4021 shows the two test DDL lines behind the wrong 11. |
| 01a253a6 L-253a6-23 | Primary #692 user plus secondary #671, lesson rewritten | #692 user, 2026-12-08T07:03:21.656Z, chunk-0008, `CONFIRMED-05`; #671 assistant tool_call, 2026-12-08T07:01:28.247Z, chunk-0007, `保留给 Owner 决定` | confirmed | None. The lesson no longer claims late discovery; #671 already records the deferral. |
| 01a25650 L-25650-02 | A_ALWAYS primary moved from assistant #247 to #249, secondary #242 added | #249 toolResult, 2026-12-08T16:17:56.744Z, chunk-0006, `"IsEnabled":false`; #242 toolResult, 2026-12-08T16:17:09.821Z, `IsEnabled   : False` | confirmed | None. |

## Full changed-lesson sweep

The repair changed 37 lesson records. I resolved the primary and any secondary locator for all 37. Thirty-two have an exact quote and a correct role, content type and timestamp. Five need fixes.

| Lesson | Change checked | Locator checked | Verdict | Correction |
|---|---|---|---|---|
| 01a24ae2 L-24ae2-02 | A_ALWAYS quote moved to #1483 | See sample row | needs-fix | Replace the quote with the exact line. |
| 01a24ae2 L-24ae2-17 | Summary-only E1 downgraded to E3 on #1650 | #1650 assistant, 2026-12-06T18:14:55.816Z; quote `零产出` is absent; the text block says `六个任务全部中断且没有产出` | needs-fix | Change the quote to `没有产出`, or move the locator to #1653 where `零产出` is exact. The role and content type `text` are correct. |
| 01a25081 L-25081-06 | A_ALWAYS downgraded to B_CONDITIONAL and E3 on #287 | #287 assistant, 2026-12-07T14:48:26.028Z; actual blocks are `thinking` and `tool_call`; quote `overwrites last_tick` is in the thinking block | needs-fix | Change `content_type: text` to `content_type: thinking`. |
| 01a25081 L-25081-07 | Summary-only E1 downgraded to E3 on #206 | #206 assistant, 2026-12-07T13:28:34.551Z; actual blocks are `thinking` and `tool_call`; quote `Each consumes tokens` is in the thinking block | needs-fix | Change `content_type: text` to `content_type: thinking`. |
| 01a25081 L-25081-18 | Summary-only E1 downgraded to E3 on #1497 | #1497 assistant, 2026-12-08T06:31:42.546Z; actual blocks are `thinking` and `tool_call`; quote `自动重复检测未验证` appears in both, not in a text block | needs-fix | Change `content_type: text` to `content_type: thinking` (or `tool_call`). |

The other 32 changed lessons have a matching message index, role, content type, timestamp and quote. The changed secondary locators were checked at the same time; none failed except the rows above.

## A_ALWAYS pass/fail

The four reports contain 22 A_ALWAYS records: 5 in 01a253a6, 9 in 01a24ae2, 5 in 01a25081 and 3 in 01a25650.

| Lesson | Primary source | Non-assistant | Exact quote | Class justified | Verdict |
|---|---|---|---|---|---|
| L-253a6-01 | #12 toolResult | yes | yes | yes | confirmed |
| L-253a6-02 | #1034 toolResult | yes | yes | yes | confirmed |
| L-253a6-03 | #593 toolResult | yes | yes | yes | confirmed |
| L-253a6-04 | #714 toolResult | yes | yes | yes | confirmed |
| L-253a6-05 | #238 custom terminal notification, command output | yes | yes | yes | confirmed |
| L-24ae2-01 | #523 user | yes | yes | yes | confirmed |
| L-24ae2-02 | #1483 toolResult | yes | no | yes | needs-fix |
| L-24ae2-03 | #3366 toolResult | yes | yes | yes | confirmed |
| L-24ae2-04 | #1991 toolResult | yes | yes | yes | confirmed |
| L-24ae2-05 | #1015 user | yes | yes | yes | confirmed |
| L-24ae2-06 | #3995 user | yes | yes | yes | confirmed |
| L-24ae2-07 | #3995 user | yes | yes | yes | confirmed |
| L-24ae2-08 | #25 toolResult | yes | yes | yes | confirmed |
| L-24ae2-09 | #4019 toolResult | yes | yes | yes | confirmed |
| L-25081-01 | #106 toolResult | yes | yes | yes | confirmed |
| L-25081-02 | #1043 toolResult | yes | yes | yes | confirmed |
| L-25081-03 | #1262 toolResult | yes | yes | yes | confirmed |
| L-25081-04 | #1472 toolResult | yes | yes | yes | confirmed |
| L-25081-05 | #921 toolResult | yes | yes | yes | confirmed, with note |
| L-25650-01 | #1174 toolResult | yes | yes | yes | confirmed |
| L-25650-02 | #249 toolResult | yes | yes | yes | confirmed |
| L-25650-04 | #820 toolResult | yes | yes | yes | confirmed |

- Non-assistant primary source: 22 of 22. The source mix is 17 toolResult, 4 user and 1 custom terminal notification.
- Exact quote: 21 of 22. `L-24ae2-02` fails because its quote is a paraphrase of the #1483 line.
- Class justified: 22 of 22. Each statement is a universal operational rule, and the primary source is direct evidence of the behavior. No A_ALWAYS rests only on a project-specific preference.
- Notes: `L-253a6-05` uses a system terminal notification rather than a toolResult, but the notification carries the command exit code and the compile error, so it is command output and non-assistant. `L-25081-05` cites the fixture source that used a numeric `live_start_time`; the production sample itself is not in this block, so the locator proves the fixture shape, not the full contrast. `L-253a6-01` cites the worktree and dirty-file inventory; the ownership conclusion is an interpretation on top of that inventory.
- Seven A_ALWAYS records still omit `role` and `content_type` in the report: L-253a6-02, L-253a6-03, L-253a6-04, L-253a6-05, L-24ae2-05, L-24ae2-07 and L-25650-04. Their actual sources are toolResult, user or custom, so they pass the non-assistant requirement. The missing fields belong to the deferred full content_type sweep, not to a source failure.

## Named checks

### L-24ae2-19 repeat count

- The lesson now says the status-check rule has four direct repeats: #503, #521, #523 and #588. `repeated_locators` names all four, and #1015 is cited separately as a no-DAG, no-migration instruction.
- Verified at source:
  - #503 user, 2026-12-06T12:52:53.214Z: `不中断当前 Goal，不重新规划，不重新执行已完成 Ticket` and a lightweight status check.
  - #521 user, 2026-12-06T12:58:57.428Z: `不中断当前 Ultrawork Goal，不重新规划` and an efficiency review.
  - #523 user, 2026-12-06T13:00:42.720Z: `继续当前 Ultrawork Goal ... 不重新规划`.
  - #588 user, 2026-12-06T13:18:37.604Z: `不中断当前 Goal，不重新规划 SPEC`.
- #1015 user, 2026-12-06T15:22:46.258Z: `不使用 DAG，不迁移当前 Goal`. It does not contain the status-check rule. The separation is correct, and the A.1 and A.3 table rows match the lesson.

### L-25081-24 goal-continuation source

- #2 is `role=custom`, `content_type=custom_message`, `custom_type=goal-continuation`, 2026-12-07T12:37:01.898Z. The quote `不得干扰正在并行进行的` is present.
- The A.1 P5 row now records `role=custom, custom_type=goal-continuation` and says it comes from an Owner GOAL continuation copy, not a direct chat turn. The lesson evidence carries the same fields. Correct.

### L-253a6-23 CONFIRMED-05

- Primary #692 user, 2026-12-08T07:03:21.656Z contains `CONFIRMED-05`.
- Secondary #671 assistant tool_call, 2026-12-08T07:01:28.247Z contains `不在本轮授权范围，保留给 Owner 决定`.
- The lesson now says the final-report draft at #671 already recorded the deferral, so it is not a late-discovery claim; the defect is that the disposition did not appear in the plan. This matches the source.

## Deferred check

- L-25081-06 causal proof: the lesson is explicitly `B_CONDITIONAL` with `E3_INFERRED`, and the resolution's deferred table records that the empty incident list is observed while the overwrite order exists only in assistant analysis #287. It is not promoted to A_ALWAYS. Pass.
- Full `content_type` sweep: the resolution's deferred table records it as an optional sweep over unchanged lessons and does not claim it is complete. Pass on labeling. Caveat: three changed lessons (L-25081-06, L-25081-07, L-25081-18) have a wrong `content_type`, so the changed-block portion of the clarity fix is not yet accurate even though the full sweep is honestly deferred.
- No other deferred item was silently promoted.

## Diff damage check

- `git show --stat 55302b5`: 5 files changed, 437 insertions, 114 deletions. The files are `SESSION-REVIEW-RESOLUTION.md` plus the four corrected reports. No other file is in the commit.
- Lesson inventory is unchanged: 01a253a6 28, 01a24ae2 28, 01a25081 34, 01a25650 22. No lesson ID was added or removed.
- Heading inventory is unchanged: 43, 41, 48 and 39 headings, identical before and after. No section was removed or added.
- 37 lessons changed. All 37 map to minimum fix items 1 to 5 of the round-1 review. No unrelated lesson changed.
- The only non-locator wording changes are tied to the review: L-24ae2-06 narrows the authorization rule to remote push and PR actions because Owner #3995 authorizes a fast-forward push, and L-253a6-23 is rewritten as an explicit-disposition lesson. Both match their new sources.
- The E.2 index tables have the same row counts as the lesson sets (28, 28, 34, 22) and zero class/strength mismatches against the lesson records.
- The A.1 and A.3 rows for L-24ae2-19 and L-25081-24 match the corrected lessons.
- Added lines: 285 in the four reports and 152 in the resolution. Zero em dash, zero en dash, zero absolute home-directory paths, zero secret patterns (token prefixes, bearer text, password or API-key assignments). The original chunk text contains an em dash in the #287 thinking block, but that line was not added by this commit.

## Final verdict

**CHANGES-REQUIRED**

The substantive repair is real: all 22 A_ALWAYS records now have a non-assistant primary source, the three named lessons are corrected, and no section or unrelated finding was damaged. The blocking issues are five locator inaccuracies in changed blocks.

Minimum fix list:

1. `evidence/sessions/01a24ae2.md` L-24ae2-02, line 347: replace the quote `NEW rule rejects: 101` with the exact line `rows not equal to RC02 short-name list (NEW rule rejects): 101`.
2. `evidence/sessions/01a24ae2.md` L-24ae2-17, line 672: replace the quote `零产出` with `没有产出`, or move the locator to #1653 where `零产出` is exact.
3. `evidence/sessions/01a25081.md` L-25081-06, line 529: change `content_type: text` to `content_type: thinking`.
4. `evidence/sessions/01a25081.md` L-25081-07, line 558: change `content_type: text` to `content_type: thinking`.
5. `evidence/sessions/01a25081.md` L-25081-18, line 798: change `content_type: text` to `content_type: thinking` (or `tool_call`; both contain the quote, text does not).

After these five line edits and one re-run of the locator check, the reports do not need a rewrite. The A_ALWAYS evidence requirement is already met 22 of 22; the remaining work is locator accuracy in changed blocks.
