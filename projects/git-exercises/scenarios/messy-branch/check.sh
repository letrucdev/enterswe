expect "no rebase is waiting to be finished" test ! -e cafe/.git/rebase-merge -a ! -e cafe/.git/rebase-apply
cd cafe
main="$(git -C ../server.git rev-parse main)"
expect "lunch-menu is on top of the newest main of the server" git merge-base --is-ancestor "$main" lunch-menu
expect "lunch-menu has the two commits in the right order" test "$(git log --format=%s "$main..lunch-menu")" = "Add the lunch hours
Add the lunch menu"
expect "the first commit has only lunch.txt" test "$(git show --format= --name-only lunch-menu~1)" = lunch.txt
expect "the second commit has only hours.txt" test "$(git show --format= --name-only lunch-menu)" = hours.txt
expect "the lunch menu has not changed" test "$(git show lunch-menu:lunch.txt | tr -d '\r')" = "Chicken rice 45000
Noodle soup 50000"
expect "the lunch hours have not changed" test "$(git show lunch-menu:hours.txt | tr -d '\r')" = "Lunch 11:00-14:00"
expect "the server has the same lunch-menu" test "$(git -C ../server.git rev-parse lunch-menu)" = "$(git rev-parse lunch-menu)"
expect "main on the server still ends with the commit of Duc" test "$(git -C ../server.git log -1 --format=%s main)" = "Add peach tea"
expect "every change is committed" test -z "$(git status --porcelain)"
