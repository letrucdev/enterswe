git init -q
printf '%s\n' "Milk coffee 29000" > menu.txt
git add menu.txt
git commit -q -m "Add the menu"
for day in 1 2 3 4; do echo "Day $day" >> diary.txt; git add diary.txt; git commit -q -m "Diary, day $day"; done
echo "Milk coffee 2900" > menu.txt
git commit -q -a -m "Tidy the menu"
for day in 5 6 7; do echo "Day $day" >> diary.txt; git commit -q -a -m "Diary, day $day"; done
git bisect start
git bisect bad
git bisect good HEAD~8
cat menu.txt
git bisect good
cat menu.txt
git bisect bad
cat menu.txt
git bisect bad
git bisect reset
