#!/usr/bin/env bash
# Builds the repository of an exercise in work/. Run it again to start over.
# Usage: bash start.sh menu-conflict
source "$(dirname "$0")/lib/common.sh"

name="${1:-}"
if [ ! -f "$ROOT/scenarios/$name/setup.sh" ]; then
  echo "Name one of these exercises:"
  ls "$ROOT/scenarios"
  exit 1
fi

fresh_folder "$name"
set +e
(
  set -e
  use_fixed_git
  cd "$WORK/$name"
  source "$ROOT/scenarios/$name/setup.sh"
) > "$WORK/$name.setup.log" 2>&1
status=$?
set -e
if [ "$status" -ne 0 ]; then cat "$WORK/$name.setup.log"; echo "Could not build $name" >&2; exit 1; fi
rm "$WORK/$name.setup.log"

echo "Ready: work/$name"
cat "$ROOT/scenarios/$name/task.txt"
