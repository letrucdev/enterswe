git switch -c team-files
mkdir -p .github/ISSUE_TEMPLATE
printf '%s\n' "*           @duc-cafe" "menu.txt    @binh-cafe" "/.github/   @binh-cafe" "/recipes/   @lan-cafe" > .github/CODEOWNERS
printf '%s\n' "## What changes, and why" "" "Closes #" > .github/pull_request_template.md
printf '%s\n' "---" "name: Wrong price" "about: A price on the menu is wrong" "labels: bug" "---" "" "**Drink:**" > .github/ISSUE_TEMPLATE/wrong-price.md
git add .github
git commit -m "Add the code owners and the templates"
