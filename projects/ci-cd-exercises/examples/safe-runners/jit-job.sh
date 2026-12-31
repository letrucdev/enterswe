#!/usr/bin/env bash
# Starts one runner from a just-in-time configuration, which arrives through standard input.
set -euo pipefail

docker run --rm --interactive --pull always \
  --network cafe-jobs --memory 2g --cpus 2 --cap-drop ALL --security-opt no-new-privileges \
  ghcr.io/actions/actions-runner:latest bash -ec 'read -r config; exec ./run.sh --jitconfig "$config"'
