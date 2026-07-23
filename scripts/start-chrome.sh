#!/usr/bin/env bash
# ============================================================
# JD Community Publisher - Chrome CDP Launcher (macOS / Linux)
#
# Starts Chrome with remote debugging enabled for Playwright CDP.
# Idempotent - safe to run multiple times.
#
# Usage:
#   ./scripts/start-chrome.sh              # Visible window (recommended for first login)
#   ./scripts/start-chrome.sh --headless   # Headless mode
#   ./scripts/start-chrome.sh --stop       # Stop managed Chrome
#
# Environment variables (optional, export or use .env):
#   CDP_PORT        Debug port (default: 9222)
#   CHROME_PATH     Custom Chrome path (default: auto-detect)
#   CHROME_PROFILE  Profile directory (default: ~/.chrome-debug-profile)
#   PROXY_SERVER    HTTP/SOCKS5 proxy
#   JD_URL          Target URL (default: https://jdjr.jd.com/)
# ============================================================

set -euo pipefail

# -- Load .env file --
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"
ENV_FILE="$PROJECT_DIR/.env"
if [ -f "$ENV_FILE" ]; then
    while IFS='=' read -r key val; do
        key=$(echo "$key" | xargs)
        val=$(echo "$val" | xargs)
        if [ -n "$key" ] && [ -n "$val" ] && [[ ! "$key" =~ ^# ]]; then
            export "$key=$val" 2>/dev/null || true
        fi
    done < "$ENV_FILE"
fi

# -- Configuration --
CDP_PORT="${CDP_PORT:-9222}"
PROFILE_DIR="${CHROME_PROFILE:-$HOME/.chrome-debug-profile}"
JD_URL="${JD_URL:-https://jdjr.jd.com/}"
PROXY_SERVER="${PROXY_SERVER:-}"
PID_FILE="/tmp/jd-chrome-debug.chrome.pid"

# -- Stop mode --
if [ "${1:-}" = "--stop" ]; then
    if [ -f "$PID_FILE" ]; then
        PID=$(cat "$PID_FILE")
        if kill -0 "$PID" 2>/dev/null; then
            echo "[INFO] Stopping managed Chrome (PID $PID)..."
            kill "$PID" 2>/dev/null || true
            sleep 2
            echo "[OK] Managed Chrome stopped"
        else
            echo "[INFO] PID $PID not running - cleaning up"
        fi
        rm -f "$PID_FILE"
    else
        echo "[INFO] No managed Chrome running - nothing to stop"
    fi
    exit 0
fi

HEADLESS=false
if [ "${1:-}" = "--headless" ]; then
    HEADLESS=true
fi

# -- Auto-detect Chrome --
find_chrome() {
    if [ -n "${CHROME_PATH:-}" ] && [ -x "$CHROME_PATH" ]; then
        echo "$CHROME_PATH"
        return
    fi
    local candidates=(
        "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
        "/usr/bin/google-chrome"
        "/usr/bin/google-chrome-stable"
        "/usr/bin/chromium"
        "/usr/bin/chromium-browser"
        "/snap/bin/chromium"
    )
    for c in "${candidates[@]}"; do
        if [ -x "$c" ]; then
            echo "$c"
            return
        fi
    done
}

CHROME_BIN=$(find_chrome)
if [ -z "$CHROME_BIN" ]; then
    echo "[ERROR] Chrome not found."
    echo "  Install Chrome or set CHROME_PATH environment variable"
    exit 1
fi
echo "[INFO] Chrome: $CHROME_BIN"

# -- Skip if already running --
if curl -s "http://127.0.0.1:$CDP_PORT/json/version" > /dev/null 2>&1; then
    echo "[OK] Chrome CDP already running on port $CDP_PORT"
    exit 0
fi

# -- Clean up leftover managed Chrome --
if [ -f "$PID_FILE" ]; then
    OLD_PID=$(cat "$PID_FILE")
    if kill -0 "$OLD_PID" 2>/dev/null; then
        echo "[INFO] Cleaning up previous Chrome (PID $OLD_PID)..."
        kill "$OLD_PID" 2>/dev/null || true
        sleep 3
    fi
    rm -f "$PID_FILE"
fi

# -- Prepare profile directory --
mkdir -p "$PROFILE_DIR"
echo "[INFO] Profile: $PROFILE_DIR"

# Clean lock files
rm -f "$PROFILE_DIR/SingletonLock" "$PROFILE_DIR/SingletonSocket" \
      "$PROFILE_DIR/SingletonCookie" "$PROFILE_DIR/Lockfile" 2>/dev/null || true

# -- Chrome launch arguments --
CHROME_ARGS=(
    "--remote-debugging-port=$CDP_PORT"
    "--remote-debugging-address=127.0.0.1"
    "--user-data-dir=$PROFILE_DIR"
    "--disable-features=OptimizationHints,Translate,HttpsUpgrades"
    "--disable-background-networking"
    "--disable-client-side-phishing-detection"
    "--disable-field-trial-config"
    "--disable-component-update"
    "--disable-sync"
    "--disable-extensions"
    "--disable-default-apps"
    "--disable-breakpad"
    "--disable-hang-monitor"
    "--disable-popup-blocking"
    "--disable-renderer-backgrounding"
    "--no-first-run"
    "--no-default-browser-check"
    "--noerrdialogs"
    "--hide-scrollbars"
    "--mute-audio"
    "--disable-dev-shm-usage"
)

if [ -n "$PROXY_SERVER" ]; then
    CHROME_ARGS+=("--proxy-server=$PROXY_SERVER")
    echo "[INFO] Proxy: $PROXY_SERVER"
fi

if [ "$HEADLESS" = true ]; then
    CHROME_ARGS+=("--headless=new" "--disable-gpu" "--window-size=1920,1080")
    echo "[INFO] Starting Chrome in headless mode..."
else
    echo "[INFO] Starting Chrome with visible window..."
    echo ""
    echo "  In the Chrome window that opens:"
    echo "    1. Navigate to https://jdjr.jd.com/ if not auto-opened"
    echo "    2. Log in to your JD account"
    echo "    3. Open the fund community page"
    echo "    4. Keep Chrome running"
    echo ""
fi

# -- Launch Chrome --
"$CHROME_BIN" "${CHROME_ARGS[@]}" "$JD_URL" &
CHROME_PID=$!
echo "$CHROME_PID" > "$PID_FILE"

# -- Wait for CDP port --
echo -n "[WAIT] Waiting for CDP port..."
for i in $(seq 1 30); do
    sleep 1
    if curl -s "http://127.0.0.1:$CDP_PORT/json/version" > /dev/null 2>&1; then
        echo " READY"
        break
    fi
    echo -n "."
done

echo ""
echo "================================================"
echo "  Chrome CDP: http://127.0.0.1:$CDP_PORT"
echo "  Target:     $JD_URL"
echo "  Ready for JD Community Publisher!"
echo "================================================"
