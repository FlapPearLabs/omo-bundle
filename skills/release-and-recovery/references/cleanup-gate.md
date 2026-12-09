# Cleanup gate reference

This file supports `release-and-recovery`. It defines the read-only inventory, the authorization record, the itemized deletion procedure, the post-cleanup audit and the recovery receipt. The package and bundle checks live in [candidate-and-bundle.md](candidate-and-bundle.md).

Placeholders: `<repo>`, `<worktree>`, `<accepted-sha>`, `<scratch>`, `<receipt>`.

## 1. Inventory classes

Every item gets exactly one class before any deletion:

| Class | Meaning | Default action |
| --- | --- | --- |
| KEEP | Long-lived branch, tag, worktree, archive, release asset or runtime data | Leave in place; list the reason |
| MERGE | Work that is reviewed but not yet merged | Merge through the normal reviewed path, then re-inventory |
| ARCHIVE | Evidence or state that must survive but is not product code | Archive with `verified-evidence-archive` or an archive branch |
| DELETE | The owner has named it and it is covered by the recovery package | Delete only after itemized authorization |
| BLOCKED | Ownership, merge state, live process or coverage is unclear | Do not delete; report the blocker |

Rules:

- An item that is not KEEP, MERGE, ARCHIVE or DELETE is BLOCKED. There is no "probably safe" class.
- "Rebuildable", "generated", "old" and "probably merged" are not classes and not authorization.
- A branch that is not an ancestor of the integration branch is not deleted as merged. It is MERGE or BLOCKED.
- A worktree with uncommitted or untracked files is not DELETE until the work is saved and the save is verified.
- Credentials, databases, profile data, installed skills, production configuration and another owner's files are never cleanup targets in this skill.

## 2. Read-only inventory

Run these before writing the list:

```bash
git -C <repo> status --short
git -C <repo> branch -vv
git -C <repo> for-each-ref --format='%(refname) %(objectname) %(committerdate:iso8601)' refs/heads refs/tags refs/recovery
git -C <repo> worktree list --porcelain
git -C <repo> stash list
git -C <repo> tag --list
git -C <repo> remote -v
```

For each worktree also run:

```bash
git -C <worktree> status --short
git -C <worktree> log -1 --format='%H %s'
git -C <worktree> rev-parse --abbrev-ref HEAD
```

For each candidate cache or build directory:

```bash
du -sh <path>
ps -axo pid,etime,command | grep -F '<path>' | grep -v grep
```

Record the path, resolved absolute path, owner, size, last modified time and active process if any. Do not delete during inventory.

## 3. Inventory table

```markdown
| ID | Class | Path or ref | Type | Head SHA | Size | Reason | Recovery coverage | Owner |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
```

Rules:

- One row per branch, tag, worktree, stash, archive, cache or runtime artifact.
- The head SHA is the full commit for a ref or the worktree HEAD. A cache uses its path and size instead.
- The recovery coverage cell names the bundle row that contains the ref, or `not applicable` for a cache, or `missing` when coverage is absent.
- The owner cell is the person or process that created the item. If unknown, the class is BLOCKED.
- Sort by class, then by path. The owner reads one list, not five fragments.

## 4. Authorization record

The deletion list and the authorization are separate records. The authorization is not implied by the inventory.

```markdown
## Authorization

- Requested by: <owner>
- Date: <ISO date>
- Owner words: "<exact words>"
- Scope: <the item IDs approved, or the exact table revision>
- Excluded: <items the owner did not approve>
- Recovery package: <receipt path and bundle sha256>
- Conditions: <any condition the owner attached>
```

Rules:

- A blanket "clean up" from an earlier phase does not authorize a new batch. The authorization must name the list or an unambiguous revision of it.
- If the owner approves 7 of 10 items, the other 3 are not deleted and are not silently re-proposed.
- A named skill's gate outranks a blanket initial authorization. If the project skill requires a preview and a second confirmation, follow it.
- If the authorization is ambiguous, ask one precise question with the item IDs and the recovery coverage. Do not act on the optimistic reading.

## 5. Itemized deletion

Delete one item at a time. Record the exact command, stdout, stderr and exit code for each.

Branches:

```bash
git -C <repo> branch -d <branch>
```

`-d` refuses an unmerged branch. That refusal is a stop, not a reason to use `-D`. If the branch is unmerged, reclassify it as MERGE or BLOCKED.

Worktrees:

```bash
git -C <repo> worktree remove <path>
```

No `--force`. If it refuses because the worktree is dirty or locked, stop, save the work, and re-authorize.

Tags and recovery refs:

```bash
git -C <repo> update-ref -d refs/recovery/commit/<sha>
```

Do not delete a release tag or a protection tag. If the owner asks to remove one, stop; that is a version decision, not workspace cleanup.

Paths and caches:

```bash
rm -rf -- <authorized-path>
```

Before the command, resolve the path with `realpath <authorized-path>` and confirm it is inside the project root or the documented cache root. Refuse any path that resolves outside the authorized root, contains `..`, is a symlink, or is a mount point. Delete only paths that are itemized.

Rules:

- One item, one command, one result. A loop that deletes a list without per-item output is not an itemized deletion.
- Check for live processes and open files before deleting a cache or worktree.
- After each removal, re-check the next item's preconditions. A failure stops the sequence.
- Keep the bundle and archive open and verified for the whole sequence.
- If the deletion is on a remote, the remote deletion is a separate owner authorization and a separate record. A local cleanup does not authorize `git push --delete`.

## 6. Post-cleanup audit

```bash
git -C <repo> worktree list --porcelain
git -C <repo> for-each-ref --format='%(refname) %(objectname)' refs/heads refs/tags refs/recovery
git -C <repo> status --short
git -C <repo> diff --name-only <accepted-sha>..HEAD -- <product-paths>
git -C <repo> fsck --no-progress --connectivity-only
git -C <repo> bundle verify <bundle>
git clone <bundle> <scratch>/restore-after
git -C <scratch>/restore-after rev-parse <tag>^{commit}
```

Checks:

- The worktree list and ref list match the receipt's after state.
- No required ref disappeared.
- The product code diff against the accepted SHA is empty. A cleanup must not change product code.
- `git fsck` reports no missing object or broken link.
- The bundle still verifies and still restores the protection tag and every required SHA.
- The retained paths still exist with their recorded hashes.
- The before and after counts reconcile: removed plus kept equals the inventory total.

## 7. Recovery receipt template

```markdown
# Recovery receipt: <release>

## Accepted state
- Accepted SHA: <sha>
- Protection tag: <tag>, peeled <sha>
- Integration branch: <branch>
- Product code diff against accepted: <empty or the exact paths>

## Coverage
| Ref or path | SHA or size | In bundle | Restore parsed | Result |
| --- | --- | --- | --- | --- |
| <ref> | <sha> | yes | yes | pass |

## Bundle
- Path: <bundle>
- Size: <bytes>
- SHA256: <hash>
- `list-heads` count: <n>
- `verify` output: <text and exit code>
- Clone path: <scratch>/restore
- Clone result: <refs, parsed SHAs, tags>

## Archive
- Path or branch: <archive>
- Manifest: <path and hash>
- Verification: <command and exit code>

## Cleanup
- Inventory: <inventory path and revision>
- Authorization: <owner words, date, scope>
- Removed: <count>
| ID | Item | Command | Exit | Result |
| --- | --- | --- | --- | --- |
| <id> | <path or ref> | <command> | <code> | <result> |

## After state
- Worktrees: <count and list>
- Refs: <count and list>
- Stashes: <count>
- Product diff: <empty or paths>
- Bundle re-verify: <exit code>
- Retained paths: <list>

## UNVERIFIED
- <item and unlock condition>
```

## 8. Forbidden operations

Never run these as part of cleanup:

```text
git push --force
git push -f
git push --delete <protected-ref>
git reset --hard
git clean -fdx
git clean -fd
git gc --prune=now
git branch -D
git worktree remove --force
git tag -d <release-tag>
git update-ref -d <protection-ref>
```

Also forbidden: deleting a path that resolves outside the authorized root, deleting a database or credential store, deleting a running service's state, and deleting another worktree's files to make a checkout clean.

If a required step only works with one of these commands, stop and report. The answer is a new recovery path or a narrower request, not a force flag.

## 9. Failure signatures

| Signature | Meaning | Action |
| --- | --- | --- |
| `branch -d` refuses | The branch is unmerged or checked out in a worktree | Reclassify as MERGE or BLOCKED; do not use `-D` |
| `worktree remove` refuses | The worktree is dirty, locked or has a live process | Save the work, stop and re-authorize |
| `realpath` points outside the project | The item is not owned by this workspace | Stop; do not delete |
| A required ref is absent from `bundle list-heads` | The bundle predates the ref | Create the ref, recreate the bundle, re-run coverage |
| `git fsck` reports a missing object | The deletion removed a required object | Restore from the bundle, then re-inventory |
| The product diff is not empty after cleanup | A cleanup command touched product code | Restore the file from the accepted SHA; stop the release |
| A retained path is missing | The deletion exceeded the authorized list | Restore from the bundle or archive; report the deviation |
| A cache path is still in use | A build or test process is running | Stop; wait for the process or ask the owner |
