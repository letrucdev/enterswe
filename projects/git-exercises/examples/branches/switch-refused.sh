git init -q
echo "Milk coffee 29000" > menu.txt
git add menu.txt
git commit -q -m "Add the menu"
git switch -q -c raise-price
echo "Milk coffee 32000" > menu.txt
git commit -q -a -m "Raise the price of milk coffee"
git switch -q main
# A change that is not committed, in a file that differs between the branches
echo "Milk coffee 25000" > menu.txt
git switch raise-price
git branch --show-current
