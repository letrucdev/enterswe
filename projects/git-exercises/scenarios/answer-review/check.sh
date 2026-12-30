expect "the pull request has the right menu: both teas, the right price, no conflict markers" test "$(git -C server.git show summer-menu:menu.txt | tr -d '\r')" = "Milk coffee 29000
Black coffee 25000
Yogurt 30000
Peach tea 39000
Lychee tea 42000"
expect "summer-menu on the server contains everything of main" git -C server.git merge-base --is-ancestor main summer-menu
expect "the first commit of the pull request is still there: no force push" test -n "$(git -C server.git log --format=%H --grep='^Add peach tea$' summer-menu ^main)"
expect "main on the server has only the two commits it had" test "$(git -C server.git log --format=%s main)" = "Add lychee tea (#3)
Add the menu"
expect "the server has no other branch" test "$(git -C server.git for-each-ref --format='%(refname:short)' refs/heads)" = "main
summer-menu"
expect "every change is committed" test -z "$(git -C cafe status --porcelain)"
