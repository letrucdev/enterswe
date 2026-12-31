git init -q --bare server.git
git clone -q server.git binh
cd binh
echo "Milk coffee 29000" > menu.txt
git add menu.txt
git commit -q -m "Add the menu"
git push -q -u origin main
git clone -q ../server.git ../duc
cd ../duc
echo "Mon to Fri 07:00-22:00" > hours.txt
git add hours.txt
git commit -q -m "Add the opening hours"
git push -q
# Binh has a commit too, made without the one of Duc
cd ../binh
echo "Peach tea 39000" >> menu.txt
git commit -q -a -m "Add peach tea"
git pull
git pull --rebase
git log --oneline --graph
