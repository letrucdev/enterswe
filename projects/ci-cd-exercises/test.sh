#!/usr/bin/env bash
# Tests the project itself: the app, the syntax of every workflow, and that every exercise fails before its solution and passes after it,
# alone and after all earlier lessons.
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
  if (cd "$ROOT" && tar -cf - $files) | docker run --rm -i -u 0 --entrypoint sh rhysd/actionlint:1.7.12 -c "mkdir /w && cd /w && tar -xf - && printf 'self-hosted-runner:\n  labels: [cafe]\n' > /labels.yaml && actionlint -config-file /labels.yaml -no-color $(echo $files)"; then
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

# One reader who does every exercise in the order of the lessons, in one repository, and merges everything.
test_journey() {
  local work="$WORK/journey" name
  WORK="$work" bash "$ROOT/start.sh" cafe > /dev/null || return 1
  cd "$work/cafe"
  save() { git add . && { git diff --cached --quiet || git commit -q -m "$1"; }; }
  mkdir -p .github/workflows
  cp "$ROOT/examples/first-workflow/pull-request.yml" .github/workflows/test.yml
  sed -i 's/29000/25000/' src/bill.js && sed -i 's/29000/25000/; s/130500/112500/' test/bill.test.js && save "Lesson 1"
  for name in broken-first-workflow faster-checks broken-title broken-secrets remove-copies broken-deploy broken-gitlab gitlab-release broken-server-job broken-one-time-runner broken-gitlab-runner practice-day practice-repair; do
    case "$name" in
      broken-secrets) cp "$ROOT/examples/secrets-and-environments/send-menu.yml" .github/workflows/; save "Lesson 3" ;;
      remove-copies) cp -R "$ROOT/examples/reuse-workflows/actions" .github/; cp "$ROOT"/examples/reuse-workflows/*.yml .github/workflows/; save "Lesson 4" ;;
      broken-deploy) cp "$ROOT/examples/deploy/Dockerfile" .; cp -R "$ROOT/examples/deploy/deploy" .; cp "$ROOT"/examples/deploy/workflows/*.yml .github/workflows/; save "Lesson 5" ;;
      broken-gitlab) cp "$ROOT/examples/gitlab-first-pipeline/stages.gitlab-ci.yml" .gitlab-ci.yml; save "Lesson 6" ;;
      gitlab-release) cp "$ROOT/examples/gitlab-pipelines/deploy.gitlab-ci.yml" .gitlab-ci.yml; save "Lesson 7" ;;
    esac
    WORK="$work" bash "$ROOT/start.sh" "$name" > "$work/log" 2>&1 || { cat "$work/log"; echo "FAILED  all lessons in order, $name: start"; return 1; }
    if WORK="$work" bash "$ROOT/check.sh" "$name" > /dev/null 2>&1; then echo "FAILED  all lessons in order, $name: passes before the solution"; return 1; fi
    cp -R "$ROOT/scenarios/$name/solution/." .
    if ! WORK="$work" bash "$ROOT/check.sh" "$name" > "$work/log" 2>&1; then cat "$work/log"; echo "FAILED  all lessons in order, $name: check after the solution"; return 1; fi
    save "Solve $name" && git switch -q main && git merge -q --no-edit "$name" || { echo "FAILED  all lessons in order, $name: merge"; return 1; }
  done
  echo "ok      all exercises in the order of the lessons, in one repository"
}

pids=()
if [ -z "$filter" ]; then test_app & pids+=($!); fi
if [ -z "$filter" ] || [ "$filter" = journey ]; then test_journey & pids+=($!); fi
lint_workflows & pids+=($!)
for name in $(ls "$ROOT/scenarios"); do
  if [[ "$name" == *"$filter"* ]]; then test_exercise "$name" & pids+=($!); fi
done
status=0
for pid in "${pids[@]}"; do wait "$pid" || status=1; done
exit "$status"
