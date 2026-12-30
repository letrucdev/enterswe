#!/usr/bin/env bash
# Runs on the server: replaces the container "cafe" with a new version, and goes back when it is not healthy.
# Usage: bash deploy.sh <image>:<version>
set -euo pipefail
image="$1"

# #region functions
start() {
  docker stop cafe > /dev/null 2>&1 || true
  docker rm cafe > /dev/null 2>&1 || true
  docker run --detach --name cafe --restart unless-stopped \
    --publish 80:8080 --env APP_VERSION="${1##*:}" "$1" > /dev/null
}

healthy() {
  for attempt in 1 2 3 4 5 6 7 8 9 10; do
    if curl --fail --silent --max-time 2 http://localhost/health; then echo; return 0; fi
    echo "Attempt $attempt: no answer yet"
    sleep 1
  done
  return 1
}
# #endregion functions

# #region main
docker image inspect "$image" > /dev/null 2>&1 || docker pull --quiet "$image"
previous="$(docker inspect --format '{{.Config.Image}}' cafe 2> /dev/null || true)"

if start "$image" && healthy; then
  echo "Deployed $image"
  exit 0
fi

echo "$image is not healthy. Its last log lines:"
docker logs --tail 5 cafe || true
if [ -n "$previous" ] && start "$previous" && healthy; then
  echo "Rolled back to $previous"
fi
exit 1
# #endregion main
