# Focused design review resolution at 58d6493

Status: same-reviewer focused re-review, 2026-12-09. This is not a new full audit.
Target: `58d6493` (`docs: fix unresolved review link`), branch `feat/omo-bundle-v0.1.0`.
Prior review: `evidence/DESIGN-REVIEW.md`, commit `d2c99cc`, target `5d10b68`.
Only this file was written. No content file was modified.

## 1. Scope and method

Read the prior review findings against the named fix commits and the current tree:

- B1 carriers: `9d71fe8`, `ae293bc`, `70dc5b2`.
- B2 baseline duplication: `f33cab1`.
- B3 manifest: `0d3e3a8`, with `tests/smoke/RESULTS.md`.
- S1 status docs: `dcc696f`, `bed6809`, `059c276`, `58d6493`.
- S2 verdict enum and S3 wave ledger: `68852d3`.
- S4 install safety and N2 install completeness: `64e5532`.
- S5 load cost: re-measured from the current six `SKILL.md` files and references.
- S6 registry counts: `00d7706`.
- N1 to N7: `dcb671b`, `749b52e`, `30ab0a2`, `450aeb9`, and the current acceptance and native-load evidence.

Machine checks run in this pass:

- `check-tokens`: PASS, `AGENTS.md` 1483 estimate, budget 1000 to 2000.
- `check-links`: 87 Markdown files, 0 broken.
- `check-secrets`: 107 text files, 0 findings.
- `check-duplicates`: 6 skills, 4 rules, 0 identifier duplicates.
- `check-json`: 1 of 1 JSON files parsed.
- `check-jsonc`: 1 of 1 JSONC files parsed.
- `check-structure`: 2 pass, 0 warn, 0 error; 9 install files in the fixture, 41 in the final manifest.
- Manifest: 106 inventoried files, 41 install entries, `content_complete: true`, no missing planned files or directories, only optional `hooks/hooks.json` absent.
- Manifest SHA256: 147 checked, 2 stale (`README.md`, `CHANGELOG.md`), both documentation files.
- Registry parse: 79 records, 79 unique IDs, 12 A, 24 B, 19 C, 15 D, 3 E, 5 F, 1 G; 73 active, 1 deferred, 5 obsolete.
- 8-word shingle comparison: 0 shared shingles between the six bundle `SKILL.md` files and the installed native or Matt skills.

Not re-run in this pass: the full smoke fixture, the native loader, the 17-point acceptance matrix, the blind scenario protocol, hook runtime, memory projection, and real platform acceptance.

## 2. Status table

| Finding | Status | Evidence | Residual risk |
| --- | --- | --- | --- |
| B1 carrier consistency | fixed | The 24 previously over-claimed entries now resolve to actual carriers: 15 `memory` with exact note file and line, 3 `rules` (QUAL-008, QUAL-009, QUAL-010), 3 `hook` with fallback (GIT-007, parallel-implementation shared-cache triage, memory platform note), and 7 named `skill` entries. The registry summary now shows `AGENTS 6`, `rules 3`, `skill 7`, `memory 30`, `agreement 15`, `hook 3`, `none 9`. The nine `none` entries carry the explicit note "No shipped carrier; registry-only evidence; deferred to v0.2.0 with this entry as the source." That is an honest close for v0.1.0: the false enforcement claims are gone and the gap is counted, not hidden. | The registry header at `evidence/LESSON-REGISTRY.md:5` still says every active lesson has a native carrier, but the summary lists 9 `none`. `L-EVIDENCE-INTEGRITY-01` is A_ALWAYS at `evidence/LESSON-REGISTRY.md:272-273` and is marked `none`, but the rule is in the shipped skill reference `skills/engineering-delivery/references/scale-and-evidence.md:80,95-96`; its carrier should be `skill`. The other 8 `none` have no shipped carrier and are accepted v0.2.0 gaps. |
| B2 team-baseline duplication | fixed | `f33cab1` replaced the six duplicated entries with baseline references. PREF-001 points to baseline language, PREF-005 to approval classes, PREF-008 to evidence honesty, PREF-010 to scope honesty; QUAL-006 points to implementer-not-reviewer; GIT-001 points to destructive-command approval. `rules/README.md:13` and `preferences/README.md:13` mark the layer `provisional` pending Owner exact-text approval. | No duplicate remains. The layer is provisional until N7 approval, so it cannot self-approve as active. |
| B3 manifest accuracy | fixed | `0d3e3a8` regenerated the manifest to 106 files and 41 install entries with `content_complete: true`. `check-structure` is 2 pass, 0 warn, 0 error. `tests/smoke/RESULTS.md` records `SMOKE PASSED` and `ROUNDTRIP PASSED`, with 41 planned creates, 41 applied writes and 41 removed on uninstall. | Two documentation hashes are stale at `58d6493`: `README.md` and `CHANGELOG.md` were changed after `0d3e3a8`. They are not install entries. This resolution file will be a new 107th inventory entry after commit. Rerun `node tools/build-manifest.mjs` after the final documentation commit; the install contract itself is correct. |
| S1 status documentation | fixed | `dcc696f`, `bed6809`, `059c276` and `58d6493` updated the README, CHANGELOG, matrix N55, scenario README, smoke results and acceptance assets. N55 now says "built; runtime behavior not exercised in the source sessions." The README top says the content is complete and the 41-entry install passed. | `README.md:308` still says "the design review remains `CHANGES-REQUIRED`." That line predates this resolution and must be changed to the new verdict in the next documentation pass. It is a stale status line, not a content defect. |
| S2 verdict enum | fixed | `68852d3` defines one canonical set: `APPROVE`, `REJECT`, `INCONCLUSIVE`; `PENDING` is a review status, not a verdict. `skills/review-repair-acceptance/SKILL.md:53-76` contains the only legacy mapping table. `skills/engineering-delivery/references/handoff-and-acceptance.md:30`, `skills/parallel-implementation/references/ledger-and-integration.md:27` and `workflows/review-repair-loop.md:104` now use the canonical tokens. | No residual. |
| S3 wave ledger | fixed | `68852d3` renamed the manual file to `wave-evidence.jsonl` in `skills/parallel-implementation/SKILL.md:56` and `references/ledger-and-integration.md:7`. The skill says it is not a second task ledger and does not copy the native schema. The native `.omo/ulw-execute/ledger.jsonl` remains the task ledger under ULW. | No residual. |
| S4 install safety | fixed | `64e5532` updates `install/README.md:142-146`: the memory seed is the only file class written inside a memory repository, it is a new reference copy under `notes/omo-bundle/`, and it never overwrites, imports or commits existing memory. The "never touches" bullet list no longer includes the live memory repository. | `README.md:20` still says the installer works "without touching ... live memory repository." That summary is false for `--with-memory-seed`; change it to "without changing model configuration; the optional seed is a reference copy under notes/omo-bundle and is not imported or committed." |
| S5 load cost | deferred | Current sizes: `engineering-delivery` 2974, `engineering-retrospective` 4857, `native-platform-validation` 3446, `parallel-implementation` 3914, `release-and-recovery` 3891, `review-repair-acceptance` 4435 estimated tokens. References total 22,234; all six with references total 45,751. Text overlap is 0 shared 8-word shingles. | Accepted deferred hardening for v0.1.0, not a blocker. Residual risk: loading one skill plus its references costs about 4,000 to 6,000 tokens, and a COMPLEX task that loads review plus parallel can exceed 8,000. The procedural overlap with native review, ledger, session and cleanup skills can drift. The `check-tokens` gate measures only `AGENTS.md`, not skill load. |
| S6 registry counts | deferred | `00d7706` fixed the counts: `evidence/CONFLICT-RESOLUTION.md:22-23` now says 79 canonical and 73 active, and `:233` says active 73, deferred 1, obsolete 5. The acceptance report at `00d7706` records 79/79, A12/B24/C19/D15/E3/F5/G1, 0 role mismatches. | The verification command at `evidence/CONFLICT-RESOLUTION.md:231` is still `ruby /tmp/validate_registry.rb` and `ruby /tmp/validate_registry_full.rb`; neither is in the repository. The counts are correct, but a reader cannot reproduce them from the tree. Commit a validator under `tools/` and add it to the smoke suite. |
| N1 scenario re-check | fixed | `dcb671b` added QUAL-007 (sent, failed, unknown, reconciliation and retry budget), ENG-007 (compaction recovery from plan, Boulder, ledger, todo and git) and the parallel shared-cache triage. The acceptance report at `00d7706` replayed 02, 03 and 06 at 6/6 each. `tests/scenarios/README.md` records the content conformance result. | The blind fresh-context gate remains `UNVERIFIED`; the QA and judge were not independent and the host global context was present. Keep the content result separate from the blind gate. |
| N2 install completeness | fixed | `64e5532` adds `preferences/` and `workflows/` to the install plan. The final manifest has 41 install entries: project targets `.omo/preferences/*.md`, `.omo/workflows/*.md`, and global targets under `~/.omo/agent/`. The round-trip test installs and removes all 41. | `AGENTS.md:5` and `:75` still name `skills/`, `workflows/`, `rules/` and `preferences/` without the installed `.omo/` roots or the bundle-root alternative. Clarify the path wording so an installed project can find them. |
| N3 smoke evidence | fixed | `dcc696f` added `tests/smoke/check-jsonc.mjs`; it passes on `config/omo.snippet.jsonc`. The latest checks table in `tests/smoke/RESULTS.md` now includes `check-tokens` (1483), `check-duplicates` (6 skills, 4 rules, 0), and `check-jsonc` (1/1). | `check-duplicates.mjs` still checks identifiers only, not content duplication. The 0 result does not prove the six skills do not duplicate native procedures. Keep the manual duplication matrix. |
| N4 acceptance assets | deferred | `tests/acceptance/README.md` defines the 17-point matrix as `evidence/ACCEPTANCE-REPORT.md` and explicitly says the standalone-versus-desktop cross-runtime probe is not shipped in v0.1.0 and remains post-v0.1.0. The 17-point report exists at `00d7706`. | `README.md:246` still lists the cross-runtime probe under "What is new" without the post-v0.1.0 label. Clarify it as planned, not shipped. The 17-point matrix has not been re-run at the current SHA. |
| N5 native-load count | fixed | `dcc696f` corrected the native-load text. `tests/smoke/native-load-evidence.md:434` now says four skills existed at the start and the other two are PENDING, not failed; `:59` records the final-manifest skill check as PENDING. | The two added skills (`release-and-recovery`, `engineering-retrospective`) still have no native load evidence. They are PENDING, not failed. |
| N6 memory import | deferred | `749b52e` and `30ab0a2` fix the seed import. `memory/memory-seed/README.md:10` records isolated import PASS and projection UNVERIFIED; import commits `b774081` and `da058d3` contain the six files with a clean worktree. Evidence: `evidence/MEMORY-SEED-IMPORT.md`. | Projection and recall are UNVERIFIED, the seed is not Owner-approved, and it is not imported into the live identity. Keep it `pending review`. |
| N7 owner approval | deferred | `f33cab1` marks `rules/README.md:13` and `preferences/README.md:13` `provisional` pending Owner exact-text approval. The update procedure records the approval in the commit message or a decision note and forbids self-approval. | No Owner exact-text approval is recorded. The layer is provisional; do not treat it as active until the approval lands. |

Status counts: 11 fixed, 5 deferred, 0 rejected.

## 3. Residual risks and v0.2.0 plan

### 3.1 Skill load cost (S5)

Accepted deferred hardening for v0.1.0. The skills are loaded on demand, not preloaded, and no body text was copied. The residual risk is load cost and drift, not correctness.

v0.2.0 trim plan:

1. Cut each `SKILL.md` to trigger, non-trigger, delegation table, acceptance, stop and degradation. Move field templates and long examples to one reference per skill.
2. Delegate cleanup to `git-workspace-hygiene-cleanup`, session reading to `coding-agent-sessions`, and the review and exact-SHA gates to `review-work` and `exact-sha-review-merge`.
3. Add a per-skill budget to `check-tokens`: warn above 3,000 estimated tokens, fail above 4,000. Add a total load report for the six skills and their references.
4. Re-run the 8-word overlap check and the six-skill behavior replay after the trim.

### 3.2 Registry residuals (B1, S6)

The nine `none` lessons are an honest v0.1.0 gap and are counted in the summary. Two exact corrections remain:

- `evidence/LESSON-REGISTRY.md:5` should say "a source locator and a resolved carrier, or an explicit v0.2.0 deferral" instead of claiming every active lesson has a native carrier.
- `L-EVIDENCE-INTEGRITY-01` at `evidence/LESSON-REGISTRY.md:272-273` should be `native_carrier: skill` with `carrier_note: skills/engineering-delivery/references/scale-and-evidence.md:80,95-96`, not `none`.
- The registry validator should be committed under `tools/` and recorded in `evidence/CONFLICT-RESOLUTION.md:231` in place of the `/tmp` paths.

### 3.3 Documentation residuals (B3, S1, S4, N2, N4)

- `README.md:20` should stop saying the installer works "without touching ... live memory repository."
- `README.md:246` should label the cross-runtime probe as post-v0.1.0, matching `tests/acceptance/README.md`.
- `README.md:308` should be updated from the old `CHANGES-REQUIRED` verdict to this resolution.
- `AGENTS.md:5,75` should name the installed `.omo/` roots or the bundle root for preferences and workflows.
- Rerun `node tools/build-manifest.mjs` after the final documentation commit so the `README.md` and `CHANGELOG.md` hashes match.

### 3.4 Explicitly open verification

- Final native load at the current SHA, including the 24 rule IDs.
- Blind fresh-context scenario gate with an independent judge and no host global context.
- 17-point acceptance re-run at the current SHA.
- Memory seed projection and recall.
- Hook runtime and trust.
- Real platform acceptance.

## 4. Verdict

**APPROVE**

No blocker remains from the prior review. The three blockers are fixed or honestly deferred: B1's false carrier claims are gone and the nine no-carrier lessons are explicitly deferred to v0.2.0; B2's duplicated baseline entries now reference `~/.agents/AGENTS.md` and the layer is provisional; B3's manifest inventory and install plan are complete, with only two documentation hashes pending a final regeneration. The residual items above are should-fix or deferred hardening, not v0.1.0 design blockers.
