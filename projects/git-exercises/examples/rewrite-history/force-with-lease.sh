git init -q --bare server.git
git clone -q server.git binh
cd binh
echo "Milk coffee 29000" > menu.txt
git add menu.txt
git commit -q -m "Add the menu"
git switch -q -c peach-tea
echo "Peach tea 39000" >> menu.txt
git commit -q -a -m "Add peech tea"
git push -q -u origin main peach-tea
# Binh corrects the message of a commit that is already on the server
git commit -q --amend -m "Add peach tea"
git push
git push --force-with-lease
