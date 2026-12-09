---
name: release-and-recovery
description: Use when a milestone is ready for a candidate package, tag, archive, external bundle or workspace cleanup, and every irreversible step needs a verified recovery path.
---

# Release and Recovery

This skill turns a frozen SHA into a protected, packageable and restorable release record. It also gates workspace cleanup behind a verified recovery package. It calls `git-master` for git state and ref operations, `verified-evidence-archive` for volatile evidence, and the native ULW state only when the project already uses ULW. It does not replace those skills or the project's release process.

The operating rule is simple: a tag protects a commit, a bundle protects refs, and neither protects uncommitted work, databases, credentials or runtime state. Every one of those needs its own copy and its own verification.

## When to use

- A milestone or release candidate is ready and needs a frozen SHA, a protection tag, a package and checksums.
- A tag, archive branch, recovery ref or external bundle is requested.
- A workspace cleanup will delete branches, worktrees, stashes, caches or other non-trivial state.
- A restore must be proven before a backup, host or workspace is retired.
- An existing release needs an immutability, coverage or restorability check.

## When not to use

- The work is still changing daily and no candidate or cleanup is requested.
- The request is a normal commit, branch or merge with no version or recovery decision. Use `git-master` directly.
- The request is a code review or a test run. Use `review-work`, `code-review` or `tdd`.
- The request is a one-line answer or a pure lookup with no artifact, tag or deletion.
- A destructive action has already started. Stop and escalate. This skill prepares and verifies the recovery package; it does not make a retroactive cleanup safe.

## Preconditions

- The owner's release scope, version label and whether this is a candidate or a final release.
- The accepted SHA, the integration branch, the remote policy and the push authorization, if any.
- The documented build command, toolchain versions and lockfile.
- An evidence root, an archive root outside the repository, and a bundle destination with enough free space.
- The cleanup authorization path and the owner who will approve the itemized deletion list.
- A scratch directory for the clone rehearsal and the receipts.
- If any field is missing, stop before creating a tag, package or deletion list. Do not fill it by guessing.

## Scale modes

| Mode | Choose when | What this skill adds | What it skips |
| --- | --- | --- | --- |
| LIGHT | One artifact, one accepted SHA, no deletion | Frozen SHA, candidate artifact, checksums, short release record | Recovery refs, external bundle, cleanup inventory |
| STANDARD | A named candidate plus evidence archive and a small cleanup | Protection tag, candidate package, evidence archive, external bundle with clone rehearsal, itemized cleanup | Multi-host restore and broad recovery-ref coverage |
| COMPLEX | Multiple artifacts or platforms, remote tags, long-lived branches, a full workspace cleanup | Protection tag, recovery refs, full bundle, second-host or second-path restore, itemized authorization, post-cleanup audit | Nothing the project risk tier requires |

Rules:

- A higher project risk tier always wins. The scale mode can raise work, never lower a gate.
- LIGHT may skip the bundle only when nothing is deleted and the candidate can be rebuilt from a protected commit.
- Any batch deletion, any unknown ref or any uncommitted work makes the task at least STANDARD.
- Do not call a candidate a production release. Label both the artifact and the record.

## Minimal steps

1. **Freeze the release input.** Use `git-master` in STATUS mode to record the full HEAD, branch, upstream, tags, `git status --short`, `git stash list` and `git worktree list --porcelain`. Confirm that the tree is clean and that the SHA is the accepted one. Record the version from the artifact's own output, not from the tag name alone. Stop if the tree is dirty or the SHA moved.
2. **Protect the version.** Use `git-master` to create an annotated protection tag at the accepted SHA, for example `accepted-<date>` or the project's release-tag pattern. Verify the tag object and its peeled commit. Create recovery refs for commits that would otherwise become unreachable: `refs/recovery/commit/<sha>` for commits and `refs/recovery/deleted-branch/<name>` for branches. Never move an existing release tag, and never reuse a tag name for a different commit. Push tags and recovery refs only with explicit authorization.
3. **Build the candidate from the frozen SHA.** Use `git-master` to create a clean detached worktree at that SHA. Run the documented production build, not a fixture transport and not a test-only entry point. Record the command, toolchain versions, lockfile hash, artifact name, size and the artifact's own version output. Use `verified-evidence-archive` when the build evidence is volatile.
4. **Hash and verify the package.** Compute the SHA256 of every artifact and write a `SHA256SUMS` file. Verify it through a different code path with `shasum -a 256 -c SHA256SUMS` (use `sha256sum -c` on Linux). Record the manifest hash, the artifact count and the verification output. A file that was not hashed is not packaged.
5. **Archive the evidence.** Use `verified-evidence-archive` to freeze raw logs, test output, review packets and screenshots into a hash-verified archive outside git. If evidence must live in git, use `git-master` to create a separate archive branch from the tested baseline, add only the evidence paths, and verify the parent SHA and the changed-file list. Do not merge the archive branch and do not move an existing tag.
6. **Create and verify the external bundle.** Use `git-master` to confirm every recovery ref exists. Create the bundle with `git bundle create <bundle> --all`, then record its size and SHA256. Run `git bundle list-heads <bundle>` and compare it with the receipt's coverage table. Run `git bundle verify <bundle>`. Then clone the bundle into a scratch directory and parse every recorded SHA and tag. A verify line alone is not coverage and is not a restore rehearsal.
7. **Write the recovery receipt before deleting anything.** Use `write` to create the receipt in `<scratch>`, then `read` it back and check every row. The receipt lists the accepted SHA, the protection tag and its peeled commit, every ref the bundle must cover, the bundle path, size and SHA256, the archive path, the clone rehearsal commands and results, and the itemized delete list with an authorization status. A missing coverage row makes the receipt incomplete. The template is in [references/candidate-and-bundle.md](references/candidate-and-bundle.md).
8. **Inventory the workspace read-only.** Use `git-master` STATUS and `git worktree list --porcelain`, `git branch -vv`, `git for-each-ref`, `git stash list` and `git status --short` per worktree. Classify every item as KEEP, MERGE, ARCHIVE, DELETE or BLOCKED. Check path ownership, active processes, uncommitted work, unpushed commits, protection status and whether the item is a generated cache. Do not delete in this step. The inventory format is in [references/cleanup-gate.md](references/cleanup-gate.md).
9. **Get explicit owner authorization on the itemized list.** Present the list with paths, refs, SHAs, sizes, reasons and the recovery coverage for each DELETE item, using `read` on the inventory and `ask_user_question` when the owner must choose a scope. Record the owner's exact words, date and scope with `write`. A blanket "clean up later" from an earlier phase is not authorization for a new batch. If one item is not covered, remove it from DELETE or create the missing recovery ref first.
10. **Delete serially with non-force commands.** Use `git worktree remove` without `--force` and `git branch -d`, never `-D`. Delete only the authorized paths and refs, one at a time, and stop at the first mismatch. Re-check for live child processes and dirty files before each removal. Never use force push, `reset --hard`, `clean -fdx` or `gc --prune=now`. The deletion procedure is in [references/cleanup-gate.md](references/cleanup-gate.md).
11. **Verify after deletion and keep the backup.** Re-run `git bundle verify` and one clone parse, compare the product code against the accepted SHA, and compare `git worktree list --porcelain` and `git for-each-ref` with the receipt's after state. Write the before and after states, every command and its output, and every deviation. Keep the bundle and archive until the owner accepts the release. A clean cleanup is not permission to delete the backup.

## Native tools and existing skills

| Tool or skill | Purpose in this flow |
| --- | --- |
| `git-master` | Read git state, create and inspect tags and refs, create worktrees, commit receipts and perform history-safe operations |
| `verified-evidence-archive` | Freeze volatile evidence with hashes and a separate manifest before it is deleted or overwritten |
| `ulw-execute` | Read the native Boulder state and ledger when the project already uses ULW; do not invent state when it does not |
| `engineering-delivery` | The delivery record that a release closes; the release record links to it instead of duplicating it |
| `parallel-implementation` | Worktree and branch inventory when the cleanup follows a wave |
| `review-work`, `code-review` | The independent verdict that the candidate SHA must already carry |
| `handoff` | The next-session handoff when the release spans sessions; use the `software-engineering` compression path, not the `productivity` resume path |
| `test-and-ci-gate-integrity` | Check a package verifier or must-reject test before trusting its green result |

Do not duplicate the body of any listed skill. This skill supplies the release order, the protection gate, the coverage rule and the cleanup authorization gate only.

## Output format

Write one release record with these sections:

- `Release`: version label, candidate or final, accepted SHA, branch and date.
- `Protection`: tag name, tag object type, peeled commit, recovery refs and push status.
- `Package`: build command, toolchain, lockfile hash, artifact paths, sizes, SHA256 values and version output.
- `Archive`: archive path or archive branch, parent SHA, file list, manifest hash and verification command.
- `Bundle`: path, size, SHA256, `list-heads` coverage and `verify` output.
- `Restore`: clone path, commands, every parsed SHA and tag, and what remains unverified.
- `Inventory`: one row per item with class, path or ref, SHA, size, reason and coverage.
- `Authorization`: owner words, date, scope and the exact approved item list.
- `Cleanup`: before and after states, each command and result, and every deviation.
- `UNVERIFIED`: every unrun check with its unlock condition.
- `Retained`: what stays on disk and until when.

## Acceptance

The release is accepted only when these checks pass:

- `git rev-parse <protection-tag>^{commit}` equals the recorded accepted SHA, and `git cat-file -t <protection-tag>` returns `tag` for an annotated tag.
- `git bundle verify <bundle>` exits 0, and its output reports a complete history.
- `git bundle list-heads <bundle>` lists every ref in the receipt's coverage table.
- A fresh `git clone <bundle> <scratch>/restore` exits 0. For every recorded SHA, `git -C <scratch>/restore cat-file -e <sha>^{commit}` exits 0. For every recorded tag, `git -C <scratch>/restore rev-parse <tag>^{commit}` equals the record.
- `shasum -a 256 <bundle>` (or `sha256sum <bundle>`) equals the receipt, and the artifact checksum file verifies with `shasum -a 256 -c SHA256SUMS`.
- The candidate's own version command prints the recorded version, and the build command in the record is the command that produced the artifact.
- If an archive branch exists, `git rev-parse <archive>^` equals the tested baseline, `git diff --name-only <baseline>..<archive>` is a subset of the evidence paths, and the archive branch is not merged into the integration branch.
- Every DELETE item in the receipt has an authorization reference, a coverage row and a before SHA. No DELETE item is missing from `git bundle list-heads` unless the receipt names a separate verified copy.
- The cleanup command log contains no `push --force`, `push -f`, `reset --hard`, `clean -fdx`, `gc --prune=now`, `branch -D` or `worktree remove --force`.
- `git worktree list --porcelain` and `git for-each-ref` after cleanup match the receipt's after state, and the product code diff against the accepted SHA is empty.
- The bundle and archive still exist at the recorded paths with the recorded hashes when the record is closed.
- `node tests/smoke/check-secrets.mjs --bundle <bundle>` (or the repository's equivalent scanner) reports 0 findings for any package that enters the repository.

Paste the command output into the record. A check that was not run is `UNVERIFIED`, not `PASS`.

## Stop conditions

Stop and report when:

- The owner authorization is missing, blanket, stale or narrower than the itemized delete list.
- The protection tag peels to a commit other than the accepted SHA.
- A tag or protection ref would have to move, or the remote policy would require a force push.
- `git bundle verify` passes but `list-heads` does not cover a DELETE item.
- The clone rehearsal fails for any recorded SHA or tag.
- Uncommitted, unpushed or untracked work is outside the archive and the receipt.
- A worktree is dirty outside its declared paths or has a live child process.
- A deletion would touch credentials, databases, runtime state, profile data, installed skills, production configuration or another owner's files.
- The only way to finish is one of the forbidden destructive commands.
- Disk space, remote access or a restore target is unavailable, so the recovery claim cannot be tested.
- The candidate was built from a different SHA than the frozen one, or depends on a fixture transport or a test-only entry point.

## Degradation

- **`git-master` missing:** record `SKILL_UNAVAILABLE`, use read-only git inspection and plain non-force git commands, and stop before any ref rewrite or deletion.
- **`verified-evidence-archive` missing:** copy the raw evidence to an archive outside git, hash every file, write a separate manifest, verify with an independent command, and mark the archive step as degraded but verified. Do not claim the skill ran.
- **No push authorization:** keep the tag and bundle local, record the remote as `UNVERIFIED`, and do not call the release pushed.
- **No second host:** run the clone rehearsal in a scratch directory on the same host and record that host-loss recovery remains `UNVERIFIED`.
- **`git bundle` unavailable or the history is shallow:** create recovery refs first, keep a full repository archive plus a ref listing, and record that bundle recovery is unavailable.
- **No ULW state:** proceed without it. Do not invent a Boulder file, a ledger entry or a run id.
- **Owner unavailable:** finish the read-only inventory and the recovery package, then stop before deletion. The package is useful; the deletion is not urgent.

## References

- [Candidate and bundle](references/candidate-and-bundle.md): version protection, candidate record, checksum manifest, bundle coverage, clone rehearsal and release record template.
- [Cleanup gate](references/cleanup-gate.md): inventory classes, authorization record, itemized deletion, post-cleanup audit and the forbidden command list.
