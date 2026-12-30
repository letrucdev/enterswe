git init -q
echo "Milk coffee 29000" > menu.txt
echo "Order 1" > orders.log
echo "PRINTER_PASSWORD=change-me" > .env
git status --short
printf '%s\n' "*.log" ".env" > .gitignore
git status --short
