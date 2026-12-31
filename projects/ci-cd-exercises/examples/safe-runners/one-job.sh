#!/usr/bin/env bash
# Starts one runner in a new container and waits until its one job is done.
# Runs on the server as root. cafe-runner.service starts it again and sets REPO and HEADER_FILE.
set -euo pipefail

# #region token
token="$(curl --silent --show-error --fail --max-time 30 --request POST --header "@$HEADER_FILE" \
  "https://api.github.com/repos/$REPO/actions/runners/registration-token" | jq --exit-status --raw-output .token)" \
  || { echo "GitHub gave no registration token. The next try is in 5 minutes."; sleep 300; exit 1; }
# #endregion token

# #region inside
# These commands run inside the container.
inside='read -r token
./config.sh --unattended --ephemeral --disableupdate --url "$1" --token "$token" --labels cafe
exec ./run.sh'
# #endregion inside

# #region container
echo "$token" | docker run --rm --interactive --name cafe-runner --pull always \
  --network cafe-jobs --memory 2g --cpus 2 --pids-limit 512 \
  --cap-drop ALL --security-opt no-new-privileges \
  ghcr.io/actions/actions-runner:latest bash -ec "$inside" bash "https://github.com/$REPO"
# #endregion container
