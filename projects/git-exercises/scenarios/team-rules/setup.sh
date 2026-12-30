git init
mkdir recipes
printf '%s\n' "Milk coffee 29000" "Peach tea 39000" > menu.txt
printf '%s\n' "Mon to Fri 07:00-22:00" > hours.txt
printf '%s\n' "Brew 30 g of tea for 5 minutes" > recipes/peach-tea.txt
git add .
git commit -m "Add the menu, the hours and the recipes"
