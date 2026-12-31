"""Checks the GitLab of the lesson. Run it on the server: sudo python3 check-gitlab.py"""
import os
import re
import subprocess
import sys
from urllib.parse import urlsplit

CONFIG = "/etc/gitlab/gitlab.rb"
# Names that nobody can own on the internet, so Let's Encrypt gives no certificate for them.
PRACTICE_NAMES = (".test", ".internal", ".home.arpa")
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
    """What a command prints. Nothing when the program is not installed."""
    try:
        return subprocess.run(command, capture_output=True, text=True).stdout.strip()
    except FileNotFoundError:
        return ""


def status(path, *options):
    """The HTTP status of a page, asked on this server, or 000 when the connection fails."""
    port = urlsplit(url).port or 443
    return output("curl", "--silent", "--output", "/dev/null", "--write-out", "%{http_code}", "--max-time", "30",
                  "--resolve", f"{host}:{port}:127.0.0.1", *options, url + path)


def certificate():
    """Which kind of certificate the server shows: trusted, self-signed or not valid."""
    if status("/users/sign_in") != "000":
        return "trusted"
    own = f"/etc/gitlab/ssl/{host}.crt"
    return "self-signed" if os.path.exists(own) and status("/users/sign_in", "--cacert", own) != "000" else "not valid"


def open_ports():
    """The ports that the firewall lets in, as text, such as 22 or 6000:6007."""
    rules = re.findall(r"^([\d:,]+)(?:/\w+)?\s.*\b(?:ALLOW|LIMIT) IN\b", firewall, re.MULTILINE)
    return {port for rule in rules for port in rule.split(",")}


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
firewall = output("ufw", "status", "verbose")
ssh_ports = set(re.findall(r"^port (\d+)", output("sshd", "-T"), re.MULTILINE)) or {"22"}
needed = ssh_ports | {"80", "443"}
found = certificate() if url.startswith("https://") else "not valid"
practice = host.endswith(PRACTICE_NAMES)

expect("Every part of GitLab runs", lambda: services and all(line.startswith("run:") for line in services))
expect(f"external_url starts with https:// ({url or 'not found'})", lambda: url.startswith("https://"))
if practice:
    expect(f"The certificate fits a practice name: self-signed (found: {found})", lambda: found in ("self-signed", "trusted"))
else:
    expect(f"Browsers trust the certificate of your domain (found: {found})", lambda: found == "trusted")
expect("The login page answers", lambda: status("/users/sign_in", "--insecure") == "200")
expect("Nobody can make an account without you", lambda: status("/users/sign_up", "--insecure") in ("302", "404"))
expect("There is a user for daily work, besides root", lambda: count("SELECT count(*) FROM users WHERE user_type = 0 AND state = 'active' AND username <> 'root'") > 0)
expect("There is a group", lambda: count("SELECT count(*) FROM namespaces WHERE type = 'Group'") > 0)
expect(f"The firewall is on, and lets in {', '.join(sorted(needed, key=int))}", lambda: "Status: active" in firewall and needed <= open_ports())
expect("The firewall refuses every other port", lambda: re.search(r"Default: (deny|reject) \(incoming\)", firewall) and open_ports() <= needed)

print("Not finished yet" if failed else "Done")
sys.exit(1 if failed else 0)
