# A bare repository has no files to edit. It plays the server.
git init -q --bare server.git
git clone server.git binh
cd binh
echo "Milk coffee 29000" > menu.txt
git add menu.txt
git commit -q -m "Add the menu"
git push -u origin main
git remote -v
git status -sb
