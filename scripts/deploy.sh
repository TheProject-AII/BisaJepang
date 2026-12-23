#!/usr/bin/env bash
set -Eeuo pipefail

SOURCE=/home/ganbaru/bisajepang-github
PROD=/home/ganbaru/bisajepang
PROJECT=bisajepang
BACKUP="/home/ganbaru/bisajepang-backup/deploy-$(date +%Y%m%d-%H%M%S)"
SERVICES="bisajepang-backend bisajepang-frontend"
DOMAIN=https://belajar.so-mak.com

APP_BUILD_NUMBER="${APP_BUILD_NUMBER:-1}"

mkdir -p "$BACKUP" "$PROD/be" "$PROD/fe" "$PROD/config"
cd "$PROD"

test -f "$PROD/config/backend.env" || { echo "ERROR: config/backend.env belum dibuat"; exit 1; }

echo "===== SAVE CURRENT IMAGES ====="
HAVE_PREVIOUS=true
for service in $SERVICES; do
  id=$(docker compose -p "$PROJECT" ps -q "$service" 2>/dev/null || true)
  if [[ -n "$id" ]]; then
    docker inspect "$id" --format '{{.Image}}' > "$BACKUP/$service-image"
  else
    HAVE_PREVIOUS=false
  fi
done

echo "===== BACKUP SOURCE AND CONFIG ====="
rsync -a be/ "$BACKUP/be/" --exclude=node_modules --exclude=uploads --exclude='.env*' || true
rsync -a fe/ "$BACKUP/fe/" --exclude=node_modules --exclude=dist --exclude='.env' --exclude='.env.local' || true
cp "$PROD/config/backend.env" "$BACKUP/backend.env"

rollback() {
  echo "===== ROLLBACK ====="
  if [[ "$HAVE_PREVIOUS" == true ]]; then
    rsync -a --delete "$BACKUP/be/" "$PROD/be/" --exclude=node_modules --exclude=uploads --exclude='.env*'
    rsync -a --delete "$BACKUP/fe/" "$PROD/fe/" --exclude=node_modules --exclude=dist --exclude='.env' --exclude='.env.local'
    cp "$BACKUP/backend.env" "$PROD/config/backend.env"
    for service in $SERVICES; do
      docker tag "$(cat "$BACKUP/$service-image")" "${PROJECT}-${service}:latest"
    done
    docker compose -p "$PROJECT" up -d --no-deps --force-recreate $SERVICES || true
    echo "Rollback attempted. Verify application health."
  else
    echo "Deploy pertama gagal, tidak ada versi sebelumnya. Container dihentikan."
    docker compose -p "$PROJECT" stop $SERVICES || true
  fi
}

echo "===== SYNC SOURCE ====="
rsync -a --delete "$SOURCE/be/" "$PROD/be/" \
  --exclude='.env*' --exclude=node_modules --exclude=uploads

rsync -a --delete "$SOURCE/fe/" "$PROD/fe/" \
  --exclude='.env' --exclude='.env.local' --exclude=node_modules \
  --exclude=dist --exclude=android --exclude=ios

cp "$SOURCE/docker-compose.yml" "$PROD/docker-compose.yml"

echo "===== SYNC ANDROID VERSION ====="
ANDROID_VERSION_FILE="$SOURCE/fe/android/version.properties"
BACKEND_ENV="$PROD/config/backend.env"

set_env_value() {
  local key="$1"
  local value="$2"
  if grep -q "^${key}=" "$BACKEND_ENV"; then
    sed -i "s|^${key}=.*|${key}=${value}|" "$BACKEND_ENV"
  else
    printf '%s=%s\n' "$key" "$value" >> "$BACKEND_ENV"
  fi
}

if [[ -f "$ANDROID_VERSION_FILE" ]]; then
  ANDROID_VERSION=$(sed -n 's/^VERSION_NAME=//p' "$ANDROID_VERSION_FILE" | tr -d '\r' | tail -n 1)
  ANDROID_VERSION_CODE=$(sed -n 's/^VERSION_CODE=//p' "$ANDROID_VERSION_FILE" | tr -d '\r' | tail -n 1)

  if [[ -z "$ANDROID_VERSION" || ! "$ANDROID_VERSION_CODE" =~ ^[0-9]+$ ]]; then
    echo "ERROR: Invalid Android version properties"
    rollback
    exit 1
  fi

  set_env_value "ANDROID_VERSION" "$ANDROID_VERSION"
  set_env_value "ANDROID_VERSION_CODE" "$ANDROID_VERSION_CODE"
  echo "Android Version: $ANDROID_VERSION ($ANDROID_VERSION_CODE)"
else
  echo "version.properties belum ada, versi Android di backend.env tidak diubah"
fi

echo "===== BUILD ====="
APP_VERSION_PWA=$(sed -n 's/.*"version": *"\([^"]*\)".*/\1/p' "$PROD/fe/package.json" | head -n 1)

if [[ -z "$APP_VERSION_PWA" ]]; then
  echo "ERROR: PWA version not found"
  rollback
  exit 1
fi

echo "PWA Version: $APP_VERSION_PWA"
echo "PWA Build: $APP_BUILD_NUMBER"

if ! docker compose -p "$PROJECT" build bisajepang-backend; then
  rollback
  exit 1
fi

if ! docker compose -p "$PROJECT" build \
  --build-arg "VITE_APP_VERSION=$APP_VERSION_PWA" \
  --build-arg "VITE_APP_BUILD=$APP_BUILD_NUMBER" \
  bisajepang-frontend; then
  rollback
  exit 1
fi

echo "===== DEPLOY ====="
if ! docker compose -p "$PROJECT" up -d --no-deps $SERVICES; then
  rollback
  exit 1
fi

echo "===== HEALTH CHECK ====="
healthy=false
for i in $(seq 1 40); do
  if docker compose -p "$PROJECT" exec -T bisajepang-backend \
    node -e "fetch('http://127.0.0.1:4000/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))" \
    && docker compose -p "$PROJECT" exec -T bisajepang-frontend \
    wget -qO- http://127.0.0.1/ > /dev/null; then
    healthy=true
    break
  fi
  sleep 3
done

if [[ "$healthy" != true ]]; then
  rollback
  exit 1
fi

echo "===== MIGRATE DATABASE ====="
if ! docker compose -p "$PROJECT" exec -T bisajepang-backend npm run migrate; then
  rollback
  exit 1
fi

echo "===== PUBLIC CHECK (informasi) ====="
curl -fsS -o /dev/null "$DOMAIN/" && echo "Situs OK" || echo "WARN: situs belum bisa dibuka lewat HTTPS (sertifikat baru bisa butuh 1-2 menit)"
curl -fsS "$DOMAIN/api/app-version/android" || echo "WARN: endpoint versi belum bisa dibuka lewat HTTPS"
echo

echo "===== DEPLOY SUCCESS ====="
docker compose -p "$PROJECT" ps
