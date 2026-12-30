git init -q --bare server.git
git clone -q server.git binh
cd binh
echo "Milk coffee 29000" > menu.txt
git add menu.txt
git commit -q -m "Add the menu"
git push -q -u origin main
git switch -q -c peach-tea
echo "Peach tea 39000" >> menu.txt
git commit -q -a -m "Add peech tea"
git push -q -u origin peach-tea
# Duc adds a commit to the same branch
git clone -q -b peach-tea ../server.git ../duc
cd ../duc
echo "Lychee tea 42000" >> menu.txt
git commit -q -a -m "Add lychee tea"
git push -q
# Binh does not know about it and rewrites the branch
cd ../binh
git commit -q --amend -m "Add peach tea"
git push --force-with-lease
