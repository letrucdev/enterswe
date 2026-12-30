cd cafe
# 1. The matcha commit gets its own branch, and main goes back to the server's version
git branch matcha
git reset --hard origin/main
git push -u origin matcha
# 2. The reflog still knows the last commit of the deleted branch
git branch happy-hour "$(git reflog --format='%h %gs' | grep 'Add the happy hour' | cut -d' ' -f1)"
git push -u origin happy-hour
# 3. A new commit that does the opposite, because everybody already has the bad one
git revert --no-edit HEAD~1
git push
# 4. The commit is not pushed yet, so replace it
git switch card-payment
git rm --cached .env
echo ".env" > .gitignore
git add .gitignore
git commit --amend --no-edit
git push -u origin card-payment
