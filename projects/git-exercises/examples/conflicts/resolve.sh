git init -q
echo "Milk coffee 29000" > menu.txt
git add menu.txt
git commit -q -m "Add the menu"
git switch -q -c raise-price
echo "Milk coffee 32000" > menu.txt
git commit -q -a -m "Raise the price of milk coffee"
git switch -q main
echo "Milk coffee 25000" > menu.txt
git commit -q -a -m "Lower the price of milk coffee"
git merge -q raise-price
# Write the line that the cafe agreed on, without the markers
echo "Milk coffee 32000" > menu.txt
git add menu.txt
git status
git commit -m "Merge raise-price: milk coffee costs 32000"
git log --oneline --graph
