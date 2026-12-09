# Cross-session synthesis review

Status: independent synthesis review, 2026-12-09. Reviewer did not write the lesson registry or the conflict record. Scope: omo-bundle v0.1.0, branch `feat/omo-bundle-v0.1.0`.

Baseline reviewed: `760c02d` (the registry and conflict record were committed at `58bc0ff`; no registry or conflict change between `58bc0ff` and `760c02d`). File hashes at review start:

- `evidence/LESSON-REGISTRY.md`: `4de494bf4fe983249f86c5b1fb378ec105c99c105dc8927db84b9a3e9e854ddb`
- `evidence/CONFLICT-RESOLUTION.md`: `5b31686c6de435b0edf237b640282dfc08c3e36eaf6a70590910dca8f94076b6`

Only this review file and scratch under `/tmp/omo-bundle-synthesis-review/` were written. The registry, conflict record, session reports, reviews, resolutions, matrix, memory seed, global config, memory repository and governance files were not modified. The task was executed by the reviewer, not delegated.

## 1. Scope and method

Read in full:

- `evidence/LESSON-REGISTRY.md` (79 records, 2220 lines)
- `evidence/CONFLICT-RESOLUTION.md` (240 lines)
- `evidence/SESSION-COVERAGE.md`
- `evidence/SESSION-REVIEW.md`, `evidence/SESSION-REVIEW-2.md`
- `evidence/SESSION-REVIEW-RESOLUTION.md`, `evidence/SESSION-REVIEW-RESOLUTION-2.md`
- `evidence/MATRIX-REVIEW.md`, `research/MATRIX-REVIEW-RESOLUTION.md`
- `research/OMO-NATIVE-CAPABILITY-MATRIX.md` (corrected)
- The sampled lesson records in `evidence/sessions/*.md`
- `research/NATIVE-COMMAND-EXPERIMENTS.md` sections 5.2 and 5.3, for `L-EFFECTIVE-ROUTING-01`
- `AGENTS.md`, `rules/*.md`, `preferences/*.md`, `memory/memory-seed/*`, `memory/agreements-proposal.md`, for the carrier and leakage audit

Machine checks, all read-only:

- Re-ran `ruby /tmp/validate_registry.rb` against the committed registry. Output is in section 7.
- Parsed all 186 report lesson rows across the seven session reports and compared their classes to the canonical alias mapping.
- Parsed all 131 registry evidence records and checked each message-level locator against the normalized session blocks under `/tmp/omo-bundle-sessions/`: message exists, stated role, timestamp, and quote presence. One record is file-level (`L-EFFECTIVE-ROUTING-01`).
- Checked the alias fields for duplicates and for one-to-one report ID mapping.
- Checked the conflict record for CR rows, demotions, drops and open questions.
- Checked the global carriers for LiveScreen names, branch names, SHAs, model identifiers, secrets and em/en dashes.

Limits: I did not re-read all 186 report records line by line. I read the sampled records and all registry evidence records. I did not re-run every session-level probe; the normalized session chunks are the source for the locator check. Where a registry quote is a substring of a longer line, I count it as found only after whitespace and markdown normalization.

## 2. Sampled lessons

Ten active lessons were sampled: four `A_ALWAYS`, two `C_PREFERENCE`, two `D_LESSON`, one `E_PROJECT_ONLY`, one `G_UNVERIFIED`. The source is the corrected session report and the normalized session block at the stated message index.

| Lesson | Class | Locator checked | Carrier check | Verdict | Correction |
| --- | --- | --- | --- | --- | --- |
| `L-REAL-SURFACE-01` | A_ALWAYS | `01a24b91` #704 toolResult `meta        Install`; `01a253a6` #593 toolResult `仅做了模板字符串匹配`. Both found. | `skill`. Matrix N21-N26/N33/N54/N55; N55 says the six bundle skills are not built/exercised. The skill is not named. | confirmed with caveat | Name the skill that carries the rule, or state that the carrier is a category. |
| `L-REVIEW-SHA-01` | A_ALWAYS | `01a24b91` #740 user `交独立 Reviewer 核查最终 HEAD`; `01a250fe` #3671 toolResult `3) PASS`; `01a253a6` #1034 toolResult `当前工作区存在未提交改动`. All found. | `agreement`. Matrix N51 native; U05 durable commit path unverified. The U05 note is present. | confirmed | None. Keep the U05 caveat. |
| `L-MERGE-GATE-01` | A_ALWAYS | `01a250fe` #2033 custom `fixture: 866 / 5`; `01a24b91` #823 toolResult `error[E0425]`; `01a253a6` #891 custom `fixture passed=810 failed=7`. All found. | `rules`. Matrix N06/N07 native. | confirmed with correction | #2033 and #891 are `custom`, not `toolResult`. The rule's "rendered argv" clause cites #2773 in the review note but #2773 is not in the evidence block. |
| `L-HONEST-STATUS-01` | A_ALWAYS | `01a250fe` #5088 toolResult `open boxes`; #3890 toolResult `Overall: 22/22 done, 0 open`; `01a25650` #1524 user `不得把尚未完成的现场事项标为通过`. All found. | `rules`. Matrix N06/N07 native. | confirmed | None. |
| `L-STATUS-REPORT-01` | C_PREFERENCE | `01a24b91` #547 user `哪些是在做，进度怎么样`; `01a250fe` #4856 user `做完了吗`; `01a253a6` #692 user `CONFIRMED-05`. All found. | `agreement`. U05 note present. | confirmed with traceability note | The review note says #671 was added; #671 is not in the canonical evidence block. |
| `L-MODEL-TABLE-01` | C_PREFERENCE | `01a250fe` #4778 user `不要用carbon 用neon`; `01a253a6` #3 user `不消耗最终审查额度`. Both found. | `agreement`. U05 note present; project scope. | confirmed with caveat | Both quotes are one-off model/quota events. The rule is the durable Owner-authority principle, and the entry explicitly marks model names and quota state transient. No model name appears in the rule text. |
| `L-WAIT-NOTIFY-01` | D_LESSON | `01a24705` #472 custom `NEAR-IDENTICAL TOOL CALLS`; `01a253a6` #544 custom `IDENTICAL TOOL CALLS`; `01a25650` #1339 assistant `task_output`. All found. | `AGENTS`. Matrix N02/N03 native. | confirmed with correction | #472 and #544 are `custom` terminal reminders, not `toolResult`. |
| `L-ONE-MODEL-01` | D_LESSON | `01a24705` #1098 toolResult `rows=192 a=83`; #158 toolResult `Unexpected identifier`. Both found. | `skill`. Category supported; the skill is not named. | confirmed | None. |
| `L-LIVESCREEN-DATA-01` | E_PROJECT_ONLY | `01a25081` #915 assistant `started_at 非空 0 行` (quote found after markdown normalization); #1122 assistant, quote `完全无痕` not found at #1122. The quote is at #1090 and #1539. | `memory`, project memory only. The note excludes it from the portable seed. | needs-fix | Both records are assistant summaries, not `toolResult`, and both are labeled E1. #1122 is the wrong message. The rule lists four defects but the evidence block carries only two locators. Add #1320 and #1158 for runway and null_payload, or split the entry. |
| `L-LIVESCREEN-OPEN-GAPS-01` | G_UNVERIFIED | `01a25081` #1240 assistant `两场都不跨日`; #1351 assistant `只能验到「同输入幂等」`; `01a25650` #1525 assistant `kaz--neat Skill`; #1509 assistant `500/0/4 ignored`. All found. | `memory`, deferred project record. The note says do not load as a rule. | needs-fix | #1240 and #1351 are assistant summaries but carry E1. The review note says these were downgraded to E3, so the entry contradicts its own disposition. The entry also lacks `L-250fe-31` and #5088, which are the real field-acceptance gap. |

Sample result: 8 confirmed (three clean, five with a caveat or correction), 2 needs-fix. The E and G sample failures are not cosmetic: they claim `E1_DIRECT` on assistant-authored text and, in one case, cite a message that does not contain the quote.

## 3. A_ALWAYS gate and carrier audit

All 12 `A_ALWAYS` entries were checked. All 12 primary locators are non-assistant and `E1_DIRECT`. The primary roles are seven `toolResult`, four `user`, and one `custom`.

| Lesson | Primary locator | Primary role | Carrier | Matrix status | Verdict |
| --- | --- | --- | --- | --- | --- |
| `L-REAL-SURFACE-01` | `01a24b91` #704 `meta        Install` | toolResult | skill | skill category, N55 not built | pass with carrier caveat |
| `L-REVIEW-SHA-01` | `01a24b91` #740 `交独立 Reviewer 核查最终 HEAD` | user | agreement | native, U05 unverified | pass with U05 note |
| `L-TEST-PROOF-01` | `01a250fe` #3495 `空转/假阳断言` | toolResult | skill | skill category | pass |
| `L-MERGE-GATE-01` | `01a250fe` #2033 `fixture: 866 / 5` | custom | rules | native | pass |
| `L-EVIDENCE-INTEGRITY-01` | `01a25081` #1043 `blocks: 64 run_id null: 16` | toolResult | rules | native | pass |
| `L-GATES-FIXED-01` | `01a24ae2` #523 `保持 G1/G2/G3` | user | agreement | native, U05 unverified | pass with U05 note |
| `L-REVIEW-INDEPENDENCE-01` | `01a24ae2` #25 `实现者 ≠ 审查者` | toolResult | agreement | native, U05 unverified | pass with U05 note |
| `L-OWNER-AUTH-01` | `01a24b91` #740 `批准采用生成结果与发布原件分离的方案` | user | agreement | native, U05 unverified | pass with U05 note |
| `L-IRREVERSIBLE-SAFETY-01` | `01a24b91` #2843 `立即暂停所有分支删除` | user | agreement | native, U05 unverified | pass with U05 note |
| `L-HONEST-STATUS-01` | `01a250fe` #5088 `open boxes` | toolResult | rules | native | pass |
| `L-PLATFORM-TRUTH-01` | `01a25650` #249 `"IsEnabled":false` | toolResult | skill | skill category | pass |
| `L-CURRENT-STATE-01` | `01a253a6` #12 `--- worktrees ---` | toolResult | AGENTS | native | pass |

A_ALWAYS result: 12/12 pass on the primary locator requirement. The class is justified for all 12: each rule applies to every engineering task at the stated trigger. No carrier is `unsupported`; the five agreement carriers and the three skill carriers have the required caveats at category level. Two secondary records are mislabeled (`L-MERGE-GATE-01` #891 and `L-EVIDENCE-INTEGRITY-01` #238 are `custom`, not `toolResult`), and one quote is not verbatim (`L-TEST-PROOF-01` #1483). These are corrections, not A-gate failures.

`L-TEST-PROOF-01` quote check: the source line at `01a24ae2` #1483 is `rows not equal to RC02 short-name list (NEW rule rejects): 101`. The registry quote `NEW rule rejects: 101` omits the closing parenthesis and is not a verbatim substring. The locator is correct; the quote is wrong.

## 4. C_PREFERENCE audit

All 19 `C_PREFERENCE` entries were checked.

- 18 have a `user` message as the primary evidence. The 19th, `L-PARALLEL-ISOLATION-01`, uses a `custom` goal-continuation message. The registry labels it and the round-1 review accepted it as Owner GOAL text, not a direct chat turn. It is a disclosed exception, not a hidden one.
- Every entry has a verbatim Owner quote or a repeated Owner correction. No C entry is E3-only.
- `L-MODEL-TABLE-01` is the only borderline entry: its two quotes are a one-off model correction and a one-off quota instruction. The entry is project-scoped and the rule is "the Owner owns substitutions", not "use model X". The model names and quota state are explicitly marked transient. I count this as confirmed with a caveat, not a violation.
- No other C entry promotes a one-off model, provider or quota state. No C entry contains a model identifier or project name in its rule text.

C result: 19/19 have Owner evidence; the one goal-continuation source is disclosed. No C preference is a disguised transient state.

## 5. Carrier audit against the matrix

Active carriers from the registry: 6 `AGENTS`, 13 `rules`, 25 `skill`, 11 `memory`, 15 `agreement`, 3 `hook`. The total is 73, which matches the actual active count and contradicts the conflict record's "active 72" line.

| Carrier | Count | Matrix row and status | Unverified part | Registry disclosure | Verdict |
| --- | ---: | --- | --- | --- | --- |
| `AGENTS` | 6 | N02/N03, native, source-verified | None for this use | None needed | pass |
| `rules` | 13 | N06/N07, native, source-verified | None for this use | None needed | pass |
| `skill` | 25 | N21-N26/N33/N54/N55, skill | N55 says the six bundle skills are not built/exercised | No named skill per lesson | pass at category level; needs named mapping |
| `memory` | 11 | N10/N29-N40, native | `memory.auto_identity` defaults to `path` | Summary says name the identity root; the three project-memory entries say project memory only | pass with caveat |
| `agreement` | 15 | N51, native | U05 durable identity commit path unverified | Every one of the 15 carries the U05 note | pass with caveat |
| `hook` | 3 | N18-N20, hook | U15 runtime execution unverified | Every one of the 3 carries the U15 note | pass with caveat |

No active lesson uses a carrier that the matrix marks `unsupported`. The two matrix `unverified` mechanisms (U05, U15) are disclosed on all 18 affected entries. The `skill` carrier is the weakest part of the audit: 25 lessons name only `skill`, while the corrected matrix has eight skill rows and N55 explicitly says the six bundle skills are "not exercised; not built yet". The skills now exist in the worktree (four tracked and two added in `44850a7`), so the carrier is real, but the registry does not name which skill holds which lesson. The matrix check therefore stops at the category.

## 6. Project and transient leakage audit

No violation found in the global carriers.

- `AGENTS.md`, `rules/*.md` and `preferences/*.md` contain no LiveScreen name, branch name, tag, SHA, ticket ID, measured value, model identifier or provider name. A grep for `livescreen`, `v31`, `v3.1`, the known SHAs, `ruirui`, `carbon`, `neon`, `deepseek`, `minimax`, `opencode`, `commandcode`, `gpt-` and `claude-` returned no match.
- The three `E_PROJECT_ONLY` entries are `scope: project`, carrier `memory`, and each note says "Project memory only. Exclude from the portable seed." The new `memory/memory-seed/` does not contain any of the E entries, project names, SHAs, branch names or model identifiers. Its source lesson lists stop at global IDs. This is correct.
- The five `F_OBSOLETE` entries are `scope: project` or `scope: transient`, carrier `memory`, and each note says "History only. Do not load." The Carbon/Neon and model-routing history stays out of the global carriers.
- `L-EFFECTIVE-ROUTING-01` is `scope: tool` and its evidence quotes a model name, but its rule says to treat model names and quota state as transient. The new memory seed includes the rule and not the model name. This is the right boundary.
- One minor hygiene observation: `L-SAMPLING-01` (global) uses the raw quote `livescreen_procs` as its E1 sample. The rule text is generic and the quote is a process name, not business data. It is not a project-fact promotion, but a reader could mistake it for one. A generic quote or a note that the sample is a process-name list would be cleaner.

The `memory/agreements-proposal.md` contains no project name, model name, credential, cookie, token or absolute path. It is a proposal, not an active agreement. The `memory/memory-seed/README.md` explicitly excludes project facts, credentials, model identifiers, quota state and one-off platform errors. Good.

## 7. Count, alias and disposition audit

### 7.1 Actual counts and the conflict record

The task's stated counts are 78 unique IDs, A12/B23/C19/D15/E3/F5/G1, active 72, deferred 1, obsolete 5. The registry's own summary and `SESSION-COVERAGE.md` say 79, A12/B24/C19/D15/E3/F5/G1, active 73, deferred 1, obsolete 5. I re-ran the registry validator. The actual output is:

```text
lessons 79
unique ids 79
class counts {"A_ALWAYS"=>12, "B_CONDITIONAL"=>24, "C_PREFERENCE"=>19, "D_LESSON"=>15, "E_PROJECT_ONLY"=>3, "F_OBSOLETE"=>5, "G_UNVERIFIED"=>1}
status counts {"active"=>73, "obsolete"=>5, "deferred"=>1}
active 73
missing active fields []
bad A []
dup aliases []
active carriers {"skill"=>25, "agreement"=>15, "rules"=>13, "AGENTS"=>6, "hook"=>3, "memory"=>11}
A without non-assistant E1 anywhere []
```

The conflict record's section 7 still says:

```text
Registry parses       78 lessons, 78 unique IDs
Class counts          A 12, B 23, C 19, D 15, E 3, F 5, G 1
Status counts         active 72, deferred 1, obsolete 5
```

That table is stale. The same table also lists carrier counts that sum to 73, not 72. The 79th entry is `L-EFFECTIVE-ROUTING-01`, added during synthesis from the matrix review and `reflection-run-156`. Its `review_disposition` is `confirmed`, but the registry itself says "No session review covered it because it postdates the session reports." The matrix review's U01 correction examined the evidence, but it did not review the lesson record's class, scope or carrier. The new memory seed already carries the lesson, so the unreviewed entry has a downstream carrier.

This is the main count and gate finding. The artifact is internally consistent at 79/73/B24 except for the conflict record's section 7; the task's 78/72/B23 matches the pre-addition set. The author must choose one state and make every count and the task brief agree.

### 7.2 Aliases and dispositions

- 79 canonical IDs, 183 alias keys. The 183 keys are the 182 report lesson IDs that were not dropped plus one non-report alias (`reflection-model-resolution`). No duplicate alias in the `aliases:` fields.
- 4 report IDs are intentionally unmapped: `L-24705-15`, `L-24705-18`, `L-24ae2-24`, `L-24ae2-28`. The conflict record records all four as dropped.
- Every active lesson has a carrier and a review disposition. The validator reports no missing active fields.
- 36 entries are `confirmed`, 35 `corrected`, 8 `downgraded`. The 36 confirmed includes `L-EFFECTIVE-ROUTING-01`; without it the counts are the 78/72 set in the task. Several other `confirmed` entries were not sampled by either review and mean "no review finding", not "independently confirmed". The review notes say so in most cases; the label is still broader than the evidence.
- Alias index defect 1: `L-250fe-31` is a `G_UNVERIFIED` report lesson. The alias is attached to `L-LIVESCREEN-RELEASE-01` (E_PROJECT_ONLY), and the alias index says it maps to both `L-LIVESCREEN-RELEASE-01` and `L-LIVESCREEN-OPEN-GAPS-01`. The G entry's `aliases:` field does not contain it. The G entry also lacks its #5088 locator. Move the alias and the evidence to the G entry, or record the split explicitly and stop calling the alias unique.
- Alias index defect 2: the row `L-25650-09, -10 | L-ARCHIVE-CLEANUP-01 and L-IRREVERSIBLE-SAFETY-01` groups two report IDs with two canonical entries without saying which is which. The alias fields are correct (`-09` to archive, `-10` to irreversible safety); the index row should be split.

### 7.3 Conflict record counts

- 30 CR rows: CR-01 through CR-30. Pass.
- 4 demoted: `L-24ae2-03`, `L-24ae2-05`, `L-25081-06`, `L-253a6-09`. Pass. `L-24ae2-10` is a fifth row in the table, but it is labeled "reclassified B to D", not demoted. The summary's "4 demoted" is correct if reclassification is counted separately; the section 5 table should say so.
- 4 dropped: `L-24ae2-24`, `L-24ae2-28`, `L-24705-15`, `L-24705-18`. Pass.
- 2 open questions: OQ-01 and OQ-02. Pass.
- The conflict record's review-gate rows do not all match the canonical evidence. The detailed findings are in section 8.4.

## 8. Evidence integrity defects

### 8.1 Locator and quote defects

| Lesson | Stated locator | Actual finding | Fix |
| --- | --- | --- | --- |
| `L-TEST-PROOF-01` | `01a24ae2` #1483 toolResult `NEW rule rejects: 101` | The message contains `rows not equal to RC02 short-name list (NEW rule rejects): 101`. The quote omits `)` and is not a verbatim substring. | Quote `(NEW rule rejects): 101` or the full line. |
| `L-PROBE-ISOLATION-01` | `01a24ae2` #2338 assistant `一次探测有两次 HTTP` | The phrase is at #2331 custom `omo-senpi:wake`: `一次探测有两次 HTTP 调用`. #2338 is an assistant analysis and does not contain the exact phrase. The registry states #2338 as `toolResult`. | Change to #2331, role `custom`, quote `一次探测有两次 HTTP 调用`. |
| `L-LIVESCREEN-DATA-01` | `01a25081` #1122 assistant `完全无痕` | #1122 is `确认：05:15 是唯一缺事件文件...` and does not contain `完全无痕`. The phrase is at #1090 and #1539, both assistant text. The registry states #1122 as `toolResult`. | Use #1090 or #1539, role `assistant`, strength `E3`, or replace with the SQL tool result. |
| `L-OBSOLETE-CAPACITY-SILENT-01` | `01a25081` #1042 assistant `只读文件尾部` | #1042 is an assistant thinking block without the phrase. The phrase is at #1044 assistant text: `我先前只读文件尾部就下了「完全静默」的结论`. | Change to #1044, strength `E3`. The entry is obsolete, but the record should still be true. |

### 8.2 E1_DIRECT on assistant-authored text

The rubric defines E1 as a direct Owner quote, command output, review verdict or exact file/SHA. An assistant summary is E3. These active records violate that definition:

| Lesson | Record | Evidence |
| --- | --- | --- |
| `L-BUILD-CACHE-01` | `01a25650` #570 `旧 livescreen 库污染` | Assistant text. The entry has a real toolResult at #1371 (`122 failed`). Make #1371 the primary E1 and downgrade #570. |
| `L-FROZEN-CONTRACT-01` | `01a25650` #1018 `SPEC 已核对` | Assistant text. No tool result in the entry. Downgrade to E3 or cite the SPEC check output. |
| `L-LIVESCREEN-DATA-01` | `01a25081` #915 `started_at 非空 0 行`; #1122 `完全无痕` | Both assistant text. Use the SQL/count tool result, or E3. Add #1320 and #1158 for the runway and null_payload claims. |
| `L-LIVESCREEN-WINDOWS-01` | `01a25650` #247 `IsEnabled=False`; #1018 `network_error -> exit 6` | Both assistant text. The Windows probe tool results are at #249 and #242; use those, or E3. |
| `L-OBSOLETE-CAPACITY-SILENT-01` | `01a25081` #1046 `那是 slot_reason 字段` | Assistant text. E3. |
| `L-LIVESCREEN-OPEN-GAPS-01` | `01a25081` #1240 `两场都不跨日`; #1351 `只能验到「同输入幂等」` | Both assistant text. The review note says the cluster was downgraded to E3, but these two are E1. Change to E3. |

### 8.3 Role labels and timestamp

16 evidence records state `role: toolResult` but the message role is `custom`, `assistant` or `user`:

- `L-MERGE-GATE-01` #891: custom
- `L-EVIDENCE-INTEGRITY-01` #238: custom
- `L-SCRIPTED-MERGE-01` #2641: assistant
- `L-MODEL-CAPABILITY-01` #109: custom
- `L-BUILD-CACHE-01` #570: assistant
- `L-FROZEN-CONTRACT-01` #1018: assistant
- `L-PLAN-GRAPH-01` #321: custom
- `L-APPROVAL-STATE-01` #318: custom
- `L-WAIT-NOTIFY-01` #472 and #544: custom
- `L-ONE-QUESTION-01` #4559: user
- `L-LIVESCREEN-DATA-01` #915: assistant
- `L-LIVESCREEN-WINDOWS-01` #247 and #1018: assistant
- `L-OBSOLETE-MODEL-ROUTING-01` #675: custom
- `L-OBSOLETE-MODEL-QUOTA-01` #167: custom

The role label matters for the A gate and for the E1 definition. A `custom` terminal notification can be direct evidence; an `assistant` message cannot be E1. The registry should use the actual role from the session index.

One timestamp is 4 ms off: `L-OBSOLETE-MODEL-ROUTING-01` #675 says `2026-12-06T13:39:07.103Z`; the index says `.099Z`.

### 8.4 Review-gate claims not carried into the evidence blocks

The conflict record's section 2 and the registry review notes claim locator moves that the canonical evidence blocks do not contain:

| Lesson | Claim | Evidence block | Assessment |
| --- | --- | --- | --- |
| `L-MERGE-GATE-01` | "Moved to #2033 and #2773" | #2033, #823, #891 | #2773 is missing. The rule's "rendered argv" clause is supported by #2773 in the report, but not in the canonical entry. Add it. |
| `L-EVIDENCE-INTEGRITY-01` | "Added #4021" | #1043, #238, #3753 | #4021 is missing. The rule is still supported by #1043 and #3753; the #4021 wrong-count case is not traceable from the entry. |
| `L-STATUS-REPORT-01` | "#671 is the secondary locator" | #547, #4856, #692 | #671 is missing. The explicit-disposition rule is supported by #692; the deferred-item example is not traceable. |
| `L-MEASUREMENT-01` | "Primary locators are #1262, #1472 and #1319" (conflict record) | #1262, #1472, #692 | #1319 is missing. The rule's whole-volume clause is supported by the Owner quote #692; the measured example is not traceable. |
| `L-LIVESCREEN-RELEASE-01` | "Moved `L-250fe-31` to #5088" | #4947, #729 | #5088 is missing. The "real field acceptance stays unverified" clause has no locator in this entry or the G entry. This is the substantive one. |

The fix is either to add the locators to the canonical evidence blocks or to change the conflict record and review notes to "report-level correction, not carried into the canonical entry". The current wording claims a traceability that the artifact does not have.

## 9. Open-question audit

Both open questions are genuine Owner decisions, not things the evidence can settle.

- OQ-01: the #1524 GOAL authorizes cleanup and names `kaz-neat`; the skill says the initial cleanup instruction does not replace the post-report confirmation. Both are Owner-authored. The session ended before resolving which one wins. A read-only preview and one precise confirmation is the right path. Genuine.
- OQ-02: the Owner instruction and config default name `opencode-go/deepseek-v4.1-flash`; the `quick` chain starts with `commandcode/deepseek/deepseek-v4.1-flash`; run 156 used commandcode and minimax, not the named model. The evidence shows the mismatch but not whether to change the chain or give reflection an explicit model. Genuine.

No third open question is hidden in the conflict record. The model names and quota state are correctly treated as transient.

## 10. Final verdict

**`CHANGES-REQUIRED`**

The registry is substantially evidence-backed, the 12 A_ALWAYS primary locators are non-assistant, all 19 C preferences have Owner evidence, the E and transient boundaries are respected in the global carriers, and the 30/4/4/2 conflict counts are correct. The blocking problems are the count and verification inconsistency, the unreviewed 79th active lesson, and the evidence-strength and locator defects in the active B/D/E/G records.

### Minimum fix list

1. **Reconcile the count and the verification table.** Decide whether `L-EFFECTIVE-ROUTING-01` stays active. If the 78/72 contract holds, move it to `deferred` (or remove it from the active set) and restore 78/72/B23. If it stays, rerun `ruby /tmp/validate_registry.rb`, replace the conflict record's section 7 with the actual 79/73/B24 output, and record an independent review of that lesson's locator, class, scope and carrier. Do not leave a table that says 78 while the same file says 79 and the carrier counts sum to 73.
2. **Fix the active evidence defects found in the sample.** `L-PROBE-ISOLATION-01` #2338 -> #2331, role `custom`, quote `一次探测有两次 HTTP 调用`. `L-LIVESCREEN-DATA-01` #1122 -> #1090 or #1539, strength E3, and add #1320/#1158 for the runway and null_payload claims or split the entry. `L-LIVESCREEN-OPEN-GAPS-01` #1240/#1351 -> E3, and add `L-250fe-31` and #5088. `L-TEST-PROOF-01` quote -> `(NEW rule rejects): 101`.
3. **Apply the E1 rule to every class, not only A.** Re-grade the eight E1-on-assistant records listed in section 8.2 to E2/E3 or replace them with tool results. Fix the 16 role labels and the 4 ms timestamp in section 8.3.
4. **Make the review-gate claims traceable.** Add #2773 to `L-MERGE-GATE-01` and #5088 to the G entry, or mark those as report-level corrections. Do the same for #4021, #671 and #1319, or remove the specific claims.
5. **Fix the alias index.** Move `L-250fe-31` to `L-LIVESCREEN-OPEN-GAPS-01` (G) and remove it from `L-LIVESCREEN-RELEASE-01` (E), or record the split explicitly. Split the `L-25650-09, -10` row into one row per report ID.
6. **Name the skill carrier.** For the 25 skill-carried lessons, name the skill or state that `skill` is a category and the six bundle skills are covered by N55. This is the only carrier check that currently stops at the category level.

### What is already good

- 12/12 A_ALWAYS primary locators are non-assistant and E1.
- 19/19 C_PREFERENCE have Owner evidence; the one goal-continuation source is disclosed.
- The E and F boundaries are respected in `AGENTS.md`, `rules/`, `preferences/` and the new memory seed.
- The agreement and hook carriers disclose U05 and U15 on every affected entry.
- 30 CR rows, 4 demotions, 4 drops and 2 genuine open questions match the record.
- No em dash, en dash, secret, cookie or credential was found in the registry or conflict record.
- No fabricated message locator was found: every one of the 130 message-level locators exists in the session index. The four defects are misquotes or wrong adjacent messages, not invented messages.
