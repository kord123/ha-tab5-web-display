# Home Assistant Add-on: Tab5 Web Display

[![Add Repository to Home Assistant](https://my.home-assistant.io/badges/supervisor_add_addon_repository.svg)](https://my.home-assistant.io/redirect/supervisor_add_addon_repository/?repository_url=https%3A%2F%2Fgithub.com%2Fkord123%2Fha-tab5-web-display)

Home Assistant Add-on that runs headless Chromium and mirrors Home Assistant (or any web page) to an **M5Stack Tab5** running the [yejun/tab5-web-display](https://github.com/yejun/tab5-web-display) firmware — no custom LVGL widget development required.

| Home Assistant on Tab5 (`scale: 2.5`) | Built-in Touch Virtual Keyboard | Tab5 Settings (`device_ip`) |
|---|---|---|
| ![Home Assistant dashboard on M5Stack Tab5](docs/dashboard.jpg) | ![Virtual keyboard on M5Stack Tab5](docs/keyboard.jpg) | ![Tab5 settings panel showing device IP](docs/settings.jpg) |

## Features
- **Built-in touch virtual keyboard** — Shadow DOM aware (works with Home Assistant inputs), 28 standard layouts + custom JSON layouts.
- **3 authentication modes** — Home Assistant Long-Lived Access Token (`token`), automatic login (`credentials`), or manual sign-in (`manual`).
- **HiDPI UI scaling** — crisp `1.0`, `1.25`, `1.6`, `2.0`, `2.5`, and `3.2` scaling for the 5" 1280×720 Tab5 screen.
- **Multi-device support** — drive one or multiple Tab5 screens from a single add-on instance with per-device URL, scale, and token overrides.
- **Ready for Raspberry Pi 5 / 4 (`aarch64`) and x86_64 (`amd64`)**.

## Installation
1. Click the **Add Repository to Home Assistant** button above *(or go to **Settings → Add-ons → Add-on Store → ⋮ → Repositories** and add `https://github.com/kord123/ha-tab5-web-display`)*.
2. Install **Tab5 Web Display**.
3. Follow the **Documentation** tab inside the add-on to set `device_ip`, `url`, `scale`, and `ha_token`, then click **Start**.

## Credits
Based on the server from [yejun/tab5-web-display](https://github.com/yejun/tab5-web-display) (MIT License).
