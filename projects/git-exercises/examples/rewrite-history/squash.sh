git init -q
echo "Milk coffee 29000" > menu.txt
git add menu.txt
git commit -q -m "Add the menu"
git switch -q -c lunch-menu
echo "Chiken rice 45000" > lunch.txt
git add lunch.txt
git commit -q -m "lunch"
echo "Noodle soup 50000" >> lunch.txt
git commit -q -a -m "wip"
printf '%s\n' "Chicken rice 45000" "Noodle soup 50000" > lunch.txt
git commit -q -a -m "fix typo"
# Print the list that Git opens in the editor, and change nothing
GIT_SEQUENCE_EDITOR=cat git rebase -q -i main
# sed changes the list and the message here. You type the same changes in your editor
export GIT_SEQUENCE_EDITOR="sed -i.bak -e '1s/^pick/reword/' -e '2,3s/^pick/fixup/'"
export GIT_EDITOR="sed -i.bak '1s/.*/Add the lunch menu/'"
git rebase -q -i main
git log --oneline --stat main..lunch-menu
