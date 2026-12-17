#!/usr/bin/env bash
set -euo pipefail

OPTIONS_FILE="/data/options.json"

if [[ ! -f "$OPTIONS_FILE" ]]; then
  echo "ERROR: $OPTIONS_FILE not found" >&2
  exit 1
fi

opt() {
  jq -r "$1 // empty" "$OPTIONS_FILE"
}

DEFAULT_DEVICE_IP=$(opt '.device_ip')
DEFAULT_URL=$(opt '.url')
AUTH_MODE=$(opt '.auth_mode')
DEFAULT_HA_TOKEN=$(opt '.ha_token')
HA_USERNAME=$(opt '.ha_username')
HA_PASSWORD=$(opt '.ha_password')
VIRTUAL_KEYBOARD=$(jq -r 'if .virtual_keyboard == false then "false" else "true" end' "$OPTIONS_FILE")
KEYBOARD_LAYOUTS=$(jq -r '(.keyboard_layouts // ["en","uk"]) | if type == "array" then join(",") else . end' "$OPTIONS_FILE")
CUSTOM_KEYBOARD_LAYOUTS=$(opt '.custom_keyboard_layouts')
DEFAULT_SCALE=$(opt '.scale')
DEFAULT_QUALITY=$(opt '.quality')
DEFAULT_MAX_FPS=$(opt '.max_fps')
DEFAULT_POWER_SAVE=$(opt '.power_save')
CAPTURE=$(opt '.capture')
LANES=$(opt '.lanes')
EXTRA_ARGS=$(opt '.extra_args')

DEFAULT_URL="${DEFAULT_URL:-http://127.0.0.1:8123}"
AUTH_MODE="${AUTH_MODE:-token}"
DEFAULT_SCALE="${DEFAULT_SCALE:-1.0}"
DEFAULT_QUALITY="${DEFAULT_QUALITY:-90}"
DEFAULT_MAX_FPS="${DEFAULT_MAX_FPS:-30}"
DEFAULT_POWER_SAVE="${DEFAULT_POWER_SAVE:-auto}"
CAPTURE="${CAPTURE:-jpeg}"
LANES="${LANES:-2}"

# Build unified JSON array of devices:
# - Top-level device_ip (if non-empty) uses /data/browser-profile for backward compatibility.
# - Each entry in .devices inherits top-level defaults unless overridden.
DEVICES_JSON=$(jq -c \
  --arg def_ip "$DEFAULT_DEVICE_IP" \
  --arg def_url "$DEFAULT_URL" \
  --arg def_scale "$DEFAULT_SCALE" \
  --arg def_token "$DEFAULT_HA_TOKEN" \
  --arg def_q "$DEFAULT_QUALITY" \
  --arg def_fps "$DEFAULT_MAX_FPS" \
  --arg def_ps "$DEFAULT_POWER_SAVE" '
  (if ($def_ip | length) > 0 then [{
    name: "primary",
    device_ip: $def_ip,
    url: $def_url,
    scale: $def_scale,
    ha_token: $def_token,
    quality: ($def_q | tonumber),
    max_fps: ($def_fps | tonumber),
    power_save: $def_ps,
    profile_dir: "/data/browser-profile"
  }] else [] end)
  +
  ((.devices // []) | map(select((.device_ip // "") != "")) | to_entries | map(
    .value as $d |
    ($d.name // ("tab5-" + ((.key + 1) | tostring))) as $name |
    ($name | ascii_downcase | gsub("[^a-z0-9._-]"; "_")) as $slug |
    {
      name: $name,
      device_ip: $d.device_ip,
      url: ($d.url // $def_url),
      scale: (($d.scale // $def_scale) | tostring),
      ha_token: ($d.ha_token // $def_token),
      quality: (($d.quality // ($def_q | tonumber)) | tonumber),
      max_fps: (($d.max_fps // ($def_fps | tonumber)) | tonumber),
      power_save: ($d.power_save // $def_ps),
      profile_dir: ("/data/browser-profile-" + $slug)
    }
  ))
' "$OPTIONS_FILE")

COUNT=$(jq 'length' <<<"$DEVICES_JSON")
if [[ "$COUNT" -eq 0 ]]; then
  echo "ERROR: Please set 'device_ip' or add at least one entry under 'devices' in the add-on configuration." >&2
  exit 1
fi

run_device() {
  local dev_json="$1"
  local use_exec="$2"

  local name ip url scale token quality max_fps power_save profile_dir
  name=$(jq -r '.name' <<<"$dev_json")
  ip=$(jq -r '.device_ip' <<<"$dev_json")
  url=$(jq -r '.url' <<<"$dev_json")
  scale=$(jq -r '.scale' <<<"$dev_json")
  token=$(jq -r '.ha_token // empty' <<<"$dev_json")
  quality=$(jq -r '.quality' <<<"$dev_json")
  max_fps=$(jq -r '.max_fps' <<<"$dev_json")
  power_save=$(jq -r '.power_save' <<<"$dev_json")
  profile_dir=$(jq -r '.profile_dir' <<<"$dev_json")

  mkdir -p "$profile_dir"
  rm -f "$profile_dir/SingletonLock" "$profile_dir/SingletonCookie" "$profile_dir/SingletonSocket"

  local cmd=(
    python3 /app/server/server.py
    --device "$ip"
    --url "$url"
    --browser /usr/bin/chromium
    --profile "$profile_dir"
    --no-audio
    --scale "$scale"
    --quality "$quality"
    --max-fps "$max_fps"
    --power-save "$power_save"
    --capture "$CAPTURE"
    --lanes "$LANES"
  )

  if [[ "$VIRTUAL_KEYBOARD" == "true" ]]; then
    cmd+=(--virtual-keyboard)
    [[ -n "$KEYBOARD_LAYOUTS" ]] && export TAB5_VKB_LAYOUTS="$KEYBOARD_LAYOUTS"
    [[ -n "$CUSTOM_KEYBOARD_LAYOUTS" ]] && export TAB5_VKB_CUSTOM_LAYOUTS="$CUSTOM_KEYBOARD_LAYOUTS"
  fi

  unset TAB5_HA_TOKEN TAB5_HA_USERNAME TAB5_HA_PASSWORD
  case "$AUTH_MODE" in
    token)
      if [[ -n "$token" ]]; then
        export TAB5_HA_TOKEN="$token"
      else
        echo "[$name] WARN: auth_mode=token selected, but ha_token is empty; using existing profile / manual login."
      fi
      ;;
    credentials)
      if [[ -n "$HA_USERNAME" && -n "$HA_PASSWORD" ]]; then
        export TAB5_HA_USERNAME="$HA_USERNAME"
        export TAB5_HA_PASSWORD="$HA_PASSWORD"
      else
        echo "[$name] WARN: auth_mode=credentials selected, but ha_username or ha_password is empty."
      fi
      ;;
    manual)
      echo "[$name] INFO: auth_mode=manual — sign in via on-screen virtual keyboard (persisted in $profile_dir)."
      ;;
    *)
      echo "[$name] WARN: unknown auth_mode '$AUTH_MODE', continuing without auto-auth."
      ;;
  esac

  if [[ -n "$EXTRA_ARGS" ]]; then
    # shellcheck disable=SC2206
    local extra_arr=($EXTRA_ARGS)
    cmd+=("${extra_arr[@]}")
  fi

  echo "[$name] Starting Tab5 Web Display -> Tab5=${ip}, URL=${url}, scale=${scale}, auth=${AUTH_MODE}, vkb=${VIRTUAL_KEYBOARD}"

  if [[ "$use_exec" == "true" ]]; then
    exec "${cmd[@]}"
  fi

  # Multi-device supervisor loop: prefix output and auto-restart if this device's server exits
  while true; do
    "${cmd[@]}" 2>&1 | sed -u "s/^/[$name] /" || true
    echo "[$name] Process exited; restarting in 5s..."
    sleep 5
  done
}

# Single device: exec directly so PID 1 receives signals cleanly
if [[ "$COUNT" -eq 1 ]]; then
  run_device "$(jq -c '.[0]' <<<"$DEVICES_JSON")" "true"
fi

# Multiple devices: spawn one isolated server.py + Chromium per Tab5
echo "Starting Tab5 Web Display in multi-device mode (${COUNT} devices)..."
PIDS=()

cleanup() {
  echo "Stopping all Tab5 Web Display instances..."
  for pid in "${PIDS[@]}"; do
    kill "$pid" 2>/dev/null || true
  done
  wait 2>/dev/null || true
  exit 0
}
trap cleanup TERM INT

for i in $(seq 0 $((COUNT - 1))); do
  dev_json=$(jq -c ".[$i]" <<<"$DEVICES_JSON")
  run_device "$dev_json" "false" &
  PIDS+=($!)
done

wait
