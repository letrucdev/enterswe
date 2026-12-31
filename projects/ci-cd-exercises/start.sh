#!/usr/bin/env bash
# bash start.sh cafe          makes work/cafe, the repository that you use in every lesson
# bash start.sh <exercise>    adds a branch with the files of an exercise to work/cafe
source "$(dirname "$0")/lib/common.sh"
name="${1:-}"

if [ "$name" = cafe ]; then
  # Never delete it: the reader's own work is in there.
  if [ -e "$CAFE" ]; then echo "work/cafe exists already. Delete the folder yourself to start over."; exit 1; fi
  mkdir -p "$CAFE"
  (cd "$ROOT/app" && tar --exclude=node_modules -cf - .) | tar -xf - -C "$CAFE"
  cd "$CAFE"
  git init -q -b main
  git add .
  git commit -q -m "Add the cafe app"
  echo "Ready: work/cafe"
  exit 0
fi

if ! exercise_exists "$name"; then list_exercises; exit 1; fi
if [ ! -d "$CAFE/.git" ]; then echo "First run: bash start.sh cafe"; exit 1; fi
cd "$CAFE"
if [ -n "$(git status --porcelain)" ]; then echo "Commit or stash your changes in work/cafe first."; exit 1; fi
if git show-ref -q --verify "refs/heads/$name"; then echo "The branch $name exists already. Continue on it, or delete it to start over."; exit 1; fi

git switch -q -c "$name" main
# A file of an earlier lesson that would solve the exercise already.
if [ -f "$ROOT/scenarios/$name/remove.txt" ]; then xargs git rm -q --ignore-unmatch < "$ROOT/scenarios/$name/remove.txt"; fi
if [ -d "$ROOT/scenarios/$name/files" ]; then
  cp -R "$ROOT/scenarios/$name/files/." .
  git add .
  git diff --cached --quiet || git commit -q -m "Start the exercise $name"
fi
echo "Ready: branch $name in work/cafe"
cat "$ROOT/scenarios/$name/task.txt"
