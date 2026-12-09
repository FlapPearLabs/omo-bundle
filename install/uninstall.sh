#!/usr/bin/env bash
set -euo pipefail
SCRIPT_DIR="$(CDPATH= cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
if ! command -v node >/dev/null 2>&1; then
  printf 'omo-bundle: node is required (>=18) but was not found on PATH\n' >&2
  exit 2
fi
exec node "$SCRIPT_DIR/lib/bundle-install.mjs" uninstall "$@"
