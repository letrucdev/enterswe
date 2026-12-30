# Registers a runner with your GitLab project and starts it in Docker.
set -e
export MSYS_NO_PATHCONV=1 # for Git Bash on Windows, which rewrites paths such as /etc
read -rsp "Paste the token (glrt-...), then press Enter: " CI_SERVER_TOKEN
export CI_SERVER_TOKEN

# #region docker
docker run --rm -e CI_SERVER_TOKEN -v gitlab-runner-config:/etc/gitlab-runner \
  gitlab/gitlab-runner:latest register --non-interactive \
  --url "${GITLAB_URL:-https://gitlab.com}" --executor docker --docker-image node:26-alpine

docker run -d --name gitlab-runner -v gitlab-runner-config:/etc/gitlab-runner \
  -v /var/run/docker.sock:/var/run/docker.sock gitlab/gitlab-runner:latest
# #endregion docker
