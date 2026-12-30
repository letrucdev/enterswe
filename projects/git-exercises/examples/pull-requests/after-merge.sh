git init -q --bare server.git
git clone -q server.git cafe
cd cafe
echo "Milk coffee 29000" > menu.txt
git add menu.txt
git commit -q -m "Add the menu"
git push -q -u origin main
git switch -q -c raise-price
echo "Milk coffee 32000" > menu.txt
git commit -q -a -m "Raise the price of milk coffee"
git push -q -u origin raise-price
# The folder website plays the buttons "Squash and merge" and "Delete branch"
git clone -q ../server.git ../website
git -C ../website merge -q --squash origin/raise-price
git -C ../website commit -q -m "Raise the price of milk coffee (#2)"
git -C ../website push -q origin main :raise-price
# #region cleanup
git switch main
git pull --prune
git branch -d raise-price
git branch -D raise-price
git log --oneline
# #endregion cleanup
