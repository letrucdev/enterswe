git switch -c winter-menu
git commit -a -m "Add egg coffee"
git switch main
echo "Mon to Fri 07:00-23:00" > hours.txt
git commit -a -m "Close at 23:00"
git merge --no-edit winter-menu
git branch -d winter-menu
