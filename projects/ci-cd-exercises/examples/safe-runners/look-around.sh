#!/usr/bin/env bash
# What can a job see and change here? This script only looks. It changes nothing.
answer() { if "$@" > /dev/null 2>&1; then echo yes; else echo no; fi; }
runner="${1:-/opt/actions-runner}"

echo "I am $(whoami) on $(hostname)"
echo "I see the file of an earlier job: $(answer test -r ~/visits.txt)"
echo "I can read the key of the runner: $(answer test -r "$runner/.credentials_rsaparams")"
echo "I can change svc.sh: $(answer test -w "$runner/svc.sh")"
echo "I can start a program every night: $(answer which crontab)"
echo "I can use Docker: $(answer docker ps)"
