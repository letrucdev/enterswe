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
    except (OSError, ValueError, IndexError, KeyError, StopIteration, tarfile.TarError):
        ok = False
    print(("OK  " if ok else "TODO"), "", text)
    failed = failed or not ok


def newest(pattern):
    return max(glob.glob(pattern), key=os.path.getmtime)


def is_complete(path):
    """A failed backup has the same files, but an empty database."""
    with tarfile.open(path) as archive:
        sizes = {member.name: member.size for member in archive.getmembers()}
    return sizes["db/database.sql.gz"] > 1000 and any(name.startswith("repositories/") for name in sizes)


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
    """The newest archive holds the same text as the files that GitLab uses now."""
    with tarfile.open(newest(CONFIGS)) as archive:
        inside = {member.name.lstrip("./"): member for member in archive.getmembers()}
        for name in ("etc/gitlab/gitlab.rb", "etc/gitlab/gitlab-secrets.json"):
            with open("/" + name, "rb") as file:
                if archive.extractfile(inside[name]).read() != file.read():
                    return False
    return True


def last_report():
    return subprocess.run(["journalctl", "-t", "gitlab-backup", "-n", "1", "-o", "cat"], capture_output=True, text=True).stdout


def script_deletes_old_ones():
    with open(cron_line()[6]) as file:
        return re.search(r"tail -n \+\d+ \| xargs -r rm", file.read())


if os.geteuid() != 0:
    sys.exit("Run it with sudo: sudo python3 check-backup.py")

expect("The newest backup is less than one day old", lambda: time.time() - os.path.getmtime(newest(BACKUPS)) < DAY)
expect("It can be read, and has the database and the repositories", lambda: is_complete(newest(BACKUPS)))
expect("The nightly script deletes old backups", script_deletes_old_ones)
expect("The last run of the script wrote OK into the log", lambda: last_report().startswith("OK"))
expect("cron makes one every day", lambda: cron_line()[2:6] == ["*", "*", "*", "root"])
expect("The other machine has the newest backup, complete", on_other_machine)
expect("The copy of the settings has gitlab-secrets.json and gitlab.rb, as they are now", config_is_current)

print("Not finished yet" if failed else "Done")
sys.exit(1 if failed else 0)
