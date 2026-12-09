# Platform matrix reference

This file supports `native-platform-validation`. It lists the platform-specific behaviors that a real run must cover.

## 1. macOS

| Area | What to check | Evidence |
| --- | --- | --- |
| Scheduling | `launchd` label, plist path, `launchctl print gui/<uid>/<label>`, `launchctl list` | Scheduler query, one real fire timestamp and the log line |
| Permissions | Full disk access, automation permission, keychain access | The permission state and the exact denial text |
| Paths | APFS case sensitivity, `/` separator, symlinks, Unicode | The path the product uses, with spaces and Unicode |
| Process | File locks, atomic replace, signals, child lifetime | The real error code and the retry result |
| Environment | GUI versus shell, launchd environment, locale | The environment block the scheduled process sees |
| Time | Time zone, DST, sleep and wake, midnight crossing | A run that crosses the boundary |

## 2. Windows

| Area | What to check | Evidence |
| --- | --- | --- |
| Scheduling | Task Scheduler name and path, `schtasks /Query /TN "<name>" /V /FO LIST`, `Get-ScheduledTask`, `Get-ScheduledTaskInfo` | Scheduler query, one real run and the task history timestamp |
| Permissions | User context, highest privileges, service session, antivirus | The exact error and the security log line |
| Paths | Case-insensitive by default, `\` separator, drive letters, long paths, reserved names | The exact product path and the failure text |
| Process | File sharing modes, file locks, atomic replace, child lifetime | The real error code and the retry result |
| Environment | Task Scheduler user context, service session, environment block | The environment the task actually sees |
| Time | Time zone, DST, sleep and wake, midnight crossing | A run that crosses the boundary |

## 3. Linux

| Area | What to check | Evidence |
| --- | --- | --- |
| Scheduling | systemd timer or cron entry, `systemctl list-timers`, `crontab -l` | Scheduler query and one real fire |
| Permissions | User and group, file mode, SELinux or AppArmor | The exact denial text |
| Paths | Case sensitivity, `/` separator, symlinks, mount options | The exact product path |
| Process | File locks, signals, child lifetime, container limits | The real error code and the retry result |
| Environment | Login shell versus service environment, locale | The environment the service sees |
| Time | Time zone, DST, sleep and wake, midnight crossing | A run that crosses the boundary |

## 4. Cross-platform rules

- One platform proof does not transfer to another platform.
- A CI runner is one environment for one OS image. It is not a real device.
- A scheduler config file is not a real fire. Show the fire.
- A compile success is not a runtime success.
- A path that works with ASCII may fail with Unicode or spaces. Test the product path.
- A file that is atomic on one filesystem may not be atomic on another. Test the real target.
- A test that is gated to one platform must be classified as platform-exclusive, platform-equivalent or must-run-on-both. Do not delete a cross-platform business test to fix a compile error.

## 5. CI versus real

| Check | CI | Real device |
| --- | --- | --- |
| Build | Yes, on the runner image | Yes, on the real OS |
| Unit and integration tests | Yes, if the job runs them | Yes, if the suite runs |
| Real scheduler | No | Yes |
| Real login | No | Yes, with the owner or a real browser |
| Real filesystem and permissions | The runner's filesystem only | The target filesystem |
| Real time zone and sleep behavior | No | Yes |
| Field data | No | Only in a production run |

A CI job that cancels in seconds with zero steps is not a run. Read the job annotation before counting it.
