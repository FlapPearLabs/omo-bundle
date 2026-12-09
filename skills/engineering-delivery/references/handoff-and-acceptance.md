# Handoff and acceptance reference

This file supports `engineering-delivery`. It holds the per-ticket packet, the repair loop, the status labels and the handoff template.

## 1. Acceptance packet per ticket

Prepare one packet per ticket or candidate. Keep it small; the reviewer can read the diff for detail.

- Ticket id and one-sentence outcome.
- Spec or issue link and the exact acceptance criteria.
- Base SHA and head SHA.
- Changed files, with the owned-file list beside them.
- Red command and failure output.
- Green command and pass output.
- Affected regression command and result.
- Review target: the exact full SHA.
- Known risks, open findings and `UNVERIFIED` items.
- The review questions the reviewer must answer.

Do not send the whole repository history or a full plan. Send the packet plus the paths.

## 2. Review request

Ask for a verdict on the exact SHA, not on the branch name. The request states:

- What the change is supposed to do.
- Which files the reviewer must treat as in scope.
- Which commands were run by the implementer and which were not.
- The three highest-risk questions.
- The required verdict format: `APPROVE`, `REJECT` or `INCONCLUSIVE`, with the full SHA and one line per finding. Use the canonical mapping table in `review-repair-acceptance` for native and legacy labels.

The reviewer must be someone other than the implementer. A reviewer that cannot run a required command may still review statically, but the packet must say which checks remain unexecuted. A quota-blocked or stalled reviewer is `PENDING`, never `APPROVE`.

## 3. Repair loop

1. Classify the finding as blocking, deferred hardening or optional. Only blocking findings gate the current delivery.
2. Write the failing test first. Run it and keep the failure output.
3. Fix the smallest cause. Do not rewrite the surrounding code or widen the ticket.
4. Run the failing test again, then the affected regression.
5. Record the new SHA, the red output, the green output and the finding that closed.
6. Request a focused re-review of the delta on the new SHA. Do not carry the old `APPROVE` forward.
7. If the same failure signature repeats twice, stop and report the exact signature. Do not force a third round.

For a security or invariant guard, every repair needs a fresh review of the new SHA. A prior `APPROVE` on the old guard is not evidence for the new one.

## 4. Status labels

| Label | Meaning |
| --- | --- |
| `APPROVE` | The named check ran on the named SHA and met its acceptance criteria; no blocking finding remains |
| `REJECT` | A blocking finding remains |
| `INCONCLUSIVE` | The review did not reach a decision, or required evidence is missing; it cannot close the ticket |
| `UNVERIFIED` | The check did not run, the environment was unavailable or the evidence does not cover the claim |
| `PENDING` | A required reviewer, approval or external result has not returned (status, not a verdict) |
| `BLOCKED` | A named dependency, decision or environment prevents progress |
| `HARDENING_DEFERRED` | A real but non-blocking finding, recorded with impact and a fix direction, never marked fixed |
| `SKILL_UNAVAILABLE` | A named skill could not be loaded; the fallback path is recorded |

Never use `APPROVE` for a check that did not run. Never use `DONE` for a ticket with only a partial slice. Never use `FIXED` for a deferred finding.

## 5. Handoff template

```markdown
# Handoff: <ticket or task>

- Repository and worktree: <path>
- Branch: <branch>
- Base SHA: <sha>
- Head SHA: <sha>
- Reviewed SHA: <sha or "not reviewed">
- Integration SHA: <sha or "not merged">

## What changed
- <file>: <one line>

## Verified
- <command>: exit <code>, <key output>, SHA <sha>
- <command>: exit <code>, <key output>, SHA <sha>

## Not verified
- <item>: <why it did not run>; unlock: <condition>

## Open findings
- <finding>: <blocking or deferred>; owner: <name>; next: <action>

## Next command
<one copy-pasteable command, if any>
```

Use the `handoff` skill's compression path (`software-engineering/handoff`). Do not use `productivity/handoff` unless resuming the same session is the intent. State the exact SHA, the commands already run, the open items and the next command. Do not claim a check that was not run.

## 6. Delivery closeout

Before reporting completion, answer these in order:

1. What is the delivered artifact and its SHA?
2. Which acceptance checks ran on that SHA, with what output?
3. Which checks did not run, and why?
4. Which findings are deferred, and what is their impact?
5. Which approval is still needed, if any?
6. Is the milestone complete, or did the work drift into a new phase?

If any answer is missing, the status is `UNVERIFIED` or `BLOCKED`, not complete.

## 7. Degradation

| Missing piece | Fallback | Label |
| --- | --- | --- |
| `to-spec` | Fill the spec fields from `scale-and-evidence.md` in the issue tracker | `SKILL_UNAVAILABLE` |
| `to-tickets` | Write the ticket table with edges and acceptance checks from the same template | `SKILL_UNAVAILABLE` |
| `ulw-plan` | Written plan plus the dependency table; ask `plan-reviewer` to review it if available | `SKILL_UNAVAILABLE` |
| `ulw-execute` | `task` plus `parallel-implementation` with its wave evidence record | `SKILL_UNAVAILABLE` |
| Independent reviewer | Local review recorded as `INCONCLUSIVE`; queue external re-review with the SHA and risks | `PENDING` |
| Real platform | Local evidence plus the exact next step; keep the platform claim separate | `UNVERIFIED` |
| Evidence archive | Scratch copies with hashes and paths; record the archive step as not run | `UNVERIFIED` |

The fallback is a procedure, not a copy of the missing skill. Record what was lost and what remains unproven.
