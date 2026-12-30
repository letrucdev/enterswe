# server.git plays GitHub
git init -q --bare server.git
git clone -q server.git cafe
cd cafe
echo "Milk coffee 29000" > menu.txt
git add menu.txt
git commit -q -m "Add the menu"
git push -q -u origin main
git switch -q -c raise-price
echo "Milk coffee 23000" > menu.txt
git commit -q -a -m "Raise the price of milk coffee"
git push -u origin raise-price
# What a pull request shows: the commits and the diff
git log --oneline main..raise-price
git diff main...raise-price
