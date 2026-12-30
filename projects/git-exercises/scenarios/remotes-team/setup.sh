# server.git plays GitHub. binh is your repository, duc is the one of your colleague.
git init --bare server.git
git clone server.git binh
cd binh
printf '%s\n' "Milk coffee 29000" "Black coffee 25000" > menu.txt
printf '%s\n' "Mon to Fri 07:00-22:00" > hours.txt
git add .
git commit -m "Add the menu and the hours"
git push -u origin main
cd ..

git clone server.git duc
cd duc
printf '%s\n' "Mon to Fri 06:30-22:00" > hours.txt
git commit -a -m "Open at 06:30"
git push
cd ..

# Your commit, not pushed yet
cd binh
printf '%s\n' "Salt coffee 35000" >> menu.txt
git commit -a -m "Add salt coffee"
