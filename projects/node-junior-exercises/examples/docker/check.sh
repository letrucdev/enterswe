#!/usr/bin/env bash
set -euo pipefail
url=$1
fail() { echo "FAILED: $1" >&2; exit 1; }

# Waits: tries again every second, at most five times.
curl --silent --fail --output /dev/null --retry 5 --retry-delay 1 --retry-all-errors "$url" || fail "no answer"

answer=$(curl --silent "$url")
if [[ $answer != *Cafe* ]]; then
  fail "wrong answer: $answer"
fi
echo "OK: $url"
