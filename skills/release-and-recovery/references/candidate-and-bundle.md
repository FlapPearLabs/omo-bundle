# Candidate and bundle reference

This file supports `release-and-recovery`. It holds the version-protection model, the candidate build record, the checksum and archive rules, the bundle coverage rule and the restore rehearsal. The skill keeps the order and the gates; this file holds the exact fields and commands.

Placeholders: `<repo>` is the repository, `<sha>` is the full accepted commit, `<tag>` is the protection tag, `<scratch>` is a directory outside the repository, `<artifact-dir>` is the package directory, and `<bundle>` is the bundle file outside the repository.

## 1. Version protection model

| Object | What it protects | What it does not protect |
| --- | --- | --- |
| Annotated tag at `<sha>` | The commit identity and the version name | Uncommitted work, branches, stashes, databases, credentials, runtime state |
| Recovery ref under `refs/recovery/` | A commit or branch tip that would otherwise be unreachable | Objects that were never committed and never stashed |
| External bundle | Every ref included at creation time and the history behind it | Refs created after the bundle, runtime data, secrets, build caches |
| Evidence archive | Raw output that may not be reproducible | The source tree and the product artifact |

Rules:

- The protection tag is immutable. Do not delete it, move it or reuse its name for another commit.
- A tag is not a backup of work in progress. Save uncommitted work as a patch or a stash ref before any deletion.
- `git bundle create --all` includes refs, not unreachable objects. Create the recovery refs before the bundle, or the bundle cannot cover those commits.
- A bundle is a backup only after `list-heads` coverage and a clone parse succeed. A `verify` line alone proves the file is readable, not that it covers what will be deleted.
- Push tags, recovery refs and branches only with the owner's authorization. A local tag is not a remote release.

## 2. Protection inventory

Record these fields before the tag:

```markdown
| Field | Value |
| --- | --- |
| Repository | <repo> |
| Accepted SHA | <full 40-character sha> |
| Accepted by | <owner and reference> |
| Version label | <version from the artifact> |
| Integration branch | <branch> |
| Upstream | <remote/branch or none> |
| Worktree state | <clean or the exact dirty paths> |
| Stashes | <count and refs, or none> |
| Existing tags at HEAD | <tags, or none> |
| Push authorization | <owner words and date, or not authorized> |
```

Create and verify the tag:

```bash
git -C <repo> tag -a <tag> <sha> -m "<version> accepted <date>"
git -C <repo> cat-file -t <tag>                 # tag
git -C <repo> rev-parse <tag>^{commit}          # must equal <sha>
git -C <repo> show-ref --tags <tag>
```

Create recovery refs only for commits that would become unreachable:

```bash
git -C <repo> update-ref refs/recovery/commit/<sha> <sha>
git -C <repo> update-ref refs/recovery/deleted-branch/<name> <branch-tip-sha>
git -C <repo> for-each-ref --format='%(refname) %(objectname)' refs/recovery
```

Do not create a recovery ref for the integration branch or another long-lived branch that will stay. The receipt lists the refs that must survive.

## 3. Candidate build record

Build from the frozen SHA in a clean detached worktree, not in the integration checkout and not in a worktree that has other work.

```bash
git -C <repo> worktree add --detach <scratch>/candidate <sha>
git -C <scratch>/candidate status --short      # must be empty
```

Run the documented production build in `<scratch>/candidate`. Put build outputs outside the worktree so the source stays clean.

Record:

```markdown
- Build command: <exact command>
- Build SHA: <sha>
- Toolchain: <compiler/runtime versions>
- Lockfile: <path and sha256>
- Artifact: <path>, <size>, <sha256>
- Version output: <the artifact's own version command and output>
- Feature channel: <production or the documented channel; fixture transport is not allowed>
- Build exit code: <code>
- Post-build worktree status: <empty>
```

Rules:

- The version in the artifact's own output is the release version. A tag name alone is not evidence that the artifact reports that version.
- Build the artifact once, copy it to the package directory, and hash the copy. Do not rebuild between the acceptance run and the package.
- Keep the build log with the candidate record. It is part of the evidence, not console noise.
- If the build needs a feature flag, record it. A fixture-transport build cannot stand in for a production candidate.

## 4. Checksums

Write one manifest per package and verify it through an independent command:

```bash
cd <artifact-dir>
shasum -a 256 <artifact-1> <artifact-2> > SHA256SUMS
shasum -a 256 -c SHA256SUMS
shasum -a 256 SHA256SUMS
```

On Linux use `sha256sum <files> > SHA256SUMS` and `sha256sum -c SHA256SUMS`.

Rules:

- Every artifact in the package appears in `SHA256SUMS`.
- The manifest does not contain its own hash. Record the manifest hash in the release record instead.
- Record the artifact count. A package with one artifact and a manifest that lists two is a failed package.
- Re-verify after copying to the release location. A hash taken before the copy does not prove the copy.

## 5. Evidence archive

Use `verified-evidence-archive` when raw output is volatile, nondeterministic or tied to a host that may disappear. It copies, hashes, verifies through a different code path, and keeps a separate manifest.

If the project requires evidence in git, use a separate archive branch:

```bash
git -C <repo> switch -c archive/<name> <tested-baseline-sha>
# add only the evidence paths
git -C <repo> add <evidence-path-1> <evidence-path-2>
git -C <repo> commit -m "docs(archive): <scope>"
git -C <repo> rev-parse HEAD^
git -C <repo> diff --name-only <tested-baseline-sha>..HEAD
git -C <repo> merge-base --is-ancestor HEAD <integration-branch>; echo $?
```

The parent must equal the tested baseline, the diff must contain only evidence paths, and the last command must return nonzero (the archive branch is not merged). Do not merge the archive branch into the integration branch and do not delete existing refs to make room.

## 6. Bundle coverage

Create the bundle after the recovery refs exist:

```bash
git -C <repo> bundle create <bundle> --all
git -C <repo> bundle list-heads <bundle> > <scratch>/bundle-heads.txt
git -C <repo> bundle verify <bundle>
shasum -a 256 <bundle>
```

Coverage comparison:

```bash
git -C <repo> for-each-ref \
  --format='%(refname) %(objectname)' \
  refs/heads refs/tags refs/recovery > <scratch>/refs-to-cover.txt
```

For every line in `refs-to-cover.txt` that the cleanup will delete or that the receipt names as required, the same ref must appear in `bundle-heads.txt` with the same object id. A ref that is only in the working tree, a stash, an index entry or an uncommitted file is not covered by the bundle.

Rules:

- `list-heads` is the coverage check. `verify` is the integrity check. Run both.
- A bundle created before a recovery ref does not contain that ref. Recreate the bundle after adding refs, then re-run both checks.
- Record the bundle size and SHA256. A zero-byte or truncated bundle fails `verify`; treat the failure as a failed backup, not a warning.
- If the repository is shallow, the bundle cannot contain history the clone does not have. Repair the clone or record the limit before deleting anything.

## 7. Restore rehearsal

The rehearsal is a separate clone from the bundle, followed by a parse of every required object.

```bash
git clone <bundle> <scratch>/restore
git -C <scratch>/restore rev-parse --is-bare-repository
for sha in <sha-1> <sha-2>; do
  git -C <scratch>/restore cat-file -e "$sha^{commit}"
done
for tag in <tag-1> <tag-2>; do
  test "$(git -C <scratch>/restore rev-parse "$tag^{commit}")" = \
       "$(git -C <repo> rev-parse "$tag^{commit}")"
done
```

Record the clone command, the exit code, the number of refs, every parsed SHA, every tag comparison, and the final tree or commit that the restore produced. If the recovery target is another host, repeat the clone there and record that host separately.

Rules:

- A clone from the bundle is the rehearsal. `git bundle verify` alone is not a rehearsal.
- `cat-file -e` on a commit proves the object exists. It does not prove the working tree builds. If the release claim includes a build, build from the restored clone and record the result separately.
- A missing tag in the clone is a failed rehearsal even when the tag exists in the source repository.
- If the bundle is stored on the same disk as the repository, record that site loss remains `UNVERIFIED`.

## 8. Release record template

```markdown
# Release record: <version>

- Release: <candidate or final>, <version>, accepted SHA <sha>, branch <branch>, date <date>
- Protection: tag <tag>, type <annotated|lightweight>, peeled <sha>, recovery refs <count and list>, push <status>
- Package: build command <command>, toolchain <versions>, lockfile <hash>, artifacts <count>, SHA256SUMS <hash>, version output <text>
- Archive: <path or branch>, parent <sha>, files <count>, manifest <hash>, verify <command and exit code>
- Bundle: <path>, size <bytes>, sha256 <hash>, list-heads <count and coverage result>, verify <exit code>
- Restore: <clone path>, refs <count>, parsed SHAs <list>, tags <list>, result <pass or fail>
- Inventory: <path to the cleanup inventory>
- Authorization: <owner words, date, approved item list>
- Cleanup: before <state>, after <state>, removed <count>, deviations <list>
- UNVERIFIED: <item and unlock condition>
- Retained: <paths and retention decision>
```

## 9. Failure signatures

| Signature | Meaning | Next check |
| --- | --- | --- |
| `verify` passes but a required ref is absent from `list-heads` | The bundle predates the ref or the ref was never created | Create the recovery ref, recreate the bundle, re-run coverage |
| Clone fails with `not our ref` or a missing object | The bundle lacks that ref or the history is shallow | Check `list-heads`; repair the source clone or record the limit |
| `rev-parse <tag>^{commit}` differs from the accepted SHA | The tag is on the wrong commit or was moved | Stop; do not delete or push; re-create the tag only with owner approval |
| `sha256sum -c` fails | The artifact changed after packaging or the manifest path is wrong | Re-copy, re-hash and re-verify; do not publish the package |
| The archive branch parent differs from the tested baseline | The archive was created from the wrong commit | Recreate it from the baseline; do not merge the wrong branch |
| The post-build worktree is dirty | The build wrote into the source tree | Move outputs outside the worktree and rebuild from the frozen SHA |
| The bundle is zero bytes or `verify` fails | The bundle creation failed or the file was truncated | Recreate it; a failed backup blocks every deletion |
| A required object is only in a stash | The stash is not a ref in the bundle | Export the stash as a patch or a ref and include it in the receipt |
