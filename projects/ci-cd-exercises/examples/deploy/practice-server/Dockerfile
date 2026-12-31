# A practice server: one container that behaves like a small Linux server with SSH and its own Docker.
FROM docker:29-dind
RUN apk add --no-cache bash curl openssh-server \
  && adduser -D -s /bin/bash -G docker deploy \
  && passwd -u deploy \
  && mkdir -m 700 /home/deploy/.ssh && chown deploy:docker /home/deploy/.ssh
COPY start.sh /start.sh
ENTRYPOINT ["sh", "/start.sh"]
