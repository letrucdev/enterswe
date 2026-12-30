saved() { git show "team-files:$1" | tr -d '\r'; }

# #region owner
# Prints the owners of a file. As on GitHub, the last line of CODEOWNERS that matches the file decides.
# The patterns follow the rules of .gitignore, so Git itself can compare them.
owner_of() {
  local pattern owners found=''
  while read -r pattern owners; do
    case "$pattern" in '' | '#'*) continue ;; esac
    printf '%s\n' "$pattern" > .git/one-pattern
    if git -c core.excludesFile=.git/one-pattern check-ignore -q --no-index "$1"; then found="${owners%%#*}"; fi
  done < <(saved .github/CODEOWNERS; echo)
  rm -f .git/one-pattern
  echo $found
}
# #endregion owner
header_has() { saved .github/ISSUE_TEMPLATE/wrong-price.md | awk '/^---$/ { n++; next } n == 1' | grep -qE "$1"; }

expect "the branch team-files exists" git rev-parse --verify refs/heads/team-files
expect "main still has one commit" test "$(git rev-list --count main)" = 1
expect "Duc owns hours.txt" test "$(owner_of hours.txt)" = @duc-cafe
expect "Binh owns menu.txt" test "$(owner_of menu.txt)" = @binh-cafe
expect "Binh owns .github" test "$(owner_of .github/CODEOWNERS)" = @binh-cafe
expect "Lan owns the recipes" test "$(owner_of recipes/peach-tea.txt)" = @lan-cafe
expect "the pull request template has a heading that starts with ## What" bash -c "git show team-files:.github/pull_request_template.md | grep -q '^## What'"
expect "the pull request template has Closes #" bash -c "git show team-files:.github/pull_request_template.md | grep -q 'Closes #'"
expect "the issue template has a name" header_has '^name: *[^ ]'
expect "the issue template has an about text" header_has '^about: *[^ ]'
expect "the issue template sets the label bug" bash -c "git show team-files:.github/ISSUE_TEMPLATE/wrong-price.md | tr -d '\r' | awk '/^---\$/ { n++; next } n == 1' | tr '\n' ' ' | grep -qE 'labels:.*bug'"
expect "every change is committed" test -z "$(git status --porcelain)"
