git reflog
# HEAD@{1} is where main was before the reset
git reset --hard HEAD@{1}
# The id stands in the line "commit: Add noodle soup" of the reflog
git branch lunch-menu "$(git reflog --format='%h %gs' | grep 'commit: Add noodle soup' | cut -d ' ' -f 1)"
