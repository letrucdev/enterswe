git init -q
echo "Milk coffee 29000" > menu.txt
git add menu.txt
git commit -q -m "Add the menu"
echo "Peach tea 39000" >> menu.txt
echo "Call the milk supplier" > notes.txt
# The dot also puts the private notes on the list
git add .
git status --short
git restore --staged notes.txt
git status --short
