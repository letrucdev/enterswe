# server.git plays GitHub. cafe is your clone.
git init --bare server.git
git clone server.git cafe
cd cafe
printf '%s\n' "Milk coffee 29000" "Peach tea 3900" > menu.txt
git add menu.txt
git commit -m "Add the menu"
git tag -a v1.2.0 -m "Menu of January"
git push -u origin main v1.2.0

# Work for the next version, not released yet
printf '%s\n' "Mon to Fri 07:00-23:00" > hours.txt
git add hours.txt
git commit -m "Open until 23:00"
git push
