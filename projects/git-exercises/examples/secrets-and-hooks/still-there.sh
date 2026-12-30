git init -q
echo "Milk coffee 29000" > menu.txt
echo "PAYMENT_PASSWORD=fake-password-123" > .env
git add .
git commit -q -m "Add the menu"
# Delete the file in a new commit
git rm -q .env
git commit -q -m "Delete the password"
git ls-files
git log -p --oneline -- .env
