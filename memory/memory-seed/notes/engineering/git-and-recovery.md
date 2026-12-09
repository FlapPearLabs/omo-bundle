---
description: "Git and recovery: protect accepted history, gate merges and delete only itemized authorized paths."
scope: global
source_lessons: [L-IRREVERSIBLE-SAFETY-01, L-ARCHIVE-CLEANUP-01, L-MERGE-GATE-01, L-SCRIPTED-MERGE-01, L-REHEARSAL-01, L-PUSH-RECOVERY-01, L-HOOK-BYPASS-01, L-CURRENT-STATE-01, L-REVIEW-SHA-01, L-GATES-FIXED-01]
status: active
---

# Git and recovery

Baseline boundary: the team baseline already owns the approval boundary for destructive and irreversible actions. This note records the recovery sequence and merge gates that support an owner-authorized operation. It does not authorize anything by itself.

## Protect before cleanup

- Freeze new work. Create a protection tag at the accepted SHA and push it only with owner authorization. Record every ref, worktree and stash. Create recovery refs. Create a full bundle and clone it to verify the key SHAs and tags. Save uncommitted work. Delete only itemized, authorized paths with non-force commands. The red-line command list and the owner approval boundary stay in the team baseline and `rules/git-safety.md`; this lesson supplies the recovery sequence that must exist before any authorized delete (L-IRREVERSIBLE-SAFETY-01).
- An archive branch is evidence-only. Open it from the tested baseline, add only the evidence directory, and verify the parent, file list and absence of product changes. Do not merge the archive branch, delete existing branches or worktrees, move a release tag, or introduce a product code change during cleanup (L-ARCHIVE-CLEANUP-01).

## Gate every merge

- After every merge, run compile, format, the default suite and the fixture suite on the integration tree, and inspect per-target counts. A clean text merge is not semantic integration: exercise the product's own rendered argv or real entry path. Any red channel blocks the push (L-MERGE-GATE-01).
- A scripted merge must preserve both parent blocks, compile, run the affected tests and diff the result against both parents. The absence of conflict markers is not a successful merge. If a function tail is swallowed or an escape is doubled, restore and redo (L-SCRIPTED-MERGE-01).
- Merge multiple accepted tickets on a rehearsal branch first, in dependency order, and run the full compile there. Record the conflict recipe, then perform the real merge. Rehearsal is not the final gate (L-REHEARSAL-01).
- Efficiency work may change scheduling or batching, not the quality gates. Name every gate touched (L-GATES-FIXED-01).

## Recover without rewriting history

- If a push is blocked but the GitHub API is reachable, keep the local commit and rebuild blobs, trees and the commit through the API. Compare the tree SHA and the commit SHA separately. A matching tree does not mean a matching commit. Report a content-equivalent new commit with both SHAs and the byte difference, and never use the API to bypass branch protection or review gates (L-PUSH-RECOVERY-01).
- If a commit hook blocks work, read the hook and check the referenced files. If the check is orphaned, record it and disable or rename it explicitly. If it is real, satisfy it. Do not use a silent bypass (L-HOOK-BYPASS-01).
- Before continuing or diagnosing, prove the binary hash, source SHA, config, git status, worktrees and running services. Compare the handoff's clean or complete claims with live read-only state and record the differences (L-CURRENT-STATE-01).
- One `APPROVE` binds one clean committed SHA. Any new commit invalidates the earlier verdict and needs a delta review bound to the new SHA (L-REVIEW-SHA-01).
