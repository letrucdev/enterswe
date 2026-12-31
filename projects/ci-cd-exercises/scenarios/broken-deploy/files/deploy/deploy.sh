#!/usr/bin/env bash
# Usage: bash deploy.sh <image>:<version>
set -euo pipefail
image="$1"

start() {
  docker stop cafe > /dev/null 2>&1 || true
  docker rm cafe > /dev/null 2>&1 || true
  docker run --detach --name cafe --restart unless-stopped \
    --publish 80:8080 --env APP_VERSION="${1##*:}" "$1" > /dev/null
}

healthy() {
  sleep 2
  curl --silent http://localhost/health || echo "No answer yet"
}

docker image inspect "$image" > /dev/null 2>&1 || docker pull --quiet "$image"
start "$image"
previous="$(docker inspect --format '{{.Config.Image}}' cafe 2> /dev/null || true)"

if healthy; then
  echo "Deployed $image"
  exit 0
fi

echo "$image is not healthy"
if [ -n "$previous" ] && start "$previous" && healthy; then
  echo "Rolled back to $previous"
fi
