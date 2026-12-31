#!/usr/bin/env bash
# Starts one runner from a just-in-time configuration, which arrives through standard input.
# Runs on the server as the user deploy, who may run limit-network.sh, and only this script, with sudo.
set -euo pipefail

# A restart of the server deletes the firewall rules, but not the network. So set them each time.
sudo --non-interactive /opt/cafe-runner/limit-network.sh < /dev/null \
  || { echo "The private network is not closed, so no runner starts." >&2; exit 1; }

docker run --rm --interactive --pull always \
  --network cafe-jobs --memory 2g --cpus 2 --pids-limit 512 --cap-drop ALL --security-opt no-new-privileges \
  ghcr.io/actions/actions-runner:latest bash -ec 'read -r config; exec ./run.sh --jitconfig "$config"'
