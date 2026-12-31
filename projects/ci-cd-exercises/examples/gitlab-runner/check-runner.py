"""Checks the runner of the lesson. Run it on the server: sudo python3 check-runner.py"""
import subprocess
import sys
import tomllib

CONFIG = "/etc/gitlab-runner/config.toml"
CLEANUP = "/etc/cron.d/runner-cleanup"
GIGABYTE = 1024**3
failed = False


def expect(text, test):
    """Prints one line. An exception counts as not met."""
    global failed
    try:
        ok = bool(test())
    except (OSError, KeyError, ValueError, StopIteration, AttributeError, TypeError):
        ok = False
    print(("OK  " if ok else "TODO"), "", text)
    failed = failed or not ok


def output(*command):
    done = subprocess.run(command, capture_output=True, text=True)
    return done.stdout.strip() + done.stderr.strip()


def in_bytes(size):
    units = {"b": 1, "k": 1024, "m": 1024**2, "g": GIGABYTE}
    size = size.strip().lower()
    return int(size[:-1]) * units[size[-1]] if size[-1] in units else int(size)


def cleanup_line():
    with open(CLEANUP) as file:
        lines = [line.split() for line in file if line.strip() and not line.startswith("#")]
    # Five fields for the time, then the user, then the command.
    return next(line for line in lines if len(line) > 6 and line[5] == "root" and "prune" in line)


try:
    with open(CONFIG, "rb") as file:
        config = tomllib.load(file)
except PermissionError:
    sys.exit("Run it with sudo: sudo python3 check-runner.py")
except FileNotFoundError:
    sys.exit(f"{CONFIG} does not exist. Install the runner first.")
except tomllib.TOMLDecodeError as error:
    sys.exit(f"{CONFIG} is not valid TOML: {error}")

runners = config.get("runners", [])
docker = next((r["docker"] for r in runners if r.get("executor") == "docker" and "docker" in r), {})

expect("The service runs now", lambda: output("systemctl", "is-active", "gitlab-runner") == "active")
expect("The service starts again after a restart of the server", lambda: output("systemctl", "is-enabled", "gitlab-runner") == "enabled")
expect("GitLab knows every runner in the file", lambda: runners and "is valid" in output("gitlab-runner", "verify") and "is not valid" not in output("gitlab-runner", "verify"))
expect("No runner uses the shell executor", lambda: runners and all(r["executor"] != "shell" for r in runners))
expect("The server does two jobs at the same time", lambda: config["concurrent"] == 2)
expect("A job gets at most 1 GB of memory, without extra swap", lambda: in_bytes(docker["memory"]) == GIGABYTE and in_bytes(docker["memory_swap"]) == GIGABYTE)
expect("A job gets at most one CPU", lambda: float(docker["cpus"]) == 1)
expect("The jobs do not run in privileged mode", lambda: docker and not docker.get("privileged") and not docker.get("services_privileged"))
expect("The jobs cannot reach docker.sock", lambda: docker and not any("docker.sock" in v for v in docker.get("volumes", [])))
expect(f"{CLEANUP} deletes unused images every week", lambda: cleanup_line()[4] != "*")

print("Not finished yet" if failed else "Done")
sys.exit(1 if failed else 0)
