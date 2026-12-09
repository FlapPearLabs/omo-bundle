---
description: Owner review list for proposed global agreements. Not active until the owner approves and adds each line.
scope: global
source_lessons: [L-REVIEW-SHA-01, L-GATES-FIXED-01, L-IRREVERSIBLE-SAFETY-01, L-CONTINUE-GOAL-01, L-STATUS-REPORT-01, L-NO-IDLE-01, L-PARALLEL-MEANING-01, L-LOCAL-RECORDS-01]
status: active
---

# Agreements proposal

Status: proposal only. Nothing here is active. The seed does not create or edit `system/agreements.md`, and automation does not add human-authored agreement lines. The owner approves the exact text and adds each line.

## Proposed lines

The display form is `[global] [user] [broken x0] <text>`. The 240-character limit applies to `<text>` after the display prefix. The engine stores `by: human` and renders it as `[human]` in this build.

| # | Proposed line | Source lesson |
| --- | --- | --- |
| 1 | `[global] [user] [broken x0] One PASS binds one clean committed SHA. After any new commit, ask the same reviewer for a delta review and bind the verdict to the new SHA.` | `L-REVIEW-SHA-01` |
| 2 | `[global] [user] [broken x0] Efficiency work may change scheduling, batching or review routing, not the named quality gates, TDD, required coverage, independent review or real acceptance. Name every gate touched.` | `L-GATES-FIXED-01` |
| 3 | `[global] [user] [broken x0] Before an irreversible cleanup, protect the accepted SHA, inventory refs and worktrees, verify a recovery bundle by cloning it, and delete only itemized paths the owner authorized.` | `L-IRREVERSIBLE-SAFETY-01` |
| 4 | `[global] [user] [broken x0] Absorb new constraints into the current plan and continue. Do not replan, reopen completed tickets, or redo a review bound to the current SHA.` | `L-CONTINUE-GOAL-01` |
| 5 | `[global] [user] [broken x0] Status reports are ticket-level: done, partial, in progress with commit counts, not started and blocked. Say merged is not accepted and name the missing evidence.` | `L-STATUS-REPORT-01` |
| 6 | `[global] [user] [broken x0] While a review runs, dispatch safe independent work. If no safe work exists, report the real capacity blocker with evidence instead of waiting silently.` | `L-NO-IDLE-01` |
| 7 | `[global] [user] [broken x0] Parallelism means tickets progressing with real artifacts, not agents running. Report the number of safe independent routes, not a headcount.` | `L-PARALLEL-MEANING-01` |
| 8 | `[global] [user] [broken x0] Check local records and reports before declaring data missing. If old reports are declared disposable, keep the business rules and formulas in tests instead of chasing numerical parity.` | `L-LOCAL-RECORDS-01` |

## Exact commands

Run one command per line in a live session bound to the target identity. The text after `add` is the `<text>` part, not the display prefix. Do not batch the commands into a script; each line is a human-authored agreement.

```text
/agreements add One PASS binds one clean committed SHA. After any new commit, ask the same reviewer for a delta review and bind the verdict to the new SHA.
```

```text
/agreements add Efficiency work may change scheduling, batching or review routing, not the named quality gates, TDD, required coverage, independent review or real acceptance. Name every gate touched.
```

```text
/agreements add Before an irreversible cleanup, protect the accepted SHA, inventory refs and worktrees, verify a recovery bundle by cloning it, and delete only itemized paths the owner authorized.
```

```text
/agreements add Absorb new constraints into the current plan and continue. Do not replan, reopen completed tickets, or redo a review bound to the current SHA.
```

```text
/agreements add Status reports are ticket-level: done, partial, in progress with commit counts, not started and blocked. Say merged is not accepted and name the missing evidence.
```

```text
/agreements add While a review runs, dispatch safe independent work. If no safe work exists, report the real capacity blocker with evidence instead of waiting silently.
```

```text
/agreements add Parallelism means tickets progressing with real artifacts, not agents running. Report the number of safe independent routes, not a headcount.
```

```text
/agreements add Check local records and reports before declaring data missing. If old reports are declared disposable, keep the business rules and formulas in tests instead of chasing numerical parity.
```

## Reviewed edit

Preferred review: keep this proposal as the review copy. The owner marks each line approve or reject, and the approved text is applied with the exact `/agreements add` command above. Do not hand-author `system/agreements.md`; the engine owns the id, provenance comment, date and commit. If the owner explicitly requires a reviewed edit of the ledger, add one line in the native shape and then run `/agreements list` and `git diff` to verify it. Do not edit, reword or drop an existing human line.

## Owner approval checklist

- [ ] Each line is a long-term, global preference, not a project fact, a one-off model choice or a quota state.
- [ ] Each line has a direct owner message (`E1_DIRECT`) in `evidence/LESSON-REGISTRY.md`.
- [ ] Each line was checked against `~/.agents/AGENTS.md` and the bundle rules. A line that duplicates an existing rule is dropped, not reworded.
- [ ] No line contains a model name, provider name, project name, customer data, credential, cookie, token or absolute path.
- [ ] Each `<text>` is at most 240 characters, non-empty, and contains no HTML comment markers.
- [ ] `/agreements list` was checked for duplicates and for the current item count. Adding eight lines must keep the ledger at or below 64 items.
- [ ] The owner approved the exact text in the current session. The agent did not self-approve.
- [ ] One `/agreements add` command was run per approved line.
- [ ] `/agreements list` shows the new ids, scopes and `n: 0`, and the commit SHA was recorded.
- [ ] `/recompile` was run so the next prompt reflects the ledger.

## Caveats

- The text limit is 240 characters. The engine rejects a longer text before writing.
- The ledger cap is 64 items. New agent-authored items can evict older agent items, but human-authored items are immutable to automation. Check the current count first.
- A third break marks an agreement `needs-human`. The count is not reset. Only the owner can acknowledge or drop a `needs-human` item.
- Human-authored lines cannot be removed, reworded or restarted by automation. Do not script a bulk edit.
- The ledger is per identity. `memory.auto_identity` defaults to `path`, so linked worktrees can have separate ledgers. Confirm the identity root with `/memory` before adding.
- This proposal is not active until the owner approves it. A proposal line is not an agreement.

## Not proposed

- `L-REVIEW-INDEPENDENCE-01` and `L-OWNER-AUTH-01`: already hard rules in the team baseline.
- `L-MODEL-TABLE-01`: project-scoped, and model names and quota state are transient.
- `L-REVIEW-PROVENANCE-01`, `L-ARCHIVE-CLEANUP-01` and `L-REAL-PLATFORM-01`: project-scoped in the registry; the transferable parts stay in the notes.
- `L-PARTIAL-MERGE-01`: conditional and narrower than a standing agreement; keep it in the delivery and review notes.
- Language, secrets and evidence honesty: already owned by the team baseline.
