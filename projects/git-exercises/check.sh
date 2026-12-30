#!/usr/bin/env bash
# Checks your work on an exercise.
# Usage: bash check.sh menu-conflict
source "$(dirname "$0")/lib/common.sh"

name="${1:-}"
if [ ! -d "$WORK/$name" ] || [ ! -f "$ROOT/scenarios/$name/check.sh" ]; then
  echo "Start the exercise first: bash start.sh <name>"
  exit 1
fi

failed=0
# expect "what must be true" command...
expect() {
  local text="$1"
  shift
  if "$@" > /dev/null 2>&1; then echo "OK    $text"; else echo "TODO  $text"; failed=1; fi
}

cd "$WORK/$name"
set +e
source "$ROOT/scenarios/$name/check.sh" 2> /dev/null

if [ "$failed" -eq 0 ]; then echo "Done"; else echo "Not finished yet"; exit 1; fi
