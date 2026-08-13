#!/usr/bin/env bash
# Keep Cloudflare quick tunnel alive until after midnight (US coverage).
END_EPOCH=$(date -u -d '2026-08-14 12:00:00' +%s)
URL_FILE=/tmp/bethany-cf-url.txt
LOG=/tmp/cf-tunnel.log
PID_FILE=/tmp/cloudflared.pid

ensure_serve() {
  if ! curl -sf -o /dev/null --max-time 3 http://127.0.0.1:3456/; then
    echo "$(date -u +%FT%TZ) restarting serve" >> /tmp/cf-watchdog.log
    (cd /agent && nohup npx --yes serve -l 3456 . >/tmp/serve.log 2>&1 &)
    sleep 2
  fi
}

kill_cloudflared() {
  if [ -f "$PID_FILE" ]; then
    old=$(cat "$PID_FILE" 2>/dev/null || true)
    if [ -n "${old:-}" ]; then
      kill "$old" 2>/dev/null || true
      sleep 1
      kill -9 "$old" 2>/dev/null || true
    fi
  fi
  # Only match the binary path at start of cmdline
  for pid in $(pgrep -f '^/tmp/cloudflared' || true); do
    kill "$pid" 2>/dev/null || true
  done
  sleep 1
}

start_tunnel() {
  kill_cloudflared
  : > "$LOG"
  nohup /tmp/cloudflared tunnel --protocol http2 --url http://127.0.0.1:3456 >"$LOG" 2>&1 &
  echo $! > "$PID_FILE"
  for _ in $(seq 1 45); do
    url=$(rg -o 'https://[a-z0-9-]+\.trycloudflare\.com' "$LOG" 2>/dev/null | tail -1 || true)
    if [ -n "${url:-}" ]; then
      echo "$url" > "$URL_FILE"
      echo "$(date -u +%FT%TZ) tunnel url $url" >> /tmp/cf-watchdog.log
      return 0
    fi
    sleep 1
  done
  echo "$(date -u +%FT%TZ) failed to get tunnel url" >> /tmp/cf-watchdog.log
  return 1
}

echo "$(date -u +%FT%TZ) watchdog start" >> /tmp/cf-watchdog.log
ensure_serve

# If a healthy tunnel already exists, keep it
if [ -f "$PID_FILE" ] && kill -0 "$(cat "$PID_FILE")" 2>/dev/null && [ -f "$URL_FILE" ]; then
  echo "$(date -u +%FT%TZ) adopting existing tunnel $(cat "$URL_FILE")" >> /tmp/cf-watchdog.log
else
  start_tunnel
fi

while [ "$(date -u +%s)" -lt "$END_EPOCH" ]; do
  ensure_serve
  pid=$(cat "$PID_FILE" 2>/dev/null || echo "")
  if [ -z "$pid" ] || ! kill -0 "$pid" 2>/dev/null; then
    echo "$(date -u +%FT%TZ) cloudflared dead — restarting" >> /tmp/cf-watchdog.log
    start_tunnel
  fi
  sleep 30
done

echo "$(date -u +%FT%TZ) watchdog finished" >> /tmp/cf-watchdog.log
