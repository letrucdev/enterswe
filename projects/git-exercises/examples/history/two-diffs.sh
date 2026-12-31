git init -q
echo "Milk coffee 29000" > menu.txt
git add menu.txt
git commit -q -m "Add the menu"
echo "Peach tea 39000" >> menu.txt
git add menu.txt
echo "Salt coffee 35000" >> menu.txt
git status --short
git diff
git diff --staged
