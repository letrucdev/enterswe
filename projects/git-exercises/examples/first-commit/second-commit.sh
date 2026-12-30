git init -q
echo "Milk coffee 29000" > menu.txt
git add menu.txt
git commit -q -m "Add the menu"
# The second version of the same file
echo "Peach tea 39000" >> menu.txt
git status --short
git add menu.txt
git commit -m "Add peach tea"
git log --oneline
git show --stat --oneline
