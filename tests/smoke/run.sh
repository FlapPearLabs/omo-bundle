#!/usr/bin/env bash
set -u
set -o pipefail

REPO_ROOT="$(CDPATH= cd -- "$(dirname -- "${BASH_SOURCE[0]}")/../.." && pwd)"
FIXTURE_ROOT="${OMO_BUNDLE_FIXTURE_ROOT:-/tmp/omo-bundle-install-fixture}"
BUNDLE="$FIXTURE_ROOT/bundle"
FAILURES=0

run() {
  local label="$1"
  shift
  printf '\n== %s ==\n' "$label"
  set +e
  "$@"
  local code=$?
  set -e
  printf 'exit=%s\n' "$code"
  if [ "$code" -ne 0 ]; then
    FAILURES=$((FAILURES + 1))
  fi
}

if [ ! -f "$BUNDLE/MANIFEST.json" ]; then
  printf 'fixture missing, creating %s\n' "$FIXTURE_ROOT"
  "$REPO_ROOT/tests/smoke/make-fixture.sh" "$FIXTURE_ROOT" || exit 1
fi

for script in \
  "$REPO_ROOT/install/install.sh" \
  "$REPO_ROOT/install/uninstall.sh" \
  "$REPO_ROOT/install/rollback.sh" \
  "$REPO_ROOT/install/check-conflicts.sh" \
  "$REPO_ROOT/tests/smoke/run.sh" \
  "$REPO_ROOT/tests/smoke/make-fixture.sh" \
  "$REPO_ROOT/tests/smoke/test-install-roundtrip.sh"; do
  run "bash -n ${script#"$REPO_ROOT/"}" bash -n "$script"
done

for script in "$REPO_ROOT"/install/lib/*.mjs "$REPO_ROOT"/tests/smoke/*.mjs; do
  run "node --check ${script#"$REPO_ROOT/"}" node --check "$script"
done

run "structure" node "$REPO_ROOT/tests/smoke/check-structure.mjs" --bundle "$BUNDLE" --install-root "$REPO_ROOT"
run "json" node "$REPO_ROOT/tests/smoke/check-json.mjs" --bundle "$BUNDLE"
run "links" node "$REPO_ROOT/tests/smoke/check-links.mjs" --bundle "$BUNDLE"
run "links (install docs)" node "$REPO_ROOT/tests/smoke/check-links.mjs" --bundle "$REPO_ROOT/install"
run "tokens" node "$REPO_ROOT/tests/smoke/check-tokens.mjs" --bundle "$BUNDLE" --min 0 --max 2000
run "duplicates" node "$REPO_ROOT/tests/smoke/check-duplicates.mjs" --bundle "$BUNDLE"
run "secrets (fixture)" node "$REPO_ROOT/tests/smoke/check-secrets.mjs" --bundle "$BUNDLE"
run "secrets (install)" node "$REPO_ROOT/tests/smoke/check-secrets.mjs" --bundle "$REPO_ROOT/install"
run "secrets (smoke)" node "$REPO_ROOT/tests/smoke/check-secrets.mjs" --bundle "$REPO_ROOT/tests/smoke"
run "install round-trip" "$REPO_ROOT/tests/smoke/test-install-roundtrip.sh"

printf '\n'
if [ "$FAILURES" -ne 0 ]; then
  printf 'SMOKE FAILED: %s failing step(s)\n' "$FAILURES"
  exit 1
fi
printf 'SMOKE PASSED\n'
