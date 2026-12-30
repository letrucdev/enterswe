git init -q
printf '%s\n' "Milk coffee 29000" "Black coffee 25000" "White coffee 30000" "Egg coffee 40000" "Yogurt 30000" "Orange juice 35000" "Water 10000" "Peach tea 39000" "Lychee tea 42000" > menu.txt
git add menu.txt
git commit -q -m "Add the menu"
# Two changes for two reasons: the first price and the last price
printf '%s\n' "Milk coffee 32000" "Black coffee 25000" "White coffee 30000" "Egg coffee 40000" "Yogurt 30000" "Orange juice 35000" "Water 10000" "Peach tea 39000" "Lychee tea 45000" > menu.txt
# printf types the answers y and n, so that this example runs by itself
printf '%s\n' y n | git add -p menu.txt
echo
git commit -q -m "Raise the price of milk coffee"
git diff
