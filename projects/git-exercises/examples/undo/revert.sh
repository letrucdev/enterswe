git init -q
echo "Milk coffee 29000" > menu.txt
git add menu.txt
git commit -q -m "Add the menu"
echo "Mon to Fri 24 hours" > hours.txt
git add hours.txt
git commit -q -m "Open all night"
echo "Peach tea 39000" >> menu.txt
git commit -q -a -m "Add peach tea"
# The commit before the last one was wrong
git revert --no-edit HEAD~1
git log --oneline
ls
