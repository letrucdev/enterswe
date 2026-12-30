git init --bare server.git
git clone server.git cafe
cd cafe
printf '%s\n' "Milk coffee 29000" "Black coffee 25000" > menu.txt
git add menu.txt
git commit -m "Add the menu"
git push -u origin main

# Two commits that are not on the server yet. The first one has the password.
echo "Cards: Visa, Mastercard" > payment.txt
echo "PAYMENT_PASSWORD=fake-password-123" > .env
git add -f .env payment.txt
git commit -m "Accept cards"
echo "Salt coffee 35000" >> menu.txt
git commit -a -m "Add salt coffee"
