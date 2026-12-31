"""Checks the GitLab of the lesson. Run it on the server: sudo python3 check-gitlab.py"""
import os
import re
import subprocess
import sys
from urllib.parse import urlsplit

CONFIG = "/etc/gitlab/gitlab.rb"
failed = False


def expect(text, test):
    """Prints one line. An exception counts as not met."""
    global failed
    try:
        ok = bool(test())
    except (OSError, ValueError, IndexError, AttributeError):
        ok = False
    print(("OK  " if ok else "TODO"), "", text)
    failed = failed or not ok


def output(*command):
    return subprocess.run(command, capture_output=True, text=True).stdout.strip()


def status(path):
    """The HTTP status of a page, asked on this server. The certificate must be valid."""
    own = f"/etc/gitlab/ssl/{host}.crt"
    trust = ["--cacert", own] if os.path.exists(own) else []
    port = urlsplit(url).port or 443
    return output("curl", "--silent", "--output", "/dev/null", "--write-out", "%{http_code}", "--max-time", "30",
                  "--resolve", f"{host}:{port}:127.0.0.1", *trust, url + path)


def count(sql):
    return int(output("gitlab-psql", "--tuples-only", "--no-align", "--command", sql))


if os.geteuid() != 0:
    sys.exit("Run it with sudo: sudo python3 check-gitlab.py")
if not os.path.exists(CONFIG):
    sys.exit(f"{CONFIG} does not exist. Install GitLab first.")

with open(CONFIG) as file:
    addresses = re.findall(r"^\s*external_url\s+['\"]([^'\"]+)['\"]", file.read(), re.MULTILINE)
url = addresses[-1].rstrip("/") if addresses else ""
host = urlsplit(url).hostname or ""
services = [line for line in output("gitlab-ctl", "status").splitlines() if line]
firewall = output("ufw", "status")

expect("Every part of GitLab runs", lambda: services and all(line.startswith("run:") for line in services))
expect(f"external_url starts with https:// ({url or 'not found'})", lambda: url.startswith("https://"))
expect("The login page answers over HTTPS, with a valid certificate", lambda: status("/users/sign_in") == "200")
expect("Nobody can make an account without you", lambda: status("/users/sign_up") in ("302", "404"))
expect("There is a user for daily work, besides root", lambda: count("SELECT count(*) FROM users WHERE user_type = 0 AND state = 'active' AND username <> 'root'") > 0)
expect("There is a group", lambda: count("SELECT count(*) FROM namespaces WHERE type = 'Group'") > 0)
expect("The firewall is on, and ports 22, 80 and 443 are open", lambda: "Status: active" in firewall and all(re.search(rf"^{port}(/tcp)?\s+ALLOW", firewall, re.MULTILINE) for port in (22, 80, 443)))

print("Not finished yet" if failed else "Done")
sys.exit(1 if failed else 0)
