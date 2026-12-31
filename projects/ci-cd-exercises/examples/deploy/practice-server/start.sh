# Runs inside the practice server when it starts.
ssh-keygen -A
echo "$DEPLOY_KEY" > /home/deploy/.ssh/authorized_keys
/usr/sbin/sshd -o PasswordAuthentication=no -o KbdInteractiveAuthentication=no
exec dockerd-entrypoint.sh dockerd --host=unix:///var/run/docker.sock
