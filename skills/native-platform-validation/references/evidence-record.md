# Evidence record reference

This file supports `native-platform-validation`. It holds the record template, the consistency check and the redaction rules.

## 1. Record template

```yaml
claim: "<one falsifiable sentence>"
claim_type: "<logic|platform|field>"
platform: "<macOS|Windows|Linux|exact target>"
os: "<name and version>"
device: "<device, host or runner identifier>"
surface: "<fixture|ci|real-device|production>"
sha: "<full commit SHA>"
build: "<build command and binary path>"
command: "<run command>"
start_utc: "<UTC timestamp>"
end_utc: "<UTC timestamp>"
exit: <integer>
output: "<decisive lines>"
artifact: "<path>"
artifact_sha256: "<hash>"
comparison: "<fixture and CI baseline, or none>"
reviewer: "<independent reviewer, or PENDING>"
verdict: "<PROVEN|FAIL|UNVERIFIED>"
gaps: "<item; host; command; expected output; owner>"
```

## 2. Consistency check

Run these checks before accepting a record:

- `grep -E '^(claim|claim_type|platform|os|device|surface|sha|build|command|start_utc|end_utc|exit|output|artifact|artifact_sha256|comparison|reviewer|verdict|gaps):' <record>` returns one line per field.
- `git rev-parse HEAD` equals `sha`.
- `test -f <artifact>` passes.
- `shasum -a 256 <artifact>` equals `artifact_sha256`.
- A `claim_type: platform` row has `surface: real-device` or `surface: production`.
- A `claim_type: field` row has `surface: production`.
- A `claim_type: logic` row may use `fixture` or `ci`.
- A `surface: fixture` or `surface: ci` row is not `PROVEN` for a platform or field claim.
- Every `UNVERIFIED` row has a host, command, expected output and owner in `gaps`.

A small `awk` check can reject the common mismatch:

```sh
awk -F': ' '
  /^claim_type:/ {t=$2}
  /^surface:/ {s=$2}
  /^verdict:/ {v=$2;
    if (t=="platform" && s!="real-device" && s!="production") print "INVALID: platform claim on " s;
    if (t=="field" && s!="production") print "INVALID: field claim on " s;
    if (t=="platform" && v=="PROVEN" && (s=="fixture" || s=="ci")) print "INVALID: " s " marked PROVEN for a platform claim";
  }
' <record>
```

No `INVALID` line means the record is consistent. The check does not prove the run happened; it only rejects a category mismatch.

## 3. Redaction

Never write:

- A cookie, token, session id, authorization header or password.
- A full browser profile path that contains a user name.
- A private key, a seed phrase or a recovery code.
- A production connection string or a live database path.
- A real account name when a label is enough.

Use `<redacted>`, `<account-label>` and `<host-label>`. The evidence record is not a secret store.

## 4. Evidence classes

| Surface | What it proves | What it does not prove |
| --- | --- | --- |
| `fixture` | Logic, contract and error handling | Real platform behavior |
| `ci` | Build and tests on that runner image | A real device or a real scheduler |
| `real-device` | The platform path on that device and OS | A different OS or field data |
| `production` | Field acceptance for that account and environment | A different account or environment |

## 5. Verdict

- `PROVEN`: the named command ran on the named surface and met the claim.
- `FAIL`: the command ran and the claim is false on that surface.
- `UNVERIFIED`: the command did not run, the surface is missing or the evidence does not cover the claim.

Never use `PASS` in this record. `PROVEN` is scoped to the claim and the surface.
