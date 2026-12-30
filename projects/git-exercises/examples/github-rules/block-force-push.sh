git init -q --bare server.git
git clone -q server.git binh
echo "Milk coffee 29000" > binh/menu.txt
git -C binh add menu.txt
git -C binh commit -q -m "Add the menu"
git -C binh push -q -u origin main
git clone -q server.git duc
echo "Peach tea 39000" >> duc/menu.txt
git -C duc commit -q -a -m "Add peach tea"
git -C duc push -q
echo "Milk coffee 32000" > binh/menu.txt
git -C binh commit -q -a -m "Raise the price"
# #region rule
git -C server.git config receive.denyNonFastForwards true
git -C binh push --force
git -C server.git log --oneline main
# #endregion rule
