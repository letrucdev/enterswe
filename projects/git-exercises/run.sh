#!/usr/bin/env bash
# Runs an example in a new folder and prints every command with its output.
# Usage: bash run.sh first-commit/one-commit
source "$(dirname "$0")/lib/common.sh"

example="${1:-}"
if [ ! -f "$ROOT/examples/$example.sh" ]; then
  echo "Name one of these examples:"
  cd "$ROOT/examples" && find . -name '*.sh' | sed 's|^\./||; s|\.sh$||' | sort
  exit 1
fi

name="example-${example//\//-}"
fresh_folder "$name"
use_fixed_git
cd "$WORK/$name"

# Each line is one command. Lines that start with # are explanations.
while IFS= read -r command <&3 || [ -n "$command" ]; do
  case "$command" in '' | '#'*) continue ;; esac
  echo "\$ $command"
  eval "$command" 2>&1 || true
done 3< "$ROOT/examples/$example.sh"
