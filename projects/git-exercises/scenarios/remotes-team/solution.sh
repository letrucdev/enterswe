cd binh
git pull --no-rebase --no-edit
git push
git switch -c summer-menu
echo "Peach tea 39000" >> menu.txt
git commit -a -m "Add peach tea"
git push -u origin summer-menu
