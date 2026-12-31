cd cafe
git reset origin/main
echo ".env" > .gitignore
echo "PAYMENT_PASSWORD=" > .env.example
git add .gitignore .env.example payment.txt
git commit -m "Accept cards"
git add menu.txt
git commit -m "Add salt coffee"
git log --all --oneline -- .env
git push
