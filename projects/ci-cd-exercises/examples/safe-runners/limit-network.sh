#!/usr/bin/env bash
# Jobs reach the Internet, but not the server itself and not the private network around it.
# Runs on the server as root, before each job. Running it twice changes nothing.
set -euo pipefail

docker network inspect cafe-jobs > /dev/null 2>&1 \
  || docker network create --opt com.docker.network.bridge.name=cafe-jobs cafe-jobs

# #region rules
# Adds a rule at the top of a list, unless it is there already.
rule() { iptables --check "$@" 2> /dev/null || iptables --insert "$@"; }

for private in 10.0.0.0/8 172.16.0.0/12 192.168.0.0/16 169.254.0.0/16 100.64.0.0/10; do
  rule DOCKER-USER --in-interface cafe-jobs --destination "$private" --jump DROP
done
rule INPUT --in-interface cafe-jobs --jump DROP
# #endregion rules
