branch=refs/heads/salt-coffee
duc="$(git -C duc rev-parse main)"
cd server.git
expect "Duc merged his work: you ran duc-merges.sh" git merge-base --is-ancestor "$duc" main
expect "main on the server has only the commits of Duc" test "$(git rev-parse main)" = "$duc"
expect "the branch salt-coffee is on the server" git rev-parse --verify "$branch"
expect "the branch on the server contains the newest main" git merge-base --is-ancestor "$duc" "$branch"
expect "the menu of the branch has lychee tea, then salt coffee" test "$(git show "$branch:menu.txt" | tr -d '\r')" = "Milk coffee 29000
Black coffee 25000
Peach tea 39000
Lychee tea 42000
Salt coffee 35000"
expect "news.txt of the branch has the line New: salt coffee" test "$(git show "$branch:news.txt" | tr -d '\r')" = "New: salt coffee"
expect "the hours of Duc are still there" test "$(git show "$branch:hours.txt" | tr -d '\r')" = "Mon to Fri 06:30-22:00"
cd ../cafe
expect "your branch and the server have the same commits" test "$(git rev-parse "$branch")" = "$(git -C ../server.git rev-parse "$branch")"
expect "no merge or rebase is waiting to be finished" test ! -e .git/MERGE_HEAD -a ! -e .git/rebase-merge -a ! -e .git/rebase-apply
expect "every change is committed" test -z "$(git status --porcelain)"
