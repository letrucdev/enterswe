git init -q
echo "Milk coffee 29000" > menu.txt
git add menu.txt
git commit -q -m "Add the menu"
# This commit should be on a branch, not on main
echo "Peach tea 39000" >> menu.txt
git commit -q -a -m "Add peach tea"
git branch peach-tea
git reset --hard HEAD~1
git switch peach-tea
git log --oneline --graph --all
