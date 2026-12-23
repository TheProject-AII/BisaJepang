#!/usr/bin/env bash
set -Eeuo pipefail
umask 077

PROD=/home/ganbaru/bisajepang
PROJECT=bisajepang
ENV_FILE="$PROD/config/backend.env"

VERSION="${1:-}"
CODE="${2:-}"
NOTES="${3:-}"
FORCE="${4:-false}"
NOTES="${NOTES//$'\n'/ }"

if [[ -z "$VERSION" || ! "$CODE" =~ ^[0-9]+$ || -z "$NOTES" ]]; then
  echo 'Pemakaian: bash scripts/publish-android.sh <versi> <kode-build> "catatan rilis" [true|false]'
  echo '  argumen ke-4 = wajib update (default false)'
  exit 1
fi
if [[ "$FORCE" != "true" && "$FORCE" != "false" ]]; then
  echo "Argumen ke-4 harus true atau false"
  exit 1
fi
[[ -f "$ENV_FILE" ]] || { echo "ERROR: $ENV_FILE tidak ditemukan"; exit 1; }

cp "$ENV_FILE" "$ENV_FILE.bak"
grep -v -E '^(ANDROID_VERSION|ANDROID_VERSION_CODE|ANDROID_FORCE_UPDATE|ANDROID_RELEASE_NOTES)=' "$ENV_FILE.bak" > "$ENV_FILE" || true
{
  printf 'ANDROID_VERSION=%s\n' "$VERSION"
  printf 'ANDROID_VERSION_CODE=%s\n' "$CODE"
  printf 'ANDROID_FORCE_UPDATE=%s\n' "$FORCE"
  printf 'ANDROID_RELEASE_NOTES=%s\n' "$NOTES"
} >> "$ENV_FILE"
chmod 600 "$ENV_FILE" "$ENV_FILE.bak"

cd "$PROD"
docker compose -p "$PROJECT" up -d --no-deps --force-recreate bisajepang-backend

ok=false
for i in $(seq 1 20); do
  if docker compose -p "$PROJECT" exec -T bisajepang-backend \
    node -e "fetch('http://127.0.0.1:4000/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"; then
    ok=true
    break
  fi
  sleep 3
done

if [[ "$ok" != true ]]; then
  echo "ERROR: backend tidak sehat, mengembalikan backend.env lama"
  cp "$ENV_FILE.bak" "$ENV_FILE"
  docker compose -p "$PROJECT" up -d --no-deps --force-recreate bisajepang-backend
  exit 1
fi

echo "Terpublikasi:"
curl -fsS https://belajar.so-mak.com/api/app-version/android || true
echo
