#!/usr/bin/env bash
set -euo pipefail

ROOT="${1:-/tmp/omo-bundle-install-fixture}"
if [ -e "$ROOT" ]; then
  if [ -n "$(find "$ROOT" -mindepth 1 -maxdepth 1 -print -quit 2>/dev/null)" ]; then
    printf 'fixture root already exists and is not empty: %s\n' "$ROOT" >&2
    printf 'pass another path, for example /tmp/omo-bundle-install-fixture-2\n' >&2
    exit 1
  fi
else
  mkdir -p "$ROOT"
fi

BUNDLE="$ROOT/bundle"
mkdir -p \
  "$BUNDLE/skills/sample-skill" \
  "$BUNDLE/rules" \
  "$BUNDLE/preferences" \
  "$BUNDLE/workflows" \
  "$BUNDLE/hooks" \
  "$BUNDLE/memory/memory-seed/notes" \
  "$BUNDLE/config"

cat > "$BUNDLE/MANIFEST.json" <<'JSON'
{
  "schema_version": 1,
  "bundle": "omo-bundle-fixture",
  "version": "0.1.0-smoke",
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
        "source": "skills/sample-skill/SKILL.md",
        "kind": "skill",
        "targets": {
          "project": ".omo/skills/sample-skill/SKILL.md",
          "global": "~/.omo/agent/skills/sample-skill/SKILL.md"
        }
      },
      {
        "source": "skills/sample-skill/references.md",
        "kind": "skill",
        "targets": {
          "project": ".omo/skills/sample-skill/references.md",
          "global": "~/.omo/agent/skills/sample-skill/references.md"
        }
      },
      {
        "source": "rules/sample-rule.md",
        "kind": "rule",
        "targets": {
          "project": ".omo/rules/sample-rule.md"
        }
      },
      {
        "source": "preferences/sample-preference.md",
        "kind": "other",
        "targets": {
          "project": ".omo/preferences/sample-preference.md",
          "global": "~/.omo/agent/preferences/sample-preference.md"
        }
      },
      {
        "source": "workflows/sample-workflow.md",
        "kind": "other",
        "targets": {
          "project": ".omo/workflows/sample-workflow.md",
          "global": "~/.omo/agent/workflows/sample-workflow.md"
        }
      },
      {
        "source": "hooks/hooks.json",
        "kind": "hook",
        "targets": {
          "project": ".omo/hooks.json",
          "global": "~/.omo/agent/hooks.json"
        }
      },
      {
        "source": "memory/memory-seed/notes/seed.md",
        "kind": "memory-seed",
        "targets": {
          "project": ".omo/memory-seed/notes/seed.md",
          "global": "~/.omo/memory/agents/{memory_identity}/repo/notes/omo-bundle/seed.md"
        }
      },
      {
        "source": "config/omo.snippet.jsonc",
        "kind": "config",
        "targets": {
          "project": ".omo/omo.snippet.jsonc",
          "global": "~/.omo/agent/omo-bundle/omo.snippet.jsonc"
        }
      }
    ]
  }
}
JSON

cat > "$BUNDLE/AGENTS.md" <<'MD'
# Fixture bundle AGENTS

This fixture exists only for the install smoke test.

- [Sample rule](rules/sample-rule.md)
- [Sample skill](skills/sample-skill/SKILL.md)
- [Sample preference](preferences/sample-preference.md)
- [Sample workflow](workflows/sample-workflow.md)
MD

cat > "$BUNDLE/README.md" <<'MD'
# Fixture bundle

The install smoke test uses this bundle. See [AGENTS.md](AGENTS.md) and the
[sample rule](rules/sample-rule.md).
MD

cat > "$BUNDLE/skills/sample-skill/SKILL.md" <<'MD'
---
name: sample-skill
description: Fixture skill used by the install smoke test.
---

# Sample skill

Read [the references](references.md) before using this fixture skill.
MD

cat > "$BUNDLE/skills/sample-skill/references.md" <<'MD'
# Sample skill references

- Fixture reference one
- Fixture reference two
MD

cat > "$BUNDLE/rules/sample-rule.md" <<'MD'
---
id: R-SMOKE-001
name: sample-rule
description: Fixture rule used by the install smoke test.
---

# Sample rule

Apply the fixture rule only inside the smoke fixture.
MD

cat > "$BUNDLE/preferences/sample-preference.md" <<'MD'
# Sample preference

Fixture preference used by the install smoke test.
MD

cat > "$BUNDLE/workflows/sample-workflow.md" <<'MD'
# Sample workflow

Fixture workflow used by the install smoke test.
MD

cat > "$BUNDLE/hooks/hooks.json" <<'JSON'
{
  "hooks": {}
}
JSON

cat > "$BUNDLE/memory/memory-seed/notes/seed.md" <<'MD'
---
description: Portable memory seed fixture for the install smoke test.
source_lessons: [L-SMOKE-001]
---

# Memory seed fixture

This note is copied into an isolated identity. It is not imported by the installer.
MD

cat > "$BUNDLE/config/omo.snippet.jsonc" <<'JSONC'
// Fixture config snippet. This is a reference file, not a live config.
{
  "agents": {},
  "categories": {}
}
JSONC

printf 'fixture created: %s\n' "$BUNDLE"
