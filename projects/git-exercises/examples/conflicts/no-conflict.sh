git init -q
printf '%s\n' "Milk coffee 29000" "Black coffee 25000" "White coffee 30000" "Peach tea 39000" > menu.txt
git add menu.txt
git commit -q -m "Add the menu"
git switch -q -c raise-price
printf '%s\n' "Milk coffee 32000" "Black coffee 25000" "White coffee 30000" "Peach tea 39000" > menu.txt
git commit -q -a -m "Raise the price of milk coffee"
git switch -q main
printf '%s\n' "Milk coffee 29000" "Black coffee 25000" "White coffee 30000" "Peach tea 35000" > menu.txt
git commit -q -a -m "Lower the price of peach tea"
git merge raise-price
cat menu.txt
