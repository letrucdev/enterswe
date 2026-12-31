git init -q --bare server.git
git clone -q server.git binh
cd binh
echo "Milk coffee 29000" > menu.txt
git add menu.txt
git commit -q -m "Add the menu"
git push -q -u origin main
cd ..
git clone -q server.git duc
# Duc pushes first
cd duc
echo "Lychee tea 42000" >> menu.txt
git commit -q -a -m "Add lychee tea"
git push -q
# Binh did not see it
cd ../binh
echo "Mon to Fri 07:00-22:00" > hours.txt
git add hours.txt
git commit -q -m "Add the opening hours"
git push
git pull
git push
# git pull has already fetched. Do the second half, the merge, yourself
git merge --no-edit origin/main
git push
git log --oneline --graph
