git init -q
echo "Milk coffee 29000" > menu.txt
echo "Mon to Fri 07:00-22:00" > hours.txt
git add .
git commit -q -m "Add the menu and the hours"
git switch -q -c new-drink
echo "Salt coffee 35000" >> menu.txt
git commit -q -a -m "Add salt coffee"
# main gets a commit of its own
git switch -q main
echo "Mon to Fri 07:00-23:00" > hours.txt
git commit -q -a -m "Close at 23:00"
git merge --no-edit new-drink
git log --oneline --graph
