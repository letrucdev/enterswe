git init
printf '%s\n' "Milk coffee 29000" "Peach tea 39000" > menu.txt
printf '%s\n' "Mon to Fri 07:00-22:00" > hours.txt
git add .
git commit -m "Add the menu and the hours"

# The new drink was written on main and is not committed yet
printf '%s\n' "Egg coffee 40000" >> menu.txt
