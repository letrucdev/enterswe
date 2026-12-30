git init
printf '%s\n' "Milk coffee 29000" "Black coffee 25000" "White coffee 30000" "Egg coffee 40000" "Yogurt 30000" "Orange juice 35000" "Water 10000" "Peach tea 39000" > menu.txt
printf '%s\n' "Order 1: Milk coffee" > orders.log
git add menu.txt orders.log
git commit -m "Add the menu and the order log"

# The work that is not committed yet
printf '%s\n' "Milk coffee 32000" "Black coffee 25000" "White coffee 30000" "Egg coffee 40000" "Yogurt 30000" "Orange juice 35000" "Water 10000" "Peach tea 39000" "Salt coffee 35000" > menu.txt
printf '%s\n' "Order 2: Peach tea" >> orders.log
