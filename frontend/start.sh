#!/usr/bin/env bash
set -euo pipefail
cd -- "$(dirname -- "$0")"

for cmd in cf npm setsid; do
  command -v "$cmd" >/dev/null || { echo "Команду $cmd не знайдено." >&2; exit 1; }
done
if (echo >/dev/tcp/localhost/5173) 2>/dev/null; then
  echo 'Порт 5173 зайнятий. Зупини попередні npm run dev і тунель через Ctrl+C.' >&2
  exit 1
fi

log=$(mktemp)
cleanup() {
  for pid in ${vite:-} ${tunnel:-}; do
    kill -TERM -- "-$pid" 2>/dev/null || true
  done
  rm -f "$log"
}
trap cleanup EXIT
trap 'exit 130' INT TERM

setsid cf tunnels quick-start http://localhost:5173 >"$log" 2>&1 &
tunnel=$!
for ((i=0; i<240; i++)); do
  kill -0 "$tunnel" 2>/dev/null || break
  url=$(grep -Eom1 'https://[a-z0-9-]+\.trycloudflare\.com' "$log" || true)
  [[ -n "$url" ]] && break
  sleep 0.5
done
if [[ -z ${url:-} ]]; then
  cat "$log" >&2
  echo 'Не вдалося отримати адресу Cloudflare.' >&2
  exit 1
fi

export TUNNEL_HOST=${url#https://}
echo "Адреса для BotFather — $url"
setsid npm run dev &
vite=$!
wait -n "$vite" "$tunnel" || status=$?
if ! kill -0 "$tunnel" 2>/dev/null; then
  tail -n 8 "$log" >&2
fi
exit "${status:-0}"
