#!/usr/bin/env bash
# PostToolUse hook: after Claude edits a TS/TSX file, lint that file and
# type-check the project. Exit code 2 feeds the output back to Claude.
#
# The codebase still has pre-existing type errors (see CLAUDE.md), so only
# tsc errors located in the edited file fail the hook.
set -u
cd "${CLAUDE_PROJECT_DIR:-.}" || exit 0

file=$(jq -r '.tool_input.file_path // empty')
case "$file" in
  *.ts|*.tsx) ;;
  *) exit 0 ;;
esac

# Skip files outside this project (e.g. another worktree) and deleted files.
rel="${file#"$PWD"/}"
[ "$rel" = "$file" ] && exit 0
[ -f "$file" ] || exit 0

out=$(npx eslint "$file" 2>&1) || { echo "ESLint failed for $rel:" >&2; echo "$out" >&2; exit 2; }

tsc_out=$(npx tsc --noEmit 2>&1)
errors=$(printf '%s\n' "$tsc_out" | grep -F "$rel(" || true)
if [ -n "$errors" ]; then
  echo "tsc --noEmit reported errors in $rel:" >&2
  echo "$errors" >&2
  exit 2
fi
exit 0
