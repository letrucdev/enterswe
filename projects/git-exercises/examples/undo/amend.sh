git init -q
echo "Milk coffee 29000" > menu.txt
git add menu.txt
git commit -q -m "Add the menu"
echo "Peach tea 39000" >> menu.txt
echo "Mon to Fri 07:00-22:00" > hours.txt
git commit -a -m "Add peech tea and the hours"
# Two mistakes: "peech", and hours.txt is not in the commit
git add hours.txt
git commit --amend -m "Add peach tea and the hours"
git log --oneline
