git init -q
echo "Milk coffee 29000" > menu.txt
git add menu.txt
git commit -q -m "Add the menu"
# A typing mistake: 2900 instead of 29000
echo "Milk coffee 2900" > menu.txt
git status --short
git restore menu.txt
cat menu.txt
git status --short
