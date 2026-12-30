git init -q --bare server.git
git clone -q server.git binh
cd binh
echo "Milk coffee 29000" > menu.txt
git add menu.txt
git commit -q -m "Add the menu"
git push -q -u origin main
cd ..
git clone -q server.git duc
cd duc
echo "Lychee tea 42000" >> menu.txt
git commit -q -a -m "Add lychee tea"
git push -q
cd ../binh
git fetch
git status -sb
cat menu.txt
git log --oneline main..origin/main
git pull
cat menu.txt
