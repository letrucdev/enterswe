# server.git plays GitHub. cafe is your clone.
git init --bare server.git
git clone server.git cafe
cd cafe
printf '%s\n' "Milk coffee 29000" "Black coffee 25000" "Yogurt 30000" > menu.txt
git add menu.txt
git commit -m "Add the menu"
git push -u origin main

# #region pull-request
# Your pull request: the branch summer-menu, already pushed
git switch -c summer-menu
printf '%s\n' "Milk coffee 29000" "Black coffee 25000" "Yogurt 30000" "Peach tea 93000" > menu.txt
git commit -a -m "Add peach tea"
git push -u origin summer-menu
cd ..

# Duc's pull request was merged first, so main moved on
git clone server.git duc
cd duc
printf '%s\n' "Milk coffee 29000" "Black coffee 25000" "Yogurt 30000" "Lychee tea 42000" > menu.txt
git commit -a -m "Add lychee tea (#3)"
git push
# #endregion pull-request
cd ..
