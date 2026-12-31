git merge summer-menu || true
printf '%s\n' "Milk coffee 32000" "Black coffee 25000" "Yogurt 30000" "Peach tea 39000" "Lychee tea 42000" > menu.txt
printf '%s\n' "Mon to Fri 06:30-23:00" > hours.txt
git add menu.txt hours.txt
git commit -m "Merge summer-menu"
