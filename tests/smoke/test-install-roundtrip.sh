#!/usr/bin/env bash
set -euo pipefail

REPO_ROOT="$(CDPATH= cd -- "$(dirname -- "${BASH_SOURCE[0]}")/../.." && pwd)"
FIXTURE_ROOT="${OMO_BUNDLE_FIXTURE_ROOT:-/tmp/omo-bundle-install-fixture}"
BUNDLE="$FIXTURE_ROOT/bundle"
INSTALL="$REPO_ROOT/install/install.sh"
UNINSTALL="$REPO_ROOT/install/uninstall.sh"
ROLLBACK="$REPO_ROOT/install/rollback.sh"
CHECK="$REPO_ROOT/install/check-conflicts.sh"

fail() {
  printf 'FAIL %s\n' "$*" >&2
  exit 1
}

pass() {
  printf 'ok   %s\n' "$*"
}

assert_exists() {
  [ -e "$1" ] || fail "expected to exist: $1"
}

assert_absent() {
  if [ -e "$1" ] || [ -L "$1" ]; then
    fail "expected absent: $1"
  fi
}

assert_eq() {
  [ "$1" = "$2" ] || fail "expected '$2', got '$1' ($3)"
}

assert_contains() {
  case "$1" in
    *"$2"*) ;;
    *) fail "$3: missing '$2' in output" ;;
  esac
}

sha256_file() {
  if command -v shasum >/dev/null 2>&1; then
    shasum -a 256 "$1" | awk '{print $1}'
  else
    sha256sum "$1" | awk '{print $1}'
  fi
}

expect_ok() {
  local label="$1"
  shift
  set +e
  OUT="$("$@" 2>&1)"
  local code=$?
  set -e
  if [ "$code" -ne 0 ]; then
    printf '%s\n' "$OUT"
    fail "$label exited $code"
  fi
  pass "$label"
}

expect_fail() {
  local label="$1"
  local expected="$2"
  shift 2
  set +e
  OUT="$("$@" 2>&1)"
  local code=$?
  set -e
  if [ "$code" -ne "$expected" ]; then
    printf '%s\n' "$OUT"
    fail "$label exited $code, expected $expected"
  fi
  pass "$label (exit $code)"
}

verify_receipt() {
  local receipt="$1"
  local count="$2"
  node -e '
const fs = require("fs");
const crypto = require("crypto");
const receipt = JSON.parse(fs.readFileSync(process.argv[1], "utf8"));
const expected = Number(process.argv[2]);
if (receipt.schema_version !== 1) throw new Error("schema_version");
if (receipt.files.length !== expected) throw new Error(`expected ${expected} files, got ${receipt.files.length}`);
const seen = new Set();
for (const file of receipt.files) {
  if (seen.has(file.target)) throw new Error(`duplicate target ${file.target}`);
  seen.add(file.target);
  const hash = crypto.createHash("sha256").update(fs.readFileSync(file.target)).digest("hex");
  if (hash !== file.post_sha256) throw new Error(`post hash mismatch ${file.target}`);
}
console.log(`receipt ok: ${receipt.files.length} files`);
' "$receipt" "$count" >/dev/null
  pass "receipt verified: $receipt"
}

if [ ! -f "$BUNDLE/MANIFEST.json" ]; then
  fail "fixture missing; run tests/smoke/make-fixture.sh $FIXTURE_ROOT"
fi

TMPBASE="${TMPDIR:-/tmp}"
TMPBASE="${TMPBASE%/}"
SMOKE_ROOT="$(mktemp -d "$TMPBASE/omo-bundle-smoke.XXXXXX")"
BASE_HOME="$SMOKE_ROOT/home"
export OMO_MEMORY_HOME="$SMOKE_ROOT/omo-memory"
mkdir -p "$BASE_HOME" "$OMO_MEMORY_HOME"
export HOME="$BASE_HOME"

printf 'smoke root: %s\n' "$SMOKE_ROOT"

PROJECT="$SMOKE_ROOT/project"
mkdir -p "$PROJECT/.omo/rules" "$PROJECT/.omo/preferences" "$PROJECT/.omo/workflows"
printf 'user project agents\n' > "$PROJECT/AGENTS.md"
printf -- '---\nid: USER-1\n---\nuser rule\n' > "$PROJECT/.omo/rules/user-rule.md"
printf 'user preference\n' > "$PROJECT/.omo/preferences/user-preference.md"
printf 'user workflow\n' > "$PROJECT/.omo/workflows/user-workflow.md"

mkdir -p "$SMOKE_ROOT/empty-bundle"
expect_fail "missing MANIFEST exits 2" 2 "$INSTALL" --bundle "$SMOKE_ROOT/empty-bundle" --mode project --root "$PROJECT"
assert_contains "$OUT" "MANIFEST.json not found" "missing manifest message"

mkdir -p "$SMOKE_ROOT/no-targets-bundle"
printf '%s\n' '{"schema_version":1,"bundle":"x","version":"0","files":[{"source":"a.md"}]}' > "$SMOKE_ROOT/no-targets-bundle/MANIFEST.json"
expect_fail "manifest without install targets exits 2" 2 "$INSTALL" --bundle "$SMOKE_ROOT/no-targets-bundle" --mode project --root "$PROJECT"
assert_contains "$OUT" "declares no project or global target" "no-target manifest message"

expect_ok "project dry-run" "$INSTALL" --bundle "$BUNDLE" --mode project --root "$PROJECT" --with-hooks --with-memory-seed
assert_contains "$OUT" "dry-run" "dry-run banner"
assert_contains "$OUT" "No files were written" "dry-run closing line"
assert_absent "$PROJECT/AGENTS.override.md"
assert_absent "$PROJECT/.omo/skills"
assert_absent "$PROJECT/.omo/preferences/sample-preference.md"
assert_absent "$PROJECT/.omo/workflows/sample-workflow.md"
assert_absent "$PROJECT/.omo/hooks.json"
assert_absent "$PROJECT/.omo/memory-seed"
assert_absent "$PROJECT/.omo/omo-bundle-install.json"

expect_ok "check-conflicts before install" "$CHECK" --bundle "$BUNDLE" --mode project --root "$PROJECT"
assert_contains "$OUT" "different" "pre-install conflict report"
assert_contains "$OUT" "missing" "pre-install missing report"

expect_ok "project install apply" "$INSTALL" --bundle "$BUNDLE" --mode project --root "$PROJECT" --with-hooks --with-memory-seed --apply
RECEIPT="$PROJECT/.omo/omo-bundle-install.json"
assert_exists "$RECEIPT"
verify_receipt "$RECEIPT" 9
assert_exists "$PROJECT/AGENTS.override.md"
cmp -s "$BUNDLE/AGENTS.md" "$PROJECT/AGENTS.override.md" || fail "AGENTS.override.md does not match bundle"
assert_eq "$(cat "$PROJECT/AGENTS.md")" "user project agents" "project AGENTS.md was not changed"
assert_exists "$PROJECT/.omo/skills/sample-skill/SKILL.md"
assert_exists "$PROJECT/.omo/rules/sample-rule.md"
assert_exists "$PROJECT/.omo/preferences/sample-preference.md"
assert_exists "$PROJECT/.omo/workflows/sample-workflow.md"
assert_exists "$PROJECT/.omo/hooks.json"
assert_exists "$PROJECT/.omo/memory-seed/notes/seed.md"
assert_exists "$PROJECT/.omo/omo.snippet.jsonc"
assert_eq "$(cat "$PROJECT/.omo/preferences/user-preference.md")" "user preference" "user preference changed"
assert_eq "$(cat "$PROJECT/.omo/workflows/user-workflow.md")" "user workflow" "user workflow changed"

expect_ok "check-conflicts after install" "$CHECK" --bundle "$BUNDLE" --mode project --root "$PROJECT"
assert_contains "$OUT" "same" "post-install same report"

expect_ok "project reinstall is idempotent" "$INSTALL" --bundle "$BUNDLE" --mode project --root "$PROJECT" --with-hooks --with-memory-seed --apply
verify_receipt "$RECEIPT" 9
assert_contains "$OUT" "SKIP" "reinstall skip line"

printf 'conflicting rule\n' > "$PROJECT/.omo/rules/sample-rule.md"
RECEIPT_HASH_BEFORE="$(sha256_file "$RECEIPT")"
expect_fail "conflicting rule aborts before write" 1 "$INSTALL" --bundle "$BUNDLE" --mode project --root "$PROJECT" --with-hooks --with-memory-seed --apply
assert_contains "$OUT" "CONFLICT" "conflict banner"
assert_contains "$OUT" "aborted before any write" "atomic abort message"
assert_eq "$(sha256_file "$RECEIPT")" "$RECEIPT_HASH_BEFORE" "receipt changed during conflicted install"
assert_exists "$PROJECT/.omo/skills/sample-skill/SKILL.md"
cp "$BUNDLE/rules/sample-rule.md" "$PROJECT/.omo/rules/sample-rule.md"

USER_RULE_HASH="$(sha256_file "$PROJECT/.omo/rules/user-rule.md")"
USER_PREFERENCE_HASH="$(sha256_file "$PROJECT/.omo/preferences/user-preference.md")"
USER_WORKFLOW_HASH="$(sha256_file "$PROJECT/.omo/workflows/user-workflow.md")"
expect_ok "project uninstall dry-run" "$UNINSTALL" --receipt "$RECEIPT"
assert_contains "$OUT" "dry-run" "uninstall dry-run banner"
assert_exists "$PROJECT/.omo/skills/sample-skill/SKILL.md"
expect_ok "project uninstall" "$UNINSTALL" --receipt "$RECEIPT" --apply
assert_absent "$PROJECT/AGENTS.override.md"
assert_absent "$PROJECT/.omo/skills"
assert_absent "$PROJECT/.omo/rules/sample-rule.md"
assert_absent "$PROJECT/.omo/preferences/sample-preference.md"
assert_absent "$PROJECT/.omo/workflows/sample-workflow.md"
assert_absent "$PROJECT/.omo/hooks.json"
assert_absent "$PROJECT/.omo/memory-seed"
assert_absent "$PROJECT/.omo/omo.snippet.jsonc"
assert_exists "$PROJECT/AGENTS.md"
assert_eq "$(cat "$PROJECT/AGENTS.md")" "user project agents" "uninstall changed project AGENTS.md"
assert_exists "$PROJECT/.omo/rules/user-rule.md"
assert_eq "$(sha256_file "$PROJECT/.omo/rules/user-rule.md")" "$USER_RULE_HASH" "user rule changed"
assert_exists "$PROJECT/.omo/preferences/user-preference.md"
assert_eq "$(sha256_file "$PROJECT/.omo/preferences/user-preference.md")" "$USER_PREFERENCE_HASH" "user preference changed"
assert_exists "$PROJECT/.omo/workflows/user-workflow.md"
assert_eq "$(sha256_file "$PROJECT/.omo/workflows/user-workflow.md")" "$USER_WORKFLOW_HASH" "user workflow changed"
assert_exists "$RECEIPT"
assert_exists "$RECEIPT.uninstall.json"

expect_ok "project reinstall for modified test" "$INSTALL" --bundle "$BUNDLE" --mode project --root "$PROJECT" --with-hooks --with-memory-seed --apply
printf '\nuser edit\n' >> "$PROJECT/.omo/rules/sample-rule.md"
expect_ok "project uninstall keeps modified file" "$UNINSTALL" --receipt "$RECEIPT" --apply
assert_contains "$OUT" "modified-since-install" "modified file report"
assert_exists "$PROJECT/.omo/rules/sample-rule.md"
assert_contains "$(cat "$PROJECT/.omo/rules/sample-rule.md")" "user edit" "modified content survived"

PROJECT2="$SMOKE_ROOT/project2"
mkdir -p "$PROJECT2"
printf 'project2 user agents\n' > "$PROJECT2/AGENTS.md"
expect_ok "project2 install" "$INSTALL" --bundle "$BUNDLE" --mode project --root "$PROJECT2" --with-hooks --with-memory-seed --apply
RECEIPT2="$PROJECT2/.omo/omo-bundle-install.json"
expect_ok "project2 rollback dry-run" "$ROLLBACK" --receipt "$RECEIPT2"
assert_contains "$OUT" "dry-run" "rollback dry-run banner"
assert_exists "$PROJECT2/.omo/skills/sample-skill/SKILL.md"
assert_exists "$PROJECT2/.omo/preferences/sample-preference.md"
assert_exists "$PROJECT2/.omo/workflows/sample-workflow.md"
expect_ok "project2 rollback" "$ROLLBACK" --receipt "$RECEIPT2" --apply
assert_absent "$PROJECT2/AGENTS.override.md"
assert_absent "$PROJECT2/.omo/skills"
assert_absent "$PROJECT2/.omo/preferences/sample-preference.md"
assert_absent "$PROJECT2/.omo/workflows/sample-workflow.md"
assert_absent "$PROJECT2/.omo/hooks.json"
assert_absent "$PROJECT2/.omo/memory-seed"
assert_absent "$PROJECT2/.omo/omo.snippet.jsonc"
assert_eq "$(cat "$PROJECT2/AGENTS.md")" "project2 user agents" "rollback changed project2 AGENTS.md"
assert_exists "$RECEIPT2"
assert_exists "$RECEIPT2.rollback.json"

PROJECT4="$SMOKE_ROOT/project4"
mkdir -p "$PROJECT4"
expect_ok "project install without optional files" "$INSTALL" --bundle "$BUNDLE" --mode project --root "$PROJECT4" --apply
assert_exists "$PROJECT4/.omo/skills/sample-skill/SKILL.md"
assert_exists "$PROJECT4/.omo/rules/sample-rule.md"
assert_exists "$PROJECT4/.omo/preferences/sample-preference.md"
assert_exists "$PROJECT4/.omo/workflows/sample-workflow.md"
assert_absent "$PROJECT4/.omo/hooks.json"
assert_absent "$PROJECT4/.omo/memory-seed"
assert_contains "$OUT" "not-requested" "optional file skip reason"

HOME="$SMOKE_ROOT/home-gate"
export HOME
mkdir -p "$HOME/.omo/agent"
printf 'gate user agents\n' > "$HOME/.omo/agent/AGENTS.md"
expect_ok "global install without optional files and without identity" "$INSTALL" --bundle "$BUNDLE" --mode global --apply
assert_exists "$HOME/.omo/agent/skills/sample-skill/SKILL.md"
assert_exists "$HOME/.omo/agent/preferences/sample-preference.md"
assert_exists "$HOME/.omo/agent/workflows/sample-workflow.md"
assert_absent "$HOME/.omo/agent/hooks.json"
assert_absent "$HOME/.omo/memory/agents"

HOME="$SMOKE_ROOT/home-noagents"
export HOME
mkdir -p "$HOME"
expect_ok "global install without AGENTS.md" "$INSTALL" --bundle "$BUNDLE" --mode global --apply
assert_exists "$HOME/.omo/agent/AGENTS.md"
assert_exists "$HOME/.omo/agent/preferences/sample-preference.md"
assert_exists "$HOME/.omo/agent/workflows/sample-workflow.md"
NARECEIPT="$HOME/.omo/agent/omo-bundle-install.json"
expect_ok "global uninstall without prior AGENTS.md" "$UNINSTALL" --receipt "$NARECEIPT" --apply
assert_absent "$HOME/.omo/agent/AGENTS.md"
assert_absent "$HOME/.omo/agent/preferences/sample-preference.md"
assert_absent "$HOME/.omo/agent/workflows/sample-workflow.md"

HOME="$SMOKE_ROOT/home-global"
export HOME
mkdir -p "$HOME/.omo/agent"
printf 'global user agents\n' > "$HOME/.omo/agent/AGENTS.md"
expect_ok "global install" "$INSTALL" --bundle "$BUNDLE" --mode global --with-hooks --with-memory-seed --memory-identity smoke-id --apply
GRECEIPT="$HOME/.omo/agent/omo-bundle-install.json"
assert_exists "$GRECEIPT"
verify_receipt "$GRECEIPT" 8
assert_contains "$(cat "$HOME/.omo/agent/AGENTS.md")" "<!-- omo-bundle:start -->" "global AGENTS block"
assert_exists "$HOME/.omo/agent/skills/sample-skill/SKILL.md"
assert_exists "$HOME/.omo/agent/preferences/sample-preference.md"
assert_exists "$HOME/.omo/agent/workflows/sample-workflow.md"
assert_exists "$HOME/.omo/agent/hooks.json"
assert_exists "$HOME/.omo/memory/agents/smoke-id/repo/notes/omo-bundle/seed.md"
assert_exists "$HOME/.omo/agent/omo-bundle/omo.snippet.jsonc"
assert_absent "$HOME/.omo/agent/rules/sample-rule.md"

expect_ok "global uninstall" "$UNINSTALL" --receipt "$GRECEIPT" --apply
assert_eq "$(cat "$HOME/.omo/agent/AGENTS.md")" "global user agents" "global AGENTS was not restored"
assert_absent "$HOME/.omo/agent/skills"
assert_absent "$HOME/.omo/agent/preferences/sample-preference.md"
assert_absent "$HOME/.omo/agent/workflows/sample-workflow.md"
assert_absent "$HOME/.omo/agent/hooks.json"
assert_absent "$HOME/.omo/memory/agents/smoke-id"
assert_absent "$HOME/.omo/agent/omo-bundle"
assert_exists "$GRECEIPT"
assert_exists "$GRECEIPT.uninstall.json"

HOME="$SMOKE_ROOT/home-rollback"
export HOME
mkdir -p "$HOME/.omo/agent"
printf 'rollback user agents\n' > "$HOME/.omo/agent/AGENTS.md"
expect_ok "global install for rollback" "$INSTALL" --bundle "$BUNDLE" --mode global --with-hooks --with-memory-seed --memory-identity smoke-id --apply
RRECEIPT="$HOME/.omo/agent/omo-bundle-install.json"
assert_exists "$HOME/.omo/agent/preferences/sample-preference.md"
assert_exists "$HOME/.omo/agent/workflows/sample-workflow.md"
printf '\nuser edit\n' >> "$HOME/.omo/agent/skills/sample-skill/SKILL.md"
expect_fail "global rollback refuses modified file" 1 "$ROLLBACK" --receipt "$RRECEIPT" --apply
assert_contains "$OUT" "REFUSE" "rollback refusal"
assert_contains "$(cat "$HOME/.omo/agent/AGENTS.md")" "<!-- omo-bundle:start -->" "refused rollback changed AGENTS"
cp "$BUNDLE/skills/sample-skill/SKILL.md" "$HOME/.omo/agent/skills/sample-skill/SKILL.md"
expect_ok "global rollback after restoring modified file" "$ROLLBACK" --receipt "$RRECEIPT" --apply
assert_eq "$(cat "$HOME/.omo/agent/AGENTS.md")" "rollback user agents" "rollback did not restore AGENTS"
assert_absent "$HOME/.omo/agent/skills"
assert_absent "$HOME/.omo/agent/preferences/sample-preference.md"
assert_absent "$HOME/.omo/agent/workflows/sample-workflow.md"
assert_absent "$HOME/.omo/agent/hooks.json"
assert_absent "$HOME/.omo/memory/agents/smoke-id"
assert_exists "$RRECEIPT"
assert_exists "$RRECEIPT.rollback.json"

HOME="$SMOKE_ROOT/home-block"
export HOME
mkdir -p "$HOME/.omo/agent"
printf 'block base\n' > "$HOME/.omo/agent/AGENTS.md"
cp -R "$BUNDLE" "$SMOKE_ROOT/bundle-v2"
printf '\nsecond version marker\n' >> "$SMOKE_ROOT/bundle-v2/AGENTS.md"
expect_ok "global install before block replacement" "$INSTALL" --bundle "$BUNDLE" --mode global --apply
expect_ok "global block replacement" "$INSTALL" --bundle "$SMOKE_ROOT/bundle-v2" --mode global --apply
assert_contains "$(cat "$HOME/.omo/agent/AGENTS.md")" "second version marker" "replacement block content"
assert_eq "$(grep -c '<!-- omo-bundle:start -->' "$HOME/.omo/agent/AGENTS.md")" "1" "marker count after replacement"
BRECEIPT="$HOME/.omo/agent/omo-bundle-install.json"
expect_ok "global block replacement uninstall" "$UNINSTALL" --receipt "$BRECEIPT" --apply
assert_eq "$(cat "$HOME/.omo/agent/AGENTS.md")" "block base" "block replacement uninstall did not restore original"

PROJECT3="$SMOKE_ROOT/project3"
mkdir -p "$PROJECT3/.omo" "$SMOKE_ROOT/outside"
ln -s "$SMOKE_ROOT/outside" "$PROJECT3/.omo/skills"
expect_fail "symlink parent refuses install" 1 "$INSTALL" --bundle "$BUNDLE" --mode project --root "$PROJECT3" --apply
assert_contains "$OUT" "symbolic link" "symlink refusal message"
assert_absent "$PROJECT3/AGENTS.md"
assert_absent "$PROJECT3/.omo/omo-bundle-install.json"

printf 'ROUNDTRIP PASSED\n'
printf 'smoke root kept for inspection: %s\n' "$SMOKE_ROOT"
