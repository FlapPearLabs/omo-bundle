# Repair verification 2: round-2 session reports and matrix

Status: independent verification, 2026-12-09. The verifier did not perform the repairs.

Scope: `evidence/sessions/01a24b91.md`, `evidence/sessions/01a250fe.md`, `evidence/SESSION-REVIEW-RESOLUTION-2.md`, `research/OMO-NATIVE-CAPABILITY-MATRIX.md`, and `research/MATRIX-REVIEW-RESOLUTION.md` on branch `feat/omo-bundle-v0.1.0`.

Repair commits: `63cd910` (session reports) and `e1eb9f6` (matrix). Both are ancestors of the verification HEAD. `git diff 63cd910 HEAD -- evidence/sessions/01a24b91.md evidence/sessions/01a250fe.md evidence/SESSION-REVIEW-RESOLUTION-2.md` and `git diff e1eb9f6 HEAD -- research/OMO-NATIVE-CAPABILITY-MATRIX.md research/MATRIX-REVIEW-RESOLUTION.md` are empty, so the reviewed text is still the repaired text.

Only this file and scratch files under `/tmp/omo-bundle-repair-verify-2/` were written. The reports, matrix and resolution files were not edited. The `livescreen-v3` checkout, global config, memory repository and governance files were not modified.

## 1. Method

- Read the full round-2 review, round-2 resolution, matrix review, matrix resolution, both corrected reports and the corrected matrix.
- Inspected `git show --stat` and `git diff <commit>^ <commit>` for `63cd910` and `e1eb9f6`.
- Parsed the E.1 YAML lesson records and E.2 index tables independently, then matched every lesson quote against `/tmp/omo-bundle-sessions/<session>/full/chunk-*.md` by `message_index`, `timestamp` and `role`. A message index can hold several blocks; the quote was searched across all blocks carrying that index.
- Compared the pre-repair and post-repair lesson records field by field, and compared the matrix N, U and V rows by ID and column.
- Re-ran the safe matrix commands: `codegraph --version`, `codegraph status` in both working directories, both `--version` commands, both `doctor` commands, the 5.1.58 `--help`, the V42 prompt-template count, the V35 skill lock count, the V34 SQLite count and the V18 task-store count.
- Read the installed `/search` handler, the 5.1.84 `omo-task.js` name set, B note §5.1 and B note §11 item 10.

`confirmed` below means the quote or command output was read at the stated locator, or the command was re-run, during this verification. The repair resolution's own audit result was not accepted without this independent run.

## 2. Sampled lesson repairs

| Item | Change checked | Locator / command | Verdict | Correction |
| --- | --- | --- | --- | --- |
| L-24b91-01 | Locator moved from #659 to #704 and strength raised to E1 | `#704` toolResult, 2026-12-07T06:10:56.043Z, chunk-0008, quote `meta        Install`; the block is the production command list including the `meta` row | confirmed | None. #659 is the earlier command list without the `meta` row. |
| L-24b91-09 | Locator moved from #2371 to #2407 | `#2407` assistant, 2026-12-07T09:13:08.045Z, chunk-0019, quote `连续 3 次`; the block says `分钟趋势的 4 字段分片连续 3 次 body 失败` | confirmed | None for the locator. The source is assistant text, which is acceptable for a `B_CONDITIONAL` E2 record. |
| L-24b91-05 | Quote and strength replaced with the reviewer wake | `#1043` custom `omo-senpi:wake`, 2026-12-07T06:49:55.856Z, chunk-0011, quote `codeQualityStatus: BLOCK`; PB1 in the same wake names the `insert_session` seed | confirmed | None. This is a non-assistant E1 source. |
| L-250fe-01 | Locator moved from #2034 to #2033 | `#2033` custom `senpi-terminal:notification`, 2026-12-07T20:03:22.672Z, chunk-0015, quote `fixture: 866 / 5`; the same block has `test result: FAILED. 3 passed; 5 failed` | confirmed | None. #2034 is the assistant summary. |
| L-250fe-02 | Locator moved from #2774 to #2773 | `#2773` toolResult, 2026-12-08T01:32:45.138Z, chunk-0018, quote `struct RoundCmd`; the block shows the wrapper argv with `--native-scheduler`, `--label` and `--event-dir`, while `RoundCmd` has only `profile`, `planned_event`, `schedule` and `no_deliver` | confirmed | None. This directly supports the semantic-merge lesson. |
| L-250fe-12 | Locator moved from #4165 to #4164, with #4181 as corroboration | `#4164` toolResult, 2026-12-08T07:59:02.368Z, chunk-0027, quote `Duration::from_millis(120)`; the test code has 120 ms work and a 150 ms wait | confirmed | None. #4181 is the assistant's Chinese summary and is correctly labeled as corroboration, not the primary E1 source. |
| L-250fe-23 | Locator moved from #3369 to #3434 | `#3434` toolResult `mcp_agentmemory_memory_save`, 2026-12-08T06:30:03.631Z, chunk-0022, quote `永远看不见自己的发布`; the same block describes the recompute publish path and the `<key>.json` reader mismatch | confirmed | The quote is a memory-save summary. The primary finding is the gate verdict `#3063` F2, which the report records in `review_disposition`. This is acceptable because the review offered #3434 as the exact quote. |
| L-250fe-31 | Locator moved from #5093 to #5088 | `#5088` toolResult, 2026-12-08T12:53:00.613Z, chunk-0033, quote `open boxes`; the list contains V31-10 and FV-2 | confirmed | None. #5093 is the final assistant summary. |

All 8 sampled locators match `message_index`, `role` and `timestamp`. The full independent audit parsed all 55 lessons (24 in `01a24b91`, 31 in `01a250fe`): every quote was found at its stated message and timestamp, and `flags=0` for both reports.

## 3. A_ALWAYS audit

| Report | A_ALWAYS | Pass | Fail | Evidence |
| --- | ---: | ---: | ---: | --- |
| `01a24b91` | 7 | 7 | 0 | All `E1_DIRECT`; roles: toolResult (#704, #823), user (#740 three times, #2843), custom (#1043) |
| `01a250fe` | 8 | 8 | 0 | All `E1_DIRECT`; roles: custom (#2033), toolResult (#2773, #3671, #3495, #4070, #3753, #3890, #5088) |
| Total | 15 | 15 | 0 | No assistant-only A_ALWAYS source remains |

The E.2 index agrees with E.1 on every strength value: 0 mismatches in both reports.

## 4. Matrix row repairs

| Item | Change checked | Locator / command | Verdict | Correction |
| --- | --- | --- | --- | --- |
| N49 | Source changed to the installed `/search` handler and `<agentDir>/sessions`; B §3 removed from the transcript-search evidence; scope adds the Desktop `omo-sessions` and memory-repo exclusions | `grep` of the installed `plugin/extensions/omo-memory-commands.js`: `registerCommand("search",...)`, `sessionsDir?.()` fallback to `agentDir/sessions`, `Fd(new Vd({sessionsDir:a}),...)`, empty result `No matches for "<query>".`; B §3 only supports the CLI/eval search gap | confirmed | None. |
| N14 | Verification changed from a desktop `both` PASS to 5.1.84 source-verified only, with V20 labeled standalone 5.1.58 | `omo-task.js` contains all 7 agent names and all 10 category names; the live 5.1.84 task schema lists the same 7 agents and 10 categories; `~/.local/bin/omo doctor` lists 10 usable categories and 7 agents; `"$OMO_BIN" doctor` lists none | confirmed | None. |
| N52 | Row split by output: standalone V20, desktop V41, `/doctor` handler V26 | Re-ran `~/.local/bin/omo doctor`: exit 0, `PASS task categories: all 10 usable`, 7 agent names in the OpenCode-edition INFO line, `INFO memory identities: 130 durable, 33 transient`. Re-ran `"$OMO_BIN" doctor`: exit 0, PASS plugin manifest, extension, LSP, agent-toolkit SDK, senpi CLI, brand, senpi version and desktop engine; no category, agent or memory-identity lines | confirmed | None. |
| N46 | Runtime split into 5.1.58 `--session <file>` only and 5.1.84 `--session <path\|id>`, `--continue`, `--resume`, `--session-dir` | `~/.local/bin/omo --help` lists only `--session <file>`; B §5.1 lines 306 and 308 record the 5.1.84 help with all four flags and the 5.1.58 limitation | needs-fix | The core split is correct, but the verification cell says the three 5.1.84-only flags are `UNVERIFIED_FOR_DESKTOP` "on 5.1.58". That is reversed: the matrix defines `UNVERIFIED_FOR_DESKTOP` for findings proven only against 5.1.58, while these flags are 5.1.84 help. Replace with "not documented on 5.1.58" or a correctly named `UNVERIFIED_ON_5.1.58` tag. The same sentence in `research/MATRIX-REVIEW-RESOLUTION.md` F08 needs the same correction. |
| N11 | Syntax split by runtime, with the 5.1.58-only default-value forms tagged | V42 Python count: 5.1.84 `{'${1:-': 0, '${@:-': 0, '$ARGUMENTS': 10}` with `atN_regex True`; 5.1.58 `{'${1:-': 7, '${@:-': 2, '$ARGUMENTS': 10}` with `atN_regex True` | confirmed | None. `UNVERIFIED_FOR_DESKTOP` is correctly applied to the 5.1.58/docs-only default-value syntax. |
| N53 / V15 | Commands now change directory; V15 counts attributed to `<livescreen-v3>`; V30 uses `<omo-bundle>` | `codegraph --version` = `1.0.1`; `(cd <livescreen-v3> && codegraph status)` = 113 files, 5,219 nodes, 25,423 edges, 22.23 MB, `Index is up to date`; `(cd <omo-bundle> && codegraph status)` = `Not initialized`, exit 0 | confirmed | None for correctness. See the path-hygiene note in section 6. |
| N27 | Row now points at U34 and keeps the exact-layout tag; U34 registers the end-to-end compaction and re-injection gap | Matrix row and U34 read directly; 5.1.84 binary contains `firstKeptEntryId` (141 occurrences), `compaction` (1,586), `summary` (1,235), `PostCompact` (115) and `re-inject` (3) | confirmed | None. The end-to-end run remains correctly labeled UNVERIFIED. |
| U14 | Title and text narrowed to "persisted task status may be stale; liveness is not proven" | B note §11 item 10 says the old task file may retain `status: running` and must not be used to judge liveness; it does not claim a confirmed running-after-death observation | confirmed | None. The narrower wording matches the source. |

Matrix count: 8 sampled, 7 `confirmed`, 1 `needs-fix`, 0 `unverified`.

## 5. Diff damage check

| Check | Result |
| --- | --- |
| `63cd910` file scope | 3 files: the two session reports and the new resolution. 251 insertions, 90 deletions. No other file changed. |
| `01a24b91` lesson fields | 24 lessons before and after; 11 changed. Field-level compare found 0 unexpected changes. Only `evidence.message_index`, `evidence.timestamp`, `evidence.quote`, `evidence.strength`, `review_disposition` and `corroborating_locator` changed. |
| `01a250fe` lesson fields | 31 lessons before and after; 17 changed. Field-level compare found 0 unexpected changes. The same allowed fields changed. |
| E.2 index tables | Only the locator and strength columns changed. Titles, classes, scopes, carriers and limits are unchanged. |
| `e1eb9f6` file scope | 2 files: the matrix and the new matrix resolution. 146 insertions, 43 deletions. No other file changed. |
| Matrix N rows | 63 before and after; no row removed or added. Only N11, N14, N27, N46, N49, N52 and N53 changed, all targeted by the review. |
| Matrix U rows | 33 before, 36 after. U13 was removed from §9 and moved to §10 with an explanation; U34, U35, U36 and U37 were added. U01, U05, U09, U10, U14 and U27 changed as targeted. No unrelated U row changed. |
| Matrix V rows | 40 before, 42 after. V41 and V42 were added. V15, V17, V18, V20, V24, V27, V28, V30, V34, V35 and V36 changed as targeted. No unrelated V row changed. |
| Summary counts | Independently counted 63 capability rows, 25 PASS rows, 36 UNVERIFIED rows and 42 appendix rows; these match the revised summary and the revision note. |
| Section rewriting | No section was removed or replaced. The diffs are localized to lesson records, index rows, matrix rows, the summary, §7 and §8 boundary text, §9/§10 register text, §11 source map and appendix rows. |

## 6. Deferred items, hygiene and residuals

| Item | Change checked | Locator / command | Verdict | Correction |
| --- | --- | --- | --- | --- |
| Deferred optional item | `SESSION-REVIEW-RESOLUTION-2.md` keeps the optional `content_type`/block-header enrichment in a `Deferred` section and repeats it in the notes | Resolution lines 5, 67-71 and 132; `grep 'content_type'` finds no such field in either report | confirmed | The deferred item was not silently promoted. Minor accuracy note: the resolution says the audit output records "role and block type", but the shown output records `roles=` only. The block type is not recorded. |
| Em dash and en dash | Counted U+2014 and U+2013 in all five reviewed files | `python3` count: 0 and 0 in each file | confirmed | None. |
| Secrets | Scanned added lines for `sk-`, GitHub tokens, AWS keys, private keys, `Bearer` values, password/secret/cookie assignments | 0 matches | confirmed | None. |
| Raw paths | Scanned added lines for `/Users/`, `/home/`, `/Applications/`, `/tmp/` and Windows drive paths | 5 added `/Users/...` occurrences: V15 and V30 key output, and matrix resolution lines 39, 76 and 77. The `/tmp` paths are scratch audit commands. | needs-fix | No credentials are exposed. If the matrix and resolution are intended to be portable, replace the absolute project roots with `<livescreen-v3>` and `<omo-bundle>`. If they are internal-only, record that decision. This is a hygiene fix, not a factual error. |
| B.6 residual | The B.6 narrative still writes the old escaped quote `unverified\":8` | `01a24b91.md` line 132; the corrected E.1 record at line 607 uses `"unverified":8` | needs-fix | Change line 132 to `"unverified":8` for consistency. The lesson record itself is correct. |
| V17 snapshot wording | V17 says "Pre-matrix snapshot" but also says "current HEAD is c0e169e" | Matrix line 168; current HEAD is now 9285d0f | confirmed | The row is labeled as a snapshot, so this is not a factual error. For clarity, change "current HEAD" to "HEAD at repair time". |
| V18 and V34 drift | V18 says 70 and 71 task files; V34 says 3,027 and 3,031 messages | Re-ran the exact V18 count: 77. Re-ran the exact V34 query: 39 threads, 3,047 messages, 29 sessions | confirmed | Both rows are explicitly labeled snapshots and the store grows. No correction required. |

## 7. Final verdict

**`CHANGES-REQUIRED`**

All 28 lesson repairs are real: every sampled quote and locator matches the normalized source, every lesson field outside the allowed locator/strength fields is unchanged, and all 15 A_ALWAYS records are E1 non-assistant. The matrix repairs are also substantively correct: 7 of the 8 sampled rows are confirmed, and the row-level diff contains no unrelated changes. The blocking defect is the reversed version tag in N46, which contradicts the matrix's own runtime-boundary rule.

### Minimum fix list

1. **N46 version tag (blocking).** In `research/OMO-NATIVE-CAPABILITY-MATRIX.md` line 117 and `research/MATRIX-REVIEW-RESOLUTION.md` F08 line 34, the three 5.1.84-only flags are called `UNVERIFIED_FOR_DESKTOP` "on 5.1.58". Replace that phrase with "not documented on 5.1.58" or a correctly named `UNVERIFIED_ON_5.1.58` tag. The flags are 5.1.84 help, so the 5.1.58-only tag does not apply.
2. **B.6 quote consistency (non-blocking).** In `evidence/sessions/01a24b91.md` line 132, change `unverified\":8` to `"unverified":8` so the narrative matches the corrected E.1 record.
3. **Path hygiene (non-blocking).** If the matrix and resolution are meant to be portable, replace the absolute `/Users/...` project roots in V15, V30 and the matrix resolution table with the existing placeholders. No secret is involved.

## 8. Limits

- The desktop `$OMO_BIN --help` probe was not re-run because the prior review recorded that it can be killed by the host; the 5.1.84 help facts come from B §5.1 as the matrix states. The 5.1.58 help was re-run.
- The `/search` handler was read and its corpus path was confirmed, but no live `/search` query was executed. The exact corpus coverage remains UNVERIFIED, as the matrix says.
- The 5.1.84 re-injection code was confirmed at the string level (`firstKeptEntryId`, `PostCompact`, `re-inject`); a real compaction with a plan, Boulder, ledger and Goal was not run. U34 remains the correct label.
- The `codegraph status` run in `livescreen-v3` was read-only. No file in that checkout was modified.
- Counts for the task store and SQLite projection are snapshots and continued to drift during this verification: 77 task files and 3,047 projected messages at the last read.
