#!/usr/bin/env bash
# Checks the files of an exercise in work/cafe, on the branch where you are.
# Usage: bash check.sh <exercise>
source "$(dirname "$0")/lib/common.sh"
name="${1:-}"
if ! exercise_exists "$name"; then list_exercises; exit 1; fi
if [ ! -d "$CAFE" ]; then echo "First run: bash start.sh cafe"; exit 1; fi
if [ ! -d "$ROOT/node_modules" ]; then echo "First run once, in the folder of check.sh: npm ci"; exit 1; fi
cd "$CAFE"
node "$ROOT/scenarios/$name/check.mjs"
