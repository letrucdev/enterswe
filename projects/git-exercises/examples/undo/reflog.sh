git init -q
echo "Milk coffee 29000" > menu.txt
git add menu.txt
git commit -q -m "Add the menu"
echo "Peach tea 39000" >> menu.txt
git commit -q -a -m "Add peach tea"
echo "Lychee tea 42000" >> menu.txt
git commit -q -a -m "Add lychee tea"
# One commit had to go, but this removes two
git reset --hard HEAD~2
git log --oneline
git reflog
git reset --hard HEAD@{1}
git log --oneline
