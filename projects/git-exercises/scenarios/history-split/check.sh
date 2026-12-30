# Succeeds when one commit changes only menu.txt, and its changed lines are exactly the text of $1.
only_change() {
  local commit
  for commit in $(git rev-list --no-merges HEAD); do
    test "$(git show --format= --name-only "$commit")" = menu.txt || continue
    test "$(git show --format= -U0 "$commit" | grep '^[-+][^-+]' | tr -d '\r')" = "$1" && return 0
  done
  return 1
}
expect "one commit changes only the price of milk coffee" only_change "-Milk coffee 29000
+Milk coffee 32000"
expect "another commit only adds salt coffee" only_change "+Salt coffee 35000"
expect "orders.log is still in the folder" test -f orders.log
expect "Git does not track orders.log any more" test -z "$(git ls-files orders.log)"
expect "a committed .gitignore exists" git cat-file -e HEAD:.gitignore
expect "Git ignores orders.log" git check-ignore -q orders.log
expect "every change is committed" test -z "$(git status --porcelain)"
