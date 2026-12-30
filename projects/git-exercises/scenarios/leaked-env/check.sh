cd cafe
expect "no commit of main contains .env" test -z "$(git log --oneline main -- .env)"
expect "no commit of main contains the password" bash -c "! git log -p main | grep -q fake-password-123"
expect "payment.txt is still in main" git cat-file -e main:payment.txt
expect "the menu in main still has salt coffee" git grep -q "^Salt coffee 35000" main -- menu.txt
expect ".env is still on your disk, with the password" grep -q "^PAYMENT_PASSWORD=fake-password-123" .env
expect "Git ignores .env" git check-ignore -q .env
expect "the rule that ignores .env is committed" git grep -q "env" main -- .gitignore
expect ".env.example in main has the name PAYMENT_PASSWORD" git grep -q "^PAYMENT_PASSWORD" main -- .env.example
expect "every change is committed" test -z "$(git status --porcelain)"
expect "main is pushed" test "$(git rev-parse main)" = "$(git -C ../server.git rev-parse main)"
