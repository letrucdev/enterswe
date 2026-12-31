#!/usr/bin/env bash
# Starts a runner in a container. Runs on the server as root. cafe-runner.service starts it and sets REPO and HEADER_FILE.
set -euo pipefail

# These commands run inside the container.
inside='token="$(curl --silent --show-error --fail --request POST --header "$GITHUB_HEADER" \
  "https://api.github.com/repos/$REPO/actions/runners/registration-token" | jq --raw-output .token)"
./config.sh --unattended --disableupdate --url "https://github.com/$REPO" --token "$token" --labels cafe
exec ./run.sh'

docker run --name cafe-runner --pull always \
  --env REPO --env GITHUB_HEADER="$(cat "$HEADER_FILE")" \
  --volume /var/run/docker.sock:/var/run/docker.sock \
  --memory 2g --cpus 2 --pids-limit 512 --cap-drop ALL --security-opt no-new-privileges \
  ghcr.io/actions/actions-runner:latest bash -ec "$inside"
