# Home Assistant Add-on: Tab5 Web Display

Home Assistant Add-on that runs headless Chromium and mirrors your Home Assistant Lovelace dashboards to an **M5Stack Tab5** running the [tab5-web-display](https://github.com/yejun/tab5-web-display) firmware — no LVGL widget development required.

## Features
- Built-in touch **virtual keyboard** (28 standard layouts + custom JSON layouts, Shadow DOM aware).
- **3 authentication modes**: Home Assistant Long-Lived Access Token (`token`), automatic login (`credentials`), or manual sign-in (`manual`).
- Ready for **Raspberry Pi 5 / 4 (`aarch64`)** and **x86_64 (`amd64`)**.

## Installation
1. In Home Assistant, go to **Settings → Add-ons → Add-on Store → ⋮ (top right) → Repositories**.
2. Add this repository URL and click **Add**.
3. Install **Tab5 Web Display**, configure `device_ip`, `url`, and `ha_token` (see the **Documentation** tab for step-by-step instructions), and click **Start**.

## Credits
Based on the server from [yejun/tab5-web-display](https://github.com/yejun/tab5-web-display) (MIT License).
