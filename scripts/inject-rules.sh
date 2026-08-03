#!/usr/bin/env bash
# SessionStart hook: print every rules file to stdout so Claude Code injects
# the full ruleset into session context.
set -euo pipefail

root="${CLAUDE_PLUGIN_ROOT:-$(cd "$(dirname "$0")/.." && pwd)}"

cat "$root"/rules/*.md 2>/dev/null || true
