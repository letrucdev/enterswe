menu="Milk coffee 29000
Peach tea 39000"
expect "the server has the tag v1.2.1, and it is annotated" test "$(git -C server.git cat-file -t v1.2.1)" = tag
expect "v1.2.1 builds on v1.2.0" git -C server.git merge-base --is-ancestor v1.2.0 v1.2.1
expect "v1.2.1 has the right price" test "$(git -C server.git show v1.2.1:menu.txt | tr -d '\r')" = "$menu"
expect "v1.2.1 changes only menu.txt" test "$(git -C server.git diff --name-only v1.2.0 v1.2.1)" = menu.txt
expect "v1.2.0 is still the old version" test "$(git -C server.git show v1.2.0:menu.txt | tr -d '\r')" = "Milk coffee 29000
Peach tea 3900"
expect "main on the server has the right price" test "$(git -C server.git show main:menu.txt | tr -d '\r')" = "$menu"
expect "main on the server still has the new hours" test "$(git -C server.git show main:hours.txt | tr -d '\r')" = "Mon to Fri 07:00-23:00"
expect "every change is committed" test -z "$(git -C cafe status --porcelain)"
