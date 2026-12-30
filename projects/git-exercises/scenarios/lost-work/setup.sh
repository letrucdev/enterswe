git init
printf '%s\n' "Milk coffee 29000" "Black coffee 25000" > menu.txt
git add menu.txt
git commit -m "Add the menu"
printf '%s\n' "Mon to Fri 07:00-22:00" > hours.txt
git add hours.txt
git commit -m "Add the opening hours"

git switch -c lunch-menu
printf '%s\n' "Chicken rice 45000" > lunch.txt
git add lunch.txt
git commit -m "Add the lunch menu"
printf '%s\n' "Noodle soup 50000" >> lunch.txt
git commit -a -m "Add noodle soup"

git switch main
printf '%s\n' "Salt coffee 35000" >> menu.txt
git commit -a -m "Add salt coffee"
# Mistake 1: nobody had merged this branch
git branch -D lunch-menu
printf '%s\n' "Egg coffee 40000" >> menu.txt
git commit -a -m "Add egg coffee"
# Mistake 2: these two commits were needed
git reset --hard HEAD~2
