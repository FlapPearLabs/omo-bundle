# Memory seed import evidence

- Date (UTC): 2026-12-09
- Workspace: `/Users/songshiyao/projects/omo-bundle-wt/omo-bundle`
- Branch: `feat/omo-bundle-v0.1.0`
- Bundle HEAD when the isolated runs started: `64e5532db3563341ddf054c8ba950729f8be2ecb`
- Native runtime: `omo 5.1.84 (engine: senpi 2026.11.23)`
- Seed status: proposal. This file does not claim Owner approval.
- Live memory repo: `/Users/songshiyao/.omo/memory/agents/livescreen-v3-1117cfae/repo`, HEAD `d42b4b26f08016627a4282e8083fcfa7ee348b04`, clean worktree, no seed paths in `HEAD`. No command below used this path.

## Cause

The native memory pre-commit hook validates staged files under `system/`, `reference/` and `people/` against a fixed key allowlist. The hook file in the isolated repo contains:

```text
ALL_KNOWN_KEYS="description read_only limit kind aliases provenance expires"
```

and applies the allowlist to paths matching:

```text
grep -E '^(memory/)?(system|reference|people)/.*\.md$'
```

`system/owner-preferences.md` used `scope`, `source_lessons` and `status`, so `git commit` aborted before the imported file could be projected.

## Before the fix (reproduced)

The pre-fix worktree file had SHA256 `594dadbcd8704d2b0d81de2ce20894da5dfd0264e6d5f629af9af9e32106ab59`.

Commands, run in a fresh isolated root:

```bash
TEST_ROOT=/tmp/omo-bundle-memfix-20261209/before
env -i HOME="$TEST_ROOT/home" PATH="$PATH" \
  OMO_AGENT_DIR="$TEST_ROOT/agent" OMO_CODING_AGENT_DIR="$TEST_ROOT/agent" \
  OMO_MEMORY_HOME="$TEST_ROOT/mem" \
  /Applications/OmO.app/Contents/Resources/omo-runtime/darwin-arm64/omo \
  --no-approve --session-dir "$TEST_ROOT/sessions" --mode json \
  -p "/memfs init"

REPO=$(find "$TEST_ROOT/mem" -maxdepth 6 -name repo -type d | head -n 1)
mkdir -p "$REPO/system"
cp memory/memory-seed/system/owner-preferences.md "$REPO/system/owner-preferences.md"
git -C "$REPO" add system/owner-preferences.md
git -C "$REPO" commit -m "test: import system preferences (before fix)"
```

Output:

```text
REPO=/tmp/omo-bundle-memfix-20261209/before/mem/transient-runs/mxfqc4uj-13722-muggw9/agents/omo-bundle-6f3d3833/repo
Frontmatter validation failed:
  system/owner-preferences.md: unknown frontmatter key 'scope' (allowed: description read_only limit kind aliases provenance expires)
  system/owner-preferences.md: unknown frontmatter key 'source_lessons' (allowed: description read_only limit kind aliases provenance expires)
  system/owner-preferences.md: unknown frontmatter key 'status' (allowed: description read_only limit kind aliases provenance expires)
EXIT=1
```

The staged path stayed `A  system/owner-preferences.md` and `HEAD` stayed at the init commit `f233c2a`.

## Fix applied to the system file

`system/owner-preferences.md` now has `description` as its only frontmatter key. The removed metadata is visible in the body:

```text
Status: seed candidate at global scope, not an active system file. Import only after the owner approves the exact text. The six entries below are active `C_PREFERENCE` lessons.
Sources: `evidence/LESSON-REGISTRY.md`, entries L-STATUS-REPORT-01, L-NO-IDLE-01, L-UNKNOWN-01, L-PARALLEL-MEANING-01, L-CONTINUE-GOAL-01 and L-LOCAL-RECORDS-01, each with a direct owner locator (`E1_DIRECT`). Project-scoped and transient preferences are deliberately omitted.
```

The fixed file has SHA256 `341276d30631221ac7cc53295fbb87744b7dcbf62e1eeede46862c1015a05358`.

Check:

```text
$ grep -nE '^(scope|source_lessons|status):' memory/memory-seed/system/owner-preferences.md
(no output)
```

## The five notes

All five notes still carry `scope`, `source_lessons` and `status`. They were not changed.

```text
$ grep -nE '^(scope|source_lessons|status):' memory/memory-seed/notes/engineering/*.md
memory/memory-seed/notes/engineering/context-and-orchestration.md:3:scope: global
memory/memory-seed/notes/engineering/context-and-orchestration.md:4:source_lessons: [...]
memory/memory-seed/notes/engineering/context-and-orchestration.md:5:status: active
(the same three keys appear in delivery.md, git-and-recovery.md, platform-validation.md and review-and-acceptance.md)
```

They do not fail the hook. The contract policy matches only `system/`, `reference/` and `people/`, and the notes are staged under `notes/engineering/`. The commits below include all five notes and exit 0, which is the practical proof. If the Owner wants one uniform frontmatter shape across the seed anyway, that is a separate change.

## After the fix, acceptance-style one-shot import

This repeats the acceptance path in a fresh isolated root.

```bash
TEST_ROOT=/tmp/omo-bundle-memfix-20261209/acceptance-style
env -i HOME="$TEST_ROOT/home" PATH="$PATH" \
  OMO_AGENT_DIR="$TEST_ROOT/agent" OMO_CODING_AGENT_DIR="$TEST_ROOT/agent" \
  OMO_MEMORY_HOME="$TEST_ROOT/mem" \
  /Applications/OmO.app/Contents/Resources/omo-runtime/darwin-arm64/omo \
  --no-session --session-dir "$TEST_ROOT/sessions" --mode json \
  -p "/memfs init"

REPO=$(find "$TEST_ROOT/mem" -maxdepth 6 -name repo -type d | head -n 1)
mkdir -p "$REPO/notes/engineering" "$REPO/system"
cp memory/memory-seed/notes/engineering/*.md "$REPO/notes/engineering/"
cp memory/memory-seed/system/owner-preferences.md "$REPO/system/owner-preferences.md"
git -C "$REPO" add \
  notes/engineering/delivery.md \
  notes/engineering/review-and-acceptance.md \
  notes/engineering/platform-validation.md \
  notes/engineering/git-and-recovery.md \
  notes/engineering/context-and-orchestration.md \
  system/owner-preferences.md
git -C "$REPO" commit -m "test: import omo-bundle memory seed"
```

Output:

```text
INIT_EXIT=0
REPO=/tmp/omo-bundle-memfix-20261209/acceptance-style/mem/transient-runs/mxfqlubh-16898-czxbq0/agents/omo-bundle-6f3d3833/repo
[main b774081] test: import omo-bundle memory seed
 6 files changed, 201 insertions(+)
 create mode 100644 notes/engineering/context-and-orchestration.md
 create mode 100644 notes/engineering/delivery.md
 create mode 100644 notes/engineering/git-and-recovery.md
 create mode 100644 notes/engineering/platform-validation.md
 create mode 100644 notes/engineering/review-and-acceptance.md
 create mode 100644 system/owner-preferences.md
COMMIT_EXIT=0
```

`git rev-parse HEAD` returned `b7740816da44e9b837fe2a600ea48615da1eb1c8`. `git status --porcelain` returned empty. `git ls-tree -r --name-only HEAD` listed the five notes and `system/owner-preferences.md`.

A one-shot `-p` run (with or without `--no-session`) creates a transient identity under `transient-runs/<token>/agents/<id>/repo`. That is enough to prove the commit, but a later session does not reuse the repository.

## After the fix, durable isolated identity

A live TUI session with the same `OMO_MEMORY_HOME` created the durable identity `project-2bc299a2` at:

```text
/tmp/omo-bundle-memfix-20261209/tui/mem/agents/project-2bc299a2/repo
```

The same six files were copied, staged with the same explicit paths, and committed:

```text
[main da058d3] test: import omo-bundle memory seed
 6 files changed, 201 insertions(+)
 create mode 100644 notes/engineering/context-and-orchestration.md
 create mode 100644 notes/engineering/delivery.md
 create mode 100644 notes/engineering/git-and-recovery.md
 create mode 100644 notes/engineering/platform-validation.md
 create mode 100644 notes/engineering/review-and-acceptance.md
 create mode 100644 system/owner-preferences.md
COMMIT_EXIT=0
```

`git rev-parse HEAD` returned `da058d38fff885ef4851f16ef30b40b89466fc78`. `git status --porcelain` returned empty. The blob hash of `system/owner-preferences.md` in both import commits is `341276d30631221ac7cc53295fbb87744b7dcbf62e1eeede46862c1015a05358`, equal to the worktree file.

## Native commands

Run inside the isolated TUI session bound to the durable identity.

`/memfs status`:

```text
# Memfs status: project-2bc299a2
Repository: /tmp/omo-bundle-memfix-20261209/tui/mem/agents/project-2bc299a2/repo
HEAD: da058d38
Working tree: clean
Mirror: not configured
```

`/memfs status` reports the repository, HEAD and worktree. It does not enumerate committed files. The committed file list was checked with:

```text
$ git -C "$REPO" ls-tree -r --name-only HEAD
notes/engineering/context-and-orchestration.md
notes/engineering/delivery.md
notes/engineering/git-and-recovery.md
notes/engineering/platform-validation.md
notes/engineering/review-and-acceptance.md
system/owner-preferences.md
```

`/memory`:

```text
# Memory: project-2bc299a2
HEAD: da058d38 (clean)
Repository: /tmp/omo-bundle-memfix-20261209/tui/mem/agents/project-2bc299a2/repo

## System memory (committed)

### system/owner-preferences.md - Global owner preferences with direct E1 owner evidence, limited to preferences that the team baseline does not already enforce.

# Owner preferences (seed candidate)
Status: seed candidate at global scope, not an active system file. ...
Sources: `evidence/LESSON-REGISTRY.md`, entries L-STATUS-REPORT-01, ...

## External memory (committed)
- notes/engineering/context-and-orchestration.md
- notes/engineering/delivery.md
- notes/engineering/git-and-recovery.md
- notes/engineering/platform-validation.md
- notes/engineering/review-and-acceptance.md
```

The command exited 0. The system file and all five notes are visible in the isolated repository.

## Projection

UNVERIFIED.

What was run:

- A new TUI session with the same `OMO_MEMORY_HOME` bound identity `project-2bc299a2`. Its `senpi-memory.session-binding` event recorded `repoPathHash: 4226e0a3a6908f6bb4c41f479a39059dec94776843a4b8383d79d69b101edc20`, equal to `sha256` of the durable repo path.
- The session status bar showed `mem:project-2bc299a2`.
- `/memory` rendered the committed system file.

What blocked the projection capture:

- The isolated session had no model credentials. Sending a message produced `Error: No API key found for the selected model.`, so no agent turn started and the `before_agent_start` capture extension did not fire.
- `--print-prompt-sizes` exited 0 but printed no memory section. With a `before_agent_start` capture extension it exited 1 with `before_agent_start handlers not registered previewSafe`.

No claim is made that the next compiled prompt includes `system/owner-preferences.md`.

## Procedure gaps found and fixed

1. A fresh memory repository has no `system/` directory. The documented copy command wrote to `$REPO/system/owner-preferences.md` without creating the parent, so the copy failed before the hook ran. `README.md` now creates both `"$REPO/notes/engineering"` and `"$REPO/system"` in path A step 3 and path B step 4.
2. A one-shot `--no-session` `/memfs init` creates a transient identity under `transient-runs/`, not the durable `agents/<id>/repo` that path A step 2 resolves. `README.md` now says to initialize from a live session for the import and projection test, and documents the transient path.
3. `/memfs status` does not list committed files. `/memory` and `git ls-tree` do. The evidence above uses the commands that actually show the notes.

## Scope and assumptions

- Only `system/owner-preferences.md`, the seed `README.md` and this evidence file are changed. The five notes are unchanged.
- The seed remains a proposal. Copying into an isolated test repository does not need Owner approval; the live import in path B still does.
- The live memory repo was not written to. Its HEAD and clean worktree are recorded at the top of this file, and no seed path exists in its `HEAD`.
- A recall test was not run, so recall remains UNVERIFIED.

## Re-check commands

```bash
# The system file must have no key outside the native allowlist.
grep -nE '^(scope|source_lessons|status):' memory/memory-seed/system/owner-preferences.md || true

# The imported blobs must equal the worktree file.
shasum -a 256 memory/memory-seed/system/owner-preferences.md
git -C "$REPO" show HEAD:system/owner-preferences.md | shasum -a 256

# The import must contain the five notes and the system file.
git -C "$REPO" ls-tree -r --name-only HEAD | grep -E '^(notes/engineering/|system/owner-preferences.md)'
```
