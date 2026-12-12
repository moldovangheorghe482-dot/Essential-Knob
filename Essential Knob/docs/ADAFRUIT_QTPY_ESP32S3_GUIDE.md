# Essential Knob — Adafruit QT Py ESP32-S3 Hardware & Firmware Guide

## 1. Overview

The Essential Knob firmware targets exactly one hardware combination:

- **Microcontroller:** Adafruit QT Py **ESP32-S3** (no PSRAM variant, PlatformIO board `adafruit_qtpy_esp32s3_nopsram`)
- **Display:** **0.96" SSD1306 OLED**, 128×64, I²C, address `0x3C`

The ESP32-S3 provides a 240 MHz dual-core CPU, native **USB-C HID** (keyboard and media keys), **USB-CDC** (serial bridge to the desktop backend), and **Bluetooth LE**.

---

## 2. Pinout & Wiring

Defined in [`src/config.h`](../src/config.h).

| Component | QT Py ESP32-S3 pin | GPIO | Notes |
| :--- | :--- | :--- | :--- |
| **0.96" OLED – SDA** | `SDA` | **GPIO 7** | I²C data |
| **0.96" OLED – SCL** | `SCL` | **GPIO 6** | I²C clock |
| **Push button** | `A0` | **GPIO 18** | Active LOW, internal pull-up |
| **Encoder A** | `A1` | **GPIO 17** | Quadrature phase A |
| **Encoder B** | `A2` | **GPIO 9** | Quadrature phase B |
| **16-LED NeoPixel ring (data in)** | `A3` | **GPIO 8** | WS2812 / NeoPixel |
| On-board status NeoPixel | internal | GPIO 39 | Board status LED |
| On-board NeoPixel power | internal | GPIO 38 | Driven HIGH by the firmware |
| On-board BOOT button | internal | GPIO 0 | Bootloader / user button |
| Power | `3V` / `5V` / `GND` | – | OLED on 3.3 V, LED ring on 5 V |

---

## 3. Features

1. **Native USB HID:** keyboard macros and media controls (volume, mute, play/pause, next/previous track) are sent directly over USB.
2. **Bluetooth LE:** optional wireless transport (`ESSENTIAL_KNOB_HAS_BLE`).
3. **USB-CDC serial bridge (115200 baud):** synchronises time, active profile, volume, and settings with the Essential Knob desktop backend.
4. **0.96" OLED UI:** the display is monochrome; every non-black color is rendered as "on".

---

## 4. Build & Flash

### Option A: PlatformIO (recommended)

```bash
cd "Essential Knob"
# Build and flash the Adafruit QT Py ESP32-S3
pio run -e esp32s3 -t upload

# Open the serial monitor
pio device monitor -b 115200
```

If the board is not detected, hold **BOOT**, tap **RESET**, release **BOOT** to enter the ROM bootloader, then upload again.

### Option B: Arduino IDE

1. Install the **esp32 by Espressif Systems** board package (3.x recommended).
2. Select the board **Adafruit QT Py ESP32-S3 (No PSRAM)**.
3. Set **USB CDC On Boot: Enabled**.
4. Install the libraries: `ArduinoJson` (v7), `Adafruit NeoPixel`, `Adafruit GFX Library`, `Adafruit SSD1306`, `Adafruit BusIO`.
5. Click **Upload**.
