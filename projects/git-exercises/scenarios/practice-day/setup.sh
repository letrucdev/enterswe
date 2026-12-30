git init --bare server.git
git clone server.git duc
git -C duc config user.name "Duc"
git -C duc config user.email "duc@cafe.example"
cd duc
printf '%s\n' "Milk coffee 29000" "Black coffee 25000" "Peach tea 39000" > menu.txt
echo "Mon to Fri 07:00-22:00" > hours.txt
git add .
git commit -m "Add the menu and the hours"
git push -u origin main

# Your copy is from yesterday. Duc pushed one more commit after that.
git clone ../server.git ../cafe
echo "Mon to Fri 06:30-22:00" > hours.txt
git commit -a -m "Open at 06:30"
git push

# Duc finishes this commit now, and pushes it while you work.
echo "Lychee tea 42000" >> menu.txt
git commit -a -m "Add lychee tea"
cat > ../duc-merges.sh <<'END'
git -C "$(dirname "$0")/duc" push -q origin main && echo "Duc merged lychee tea into main"
END
