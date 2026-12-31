git init --bare server.git
git clone server.git cafe
cd cafe
printf '%s\n' "Milk coffee 29000" "Black coffee 25000" > menu.txt
git add menu.txt
git commit -m "Add the menu"
git push -u origin main

git switch -c lunch-menu
printf '%s\n' "Chiken rice 45000" > lunch.txt
git add lunch.txt
git commit -m "Add the lunch menu"
printf '%s\n' "Noodle soup 50000" >> lunch.txt
git commit -a -m "wip"
printf '%s\n' "Lunch 11:00-14:00" > hours.txt
git add hours.txt
git commit -m "hours"
printf '%s\n' "Chicken rice 45000" "Noodle soup 50000" > lunch.txt
git commit -a -m "fix typo"
git push -u origin lunch-menu

# Meanwhile Duc pushes a commit to main
git clone ../server.git ../duc
cd ../duc
printf '%s\n' "Peach tea 39000" >> menu.txt
git commit -a --author="Duc <duc@cafe.example>" -m "Add peach tea"
git push
cd ..
rm -rf duc
