git init
printf '%s\n' "Milk coffee 29000" "Black coffee 25000" "Yogurt 30000" > menu.txt
printf '%s\n' "Mon to Fri 07:00-22:00" > hours.txt
git add .
git commit -m "Add the menu and the hours"

git switch -c summer-menu
printf '%s\n' "Milk coffee 32000" "Black coffee 25000" "Yogurt 30000" "Peach tea 39000" > menu.txt
printf '%s\n' "Mon to Fri 07:00-23:00" > hours.txt
git commit -a -m "Summer menu: new price, peach tea, open until 23:00"

git switch main
printf '%s\n' "Milk coffee 29000" "Black coffee 25000" "Yogurt 30000" "Lychee tea 42000" > menu.txt
printf '%s\n' "Mon to Fri 06:30-22:00" > hours.txt
git commit -a -m "Add lychee tea, open from 06:30"
