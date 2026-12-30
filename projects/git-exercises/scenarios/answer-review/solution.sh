cd cafe
printf '%s\n' "Milk coffee 29000" "Black coffee 25000" "Yogurt 30000" "Peach tea 39000" > menu.txt
git commit -a -m "Fix the price of peach tea"
git fetch origin
git merge origin/main || true
printf '%s\n' "Milk coffee 29000" "Black coffee 25000" "Yogurt 30000" "Peach tea 39000" "Lychee tea 42000" > menu.txt
git add menu.txt
git commit -m "Merge main into summer-menu"
git push
