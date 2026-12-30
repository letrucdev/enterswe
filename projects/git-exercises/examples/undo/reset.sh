git init -q
echo "Milk coffee 29000" > menu.txt
git add menu.txt
git commit -q -m "Add the menu"
echo "Peach tea 39000" >> menu.txt
git commit -q -a -m "Add peach tea"
# 1. Only the commit goes away. The change stays on the list
git reset --soft HEAD~1
git status --short
git commit -q -m "Add peach tea"
# 2. The commit goes away and the list is emptied. The change stays in the file
git reset HEAD~1
git status --short
git commit -q -a -m "Add peach tea"
# 3. The commit, the list and the change in the file all go away
git reset --hard HEAD~1
git status --short
cat menu.txt
