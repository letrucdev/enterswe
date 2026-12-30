# Shared by run.sh, start.sh, check.sh and test.sh.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
WORK="${WORK:-$ROOT/work}"
# Git must not mistake a repository above work/ for the one of the exercise.
export GIT_CEILING_DIRECTORIES="$WORK"

# The same name, date and settings every time give the same commit ids every time.
use_fixed_git() {
  export GIT_CONFIG_GLOBAL="$ROOT/lib/gitconfig" GIT_CONFIG_NOSYSTEM=1
  export GIT_AUTHOR_DATE='2026-01-05T08:00:00+07:00' GIT_COMMITTER_DATE='2026-01-05T08:00:00+07:00'
  export LC_ALL=C TZ=UTC-7
}

# Gives an empty folder in work/. Only a name without a slash or dots is accepted, because the old folder is deleted.
fresh_folder() {
  [[ "$1" =~ ^[a-z0-9-]+$ ]] || { echo "Not a valid name: $1" >&2; exit 1; }
  rm -rf "${WORK:?}/$1"
  mkdir -p "$WORK/$1"
}
