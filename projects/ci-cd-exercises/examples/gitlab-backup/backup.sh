#!/usr/bin/env bash
# Makes a backup of GitLab and copies it to another machine. cron runs it as root on the GitLab server.
# Usage: backup.sh <user>@<backup server>
set -euo pipefail
target="$1"
start="$(mktemp)"
trap 'rm -f "$start"' EXIT
cd /var/opt/gitlab/backups

report() { logger -s -t gitlab-backup "$1"; }

# A failed backup can leave a file without a database, with the name of a good one.
no_backup() {
  find . -maxdepth 1 -name '*_gitlab_backup.tar' -newer "$start" -delete
  report "FAILED: no backup. See /var/log/gitlab/gitlab-rails/backup_json.log"
  exit 1
}

no_copy() {
  report "FAILED: the backup is only on this server, not on $target"
  exit 1
}

# #region backup
/opt/gitlab/bin/gitlab-backup create CRON=1 || no_backup
rsync --archive --ignore-existing --include='*_gitlab_backup.tar' --exclude='*' \
  -e "ssh -i /root/.ssh/gitlab_backup" ./ "$target:gitlab-backups/" || no_copy
ls -1 *_gitlab_backup.tar | sort -r | tail -n +8 | xargs -r -d '\n' rm --
report "OK: the backup is on $target"
# #endregion backup
