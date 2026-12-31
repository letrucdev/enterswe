# Lets your runner do four jobs at once, with one cache for all of them.
export MSYS_NO_PATHCONV=1 # for Git Bash on Windows

docker exec gitlab-runner sed -i \
  -e 's|^concurrent = .*|concurrent = 4|' \
  -e 's|volumes = .*|volumes = ["gitlab-runner-cache:/cache"]|' \
  /etc/gitlab-runner/config.toml
