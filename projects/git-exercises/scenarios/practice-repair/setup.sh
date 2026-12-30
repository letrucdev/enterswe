git init --bare server.git
git clone server.git cafe
cd cafe
# Git may delete old unreachable commits after 30 days, and the dates of this repository are fixed.
git config gc.reflogExpireUnreachable never
printf '%s\n' "Milk coffee 29000" "Black coffee 25000" "White coffee 30000" "Peach tea 39000" > menu.txt
echo "Mon to Fri 07:00-22:00" > hours.txt
git add .
git commit -m "Add the menu and the hours"

# The branch that somebody deleted
git switch -c happy-hour
echo "14:00-16:00 every tea 25000" > happy-hour.txt
git add happy-hour.txt
git commit -m "Add the happy hour"
git switch main
git branch -D happy-hour

# The wrong price is on the server, with a good commit after it
printf '%s\n' "Milk coffee 2900" "Black coffee 25000" "White coffee 30000" "Peach tea 39000" > menu.txt
git commit -a -m "Update the menu"
echo "Mon to Fri 06:30-22:00" > hours.txt
git commit -a -m "Open at 06:30"
git push -u origin main

# The password is in a commit that is not pushed
git switch -c card-payment
echo "Cards: Visa, Mastercard" > payment.txt
echo "PAYMENT_PASSWORD=fake-password-123" > .env
git add -f .env payment.txt
git commit -m "Accept cards"

# The commit on the wrong branch
git switch main
echo "Matcha latte 45000" >> menu.txt
git commit -a -m "Add matcha latte"
