cd cafe
git pull
git switch -c salt-coffee
echo "Salt coffee 35000" >> menu.txt
echo "New: salt coffee" > news.txt
git add menu.txt news.txt
git commit -m "Add salt coffee"
git push -u origin salt-coffee
bash ../duc-merges.sh
git fetch
git merge origin/main || true
printf '%s\n' "Milk coffee 29000" "Black coffee 25000" "Peach tea 39000" "Lychee tea 42000" "Salt coffee 35000" > menu.txt
git add menu.txt
git commit -m "Merge main into salt-coffee"
git push
