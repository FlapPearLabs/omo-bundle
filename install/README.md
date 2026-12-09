# omo-bundle install, uninstall and rollback

The installer is manifest driven. It reads `MANIFEST.json` from the bundle and
never guesses which files belong to the bundle. If the manifest is missing, the
installer exits with code 2 and writes nothing.

Dry-run is the default. Every command that can write needs `--apply`.

## Requirements

- macOS or Linux with `bash`
- Node.js 18 or newer on `PATH` (the shell entry points call one Node engine)
- A bundle root that contains `MANIFEST.json`

The installer does not need `jq`, `rsync`, Python or any third party package.

## Commands

```sh
# Preview a project install. This writes nothing.
install/install.sh --mode project --root /path/to/project

# Install into a project, including the optional hook file and memory seed.
install/install.sh --mode project --root /path/to/project \
  --with-hooks --with-memory-seed --apply

# Preview or apply a global install. Global mode is owner only.
install/install.sh --mode global --with-memory-seed \
  --memory-identity my-identity --apply

# Report same, different or missing for every target. This writes nothing.
install/check-conflicts.sh --mode project --root /path/to/project

# Preview or apply an uninstall.
install/uninstall.sh --receipt /path/to/project/.omo/omo-bundle-install.json
install/uninstall.sh --receipt /path/to/project/.omo/omo-bundle-install.json --apply

# Preview or apply a rollback.
install/rollback.sh --receipt /path/to/project/.omo/omo-bundle-install.json
install/rollback.sh --receipt /path/to/project/.omo/omo-bundle-install.json --apply
```

Exit codes:

| Code | Meaning |
| --- | --- |
| 0 | Command completed, including a clean dry-run |
| 1 | Conflict, refusal or protected modification |
| 2 | Usage error, missing or invalid manifest, invalid receipt |

## Manifest contract

`MANIFEST.json` may put the install list under `install.files` (preferred) or
top level `files`. Each entry needs a source and at least one target. The
`targets` object is preferred; `project_target` and `global_target` are also
accepted.

```json
{
  "schema_version": 1,
  "bundle": "omo-bundle",
  "version": "0.1.0",
  "install": {
    "files": [
      {
        "source": "AGENTS.md",
        "kind": "agents",
        "targets": {
          "project": "AGENTS.md",
          "global": "~/.omo/agent/AGENTS.md"
        }
      },
      {
        "source": "skills/engineering-delivery/SKILL.md",
        "kind": "skill",
        "targets": {
          "project": ".omo/skills/engineering-delivery/SKILL.md",
          "global": "~/.omo/agent/skills/engineering-delivery/SKILL.md"
        }
      },
      {
        "source": "memory/memory-seed/notes/seed.md",
        "kind": "memory-seed",
        "targets": {
          "project": ".omo/memory-seed/notes/seed.md",
          "global": "~/.omo/memory/agents/{memory_identity}/repo/notes/omo-bundle/seed.md"
        }
      }
    ]
  }
}
```

Rules:

- `schema_version` must be `1`.
- `bundle` and `version` must be non-empty strings.
- `source` is a canonical relative path inside the bundle. It must be a regular
  file, not a symbolic link.
- Project targets are canonical relative paths inside the project root.
- Global targets start with `~/` and stay inside `$HOME`.
- The only supported placeholder is `{memory_identity}`, and it is allowed only
  on a global memory-seed target.
- A duplicate target in the same mode is rejected before any write.
- A skill must be declared file by file. If a target skill directory already
  contains a file the manifest does not declare, the install is a conflict.
- `kind` may be omitted and is inferred from the source prefix:
  `AGENTS.md`, `skills/`, `rules/`, `hooks/`, `memory/`, `config/`, otherwise
  `other`. Explicit `kind` is recommended.

Allowed kinds: `agents`, `skill`, `rule`, `hook`, `memory-seed`, `config`,
`other`.

## Target table

| Kind | Project target | Global target | Conflict rule |
| --- | --- | --- | --- |
| `agents` | `<root>/AGENTS.md`; if it exists with different content, write `<root>/AGENTS.override.md` | `~/.omo/agent/AGENTS.md` as a marked block between `<!-- omo-bundle:start -->` and `<!-- omo-bundle:end -->` | Project: identical skips; different AGENTS.md moves to override; a different override aborts. Global: the managed block is appended or replaced, text outside it is preserved |
| `skill` | `<root>/.omo/skills/<name>/...` | `~/.omo/agent/skills/<name>/...` | Identical skips; different content aborts; undeclared files in the skill directory abort |
| `rule` | `<root>/.omo/rules/*.md` | Only when the manifest declares a confirmed global target | Identical skips; different content aborts |
| `hook` | `<root>/.omo/hooks.json` | `~/.omo/agent/hooks.json` | Only with `--with-hooks`; identical skips; different content aborts, merge by hand |
| `memory-seed` | `<root>/.omo/memory-seed/...` | `~/.omo/memory/agents/<identity>/repo/notes/omo-bundle/...` | Only with `--with-memory-seed`; new reference files only; never overwrite, import or commit; the memory repository stays uncommitted |
| `config` | `<root>/.omo/omo.snippet.jsonc` | A reference copy under `~/.omo/agent/omo-bundle/` | Copy as a reference; never merge into `omo.jsonc`; different content aborts |
| `other` (`preferences/`) | `<root>/.omo/preferences/...` | `~/.omo/agent/preferences/...` | Identical skips; different content aborts |
| `other` (`workflows/`) | `<root>/.omo/workflows/...` | `~/.omo/agent/workflows/...` | Identical skips; different content aborts |
| `other` | As declared | As declared | Identical skips; different content aborts |

Global rules: the capability matrix has not confirmed the user-home rules root.
Do not give a rule a global target until that root is confirmed. The installer
honours an explicit global target, so the manifest is the guard here.

## What the installer never touches

- `~/.omo/omo.jsonc` model chains and provider settings
- credentials, cookies or sessions
- another project's files
- any path outside the project root, or outside `$HOME` for global mode
- a symbolic link, or any path whose parent is a symbolic link
- an existing different file, unless the target has an explicit merge rule above

The memory seed is the only file class the installer writes inside a memory
repository. With `--with-memory-seed` in global mode it writes a new reference
file under `~/.omo/memory/agents/<identity>/repo/notes/omo-bundle/`. It never
overwrites, imports or commits existing memory, and it leaves the repository
uncommitted. Project mode writes the same reference files under
`<root>/.omo/memory-seed/` instead.

Hooks are off by default. The memory seed is off by default. Neither is imported
into a runtime automatically.

## Backups and receipt

The receipt path is:

| Mode | Receipt |
| --- | --- |
| project | `<root>/.omo/omo-bundle-install.json` |
| global | `~/.omo/agent/omo-bundle-install.json` |

A receipt records every file the bundle wrote:

```json
{
  "schema_version": 1,
  "bundle": "omo-bundle",
  "version": "0.1.0",
  "mode": "project",
  "root": "/absolute/project",
  "created_at": "2026-12-09T12:00:00.000Z",
  "backup_root": "/absolute/project/.omo/omo-bundle-backups/20261209T120000Z-12345",
  "files": [
    {
      "target": "/absolute/project/.omo/skills/example/SKILL.md",
      "source": "skills/example/SKILL.md",
      "kind": "skill",
      "action": "create",
      "pre_sha256": null,
      "post_sha256": "64 hex characters",
      "backup": null,
      "block_sha256": null
    }
  ],
  "backups": [],
  "skipped": [],
  "directories_created": ["/absolute/project/.omo"]
}
```

Actions:

- `create`: the target did not exist. Uninstall removes it when its hash still
  matches `post_sha256`.
- `append-block`: the target is a shared file with a managed block. Uninstall
  removes only that block after checking `block_sha256`.
- `replace`: reserved for a backed up replacement. Uninstall restores the
  backup when the current hash matches `post_sha256`.

A backup is written before any existing file is modified. Backups live under
the `omo-bundle-backups` directory next to the receipt and are kept after
uninstall or rollback for inspection.

## Uninstall semantics

- Missing target: skip, or restore its backup if one exists.
- Hash equals `post_sha256`: remove the file.
- Hash differs: keep the file and report `modified-since-install`.
- `append-block`: remove the block only if its hash still matches; keep user
  edits outside the block.
- Backups are restored only when the target was removed. A modified target is
  never overwritten by uninstall.
- Only empty directories listed in `directories_created` are removed with
  `rmdir`. There is no recursive deletion.
- The install receipt and the backups stay. An uninstall report is written to
  `<receipt>.uninstall.json` when `--apply` is used.

## Rollback semantics

- Verify every backup hash first. A corrupt or missing backup aborts before any
  write.
- Restore targets whose current hash matches `post_sha256`, or whose target is
  missing.
- Remove files the bundle created when they still match `post_sha256`.
- If any target was modified after install, refuse before writing. The owner can
  inspect the files and re-run with `--force-restore`.
- Empty created directories are removed with `rmdir`.
- A rollback report is written to `<receipt>.rollback.json` when `--apply` is
  used.

## Re-running install

A second install merges the receipt. Files that still match the receipt keep
their original `pre_sha256` and backup, so a later uninstall or rollback returns
to the state before the first install. An identical file that the bundle does
not own is skipped and is not claimed by the new receipt.

A changed skill, rule, config, hook or memory seed is a conflict on re-install.
The installer does not silently update those files.

## Smoke tests

The smoke suite uses a fixture bundle under `/tmp` and a temporary `HOME`. It
never writes to the real `~/.omo`, `~/.agents`, memory repository or project.

```sh
tests/smoke/make-fixture.sh /tmp/omo-bundle-install-fixture
tests/smoke/run.sh
```

Individual checks accept `--bundle <dir>`:

```sh
node tests/smoke/check-structure.mjs --bundle /tmp/omo-bundle-install-fixture/bundle --install-root .
node tests/smoke/check-json.mjs --bundle /tmp/omo-bundle-install-fixture/bundle
node tests/smoke/check-links.mjs --bundle /tmp/omo-bundle-install-fixture/bundle
node tests/smoke/check-tokens.mjs --bundle /tmp/omo-bundle-install-fixture/bundle --min 0 --max 2000
node tests/smoke/check-duplicates.mjs --bundle /tmp/omo-bundle-install-fixture/bundle
node tests/smoke/check-secrets.mjs --bundle /tmp/omo-bundle-install-fixture/bundle
```

`tests/smoke/RESULTS.md` records the commands, exit codes and outputs from the
last run against the fixture.

## Known limits

- The desktop 5.1.84 loader paths are recorded in
  `research/OMO-NATIVE-CAPABILITY-MATRIX.md` as source-verified or unverified in
  places. This installer reproduces the documented paths; it does not prove the
  desktop loader accepts them.
- The global user-home rules root is unconfirmed, so global rules are skipped
  unless the manifest declares an explicit global target.
- Hooks are shipped only with `--with-hooks` and are never merged automatically.
- The installer writes files and receipts, not runtime state. Memory import,
  `/memfs`, `/recompile` and hook trust remain explicit runtime steps. The
  installer does not commit the memory repository.
- Windows is out of scope for these shell entry points.
