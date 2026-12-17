# Tab5 Web Display — Home Assistant Add-on

Mirrors Home Assistant (or any web page) to an **M5Stack Tab5** via headless Chromium running on your Home Assistant server — no custom LVGL widget development required.

---

## Prerequisites: Tab5 Firmware

Your M5Stack Tab5 must be running the **[yejun/tab5-web-display](https://github.com/yejun/tab5-web-display)** firmware:

1. Flash **Tab5 Web Display** onto your M5Stack Tab5 (via **M5Burner** or by compiling from source using `arduino-cli` as described in the [tab5-web-display README](https://github.com/yejun/tab5-web-display#1-flash-the-firmware)).
2. Power on the Tab5 and connect it to your WiFi network via its on-screen settings panel (swipe down from the top edge).
3. Note the **IP address** shown on the Tab5 screen (e.g. `192.168.1.50`) — this goes into `device_ip` in the add-on configuration.
4. *(Tip)* Assign a static DHCP IP to your Tab5 in your router so its address doesn't change after a reboot.

---

## How to Create a Long-Lived Access Token (Step-by-Step)

This is the recommended authentication method: Chromium signs in to Home Assistant automatically so you never have to type a password on the Tab5.

### Step 1. (Recommended) Create a dedicated non-admin user for Tab5
To avoid giving your wall display administrator privileges:
1. Go to **Settings → People → Users** (top tab) → **Add user**.
2. Enter a name (for example, `Tab5`), username, and password.
3. Turn **off** **Administrator** (you can also enable **Local access only**) and click **Create**.
4. Sign out of your main account (or open a private/incognito window) and sign in to Home Assistant as `Tab5`.

*(Optional: you can skip this step and create the token under your main account.)*

### Step 2. Generate the token
1. Click your **Profile icon** in the bottom-left corner of the Home Assistant sidebar.
2. Open the **Security** tab.
3. Scroll to the bottom to **Long-lived access tokens**.
4. Click **Create token**.
5. Enter a name such as `Tab5 Web Display` and click **OK**.
6. **Copy the token immediately** — Home Assistant only displays it once.

### Step 3. Configure the add-on
1. Go to **Settings → Add-ons → Tab5 Web Display → Configuration**.
2. Make sure `auth_mode` is set to **`token`**.
3. If the **Home Assistant Long-Lived Access Token** (`ha_token`) field is hidden, turn on **Show unused optional configuration options** at the bottom of the page.
4. Paste your token into **`ha_token`**.
5. Set **Tab5 IP address** (`device_ip` — shown on the Tab5 settings panel) and **Dashboard URL** (`url`, e.g. `http://homeassistant.local:8123` or `http://<HA_IP>:8123/lovelace/0`).
6. Choose your preferred **UI Scale (HiDPI)** (`scale` — `2.0` or `2.5` works great on the 5" 1280×720 screen).
7. Click **Save** and **Start** (or **Restart**) the add-on.

> **Revoking access:** you can revoke the `Tab5 Web Display` token at any time under **Profile → Security → Long-lived access tokens**.

---

## Alternative Authentication Modes

- **`credentials`**: set `auth_mode: credentials` and provide `ha_username` and `ha_password`. The browser automatically fills `/auth/authorize` and persists the session in `/data/browser-profile`.
- **`manual` + virtual keyboard**: set `auth_mode: manual` with `virtual_keyboard: true` and sign in once directly from the Tab5 touchscreen.

---

## Virtual Keyboard & Layouts

- Works across standard pages and Home Assistant's Shadow DOM components (login, search, `input_text` helpers, settings).
- Opens automatically when tapping any text input and hides when tapping outside or pressing `✕`.
- Tap the floating `⌨` button in the bottom-right corner to open it manually at any time.
- **28 built-in standard layouts** selectable in `keyboard_layouts` (enable only the ones you need):
  `en` (English), `uk` (Українська), `de` (Deutsch), `fr` (Français), `es` (Español), `it` (Italiano), `pt` (Português), `nl` (Nederlands), `pl` (Polski), `cs` (Čeština), `sk` (Slovenčina), `ro` (Română), `hu` (Magyar), `tr` (Türkçe), `sv` (Svenska), `no` (Norsk), `da` (Dansk), `fi` (Suomi), `el` (Ελληνικά), `bg` (Български), `hr` (Hrvatski), `sr` (Српски), `lt` (Lietuvių), `lv` (Latviešu), `et` (Eesti), `he` (עברית), `ar` (العربية), `ru` (Русский) — plus numbers/symbols (`123`).
  If only one layout is enabled, the language-switch key is hidden automatically.

### Custom Layouts (Optional)
You can also define additional custom layouts or override built-in ones via `custom_keyboard_layouts` (either paste a JSON object directly or point to a file such as `/config/tab5_keyboards.json`):

```json
{
  "my_layout": {
    "label": "MY",
    "space": "Space",
    "lower": [
      ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"],
      ["a", "s", "d", "f", "g", "h", "j", "k", "l"],
      ["SHIFT", "z", "x", "c", "v", "b", "n", "m", "BACKSPACE"]
    ]
  }
}
```
- `upper` is optional (auto-generated from `lower` if omitted).
- The bottom control row (`123`, `LANG`, `SPACE`, `.`, `ENTER`, `HIDE`) is added automatically if not specified.
- Available special keys: `SHIFT`, `BACKSPACE`, `SPACE`, `ENTER`, `HIDE`, `LANG`, `123`, `ABC`.

---

## Multi-Device Mode (Multiple Tab5 Displays)

You can drive multiple M5Stack Tab5 screens from a single add-on instance:
- Keep using the top-level `device_ip` for your first display and add more entries under **`devices`**, **or** leave top-level `device_ip` empty and list all devices under **`devices`**.
- Each entry runs its own isolated Chromium instance and browser profile (`/data/browser-profile-<name>`) and inherits top-level defaults (`url`, `scale`, `ha_token`, `quality`, `max_fps`, `power_save`) unless overridden:

```yaml
devices:
  - name: kitchen
    device_ip: 192.168.50.46
    url: http://homeassistant.local:8123/lovelace/kitchen
    scale: "2.5"
  - name: hallway
    device_ip: 192.168.50.47
    url: http://homeassistant.local:8123/lovelace/hallway
    scale: "1.6"
```

> **Resource note:** each Tab5 display uses roughly 250–400 MB of RAM for its headless Chromium instance. A Raspberry Pi 5 (8 GB) comfortably runs 5–10+ displays.
