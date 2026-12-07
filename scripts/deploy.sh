#!/usr/bin/env bash
# Deploy bundlepeak.com with (almost) no downtime, the same way as sellpify.com and flipbaz.com:
# the new build goes into dist-build folders while the live site keeps serving dist; only a complete build is swapped
# in, then the app restarts and a check runs. A build that does not come up is rolled back by itself.
#
# Usage (on the server, in /www/wwwroot/bundlepeak):   bash scripts/deploy.sh
set -euo pipefail
cd "$(dirname "$0")/.."

APP=bundlepeak
# The port setup.sh picked, kept in server/.env (PORT=…).
PORT=${PORT:-$(grep -m1 '^PORT=' server/.env 2>/dev/null | grep -o '[0-9]\+' || echo 4840)}

echo "==> Pulling latest code"
git pull --ff-only

echo "==> Installing packages"
# mongodb-memory-server is only for local development: don't download a MongoDB binary on the server.
export MONGOMS_DISABLE_POSTINSTALL=1
npm --prefix server ci --no-audit --no-fund
npm --prefix client ci --no-audit --no-fund

echo "==> Building into dist-build (the live site keeps running meanwhile)"
rm -rf server/dist-build client/dist-build
if ! npm --prefix server run build -- --outDir dist-build || ! npm --prefix client run build -- --outDir dist-build; then
  echo
  echo "!! Build failed. The live site was NOT touched and is still running the old version."
  rm -rf server/dist-build client/dist-build
  exit 1
fi
for f in server/dist-build/index.js client/dist-build/index.html; do
  [ -s "$f" ] || { echo "!! The new build is incomplete ($f is missing). The live site was NOT touched."; exit 1; }
done

echo "==> Swapping in the new build"
for part in server client; do
  rm -rf "$part/dist-old"
  if [ -d "$part/dist" ]; then mv -T "$part/dist" "$part/dist-old"; fi
  mv -T "$part/dist-build" "$part/dist"
done

echo "==> Restarting"
if pm2 describe "$APP" >/dev/null 2>&1; then
  pm2 restart "$APP" --update-env
else
  pm2 start ecosystem.config.cjs
fi
pm2 save >/dev/null

# The app only starts listening after it has connected to the database, so a 200 means both work.
echo "==> Checking the site"
ok=0
for i in $(seq 1 18); do
  sleep 5
  if [ "$(curl -s -o /dev/null -m 15 -w '%{http_code}' "http://127.0.0.1:$PORT/api/health")" = 200 ] &&
     [ "$(curl -s -o /dev/null -m 15 -w '%{http_code}' "http://127.0.0.1:$PORT/")" = 200 ]; then ok=1; break; fi
done
if [ "$ok" = 1 ]; then
  echo "OK   bundlepeak answers on http://127.0.0.1:$PORT/. Previous build kept in */dist-old."
else
  echo "!! The new build did not answer in 90 s. Rolling back to the previous build."
  pm2 logs "$APP" --err --lines 20 --nostream 2>/dev/null | tail -20 || true
  if [ -d server/dist-old ] && [ -d client/dist-old ]; then
    for part in server client; do
      rm -rf "$part/dist-failed"; mv -T "$part/dist" "$part/dist-failed"; mv -T "$part/dist-old" "$part/dist"
    done
    pm2 restart "$APP" --update-env || true
    echo "!! Rolled back. The failed build is kept in */dist-failed for inspection."
  fi
  exit 1
fi
