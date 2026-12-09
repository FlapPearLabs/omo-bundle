---
description: "Platform validation: real surfaces, target hosts, fixture shape, measurement boundaries and detector proof."
scope: global
source_lessons: [L-REAL-SURFACE-01, L-PLATFORM-TRUTH-01, L-CI-ENV-01, L-REAL-PLATFORM-01, L-FIXTURE-SHAPE-01, L-PLATFORM-CONST-01, L-PLATFORM-SAFETY-01, L-BUILD-CACHE-01, L-MEASUREMENT-01, L-REAL-PARAM-01, L-SAMPLING-01, L-DETECTION-PROOF-01, L-WINDOWS-API-01, L-ERROR-REASON-01]
status: active
---

# Platform validation

Baseline boundary: the team baseline already owns evidence honesty. This note adds the platform surface, payload and measurement details that turn a claim into a check.

## Use the shipped surface

- Build the production binary, list the command, run one real invocation in an isolated home and assert the behavior. For a long-running path, assert the process actually entered it. Copy the binary outside the build checkout and run it once. Fixture-only evidence stays labelled as fixture evidence (L-REAL-SURFACE-01).
- List the platform-gated code, run it on a real target host with the same SHA and toolchain, and record OS, architecture and toolchain. Explain every ignored test and compare test names across platforms. CI is a reproducible gate, not proof of behavior on the other platform (L-PLATFORM-TRUTH-01).

## Treat CI as a gate

- Read the job annotation and step count. A zero-step job is never-ran, not a failure and not a pass. Probe supported runner labels instead of guessing. When cloud CI is unavailable, use local native execution only with owner authorization, mark it LOCAL_NATIVE_CI_EQUIVALENT, and preserve the cloud red (L-CI-ENV-01).
- When the owner provides a real machine, run the full suite there instead of waiting for CI. Use local native execution in place of cloud CI only with explicit authorization, the same SHA and tree, and the local-equivalence label. A real machine does not replace a real business slot (L-REAL-PLATFORM-01).

## Keep fixtures honest

- Derive a fixture from a real, redacted response. Keep the original type, format, timezone and null shape. Add a case where each optional field is absent. If the production sample is unavailable, mark the path unverified instead of inventing a shape (L-FIXTURE-SHAPE-01).
- Fix platform constants by class. Search the whole repository for the constant and its formatted text, fix every classifier in one pass, match exact tokens, and add cfg-gated tests for the real branches (L-PLATFORM-CONST-01).
- Reproduce a platform-path finding on the target platform before deciding it is Low or deferred. One symptom gets one classification across review and real-machine channels. Capacity, permission and security guards fail closed when identification fails, and the refusal reason is derived from the error code or prefix (L-PLATFORM-SAFETY-01).

## Control the build and the measurement

- Use one fixed target directory for the default channel and one for the fixture channel. Do not create a target per ticket. A shared-cache failure is not a code defect until the same worktree passes in an isolated target, and the shared cache needs a space budget (L-BUILD-CACHE-01).
- Declare the measurement domain. Filter window statistics by the window start. Use the recorded end time for a finished interval, not the current time. Recompute at least one business value by hand from raw samples, and do not attribute whole-volume growth to the product (L-MEASUREMENT-01).
- Measure each external endpoint's worst case, set defaults with strict margins, and encode watchdog > round > per-request timeout as a test. Repeat two or three rounds before calling a shard size or timing value stable. One success is one pass, not a verified parameter (L-REAL-PARAM-01).
- Keep the sample period below one third of the object's lifetime. Use a positive control that the object was present at sample time, and never report an empty pid, rss or cpu column as low usage (L-SAMPLING-01).
- Prove a watcher, alert, gate or redaction scan can fire before trusting a negative or green result. Use the producer's real file and line format, inject a synthetic event, and confirm it wakes the session. For a predicted threshold, attach a numeric latch in the same turn (L-DETECTION-PROOF-01).

## Read platform facts and errors

- On Windows, pass a directory path to GetDiskFreeSpaceExW. A file or missing path gives os error 267. Do not rely on os.O_NOFOLLOW; use the platform abstraction. Close a handle before unlinking, or use FILE_SHARE semantics, and add real Windows regression tests (L-WINDOWS-API-01).
- Read errors[].reason and errors[].message before outer status fields. If they conflict, prefer the field closest to the failure point and state the priority in the report (L-ERROR-REASON-01).
