#!/usr/bin/env bash
# Starts the practice server on your machine. SSH is on port 2222, its website on http://localhost:8088
# Another program uses port 8088? Choose another one: SITE_PORT=8089 bash run.sh
# Usage: bash run.sh
set -euo pipefail
site_port="${SITE_PORT:-8088}"
here="$(cd "$(dirname "$0")" && pwd)"
mkdir -p "$here/../../../work/server"
keys="$(cd "$here/../../../work/server" && pwd)"

if [ ! -f "$keys/deploy_key" ]; then ssh-keygen -q -t ed25519 -N "" -C "deploy cafe" -f "$keys/deploy_key"; fi
docker build --quiet --tag practice-server "$here" > /dev/null
docker rm --force --volumes practice-server > /dev/null 2>&1 || true
# --privileged: Docker inside a container needs it. Use this only for practice, on your own machine.
docker run --detach --privileged --name practice-server --publish 127.0.0.1:2222:22 --publish 127.0.0.1:$site_port:80 \
  --env DEPLOY_KEY="$(cat "$keys/deploy_key.pub")" practice-server > /dev/null

for attempt in $(seq 1 60); do
  if docker exec practice-server sh -c 'pgrep sshd && docker info' > /dev/null 2>&1; then break; fi
  if [ "$attempt" = 60 ]; then echo "The practice server does not start. Read: docker logs practice-server"; exit 1; fi
  sleep 1
done

# The key of the server, read on the server itself: this is how SSH knows that it talks to the right machine.
host_key="$(docker exec practice-server sh -c "cut -d ' ' -f 1,2 /etc/ssh/ssh_host_ed25519_key.pub")"
echo "cafe-server $host_key" > "$keys/known_hosts"
cat > "$keys/config" <<CONFIG
Host cafe-server
  HostName 127.0.0.1
  HostKeyAlias cafe-server
  Port 2222
  User deploy
  IdentityFile "$keys/deploy_key"
  IdentitiesOnly yes
  UserKnownHostsFile "$keys/known_hosts"
  StrictHostKeyChecking yes
CONFIG
echo "Ready: SSH on port 2222, the website on http://localhost:$site_port"
