git init -q --bare server.git
git clone -q server.git cafe
cd cafe
echo "Milk coffee 2900" > menu.txt
git add menu.txt
git commit -q -m "Add the menu"
git tag -a v1.0.0 -m "First menu of 2026"
echo "Mon to Fri 07:00-22:00" > hours.txt
git add hours.txt
git commit -q -m "Add the opening hours"
git push -q -u origin main v1.0.0
# #region hotfix
git switch -c fix-coffee-price v1.0.0
echo "Milk coffee 29000" > menu.txt
git commit -q -a -m "Fix the price of milk coffee"
git tag -a v1.0.1 -m "Fix the price of milk coffee"
git push -q -u origin fix-coffee-price v1.0.1
git switch -q main
git merge -q --no-edit fix-coffee-price
git push -q
git log --oneline --graph
# #endregion hotfix
