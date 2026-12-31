git init -q
echo "Milk coffee 29000" > menu.txt
git add menu.txt
git commit -q -m "Add the menu"
echo "Peach tea 39000" >> menu.txt
git commit -q -a -m "Add peach tea"
git switch --detach HEAD~1
git status
echo "Egg coffee 40000" >> menu.txt
git commit -q -a -m "Try egg coffee"
# Give the commit a name before you leave
git switch -c try-egg-coffee
git switch main
git branch
