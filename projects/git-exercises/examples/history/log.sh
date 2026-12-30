git init -q
echo "Milk coffee 29000" > menu.txt
echo "Mon to Fri 07:00-22:00" > hours.txt
git add .
git commit -q -m "Add the menu and the hours"
echo "Mon to Fri 07:00-23:00" > hours.txt
git commit -q -a -m "Close at 23:00" -m "Students of the evening classes asked for it."
echo "Peach tea 39000" >> menu.txt
git commit -q -a -m "Add peach tea"
git log --oneline --graph
git log --oneline -- hours.txt
git log -p -1
git show HEAD~1
