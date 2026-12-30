cd cafe
git fetch
git rebase origin/main
# Your editor shows four lines. sed moves "fix typo" above "hours" and changes the words, as you do by hand
export GIT_SEQUENCE_EDITOR="sed -i.bak -e '2s/^pick/fixup/' -e '3{h;d;}' -e '4{s/^pick/fixup/;G;}'"
git rebase -i origin/main
git commit --amend -m "Add the lunch hours"
git push --force-with-lease
