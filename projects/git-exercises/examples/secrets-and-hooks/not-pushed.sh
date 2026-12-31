git init -q
echo "Milk coffee 29000" > menu.txt
echo "PAYMENT_PASSWORD=fake-password-123" > .env
git add .
git commit -q -m "Add the menu"
# Take .env out of the commit, and keep the file on the disk
git rm --cached .env
echo ".env" > .gitignore
echo "PAYMENT_PASSWORD=" > .env.example
git add .gitignore .env.example
git commit -q --amend -m "Add the menu"
git ls-files
git log --all --oneline -- .env
cat .env
git status --short
