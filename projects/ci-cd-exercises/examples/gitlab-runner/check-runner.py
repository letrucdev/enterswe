"""Checks the runner of the lesson. Run it on the server: sudo python3 check-runner.py"""
import subprocess
import sys
import tomllib

CONFIG = "/etc/gitlab-runner/config.toml"
CLEANUP = "/etc/cron.d/runner-cleanup"
CLEAR_CACHE = "/usr/share/gitlab-runner/clear-docker-cache"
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


def limited(docker, prefix=""):
    """At most 1 GB of memory, no extra swap, and one CPU."""
    memory, swap = in_bytes(docker[f"{prefix}memory"]), in_bytes(docker[f"{prefix}memory_swap"])
    return memory == swap == GIGABYTE and float(docker[f"{prefix}cpus"]) == 1


def cleanup_line():
    with open(CLEANUP) as file:
        lines = [line.split() for line in file if line.strip() and not line.startswith("#")]
    # Five fields for the time, then the user, then the command.
    return next(line for line in lines if len(line) > 6 and line[5] == "root" and "prune" in line)


def cleans_every_week():
    line = cleanup_line()
    minute, hour, day, month, weekday = line[:5]
    prune = " ".join(line[6:]).split("&&")[0].split()
    options = set(prune[prune.index("prune") + 1:])
    return (minute.isdigit() and hour.isdigit() and (day, month) == ("*", "*") and weekday != "*"
            and prune[:2] == ["docker", "system"] and options & {"-a", "--all", "-af", "-fa"} and options & {"-f", "--force", "-af", "-fa"})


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
dockers = [r.get("docker", {}) for r in runners]
linux = next((r.get("docker", {}) for r in runners if r.get("name") == "linux-docker"), {})
verified = output("gitlab-runner", "verify")

expect("The service runs now", lambda: output("systemctl", "is-active", "gitlab-runner") == "active")
expect("The service starts again after a restart of the server", lambda: output("systemctl", "is-enabled", "gitlab-runner") == "enabled")
expect("The runner understands every line of the file", lambda: "Configuration file is valid" in output("gitlab-runner", "lint"))
expect("GitLab knows every runner in the file", lambda: runners and "is valid" in verified and "is not valid" not in verified)
expect("There is a runner with the name linux-docker", lambda: linux)
expect("No runner uses the shell executor", lambda: runners and all(r["executor"] != "shell" for r in runners))
expect("The server does at most two jobs at the same time", lambda: config["concurrent"] in (1, 2))
expect("A job of linux-docker gets at most 1 GB of memory, no extra swap, and one CPU", lambda: limited(linux))
expect("Each service of its jobs gets the same limits", lambda: limited(linux, "service_"))
expect("No runner starts its jobs in privileged mode", lambda: dockers and not any(d.get("privileged") for d in dockers))
expect("Privileged services are allowed only for chosen images", lambda: dockers and not linux.get("services_privileged") and all(d.get("allowed_privileged_services") and "*" not in d["allowed_privileged_services"] for d in dockers if d.get("services_privileged")))
expect("No job can reach docker.sock", lambda: dockers and not any("docker.sock" in v for d in dockers for v in d.get("volumes", [])))
expect(f"{CLEANUP} deletes unused images once a week", cleans_every_week)
expect("It deletes the old caches too", lambda: CLEAR_CACHE in cleanup_line())

print("Not finished yet" if failed else "Done")
sys.exit(1 if failed else 0)
