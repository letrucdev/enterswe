git init -q --bare server.git
git clone -q server.git cafe
cd cafe
echo "Milk coffee 29000" > menu.txt
git add menu.txt
git commit -q -m "Add the menu"
git tag -a v1.0.0 -m "First menu of 2026"
git tag try-1
git push -q -u origin main
git ls-remote --tags origin
git push origin v1.0.0
git ls-remote --tags origin
git show --stat v1.0.0
