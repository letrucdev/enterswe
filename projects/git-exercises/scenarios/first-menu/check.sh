expect "work/first-menu has its own repository" test -d .git
expect "there are exactly 3 commits" test "$(git rev-list --count HEAD 2>/dev/null)" = 3
expect "the first commit has only menu.txt" test "$(git show --format= --name-only HEAD~2)" = menu.txt
expect "the second commit has only hours.txt" test "$(git show --format= --name-only HEAD~1)" = hours.txt
expect "the third commit changes only menu.txt" test "$(git show --format= --name-only HEAD)" = menu.txt
expect "the saved menu has all three drinks" test "$(git show HEAD:menu.txt | tr -d '\r')" = "Milk coffee 29000
Peach tea 39000
Salt coffee 35000"
expect "every change is committed" test -z "$(git status --porcelain)"
