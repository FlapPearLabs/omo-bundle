---
name: native-platform-validation
description: Use when a claim depends on a real device, a real operating system, a native browser or login, a platform scheduler, or when CI and fixture results must be separated from real-platform evidence.
---

# Native Platform Validation

This is the routing layer between a platform claim and the evidence that can support it. It names the real surface, runs the production path, captures exact evidence and bounds the claim with explicit `UNVERIFIED` gaps. It does not copy the bodies of `review-work`, `code-review`, `omo-native-gate-reviewer`, `tdd`, `huashu-mac-use` or `visual-qa`.

## When to use

- A claim depends on Windows or macOS scheduling, a service manager, a login item or a task scheduler.
- A real device, a real OS version, a real filesystem or a permission model is part of the claim.
- A real login, a browser profile, a cookie handoff or a native app UI is required.
- A CI result is being used to stand in for a platform behavior.
- A fixture E2E passed and someone wants to call it real acceptance.

## When not to use

- A pure unit test proves the invariant and no platform path is involved.
- The behavior is platform-neutral and a cross-platform test already covers it.
- The change is documentation only.
- A one-line answer, a pure lookup or a mechanical edit with an existing command.
- You only need to record an existing `UNVERIFIED` gap and make no new platform claim.

## Preconditions

- The claim in one falsifiable sentence.
- The supported platform matrix and the exact OS versions.
- The real surface: device, host, browser, account or scheduler.
- The approved access path for that surface.
- A production build or an exact commit SHA, not a test-only entry point.
- A fixture baseline and a CI baseline for comparison.
- A scratch directory for artifacts, logs and screenshots.
- A no-production-change rule. Any state change needs owner approval.
- If the real surface is missing, stop at `UNVERIFIED` and write the exact next step. Do not fake a PASS.

## Scale modes

| Mode | Choose when | What this skill adds | What it skips |
| --- | --- | --- | --- |
| LIGHT | One platform-neutral invariant, no platform path | A targeted test and a one-line evidence note | Device matrix, real login, scheduler proof |
| STANDARD | One platform claim on one real surface | Claim record, real run, artifact hash, fixture comparison | Multi-platform matrix, adversarial review |
| COMPLEX | Two or more platforms, scheduling, real login, long run, release gate | Full matrix, independent review, adversarial probes, owner field acceptance | Nothing the project risk tier requires |

Rules:

- A higher project risk tier wins. The mode can add process, never remove a gate.
- Do not force the COMPLEX path on a LIGHT task.
- If the mode is unclear, start at STANDARD and downgrade after the first read.

## Evidence classes

| Class | What ran | What it can prove | What it cannot prove |
| --- | --- | --- | --- |
| Fixture | Synthetic transport, fake clock, temporary home or a stub | Logic, contract and error handling | Any real platform behavior |
| CI | One runner image and one job | Build, test suite and job configuration on that image | A real device, a real scheduler or a real login |
| Real device | A physical device or VM with the target OS and the production build | The platform path on that device and OS | A different OS, a different device or field data |
| Production | A live account, live data and the owner present | Field acceptance for that account and environment | A different account, a different environment or a repeatable global result |
| Code reading | No execution | A hypothesis about the code | Executed behavior |

Rules:

- Label the class on every row. A fixture or CI row is never labeled `real`.
- A `PROVEN` verdict is valid only for the class that actually ran.
- A sample is not a census. A single device run is one device.
- A code-reading conclusion is not a test result.
- Manual evidence never stands in for automated evidence, and automated evidence never stands in for field acceptance.

## Platform-specific behavior

| Area | macOS | Windows | Check |
| --- | --- | --- | --- |
| Scheduling | `launchd` plist, `launchctl print gui/<uid>/<label>`, one real fire | Task Scheduler XML, `schtasks /Query`, `Get-ScheduledTask`, one real fire | The scheduler entry plus a real run timestamp, not the config file alone |
| Paths | Case-sensitive by default on APFS, `/` separator, symlinks | Case-insensitive by default, `\` separator, long paths, drive letters | The exact path the product uses, including spaces and Unicode |
| Process | File locks, atomic replace, permissions, signals | File locks, sharing modes, antivirus interference, service session | The real error code and the real retry path |
| Environment | Shell versus GUI environment, launchd environment, locale | Task Scheduler user context, service session, environment block | The environment the scheduler or the GUI actually provides |
| Browser and login | Independent profile, cookie store, keychain, 2FA | Independent profile, cookie store, credential manager, 2FA | A new process calls the API after the browser closes |
| Time | Time zone, DST, sleep and wake, midnight crossing | Time zone, DST, sleep and wake, midnight crossing | A run that crosses the boundary, not only a clock mock |

## Minimal steps

1. **State the claim.** Use `read` for the ticket, spec and platform matrix, and `write` to create one evidence record per claim. Write a claim that can be false: platform, behavior, expected result and the surface that must prove it.
2. **Pick the real surface.** Use `read` for the supported platform matrix. Use `bash` to probe macOS or Linux (`uname -a`, `sw_vers`). For a Windows host, use the approved SSH or RDP path recorded by the project and run the host's own probe (`systeminfo`, `ver`, `Get-ComputerInfo`). Do not invent a host, an account or a credential.
3. **Prepare an isolated environment.** Use `bash` to create a temporary home, profile or scheduler label. Use `write` for test config. Use `huashu-mac-use` when the path is a macOS native app. Use `browser` or `ego-browser` when the path is a real browser. Do not use the owner's daily browser profile or a production database.
4. **Run the production path.** Use `bash` for the real command and `monitor` for a long run. Use `task` and `task_output` when a platform run must be delegated. Run the production build or the exact candidate SHA, not a test-only entry point. If the run fails, use `diagnosing-bugs` to build a failing feedback loop and `tdd` to repair, then return to step 2.
5. **Capture exact evidence.** Use `bash` to record `date -u`, `git rev-parse HEAD`, the command, the exit code and `shasum -a 256 <artifact>`. Use `write` for the record. Use `huashu-mac-use` for a native window screenshot and `visual-qa` for a visual review. Never write a cookie, token, header or password in the record.
6. **Compare with fixture and CI.** Use `read` on the fixture record and the CI job result, and `write` to record the delta. Use `code-review` when the comparison changes a code verdict. A CI green does not close a platform claim.
7. **Request an independent review.** Use `review-work` for the gate, `code-review` for the code and spec axis, and `omo-native-gate-reviewer` for a high-risk fresh-context verdict. Use `visual-qa` when the claim is visual. The reviewer is not the implementer.
8. **Bound the claim.** Use `write` to set `PROVEN`, `FAIL` or `UNVERIFIED`. For every gap, write the exact next step: host, command, expected output and who must act. Use `verified-evidence-archive` when the artifacts are volatile.

## Native tools and existing skills

| Tool or skill | Purpose in this flow |
| --- | --- |
| `review-work` | Post-implementation gate on the real surface |
| `code-review` | Two-axis review of the code and the acceptance criteria |
| `omo-native-gate-reviewer` | Fresh-context reviewer for a high-risk platform gate, when configured |
| `tdd` | Failing test first when a platform run finds a defect |
| `diagnosing-bugs` | Build a failing feedback loop before a platform fix |
| `huashu-mac-use` | macOS native app control, window capture, click and type, background or foreground |
| `visual-qa` | Visual correctness and screenshot review |
| `browser` | Real browser session, login state, form, screenshot and web QA |
| `ego-browser` | Default browser operations when the task starts from the user's browser |
| `github-workflows` | CI job result, runner label and annotation |
| `verified-evidence-archive` | Preserve volatile artifacts and bind them to a SHA |
| `task`, `task_send`, `task_output`, `task_cancel` | Spawn and steer a platform run or an independent reviewer |
| `bash`, `monitor` | Run commands, watch long runs and capture output |
| `read`, `write`, `edit` | Read the claim, write the record and repair the cause |
| Approved SSH or RDP path | Reach the Windows host. Use `bash` for SSH and the host's own tools for GUI. |

Probe each skill by name before use. If a skill is missing, record `SKILL_UNAVAILABLE` and use the fallback in the Degradation section. Do not copy a replacement body.

## Output format

Write one evidence record per claim.

Required fields:

- `claim`: the falsifiable sentence.
- `claim_type`: `logic`, `platform` or `field`.
- `platform`: macOS, Windows, Linux or the exact target.
- `os`: the exact OS name and version.
- `device`: the device, host or runner identifier.
- `surface`: `fixture`, `ci`, `real-device` or `production`.
- `sha`: the full commit SHA of the build or the candidate.
- `build`: the build command and the binary path.
- `command`: the run command.
- `start_utc` and `end_utc`: the real timestamps.
- `exit`: the process exit code.
- `output`: the decisive lines.
- `artifact`: the path to the log, screenshot or report.
- `artifact_sha256`: the hash of the artifact.
- `comparison`: the fixture and CI baseline, or `none`.
- `reviewer`: the independent reviewer, or `PENDING`.
- `verdict`: `PROVEN`, `FAIL` or `UNVERIFIED`.
- `gaps`: every open item with its exact next step.

A claim with no row is not evidence. A row with a missing field is `UNVERIFIED`.

## Acceptance

The platform claim is accepted only when these checks pass:

- Every required field above is present and non-empty. `grep -E '^(claim|claim_type|platform|os|device|surface|sha|build|command|start_utc|end_utc|exit|output|artifact|artifact_sha256|comparison|reviewer|verdict|gaps):' <record>` returns one line per field.
- `git rev-parse HEAD` equals the `sha` in the record.
- `test -f <artifact>` passes and `shasum -a 256 <artifact>` equals `artifact_sha256`.
- A `claim_type: platform` row has `surface: real-device` or `surface: production`. A `claim_type: field` row has `surface: production`. A `claim_type: logic` row may use `fixture` or `ci`.
- A `surface: fixture` or `surface: ci` row is never labeled `PROVEN` for a platform or field claim.
- A scheduling row includes the scheduler query and one real fire timestamp, not only the plist or XML.
- A login row includes a new-process API call after the browser closes and no cookie, token or header.
- A visual row includes a screenshot path and a `visual-qa` review.
- Every `UNVERIFIED` row has an exact next step with host, command and expected output.
- The independent reviewer is not the implementer. A missing reviewer leaves the `reviewer` field `PENDING`, and the claim cannot be `PROVEN` when the risk tier requires an independent review.

Paste the command output into the record. A check that was not run is `UNVERIFIED`, not `PROVEN`.

## Stop conditions

Stop and report when:

- The real surface is unavailable. Write `UNVERIFIED` and the exact next step. Do not fake a PASS.
- The only credential is a production credential or the owner's personal profile.
- The run would change production state, a live schedule, a live database or a real account.
- The platform run fails twice with the same signature. Use the repair loop or stop.
- The evidence would require a secret in the record. Stop and redact.
- The claim needs a platform outside the supported matrix.
- The owner must approve access, a paid resource or a public action.
- The evidence contradicts the claim and the fix is out of scope.

## Degradation

- **No Windows host:** record `UNVERIFIED`, give the exact `schtasks /Query` or `Get-ScheduledTask` command and the expected output, and name the owner or next agent who must run it.
- **No macOS UI access:** record `SKILL_UNAVAILABLE` for `huashu-mac-use`, use the CLI path and a screenshot from the available surface, and mark any GUI claim `UNVERIFIED`.
- **No `visual-qa`:** keep the screenshot, record a human review request, and mark the visual claim `UNVERIFIED`.
- **No `review-work`:** use `code-review` and a fresh `task` reviewer. Record the substitution.
- **No `omo-native-gate-reviewer`:** use `code-review` and a fresh `task` child. If no independent verdict exists, `PENDING`.
- **No `browser` or `ego-browser`:** the owner may perform the login in a real browser. The agent records the handoff and the post-login new-process call. Mark the automation step `SKILL_UNAVAILABLE`.
- **No `verified-evidence-archive`:** keep the raw artifacts, record their paths and hashes, and mark the archive step `UNVERIFIED`.

## References

- [Evidence record](references/evidence-record.md): the record template, the consistency check and the redaction rules.
- [Platform matrix](references/platform-matrix.md): macOS, Windows and Linux surfaces, scheduling, paths, process, environment and time.
- [Login and browser](references/login-and-browser.md): real login, browser isolation, post-login proof and secret handling.
