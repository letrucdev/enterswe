git init -q
echo "Order 1" > orders.log
git add orders.log
git commit -q -m "Add the order log by mistake"
echo "*.log" > .gitignore
echo "Order 2" >> orders.log
git status --short
git rm --cached orders.log
git add .gitignore
git commit -q -m "Stop tracking the order log"
echo "Order 3" >> orders.log
git status --short
cat orders.log
