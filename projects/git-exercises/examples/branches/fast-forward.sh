git init -q
echo "Milk coffee 29000" > menu.txt
git add menu.txt
git commit -q -m "Add the menu"
git switch -q -c new-drink
echo "Salt coffee 35000" >> menu.txt
git commit -q -a -m "Add salt coffee"
git switch -q main
git merge new-drink
git log --oneline --decorate
git branch -d new-drink
