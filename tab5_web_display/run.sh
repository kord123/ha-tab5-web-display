#!/usr/bin/env bash
set -euo pipefail

OPTIONS_FILE="/data/options.json"
PROFILE_DIR="/data/browser-profile"

if [[ ! -f "$OPTIONS_FILE" ]]; then
  echo "ERROR: $OPTIONS_FILE not found" >&2
  exit 1
fi

opt() {
  jq -r "$1 // empty" "$OPTIONS_FILE"
}

DEVICE_IP=$(opt '.device_ip')
URL=$(opt '.url')
AUTH_MODE=$(opt '.auth_mode')
HA_TOKEN=$(opt '.ha_token')
HA_USERNAME=$(opt '.ha_username')
HA_PASSWORD=$(opt '.ha_password')
VIRTUAL_KEYBOARD=$(jq -r 'if .virtual_keyboard == false then "false" else "true" end' "$OPTIONS_FILE")
KEYBOARD_LAYOUTS=$(jq -r '(.keyboard_layouts // ["en","uk"]) | if type == "array" then join(",") else . end' "$OPTIONS_FILE")
CUSTOM_KEYBOARD_LAYOUTS=$(opt '.custom_keyboard_layouts')
SCALE=$(opt '.scale')
QUALITY=$(opt '.quality')
MAX_FPS=$(opt '.max_fps')
POWER_SAVE=$(opt '.power_save')
CAPTURE=$(opt '.capture')
LANES=$(opt '.lanes')
EXTRA_ARGS=$(opt '.extra_args')

if [[ -z "$DEVICE_IP" ]]; then
  echo "ERROR: Please set 'device_ip' in the add-on configuration (your Tab5 WiFi IP address)." >&2
  exit 1
fi

URL="${URL:-http://127.0.0.1:8123}"
AUTH_MODE="${AUTH_MODE:-token}"
SCALE="${SCALE:-1.0}"
QUALITY="${QUALITY:-90}"
MAX_FPS="${MAX_FPS:-30}"
POWER_SAVE="${POWER_SAVE:-auto}"
CAPTURE="${CAPTURE:-jpeg}"
LANES="${LANES:-2}"

mkdir -p "$PROFILE_DIR"
# Clean stale Chromium singleton lock if the container was killed abruptly
rm -f "$PROFILE_DIR/SingletonLock" "$PROFILE_DIR/SingletonCookie" "$PROFILE_DIR/SingletonSocket"

CMD=(
  python3 /app/server/server.py
  --device "$DEVICE_IP"
  --url "$URL"
  --browser /usr/bin/chromium
  --profile "$PROFILE_DIR"
  --no-audio
  --scale "$SCALE"
  --quality "$QUALITY"
  --max-fps "$MAX_FPS"
  --power-save "$POWER_SAVE"
  --capture "$CAPTURE"
  --lanes "$LANES"
)

if [[ "$VIRTUAL_KEYBOARD" == "true" ]]; then
  CMD+=(--virtual-keyboard)
  if [[ -n "$KEYBOARD_LAYOUTS" ]]; then
    export TAB5_VKB_LAYOUTS="$KEYBOARD_LAYOUTS"
  fi
  if [[ -n "$CUSTOM_KEYBOARD_LAYOUTS" ]]; then
    export TAB5_VKB_CUSTOM_LAYOUTS="$CUSTOM_KEYBOARD_LAYOUTS"
  fi
fi

case "$AUTH_MODE" in
  token)
    if [[ -n "$HA_TOKEN" ]]; then
      export TAB5_HA_TOKEN="$HA_TOKEN"
    else
      echo "WARN: auth_mode=token selected, but ha_token is empty; falling back to existing browser profile / manual login."
    fi
    ;;
  credentials)
    if [[ -n "$HA_USERNAME" && -n "$HA_PASSWORD" ]]; then
      export TAB5_HA_USERNAME="$HA_USERNAME"
      export TAB5_HA_PASSWORD="$HA_PASSWORD"
    else
      echo "WARN: auth_mode=credentials selected, but ha_username or ha_password is empty."
    fi
    ;;
  manual)
    echo "INFO: auth_mode=manual — use the on-screen virtual keyboard on Tab5 to sign in (session persists in $PROFILE_DIR)."
    ;;
  *)
    echo "WARN: unknown auth_mode '$AUTH_MODE', continuing without auto-auth."
    ;;
esac

if [[ -n "$EXTRA_ARGS" ]]; then
  # shellcheck disable=SC2206
  EXTRA_ARR=($EXTRA_ARGS)
  CMD+=("${EXTRA_ARR[@]}")
fi

echo "Starting Tab5 Web Display -> Tab5=${DEVICE_IP}, URL=${URL}, scale=${SCALE}, auth=${AUTH_MODE}, vkb=${VIRTUAL_KEYBOARD}"
exec "${CMD[@]}"
