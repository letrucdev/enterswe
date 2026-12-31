cd cafe
git switch -c fix-peach-tea v1.2.0
printf '%s\n' "Milk coffee 29000" "Peach tea 39000" > menu.txt
git commit -a -m "Fix the price of peach tea"
git tag -a v1.2.1 -m "Fix the price of peach tea"
git push origin v1.2.1
git switch main
git merge --no-edit fix-peach-tea
git push
