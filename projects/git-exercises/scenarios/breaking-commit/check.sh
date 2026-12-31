expect "the bisect is finished" test ! -e .git/BISECT_START
expect "you are on main" test "$(git branch --show-current)" = main
expect "all the old commits are still on main" test "$(git log --format=%s main | grep -cE '^(Diary, day [0-9]+|Say how to use the bill|Make the bill easier to read|Add a note for the cashier)$')" = 28
broken="$(git log --format=%H --grep='^Make the bill easier to read$' main | tail -1)"
expect "the commit that broke the bill is reverted" test -n "$(git log --format=%h --grep="^This reverts commit $broken" main)"
expect "5 cups cost 130500" test "$(git show main:bill.sh | tr -d '\r' | bash -s 5)" = 130500
expect "4 cups cost 116000" test "$(git show main:bill.sh | tr -d '\r' | bash -s 4)" = 116000
expect "every change is committed" test -z "$(git status --porcelain)"
