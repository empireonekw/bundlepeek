#!/usr/bin/env bash
# One-time setup of bundlepeak.com on 13.140.168.178, next to sellpify.com, flipbaz.com and the rankkw sites (run as
# root, from the cloned repo). Safe to re-run.
#
#   git clone https://github.com/empireonekw/bundlepeek.git /www/wwwroot/bundlepeak
#   bash /www/wwwroot/bundlepeak/scripts/server/setup.sh
#
# 1. Checks Node.js + PM2 (already installed for the other sites).
# 2. Database: its own database 'bundlepeak' on this server's MongoDB, with its own login (password in
#    /root/.mongodb-bundlepeak, root only). Never mixed with the other sites' data.
# 3. Settings: writes server/.env (site address, database, a random login secret, a random admin password, free port).
#    Values already there are kept.
# 4. Builds and starts the site as PM2 app `bundlepeak` on 127.0.0.1 (first free port from 4840), started on boot.
# 5. Puts nginx in front for bundlepeak.com (Cloudflare connects on port 443, SSL/TLS mode "Full").
# Other sites on this server are left untouched.
set -euo pipefail

main() {

APP=bundlepeak
DB=bundlepeak
DOMAIN=${DOMAIN:-bundlepeak.com}
APP_DIR="$(cd "$(dirname "$0")/../.." && pwd)"
ENV_FILE="$APP_DIR/server/.env"
SERVER_CREDS=/root/.mongodb-sellpify # admin login of this server's MongoDB
CREDS=/root/.mongodb-$APP

say()  { printf '\n\033[1;32m==> %s\033[0m\n' "$*"; }
warn() { printf '\n\033[1;33m!!  %s\033[0m\n' "$*"; }
die()  { printf '\n\033[1;31mXX  %s\033[0m\n' "$*"; exit 1; }

[ "$(id -u)" = 0 ] || die "Please run this as root."
cd "$APP_DIR"
[ -f server/package.json ] && grep -q '"name": "shop-server"' server/package.json || die "Run this from the BundlePeak code folder (got $APP_DIR)."
umask 077

# ---------------------------------------------------------------- 1. tools
say "1/6 Tools"
node -e 'const [a,b]=process.versions.node.split(".").map(Number);process.exit(a>22||(a===22&&b>=12)||(a===20&&b>=19)?0:1)' 2>/dev/null ||
  die "Node.js 20.19+ or 22.12+ is required (found $(node -v 2>/dev/null || echo 'none'))."
command -v pm2 >/dev/null 2>&1 || { say "Installing PM2"; npm install -g pm2 >/dev/null; }
command -v mongosh >/dev/null 2>&1 || die "mongosh is missing (this server's MongoDB was set up for Sellpify)."
[ -f "$SERVER_CREDS" ] || die "$SERVER_CREDS not found: this server's MongoDB wasn't set up by Sellpify's mongo-local.sh."
echo "Node.js $(node -v), PM2 $(pm2 -v)"

# ---------------------------------------------------------------- 2. database
say "2/6 Database '$DB'"
. "$SERVER_CREDS"
ADMIN_URI="mongodb://admin:$ADMIN_PW@127.0.0.1:27017/?authSource=admin&directConnection=true"
mongosh --quiet "$ADMIN_URI" --eval 'db.runCommand({ ping: 1 }).ok' 2>/dev/null | grep -q 1 ||
  die "Can't log in to this server's MongoDB with $SERVER_CREDS. Is mongod running? (systemctl status mongod)"
if [ ! -f "$CREDS" ]; then
  printf '# BundlePeak MongoDB login (written by bundlepeak scripts/server/setup.sh)\nAPP_PW=%s\n' "$(openssl rand -hex 24)" > "$CREDS"
fi
. "$CREDS"
APP_PW="$APP_PW" DB="$DB" U="$APP" mongosh --quiet "$ADMIN_URI" --eval '
  const d = db.getSiblingDB(process.env.DB);
  const roles = [{ role: "readWrite", db: process.env.DB }, { role: "dbAdmin", db: process.env.DB }];
  if (d.getUser(process.env.U)) d.updateUser(process.env.U, { pwd: process.env.APP_PW, roles });
  else d.createUser({ user: process.env.U, pwd: process.env.APP_PW, roles });' >/dev/null
LOCAL_URI="mongodb://$APP:$APP_PW@127.0.0.1:27017/$DB?authSource=$DB&directConnection=true"
mongosh --quiet "$LOCAL_URI" --eval 'db.runCommand({ ping: 1 }).ok' 2>/dev/null | grep -q 1 || die "The login '$APP' does not work."
echo "OK   login '$APP' can read and write database '$DB' (only that one)"

# ---------------------------------------------------------------- 3. settings
say "3/6 Settings (server/.env)"
touch "$ENV_FILE"
chmod 600 "$ENV_FILE"
val() { grep -m1 "^$1=" "$ENV_FILE" | cut -d= -f2- | tr -d '\r' | sed -E "s/^[\"']//; s/[\"']$//" || true; }
set_env() { # set_env NAME value: replace the line or add it
  if grep -q "^$1=" "$ENV_FILE"; then sed -i "s|^$1=.*|$1=$2|" "$ENV_FILE"; else printf '%s=%s\n' "$1" "$2" >> "$ENV_FILE"; fi
}
keep_or_set() { [ -n "$(val "$1")" ] || set_env "$1" "$2"; } # only fills a value that is missing or empty

set_env NODE_ENV production
set_env CLIENT_URL "https://$DOMAIN"
keep_or_set MONGO_URI "$LOCAL_URI"
[ "$(val JWT_SECRET | wc -c)" -gt 32 ] || set_env JWT_SECRET "$(openssl rand -hex 48)"
keep_or_set ADMIN_EMAIL "admin@$DOMAIN"
keep_or_set ADMIN_PASSWORD "$(openssl rand -base64 18 | tr -d '/+=' | cut -c1-20)"
# "mock" (the fake test gateway) is refused in production. Until PayFast's merchant ID and secured key are added,
# checkout says payments are unavailable; the rest of the store works.
case "$(val PAYFAST_MODE)" in sandbox | live) ;; *) set_env PAYFAST_MODE sandbox ;; esac
keep_or_set PAYFAST_MERCHANT_ID ""
keep_or_set PAYFAST_SECURED_KEY ""
keep_or_set PAYFAST_MERCHANT_NAME BundlePeak
keep_or_set CURRENCY PKR
keep_or_set SHIPPING_FLAT_CENTS 25000
keep_or_set FREE_SHIPPING_THRESHOLD_CENTS 500000
# Port: the one already chosen (re-runs), else the first free one from 4840 (other sites on this server use ports too).
PORT=$(val PORT | grep -o '[0-9]\+' || true)
if [ -z "$PORT" ]; then
  for candidate in $(seq 4840 10 4990); do
    if ! ss -ltnH "sport = :$candidate" 2>/dev/null | grep -q .; then PORT=$candidate; break; fi
  done
  [ -n "$PORT" ] || die "No free port between 4840 and 4990."
  set_env PORT "$PORT"
fi
echo "OK   site address https://$DOMAIN, database '$DB', port $PORT"

# ---------------------------------------------------------------- 4. build + run
say "4/6 Building and starting (a few minutes)"
if ss -ltnH "sport = :$PORT" 2>/dev/null | grep -q . && ! pm2 describe "$APP" >/dev/null 2>&1; then
  die "Port $PORT is already used by another program."
fi
bash scripts/deploy.sh
pm2 startup systemd -u root --hp /root >/dev/null 2>&1 || warn "Could not enable PM2 start-on-boot (run: pm2 startup)."
pm2 save >/dev/null

# ---------------------------------------------------------------- 5. nginx
say "5/6 nginx for $DOMAIN"
OWNER80=$(ss -ltnpH 'sport = :80' 2>/dev/null | grep -o '(("[^"]*"' | head -1 | tr -d '("' || true)
HTTPS_ONLY=0
if [ -n "$OWNER80" ] && [ "$OWNER80" != nginx ]; then
  HTTPS_ONLY=1
  echo "Port 80 belongs to $OWNER80 (left untouched); nginx serves $DOMAIN on port 443"
fi
if [ -x /www/server/nginx/sbin/nginx ]; then
  NGINX=/www/server/nginx/sbin/nginx; CONF_DIR=/www/server/panel/vhost/nginx; SYSTEM_NGINX=0
  echo "Using aaPanel's nginx"
else
  SYSTEM_NGINX=1; CONF_DIR=/etc/nginx/conf.d
  command -v nginx >/dev/null 2>&1 || die "nginx is not installed."
  NGINX=$(command -v nginx)
fi
mkdir -p "$CONF_DIR"

# Certificate for the Cloudflare -> server hop (Cloudflare SSL/TLS mode "Full").
CERT_DIR=/etc/ssl/$APP
if [ ! -s "$CERT_DIR/fullchain.pem" ]; then
  mkdir -p "$CERT_DIR"
  openssl req -x509 -nodes -newkey rsa:2048 -days 3650 \
    -subj "/CN=$DOMAIN" -addext "subjectAltName=DNS:$DOMAIN,DNS:www.$DOMAIN" \
    -keyout "$CERT_DIR/privkey.pem" -out "$CERT_DIR/fullchain.pem" >/dev/null 2>&1
  chmod 600 "$CERT_DIR/privkey.pem"
fi
if [ "$HTTPS_ONLY" = 1 ]; then LISTEN="listen 443 ssl;"; else LISTEN="listen 80;
    listen 443 ssl;"; fi

# The visitor's real IP: trust CF-Connecting-IP only from Cloudflare's own ranges (fetched fresh), so nobody can fake
# it by calling the server directly.
CF_REALIP=""
for list in ips-v4 ips-v6; do
  for range in $(curl -fsS --max-time 10 "https://www.cloudflare.com/$list" 2>/dev/null); do
    CF_REALIP="$CF_REALIP    set_real_ip_from $range;
"
  done
done
[ -n "$CF_REALIP" ] || warn "Could not fetch Cloudflare's IP ranges; visitor IPs will be Cloudflare's until you re-run this script."

PROXY="        proxy_pass http://127.0.0.1:$PORT;
        proxy_http_version 1.1;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr; # the real visitor IP (real_ip_header above), never client-supplied
        proxy_set_header X-Forwarded-For \$remote_addr;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_read_timeout 120s;"

cat > "$CONF_DIR/$DOMAIN.conf" <<EOF
# $DOMAIN -> BundlePeak (Express API + React app) on 127.0.0.1:$PORT (written by scripts/server/setup.sh)

# Per-IP limits before anything reaches the app (which also limits /api per IP itself). Generous on purpose:
# only floods reach them, and many phone users share one IP through their mobile carrier. Over the limit -> 429.
limit_req_zone \$binary_remote_addr zone=${APP}_req:10m rate=15r/s;
limit_conn_zone \$binary_remote_addr zone=${APP}_conn:10m;

server {
    $LISTEN
    server_name www.$DOMAIN;
    ssl_certificate     $CERT_DIR/fullchain.pem;
    ssl_certificate_key $CERT_DIR/privkey.pem;
    return 301 https://$DOMAIN\$request_uri;
}

server {
    $LISTEN
    server_name $DOMAIN;
    ssl_certificate     $CERT_DIR/fullchain.pem;
    ssl_certificate_key $CERT_DIR/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-ECDSA-AES128-GCM-SHA256:ECDHE-RSA-AES128-GCM-SHA256:ECDHE-ECDSA-AES256-GCM-SHA384:ECDHE-RSA-AES256-GCM-SHA384:ECDHE-ECDSA-CHACHA20-POLY1305:ECDHE-RSA-CHACHA20-POLY1305;
    ssl_prefer_server_ciphers off;
    ssl_session_cache shared:${APP}_ssl:10m;
    ssl_session_timeout 1d;
    ssl_session_tickets off;
    server_tokens off;

$CF_REALIP    real_ip_header CF-Connecting-IP;

    limit_req_status 429;
    limit_conn_status 429;
    limit_conn ${APP}_conn 60;

    client_max_body_size 1m; # JSON and form posts only (no uploads)

    # Build files (hashed names, never change): many per page, never limited, cached for a year.
    location /assets/ {
$PROXY
        expires 1y;
        add_header Cache-Control "public, max-age=31536000, immutable";
    }

    location / {
        limit_req zone=${APP}_req burst=120 nodelay;
$PROXY
    }
}
EOF
if ! "$NGINX" -t; then
  rm -f "$CONF_DIR/$DOMAIN.conf"
  die "nginx rejected the config, so it was removed again (other sites unaffected)."
fi
if [ "$SYSTEM_NGINX" = 1 ]; then
  systemctl reload nginx 2>/dev/null || systemctl restart nginx || die "nginx did not start. See: journalctl -u nginx -n 30"
else
  "$NGINX" -s reload 2>/dev/null || "$NGINX"
fi

# ---------------------------------------------------------------- 6. checks
say "6/6 Checking"
# An nginx reload finishes in the background: until it has, the old config answers (with another site's redirect).
for i in 1 2 3 4 5 6 7 8 9 10; do
  code=$(curl -sk -o /dev/null -w '%{http_code}' --resolve "$DOMAIN:443:127.0.0.1" "https://$DOMAIN/" || true)
  api=$(curl -sk -o /dev/null -w '%{http_code}' --resolve "$DOMAIN:443:127.0.0.1" "https://$DOMAIN/api/products" || true)
  if [ "$code" = 200 ] && [ "$api" = 200 ]; then break; fi
  sleep 2
done
if [ "$code" = 200 ] && [ "$api" = 200 ]; then
  echo "OK   $DOMAIN answers through nginx on port 443 (store and API)"
  echo
  echo "$DOMAIN is running. In Cloudflare: SSL/TLS mode \"Full\", A record @ -> this server (orange cloud), CNAME www -> $DOMAIN."
else
  warn "https://$DOMAIN returned $code (store) / $api (API) through nginx. See: pm2 logs $APP"
fi
echo "Admin login:     https://$DOMAIN/login  (email and password: ADMIN_EMAIL / ADMIN_PASSWORD in $ENV_FILE)"
echo "PayFast:         add PAYFAST_MERCHANT_ID and PAYFAST_SECURED_KEY to $ENV_FILE, then: pm2 restart $APP"
echo "Future updates:  bash $APP_DIR/scripts/deploy.sh"
echo "Logs:            pm2 logs $APP"
}

main "$@"
