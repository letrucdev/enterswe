#!/usr/bin/env bash
# Tests the project itself: the app, the syntax of every workflow, and that every exercise fails before its solution and passes after it.
# Usage: bash test.sh [filter]        Needs Docker, for actionlint.
source "$(dirname "$0")/lib/common.sh"
filter="${1:-}"
WORK="$(mktemp -d)"
export WORK GIT_AUTHOR_NAME=Binh GIT_AUTHOR_EMAIL=binh@cafe.example GIT_COMMITTER_NAME=Binh GIT_COMMITTER_EMAIL=binh@cafe.example
trap 'rm -rf "$WORK"' EXIT

lint_workflows() {
  local files
  files="$(cd "$ROOT" && find examples scenarios \( -path '*/.github/workflows/*.yml' -o -path 'examples/*' -name '*.yml' \) ! -name '*gitlab*' ! -path '*gitlab*' ! -path '*/actions/*' ! -path 'scenarios/broken-*/files/*' ! -name 'compose*.yml' | sort)"
  [ -n "$files" ] || return 0
  # shellcheck disable=SC2086
  if (cd "$ROOT" && tar -cf - $files) | docker run --rm -i -u 0 --entrypoint sh rhysd/actionlint:1.7.12 -c "mkdir /w && cd /w && tar -xf - && actionlint -no-color $(echo $files)"; then
    echo "ok      syntax of $(echo "$files" | wc -l | tr -d ' ') workflows"
  else
    echo "FAILED  syntax of the workflows"; return 1
  fi
}

test_app() {
  if (cd "$ROOT/app" && { [ -d node_modules ] || npm ci --silent; } && npm run -s lint && npm test > "$WORK/app.log" 2>&1); then echo "ok      app"; else echo "FAILED  app"; return 1; fi
}

test_exercise() {
  local name="$1" work="$WORK/$1"
  WORK="$work" bash "$ROOT/start.sh" cafe > /dev/null && WORK="$work" bash "$ROOT/start.sh" "$name" > /dev/null || { echo "FAILED  $name: start"; return 1; }
  if WORK="$work" bash "$ROOT/check.sh" "$name" > /dev/null 2>&1; then echo "FAILED  $name: passes before the solution"; return 1; fi
  cp -R "$ROOT/scenarios/$name/solution/." "$work/cafe/"
  if ! WORK="$work" bash "$ROOT/check.sh" "$name" > "$work/log" 2>&1; then cat "$work/log"; echo "FAILED  $name: check after the solution"; return 1; fi
  echo "ok      exercise $name"
}

pids=()
if [ -z "$filter" ]; then test_app & pids+=($!); fi
lint_workflows & pids+=($!)
for name in $(ls "$ROOT/scenarios"); do
  if [[ "$name" == *"$filter"* ]]; then test_exercise "$name" & pids+=($!); fi
done
status=0
for pid in "${pids[@]}"; do wait "$pid" || status=1; done
exit "$status"
