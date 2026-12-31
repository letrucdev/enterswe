# Makes a self-signed certificate for GitLab. Run it on the server: sudo bash make-certificate.sh gitlab.cafe.test
set -e
name="$1"
if [ -z "$name" ]; then echo "Name the address of GitLab, without https://"; exit 1; fi
if [ -e "/etc/gitlab/ssl/$name.key" ]; then echo "The certificate exists already: /etc/gitlab/ssl/$name.crt"; exit 1; fi

# #region certificate
mkdir -p /etc/gitlab/ssl
cd /etc/gitlab/ssl
openssl req -x509 -newkey rsa:4096 -nodes -days 365 \
  -keyout "$name.key" -out "$name.crt" \
  -subj "/CN=$name" -addext "subjectAltName=DNS:$name"
chmod 600 "$name.key"
# #endregion certificate

echo "Ready: /etc/gitlab/ssl/$name.crt"
