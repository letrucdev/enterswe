# Shared by start.sh, check.sh and test.sh.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
WORK="${WORK:-$ROOT/work}"
CAFE="$WORK/cafe"

exercise_exists() {
  [[ "$1" =~ ^[a-z0-9-]+$ ]] && [ -f "$ROOT/scenarios/$1/task.txt" ]
}

list_exercises() {
  echo "Name one of these exercises:"
  ls "$ROOT/scenarios"
}
