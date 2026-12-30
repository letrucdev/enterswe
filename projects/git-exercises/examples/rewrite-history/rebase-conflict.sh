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
git switch -q raise-price
git rebase main
cat menu.txt
echo "Milk coffee 32000" > menu.txt
git add menu.txt
git rebase --continue
git log --oneline
