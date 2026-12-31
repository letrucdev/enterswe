git init -q
echo "Milk coffee 29000" > menu.txt
git add menu.txt
git commit -q -m "Add the menu"
git switch -c new-drink
echo "Salt coffee 35000" >> menu.txt
git commit -q -a -m "Add salt coffee"
git branch
git log --oneline --decorate
git switch main
cat menu.txt
