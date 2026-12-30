git init -q
echo "Milk coffee 29000" > menu.txt
git add menu.txt
git commit -q -m "Add the menu"
git switch -q --detach
echo "Egg coffee 40000" >> menu.txt
git commit -q -a -m "Try egg coffee"
git switch main
