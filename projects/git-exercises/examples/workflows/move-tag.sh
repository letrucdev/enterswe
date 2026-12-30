git init -q --bare server.git
git clone -q server.git cafe
cd cafe
echo "Milk coffee 29000" > menu.txt
git add menu.txt
git commit -q -m "Add the menu"
git tag -a v1.0.0 -m "First menu of 2026"
git push -q -u origin main v1.0.0
echo "Peach tea 39000" >> menu.txt
git commit -q -a -m "Add peach tea"
# #region move
git tag -a v1.0.0 -m "First menu, now with peach tea"
git tag -f -a v1.0.0 -m "First menu, now with peach tea"
git push origin v1.0.0
# #endregion move
