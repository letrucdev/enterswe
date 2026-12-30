git init -q cafe
cd cafe
echo "Milk coffee 2900" > menu.txt
git add menu.txt
git commit -q -m "Add the menu"
echo "Lychee" >> menu.txt
# A second folder for the fix. The half-done tea stays where it is
git worktree add -b fix-price ../cafe-fix main
cd ../cafe-fix
echo "Milk coffee 29000" > menu.txt
git commit -q -a -m "Fix the price of milk coffee"
cd ../cafe
git worktree list
git status --short
git switch fix-price
git worktree remove ../cafe-fix
git log --oneline --all
