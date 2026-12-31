"""Checks the backup of the lesson. Run it on the GitLab server: sudo python3 check-backup.py"""
import glob
import os
import re
import subprocess
import sys
import tarfile
import time

BACKUPS = "/var/opt/gitlab/backups/*_gitlab_backup.tar"
CONFIGS = "/etc/gitlab/config_backup/gitlab_config_*.tar"
CRON = "/etc/cron.d/gitlab-backup"
DAY = 24 * 60 * 60
failed = False


def expect(text, test):
    """Prints one line. An exception counts as not met."""
    global failed
    try:
        ok = bool(test())
    except (OSError, ValueError, IndexError, StopIteration, tarfile.TarError):
        ok = False
    print(("OK  " if ok else "TODO"), "", text)
    failed = failed or not ok


def newest(pattern):
    return max(glob.glob(pattern), key=os.path.getmtime)


def names(path):
    with tarfile.open(path) as archive:
        return archive.getnames()


def cron_line():
    with open(CRON) as file:
        return next(line.split() for line in file if line.strip() and not line.startswith("#"))


def on_other_machine():
    """The newest backup is on the other machine too, with the same size."""
    script, target = cron_line()[6:8]
    backup = newest(BACKUPS)
    size = subprocess.run(["ssh", "-i", "/root/.ssh/gitlab_backup", "-o", "BatchMode=yes", target,
                           f"stat -c %s gitlab-backups/{os.path.basename(backup)}"], capture_output=True, text=True).stdout
    return os.access(script, os.X_OK) and int(size) == os.path.getsize(backup)


def config_is_current():
    archive = newest(CONFIGS)
    files = ["etc/gitlab/gitlab.rb", "etc/gitlab/gitlab-secrets.json"]
    inside = [name.lstrip("/") for name in names(archive)]
    return all(name in inside and os.path.getmtime("/" + name) <= os.path.getmtime(archive) for name in files)


def keep_time():
    with open("/etc/gitlab/gitlab.rb") as file:
        return int(re.findall(r"^\s*gitlab_rails\['backup_keep_time'\]\s*=\s*(\d+)", file.read(), re.MULTILINE)[-1])


if os.geteuid() != 0:
    sys.exit("Run it with sudo: sudo python3 check-backup.py")

expect("The newest backup is less than one day old", lambda: time.time() - os.path.getmtime(newest(BACKUPS)) < DAY)
expect("It can be read, and has the database and the repositories", lambda: {"db", "repositories"} <= {name.split("/")[0] for name in names(newest(BACKUPS))})
expect("Old backups are deleted after a time that you chose", lambda: keep_time() > 0)
expect("cron makes one every day", lambda: cron_line()[2:6] == ["*", "*", "*", "root"])
expect("The other machine has the newest backup, complete", on_other_machine)
expect("The copy of the settings has gitlab-secrets.json and gitlab.rb, as they are now", config_is_current)

print("Not finished yet" if failed else "Done")
sys.exit(1 if failed else 0)
