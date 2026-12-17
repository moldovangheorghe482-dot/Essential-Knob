# Essential Knob

**An open-source smart rotary knob for your desk:** a rotary controller with a 0.96" OLED display, 16-LED ring, and push button connected to your PC via USB (or Bluetooth LE). Control system volume, trigger per-app macros and keyboard shortcuts, and view a digital clock. Everything—enclosure, PCBs, firmware, PC companion software, and configuration UI—is included in this repository.

- **Live 3D Showcase:** [moldovangheorghe482-dot.github.io/Essential-Knob](https://moldovangheorghe482-dot.github.io/Essential-Knob/)
- **Interactive 3D Assembly Guide:** [moldovangheorghe482-dot.github.io/Essential-Knob/guide.html](https://moldovangheorghe482-dot.github.io/Essential-Knob/guide.html)

## Table of Contents
1. [At a Glance](#at-a-glance)
2. [System Overview](#system-overview)
3. [Repository Structure](#repository-structure)
4. [Using the Knob](#using-the-knob)
5. [Hardware](#hardware)
6. [Enclosure (3D Printing)](#enclosure-3d-printing)
7. [PCBs](#pcbs)
8. [Firmware](#firmware)
9. [PC Software (Desktop Backend)](#pc-software-desktop-backend)
10. [Browser Extension "Essential Knob Studio"](#browser-extension-essential-knob-studio)
11. [Quick Start](#quick-start)
12. [Website](#website)
13. [Documentation](#documentation)
14. [Project Sponsor](#project-sponsor)

## At a Glance

| Component | What it is | Tech |
|---|---|---|
| **Enclosure** | 3D-printed parts (Face, Ring, Shaft, Button, etc.) | STL / 3MF / STEP |
| **PCBs** | `Main_PCB` (main board) + `Display_LED_PCB` (display & LEDs) | KiCad, Gerber ZIPs for PCBWay |
| **Firmware** | Runs on the microcontroller inside the knob | C++ / PlatformIO / Arduino (ESP32) |
| **Desktop Backend** | Bridge between knob and PC (volume, macros, time, flashing) | Python, FastAPI, pyserial |
| **Studio Extension** | Graphical UI for configuration (Digital Twin) | Chrome Extension (Manifest V3) |
| **Website** | 3D showcase and assembly guide | HTML/JS, GitHub Pages |

## System Overview

```mermaid
flowchart LR
    subgraph Knob["Essential Knob (ESP32)"]
        IN["Encoder + Button"] --> FW["Firmware / State Machine"]
        FW --> OLED["Display"]
        FW --> LED["16 LED Ring"]
    end
    FW <-- "USB Serial (JSON lines) or BLE" --> BE["Desktop Backend<br/>FastAPI :8000"]
    FW -- "USB HID: Media keys, shortcuts" --> PC["PC / Apps"]
    BE <-- "REST + WebSocket" --> EXT["Studio Extension (Chrome)"]
    EXT -- "Native Messaging starts Backend" --> BE
    BE --> PC
```

**How it works:**
1. You rotate or press the knob. The firmware reads the encoder and button (debouncing, single click, double click, hold).
2. Depending on the active state, the knob sends **USB HID** commands (e.g., volume, keyboard shortcuts) directly to the PC, or sends a macro event via **serial JSON** to the backend.
3. The **Desktop Backend** (Python) executes macros, reads/sets Windows volume, syncs the **current time** and **active app profile** back to the knob, and can **flash the firmware**.
4. The **Extension** is the configuration UI: manage profiles, macro slots, icons, colors, brightness, and LED halo effects. It communicates with the backend via REST/WebSocket, which syncs everything to the knob.

## Repository Structure

```
Essential Knob/
├── Case/                     3D enclosure: STL/, 3MF/, STEP, and CAD source
├── PCB/
│   ├── Main_PCB/             Main board (KiCad + production/ Gerber, BOM, CPL)
│   ├── Display_LED_PCB/      Display & LED board
│   ├── Essential_Knob_Shared.pretty/   Shared footprints
│   └── ASSEMBLY_CHECKLIST.md  Ordering, soldering & testing guide
├── Essential Knob/           Firmware + PC software
│   ├── platformio.ini        Build environments
│   ├── src/                  Firmware source code
│   ├── desktop/              Python backend (app.py, services/, native_host/)
│   └── docs/                 Hardware guide for QT Py ESP32-S3
├── extension/                Chrome Extension "Essential Knob Studio"
├── website/                  GitHub Pages site (3D viewer, assembly guide)
├── MakerWorld_Renders_SolidCraft/   Render images
├── .github/workflows/pages.yml      Auto-deploy for the website
└── Essential_Knob_Documentation_EN.pdf
```

## Using the Knob

| Input | Action |
|---|---|
| **Rotate** | Depending on state: select macro slot, browse profiles, or adjust volume |
| **Single Click** | Confirm action / trigger macro |
| **Double Click** | Secondary action (e.g., mute/unmute in Volume Mode) |
| **Hold** (~0.45 s) | The LED ring "charges" (~0.65 s). Once full, the knob switches between **Home (Clock)** and **Macro Mode** |

**Firmware States** (State Machine):

| State | Description |
|---|---|
| `BOOT` | Startup animation and initial PC sync |
| `HOME` | Digital clock with seconds tick on the LED ring |
| `MACRO_MENU` | Up to 15 app macros + 1 Home tile per profile |
| `PROFILE_SELECT` | Carousel with up to **60** app profiles |
| `VOLUME_MODE` | Audio volume & mute gauge |
| `HOLD_MODE_SWITCH` | Charging animation while holding the button |

Operating modes (e.g., `MODE_WORK`) define which features are enabled and can be set from the PC.

## Hardware

- **Microcontroller:** Adafruit QT Py **ESP32-S3** (USB HID + BLE)
- **Rotary Encoder:** Hollow-shaft encoder `56-11`
- **Push Button:** 12 mm tactile switch
- **Display:** 0.96" SSD1306 I²C OLED (128×64)
- **LED Ring:** 16× WS2812 / NeoPixel
- **Mechanics:** Axial needle bearing `AXK3047`, 3 small compression springs, domed watch glass Ø 50 mm with tint film, anti-slip silicone pad
- Full bill of materials, wiring, and soldering instructions: [`PCB/ASSEMBLY_CHECKLIST.md`](PCB/ASSEMBLY_CHECKLIST.md)

**Pinout (QT Py ESP32-S3):** Encoder A = GPIO 17 (A1), Encoder B = GPIO 9 (A2), Button = GPIO 18 (A0), NeoPixel Ring = GPIO 8 (A3), I²C SDA/SCL = GPIO 7/6. See `Essential Knob/src/config.h` for all pin definitions.

## Enclosure (3D Printing)

All parts are in `Case/STL` (for printing) and `Case/3MF` (slicer projects): *Face, Central Ring, Central Shaft, Button Cap, Button Holder, Bottom Button, Bottom, Encoder Bottom, Screen Backing, Diffuser Mold*. The full assembly is available in `Essential_Knob_Core_All.3mf` and `Essential Knob with PCBs.step`. See the [Interactive 3D Assembly Guide](https://moldovangheorghe482-dot.github.io/Essential-Knob/guide.html) for step-by-step assembly.

## PCBs

Two **bare PCBs** (no SMD assembly required), soldered by hand:

| Board | Dimensions | Purpose |
|---|---|---|
| `Main_PCB` | 48.6 × 48.7 mm | Mounts QT Py, encoder, button, test points |
| `Display_LED_PCB` | 25.2 × 20.2 mm | Display and LED ring connections |

Manufacturing files (Gerber ZIP, BOM, CPL) are in `PCB/<Board>/production/`. **Important when ordering (e.g., PCBWay): 2 layers, 1.0 mm thickness (not 1.6 mm!), matte black solder mask, white silkscreen, no assembly service.** Details in [`PCB/ASSEMBLY_CHECKLIST.md`](PCB/ASSEMBLY_CHECKLIST.md).

## Firmware

Located in `Essential Knob/src`, built with [PlatformIO](https://platformio.org/).

| File | Responsibility |
|---|---|
| `main.cpp` | Entry point |
| `state_machine.cpp` | States and core logic |
| `input_handler.cpp` | Encoder & button (debouncing, click/double-click/hold) |
| `display_renderer.cpp`, `icons.cpp` | OLED rendering, icons, Orbitron fonts |
| `led_effects.cpp` | LED animations (clock tick, hold-charge ring, brightness) |
| `serial_protocol.cpp` | JSON protocol with the PC |
| `usb_hid_handler.cpp` | USB HID (media keys, keyboard shortcuts) |
| `ble_transport.cpp` | Bluetooth LE |
| `config.h` | Pinout, OLED settings, version, feature flags |

**Build Environments** (`platformio.ini`):

| Environment | Board | Notes |
|---|---|---|
| `esp32s3` *(default)* | Adafruit QT Py ESP32-S3 | USB HID + BLE |

**Serial Protocol:** One JSON message per line (over USB CDC or BLE). Key `type` values from PC to knob: `sync_time`, `set_catalogue` / `set_catalogue_item` / `set_catalogue_clear` (profile list), `set_active_profile`, `set_volume`, `set_mode`, `set_brightness` / `set_halo`, `live_macro`, `reboot_bootloader`.

## PC Software (Desktop Backend)

Located in `Essential Knob/desktop` — a **FastAPI** server running on `http://127.0.0.1:8000`.

- `app.py` – REST API and WebSocket. Endpoints include `/api/status`, `/api/profiles`, `/api/profiles/{id}/slots/{slot}`, `/api/profiles/{id}/active`, `/api/settings/brightness`, `/api/settings/halo`, `/api/icons`, `/api/macros/trigger`
- `services/serial_bridge.py` – Serial & BLE communication with the knob (`pyserial`, WinRT BLE on Windows, `bleak` on macOS, experimental) and cross-platform macro hotkeys
- `services/firmware_flasher.py` – Flash firmware directly from the UI
- `services/icon_converter.py` – Converts SVG icons into bitmaps for the OLED display
- `native_host/` – Chrome **Native Messaging Host**; automatically starts the backend when the extension is opened (`register_host.ps1` / `setup_autostart.bat` on Windows, `register_host_mac.sh` / `setup_autostart_mac.sh` on macOS)

**macOS notes:** Use the knob via **USB** (BLE control from the PC backend is Windows-only; on macOS the knob still works as a BLE keyboard/media device, but the companion can't connect to it. Set ESSENTIAL_KNOB_MAC_BLE=1 to try the experimental leak transport). Shortcuts written as CTRL+... are automatically translated to CMD+... when synced from a Mac (except Ctrl+Tab/PgUp/PgDn; disable with ESSENTIAL_KNOB_NO_CMD_MAP=1). Volume/media keys are sent by the knob via HID and work without the backend.

Requirements: Windows or macOS, Python 3, packages from `desktop/requirements.txt` (`fastapi`, `uvicorn`, `websockets`, `pyserial`, `psutil`, `requests`, plus `pywin32`/`pycaw` on Windows or `bleak` on macOS).

## Browser Extension "Essential Knob Studio"

Located in `extension/` (Manifest V3, v2.4.0). Opens as a dedicated standalone app window and acts as a **Digital Twin** of the knob (styled after Logitech Options+):

- Create per-app profiles (up to 60) and configure macro slots
- Pick icons from the catalog (Pixelarticons) or use custom ones
- Customize colors, LED halo effects, and brightness
- Trigger live macros and flash firmware

When you click the extension icon, `background.js` checks if the backend is running and starts it automatically via Native Messaging if needed.

## Quick Start

1. **Print the parts** (`Case/STL`) and **order the PCBs** (`PCB/*/production/*_PCBWay_Gerbers.zip`).
2. **Solder & assemble** following [`PCB/ASSEMBLY_CHECKLIST.md`](PCB/ASSEMBLY_CHECKLIST.md) and the [3D Assembly Guide](https://moldovangheorghe482-dot.github.io/Essential-Knob/guide.html).
3. **Flash the firmware:**
   ```bash
   cd "Essential Knob"
   pio run -e esp32s3 -t upload
   ```
4. **Install & start the backend:**
   ```bash
   cd "Essential Knob"
   python3 -m venv .venv
   # Windows: .venv\Scripts\activate   |   macOS: source .venv/bin/activate
   pip install -r desktop/requirements.txt
   python -m desktop.app
   ```
   *(Normally started automatically by the extension. The native host prefers `Essential Knob/.venv`; on macOS a venv is required because Homebrew/system Python rejects a global `pip install`.)*
5. **Load the extension:** Open Chrome → `chrome://extensions` → enable *Developer mode* → *Load unpacked* → select the `extension/` folder. Register the Native Messaging host:
   - **Windows:** `powershell -ExecutionPolicy Bypass -File "Essential Knob/desktop/native_host/register_host.ps1"` (optional autostart: `setup_autostart.bat`)
   - **macOS:** `bash "Essential Knob/desktop/native_host/register_host_mac.sh"` (optional autostart: `bash "Essential Knob/desktop/native_host/setup_autostart_mac.sh"`)
   *(On macOS, grant Accessibility permissions to Terminal/Python in System Settings → Privacy & Security → Accessibility for macro hotkeys.)*
6. Open the extension, connect your knob, and set up your profiles and macros.

> Note: Exact start commands and host registration may vary depending on your setup—see `desktop/native_host/` and the PDF documentation.

## Website

`website/` contains the 3D showcase (`index.html`, `essential_knob.glb`) and the interactive assembly guide (`guide.html`). On every push to `main`, `.github/workflows/pages.yml` automatically deploys it to GitHub Pages.

## Documentation

- [English Documentation (PDF)](Essential_Knob_Documentation_EN.pdf)
- [Assembly & Soldering Checklist](PCB/ASSEMBLY_CHECKLIST.md)
- [QT Py ESP32-S3 Hardware Guide](<Essential Knob/docs/ADAFRUIT_QTPY_ESP32S3_GUIDE.md>)

## Project Sponsor

This project is sponsored by [PCBWay](https://pcbway.com)! A massive thank you to them for supporting this project and helping make it possible.

If you're interested in DIY electronics, you're probably already familiar with the name. PCBWay is a manufacturing company specializing in circuit boards, and they also offer services for SMT assembly, CNC milling, 3D printing, sheet metal fabrication, and injection molding. They can manufacture all of the parts for your project in one convenient place, with fine-grained control over the entire manufacturing process.

Sponsors like PCBWay make a huge difference in allowing open-source projects like Essential Knob to be prototyped, tested, and iterated on. Thanks again to PCBWay for supporting this project! Please [check them out](https://pcbway.com), and consider using their services for your next build.
