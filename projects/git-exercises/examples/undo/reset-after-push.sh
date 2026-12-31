git init -q --bare server.git
git clone -q server.git cafe
cd cafe
echo "Milk coffee 29000" > menu.txt
git add menu.txt
git commit -q -m "Add the menu"
echo "Peach tea 39000" >> menu.txt
git commit -q -a -m "Add peach tea"
git push -q -u origin main
# The server and the other people still have the commit that is removed here
git reset --hard HEAD~1
git push
