# server.git plays the role of GitLab
git init -q --bare server.git
git clone -q server.git menu
cd menu
echo "Milk coffee 29000" > menu.txt
git add menu.txt
git commit -q -m "Add the menu"
git push -q -u origin main
git switch -q -c add-peach-tea
echo "Peach tea 39000" >> menu.txt
git commit -q -a -m "Add peach tea"
git push -u origin add-peach-tea
