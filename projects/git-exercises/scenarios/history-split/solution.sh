# Answer y to the first change (the price) and n to the second one (the new drink)
printf '%s\n' y n | git add -p menu.txt
git commit -m "Raise the price of milk coffee"
git add menu.txt
git commit -m "Add salt coffee"
git rm --cached orders.log
echo "orders.log" > .gitignore
git add .gitignore
git commit -m "Stop tracking the order log"
