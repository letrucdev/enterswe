git init -q
echo "Milk coffee 2900" > menu.txt
git add menu.txt
git commit -q -m "Add the menu"
git branch fix-price
echo "Peach tea 39000" >> menu.txt
git commit -q -a -m "Add peach tea"
echo "Lychee" >> menu.txt
# The new tea is half done when somebody finds a wrong price
git switch fix-price
git stash push -m "Lychee tea, half done"
git switch fix-price
git switch -q main
git stash list
git stash pop
