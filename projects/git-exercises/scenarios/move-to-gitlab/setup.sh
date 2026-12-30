git init --bare github.git
git init --bare gitlab.git
git clone github.git menu
cd menu
echo "Milk coffee 29000" > menu.txt
git add menu.txt
git commit -m "Add the menu"
git tag -a v1.0.0 -m "First menu"
git push -u origin main
git push origin v1.0.0
git switch -c summer-menu
echo "Peach tea 39000" >> menu.txt
git commit -a -m "Add peach tea"
git push -u origin summer-menu
git switch main
