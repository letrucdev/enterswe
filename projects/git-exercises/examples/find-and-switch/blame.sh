git init -q
printf '%s\n' "Milk coffee 29000" "Peach tea 39000" > menu.txt
git add menu.txt
git commit -q -m "Add the menu"
printf '%s\n' "Milk coffee 32000" "Peach tea 39000" > menu.txt
git commit -q -a --author="Duc <duc@cafe.example>" -m "Raise the price: milk costs more since January"
printf '%s\n' "Milk coffee 32000" "Lychee tea 42000" > menu.txt
git commit -q -a -m "Update the menu"
git blame menu.txt
git show -s HEAD~1
# Peach tea is gone, so blame has no line for it
git log --oneline -S "Peach tea" -- menu.txt
# Every version of line 1
git log --oneline -L 1,1:menu.txt
