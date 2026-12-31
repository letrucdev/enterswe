git init -q
echo "Milk coffee 29000" > menu.txt
git add menu.txt
git commit -q -m "Add the menu"
git switch -q -c peach-tea
echo "Peach tea 39000" >> menu.txt
git commit -q -a -m "Add peach tea"
git switch -q main
git branch -d peach-tea
git branch -D peach-tea
git reflog
git branch peach-tea HEAD@{1}
git log --oneline peach-tea
