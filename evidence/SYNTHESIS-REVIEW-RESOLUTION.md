# Synthesis review resolution

Status: repair applied, 2026-12-09. Scope: omo-bundle v0.1.0, branch `feat/omo-bundle-v0.1.0`. This record maps the minimum fix list in `evidence/SYNTHESIS-REVIEW.md` to the changes in `evidence/LESSON-REGISTRY.md`, `evidence/CONFLICT-RESOLUTION.md` and `evidence/SESSION-COVERAGE.md`. The review, the session reports, the existing session reviews and resolutions, the matrix and the bundle content were not edited.

Baseline before repair: `760c02d` plus the synthesis review commit `0923f4d`. The registry was at 79 lessons and 73 active, but `CONFLICT-RESOLUTION.md` section 7 still said 78 lessons, A12/B23, active 72. That stale table was the first finding.

## 1. Disposition summary

| Disposition | Findings |
| --- | ---: |
| fixed | 16 |
| downgraded | 3 |
| deferred | 2 |
| **Total** | **21** |

The three `downgraded` rows are lesson-level rows. The underlying E1-on-assistant audit found 9 records, not the 8 stated in the review: 7 records were downgraded to E2/E3 and 2 were replaced with real tool results. `L-LIVESCREEN-DATA-01` alone had 2 such records, which the review counted as one row.

## 2. Finding map

| Finding | Review location | Lesson or file | Before | After | Disposition |
| --- | --- | --- | --- | --- | --- |
| SR-01 Reconcile the count and the 79th lesson | section 10 item 1, section 7.1 | `L-EFFECTIVE-ROUTING-01`, `CONFLICT-RESOLUTION.md` section 7 | Registry 79/73/B24; conflict section 7 said 78/78, B23, active 72; the 79th entry had no repair-level review note | Kept active. File locator and quote re-checked in `research/NATIVE-COMMAND-EXPERIMENTS.md` sections 5.2-5.3 and `reflection-run-156`; class B_CONDITIONAL, scope tool and memory carrier in `memory/memory-seed/notes/engineering/context-and-orchestration.md` checked. Section 7 now reports 79/79, A12/B24/C19/D15/E3/F5/G1, active 73, deferred 1, obsolete 5. Review note says "added after the synthesis verification; reviewed in this repair (2026-12-09)". | fixed |
| SR-02 Verbatim quote | section 10 item 2, section 8.1 | `L-TEST-PROOF-01` | `NEW rule rejects: 101` | `(NEW rule rejects): 101` | fixed |
| SR-03 Right adjacent message | section 10 item 2, section 8.1 | `L-PROBE-ISOLATION-01` | `01a24ae2` #2338, role toolResult, `一次探测有两次 HTTP` | `01a24ae2` #2331, role custom, timestamp `2026-12-06T19:40:49.089Z`, `一次探测有两次 HTTP 调用` | fixed |
| SR-04 Replace assistant data evidence | section 10 item 2, section 8.1 and 8.2 | `L-LIVESCREEN-DATA-01` | #915 and #1122, both labeled toolResult/E1; #1122 does not contain `完全无痕` | #1090 assistant E3 (`79 行全 NULL`), #1539 assistant E3 (`五项确认缺陷`), #1319 toolResult E1 (`0.024 GB/day`), #1320 assistant E3 (`22.8GB/天`), #1158 assistant E3 (`两种不同状态`). The three defects and the null_payload tradeoff keep one project record; #1158 says the branch difference is a design tradeoff, not a defect, so the rule text now says so. | fixed |
| SR-05 Obsolete record still true | section 10 item 2, section 8.1 | `L-OBSOLETE-CAPACITY-SILENT-01` | #1042 assistant E1 `只读文件尾部`; #1046 assistant E1 | #1044 assistant E3, timestamp `2026-12-08T02:14:36.206Z`, `我先前只读文件尾部就下了「完全静默」的结论`; #1046 assistant E3 | fixed |
| SR-06 Build-cache E1 on assistant | section 10 item 3, section 8.2 | `L-BUILD-CACHE-01` | #570 toolResult E1 | #1371 toolResult E1 is the primary record; #570 assistant E3 | downgraded |
| SR-07 Frozen-contract E1 on assistant | section 10 item 3, section 8.2 | `L-FROZEN-CONTRACT-01` | #1018 toolResult E1 | #1018 assistant E3; no SPEC-check tool result exists in the entry | downgraded |
| SR-08 Windows E1 on assistant | section 10 item 3, section 8.2 | `L-LIVESCREEN-WINDOWS-01` | #247 and #1018, both toolResult E1 | #249 toolResult E1 (`"IsEnabled":false`) and #1017 toolResult E1 (`network_error`/timeout 6) | fixed |
| SR-09 Open-gaps E1 on assistant | section 10 item 3, section 8.2 | `L-LIVESCREEN-OPEN-GAPS-01` | #1240 and #1351 assistant E1 | Both assistant E3. #5088 toolResult E1 added at the top. | downgraded |
| SR-10 Role labels | section 10 item 3, section 8.3 | 16 records across A, B, C and F entries | toolResult on messages whose index role is custom, assistant or user | Actual roles: #891, #238, #109, #321, #318, #472, #544, #675, #167 are custom; #2641, #570, #1018, #915, #247 are assistant; #4559 is user. The remaining records in the list were replaced by the records in SR-04 and SR-08. | fixed |
| SR-11 Timestamp | section 10 item 3, section 8.3 | `L-OBSOLETE-MODEL-ROUTING-01` #675 | `2026-12-06T13:39:07.103Z` | `2026-12-06T13:39:07.099Z` | fixed |
| SR-12 Merge-gate locator | section 10 item 4, section 8.4 | `L-MERGE-GATE-01` | Review note claimed #2773; evidence block ended at #891 | #2773 toolResult E1 added with `struct RoundCmd`; #891 role corrected to custom | fixed |
| SR-13 Evidence-integrity locator | section 10 item 4, section 8.4 | `L-EVIDENCE-INTEGRITY-01` | Review note claimed #4021; evidence block did not contain it | #4021 toolResult E1 added with `CREATE TABLE`; #238 role corrected to custom | fixed |
| SR-14 Status-report locator | section 10 item 4, section 8.4 | `L-STATUS-REPORT-01` | Review note claimed #671; evidence block did not contain it | #671 assistant E3 added with `保留给 Owner 决定` | fixed |
| SR-15 Measurement locator | section 10 item 4, section 8.4 | `L-MEASUREMENT-01` | Conflict record claimed #1319; evidence block did not contain it | #1319 toolResult E1 added with `0.024 GB/day` | fixed |
| SR-16 Release and gap locator | section 10 item 4, section 8.4 | `L-LIVESCREEN-RELEASE-01`, `L-LIVESCREEN-OPEN-GAPS-01` | Claim said L-250fe-31 moved to #5088; neither entry carried #5088 | #5088 toolResult E1 added to the G entry with `open boxes`; the E entry note now points to the G entry | fixed |
| SR-17 Alias move | section 10 item 5, section 7.2 | `L-250fe-31` | Alias on both the E and G entries; the index said it mapped to both | Alias now only on `L-LIVESCREEN-OPEN-GAPS-01` (G); the alias index row names only the G entry | fixed |
| SR-18 Alias split | section 10 item 5, section 7.2 | `L-25650-09, -10` | One index row grouped two report IDs with two canonical entries | Two rows: L-25650-09 to L-ARCHIVE-CLEANUP-01; L-25650-10 to L-IRREVERSIBLE-SAFETY-01 | fixed |
| SR-19 Skill carriers | section 10 item 6, section 5 | 25 active `native_carrier: skill` entries | Only `skill`, no named skill or category note | 11 name a bundle skill: native-platform-validation (4), review-repair-acceptance (3), engineering-delivery (2), parallel-implementation (1), release-and-recovery (1). 14 say `skill-category` with a reason. Every note cites N55: the six skills exist but were not exercised in these sessions. | fixed |
| SR-20 Sampling quote hygiene | section 6 | `L-SAMPLING-01` | E1 sample is the process name `livescreen_procs` | Unchanged. It is not a truth defect and is outside the minimum fix list; the rule text stays generic. | deferred |
| SR-21 "confirmed" label breadth | section 7.2 | 29 active entries labeled `confirmed` | Some `confirmed` entries mean "no review finding", not an independent confirmation | Unchanged. This is a labeling-policy question, not a locator or class error, and is outside the minimum fix list. The review notes now state the repair-level check where one was made. | deferred |

## 3. Verification

Commands were run in `/Users/songshiyao/projects/omo-bundle-wt/omo-bundle`.

| Check | Command | Result |
| --- | --- | --- |
| Registry parses | `ruby /tmp/validate_registry.rb` | 79 lessons, 79 unique IDs |
| Full validator | `ruby /tmp/validate_registry_full.rb` | A12/B24/C19/D15/E3/F5/G1; active 73, deferred 1, obsolete 5; 42 corrected, 8 downgraded, 29 confirmed |
| A_ALWAYS gate | full validator | `bad A []`; `A without non-assistant E1 anywhere []` |
| E1 on assistant | full validator | `E1 on assistant []` |
| Active fields | full validator | `missing active fields []` |
| Alias uniqueness | full validator | `dup aliases []`; L-250fe-31 only on the G entry; L-25650-09 and L-25650-10 separate |
| Skill carriers | full validator | 25 skill carriers: 11 named, 14 skill-category, 0 missing |
| Quote length | full validator | `quotes over 30 chars []` |
| Session coverage | `ruby /tmp/session_counts.rb` | 78 primary entries across the seven sessions; 104 E1 locators across sessions; 1 file-level E1 |
| Conflict record counts | manual read against the validator | Section 7 matches the registry: 79/73/B24, dispositions 42/8/29 |
| Coverage counts | manual read against the validator | 79 canonical entries; 73 active, 1 deferred, 5 obsolete; 104 session E1 locators |
| Whitespace | `git diff --check` | clean before commit |

## 4. Residual gaps

- The review said eight E1-on-assistant records. The audit found nine: `L-LIVESCREEN-DATA-01` had two records in one table row. All nine are now non-E1 or replaced.
- `L-SAMPLING-01` still uses a LiveScreen process name as its E1 sample. It is a process name, not business data, and the rule text is generic. The review called this a hygiene observation, not a blocking defect.
- The `confirmed` disposition still covers two meanings: "no review finding" and "checked". The per-entry review notes distinguish them where this repair checked the entry; a full relabeling was not in the minimum fix list.
- No live report or session source was edited. The normalized session chunks under `/tmp/omo-bundle-sessions/` were used read-only to verify roles, timestamps and quotes.
