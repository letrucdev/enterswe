#!/usr/bin/env bash
# Makes a backup of GitLab and copies it to another machine. cron runs it as root on the GitLab server.
# Usage: backup.sh <user>@<backup server>
set -euo pipefail
target="$1"

# #region backup
/opt/gitlab/bin/gitlab-backup create CRON=1
rsync --archive --ignore-existing --include='*_gitlab_backup.tar' --exclude='*' \
  -e "ssh -i /root/.ssh/gitlab_backup" /var/opt/gitlab/backups/ "$target:gitlab-backups/"
# #endregion backup
