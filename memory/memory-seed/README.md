---
description: Import and rollback procedure for the portable OmO Native memory seed. The seed is copied, never auto-imported.
scope: global
source_lessons: [L-CURRENT-STATE-01, L-OWNER-AUTH-01, L-IRREVERSIBLE-SAFETY-01, L-EVIDENCE-INTEGRITY-01, L-REVIEW-SHA-01, L-APPROVAL-STATE-01]
status: active
---

# Memory seed

Status: seed candidate. Isolated import PASS on 2026-12-09; projection UNVERIFIED. This is a proposal, not an Owner-approved import. Nothing in this directory is imported automatically. The native memory repository is a live, per-identity git repository. Treat it as production data even when it contains no business records.

## What this is

- Five portable engineering notes in `notes/engineering/`.
- One optional system projection in `system/owner-preferences.md`.
- A companion review artifact at `../agreements-proposal.md`.

The notes are searchable and recallable. The system file is projected into every prompt, so it stays short. The agreements proposal is not active and is never copied into `system/agreements.md`.

## Authority and duplicate guard

The team baseline in `~/.agents/AGENTS.md` remains the hard-rule source. This seed adds memory, not a second rulebook. Before importing a preference or an agreement, search the baseline and the bundle rules. If the rule already exists there, drop the seed line and cite the baseline instead. The system file and the agreements proposal list their own omissions for the same reason.

The seed does not create `system/agreements.md`. Agreements are added one at a time by the owner through `/agreements add` or a reviewed edit of the proposal text. Automation does not write human-authored agreement lines.

## Layout and import destination

| Path | Role | Import action |
| --- | --- | --- |
| `README.md` | This procedure | Not copied |
| `notes/engineering/delivery.md` | Delivery lessons | Copy to `$REPO/notes/engineering/` |
| `notes/engineering/review-and-acceptance.md` | Review lessons | Copy to `$REPO/notes/engineering/` |
| `notes/engineering/platform-validation.md` | Platform lessons | Copy to `$REPO/notes/engineering/` |
| `notes/engineering/git-and-recovery.md` | Git lessons | Copy to `$REPO/notes/engineering/` |
| `notes/engineering/context-and-orchestration.md` | Orchestration lessons | Copy to `$REPO/notes/engineering/` |
| `system/owner-preferences.md` | Projected preferences | Copy to `$REPO/system/` in path B only after the owner approves the text; path A is an isolated test |
| `../agreements-proposal.md` | Owner review list | Not copied to `system/`; optional reference at `$REPO/notes/omo-bundle/agreements-proposal.md` |

The installer path is a reference copy, not an import. With `--with-memory-seed`, the installer places the seed under `$REPO/notes/omo-bundle/` and never overwrites, commits or projects it. The import steps below are the only path into `notes/engineering/` and `system/`.

## Frontmatter contract

The native memory pre-commit hook validates staged files under `system/`, `reference/` and `people/` against a fixed key allowlist: `description`, `read_only`, `limit`, `kind`, `aliases`, `provenance` and `expires`. A file that uses any other key is rejected and the commit aborts. This system file therefore uses `description` only and keeps its status and source list in the body. Notes under `notes/engineering/` are outside that path policy, so their `scope`, `source_lessons` and `status` keys import unchanged.

## Import path A: isolated verification first

Use a fresh test root. Run the commands from the bundle root. Never point `OMO_MEMORY_HOME` at `~/.omo/memory` for this test. The isolated root is disposable; the live identity is not.

1. Create the isolated root and initialize a native identity.

```bash
export TEST_ROOT="${TMPDIR:-/tmp}/omo-bundle-memory-test-$(date -u +%Y%m%dT%H%M%SZ)"
export OMO_MEMORY_HOME="$TEST_ROOT/mem"
export OMO_SESSION_DIR="$TEST_ROOT/sessions"
mkdir -p "$TEST_ROOT"
```

Start a live session with `OMO_MEMORY_HOME="$OMO_MEMORY_HOME"` and run `/memfs init`. The durable identity is created at `$OMO_MEMORY_HOME/agents/<id>/repo`. A one-shot run (`--no-session --mode json -p "/memfs init"`) creates a transient identity under `$OMO_MEMORY_HOME/transient-runs/<token>/agents/<id>/repo`; a later session does not reuse it, so use the live session for the import and projection test.

2. Resolve the durable isolated identity root. A fresh root has one identity.

```bash
export IDENTITY="$(ls -d "$OMO_MEMORY_HOME/agents"/*/repo 2>/dev/null | head -n 1 | sed 's#.*/agents/##; s#/repo$##')"
export REPO="$OMO_MEMORY_HOME/agents/$IDENTITY/repo"
test -d "$REPO"
```

If you ran the one-shot smoke check instead, resolve the repository under `$OMO_MEMORY_HOME/transient-runs/<token>/agents/<id>/repo`. That repository proves the commit, but it is not projected into a later session.

3. Copy the seed into the isolated repository only.

```bash
mkdir -p "$REPO/notes/engineering" "$REPO/system"
cp memory/memory-seed/notes/engineering/*.md "$REPO/notes/engineering/"
cp memory/memory-seed/system/owner-preferences.md "$REPO/system/owner-preferences.md"
```

4. Commit the copy in the isolated repository. The prompt compiles from the committed revision.

```bash
git -C "$REPO" add \
  notes/engineering/delivery.md \
  notes/engineering/review-and-acceptance.md \
  notes/engineering/platform-validation.md \
  notes/engineering/git-and-recovery.md \
  notes/engineering/context-and-orchestration.md \
  system/owner-preferences.md
git -C "$REPO" commit -m "test: import omo-bundle memory seed"
```

5. Run `/recompile` in a live session bound to the isolated root, then start a new session with the same `OMO_MEMORY_HOME`. Check the committed tree and the projection.

```bash
git -C "$REPO" ls-tree -r --name-only HEAD | grep -E '^(notes/engineering/|system/owner-preferences.md)'
```

Acceptance for this path:

- `git ls-tree` lists the five notes and the system file.
- `/memory` reports the isolated repository and the import commit.
- The next session's system block includes `owner-preferences.md`.
- A recall question that only a note can answer returns the expected content. If recall does not fire, record `UNVERIFIED`; a one-shot CLI cannot prove recall or projection.

Do not copy the isolated result over the live identity. The isolated run is evidence for the procedure, not an import.

## Import path B: owner-approved global import

This path writes the live memory repository. Run the commands from the bundle root. The owner must approve the exact seed text, the backup, the dedupe result and the import commit before it happens.

1. Confirm the live identity root from the session, not from a guess. The default `memory.auto_identity` is `path`, so linked worktrees can have separate identities; `git` mode shares linked worktrees but clones and submodules stay separate. Use the root that `/memory` reports.

```bash
export REPO="$HOME/.omo/memory/agents/<identity>/repo"
test -d "$REPO/.git"
export PRE_IMPORT_SHA="$(git -C "$REPO" rev-parse HEAD)"
```

2. Back up the repository and verify the backup by cloning it.

```bash
export BACKUP="$HOME/omo-bundle-memory-backup-$(date -u +%Y%m%dT%H%M%SZ).bundle"
git -C "$REPO" bundle create "$BACKUP" --all
git -C "$REPO" bundle verify "$BACKUP"
git clone "$BACKUP" "$TMPDIR/omo-bundle-memory-backup-check"
git -C "$TMPDIR/omo-bundle-memory-backup-check" rev-parse HEAD
git -C "$TMPDIR/omo-bundle-memory-backup-check" fsck --full
```

The clone HEAD must equal `$PRE_IMPORT_SHA`. Record both values. If they differ, stop.

3. Deduplicate before writing. Do not overwrite an existing file with a different body.

```bash
for f in memory/memory-seed/notes/engineering/*.md; do
  target="$REPO/notes/engineering/$(basename "$f")"
  if [ -e "$target" ]; then
    diff -u "$f" "$target" || { echo "stop: $target differs"; exit 1; }
  fi
done

grep -RIn --include='*.md' 'L-REVIEW-SHA-01' "$REPO/notes" "$REPO/system" || true
```

Repeat the lesson-ID search for every ID in the seed frontmatter. A hit means the lesson is already present; diff before adding. Also search `~/.agents/AGENTS.md` and the bundle rules for the proposed preference or agreement. If the rule already exists, drop the seed line.

4. Copy only the approved files. The guards stop the import instead of overwriting.

```bash
mkdir -p "$REPO/notes/engineering" "$REPO/system"
for f in delivery review-and-acceptance platform-validation git-and-recovery context-and-orchestration; do
  test ! -e "$REPO/notes/engineering/$f.md" || { echo "stop: $f.md exists"; exit 1; }
done
cp memory/memory-seed/notes/engineering/*.md "$REPO/notes/engineering/"

test ! -e "$REPO/system/owner-preferences.md" || { echo "stop: owner-preferences.md exists"; exit 1; }
cp memory/memory-seed/system/owner-preferences.md "$REPO/system/owner-preferences.md"
```

5. Commit with explicit paths. Never use `git add .`.

```bash
git -C "$REPO" add \
  notes/engineering/delivery.md \
  notes/engineering/review-and-acceptance.md \
  notes/engineering/platform-validation.md \
  notes/engineering/git-and-recovery.md \
  notes/engineering/context-and-orchestration.md \
  system/owner-preferences.md
git -C "$REPO" commit -m "memory: import omo-bundle engineering seed"
export IMPORT_SHA="$(git -C "$REPO" rev-parse HEAD)"
```

6. Run `/recompile` and verify the committed tree and the next prompt. Record `$IMPORT_SHA` in the install receipt or the owner's install log. The memory engine commits are locked; a copied file that is not committed is not projected.

## What is copied and what is not

Copied:

- The five notes, into `notes/engineering/`.
- `system/owner-preferences.md`, into `system/`, only after the owner approves the exact text.

Not copied:

- `README.md`, which is the procedure.
- `../agreements-proposal.md`, which is a review artifact. It may be kept at `notes/omo-bundle/agreements-proposal.md` as a reference, but it is not a system file and does not activate anything.
- `system/agreements.md`. The seed never creates or edits it.
- Existing system files such as `persona.md`, `human.md`, `boundaries.md`, `self-aware.md`, `project.md` and `agreements.md`.
- `people/`, `skills/`, `reference/` and `notes/projects/`.
- `evidence/LESSON-REGISTRY.md`, raw session text, project facts, credentials, model identifiers, quota state and one-off platform errors.

## Rollback

Record the pre-import SHA before writing. A safe rollback is a new commit, not a history rewrite.

```bash
git -C "$REPO" revert "$IMPORT_SHA"
# then recompile the prompt
```

If the import is not committed yet, remove only the exact files that were added, after owner approval. Do not run `git clean`, `git reset --hard` or any bulk delete.

If the repository is damaged, restore from the verified bundle into a separate directory and compare its HEAD with `$PRE_IMPORT_SHA`. Do not overwrite the live repository without owner approval.

## Development warning

During bundle development, do not:

- Set `OMO_MEMORY_HOME` to `~/.omo/memory`.
- Copy the seed into the existing identity repository.
- Run `/agreements add` against the live identity.
- Create or edit `system/agreements.md`.
- Treat a test identity as the owner's memory.

The existing identity repository is live memory. Use a fresh test root for every experiment.

## Verification record

Copy this record into the install log or the handoff. Do not claim a step that was not run.

```yaml
memory_seed_import:
  date_utc: <YYYY-MM-DDTHH:MM:SSZ>
  operator: <name>
  target_identity_root: <path>
  pre_import_sha: <sha>
  import_sha: <sha>
  backup_bundle: <path>
  backup_clone_head: <sha>
  notes_in_head: yes | no
  system_file_in_head: yes | no
  memory_command: pass | fail
  recall_check: PASS | UNVERIFIED
  agreements_added: none | <ids>
  rollback_tested: yes | no
```

## Verification status

- 2026-12-09: the isolated import of the five notes and `system/owner-preferences.md` passed. Import commit `b7740816da44e9b837fe2a600ea48615da1eb1c8` (one-shot transient identity) and `da058d38fff885ef4851f16ef30b40b89466fc78` (live-session durable identity) both contain the six files with a clean worktree. Evidence: `../../evidence/MEMORY-SEED-IMPORT.md`.
- Projection into a compiled prompt remains UNVERIFIED. The isolated sessions had no model credentials, so no agent turn started and the system prompt was not captured.
- The live identity was not touched. This seed remains a proposal and has no Owner approval.

Known unverified items:

- Importing this seed into a live identity and projecting it into a prompt was not run. The isolated import passed; projection remains UNVERIFIED.
- The durable identity `/agreements add` commit path was not exercised. An isolated write committed cleanly; a live identity remains unverified.
- The installer's memory-seed copy is a reference copy. It does not import, commit or project the seed.
