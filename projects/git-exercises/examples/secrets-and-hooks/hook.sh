git init -q
echo "Milk coffee 29000" > menu.txt
mkdir hooks
echo '#!/bin/sh' > hooks/pre-commit
echo 'git diff --cached --name-only --diff-filter=d | grep -qE "(^|/)\.env$" || exit 0' >> hooks/pre-commit
echo 'echo "Stopped: .env holds passwords. Run: git restore --staged .env"' >> hooks/pre-commit
echo 'exit 1' >> hooks/pre-commit
chmod +x hooks/pre-commit
git add --chmod=+x hooks/pre-commit
git add menu.txt
git commit -q -m "Add the menu and a hook"
git config core.hooksPath hooks
# Now make the mistake: add everything
echo "Salt coffee 35000" >> menu.txt
echo "PAYMENT_PASSWORD=fake-password-123" > .env
git add .
git commit -m "Add salt coffee"
git status --short
git commit -q --no-verify -m "Add salt coffee"
git show --stat --oneline
