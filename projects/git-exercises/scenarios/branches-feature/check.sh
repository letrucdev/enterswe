expect "you are on main" test "$(git branch --show-current)" = main
expect "the last commit is a merge commit" git rev-parse --verify HEAD^2
expect "egg coffee was committed on the other branch, not on main" bash -c 'git show HEAD^2:menu.txt | grep -q "^Egg coffee 40000" && ! git show HEAD^1:menu.txt | grep -q "Egg coffee"'
expect "the new hours were committed on main" test "$(git show HEAD^1:hours.txt | tr -d '\r')" = "Mon to Fri 07:00-23:00"
expect "main has the whole menu" test "$(git show HEAD:menu.txt | tr -d '\r')" = "Milk coffee 29000
Peach tea 39000
Egg coffee 40000"
expect "main has the new hours" test "$(git show HEAD:hours.txt | tr -d '\r')" = "Mon to Fri 07:00-23:00"
expect "the branch winter-menu is deleted" bash -c "! git rev-parse --verify -q refs/heads/winter-menu"
expect "every change is committed" test -z "$(git status --porcelain)"
