git init -q
echo "Milk coffee 29000" > menu.txt
git add menu.txt
git commit -q -m "Add the menu"
echo "Milk coffee 32000" > menu.txt
git stash push -q -m "Raise the price"
echo "Milk coffee 25000" > menu.txt
git commit -q -a -m "Lower the price of milk coffee"
git stash pop
cat menu.txt
echo "Milk coffee 32000" > menu.txt
git restore --staged menu.txt
git stash list
git stash drop
git status --short
