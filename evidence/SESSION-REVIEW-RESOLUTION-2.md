# Round 2 review resolution

Scope: `evidence/sessions/01a24b91.md` and `evidence/sessions/01a250fe.md`. `evidence/SESSION-REVIEW-2.md` was not edited. No bundle file was touched. All locators were checked against the normalized blocks in `/tmp/omo-bundle-sessions/`; no quote, locator, tool output or Owner statement was invented.

Disposition summary: **28 unique lessons fixed, 0 downgraded, 1 deferred**. L-24b91-01 and L-250fe-01/L-250fe-02 appear in both the locator and A_ALWAYS tables because one edit fixed both aspects of the same lesson; the count is unique lessons.

## Locator fixes

| Review item | File / lesson | Disposition | Class | Strength | New locator and quote |
|---|---|---|---|---|---|
| L-24b91-01 | `01a24b91.md` L-24b91-01 | fixed | A_ALWAYS | E1_DIRECT | #704 toolResult, `meta        Install` (was #659) |
| L-24b91-09 | `01a24b91.md` L-24b91-09 | fixed | B_CONDITIONAL | E2_REPEATED | #2407 assistant, `连续 3 次` (was #2371) |
| L-250fe-01 | `01a250fe.md` L-250fe-01 | fixed | A_ALWAYS | E1_DIRECT | #2033 custom terminal notification, `fixture: 866 / 5` (was #2034) |
| L-250fe-02 | `01a250fe.md` L-250fe-02 | fixed | A_ALWAYS | E1_DIRECT | #2773 toolResult, `struct RoundCmd` (was #2774) |
| L-250fe-12 | `01a250fe.md` L-250fe-12 | fixed | B_CONDITIONAL | E1_DIRECT | #4164 toolResult, `Duration::from_millis(120)`; #4181 is recorded as the corroborating Chinese quote |
| L-250fe-23 | `01a250fe.md` L-250fe-23 | fixed | D_LESSON | E1_DIRECT | #3434 toolResult, `永远看不见自己的发布` (was #3369) |
| L-250fe-31 | `01a250fe.md` L-250fe-31 | fixed | G_UNVERIFIED | E1_DIRECT | #5088 toolResult, `open boxes` (was #5093) |

## A_ALWAYS evidence pass

Every A_ALWAYS lesson now has a non-assistant E1 source. No class downgrade was needed because a direct source was found for each one.

### 01a24b91

| Lesson | Disposition | Class | Strength | E1 source |
|---|---|---|---|---|
| L-24b91-01 | fixed | A_ALWAYS | E1_DIRECT | #704 toolResult `meta        Install` |
| L-24b91-02 | fixed | A_ALWAYS | E1_DIRECT | #823 toolResult `error[E0425]` |
| L-24b91-03 | fixed | A_ALWAYS | E1_DIRECT | #740 user `交独立 Reviewer 核查最终 HEAD` |
| L-24b91-04 | fixed | A_ALWAYS | E1_DIRECT | #740 user `禁止通过放宽断言掩盖回归` |
| L-24b91-05 | fixed | A_ALWAYS | E1_DIRECT | #1043 custom reviewer wake, `codeQualityStatus: BLOCK`; the same wake's PB1 finding names the `insert_session` seed |
| L-24b91-06 | unchanged, verified | A_ALWAYS | E1_DIRECT | #2843 user `立即暂停所有分支删除` |
| L-24b91-24 | fixed | A_ALWAYS | E1_DIRECT | #740 user `批准采用生成结果与发布原件分离的方案`; `#1913` is the Agent misattribution under review |

For L-24b91-24, the evidence block records the negative check: the nine Owner messages 547, 740, 830, 1085, 1457, 1473, 1545, 2696 and 2843 were enumerated and none approves the 15-minute cadence or the 600/660/840 budgets.

### 01a250fe

| Lesson | Disposition | Class | Strength | E1 source |
|---|---|---|---|---|
| L-250fe-01 | fixed | A_ALWAYS | E1_DIRECT | #2033 custom terminal notification, `fixture: 866 / 5` |
| L-250fe-02 | fixed | A_ALWAYS | E1_DIRECT | #2773 toolResult, `struct RoundCmd` |
| L-250fe-03 | fixed | A_ALWAYS | E1_DIRECT | #3671 toolResult reviewer verdict, `3) PASS`; its section 2 names commit 569d162 |
| L-250fe-04 | fixed | A_ALWAYS | E1_DIRECT | #3495 toolResult reviewer verdict, `空转/假阳断言` |
| L-250fe-05 | fixed | A_ALWAYS | E1_DIRECT | #4070 toolResult GitHub annotation, `macos-14-arm64-us-xl` |
| L-250fe-06 | fixed | A_ALWAYS | E1_DIRECT | #3753 toolResult reviewer verdict, `误把已门控路径纳入的文本扫描` |
| L-250fe-07 | fixed | A_ALWAYS | E1_DIRECT | #3890 toolResult todo output, `Overall: 22/22 done, 0 open` |
| L-250fe-08 | fixed | A_ALWAYS | E1_DIRECT | #5088 toolResult open boxes, `open boxes`; the list names V31-10 and FV-2 |

## Additional summary-only E1 corrections

These were not separate minimum-list entries, but they were E1 records whose only source was an assistant-authored report. Each was replaced by a direct tool result or custom wake, so no strength downgrade was needed.

| File / lesson | Disposition | Class | Strength | New locator and quote |
|---|---|---|---|---|
| `01a24b91.md` L-24b91-08 | fixed | B_CONDITIONAL | E2_REPEATED | #1590 toolResult, quote shortened to `0m45.445s`; the source line has a tab |
| `01a24b91.md` L-24b91-11 | fixed | B_CONDITIONAL | E1_DIRECT | #654 toolResult, `17b2201` (was #660 assistant) |
| `01a24b91.md` L-24b91-12 | fixed | B_CONDITIONAL | E1_DIRECT | #1173 toolResult, `"unverified":8`; the earlier `unverified\":8` was a YAML escaping artifact |
| `01a24b91.md` L-24b91-21 | fixed | D_LESSON | E1_DIRECT | #951 custom worker wake, `--no-verify` (was #955 assistant) |
| `01a250fe.md` L-250fe-10 | fixed | B_CONDITIONAL | E1_DIRECT | #89 toolResult, `Invalid credential` (was #91 assistant) |
| `01a250fe.md` L-250fe-13 | fixed | B_CONDITIONAL | E1_DIRECT | #4720 toolResult, `io_error:PermissionError` (was #4723 assistant) |
| `01a250fe.md` L-250fe-14 | fixed | B_CONDITIONAL | E1_DIRECT | #4394 toolResult reviewer verdict, `capacity_stop` (was #4397 assistant) |
| `01a250fe.md` L-250fe-24 | fixed | D_LESSON | E1_DIRECT | #748 toolResult, `test defs at RED` (was #749 assistant) |
| `01a250fe.md` L-250fe-26 | fixed | D_LESSON | E1_DIRECT | #4835 toolResult, `os error 267` (was #4842 assistant) |
| `01a250fe.md` L-250fe-27 | fixed | D_LESSON | E1_DIRECT | #4720 toolResult, `io_error:PermissionError` (was #4643 assistant) |

## Deferred

| Review item | Disposition | Reason |
|---|---|---|
| Optional item 10: add `content_type` or the block header to every evidence locator | deferred | The review marks this optional. Applying it to every lesson would rewrite all locator records, beyond the blocking locator and strength fixes. The role and block type of every changed locator were checked manually against the normalized blocks and are recorded in the audit output. |

## Verification

Command 1:

```
python3 /tmp/omo-bundle-review-fix-2/audit_lessons.py \
  evidence/sessions/01a24b91.md \
  /tmp/omo-bundle-sessions/01a24b91-8150-7000-93b9-9c1968c46be2
```

Result: every lesson `quote=yes`; all A_ALWAYS records are `E1_DIRECT` with a non-assistant role; `flags=0`.

```
L-24b91-01   A_ALWAYS  E1_DIRECT  idx=704  roles=toolResult  quote=yes
L-24b91-02   A_ALWAYS  E1_DIRECT  idx=823  roles=toolResult  quote=yes
L-24b91-03   A_ALWAYS  E1_DIRECT  idx=740  roles=user        quote=yes
L-24b91-04   A_ALWAYS  E1_DIRECT  idx=740  roles=user        quote=yes
L-24b91-05   A_ALWAYS  E1_DIRECT  idx=1043 roles=custom      quote=yes
L-24b91-06   A_ALWAYS  E1_DIRECT  idx=2843 roles=user        quote=yes
L-24b91-24   A_ALWAYS  E1_DIRECT  idx=740  roles=user        quote=yes
flags=0
```

Command 2:

```
python3 /tmp/omo-bundle-review-fix-2/audit_lessons.py \
  evidence/sessions/01a250fe.md \
  /tmp/omo-bundle-sessions/01a250fe-2416-7000-83b4-43bbaffe12aa
```

Result: every lesson `quote=yes`; all A_ALWAYS records are `E1_DIRECT` with a non-assistant role; `flags=0`.

```
L-250fe-01   A_ALWAYS  E1_DIRECT  idx=2033 roles=custom      quote=yes
L-250fe-02   A_ALWAYS  E1_DIRECT  idx=2773 roles=toolResult  quote=yes
L-250fe-03   A_ALWAYS  E1_DIRECT  idx=3671 roles=toolResult  quote=yes
L-250fe-04   A_ALWAYS  E1_DIRECT  idx=3495 roles=toolResult  quote=yes
L-250fe-05   A_ALWAYS  E1_DIRECT  idx=4070 roles=toolResult  quote=yes
L-250fe-06   A_ALWAYS  E1_DIRECT  idx=3753 roles=toolResult  quote=yes
L-250fe-07   A_ALWAYS  E1_DIRECT  idx=3890 roles=toolResult  quote=yes
L-250fe-08   A_ALWAYS  E1_DIRECT  idx=5088 roles=toolResult  quote=yes
flags=0
```

Command 3:

```
git diff --check
```

Result: no output, no whitespace errors.

## Notes and gaps

- `L-250fe-23`: #3434 is the memory-save toolResult containing the exact phrase. The stronger gate review verdict is #3063 F2; it is recorded in `review_disposition`.
- `L-250fe-12`: the review offered #4181 for the Chinese summary and #4164 for the test code. #4164 is the E1 locator because it is the direct source with the 120 ms work and 150 ms wait; #4181 is recorded as `corroborating_locator`.
- `L-250fe-03`: no class downgrade. #3671 is the reviewer verdict; its section 2 names commit 569d162 and its final line is `3) PASS`. #3697 is only the Agent request for the next delta review.
- No locator was invented. Every quote in the changed records was found in the named message index by the audit script.
- The optional block-header/`content_type` enrichment remains deferred; it does not affect the A_ALWAYS E1 requirement.
