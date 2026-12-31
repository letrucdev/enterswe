expect "no merge is waiting to be finished" test ! -e .git/MERGE_HEAD
expect "you are on main" test "$(git branch --show-current)" = main
expect "summer-menu is merged into main" git merge-base --is-ancestor summer-menu main
expect "the last commit is a merge commit" git rev-parse --verify HEAD^2
expect "no conflict markers are left" bash -c "! git grep -qE '^(<<<<<<<|=======|>>>>>>>)' HEAD"
expect "the menu is what the cafe agreed on" test "$(git show HEAD:menu.txt | tr -d '\r')" = "Milk coffee 32000
Black coffee 25000
Yogurt 30000
Peach tea 39000
Lychee tea 42000"
expect "the hours are 06:30-23:00" test "$(git show HEAD:hours.txt | tr -d '\r')" = "Mon to Fri 06:30-23:00"
expect "every change is committed" test -z "$(git status --porcelain)"
