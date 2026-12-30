git bisect start HEAD v1.0
git bisect run bash check-bill.sh
broken="$(git rev-parse refs/bisect/bad)"
git bisect reset
git revert --no-edit "$broken"
bash check-bill.sh
