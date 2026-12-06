#!/usr/bin/env bash
# SessionStart hook: print rules files to stdout so Claude Code injects them
# into session context. General rules always load. Rules scoped with `paths:`
# frontmatter are TypeScript project rules and only load inside one.
set -euo pipefail

root="${CLAUDE_PLUGIN_ROOT:-$(cd "$(dirname "$0")/.." && pwd)}"
project="${CLAUDE_PROJECT_DIR:-$PWD}"

for rule in "$root"/rules/*.md; do
  if [ "$(head -n 1 "$rule")" = "---" ] && [ ! -f "$project/tsconfig.json" ]; then
    continue
  fi
  cat "$rule"
done
