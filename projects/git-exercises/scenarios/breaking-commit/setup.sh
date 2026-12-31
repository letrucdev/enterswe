git init
# A script with Windows line endings may not run, so Git always writes these files with Unix line endings
echo "*.sh text eol=lf" > .gitattributes
cat > bill.sh <<'BILL'
# Prints the price of some cups of milk coffee

cups="$1"
price=29000

total=$((cups * price))
if [ "$cups" -ge 5 ]; then
  total=$((total * 90 / 100))
fi

echo "$total"
BILL
git add .
git commit -m "Add the bill, with 10 percent off from 5 cups"
cat > check-bill.sh <<'CHECK'
# Succeeds when 5 cups cost 130500, and fails when they do not
total="$(bash bill.sh 5)"
echo "5 cups cost $total"
test "$total" = 130500
CHECK
git add .
git commit -m "Add a check for the bill"
git tag v1.0

# write_diary 1 7 makes one commit for each of the days 1 to 7
write_diary() {
  local day
  for day in $(seq "$1" "$2"); do
    echo "Day $day: open" >> diary.txt
    git add diary.txt
    git commit -m "Diary, day $day"
  done
}

write_diary 1 7
sed 's/^# Prints.*/&: bash bill.sh <cups>/' bill.sh > new && mv new bill.sh
git commit -a -m "Say how to use the bill"
write_diary 8 16
sed -e 's/-ge 5/-gt 5/' -e 's/^  total=.*/&  # 10 percent off/' bill.sh > new && mv new bill.sh
git commit -a -m "Make the bill easier to read"
write_diary 17 22
echo "# The cashier rounds the total by hand" >> bill.sh
git commit -a -m "Add a note for the cashier"
write_diary 23 25
