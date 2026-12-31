git init -q
echo "Milk coffee 29000" > menu.txt
git add menu.txt
git commit -q -m "Add the menu"
# Binh raises the price on a branch
git switch -q -c raise-price
echo "Milk coffee 32000" > menu.txt
git commit -q -a -m "Raise the price of milk coffee"
# Duc lowers it on main
git switch -q main
echo "Milk coffee 25000" > menu.txt
git commit -q -a -m "Lower the price of milk coffee"
git merge raise-price
git status --short
cat menu.txt
