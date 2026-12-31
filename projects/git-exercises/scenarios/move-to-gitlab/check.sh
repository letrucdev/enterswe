cd menu || true
expect "the old server is the remote github" bash -c "git remote get-url github | grep -q 'github\.git/*$'"
expect "the new server is the remote origin" bash -c "git remote get-url origin | grep -q 'gitlab\.git/*$'"
expect "main is on the new server" test "$(git rev-parse main)" = "$(git -C ../gitlab.git rev-parse main)"
expect "summer-menu is on the new server" test "$(git rev-parse summer-menu)" = "$(git -C ../gitlab.git rev-parse summer-menu)"
expect "the tag v1.0.0 is on the new server" test "$(git rev-parse v1.0.0)" = "$(git -C ../gitlab.git rev-parse v1.0.0)"
expect "git push on main goes to the new server" test "$(git rev-parse --abbrev-ref 'main@{push}')" = origin/main
