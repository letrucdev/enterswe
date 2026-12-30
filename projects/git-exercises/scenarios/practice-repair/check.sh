menu() { git show "refs/heads/$1:menu.txt" | tr -d '\r'; }
cd server.git
expect "1. the branch matcha on the server sells matcha latte" grep -q "^Matcha latte 45000" <(menu matcha)
expect "1. main on the server does not sell matcha latte" bash -c "git cat-file -e main:menu.txt && ! git grep -q Matcha main -- menu.txt"
expect "2. the branch happy-hour is back on the server" git cat-file -e refs/heads/happy-hour:happy-hour.txt
expect "3. milk coffee costs 29000 in main on the server" grep -q "^Milk coffee 29000" <(menu main)
expect "3. the commits that everybody pulled are still in main" test "$(git log --format=%s main | grep -cE '^(Update the menu|Open at 06:30)$')" = 2
expect "3. the later change of the hours is still there" git grep -q "06:30-22:00" main -- hours.txt
expect "4. the branch card-payment on the server has payment.txt" git cat-file -e refs/heads/card-payment:payment.txt
expect "4. no branch on the server has the password" bash -c "! git log --all -p | grep -q fake-password-123"
cd ../cafe
expect "4. no local branch has the password" bash -c "! git log --branches -p | grep -q fake-password-123"
expect "4. .env is still on this machine" grep -q "^PAYMENT_PASSWORD=fake-password-123" .env
expect "4. Git ignores .env on the branch card-payment" bash -c "git show card-payment:.gitignore | grep -q env"
expect "your main and the server have the same commits" test "$(git rev-parse main)" = "$(git -C ../server.git rev-parse main)"
expect "no other change is waiting" test -z "$(git status --porcelain | grep -vE '\.env$')"
