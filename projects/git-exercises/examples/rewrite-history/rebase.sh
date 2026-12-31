git init -q
echo "Milk coffee 29000" > menu.txt
git add menu.txt
git commit -q -m "Add the menu"
git switch -q -c opening-hours
echo "Mon to Fri 07:00-22:00" > hours.txt
git add hours.txt
git commit -q -m "Add the opening hours"
git switch -q main
echo "Peach tea 39000" >> menu.txt
git commit -q -a -m "Add peach tea"
git switch -q opening-hours
git log --oneline --graph --all
git rebase main
git log --oneline --graph --all
