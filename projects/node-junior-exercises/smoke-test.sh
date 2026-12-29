#!/usr/bin/env bash
# Starts an image of the clinic API the way production does, and checks what no unit test can see.
# Usage: bash smoke-test.sh <image>
# #region setup
set -euo pipefail

image=$1
name="smoke-$$"
port=18080

cleanup() {
  docker rm --force "$name-app" "$name-db" >/dev/null 2>&1 || true
  docker network rm "$name" >/dev/null 2>&1 || true
}
trap cleanup EXIT

fail() {
  echo "FAILED: $1" >&2
  docker logs "$name-app" >&2 || true
  exit 1
}

docker network create "$name" >/dev/null
docker run --detach --name "$name-db" --network "$name" \
  --env POSTGRES_USER=clinic --env POSTGRES_PASSWORD=clinic postgres:17-alpine >/dev/null
# #endregion setup

# The output must name the secret: without a database the application stops anyway.
if output=$(docker run --rm "$image" 2>&1) || [[ $output != *CLINIC_JWT_SECRET* ]]; then
  fail "does not refuse to start without a secret"
fi

docker run --detach --name "$name-app" --network "$name" --publish "127.0.0.1:$port:8080" \
  --env DATABASE_URL="postgres://clinic:clinic@$name-db/clinic" \
  --env CLINIC_JWT_SECRET="$(openssl rand -base64 32)" "$image" >/dev/null

# Also covers the seconds PostgreSQL needs to start.
curl --silent --fail --output /dev/null --retry 30 --retry-delay 1 --retry-all-errors \
  "http://127.0.0.1:$port/health/ready" || fail "never became ready"

[ "$(docker exec "$name-app" id -u)" != 0 ] || fail "runs as root"

docker stop --timeout 10 "$name-app" >/dev/null
[ "$(docker inspect --format '{{.State.ExitCode}}' "$name-app")" = 0 ] || fail "does not stop cleanly"

echo "OK: $image"
