git init -q
echo "Milk coffee 29000" > menu.txt
git add menu.txt
git commit -q -m "Add the menu"
echo "Peach tea 39000" >> menu.txt
echo "Mon to Fri 07:00-22:00" > hours.txt
git stash push -q -m "Without -u"
git status --short
git stash pop -q
git stash push -q -u -m "With -u"
git status --short
git stash list
