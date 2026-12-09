# Changelog

All notable changes to `omo-bundle` are recorded here. The format is inspired by Keep a Changelog, and the version follows semantic versioning. This file describes an assembly snapshot, not a release announcement.

## [0.1.0] - 2026-12-09

### Added

- **Native capability research.** `research/OMO-NATIVE-CAPABILITY-MATRIX.md` records 63 capability rows, 25 rows with a PASS command and 42 verified commands in the appendix. It separates the desktop build `omo 5.1.84 / senpi 2026.11.23` from the standalone CLI `omo 5.1.58 / senpi 2026.11.2-1`, marks the 5.1.58-only findings `UNVERIFIED_FOR_DESKTOP`, and records 36 UNVERIFIED items.
- **Native command experiments.** `research/NATIVE-COMMAND-EXPERIMENTS.md` exercises 11 memory commands in isolated memory homes, carries a seven-ID request through `/reflect` and `/dream`, records 16 `memory.auto_identity` cases, and documents the real `reflection-run-156` 429 and 403 park. A successful end-to-end reflection or dream remains unverified.
- **Four research notes.** `research/notes/A-native-memory.md`, `B-session-read.md`, `C-rules-skills-hooks.md` and `D-existing-tools.md` record the native memory, session, rules/skills/hooks and existing-tool evidence.
- **Session evidence.** Seven session analyses are in `evidence/sessions/`, with coverage and locator checks in `evidence/SESSION-COVERAGE.md` and `evidence/SKIM-COVERAGE.md`. Two independent review rounds are in `evidence/SESSION-REVIEW.md` and `evidence/SESSION-REVIEW-2.md`. Both rounds returned `CHANGES-REQUIRED`. The repairs are recorded in `evidence/SESSION-REVIEW-RESOLUTION.md` (20 fixed, 17 downgraded, 2 deferred) and `evidence/SESSION-REVIEW-RESOLUTION-2.md` (28 fixed, 0 downgraded, 1 deferred). The lesson registry is committed in `evidence/LESSON-REGISTRY.md` with 79 lessons (73 active, 1 deferred, 5 obsolete), A12/B24/C19/D15/E3/F5/G1; the synthesis review corrections are in `evidence/SYNTHESIS-REVIEW-RESOLUTION.md` and commit `00d7706`.
- **Independent matrix review and repair.** `evidence/MATRIX-REVIEW.md` samples 18 matrix rows and the appendix and returns `CHANGES-REQUIRED`. `research/MATRIX-REVIEW-RESOLUTION.md` maps every finding and reports 33 fixed, 7 downgraded and 0 deferred. The revised matrix records 25 PASS rows, 42 appendix commands and 36 UNVERIFIED items.
- **Manifest-driven installer.** `install/install.sh`, `install/uninstall.sh`, `install/rollback.sh` and `install/check-conflicts.sh` share `install/lib/bundle-install.mjs`. Dry-run is the default, every write needs `--apply`, a backup and a receipt are written before a modification, and uninstall removes only files whose hashes still match the receipt.
- **Install smoke suite.** `tests/smoke/` checks structure, JSON, links, token budget, duplicate IDs and secrets, and runs an install, re-install, conflict, uninstall, modified-file, rollback and global managed-block round trip against a synthetic fixture. The recorded result in `tests/smoke/RESULTS.md` is `SMOKE PASSED`.
- **Read-only session tools.** `tools/session-extract.mjs` and `tools/session-skim.mjs` parse session JSONL without modifying the source and write only to a scratch directory.
- **Manifest builder.** `tools/build-manifest.mjs` is a dependency-free Node script. It scans the tree, excludes `.git`, `.omo`, `dist`, `node_modules`, secret-like files and temporary files, computes SHA256 for every listed file, classifies the path, reads an optional target map, parses the matrix for native compatibility and limitations, refuses unclassified content under `skills/`, `rules/`, `hooks/`, `memory/` or `config/`, and writes `MANIFEST.json`.
- **Manifest inventory.** `MANIFEST.json` records `schema_version`, name, version `0.1.0`, runtime versions, the current file inventory, the load map, the install modes, the matrix-derived native compatibility lists, the UNVERIFIED limitations, the verified limitations, the source evidence and the content-completeness fields (`missing_planned_files: []`, `missing_planned_directories: []`).
- **Entry documentation.** `README.md` records what the bundle is, what it is not, compatibility, quick start, contents, usage, reuse, new work, verification, known limitations, versioning and provenance. It states which content is present and which is completed by other units.

### Changed

- The install engine is now the single owner of install, uninstall, rollback and conflict behavior. The shell entry points only forward to it.
- The manifest is the only file list the installer trusts. A missing or malformed manifest aborts before any write.
- The design keeps hooks off by default, keeps the memory seed as a copy rather than an import, and never edits `~/.omo/omo.jsonc` or the live memory repository.
- Model routing is described as policy by risk tier and profile, not as a permanent model list.

### Verified

- `node tools/build-manifest.mjs` exits 0 on the current tree and writes `MANIFEST.json`.
- `node -e "JSON.parse(require('fs').readFileSync('MANIFEST.json','utf8'))"` passes.
- Every file in the manifest has a SHA256.
- The builder fails before writing when a file under `skills/` has no valid skill directory or no `SKILL.md`.
- The install smoke round trip recorded in `tests/smoke/RESULTS.md` passed with every step at exit 0.
- The capability matrix and the native command experiments were produced with read-only inspection of the installed runtimes. The real global configuration, memory repository and session files were not modified.

### Known gaps in this snapshot

- `AGENTS.md`, `rules/`, `preferences/`, the six `skills/`, `workflows/`, `memory/memory-seed/`, `memory/agreements-proposal.md`, `config/omo.snippet.jsonc` and `tests/scenarios/` are present. `MANIFEST.json` records `content_complete: true` with no missing planned file or directory.
- The lesson registry, conflict resolution and final synthesis review are present. The two session review rounds returned `CHANGES-REQUIRED`; their resolution records are present, with 2 deferred items in round 1 and 1 optional deferred item in round 2. The registry correction is committed at `00d7706`.
- The matrix review corrections are applied in the revised matrix and recorded in `research/MATRIX-REVIEW-RESOLUTION.md`. The original review remains as the finding record. The four runtime paths U34-U37 are registered as product evidence gaps, not as open review corrections.
- Native loading is PASS for `AGENTS.md`, the config snippet and the two skills exercised in `tests/smoke/native-load-evidence.md`; the other four skills are PENDING. The rules were 18 IDs at `5d10b68`; `dcb671b` added ENG-007/QUAL-007 and the B1 patch `9d71fe8`/`70dc5b2` added QUAL-008/009/010/GIT-007, for 24 unique IDs, and the native load is re-run in the final acceptance. The eight replay scenarios are in `evidence/SCENARIO-QA.md`; after `dcb671b`, 02, 03 and 06 are 6/6 in the content conformance replay, and the blind fresh-context gate remains UNVERIFIED. The 17-point matrix in `evidence/ACCEPTANCE-REPORT.md` was 16 PASS, 1 FAIL at `00d7706`; the memory import was fixed at `749b52e`, and the final run is recorded at the SHA it names. The design review blockers B1/B2/B3 were fixed at `70dc5b2`, `f33cab1` and `0d3e3a8`; S2/S3 at `68852d3`, S4/N2 at `64e5532`, S1/N3/N4/N5 at `dcc696f`, and S6 at `00d7706`; the focused re-review is recorded in `evidence/DESIGN-REVIEW-RESOLUTION.md`.
- The desktop 5.1.84 loader acceptance of every installed path is not proven.
- A successful end-to-end reflection or dream on a real historical session is not verified.
- Hook runtime execution, hook trust and project-level hooks were not exercised.
- E2EE memory sync state and desktop loading of user `extensions/*.ts` remain unknown.
- No release tag exists. The packaging step writes `dist/omo-bundle-0.1.0.zip` and `dist/omo-bundle-0.1.0.zip.sha256`; the SHA256 file is the authoritative hash for the candidate.
