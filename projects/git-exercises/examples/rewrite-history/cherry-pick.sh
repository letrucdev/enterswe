git init -q
echo "Milk coffee 2900" > menu.txt
git add menu.txt
git commit -q -m "Add the menu"
git branch release-1.0
echo "Peach tea 39000" > tea.txt
git add tea.txt
git commit -q -m "Add the tea menu"
echo "Milk coffee 29000" > menu.txt
git commit -q -a -m "Fix the price of milk coffee"
# The version that the cafe uses needs the fix, but not the new tea menu
git switch -q release-1.0
git cherry-pick -x main
git log -2 --format="%h %B"
ls
