#!/usr/bin/env bash
# Tests the project itself: the output of every example, and that every exercise fails before its solution and passes after it.
# Usage: bash test.sh [--update] [filter]      --update writes the output of the examples to expected/
source "$(dirname "$0")/lib/common.sh"

update=0
if [ "${1:-}" = '--update' ]; then update=1; shift; fi
filter="${1:-}"
WORK="$(mktemp -d)"
# Git for Windows prints C:/... where Bash says /tmp/...
PRINTED_WORK="$(cygpath -m "$WORK" 2> /dev/null || (cd "$WORK" && pwd -P))"
export WORK
trap 'rm -rf "$WORK"' EXIT

test_example() {
  local example="$1" expected="$ROOT/expected/$1.txt" actual
  actual="$(bash "$ROOT/run.sh" "$example" | sed "s|$PRINTED_WORK|WORK|g; s|$WORK|WORK|g")"
  if [ "$update" -eq 1 ]; then mkdir -p "$(dirname "$expected")"; printf '%s\n' "$actual" > "$expected"; fi
  if diff <(printf '%s\n' "$actual") "$expected"; then echo "ok      example $example"; else echo "FAILED  example $example"; return 1; fi
}

test_scenario() {
  local name="$1"
  bash "$ROOT/start.sh" "$name" > /dev/null || { echo "FAILED  $name: setup"; return 1; }
  if bash "$ROOT/check.sh" "$name" > /dev/null; then echo "FAILED  $name: passes before the solution"; return 1; fi
  (use_fixed_git; cd "$WORK/$name"; source "$ROOT/scenarios/$name/solution.sh") > "$WORK/$name.log" 2>&1 ||
    { cat "$WORK/$name.log"; echo "FAILED  $name: solution"; return 1; }
  if ! bash "$ROOT/check.sh" "$name" > "$WORK/$name.log"; then cat "$WORK/$name.log"; echo "FAILED  $name: check after the solution"; return 1; fi
  echo "ok      exercise $name"
}

pids=()
for file in $(cd "$ROOT/examples" && find . -name '*.sh' | sed 's|^\./||; s|\.sh$||' | sort); do
  if [[ "$file" == *"$filter"* ]]; then test_example "$file" & pids+=($!); fi
done
for name in $(ls "$ROOT/scenarios"); do
  if [[ "$name" == *"$filter"* ]]; then test_scenario "$name" & pids+=($!); fi
done

[ "${#pids[@]}" -gt 0 ] || { echo "Nothing matches $filter"; exit 1; }
failed=0
for pid in "${pids[@]}"; do wait "$pid" || failed=1; done
exit "$failed"
