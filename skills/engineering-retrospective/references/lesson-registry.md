# Lesson registry reference

This file supports `engineering-retrospective`. It holds the coverage table, the lesson record schema, the evidence-strength rules, the A-G classes, the dedupe and conflict rules, and the proposal, approval and version templates. The native command boundary is in [native-memory-commands.md](native-memory-commands.md).

Placeholders: `<registry>`, `<session-id>`, `<message-index>`, `<quote>`, `<target>`, `<approval-reference>`.

## 1. Coverage table

One row per selected session, before any extraction:

```markdown
| Session | Source path | Bytes | SHA256 before | SHA256 after | Messages | Read status | Missing reason |
| --- | --- | --- | --- | --- | --- | --- | --- |
| <session-id> | <path> | <bytes> | <hash> | <hash> | <count> | full, skim or unread | <reason or empty> |
```

Rules:

- The before and after hashes must be equal. A changed hash means the read was not read-only or the file moved; stop and re-read.
- A session that is not in the native list still gets a row. Use `coding-agent-sessions` or the raw `thread-<id>-*.jsonl` file.
- "Skim" is not "full". A lesson taken from a skim must say so, and a COMPLEX batch must read the full transcript for every cited locator.
- A row with no readable source is `UNVERIFIED`, not omitted. The coverage count and the row count must match.

## 2. Lesson record schema

```yaml
- id: <registry-id>
  title: <one line>
  class: A_ALWAYS | B_CONDITIONAL | C_PREFERENCE | D_LESSON | E_PROJECT_ONLY | F_OBSOLETE | G_UNVERIFIED
  scope: global | project | tool | model | transient
  trigger: <when the rule applies>
  rule_or_guidance: <one or two actionable sentences>
  aliases: [<existing-id>, <existing-id>]
  evidence:
    - session: <session-id or source file>
      message_index: <number or section>
      timestamp: <ISO date or instant>
      role: user | toolResult | custom | assistant | file
      quote: <at most 30 characters>
      strength: E1_DIRECT | E2_REPEATED | E3_INFERRED
  counter_evidence: <opposite evidence or "none found">
  native_carrier: AGENTS | rules | skill | memory | agreement | hook
  carrier_note: <only when the carrier is unverified or project-scoped>
  review_disposition: confirmed | corrected | downgraded | dropped
  review_note: <round and resolution detail>
  status: active | deferred | obsolete
```

Rules:

- The ID is stable and unique. Reuse an existing ID when the claim is the same. Do not renumber existing IDs and do not reuse an old ID for a different claim.
- The quote is short enough to verify in the source. Put the full sentence in the report, not in the registry.
- One evidence entry is the primary locator. Additional entries are corroboration, not a substitute for the primary source.
- The `native_carrier` is the one place the rule should live. If the item needs two carriers, split it into two items with a link.
- `carrier_note` records a known limit, for example a hook carrier whose runtime execution is unverified, so the rule also stays in a text carrier until the hook is exercised.

## 3. Evidence strength

| Strength | Meaning | Can carry |
| --- | --- | --- |
| `E1_DIRECT` | A direct non-assistant source: owner message, tool result, reviewer verdict, custom wake or a file the owner wrote | A_ALWAYS and C_PREFERENCE |
| `E2_REPEATED` | The same claim appears in at least two independent places, or a pattern is corroborated by a second source | B_CONDITIONAL and D_LESSON |
| `E3_INFERRED` | Agent inference from context, with no direct source | D_LESSON only, and only when labelled as inference |

Rules:

- An assistant summary is not `E1_DIRECT` for an `A_ALWAYS`, even when it is accurate. Use the tool result, the owner message or the reviewer verdict that the summary points to.
- A single successful run is `E1_DIRECT` for that run only. A claim about a stable parameter or a repeated behavior needs `E2_REPEATED` or a new run.
- A missing quote makes the lesson `UNVERIFIED`. Do not reconstruct the quote from memory.
- A source that is only a model or quota state is `E1_DIRECT` for that state and `transient`, not a durable rule.

## 4. Source types

Record the source type separately from the strength:

| Source type | Meaning | Typical destination |
| --- | --- | --- |
| Owner words | The owner stated a preference, constraint or decision | Agreement, preference or AGENTS rule |
| Owner correction | The owner corrected the agent's behavior | Agreement or rule, with the correction quote |
| Reviewer verdict | An independent reviewer found a defect or accepted a SHA | Skill gate or rule |
| Observed result | A command, test, run or platform output | Lesson or rule, with the command and output |
| Agent proposal | The agent suggested a rule; the owner did not approve it | Memory note only, never an owner preference |
| External document | A spec, standard or vendor document | Rule or reference, with the document version |

An agent proposal that the owner did not approve is not an owner preference. A project fact is not a global rule. A one-off model, quota or platform incident is transient unless the owner makes it a rule.

## 5. A-G classes

| Class | Meaning | Destination | Minimum evidence |
| --- | --- | --- | --- |
| A_ALWAYS | Must hold in every session | `AGENTS.md` or a hard rule | `E1_DIRECT`, non-assistant role |
| B_CONDITIONAL | Holds when a named condition is true | Rule or skill step | `E1_DIRECT` or `E2_REPEATED` |
| C_PREFERENCE | The owner's style, choice or constraint | Preferences or agreements | A verbatim owner quote or a repeated owner correction |
| D_LESSON | A reusable engineering lesson | Rule, skill or memory note | `E1_DIRECT` or `E2_REPEATED`, or `E3_INFERRED` when labelled |
| E_PROJECT_ONLY | True only for one project | Project memory or project rules | A project locator; never global |
| F_OBSOLETE | Was true, no longer applies | History only, not active config | The reason and the superseding item |
| G_UNVERIFIED | Evidence is missing or too weak | Open question, not a rule | The missing check and its unlock condition |

Rules:

- A project-only item never enters the global `AGENTS.md` or a global rule.
- An obsolete item is kept in history with the reason it is obsolete. It is not silently deleted.
- A `G_UNVERIFIED` item does not become a rule. It gets a closing probe or stays open.
- One item has one primary destination. If it needs two, split it into two items with a link.
- A higher class is not a promotion for emphasis. Class follows the evidence, not the importance.

## 6. Scope

| Scope | Meaning | Portability |
| --- | --- | --- |
| global | True for every project and every session | Portable |
| project | True for one repository or product | Stays in project memory or project rules |
| tool | True for one tool, runtime or platform | Carrier note names the tool and version |
| model | True for one model or provider route | Often transient; re-check before keeping |
| transient | A one-off state: quota, incident, temporary route | Not a long-term rule |

A tool or model item can still be a lesson. It is not a global rule. A transient item is recorded only if it explains a decision or prevents a repeat mistake, and it is dropped when the state changes.

## 7. Dedupe and conflict

```markdown
| New item | Existing item | Relationship | Action | Evidence kept | Canonical ID |
| --- | --- | --- | --- | --- | --- |
```

Rules:

- Exact duplicate: same claim, scope and trigger. Keep one canonical ID, cite both sources, keep the stronger evidence.
- Near duplicate: same cause, different wording. Merge the claims, keep the narrower scope and the stronger evidence.
- Conflict: opposite claims, incompatible scopes, or the same trigger with different rules. Do not merge. Write both claims, the evidence, the proposed ruling and the reason. If the conflict changes behavior, ask the owner.
- Alias handling: the alias points to the canonical ID. The canonical record lists the alias. Do not create a second active record for the alias.
- Do not renumber. A new ID is assigned only when the claim is genuinely new, and it is checked against the registry for a collision.
- A conflict that cannot be resolved from the source is `G_UNVERIFIED`, not a coin flip.

## 8. Update proposal

Write the proposal before any edit:

```markdown
| Item | Class | Scope | Target | Change | Evidence | Risk | Rollback | Decision |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| <registry-id> | <class> | <scope> | <file or memory block> | <one or two sentences> | <locator and strength> | <what could break> | <how to revert> | propose, reject or defer |
```

Rules:

- The target is the exact file, section or memory block. "AGENTS.md" is not exact; "the evidence section of AGENTS.md" is.
- The change is a proposal, not an applied diff. Do not edit before the approval record.
- The risk names the failure mode: over-broad rule, project fact leaking global, duplicated gate, or a rule that cannot be enforced.
- The rollback names the revert path: the previous file content, the commit SHA or the memory commit.
- Rejected and deferred items stay in the proposal with the reason. A rejected item is not silently dropped.
- If an item would change a frozen spec, a ticket or a protected contract, stop. That is a spec change, not a retrospective update.

## 9. Approval record

```markdown
## Approval

- Owner:
- Date:
- Owner words: "<exact words>"
- Approved items: <IDs>
- Rejected items: <IDs and reason>
- Deferred items: <IDs and condition>
- Approval reference: <message id, issue comment or signed note>
```

Rules:

- Approval of one item is not approval of the whole proposal.
- An approval that names a different revision of the proposal does not cover later edits. Re-confirm the delta.
- A rejection is final until new evidence arrives. Do not re-propose the same item without a new locator or a changed condition.
- A standing authorization from an earlier phase does not cover a new rule or a new memory write unless it names that class of change.

## 10. Version record

```markdown
## Version

- Date:
- Sessions: <IDs>
- Lessons: <IDs added, changed or retired>
- Files changed: <paths>
- Memory commit: <sha or not applicable>
- Commit: <sha or not applicable>
- Approver:
- Approval reference:
- Source hashes: <coverage table path and hash>
- UNVERIFIED: <items and unlock conditions>
```

Rules:

- The version record lists only approved files. An unrelated edit is not part of the retrospective.
- The source hashes are the coverage table hashes, not the transcript hashes. Keep both.
- A memory write records the memory commit; a repository write records the git commit. Do not claim one when only the other exists.
- If the native memory tool commits on write, record its commit subject and SHA. If it does not, record the repository state and mark the memory commit `not applicable`.

## 11. Storage and redaction

- Keep one canonical registry. Do not create a parallel registry in the same repository; a second file becomes a second source of truth.
- Put project-only lessons in the project memory or project rules, not in the portable registry.
- Put global rules in `AGENTS.md` or a rule file, not in a transcript extract.
- Put owner preferences in preferences or agreements, with the owner's words and the approval reference.
- Do not copy raw session text into the repository. The registry gets the lesson and the locator, not the transcript.
- Redact secrets, credentials, private data and absolute personal paths before any extract leaves the scratch directory.
- Run the repository's secret scanner on the changed files. A finding blocks the version record.

## 12. Minimal acceptance checklist

- The coverage row count equals the selected session count.
- Every coverage row has equal before and after hashes.
- Every lesson has all schema fields and a locator with a quote.
- Every `A_ALWAYS` has an `E1_DIRECT` non-assistant source.
- Every `C_PREFERENCE` has a verbatim owner quote or a repeated owner correction.
- Every alias points to one canonical ID, and every canonical ID is unique.
- Every conflict row has both claims, the evidence and a proposed ruling.
- Every proposal row has a target, change, evidence, risk and rollback.
- The approval record names the owner, the date and the approved items.
- The version record lists the approved files, source hashes and the commit or memory commit.
- The secret scan reports 0 findings.
